import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { courseService, userService, enrollmentService } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  GraduationCap,
  Clock,
  User,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

const CoursesPage = () => {
  const { user: currentUser, isAdmin, isInstructor, isStudent } = useAuth();
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [alert, setAlert] = useState(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    description: '',
    instructor: '',
    duration: '',
    status: 'Active',
  });

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const fetchCoursesAndData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const coursesRes = await courseService.getCourses(params);
      if (coursesRes.success) {
        setCourses(coursesRes.data.courses || []);
      }

      // Fetch instructors list if admin or user creating courses
      if (isAdmin) {
        const usersRes = await userService.getUsers();
        if (usersRes.success) {
          const faculty = usersRes.data.users.filter(
            (u) => u.role === 'instructor' || u.role === 'admin'
          );
          setInstructors(faculty);
        }
      }

      // If student, fetch current enrollments to disable duplicate enroll button
      if (isStudent) {
        const enrRes = await enrollmentService.getEnrollments();
        if (enrRes.success) {
          setMyEnrollments(enrRes.data.enrollments || []);
        }
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoursesAndData();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCoursesAndData();
  };

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      code: '',
      description: '',
      instructor: instructors[0]?._id || '',
      duration: '8 Weeks',
      status: 'Active',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (course) => {
    setSelectedCourse(course);
    setFormData({
      title: course.title,
      code: course.code,
      description: course.description,
      instructor: course.instructor?._id || '',
      duration: course.duration,
      status: course.status,
    });
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (course) => {
    setSelectedCourse(course);
    setIsDeleteModalOpen(true);
  };

  // Submit Add Course (Admin)
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.code || !formData.description || !formData.instructor) {
      showAlert('error', 'Please complete all required course fields');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await courseService.createCourse(formData);
      if (res.success) {
        showAlert('success', 'Course created successfully');
        setIsAddModalOpen(false);
        fetchCoursesAndData();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to create course');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit Course (Admin or assigned Instructor)
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const res = await courseService.updateCourse(selectedCourse._id, formData);
      if (res.success) {
        showAlert('success', 'Course updated successfully');
        setIsEditModalOpen(false);
        fetchCoursesAndData();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to update course');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm Delete (Admin)
  const handleDeleteConfirm = async () => {
    try {
      setIsSubmitting(true);
      const res = await courseService.deleteCourse(selectedCourse._id);
      if (res.success) {
        showAlert('success', 'Course deleted successfully');
        setIsDeleteModalOpen(false);
        fetchCoursesAndData();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to delete course');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Student Enroll Action
  const handleEnroll = async (courseId) => {
    try {
      setIsSubmitting(true);
      const res = await enrollmentService.createEnrollment({ courseId });
      if (res.success) {
        showAlert('success', 'Successfully enrolled in course!');
        fetchCoursesAndData();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to enroll');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEnrolledInCourse = (courseId) => {
    return myEnrollments.some((e) => e.course?._id === courseId);
  };

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-brand-600" />
            Course Catalog & Curriculum
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse all institute programs, track curriculum details, and manage courses
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Course</span>
          </button>
        )}
      </div>

      {/* Alert Notifications */}
      {alert && (
        <div
          className={`mb-6 p-4 rounded-xl text-sm flex items-center gap-2.5 border ${
            alert.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {alert.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 mb-6 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearch} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by title, code, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 w-full sm:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Course Cards Grid */}
      {loading ? (
        <Loader text="Loading course catalog..." />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="There are currently no courses matching your search."
          action={
            isAdmin && (
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold"
              >
                <Plus className="w-4 h-4" /> Create Course
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const canEdit =
              isAdmin ||
              (isInstructor && course.instructor?._id === currentUser?._id);
            const enrolled = isEnrolledInCourse(course._id);

            return (
              <div
                key={course._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-extrabold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-100 uppercase tracking-wide">
                      {course.code}
                    </span>
                    <Badge variant={course.status}>{course.status}</Badge>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base mb-2 leading-snug">
                    {course.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                    {course.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5 font-medium">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {course.instructor?.name || 'Unassigned'}
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {course.duration}
                    </span>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-2 flex items-center justify-between gap-2">
                    {/* Student Enroll Button */}
                    {isStudent && (
                      <button
                        onClick={() => handleEnroll(course._id)}
                        disabled={enrolled || course.status === 'Inactive' || isSubmitting}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm ${
                          enrolled
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                            : course.status === 'Inactive'
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-brand-600 hover:bg-brand-700 text-white'
                        }`}
                      >
                        {enrolled ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" /> Enrolled
                          </>
                        ) : course.status === 'Inactive' ? (
                          'Unavailable'
                        ) : (
                          <>
                            <GraduationCap className="w-3.5 h-3.5" /> Enroll Now
                          </>
                        )}
                      </button>
                    )}

                    {/* Admin/Instructor Management Buttons */}
                    {canEdit && (
                      <div className="flex items-center justify-end gap-2 w-full">
                        <button
                          onClick={() => handleOpenEdit(course)}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleOpenDelete(course)}
                            className="p-1.5 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                            title="Delete Course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE COURSE MODAL (Admin) */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Institute Course"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Modern Full-Stack Development"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course Code *
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g. CS101"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:ring-2 focus:ring-brand-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration *
              </label>
              <input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="e.g. 8 Weeks"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Instructor *
            </label>
            <select
              required
              value={formData.instructor}
              onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Select an instructor</option>
              {instructors.map((inst) => (
                <option key={inst._id} value={inst._id}>
                  {inst.name} ({inst.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Outline course topics, objectives, and prerequisites..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:bg-white resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Status *
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Create Course'}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT COURSE MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Course Information"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Course Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course Code *
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase focus:ring-2 focus:ring-brand-500 focus:bg-white disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration *
              </label>
              <input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:bg-white"
              />
            </div>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Instructor *
              </label>
              <select
                required
                value={formData.instructor}
                onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Select an instructor</option>
                {instructors.map((inst) => (
                  <option key={inst._id} value={inst._id}>
                    {inst.name} ({inst.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:bg-white resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Status *
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Update Course'}
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL (Admin) */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Course Deletion"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete course{' '}
            <strong className="text-slate-900">
              {selectedCourse?.code} - {selectedCourse?.title}
            </strong>
            ? This will also remove all associated student enrollments.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleDeleteConfirm}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Deleting...' : 'Delete Course'}
            </button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default CoursesPage;
