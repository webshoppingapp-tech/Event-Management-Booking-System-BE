const mongoose = require('mongoose');

const serviceSchema = mongoose.Schema({
  name: { type: String, required: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Catering', 'Decor', 'Entertainment', 'Photography', 'Other'] 
  },
  price: { type: Number, required: true },
  description: { type: String },
  perGuest: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
