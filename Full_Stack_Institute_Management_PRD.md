# Product Requirements Document (PRD)
## Full-Stack Institute Management Dashboard

**Project Type:** Full-Stack Web Application  
**Host Institution:** Ezitech Institute  
**Intern:** Muhammad Raza Ullah  
**Reporting Period:** 10/07/2026 – 28/08/2026  
**Development Constraint:** Complete the MVP in one intensive development day  
**Primary Stack:** Next.js/React, Node.js/Express, MongoDB, JWT, Tailwind CSS

---

## 1. Project Overview

The **Full-Stack Institute Management Dashboard** is a responsive web application for managing the basic academic and administrative operations of a training institute.

The application will provide role-based access for:

- **Admin** – manages users, courses, and institute data.
- **Instructor** – views assigned courses and manages course-related information.
- **Student** – views available/enrolled courses and personal information.

The project must be implemented as a professional MVP that demonstrates the complete full-stack development lifecycle:

**Architecture → Frontend → Backend → Authentication → CRUD → Testing → Deployment → Documentation**

The system should remain focused on the core requirements and must not introduce unnecessary modules or features.

---

# 2. Project Goals

1. Build a professional full-stack institute management application.
2. Implement a responsive and usable frontend.
3. Implement a RESTful backend API.
4. Connect the application to MongoDB.
5. Implement secure authentication and role-based authorization.
6. Implement core CRUD operations.
7. Validate user input and handle API errors.
8. Test important frontend and backend functionality.
9. Prepare the application for production deployment.
10. Provide clear technical documentation.

---

# 3. Target Users

## 3.1 Admin
Admin users can:

- Log in securely.
- View the dashboard.
- Create, read, update, and delete users.
- Create, read, update, and delete courses.
- View course and enrollment information.
- Manage basic institute records.

## 3.2 Instructor
Instructor users can:

- Log in securely.
- View their dashboard.
- View assigned courses.
- View course information.
- Update permitted course-related information.

## 3.3 Student
Student users can:

- Register/log in.
- View their dashboard.
- View available courses.
- View enrolled courses.
- View personal profile information.

---

# 4. MVP Functional Requirements

## 4.1 Authentication

The system must provide:

- User registration.
- User login.
- Password hashing.
- JWT-based authentication.
- Protected API routes.
- Protected frontend routes.
- Logout.
- Role-based access control.

### Authentication Rules

- Unauthenticated users can only access authentication pages.
- Admin-only operations must be protected.
- Instructor and student access must be limited according to their role.
- Passwords must never be stored in plain text.

---

## 4.2 Dashboard

After login, each role must see an appropriate dashboard.

### Admin Dashboard

Display:

- Total users.
- Total students.
- Total instructors.
- Total courses.
- Recent course/user activity where practical.

### Instructor Dashboard

Display:

- Assigned courses.
- Instructor profile summary.

### Student Dashboard

Display:

- Enrolled courses.
- Student profile summary.

---

## 4.3 User Management

Admin can:

- View users.
- Add a user.
- Edit a user.
- Delete a user.
- Assign a role.
- Search/filter users where practical.

### User Fields

- Name
- Email
- Password
- Role
- Created date

Roles:

- admin
- instructor
- student

---

## 4.4 Course Management

Admin can:

- Create courses.
- View courses.
- Edit courses.
- Delete courses.

### Course Fields

- Course title
- Course code
- Description
- Instructor
- Duration
- Status

Statuses:

- Active
- Inactive

---

## 4.5 Enrollment Management

Students can view their enrolled courses.

Admin can view enrollment information.

### Enrollment Fields

- Student
- Course
- Enrollment date
- Status

Status:

- Active
- Completed

---

## 4.6 Profile

Authenticated users can view their profile.

Profile information:

- Name
- Email
- Role

---

# 5. Non-Functional Requirements

## 5.1 UI/UX

The interface must be:

- Clean.
- Professional.
- Responsive.
- Consistent.
- Easy to navigate.
- Accessible on desktop and tablet.
- Based on a consistent design system.

Use:

- Responsive sidebar/navigation.
- Header/top bar.
- Dashboard cards.
- Tables.
- Forms.
- Modal or page-based CRUD interfaces.
- Loading states.
- Empty states.
- Error states.
- Success feedback.

Avoid excessive animations, decorative effects, or unnecessary UI complexity.

---

## 5.2 Performance

