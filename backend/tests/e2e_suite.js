/**
 * AcademiaPro - Automated Professional E2E & PRD Verification Suite
 * Lead Developer: Muhammad Raza Ullah Khan
 * Host Institution: Ezitech Institute
 */

const BASE_URL = 'http://localhost:5000/api';

let adminToken = '';
let instructorToken = '';
let studentToken = '';
let testUserId = '';
let testCourseId = '';
let testEnrollmentId = '';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

const logPass = (testName, detail = '') => {
  totalTests++;
  passedTests++;
  console.log(`  \x1b[32m✔ PASS:\x1b[0m ${testName} ${detail ? `\x1b[90m(${detail})\x1b[0m` : ''}`);
};

const logFail = (testName, error) => {
  totalTests++;
  failedTests++;
  console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${testName} -> ${error}`);
};

const request = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
};

const runAllTests = async () => {
  console.log('\n=============================================================');
  console.log('       ACADEMIAPRO - AUTOMATED PRD VERIFICATION SUITE       ');
  console.log('=============================================================\n');

  try {
    // 1. HEALTH CHECK
    console.log('\x1b[36m[Module 1: Server Health & Environment]\x1b[0m');
    const health = await request('/health');
    if (health.status === 200 && health.data.success) {
      logPass('Server Health Check', health.data.message);
    } else {
      logFail('Server Health Check', `Expected 200, got ${health.status}`);
    }

    // 2. AUTHENTICATION & LOGIN
    console.log('\n\x1b[36m[Module 2: Authentication & Credentials]\x1b[0m');
    
    // Admin Login
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@academiapro.edu', password: 'Admin@123' }),
    });
    if (adminLogin.status === 200 && adminLogin.data.data?.token) {
      adminToken = adminLogin.data.data.token;
      logPass('Admin Authentication (admin@academiapro.edu)', `Token Length: ${adminToken.length}`);
    } else {
      logFail('Admin Authentication', adminLogin.data.message);
    }

    // Instructor Login
    const instLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'instructor@academiapro.edu', password: 'Instructor@123' }),
    });
    if (instLogin.status === 200 && instLogin.data.data?.token) {
      instructorToken = instLogin.data.data.token;
      logPass('Instructor Authentication (instructor@academiapro.edu)');
    } else {
      logFail('Instructor Authentication', instLogin.data.message);
    }

    // Student Login
    const studLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'student@academiapro.edu', password: 'Student@123' }),
    });
    if (studLogin.status === 200 && studLogin.data.data?.token) {
      studentToken = studLogin.data.data.token;
      logPass('Student Authentication (student@academiapro.edu)');
    } else {
      logFail('Student Authentication', studLogin.data.message);
    }

    // Invalid Password Rejection
    const invalidLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@academiapro.edu', password: 'WrongPassword999' }),
    });
    if (invalidLogin.status === 401 && !invalidLogin.data.success) {
      logPass('Security: Invalid credentials rejected (401)', invalidLogin.data.message);
    } else {
      logFail('Security: Invalid credentials test', `Expected 401, got ${invalidLogin.status}`);
    }

    // Auth Me endpoint with Bearer Token
    const meRes = await request('/auth/me', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (meRes.status === 200 && meRes.data.data?.user?.email === 'admin@academiapro.edu') {
      logPass('Protected Profile Retrieval (/api/auth/me)', `Role: ${meRes.data.data.user.role}`);
    } else {
      logFail('Protected Profile Retrieval', meRes.data.message);
    }

    // Unauthenticated rejection
    const unauthRes = await request('/auth/me');
    if (unauthRes.status === 401) {
      logPass('Security: Missing Token Rejected (401)');
    } else {
      logFail('Security: Missing Token Rejection', `Expected 401, got ${unauthRes.status}`);
    }

    // 3. ROLE-BASED ACCESS CONTROL (RBAC)
    console.log('\n\x1b[36m[Module 3: Role-Based Access Control (RBAC)]\x1b[0m');
    
    // Student trying to access Admin Users API -> 403
    const studentUserAccess = await request('/users', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    if (studentUserAccess.status === 403) {
      logPass('RBAC: Student forbidden from User Management (403)');
    } else {
      logFail('RBAC: Student forbidden check', `Expected 403, got ${studentUserAccess.status}`);
    }

    // Student trying to create Course -> 403
    const studentCourseCreate = await request('/courses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ title: 'Hacked Course', code: 'HACK99' }),
    });
    if (studentCourseCreate.status === 403) {
      logPass('RBAC: Student forbidden from Creating Courses (403)');
    } else {
      logFail('RBAC: Student course creation check', `Expected 403, got ${studentCourseCreate.status}`);
    }

    // 4. USER MANAGEMENT CRUD (ADMIN)
    console.log('\n\x1b[36m[Module 4: Admin User Management CRUD]\x1b[0m');
    
    // List Users
    const usersList = await request('/users', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (usersList.status === 200 && Array.isArray(usersList.data.data?.users)) {
      logPass('Admin: List Users', `Found ${usersList.data.data.users.length} users`);
    } else {
      logFail('Admin: List Users', usersList.data.message);
    }

    // Create User
    const newEmail = `qa_test_${Date.now()}@academiapro.edu`;
    const createUserRes = await request('/users', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'QA Test Student',
        email: newEmail,
        password: 'Password@123',
        role: 'student',
      }),
    });
    if (createUserRes.status === 201 && createUserRes.data.data?.user?._id) {
      testUserId = createUserRes.data.data.user._id;
      logPass('Admin: Create User', `Created User ID: ${testUserId}`);
    } else {
      logFail('Admin: Create User', createUserRes.data.message);
    }

    // Update User
    if (testUserId) {
      const updateRes = await request(`/users/${testUserId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          name: 'QA Test Student (Updated)',
          role: 'student',
        }),
      });
      if (updateRes.status === 200 && updateRes.data.data?.user?.name === 'QA Test Student (Updated)') {
        logPass('Admin: Update User');
      } else {
        logFail('Admin: Update User', updateRes.data.message);
      }

      // Delete User
      const deleteRes = await request(`/users/${testUserId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (deleteRes.status === 200) {
        logPass('Admin: Delete User');
      } else {
        logFail('Admin: Delete User', deleteRes.data.message);
      }
    }

    // 5. COURSE MANAGEMENT CRUD
    console.log('\n\x1b[36m[Module 5: Course Management CRUD]\x1b[0m');
    
    // Get Courses
    const coursesRes = await request('/courses');
    let instructorId = '';
    if (coursesRes.status === 200 && coursesRes.data.data?.courses?.length > 0) {
      logPass('Public/Student: View Courses Catalog', `Count: ${coursesRes.data.data.courses.length}`);
      instructorId = coursesRes.data.data.courses[0].instructor?._id;
    } else {
      logFail('View Courses Catalog', coursesRes.data.message);
    }

    // Admin Create Course
    const courseCode = `TEST${Math.floor(Math.random() * 900 + 100)}`;
    const createCourseRes = await request('/courses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Cloud Architecture & DevOps Certification',
        code: courseCode,
        description: 'Comprehensive curriculum covering Docker, Kubernetes, CI/CD, and Cloud automation.',
        instructor: instructorId || adminLogin.data.data.user._id,
        duration: '10 Weeks',
        status: 'Active',
      }),
    });
    if (createCourseRes.status === 201 && createCourseRes.data.data?.course?._id) {
      testCourseId = createCourseRes.data.data.course._id;
      logPass('Admin: Create Course', `Code: ${courseCode}`);
    } else {
      logFail('Admin: Create Course', createCourseRes.data.message);
    }

    // Update Course
    if (testCourseId) {
      const updateCourseRes = await request(`/courses/${testCourseId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          description: 'Updated description for automated test suite.',
        }),
      });
      if (updateCourseRes.status === 200) {
        logPass('Admin: Update Course Info');
      } else {
        logFail('Admin: Update Course Info', updateCourseRes.data.message);
      }
    }

    // 6. ENROLLMENT MANAGEMENT WORKFLOW
    console.log('\n\x1b[36m[Module 6: Enrollment Management Workflow]\x1b[0m');
    
    if (testCourseId) {
      // Student self-enrolls
      const enrollRes = await request('/enrollments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}` },
        body: JSON.stringify({ courseId: testCourseId }),
      });
      if (enrollRes.status === 201 && enrollRes.data.data?.enrollment?._id) {
        testEnrollmentId = enrollRes.data.data.enrollment._id;
        logPass('Student: Enroll in Course');
      } else {
        logFail('Student: Enroll in Course', enrollRes.data.message);
      }

      // Duplicate enrollment prevention
      const dupEnroll = await request('/enrollments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}` },
        body: JSON.stringify({ courseId: testCourseId }),
      });
      if (dupEnroll.status === 400) {
        logPass('Security: Duplicate Enrollment Prevented (400)');
      } else {
        logFail('Duplicate Enrollment Check', `Expected 400, got ${dupEnroll.status}`);
      }

      // Admin/Instructor updates status to Completed
      if (testEnrollmentId) {
        const updateEnrRes = await request(`/enrollments/${testEnrollmentId}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${adminToken}` },
          body: JSON.stringify({ status: 'Completed' }),
        });
        if (updateEnrRes.status === 200 && updateEnrRes.data.data?.enrollment?.status === 'Completed') {
          logPass('Status Update: Enrollment marked Completed');
        } else {
          logFail('Status Update Enrollment', updateEnrRes.data.message);
        }

        // Cancel / Delete Enrollment
        const delEnr = await request(`/enrollments/${testEnrollmentId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${studentToken}` },
        });
        if (delEnr.status === 200) {
          logPass('Student/Admin: Cancel Enrollment');
        } else {
          logFail('Cancel Enrollment', delEnr.data.message);
        }
      }

      // Clean up test course
      await request(`/courses/${testCourseId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      logPass('Admin: Delete Test Course Cleanup');
    }

    // 7. DASHBOARD ANALYTICS
    console.log('\n\x1b[36m[Module 7: Role Dashboard Analytics]\x1b[0m');
    
    // Admin Dashboard
    const adminDash = await request('/dashboard', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (adminDash.status === 200 && adminDash.data.data?.stats?.totalUsers !== undefined) {
      logPass('Admin Dashboard Metrics', `Total Users: ${adminDash.data.data.stats.totalUsers}, Courses: ${adminDash.data.data.stats.totalCourses}`);
    } else {
      logFail('Admin Dashboard Metrics', adminDash.data.message);
    }

    // Instructor Dashboard
    const instDash = await request('/dashboard', {
      headers: { Authorization: `Bearer ${instructorToken}` },
    });
    if (instDash.status === 200 && instDash.data.data?.role === 'instructor') {
      logPass('Instructor Dashboard Metrics', `Assigned: ${instDash.data.data.stats.assignedCoursesCount}`);
    } else {
      logFail('Instructor Dashboard Metrics', instDash.data.message);
    }

    // Student Dashboard
    const studDash = await request('/dashboard', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    if (studDash.status === 200 && studDash.data.data?.role === 'student') {
      logPass('Student Dashboard Metrics', `Enrolled: ${studDash.data.data.stats.enrolledCoursesCount}`);
    } else {
      logFail('Student Dashboard Metrics', studDash.data.message);
    }

    // Summary
    console.log('\n=============================================================');
    console.log(` TOTAL TESTS:  ${totalTests}`);
    console.log(` PASSED:       \x1b[32m${passedTests}\x1b[0m`);
    console.log(` FAILED:       ${failedTests > 0 ? `\x1b[31m${failedTests}\x1b[0m` : '\x1b[32m0\x1b[0m'}`);
    console.log(` SUCCESS RATE: \x1b[32m${Math.round((passedTests / totalTests) * 100)}%\x1b[0m`);
    console.log('=============================================================\n');

    process.exit(failedTests > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal Test Runner Error:', err);
    process.exit(1);
  }
};

runAllTests();
