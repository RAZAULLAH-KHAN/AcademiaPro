const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get role-specific dashboard analytics & summary
// @route   GET /api/dashboard
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userRole = req.user.role;

    if (userRole === 'admin') {
      const [
        totalUsers,
        totalStudents,
        totalInstructors,
        totalCourses,
        activeCourses,
        totalEnrollments,
        activeEnrollments,
        recentUsers,
        recentCourses,
        recentEnrollments,
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'instructor' }),
        Course.countDocuments(),
        Course.countDocuments({ status: 'Active' }),
        Enrollment.countDocuments(),
        Enrollment.countDocuments({ status: 'Active' }),
        User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
        Course.find().populate('instructor', 'name').sort({ createdAt: -1 }).limit(5),
        Enrollment.find()
          .populate('student', 'name email')
          .populate('course', 'title code')
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

      return res.status(200).json({
        success: true,
        message: 'Admin dashboard statistics loaded successfully',
        data: {
          role: 'admin',
          stats: {
            totalUsers,
            totalStudents,
            totalInstructors,
            totalCourses,
            activeCourses,
            totalEnrollments,
            activeEnrollments,
          },
          recentActivity: {
            users: recentUsers,
            courses: recentCourses,
            enrollments: recentEnrollments,
          },
        },
      });
    }

    if (userRole === 'instructor') {
      const assignedCourses = await Course.find({ instructor: req.user.id })
        .populate('instructor', 'name email')
        .sort({ createdAt: -1 });

      const courseIds = assignedCourses.map((c) => c._id);

      const enrollments = await Enrollment.find({ course: { $in: courseIds } })
        .populate('student', 'name email')
        .populate('course', 'title code status')
        .sort({ createdAt: -1 });

      const activeEnrollments = enrollments.filter((e) => e.status === 'Active').length;

      return res.status(200).json({
        success: true,
        message: 'Instructor dashboard statistics loaded successfully',
        data: {
          role: 'instructor',
          stats: {
            assignedCoursesCount: assignedCourses.length,
            totalStudentsTaught: enrollments.length,
            activeEnrollmentsCount: activeEnrollments,
          },
          assignedCourses,
          recentEnrollments: enrollments.slice(0, 5),
        },
      });
    }

    if (userRole === 'student') {
      const enrollments = await Enrollment.find({ student: req.user.id })
        .populate({
          path: 'course',
          populate: {
            path: 'instructor',
            select: 'name email',
          },
        })
        .sort({ createdAt: -1 });

      const totalAvailableCourses = await Course.countDocuments({ status: 'Active' });
      const completedCount = enrollments.filter((e) => e.status === 'Completed').length;
      const activeCount = enrollments.filter((e) => e.status === 'Active').length;

      return res.status(200).json({
        success: true,
        message: 'Student dashboard statistics loaded successfully',
        data: {
          role: 'student',
          stats: {
            enrolledCoursesCount: enrollments.length,
            activeCoursesCount: activeCount,
            completedCoursesCount: completedCount,
            availableCoursesCount: totalAvailableCourses,
          },
          enrollments,
        },
      });
    }

    res.status(400).json({
      success: false,
      message: 'Unknown user role',
    });
  } catch (err) {
    next(err);
  }
};
