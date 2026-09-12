const FAQ = require('../models/FAQ');

// @desc    Get all FAQs
// @route   GET /api/faqs
// @access  Public
const getFaqs = async (req, res) => {
  try {
    const { activeOnly } = req.query;
    let query = {};

    if (activeOnly !== 'false') {
      query.active = true;
    }

    const faqs = await FAQ.find(query).sort({ order: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: faqs.length,
      data: faqs
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب الأسئلة الشائعة'
    });
  }
};

// @desc    Create FAQ
// @route   POST /api/faqs
// @access  Private (Admin)
const createFaq = async (req, res) => {
  try {
    const { question, answer, category, order, active } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'السؤال والإجابة مطلوبان'
      });
    }

    const faq = new FAQ({
      question: question.trim(),
      answer: answer.trim(),
      category: category || 'عام',
      order: Number(order) || 0,
      active: active !== undefined ? Boolean(active) : true
    });

    await faq.save();

    return res.status(201).json({
      success: true,
      message: 'تم إضافة السؤال بنجاح',
      data: faq
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'تعذر إضافة السؤال'
    });
  }
};

// @desc    Update FAQ
// @route   PUT /api/faqs/:id
// @access  Private (Admin)
const updateFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await FAQ.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'السؤال غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم تعديل السؤال بنجاح',
      data: updated
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'تعذر تعديل السؤال'
    });
  }
};

// @desc    Delete FAQ
// @route   DELETE /api/faqs/:id
// @access  Private (Admin)
const deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await FAQ.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'السؤال غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف السؤال بنجاح'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر حذف السؤال'
    });
  }
};

module.exports = {
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq
};

