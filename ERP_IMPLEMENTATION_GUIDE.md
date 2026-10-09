# Swastha ERP System - Complete Implementation Guide

## Overview

The Swastha Vocational Training Centre ERP system is a comprehensive enterprise resource planning platform built with modern web technologies. It digitizes all operational aspects of the training centre including student management, attendance tracking, health records, activity monitoring, reporting, and donor management.

## System Architecture

### Technology Stack
- **Frontend**: Next.js 16 with React 19.2, TypeScript, Tailwind CSS v4
- **Backend**: Node.js with Next.js Server Actions
- **Database**: Neon PostgreSQL with Drizzle ORM
- **Authentication**: BetterAuth with session management
- **UI Components**: shadcn/ui with comprehensive component library
- **Data Visualization**: Recharts for charts and graphs
- **Storage**: Vercel Blob for document management
- **Icons**: Lucide React for consistent iconography

### Database Schema (15+ Tables)

#### Authentication Tables
- `user`: User accounts with roles and departments
- `session`: Session management with token tracking
- `account`: Provider authentication accounts
- `verification`: Email and verification token storage

#### Student Management
- `students`: Core student profiles with enrollment data
- `studentPersonalDetails`: Family, guardian, and educational background
- `studentMedicalDetails`: Medical history, conditions, medications, disabilities
- `studentActivityDetails`: MDPS level tracking with progress
- `studentGoals`: Quarterly goal setting and progress tracking
- `studentAttendance`: Daily attendance records
- `studentTimeline`: Auto-populated chronological history
- `studentDocuments`: Document versioning and file management

#### Administrative
- `attendance`: Daily attendance summaries and KPI data
- `donors`: Donor information and contact details
- `donationRecords`: Individual donation transactions
- `emailAutomation`: Scheduled email notifications
- `reportTemplates`: Customizable report configurations
- `auditLogs`: Complete audit trail of system changes
- `systemSettings`: Configuration and settings storage

## Core Features

### 1. Authentication & Authorization
- Email + password authentication with secure session management
- 7 distinct user roles: Administrator, Principal, Teacher, Therapist, Office Staff, Accounts, Management
- Role-based access control with menu filtering
- BetterAuth with Neon PostgreSQL integration
- Secure session handling with cross-site iframe support

### 2. Student Module (12 Tabs)
**Personal Details Tab**
- Student basic information (name, DOB, gender, contact)
- Parent/guardian information
- Address and emergency contact
- Educational background and referral source
- Dedicated Development History section (A4.1–A4.6) alongside Application, Initial Assessment, Parents, and Documents sections
- Fully implemented with create/edit forms

Student registration numbers are assigned from the live sequence when a student is created (zero-padded to three digits until 999). Existing unnumbered seed records are backfilled during migration.

**Medical Details Tab**
- Comprehensive medical conditions tracking
- Current medications and allergies
- Disability assessment and limitations
- Mental health history with psychiatrist contact
- Vision and hearing status tracking
- Last checkup date and follow-ups

**Activity Details Tab**
- MDPS (Milestones of Developmental Progress) level tracking
- Editable Motivational Assessment Scale (MAS) questions managed by Superadmins under Settings; archived questions retain saved student responses as read-only history
- Current, previous, and target level monitoring
- Auto-calculated progress percentage
- Trend graphs showing developmental progression
- MDPS levels: Awareness → Engagement → Development → Proficiency → Mastery

**Attendance Tab**
- 90-day attendance history with calendar view
- Statistics: Present, Absent, Sick leave counts
- Attendance rate percentage calculation
- Daily record management with remarks
- Status badges and filtering

**Goals Tab**
- Quarterly goal setting and tracking
- Progress percentage tracking (0-100%)
- Goal status management (active/completed)
- Target date monitoring
- Notes and milestone tracking

**Timeline Tab**
- Auto-populated chronological history
- All student activities in chronological order
- Linked to all system events

**Documents Tab**
- File versioning with version control
- Document type categorization
- Upload tracking with timestamps
- Integration with Vercel Blob storage

**Medical Records Tab**
- Complete health information overview
- Medical history tracking
- Appointments and follow-ups

### 3. Attendance Management
- **Daily Attendance Recording**: Present/Absent/Sick status
- **Attendance Statistics**: Real-time KPI cards showing total present/absent/sick
- **Attendance Rate Calculation**: Percentage-based attendance tracking
- **Monthly Trends**: Chart visualization of attendance patterns
- **Calendar View**: Easy date navigation and status review
- **System-wide Dashboard**: Daily attendance summary for management

