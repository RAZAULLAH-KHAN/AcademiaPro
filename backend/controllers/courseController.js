const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// @desc    Get all courses (with filters)
// @route   GET /api/courses
// @access  Public / Authenticated
exports.getCourses = async (req, res, next) => {
  try {
    const { status, instructor, search } = req.query;
    const query = {};

    if (status && ['Active', 'Inactive'].includes(status)) {
      query.status = status;
    }

    if (instructor) {
      query.instructor = instructor;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // If caller is an instructor viewing courses, we can allow querying assigned courses
    const courses = await Course.find(query)
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      message: 'Courses retrieved successfully',
      data: { courses },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public / Authenticated
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      'instructor',
      'name email role'
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course not found with id ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course retrieved successfully',
      data: { course },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private/Admin
exports.createCourse = async (req, res, next) => {
  try {
    const { title, code, description, instructor, duration, status } = req.body;

    if (!title || !code || !description || !instructor || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, code, description, instructor, and duration',
      });
    }

    // Check if course code already exists
    const existingCode = await Course.findOne({ code: code.toUpperCase().trim() });
    if (existingCode) {
      return res.status(400).json({
        success: false,
        message: `A course with code '${code.toUpperCase()}' already exists`,
      });
    }

    // Check instructor validity
    const instructorUser = await User.findById(instructor);
    if (!instructorUser || (instructorUser.role !== 'instructor' && instructorUser.role !== 'admin')) {
      return res.status(400).json({
        success: false,
        message: 'Assigned user must exist and have the instructor or admin role',
      });
    }

    const course = await Course.create({
      title: title.trim(),
      code: code.toUpperCase().trim(),
      description: description.trim(),
      instructor,
      duration: duration.trim(),
      status: status || 'Active',
    });

    const populatedCourse = await Course.findById(course._id).populate(
      'instructor',
      'name email'
    );

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: { course: populatedCourse },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Admin or Assigned Instructor)
exports.updateCourse = async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course not found with id ${req.params.id}`,
      });
    }

    // Check permissions: Admin can update all; Instructor can update only their assigned courses
    if (req.user.role === 'instructor' && course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Instructors can only update courses assigned to them',
      });
    }

    const { title, code, description, instructor, duration, status } = req.body;

    // Check duplicate code if code changed
    if (code && code.toUpperCase().trim() !== course.code) {
      const codeExists = await Course.findOne({ code: code.toUpperCase().trim() });
      if (codeExists) {
        return res.status(400).json({
          success: false,
          message: `Course code '${code.toUpperCase()}' is already taken`,
        });
      }
      course.code = code.toUpperCase().trim();
    }

    if (title) course.title = title.trim();
    if (description) course.description = description.trim();
    if (duration) course.duration = duration.trim();
    if (status) course.status = status;

    // Only admin can reassign instructor
    if (instructor && req.user.role === 'admin') {
      const instructorUser = await User.findById(instructor);
      if (!instructorUser) {
        return res.status(400).json({
          success: false,
          message: 'Selected instructor user not found',
        });
      }
      course.instructor = instructor;
    }

    await course.save();

    const updatedCourse = await Course.findById(course._id).populate(
      'instructor',
      'name email'
    );

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: { course: updatedCourse },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course not found with id ${req.params.id}`,
      });
    }

    // Cascade delete enrollments associated with this course
    await Enrollment.deleteMany({ course: req.params.id });
    await course.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Course and related enrollments deleted successfully',
      data: {},
    });
  } catch (err) {
    next(err);
  }
};
