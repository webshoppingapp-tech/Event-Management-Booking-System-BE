const mongoose = require('mongoose');

const venueSchema = mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  capacity: { type: Number, required: true },
  basePrice: { type: Number, required: true },
  description: { type: String },
  images: [{ type: String }],
  amenities: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Venue', venueSchema);
