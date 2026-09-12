const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'السؤال مطلوب'],
    trim: true
  },
  answer: {
    type: String,
    required: [true, 'الجواب مطلوب'],
    trim: true
  },
  category: {
    type: String,
    trim: true,
    default: 'عام'
  },
  order: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('FAQ', faqSchema);

