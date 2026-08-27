const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Get enrollments (role-aware)
// @route   GET /api/enrollments
// @access  Private
exports.getEnrollments = async (req, res, next) => {
  try {
    const query = {};

    if (req.user.role === 'student') {
      // Student only sees their own enrollments
      query.student = req.user.id;
    } else if (req.user.role === 'instructor') {
      // Instructor sees enrollments for their assigned courses
      const instructorCourses = await Course.find({ instructor: req.user.id }).select('_id');
      const courseIds = instructorCourses.map((c) => c._id);
      query.course = { $in: courseIds };
    } else if (req.user.role === 'admin') {
      // Admin can filter by course, student, or status
      if (req.query.course) query.course = req.query.course;
      if (req.query.student) query.student = req.query.student;
      if (req.query.status && ['Active', 'Completed'].includes(req.query.status)) {
        query.status = req.query.status;
      }
    }

    const enrollments = await Enrollment.find(query)
      .populate('student', 'name email role')
      .populate({
        path: 'course',
        select: 'title code description duration status instructor',
        populate: {
          path: 'instructor',
          select: 'name email',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      message: 'Enrollments retrieved successfully',
      data: { enrollments },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create enrollment (Enroll in a course)
// @route   POST /api/enrollments
// @access  Private (Student self-enroll, Admin enroll any)
exports.createEnrollment = async (req, res, next) => {
  try {
    let { courseId, studentId, status } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide courseId',
      });
    }

    // Resolve student ID
    let targetStudentId = req.user.id;
    if (req.user.role === 'admin' && studentId) {
      targetStudentId = studentId;
    }

    // Verify student exists
    const student = await User.findById(targetStudentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
    }

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    if (course.status === 'Inactive' && req.user.role === 'student') {
      return res.status(400).json({
        success: false,
        message: 'Cannot enroll in an inactive course',
      });
    }

    // Check duplicate
    const existingEnrollment = await Enrollment.findOne({
      student: targetStudentId,
      course: courseId,
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Student is already enrolled in this course',
      });
    }

    const enrollment = await Enrollment.create({
      student: targetStudentId,
      course: courseId,
      status: status || 'Active',
      enrollmentDate: new Date(),
    });

    const populatedEnrollment = await Enrollment.findById(enrollment._id)
      .populate('student', 'name email role')
      .populate({
        path: 'course',
        select: 'title code description duration status instructor',
        populate: {
          path: 'instructor',
          select: 'name email',
        },
      });

    res.status(201).json({
      success: true,
      message: 'Enrolled in course successfully',
      data: { enrollment: populatedEnrollment },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update enrollment status
// @route   PUT /api/enrollments/:id
// @access  Private (Admin or Instructor)
exports.updateEnrollmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['Active', 'Completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid status (Active or Completed)',
      });
    }

    const enrollment = await Enrollment.findById(req.params.id).populate('course');

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: `Enrollment record not found with id ${req.params.id}`,
      });
    }

    // If instructor, make sure the enrollment belongs to their course
    if (
      req.user.role === 'instructor' &&
      enrollment.course.instructor.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage enrollments for your assigned courses',
      });
    }

    enrollment.status = status;
    await enrollment.save();

    const updated = await Enrollment.findById(enrollment._id)
      .populate('student', 'name email role')
      .populate('course', 'title code duration status');

    res.status(200).json({
      success: true,
      message: 'Enrollment status updated successfully',
      data: { enrollment: updated },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete/Cancel enrollment
// @route   DELETE /api/enrollments/:id
// @access  Private (Admin or Student self-cancel)
exports.deleteEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: `Enrollment record not found with id ${req.params.id}`,
      });
    }

    // Role check: Student can cancel their own enrollment, Admin can cancel any
    if (req.user.role === 'student' && enrollment.student.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this enrollment',
      });
    }

    await enrollment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Enrollment cancelled successfully',
      data: {},
    });
  } catch (err) {
    next(err);
  }
};
