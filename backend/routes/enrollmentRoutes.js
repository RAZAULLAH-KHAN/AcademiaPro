const express = require('express');
const router = express.Router();
const {
  getEnrollments,
  createEnrollment,
  updateEnrollmentStatus,
  deleteEnrollment,
} = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getEnrollments)
  .post(createEnrollment);

router.route('/:id')
  .put(authorize('admin', 'instructor'), updateEnrollmentStatus)
  .delete(deleteEnrollment);

module.exports = router;
