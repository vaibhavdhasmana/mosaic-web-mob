const mongoose = require('mongoose');

const gridCellSchema = new mongoose.Schema({
  eventId: { type: String, required: true, index: true },
  cellId: { type: Number, required: true }, // unique within an event, e.g. row*cols + col
  row: { type: Number, required: true },
  col: { type: Number, required: true },
  isOccupied: { type: Boolean, default: false, index: true },
  isCenter: { type: Boolean, default: false },
  guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', default: null },
  imageUrl: { type: String, default: null },
});

// Composite index for fast lookups within an event
gridCellSchema.index({ eventId: 1, cellId: 1 }, { unique: true });
gridCellSchema.index({ eventId: 1, isOccupied: 1 });

module.exports = mongoose.model('GridCell', gridCellSchema);
