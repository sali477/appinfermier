const Training = require('../models/Training');
const Registration = require('../models/Registration');
const slugify = require('slugify');

// Helper to generate a clean URL slug
const createSlug = (title, frenchTitle) => {
  if (frenchTitle && frenchTitle.trim()) {
    return slugify(frenchTitle.trim(), { lower: true, strict: true });
  }
  // If Arabic only, map common keywords or slugify
  const transliterated = slugify(title, { lower: true, strict: true });
  if (transliterated && transliterated.length > 2) return transliterated;
  return 'formation-' + Date.now();
};

// @desc    Get all trainings (Public / Admin)
// @route   GET /api/trainings
// @access  Public
const getTrainings = async (req, res) => {
  try {
    const { category, search, activeOnly } = req.query;
    let query = {};

    // Filter by active status for visitors, admin can pass activeOnly=false to see all
    if (activeOnly !== 'false') {
      query.active = true;
    }

    if (category && category !== 'الكل') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { frenchTitle: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const trainings = await Training.find(query).sort({ order: 1, createdAt: -1 });

    // Calculate real registered count per specialty
    const registrationCounts = await Registration.aggregate([
      {
        $project: {
          spec: { $ifNull: ['$specialty', '$training'] }
        }
      },
      {
        $group: {
          _id: '$spec',
          count: { $sum: 1 }
        }
      }
    ]);

    const countMap = {};
    registrationCounts.forEach(item => {
      if (item._id) countMap[item._id] = item.count;
    });

    const trainingsWithCounts = trainings.map(t => {
      const doc = t.toObject ? t.toObject() : { ...t };
      let count = countMap[t.title] || 0;
      if (!count && t.frenchTitle) count = countMap[t.frenchTitle] || 0;
      if (!count) {
        for (const [k, v] of Object.entries(countMap)) {
          if (k && (k.includes(t.title) || t.title.includes(k))) {
            count += v;
          }
        }
      }
      doc.registeredCount = count;
      return doc;
    });

    return res.status(200).json({
      success: true,
      count: trainingsWithCounts.length,
      data: trainingsWithCounts
    });
  } catch (error) {
    console.error('Error fetching trainings:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب التخصصات'
    });
  }
};

// @desc    Get single training by slug or ID
// @route   GET /api/trainings/:slugOrId
// @access  Public
const getTrainingBySlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;

    let training;
    if (slugOrId.match(/^[0-9a-fA-F]{24}$/)) {
      training = await Training.findById(slugOrId);
    } else {
      training = await Training.findOne({ slug: slugOrId });
    }

    if (!training) {
      return res.status(404).json({
        success: false,
        message: 'التخصص غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      data: training
    });
  } catch (error) {
    console.error('Error fetching training detail:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب تفاصيل التخصص'
    });
  }
};

