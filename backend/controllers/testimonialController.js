const Testimonial = require('../models/Testimonial');

// @desc    Get all testimonials
// @route   GET /api/testimonials
// @access  Public
const getTestimonials = async (req, res) => {
  try {
    const { activeOnly } = req.query;
    let query = {};

    if (activeOnly !== 'false') {
      query.active = true;
    }

    const testimonials = await Testimonial.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: testimonials.length,
      data: testimonials
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب آراء الخريجين'
    });
  }
};

// @desc    Create Testimonial
// @route   POST /api/testimonials
// @access  Private (Admin)
const createTestimonial = async (req, res) => {
  try {
    const { studentName, specialty, year, content, rating, avatar, active } = req.body;

    if (!studentName || !specialty || !content) {
      return res.status(400).json({
        success: false,
        message: 'الاسم، التخصص، والشهادة/الرأي مطلوبة'
      });
    }

    const testimonial = new Testimonial({
      studentName: studentName.trim(),
      specialty: specialty.trim(),
      year: year ? year.trim() : 'خريج المعهد',
      content: content.trim(),
      rating: Number(rating) || 5,
      avatar: avatar || '',
      active: active !== undefined ? Boolean(active) : true
    });

    await testimonial.save();

    return res.status(201).json({
      success: true,
      message: 'تم إضافة رأي الطالب بنجاح',
      data: testimonial
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'تعذر إضافة رأي الطالب'
    });
  }
};

// @desc    Update Testimonial
// @route   PUT /api/testimonials/:id
// @access  Private (Admin)
const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Testimonial.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'الرأي غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم تعديل الرأي بنجاح',
      data: updated
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'تعذر تعديل الرأي'
    });
  }
};

// @desc    Delete Testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private (Admin)
const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Testimonial.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'الرأي غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف الرأي بنجاح'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر حذف الرأي'
    });
  }
};

module.exports = {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial
};

