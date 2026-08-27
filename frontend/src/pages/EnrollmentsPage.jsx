import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { enrollmentService, userService, courseService } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import {
  GraduationCap,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  CheckCircle,
  Calendar,
  BookOpen,
  User,
} from 'lucide-react';

const EnrollmentsPage = () => {
  const { user: currentUser, isAdmin, isInstructor, isStudent } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [alert, setAlert] = useState(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State for Admin Create Enrollment
  const [formData, setFormData] = useState({
    studentId: '',
    courseId: '',
    status: 'Active',
  });

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const res = await enrollmentService.getEnrollments(params);
      if (res.success) {
        setEnrollments(res.data.enrollments || []);
      }

      // If Admin, load students & courses for manual enrollment creation
      if (isAdmin) {
        const [usersRes, coursesRes] = await Promise.all([
          userService.getUsers({ role: 'student' }),
          courseService.getCourses({ status: 'Active' }),
        ]);

        if (usersRes.success) setStudents(usersRes.data.users || []);
        if (coursesRes.success) setCourses(coursesRes.data.courses || []);
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, [statusFilter]);

  const handleOpenAdd = () => {
    setFormData({
      studentId: students[0]?._id || '',
      courseId: courses[0]?._id || '',
      status: 'Active',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenDelete = (enr) => {
    setSelectedEnrollment(enr);
    setIsDeleteModalOpen(true);
  };

  const handleToggleStatus = async (enr) => {
    const nextStatus = enr.status === 'Active' ? 'Completed' : 'Active';
    try {
      const res = await enrollmentService.updateEnrollmentStatus(enr._id, {
        status: nextStatus,
      });
      if (res.success) {
        showAlert('success', `Enrollment marked as ${nextStatus}`);
        fetchEnrollments();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentId || !formData.courseId) {
      showAlert('error', 'Please select both a student and a course');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await enrollmentService.createEnrollment(formData);
      if (res.success) {
        showAlert('success', 'Student enrolled successfully');
        setIsAddModalOpen(false);
        fetchEnrollments();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to create enrollment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      setIsSubmitting(true);
      const res = await enrollmentService.deleteEnrollment(selectedEnrollment._id);
      if (res.success) {
        showAlert('success', 'Enrollment record removed');
        setIsDeleteModalOpen(false);
        fetchEnrollments();
      }
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to cancel enrollment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-brand-600" />
            {isAdmin && 'All Student Enrollments'}
            {isInstructor && 'Course Class Rosters'}
            {isStudent && 'My Enrolled Programs'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isAdmin && 'Monitor and manage all institute enrollments and completion records'}
            {isInstructor && 'View students attending your assigned courses and update progress'}
            {isStudent && 'Check your course status, completion records, and academic progress'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Manual Enrollment</span>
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

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 mb-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-500">Filter Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <span className="text-xs text-slate-400 font-medium">
          Total Records: {enrollments.length}
        </span>
      </div>

      {/* Table Content */}
      {loading ? (
        <Loader text="Loading enrollment records..." />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No enrollments found"
          description="There are currently no enrollments matching the selected criteria."
          action={
            isAdmin && (
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold"
              >
                <Plus className="w-4 h-4" /> Enroll Student
              </button>
            )
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-5">Course</th>
                  <th className="py-3.5 px-5">Instructor</th>
                  <th className="py-3.5 px-5">Enrolled Date</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {enrollments.map((enr) => {
                  const canToggle = isAdmin || isInstructor;
                  const canDelete = isAdmin || isStudent;

                  return (
                    <tr key={enr._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                            {enr.student?.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {enr.student?.name}
                            </span>
                            <span className="text-slate-400 text-[11px]">
                              {enr.student?.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <div>
                          <span className="font-bold text-slate-900 block">
                            {enr.course?.title || 'Unknown Course'}
                          </span>
                          <span className="text-brand-600 font-semibold text-[11px] uppercase">
                            {enr.course?.code}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-slate-600">
                        {enr.course?.instructor?.name || 'Faculty Member'}
                      </td>

                      <td className="py-3.5 px-5 text-slate-500">
                        {new Date(enr.enrollmentDate).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-5">
                        <Badge variant={enr.status}>{enr.status}</Badge>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canToggle && (
                            <button
                              onClick={() => handleToggleStatus(enr)}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                              title="Toggle Status"
                            >
                              {enr.status === 'Active' ? 'Mark Completed' : 'Mark Active'}
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleOpenDelete(enr)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                              title="Cancel Enrollment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE ENROLLMENT MODAL (Admin) */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Enroll Student into Course"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Student *
            </label>
            <select
              required
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Choose a registered student</option>
              {students.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.name} ({st.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Course *
            </label>
            <select
              required
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Choose an active course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  [{c.code}] {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Initial Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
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
              {isSubmitting ? 'Enrolling...' : 'Confirm Enrollment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE ENROLLMENT MODAL */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Cancel Enrollment"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to cancel the enrollment for{' '}
            <strong className="text-slate-900">{selectedEnrollment?.student?.name}</strong> in{' '}
            <strong className="text-slate-900">{selectedEnrollment?.course?.title}</strong>?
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
              {isSubmitting ? 'Removing...' : 'Cancel Enrollment'}
            </button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default EnrollmentsPage;
