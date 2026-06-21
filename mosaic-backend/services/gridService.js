const Event = require('../models/Event');
const GridCell = require('../models/GridCell');

/**
 * Creates an event and pre-seeds all its grid cells.
 * Call this once per event (e.g. via an admin route or a setup script).
 */
async function createEvent({ eventId, name, rows, cols, tileSize }) {
  const existing = await Event.findOne({ eventId });
  if (existing) return existing;

  const event = await Event.create({ eventId, name, rows, cols, tileSize });

  const centerRow = Math.floor(rows / 2);
  const centerCol = Math.floor(cols / 2);

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({
        eventId,
        cellId: r * cols + c,
        row: r,
        col: c,
        isOccupied: false,
        isCenter: r === centerRow && c === centerCol,
      });
    }
  }
  await GridCell.insertMany(cells);

  return event;
}

/**
 * Atomically assigns a free cell to a guest's image.
 * - First photo of the event -> goes to the exact center cell.
 * - Every subsequent photo -> a random free cell.
 *
 * Uses findOneAndUpdate (atomic) so concurrent requests can never
 * grab the same cell, even under heavy simultaneous traffic.
 *
 * @param {string} eventId
 * @returns {Promise<object>} the occupied GridCell document
 */
async function assignCell(eventId) {
  const occupiedCount = await GridCell.countDocuments({ eventId, isOccupied: true });

  let cell;

  if (occupiedCount === 0) {
    // First image -> claim the center cell atomically
    cell = await GridCell.findOneAndUpdate(
      { eventId, isCenter: true, isOccupied: false },
      { isOccupied: true },
      { new: true }
    );
  }

  // Fallback (or normal path): random free cell.
  // We can't directly "random" in findOneAndUpdate, so we sample a small
  // batch of free cell IDs and try them in random order until one succeeds.
  if (!cell) {
    const freeCells = await GridCell.find({ eventId, isOccupied: false })
      .select('_id')
      .limit(50); // sample a batch instead of loading the whole free set

    if (freeCells.length === 0) {
      throw new Error('Mosaic wall is full — no free cells remaining for this event.');
    }

    // Shuffle the sampled batch and attempt atomic claim one by one
    const shuffled = freeCells.sort(() => Math.random() - 0.5);

    for (const candidate of shuffled) {
      cell = await GridCell.findOneAndUpdate(
        { _id: candidate._id, isOccupied: false },
        { isOccupied: true },
        { new: true }
      );
      if (cell) break; // got one atomically
    }

    if (!cell) {
      throw new Error('Could not assign a free cell — please retry.');
    }
  }

  return cell;
}

/**
 * Finalizes a cell with the guest's image + DB reference,
 * after assignCell() has already reserved it.
 */
async function finalizeCell(cellDocId, { guestId, imageUrl }) {
  return GridCell.findByIdAndUpdate(
    cellDocId,
    { guestId, imageUrl },
    { new: true }
  );
}

/**
 * Returns the current full grid state for an event (for web app rehydration).
 */
async function getWallState(eventId) {
  const event = await Event.findOne({ eventId });
  if (!event) return null;

  const cells = await GridCell.find({ eventId, isOccupied: true }).select(
    'cellId row col imageUrl'
  );

  return { event, cells };
}

module.exports = {
  createEvent,
  assignCell,
  finalizeCell,
  getWallState,
};
