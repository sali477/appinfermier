const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'الاسم الكامل مطلوب'],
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
    required: [true, 'رقم الهاتف مطلوب'],
    trim: true
  },
  trainingLevel: {
    type: String,
    trim: true,
    default: 'تقني متخصص'
  },
  specialty: {
    type: String,
    trim: true,
    default: ''
  },
  training: {
    type: String,
    required: [true, 'التخصص المطلوب مطلوب'],
    trim: true
  },
  trainingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Training',
    default: null
  },
  educationLevel: {
    type: String,
    trim: true,
    default: 'غير محدد'
  },
  message: {
    type: String,
    trim: true,
    default: ''
  },
  preferredContactMethod: {
    type: String,
    enum: ['الهاتف', 'الواتساب', 'البريد الإلكتروني'],
    default: 'الهاتف'
  },
  type: {
    type: String,
    enum: ['registration', 'info_request'],
    default: 'registration'
  },
  status: {
    type: String,
    enum: ['جديد', 'قيد المعالجة', 'تم التواصل', 'مقبول', 'مرفوض'],
    default: 'جديد'
  },
  paymentStatus: {
    type: String,
    enum: ['Payé', 'Non payé', 'En attente'],
    default: 'Non payé'
  },
  paymentAmount: {
    type: Number,
    default: 1500
  },
  paymentDate: {
    type: Date,
    default: null
  },
  paymentMethod: {
    type: String,
    default: ''
  },
  adminNotes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Registration', registrationSchema);