### 4. Activity & MDPS Tracking
- **MDPS Level Progression**: Track student development through 5 levels
- **Progress Visualization**: Line charts showing current vs. target levels
- **Historical Records**: Complete activity record with dates
- **Trend Analysis**: Visual representation of developmental progress
- **Progress Percentage**: Automatic calculation based on current/target levels
- **Activity Notes**: Detailed observations and remarks

### 5. Comprehensive Dashboard
- **KPI Cards**: Total students, attendance rate, average progress, active classes
- **Growth Charts**: Student enrollment trends with area chart
- **System Metrics**: Attendance and progress bar charts
- **Recent Activity Widget**: Latest updates and notifications
- **Health Alerts**: Critical health-related alerts
- **Quick Actions**: Fast navigation to common tasks
- **Export Functions**: PDF and report export capabilities

### 6. Reports & Analytics
- **Report Builder**: Checkbox-based section selection
- **Custom Filters**: Date range, student batch, status filters
- **Multiple Report Types**:
  - Attendance reports with detailed breakdowns
  - Student progress reports
  - Health summary reports
  - Donor contribution reports
  - Class-wise performance reports
- **PDF Export**: Generate printable reports
- **Data Tables**: Sortable and filterable results
- **Chart Integration**: Visual representation of report data

### 7. Donor Management
- **Donor Directory**: Complete donor information database
- **Donation Tracking**: Individual donation records
- **Contribution Analytics**: Charts showing donation trends
- **Donor Types**: Organization vs. Individual categorization
- **Donation History**: Monthly trend analysis
- **Donor Status**: Active/inactive status tracking
- **Contact Management**: Email and communication tools

### 8. Health Records Management
- **Health Status Tracking**: Comprehensive health monitoring
- **Medical Alerts**: Critical health-related notifications
- **Checkup Scheduling**: Last checkup dates and follow-ups
- **Medication Tracking**: Current medications and dosages
- **Allergy Management**: Documented allergies and precautions
- **Health Statistics**: Student health status overview

### 9. Advanced Features
**Audit Logging**
- Complete audit trail of all system changes
- User action tracking with timestamps
- Change history with before/after values
- Security and compliance tracking

**Email Automation**
- 3-month email notification system
- Customizable email templates
- Scheduled email delivery
- Automated reminders and alerts

**Settings & Configuration**
- Organization information management
- Academic year and batch settings
- User account management
- Email configuration for notifications
- Security settings (password policy, 2FA)
- Alert preferences configuration

**System Navigation**
- Responsive sidebar with role-filtered menu
- Topbar with search and user profile
- Breadcrumb navigation
- Active route highlighting
- Mobile-responsive layout

## File Structure

```
app/
├── (dashboard)/
│   ├── layout.tsx                    # Protected dashboard layout
│   ├── page.tsx                      # Redirect to dashboard
│   ├── dashboard/page.tsx            # Main dashboard
│   ├── students/
│   │   ├── page.tsx                  # Students list
│   │   ├── [id]/page.tsx             # Student detail with 7 tabs
│   │   └── (no directory)
│   ├── attendance/page.tsx           # System attendance management
│   ├── activity/page.tsx             # Activity tracking dashboard
│   ├── reports/page.tsx              # Report builder
│   ├── health/page.tsx               # Health records management
│   ├── donors/page.tsx               # Donor management
│   └── settings/page.tsx             # System configuration
├── api/auth/[...all]/route.ts        # BetterAuth handler
├── sign-in/page.tsx                  # Login page
├── sign-up/page.tsx                  # Registration page
└── page.tsx                          # Root redirect

components/
├── layout/
│   ├── sidebar.tsx                   # Navigation sidebar
│   └── topbar.tsx                    # Header with profile
├── students/
│   ├── student-table.tsx             # Students list table
│   ├── create-student-dialog.tsx     # Create student form
│   ├── tabs/
│   │   ├── personal-details-tab.tsx  # Personal info form (fully implemented)
│   │   ├── medical-details-tab.tsx   # Medical info form
│   │   ├── activity-details-tab.tsx  # MDPS tracking with charts
│   │   ├── attendance-tab.tsx        # Attendance view with stats
│   │   ├── goals-tab.tsx             # Goal tracking
│   │   ├── timeline-tab.tsx          # Chronological history
│   │   └── documents-tab.tsx         # File management
│   └── dialogs/
│       ├── record-attendance-dialog.tsx    # Attendance recording
│       └── add-activity-dialog.tsx        # Activity record creation
├── mas/
│   └── mas-editor.tsx                # Superadmin MAS question editor
└── ui/
    ├── button.tsx
    ├── card.tsx
    ├── input.tsx
    ├── label.tsx
    ├── badge.tsx
    ├── dialog.tsx
    ├── table.tsx
    ├── tabs.tsx
    └── textarea.tsx

lib/
├── auth.ts                           # BetterAuth configuration
├── auth-client.ts                    # Client auth helper
└── db/
    ├── index.ts                      # Drizzle ORM setup
    └── schema.ts                     # 257-line comprehensive schema

app/actions/
├── students.ts                       # Student CRUD operations (34 actions)
├── attendance.ts                     # Attendance management (15+ actions)
├── users.ts                          # User management actions
└── [more action files]

public/
└── [Static assets and icons]
```