// @desc    Create new training
// @route   POST /api/trainings
// @access  Private (Admin)
const createTraining = async (req, res) => {
  try {
    const {
      title,
      frenchTitle,
      slug,
      shortDescription,
      description,
      category,
      duration,
      price,
      priceUnit,
      registrationFee,
      totalPrice,
      level,
      requirements,
      objectives,
      program,
      theoreticalTraining,
      practicalTraining,
      internships,
      careerOpportunities,
      certification,
      requiredDocuments,
      image,
      featured,
      active
    } = req.body;

    const generatedSlug = (slug && slug.trim()) 
      ? slugify(slug.trim(), { lower: true, strict: true }) 
      : createSlug(title, frenchTitle);

    // Check slug uniqueness
    const existing = await Training.findOne({ slug: generatedSlug });
    const finalSlug = existing ? `${generatedSlug}-${Date.now().toString().slice(-4)}` : generatedSlug;

    const newTraining = new Training({
      title,
      frenchTitle: frenchTitle || '',
      slug: finalSlug,
      shortDescription,
      description,
      category: category || 'تقني متخصص',
      duration: duration || 'سنتان (24 شهراً)',
      price: Number(price) || 1000,
      priceUnit: priceUnit || 'درهم / شهرياً',
      registrationFee: Number(registrationFee) || 1500,
      totalPrice: Number(totalPrice) || 0,
      level: level || 'مستوى البكالوريا أو حاصل على شهادة البكالوريا',
      requirements: Array.isArray(requirements) ? requirements : (requirements ? requirements.split('\n').filter(Boolean) : []),
      objectives: Array.isArray(objectives) ? objectives : (objectives ? objectives.split('\n').filter(Boolean) : []),
      program: Array.isArray(program) ? program : [],
      theoreticalTraining: theoreticalTraining || '',
      practicalTraining: practicalTraining || '',
      internships: internships || '',
      careerOpportunities: Array.isArray(careerOpportunities) ? careerOpportunities : (careerOpportunities ? careerOpportunities.split('\n').filter(Boolean) : []),
      certification: certification || 'دبلوم معتمد من طرف الدولة',
      requiredDocuments: Array.isArray(requiredDocuments) ? requiredDocuments : (requiredDocuments ? requiredDocuments.split('\n').filter(Boolean) : []),
      image: image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
      featured: Boolean(featured),
      active: active !== undefined ? Boolean(active) : true
    });

    await newTraining.save();

    return res.status(201).json({
      success: true,
      message: 'تم إضافة التخصص بنجاح',
      data: newTraining
    });
  } catch (error) {
    console.error('Error creating training:', error);
    return res.status(400).json({
      success: false,
      message: error.message || 'تعذر إضافة التخصص'
    });
  }
};

// @desc    Update existing training
// @route   PUT /api/trainings/:id
// @access  Private (Admin)
const updateTraining = async (req, res) => {
  try {
    const { id } = req.params;

    const training = await Training.findById(id);
    if (!training) {
      return res.status(404).json({
        success: false,
        message: 'التخصص غير موجود'
      });
    }

    const updates = { ...req.body };

    // Format string arrays if sent as text from forms
    if (updates.requirements && typeof updates.requirements === 'string') {
      updates.requirements = updates.requirements.split('\n').map(s => s.trim()).filter(Boolean);
    }
    if (updates.objectives && typeof updates.objectives === 'string') {
      updates.objectives = updates.objectives.split('\n').map(s => s.trim()).filter(Boolean);
    }
    if (updates.careerOpportunities && typeof updates.careerOpportunities === 'string') {
      updates.careerOpportunities = updates.careerOpportunities.split('\n').map(s => s.trim()).filter(Boolean);
    }
    if (updates.requiredDocuments && typeof updates.requiredDocuments === 'string') {
      updates.requiredDocuments = updates.requiredDocuments.split('\n').map(s => s.trim()).filter(Boolean);
    }

    if (updates.price) updates.price = Number(updates.price);
    if (updates.registrationFee) updates.registrationFee = Number(updates.registrationFee);
    if (updates.totalPrice) updates.totalPrice = Number(updates.totalPrice);

    const updated = await Training.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

    return res.status(200).json({
      success: true,
      message: 'تم تعديل التخصص والأسعار بنجاح',
      data: updated
    });
  } catch (error) {
    console.error('Error updating training:', error);
    return res.status(400).json({
      success: false,
      message: error.message || 'تعذر تعديل التخصص'
    });
  }
};

// @desc    Delete training
// @route   DELETE /api/trainings/:id
// @access  Private (Admin)
const deleteTraining = async (req, res) => {
  try {
    const { id } = req.params;
    const training = await Training.findByIdAndDelete(id);

    if (!training) {
      return res.status(404).json({
        success: false,
        message: 'التخصص غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف التخصص بنجاح'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر حذف التخصص'
    });
  }
};

module.exports = {
  getTrainings,
  getTrainingBySlug,
  createTraining,
  updateTraining,
  deleteTraining
};

