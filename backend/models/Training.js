const mongoose = require('mongoose');
const slugify = require('slugify');

const trainingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'اسم التخصص مطلوب'],
    trim: true
  },
  frenchTitle: {
    type: String,
    trim: true,
    default: ''
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  shortDescription: {
    type: String,
    required: [true, 'الوصف القصير مطلوب'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'الوصف الكامل مطلوب']
  },
  category: {
    type: String,
    required: [true, 'سلك التكوين مطلوب'],
    enum: ['التأهيل', 'تقني', 'تقني متخصص'],
    default: 'تقني متخصص'
  },
  duration: {
    type: String,
    required: [true, 'مدة التكوين مطلوبة'],
    default: 'سنتان (24 شهراً)'
  },
  price: {
    type: Number,
    required: [true, 'واجبات التكوين مطلوبة'],
    default: 1000
  },
  priceUnit: {
    type: String,
    default: 'درهم / شهرياً'
  },
  registrationFee: {
    type: Number,
    required: [true, 'رسوم التسجيل مطلوبة'],
    default: 1500
  },
  totalPrice: {
    type: Number,
    default: 0
  },
  level: {
    type: String,
    required: [true, 'المستوى الدراسي المطلوب مطلوب'],
    default: 'مستوى البكالوريا أو حاصل على شهادة البكالوريا'
  },
  requirements: [{
    type: String,
    trim: true
  }],
  objectives: [{
    type: String,
    trim: true
  }],
  program: [{
    moduleName: String,
    description: String,
    hours: String
  }],
  theoreticalTraining: {
    type: String,
    default: ''
  },
  practicalTraining: {
    type: String,
    default: ''
  },
  internships: {
    type: String,
    default: ''
  },
  careerOpportunities: [{
    type: String,
    trim: true
  }],
  certification: {
    type: String,
    default: 'دبلوم معتمد من طرف الدولة يمكن من الاندماج في القطاع العام والخاص'
  },
  requiredDocuments: [{
    type: String,
    trim: true
  }],
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80'
  },
  featured: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Auto-calculate totalPrice if 0 before saving
trainingSchema.pre('save', function(next) {
  if (!this.totalPrice || this.totalPrice === 0) {
    this.totalPrice = (this.price * 10 * 2) + this.registrationFee; // 10 months * 2 years + fee approx
  }
  next();
});

module.exports = mongoose.model('Training', trainingSchema);

