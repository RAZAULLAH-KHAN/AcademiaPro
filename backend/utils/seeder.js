const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { connectDB } = require('../config/db');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('[Seeder] Clearing old records...');
    await Enrollment.deleteMany();
    await Course.deleteMany();
    await User.deleteMany();

    console.log('[Seeder] Creating users with role accounts...');

    // Note: User model pre-save hook hashes the passwords automatically
    const adminUser = await User.create({
      name: 'Muhammad Raza Ullah Khan (Admin)',
      email: 'admin@academiapro.edu',
      password: 'Admin@123',
      role: 'admin',
    });

    const instructorUser1 = await User.create({
      name: 'Dr. Sarah Johnson',
      email: 'instructor@academiapro.edu',
      password: 'Instructor@123',
      role: 'instructor',
    });

    const instructorUser2 = await User.create({
      name: 'Prof. David Miller',
      email: 'david.miller@academiapro.edu',
      password: 'Instructor@123',
      role: 'instructor',
    });

    const studentUser1 = await User.create({
      name: 'Alex Morgan',
      email: 'student@academiapro.edu',
      password: 'Student@123',
      role: 'student',
    });

    const studentUser2 = await User.create({
      name: 'Hamza Tariq',
      email: 'hamza@academiapro.edu',
      password: 'Student@123',
      role: 'student',
    });

    const studentUser3 = await User.create({
      name: 'Ayesha Khan',
      email: 'ayesha@academiapro.edu',
      password: 'Student@123',
      role: 'student',
    });

    console.log('[Seeder] Creating sample institute courses...');

    const course1 = await Course.create({
      title: 'Full-Stack Web Development with React & Node',
      code: 'FSW101',
      description: 'Master frontend and backend web development using React, Express, and MongoDB with modern JavaScript standards.',
      instructor: instructorUser1._id,
      duration: '10 Weeks',
      status: 'Active',
    });

    const course2 = await Course.create({
      title: 'Advanced MERN Stack & Cloud Deployment',
      code: 'MERN201',
      description: 'Deep dive into microservices, authentication security, CI/CD pipelines, and high-performance MongoDB optimization.',
      instructor: instructorUser1._id,
      duration: '12 Weeks',
      status: 'Active',
    });

    const course3 = await Course.create({
      title: 'UI/UX Interface Engineering & Tailwind CSS',
      code: 'UIX301',
      description: 'Design accessible, responsive, modern web interfaces using Figma design tokens and utility-first Tailwind CSS.',
      instructor: instructorUser2._id,
      duration: '6 Weeks',
      status: 'Active',
    });

    const course4 = await Course.create({
      title: 'Python for Data Analysis & Machine Learning',
      code: 'PY401',
      description: 'Comprehensive introduction to Python programming, Pandas data wrangling, and basic machine learning workflows.',
      instructor: instructorUser2._id,
      duration: '8 Weeks',
      status: 'Inactive',
    });

    console.log('[Seeder] Creating sample enrollments...');

    await Enrollment.create({
      student: studentUser1._id,
      course: course1._id,
      status: 'Active',
      enrollmentDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    });

    await Enrollment.create({
      student: studentUser1._id,
      course: course3._id,
      status: 'Completed',
      enrollmentDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    });

    await Enrollment.create({
      student: studentUser2._id,
      course: course1._id,
      status: 'Active',
      enrollmentDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    });

    await Enrollment.create({
      student: studentUser3._id,
      course: course2._id,
      status: 'Active',
      enrollmentDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    });

    console.log('======================================================');
    console.log(' [Seeder] AcademiaPro Cloud Database Seeded!          ');
    console.log(' Admin:      admin@academiapro.edu      / Admin@123   ');
    console.log(' Instructor: instructor@academiapro.edu / Instructor@123 ');
    console.log(' Student:    student@academiapro.edu    / Student@123 ');
    console.log('======================================================');

    return true;
  } catch (error) {
    console.error('[Seeder] Seeding error:', error);
    throw error;
  }
};

// If run directly via node seeder.js
if (require.main === module) {
  seedData()
    .then(() => {
      process.exit(0);
    })
    .catch(() => {
      process.exit(1);
    });
}

module.exports = seedData;
