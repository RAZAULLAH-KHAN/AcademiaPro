import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import {
  Users,
  UserCheck,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  Calendar,
  AlertCircle,
} from 'lucide-react';

const DashboardPage = () => {
  const { user, isAdmin, isInstructor, isStudent } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await dashboardService.getStats();
      if (res.success) {
        setData(res.data);
      } else {
        setError(res.message || 'Failed to load dashboard metrics');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error communicating with backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <DashboardLayout>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg mb-8 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-semibold backdrop-blur-xs mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back to AcademiaPro Portal</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.name}!
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            {isAdmin && 'You have full administrative privileges to manage institute users, academic courses, and student enrollments.'}
            {isInstructor && 'Monitor your assigned academic courses and track active student enrollments.'}
            {isStudent && 'Track your course progress, explore available subjects, and manage your academic profile.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchDashboardData}
            className="text-xs font-bold underline hover:text-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <Loader text="Loading your dashboard analytics..." />
      ) : (
        <>
          {/* ADMIN VIEW */}
          {isAdmin && data?.stats && (
            <div className="space-y-8">
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                  title="Total Users"
                  value={data.stats.totalUsers}
                  icon={Users}
                  color="purple"
                  subtitle={`${data.stats.totalStudents} Students, ${data.stats.totalInstructors} Instructors`}
                />
                <StatCard
                  title="Total Courses"
                  value={data.stats.totalCourses}
                  icon={BookOpen}
                  color="blue"
                  subtitle={`${data.stats.activeCourses} Active in catalog`}
                />
                <StatCard
                  title="Total Enrollments"
                  value={data.stats.totalEnrollments}
                  icon={GraduationCap}
                  color="emerald"
                  subtitle={`${data.stats.activeEnrollments} Currently in progress`}
                />
                <StatCard
                  title="Active Instructors"
                  value={data.stats.totalInstructors}
                  icon={UserCheck}
                  color="amber"
                  subtitle="Assigned faculty members"
                />
              </div>

              {/* Recent Activity Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Users */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-base">Recently Registered Users</h3>
                    <Link
                      to="/users"
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                    >
                      View all <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.recentActivity?.users?.length > 0 ? (
                      data.recentActivity.users.map((u) => (
                        <div key={u._id} className="py-3 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                          <Badge variant={u.role}>{u.role}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 py-4 text-center">No recent user activity</p>
                    )}
                  </div>
                </div>

                {/* Recent Courses */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-base">Recent Courses Added</h3>
                    <Link
                      to="/courses"
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                    >
                      View all <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.recentActivity?.courses?.length > 0 ? (
                      data.recentActivity.courses.map((c) => (
                        <div key={c._id} className="py-3 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-brand-600 uppercase bg-brand-50 px-2 py-0.5 rounded">
                                {c.code}
                              </span>
                              <p className="text-sm font-semibold text-slate-800">{c.title}</p>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Instructor: {c.instructor?.name || 'Unassigned'}
                            </p>
                          </div>
                          <Badge variant={c.status}>{c.status}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 py-4 text-center">No courses created yet</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* INSTRUCTOR VIEW */}
          {isInstructor && data && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                  title="Assigned Courses"
                  value={data.stats?.assignedCoursesCount || 0}
                  icon={BookOpen}
                  color="blue"
                  subtitle="Courses you teach"
                />
                <StatCard
                  title="Total Students Taught"
                  value={data.stats?.totalStudentsTaught || 0}
                  icon={Users}
                  color="emerald"
                  subtitle="Across all assigned subjects"
                />
                <StatCard
                  title="Active Enrollments"
                  value={data.stats?.activeEnrollmentsCount || 0}
                  icon={GraduationCap}
                  color="purple"
                  subtitle="Students actively studying"
                />
              </div>

              {/* Assigned Courses Table */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-base">My Assigned Courses</h3>
                  <Link
                    to="/courses"
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                  >
                    Manage Courses <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                {data.assignedCourses?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {data.assignedCourses.map((course) => (
                      <div
                        key={course._id}
                        className="p-4 rounded-xl border border-slate-200/80 hover:border-brand-200 hover:bg-brand-50/20 transition"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded">
                            {course.code}
                          </span>
                          <Badge variant={course.status}>{course.status}</Badge>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm mb-1">{course.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                          {course.description}
                        </p>
                        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                          <span>Duration: {course.duration}</span>
                          <Link
                            to={`/courses`}
                            className="font-semibold text-brand-600 hover:underline"
                          >
                            Update Info &rarr;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No courses assigned"
                    description="You are not currently assigned to any courses. Contact an administrator to assign courses."
                  />
                )}
              </div>
            </div>
          )}

          {/* STUDENT VIEW */}
          {isStudent && data && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                  title="Enrolled Courses"
                  value={data.stats?.enrolledCoursesCount || 0}
                  icon={BookMarked}
                  color="blue"
                  subtitle="Total enrolled"
                />
                <StatCard
                  title="Active Studies"
                  value={data.stats?.activeCoursesCount || 0}
                  icon={BookOpen}
                  color="emerald"
                  subtitle="In-progress subjects"
                />
                <StatCard
                  title="Completed"
                  value={data.stats?.completedCoursesCount || 0}
                  icon={CheckCircle2}
                  color="purple"
                  subtitle="Completed courses"
                />
              </div>

              {/* My Courses List */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                  <h3 className="font-bold text-slate-900 text-base">My Enrolled Courses</h3>
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200"
                  >
                    Browse Catalog <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {data.enrollments?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.enrollments.map((enr) => (
                      <div
                        key={enr._id}
                        className="p-4 rounded-xl border border-slate-200/80 bg-white hover:shadow-sm transition"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded">
                            {enr.course?.code}
                          </span>
                          <Badge variant={enr.status}>{enr.status}</Badge>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm mb-1">
                          {enr.course?.title}
                        </h4>
                        <p className="text-xs text-slate-500 mb-3">
                          Instructor: {enr.course?.instructor?.name || 'Faculty Member'}
                        </p>
                        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(enr.enrollmentDate).toLocaleDateString()}
                          </span>
                          <span>Duration: {enr.course?.duration}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={BookOpen}
                    title="You haven't enrolled in any courses yet"
                    description="Browse our institute's academic course catalog and enroll to begin learning."
                    action={
                      <Link
                        to="/courses"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-xs font-bold rounded-xl hover:bg-brand-700 shadow-sm"
                      >
                        Browse Course Catalog &rarr;
                      </Link>
                    }
                  />
                )}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

export default DashboardPage;