- Avoid unnecessary API requests.
- Use efficient database queries.
- Keep frontend components reusable.
- Use pagination only where it materially improves usability.
- Do not introduce unnecessary libraries.

---

## 5.3 Security

- Hash passwords.
- Use JWT authentication.
- Protect private API routes.
- Validate input.
- Enforce role-based authorization.
- Never expose sensitive credentials in the client.
- Store secrets in environment variables.

---

# 6. Technical Architecture

## Frontend

Recommended:

- Next.js / React
- Tailwind CSS
- React-based reusable components
- Client-side API integration

Suggested structure:

```text
frontend/
├── app/
├── components/
├── lib/
├── services/
├── hooks/
├── types/
└── public/
```

## Backend

Recommended:

- Node.js
- Express.js
- REST API
- JWT
- bcrypt/bcryptjs
- Mongoose

Suggested structure:

```text
backend/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── utils/
├── config/
└── server.js
```

## Database

MongoDB collections:

- users
- courses
- enrollments

---

# 7. API Requirements

Base API:

```text
/api
```

## Authentication

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

## Users

```text
GET    /api/users
GET    /api/users/:id
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id
```

## Courses

```text
GET    /api/courses
GET    /api/courses/:id
POST   /api/courses
PUT    /api/courses/:id
DELETE /api/courses/:id
```

## Enrollments

```text
GET  /api/enrollments
POST /api/enrollments
PUT  /api/enrollments/:id
```

The backend must apply authentication and role authorization where required.

---

# 8. Database Requirements

## User Model

```text
_id
name
email
password
role
createdAt
updatedAt
```

## Course Model

```text
_id
title
code
description
instructor
duration
status
createdAt
updatedAt
```

## Enrollment Model

```text
_id
student
course
enrollmentDate
status
createdAt
updatedAt
```

Use MongoDB references where appropriate.

---

# 9. Validation Requirements

Frontend validation:

- Required fields.
- Valid email format.
- Password minimum length.
- Prevent empty submissions.

Backend validation:

- Validate request body.
- Validate IDs.
- Prevent duplicate user emails.
- Prevent invalid roles.
- Prevent invalid course/enrollment relationships.
- Return consistent error responses.

Example error response:

```json
{
  "success": false,
  "message": "Validation failed"
}
```

Example success response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

---

# 10. Seven-Phase Development PRD

## Phase 1 — Onboarding & Project Architecture

**Corresponding Internship Week:** Week #1  
**Planned Activity:** Onboarding & Project Architecture

### Objective

Establish the complete technical foundation of the project.

### Requirements

- Create the project repository.
- Initialize frontend and backend.
- Configure environment variables.
- Configure MongoDB connection.
- Establish folder structures.
- Define database schemas/models.
- Define API structure.
- Define authentication strategy.
- Define role model.

### Deliverables

- Working project structure.
- Frontend runs locally.
- Backend runs locally.
- MongoDB connection works.
- Initial models created.
- README contains setup instructions.

### Acceptance Criteria

- Both frontend and backend start without errors.
- Database connection succeeds.
- Environment configuration is documented.
- Architecture is understandable and organized.

---

## Phase 2 — Frontend Initialization & UI Development

**Corresponding Internship Week:** Week #2  
**Planned Activity:** Frontend Initialization & UI Development

### Objective

Build the main responsive application interface.

### Requirements

Create:

- Login page.
- Registration page.
- Dashboard layout.
- Sidebar/navigation.
- Header.
- Dashboard cards.
- Users page.
- Courses page.
- Enrollments page.
- Profile page.
- Reusable form and table components.

### UI Requirements

- Responsive layout.
- Consistent typography.
- Consistent spacing.
- Clear buttons and actions.
- Loading indicators.
- Empty states.
- Error feedback.

### Acceptance Criteria

- All primary pages are navigable.
- Layout works on desktop and tablet.
- Components are reusable.
- UI is visually consistent.

---

## Phase 3 — Backend Setup & API Design

**Corresponding Internship Week:** Week #3  
**Planned Activity:** Backend Setup & API Design

### Objective

Build the backend foundation and core REST APIs.

### Requirements

Implement:

- Express server.
- MongoDB connection.
- Mongoose models.
- Controllers.
- Routes.
- Middleware.
- API error handling.
- CRUD APIs.

### Acceptance Criteria

- Backend starts correctly.
- All required endpoints respond correctly.
- Database operations work.
- Errors return structured responses.
- API routes follow REST conventions.

---

## Phase 4 — Authentication & State Management

