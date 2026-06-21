const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    imageUrl: { type: String, required: true },
    cellId: { type: Number },
    row: { type: Number },
    col: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Guest', guestSchema);
