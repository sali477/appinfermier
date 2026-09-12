const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Registration',
    default: null
  },
  origin: {
    type: String,
    enum: ['Inscrit via application', 'Ajouté par Admin'],
    default: 'Ajouté par Admin'
  },
  fullName: {
    type: String,
    required: [true, 'الاسم الكامل للطالب مطلوب'],
    trim: true
  },
  firstName: {
    type: String,
    trim: true,
    default: ''
  },
  lastName: {
    type: String,
    trim: true,
    default: ''
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: ''
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  formation: {
    type: String,
    required: [true, 'التخصص أو الشعبة التكوينية مطلوبة'],
    trim: true
  },
  specialty: {
    type: String,
    trim: true,
    default: ''
  },
  level: {
    type: String,
    trim: true,
    default: 'تقني متخصص'
  },
  paymentStatus: {
    type: String,
    enum: ['Payé', 'Non payé'],
    default: 'Non payé'
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  registrationDate: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
