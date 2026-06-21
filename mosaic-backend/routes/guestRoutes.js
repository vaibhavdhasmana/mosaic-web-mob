const express = require('express');
const multer = require('multer');
const router = express.Router();

const Guest = require('../models/Guest');
const storage = require('../services/storage');
const gridService = require('../services/gridService');
const { emitTilePlaced } = require('../sockets/socketHandler');

// Use memoryStorage so we get a buffer we can hand to any storage driver
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

/**
 * POST /api/guests
 * multipart/form-data: name, mobile, email, eventId, image (file)
 *
 * Flow:
 * 1. Reserve a grid cell atomically (center if first, random otherwise)
 * 2. Upload image to active storage driver (local/s3/cloudinary)
 * 3. Save Guest doc + finalize the GridCell with the image URL
 * 4. Broadcast "tile-placed" to all web clients watching this event
 */
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, mobile, email, eventId } = req.body;

    if (!name || !mobile || !eventId) {
      return res.status(400).json({ error: 'name, mobile, and eventId are required' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'image file is required' });
    }

    // 1. Reserve a cell first (atomic) - fail fast if wall is full
    const cell = await gridService.assignCell(eventId);

    // 2. Upload the image to whichever storage driver is active
    const imageUrl = await storage.upload(req.file.buffer, req.file.originalname);

    // 3. Save guest + finalize the cell
    const guest = await Guest.create({
      eventId,
      name,
      mobile,
      email,
      imageUrl,
      cellId: cell.cellId,
      row: cell.row,
      col: cell.col,
    });

    await gridService.finalizeCell(cell._id, { guestId: guest._id, imageUrl });

    // 4. Broadcast to web app clients in this event's room
    const io = req.app.get('io');
    emitTilePlaced(io, eventId, {
      cellId: cell.cellId,
      row: cell.row,
      col: cell.col,
      imageUrl,
      name,
    });

    res.status(201).json({
      success: true,
      guestId: guest._id,
      cellId: cell.cellId,
      row: cell.row,
      col: cell.col,
      imageUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
