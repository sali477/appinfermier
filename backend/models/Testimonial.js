const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: [true, 'اسم الطالب مطلوب'],
    trim: true
  },
  specialty: {
    type: String,
    required: [true, 'التخصص مطلوب'],
    trim: true
  },
  year: {
    type: String,
    default: 'دفعة 2025'
  },
  content: {
    type: String,
    required: [true, 'نص الرأي مطلوب'],
    trim: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  avatar: {
    type: String,
    default: ''
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);

