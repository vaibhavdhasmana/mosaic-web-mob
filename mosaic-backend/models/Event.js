const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    name: { type: String, default: 'Default Event' },
    rows: { type: Number, required: true },
    cols: { type: Number, required: true },
    tileSize: { type: Number, default: 40 }, // px, used by web app to size grid
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