**Corresponding Internship Week:** Week #4  
**Planned Activity:** Authentication & State Management

### Objective

Connect authentication to the frontend and backend.

### Requirements

Implement:

- Registration.
- Login.
- Password hashing.
- JWT creation.
- Protected API middleware.
- Role-based authorization.
- Auth state handling.
- Logout.
- Protected frontend routes.

### Acceptance Criteria

- User can register.
- User can log in.
- Invalid credentials are rejected.
- Protected endpoints require authentication.
- Admin-only routes reject non-admin users.
- Logout clears authentication state.

---

## Phase 5 — Core Feature Integration & CRUD Operations

**Corresponding Internship Week:** Week #5  
**Planned Activity:** Core Feature Integration & CRUD Operations

### Objective

Connect the frontend to the backend and complete the functional MVP.

### Requirements

Integrate:

- User management.
- Course management.
- Enrollment management.
- Profile retrieval.
- Dashboard statistics.

CRUD requirements:

- Create.
- Read.
- Update.
- Delete where applicable.

### Acceptance Criteria

- Frontend data comes from real APIs.
- CRUD actions update the database.
- Forms display validation errors.
- Successful operations provide user feedback.
- Deleted/updated records refresh correctly.

---

## Phase 6 — Optimization & Testing

**Corresponding Internship Week:** Week #6  
**Planned Activity:** Optimization & Testing

### Objective

Stabilize the application and verify the main workflows.

### Testing Requirements

Test:

- Registration.
- Login.
- Logout.
- Invalid login.
- Protected routes.
- Role restrictions.
- User CRUD.
- Course CRUD.
- Enrollment flow.
- Validation.
- Error states.
- Responsive UI.

### Optimization Requirements

- Remove unused code.
- Remove console errors.
- Reduce unnecessary requests.
- Improve slow queries where identified.
- Verify environment variables.
- Check frontend build.
- Check backend startup.

### Acceptance Criteria

- Core user journeys work.
- No blocking bugs remain.
- No major console/runtime errors remain.
- Production build completes successfully.

---

## Phase 7 — Deployment & Documentation

**Corresponding Internship Week:** Week #7  
**Planned Activity:** Deployment & Documentation

### Objective

Prepare the completed application for demonstration and deployment.

### Requirements

- Production environment configuration.
- Production build.
- Deployment-ready configuration.
- README documentation.
- API documentation.
- Environment variable documentation.
- Project screenshots if required.
- Final project walkthrough.

### README Must Include

- Project overview.
- Features.
- Technologies.
- Architecture.
- Installation.
- Environment variables.
- Running frontend.
- Running backend.
- API overview.
- Demo credentials if applicable.
- Deployment instructions.

### Acceptance Criteria

- Production build works.
- Application is deployment-ready.
- README is complete.
- Main features are demonstrable.

---

# 11. One-Day Execution Priority

Because the project must be completed in one day, implementation priority is:

### Priority 1 — Must Have

- Authentication.
- Role-based access.
- Dashboard.
- Users CRUD.
- Courses CRUD.
- Enrollment viewing/creation.
- MongoDB integration.
- Responsive UI.

### Priority 2 — Required Quality

- Validation.
- Error handling.
- Loading/empty states.
- Clean code structure.
- API documentation.
- README.

### Priority 3 — Only If Time Remains

- Minor UI refinements.
- Search/filter improvements.
- Small visual polish.

Do not introduce unrelated modules or large features.

---

# 12. Definition of Done

The project is complete when:

- Frontend runs successfully.
- Backend runs successfully.
- MongoDB is connected.
- Authentication works.
- Authorization works.
- Admin can manage users.
- Admin can manage courses.
- Enrollment functionality works.
- Dashboards display real data.
- Validation works.
- Errors are handled.
- Main responsive views work.
- Production build succeeds.
- Documentation is complete.
- The application is ready for demonstration.

---

# 13. Internship Mapping

| Internship Week | Project Phase | Main Output |
|---|---|---|
| Week #1 | Onboarding & Project Architecture | Architecture, setup, models |
| Week #2 | Frontend Initialization & UI Development | Responsive application UI |
| Week #3 | Backend Setup & API Design | REST API and database integration |
| Week #4 | Authentication & State Management | JWT authentication and RBAC |
| Week #5 | Core Feature Integration & CRUD | Complete functional MVP |
| Week #6 | Optimization & Testing | Stabilized and tested system |
| Week #7 | Deployment & Documentation | Production-ready project and documentation |
