const Registration = require('../models/Registration');

// @desc    Create new registration or information request
// @route   POST /api/registrations
// @access  Public
const createRegistration = async (req, res) => {
  try {
    const {
      fullName,
      firstName,
      lastName,
      email,
      phone,
      trainingLevel,
      specialty,
      training,
      trainingId,
      educationLevel,
      message,
      preferredContactMethod,
      type
    } = req.body;

    const resolvedFullName = (fullName || `${firstName || ''} ${lastName || ''}`).trim();
    const resolvedSpecialty = (specialty || training || '').trim();
    const resolvedLevel = (trainingLevel || 'تقني متخصص').trim();

    if (!resolvedFullName || !phone || !resolvedSpecialty) {
      return res.status(400).json({
        success: false,
        message: 'يرجى ملء الحقول الإجبارية: الاسم الكامل، رقم الهاتف، والتخصص'
      });
    }

    const registration = new Registration({
      fullName: resolvedFullName,
      firstName: (firstName || '').trim(),
      lastName: (lastName || '').trim(),
      email: email ? email.trim().toLowerCase() : '',
      phone: phone.trim(),
      trainingLevel: resolvedLevel,
      specialty: resolvedSpecialty,
      training: resolvedSpecialty,
      trainingId: trainingId || null,
      educationLevel: educationLevel || 'غير محدد',
      message: message ? message.trim() : '',
      preferredContactMethod: preferredContactMethod || 'الهاتف',
      type: type || 'registration',
      status: 'جديد'
    });

    await registration.save();

    return res.status(201).json({
      success: true,
      message: 'تم إرسال طلبك بنجاح. سنتواصل معك في أقرب وقت.',
      data: registration
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر إرسال الطلب. يرجى المحاولة لاحقاً أو الاتصال بنا مباشرة.'
    });
  }
};

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Private (Admin)
const getRegistrations = async (req, res) => {
  try {
    const { status, type, search, trainingLevel, level, specialty, paymentStatus } = req.query;
    let query = {};

    if (status && status !== 'الكل' && status !== 'Tous') {
      query.status = status;
    }

    if (paymentStatus && paymentStatus !== 'الكل' && paymentStatus !== 'Tous') {
      query.paymentStatus = paymentStatus;
    }

    if (type && type !== 'الكل' && type !== 'Tous') {
      query.type = type;
    }

    const levelFilter = trainingLevel || level;
    if (levelFilter && levelFilter !== 'الكل' && levelFilter !== 'Tous') {
      query.trainingLevel = levelFilter;
    }

    if (specialty && specialty !== 'الكل' && specialty !== 'Tous' && specialty !== 'جميع التخصصات') {
      query.$or = [
        { specialty: specialty },
        { training: specialty }
      ];
    }

    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      const searchConditions = [
        { fullName: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { training: searchRegex },
        { specialty: searchRegex }
      ];

      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { $or: searchConditions }
        ];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const registrations = await Registration.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    console.error('Error fetching registrations:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب طلبات التسجيل'
    });
  }
};

// @desc    Update registration status
// @route   PUT /api/registrations/:id/status
// @access  Private (Admin)
const updateRegistrationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = ['جديد', 'قيد المعالجة', 'مقبول', 'مرفوض', 'تم التواصل'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'الحالة غير صحيحة'
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    const updated = await Registration.findByIdAndUpdate(id, updateData, { new: true });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم تحديث حالة الطلب بنجاح',
      data: updated
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر تحديث الحالة'
    });
  }
};

// @desc    Delete registration
// @route   DELETE /api/registrations/:id
// @access  Private (Admin)
const deleteRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Registration.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف الطلب بنجاح'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'تعذر حذف الطلب'
    });
  }
};

// @desc    Update registration payment status
// @route   PUT /api/registrations/:id/payment
// @access  Private (Admin)
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, paymentAmount, paymentMethod, paymentDate } = req.body;

    const validPaymentStatuses = ['Payé', 'Non payé', 'En attente'];
    if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'حالة الأداء غير صالحة. الحالات المسموحة: Payé, Non payé, En attente'
      });
    }

    const updateData = {};
    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
      if (paymentStatus === 'Payé') {
        updateData.paymentDate = paymentDate || new Date();
      } else if (paymentStatus === 'Non payé') {
        updateData.paymentDate = null;
      }
    }
    if (paymentAmount !== undefined) updateData.paymentAmount = Number(paymentAmount);
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;

    const updated = await Registration.findByIdAndUpdate(id, updateData, { new: true });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم تحديث حالة الأداء بنجاح',
      data: updated
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر تحديث حالة الأداء'
    });
  }
};

module.exports = {
  createRegistration,
  getRegistrations,
  updateRegistrationStatus,
  updatePaymentStatus,
  deleteRegistration
};
