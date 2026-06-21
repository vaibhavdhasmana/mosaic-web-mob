const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const gridService = require('../services/gridService');

/**
 * POST /api/events
 * Create a new mosaic event with a given grid size.
 * Body: { eventId, name, rows, cols, tileSize }
 */
router.post('/', async (req, res) => {
  try {
    const { eventId, name, rows, cols, tileSize } = req.body;

    if (!eventId || !rows || !cols) {
      return res.status(400).json({ error: 'eventId, rows, and cols are required' });
    }

    const event = await gridService.createEvent({ eventId, name, rows, cols, tileSize });
    res.status(201).json({ success: true, event });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/events/:eventId/config
 * Returns grid config (rows, cols, tileSize) for the web app to build the grid.
 */
router.get('/:eventId/config', async (req, res) => {
  try {
    const event = await Event.findOne({ eventId: req.params.eventId });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/events/:eventId/wall
 * Returns full current wall state (occupied cells + image URLs).
 * Web app calls this on load/refresh to rehydrate, then listens to
 * socket events for live updates after that.
 */
router.get('/:eventId/wall', async (req, res) => {
  try {
    const state = await gridService.getWallState(req.params.eventId);
    if (!state) return res.status(404).json({ error: 'Event not found' });
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
