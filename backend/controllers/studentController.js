const Student = require('../models/Student');
const Registration = require('../models/Registration');

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin)
const getStudents = async (req, res) => {
  try {
    const { search, formation, origin, paymentStatus } = req.query;
    let query = {};

    if (paymentStatus && paymentStatus !== 'Tous' && paymentStatus !== 'الكل') {
      query.paymentStatus = paymentStatus;
    }

    if (origin && origin !== 'Tous' && origin !== 'الكل') {
      query.origin = origin;
    }

    if (formation && formation !== 'Tous' && formation !== 'الكل' && formation !== 'جميع التخصصات') {
      query.$or = [
        { formation: formation },
        { specialty: formation }
      ];
    }

    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      const searchConditions = [
        { fullName: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { formation: searchRegex }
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

    const students = await Student.find(query).sort({ createdAt: -1 }).populate('userId');

    return res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب بيانات الطلبة'
    });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private (Admin)
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('userId');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'الطالب غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Error fetching student:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب تفاصيل الطالب'
    });
  }
};

// @desc    Create student (either from registered user or manual)
// @route   POST /api/students
// @access  Private (Admin)
const createStudent = async (req, res) => {
  try {
    const {
      userId,
      fullName,
      firstName,
      lastName,
      email,
      phone,
      formation,
      specialty,
      level,
      paymentStatus,
      notes
    } = req.body;

    // Case A: Creating from existing registered user
    if (userId) {
      const user = await Registration.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'المستخدم المسجل غير موجود في النظام'
        });
      }

      // Check for duplicate: Do NOT create duplicate student if already linked
      const existingStudent = await Student.findOne({ userId: user._id });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'هذا المستخدم مسجل كطالب بالفعل في النظام',
          data: existingStudent
        });
      }

      const resolvedFullName = (fullName || user.fullName).trim();
      const resolvedFormation = (formation || user.specialty || user.training || 'ممرض(ة) متعدد(ة) التخصصات').trim();

      const student = new Student({
        userId: user._id,
        origin: 'Inscrit via application',
        fullName: resolvedFullName,
        firstName: (firstName || user.firstName || '').trim(),
        lastName: (lastName || user.lastName || '').trim(),
        email: (email || user.email || '').trim().toLowerCase(),
        phone: (phone || user.phone || '').trim(),
        formation: resolvedFormation,
        specialty: (specialty || user.specialty || resolvedFormation).trim(),
        level: (level || user.trainingLevel || 'تقني متخصص').trim(),
        paymentStatus: paymentStatus === 'Payé' ? 'Payé' : 'Non payé',
        notes: (notes || user.adminNotes || '').trim(),
        registrationDate: user.createdAt || Date.now()
      });

      await student.save();

      return res.status(201).json({
        success: true,
        message: 'تم تسجيل المترشح كطالب بنجاح',
        data: student
      });
    }

    // Case B: Manual Creation by Admin (Student never registered through application)
    const resolvedFullName = (fullName || `${firstName || ''} ${lastName || ''}`).trim();
    if (!resolvedFullName) {
      return res.status(400).json({
        success: false,
        message: 'الاسم الكامل للطالب مطلوب'
      });
    }

    const resolvedFormation = (formation || specialty || '').trim();
    if (!resolvedFormation) {
      return res.status(400).json({
        success: false,
        message: 'الشعبة أو التخصص التكويني مطلوب'
      });
    }

    const student = new Student({
      userId: null,
      origin: 'Ajouté par Admin',
      fullName: resolvedFullName,
      firstName: (firstName || '').trim(),
      lastName: (lastName || '').trim(),
      email: (email || '').trim().toLowerCase(),
      phone: (phone || '').trim(),
      formation: resolvedFormation,
      specialty: (specialty || resolvedFormation).trim(),
      level: (level || 'تقني متخصص').trim(),
      paymentStatus: paymentStatus === 'Payé' ? 'Payé' : 'Non payé',
      notes: (notes || '').trim(),
      registrationDate: new Date()
    });

    await student.save();

    return res.status(201).json({
      success: true,
      message: 'تمت إضافة الطالب بنجاح',
      data: student
    });
  } catch (error) {
    console.error('Error creating student:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'تعذر إضافة الطالب'
    });
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
// @access  Private (Admin)
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      firstName,
      lastName,
      email,
      phone,
      formation,
      specialty,
      level,
      paymentStatus,
      notes
    } = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'الطالب غير موجود'
      });
    }

    if (fullName !== undefined) student.fullName = fullName.trim();
    if (firstName !== undefined) student.firstName = firstName.trim();
    if (lastName !== undefined) student.lastName = lastName.trim();
    if (email !== undefined) student.email = email.trim().toLowerCase();
    if (phone !== undefined) student.phone = phone.trim();
    if (formation !== undefined) student.formation = formation.trim();
    if (specialty !== undefined) student.specialty = specialty.trim();
    if (level !== undefined) student.level = level.trim();
    if (paymentStatus !== undefined && ['Payé', 'Non payé'].includes(paymentStatus)) {
      student.paymentStatus = paymentStatus;
    }
    if (notes !== undefined) student.notes = notes.trim();

    await student.save();

    return res.status(200).json({
      success: true,
      message: 'تم تحديث بيانات الطالب بنجاح',
      data: student
    });
  } catch (error) {
    console.error('Error updating student:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر تحديث بيانات الطالب'
    });
  }
};

// @desc    Update student payment status
// @route   PUT /api/students/:id/payment
// @access  Private (Admin)
const updateStudentPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!paymentStatus || !['Payé', 'Non payé'].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'حالة الأداء يجب أن تكون: Payé أو Non payé'
      });
    }

    const student = await Student.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'الطالب غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: `تم تحديث حالة الأداء إلى: ${paymentStatus}`,
      data: student
    });
  } catch (error) {
    console.error('Error updating student payment:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر تحديث حالة الأداء'
    });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin)
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'الطالب غير موجود'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف الطالب بنجاح'
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر حذف الطالب'
    });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  updateStudentPayment,
  deleteStudent
};
