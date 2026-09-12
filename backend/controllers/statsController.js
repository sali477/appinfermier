const Training = require('../models/Training');
const Registration = require('../models/Registration');
const Student = require('../models/Student');
const ContactMessage = require('../models/ContactMessage');
const FAQ = require('../models/FAQ');
const Testimonial = require('../models/Testimonial');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/stats/dashboard
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      paidStudentsCount,
      unpaidStudentsCount,
      totalTrainings,
      totalContacts,
      unreadContacts,
      newRegistrations,
      enCoursRegistrations,
      acceptesRegistrations,
      refusesRegistrations,
      recentRegistrations,
      recentStudents,
      recentMessages,
      studentsByFormation
    ] = await Promise.all([
      Registration.countDocuments(), // Nombre total d'utilisateurs inscrits
      Student.countDocuments(), // Nombre total d'étudiants
      Student.countDocuments({ paymentStatus: 'Payé' }), // Nombre d'étudiants Payé
      Student.countDocuments({ paymentStatus: 'Non payé' }), // Nombre d'étudiants Non payé
      Training.countDocuments(),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      Registration.countDocuments({ status: 'جديد' }),
      Registration.countDocuments({ status: 'قيد المعالجة' }),
      Registration.countDocuments({ status: 'مقبول' }),
      Registration.countDocuments({ status: 'مرفوض' }),
      Registration.find().sort({ createdAt: -1 }).limit(6),
      Student.find().sort({ createdAt: -1 }).limit(6),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5),
      Student.aggregate([
        {
          $group: {
            _id: '$formation',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ])
    ]);

    return res.status(200).json({
      success: true,
      data: {
        counts: {
          totalUsers, // Nombre total d'utilisateurs inscrits
          totalRegistrations: totalUsers,
          totalStudents, // Nombre total d'étudiants
          paidStudentsCount, // Nombre d'étudiants Payé
          unpaidStudentsCount, // Nombre d'étudiants Non payé
          trainings: totalTrainings,
          contacts: totalContacts,
          unreadContacts,
          newRegistrations,
          enCoursRegistrations,
          acceptesRegistrations,
          refusesRegistrations
        },
        studentsByFormation: studentsByFormation.map(s => ({
          formation: s._id || 'غير محدد',
          count: s.count
        })),
        recentRegistrations,
        recentStudents,
        recentMessages
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'تعذر جلب الإحصائيات'
    });
  }
};

module.exports = {
  getDashboardStats
};