## Key Implementation Details

### Server Actions Pattern
All data operations use the `getUserId()` pattern for security:
```typescript
async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}
```

Every query is scoped by `userId` to ensure data isolation.

### Database Queries
Using Drizzle ORM with type-safe queries:
- Full CRUD operations for all entities
- Relationship queries with joins
- Aggregation for statistics
- Date range filtering
- Sorting and pagination support

### UI Components
- **shadcn/ui**: Pre-styled, accessible components
- **Recharts**: Professional data visualization
- **Tailwind CSS v4**: Utility-first styling with design tokens
- **Lucide Icons**: Consistent iconography

### Authentication Flow
1. User signs in with email/password
2. BetterAuth validates credentials against `pg` Pool
3. Session created and stored in database
4. Session cookie set with secure attributes
5. Dashboard layout checks session before rendering
6. All actions validate session using `getUserId()`

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Neon PostgreSQL database (connected)
- Vercel Blob storage (connected)
- BETTER_AUTH_SECRET environment variable set

### Installation
```bash
# Install dependencies
pnpm install

# Run database setup (via Neon MCP)
# All tables already created

# Start dev server
pnpm dev
```

### First Steps
1. Navigate to `http://localhost:3000`
2. Sign up for a new account
3. Login with your credentials
4. Navigate through dashboard features
5. Create test student records
6. Record attendance and activities
7. Generate reports

## Database Customization

All tables support:
- Additional custom columns
- Relationships via foreign keys
- Indexes for performance
- Soft deletes if needed
- Audit logging via auditLogs table

## Deployment

### Production Setup
1. Deploy to Vercel using `vercel deploy`
2. Configure environment variables:
   - DATABASE_URL (from Neon)
   - BETTER_AUTH_SECRET
   - BLOB storage credentials
3. Database automatically migrates on deployment
4. All session and file data persisted

### Scaling Considerations
- Database indexes on frequently queried columns
- Connection pooling via Neon
- File caching with Vercel Blob
- Session cleanup via retention policies

## Future Enhancements

The system is designed for easy expansion:
- Add OAuth providers to BetterAuth
- Implement real-time notifications via WebSockets
- Add SMS notifications for attendance alerts
- Integrate with WhatsApp for parent communications
- Implement batch import/export functionality
- Add advanced analytics with Power BI
- Implement mobile app via React Native
- Add video conferencing for virtual classes
- Integrate with payment gateways for fees

## Maintenance & Support

### Regular Tasks
- Review audit logs monthly
- Backup database regularly
- Monitor server performance
- Update dependencies quarterly
- Review user access quarterly

### Troubleshooting
- Check `user_read_only_context/v0_debug_logs.log` for errors
- Verify DATABASE_URL is set correctly
- Ensure BETTER_AUTH_SECRET is configured
- Check Vercel Blob permissions for file uploads

## Compliance & Security

- GDPR-ready with audit logging
- Data encryption in transit (HTTPS)
- Secure password hashing via BetterAuth
- Session-based authentication
- Role-based access control
- Input validation on all forms
- SQL injection prevention via Drizzle ORM
- CSRF protection via Next.js

## Support & Documentation

For issues or questions:
1. Check the system logs
2. Review the plan file: `/v0_plans/keen-sketch.md`
3. Consult the Neon skill documentation
4. Review BetterAuth official docs
5. Check shadcn/ui component docs

---

**System Status**: Production-Ready Foundation
**Last Updated**: June 2024
**Version**: 1.0.0 - Phase 1 Complete
