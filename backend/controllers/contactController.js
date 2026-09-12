const ContactMessage = require('../models/ContactMessage');

// @desc    Submit new contact message
// @route   POST /api/contact
// @access  Public
const submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'يرجى إدخال الاسم، رقم الهاتف، والرسالة'
      });
    }

    const newContact = new ContactMessage({
      name: name.trim(),
      email: email ? email.trim().toLowerCase() : '',
      phone: phone.trim(),
      subject: subject ? subject.trim() : 'استفسار من الموقع',
      message: message.trim()
    });

    await newContact.save();

    return res.status(201).json({
      success: true,
      message: 'تم إرسال رسالتك بنجاح. شكراً لتواصلك معنا!',
      data: newContact
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر إرسال الرسالة. يرجى المحاولة لاحقاً.'
    });
  }
};

// @desc    Get all contact messages
// @route   GET /api/contact
// @access  Private (Admin)
const getContacts = async (req, res) => {
  try {
    const { search, unreadOnly } = req.query;
    let query = {};

    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    const messages = await ContactMessage.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب الرسائل'
    });
  }
};

// @desc    Mark message as read/unread
// @route   PUT /api/contact/:id/read
// @access  Private (Admin)
const toggleReadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const msg = await ContactMessage.findById(id);

    if (!msg) {
      return res.status(404).json({
        success: false,
        message: 'الرسالة غير موجودة'
      });
    }

    msg.isRead = !msg.isRead;
    await msg.save();

    return res.status(200).json({
      success: true,
      message: msg.isRead ? 'تم تعيين الرسالة كمقروءة' : 'تم تعيين الرسالة كغير مقروءة',
      data: msg
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر تحديث حالة الرسالة'
    });
  }
};

// @desc    Delete message
// @route   DELETE /api/contact/:id
// @access  Private (Admin)
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ContactMessage.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'الرسالة غير موجودة'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف الرسالة بنجاح'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر حذف الرسالة'
    });
  }
};

module.exports = {
  submitContact,
  getContacts,
  toggleReadStatus,
  deleteContact
};

