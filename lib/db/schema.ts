import { pgTable, text, timestamp, boolean, integer, decimal, date, jsonb, uuid, uniqueIndex } from 'drizzle-orm/pg-core'

// ============ BetterAuth Tables (from neon_auth schema) ============
// These are managed by BetterAuth automatically - we only define them for type safety
export const user = pgTable('user', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  banned: boolean('banned').default(false),
  banReason: text('banReason'),
  banExpires: timestamp('banExpires'),
  role: text('role'),
})

export const session = pgTable('session', {
  id: uuid('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: uuid('userId').notNull(),
  activeOrganizationId: text('activeOrganizationId'),
  impersonatedBy: text('impersonatedBy'),
})

export const account = pgTable('account', {
  id: uuid('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: uuid('userId').notNull(),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  expiresAt: timestamp('expiresAt'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: uuid('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// ============ Student Module Tables ============
export const students = pgTable('students', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('userId').notNull(),
  registrationNumber: text('registrationNumber').unique(),
  firstName: text('firstName').notNull(),
  lastName: text('lastName').notNull(),
  dateOfBirth: date('dateOfBirth'),
  gender: text('gender'),
  bloodGroup: text('bloodGroup'),
  contactNumber: text('contactNumber'),
  emergencyContact: text('emergencyContact'),
  emergencyPhone: text('emergencyPhone'),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  zipCode: text('zipCode'),
  enrollmentDate: date('enrollmentDate').notNull(),
  status: text('status').default('active'),
  printSections: jsonb('printSections').default([]),
  batch: text('batch'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentPersonalDetails = pgTable('studentPersonalDetails', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  fatherName: text('fatherName'),
  fatherOccupation: text('fatherOccupation'),
  motherName: text('motherName'),
  motherOccupation: text('motherOccupation'),
  guardianName: text('guardianName'),
  guardianRelationship: text('guardianRelationship'),
  parentalStatus: text('parentalStatus'),
  currentSchool: text('currentSchool'),
  previousEducation: text('previousEducation'),
  referralSource: text('referralSource'),
  notes: text('notes'),
  formData: jsonb('formData').default({}),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentMedicalDetails = pgTable('studentMedicalDetails', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  medicalConditions: text('medicalConditions'),
  medications: text('medications'),
  allergies: text('allergies'),
  disabilities: text('disabilities'),
  physicalLimitations: text('physicalLimitations'),
  mentalHealthHistory: text('mentalHealthHistory'),
  psychiatristName: text('psychiatristName'),
  psychiatristContact: text('psychiatristContact'),
  lastCheckupDate: date('lastCheckupDate'),
  visionCorrection: text('visionCorrection'),
  hearingIssues: text('hearingIssues'),
  mobilityStatus: text('mobilityStatus'),
  formData: jsonb('formData').default({}),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentActivityDetails = pgTable('studentActivityDetails', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  activityDate: date('activityDate').notNull(),
  currentMdpsLevel: integer('currentMdpsLevel'),
  previousMdpsLevel: integer('previousMdpsLevel'),
  targetMdpsLevel: integer('targetMdpsLevel'),
  notes: text('notes'),
  formData: jsonb('formData').default({}),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentIepRecords = pgTable(
  'studentIepRecords',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('studentId').notNull(),
    academicYear: text('academicYear').notNull(),
    term: text('term').notNull(),
    formData: jsonb('formData').default({}),
    createdAt: timestamp('createdAt').defaultNow(),
    updatedAt: timestamp('updatedAt').defaultNow(),
  },
  (table) => [uniqueIndex('student_iep_period_unique').on(table.studentId, table.academicYear, table.term)]
)

export const academicTerms = pgTable(
  'academicTerms',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    academicYear: text('academicYear').notNull(),
    term: text('term').notNull(),
    createdAt: timestamp('createdAt').defaultNow(),
  },
  (table) => [uniqueIndex('academic_terms_year_term_unique').on(table.academicYear, table.term)]
)

export const mdpsDomains = pgTable('mdpsDomains', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  label: text('label').notNull(),
  sortOrder: integer('sortOrder').notNull().default(0),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const mdpsDomainItems = pgTable('mdpsDomainItems', {
  id: text('id').primaryKey(),
  domainCode: text('domainCode').notNull().references(() => mdpsDomains.code, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  sortOrder: integer('sortOrder').notNull().default(0),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const masQuestions = pgTable('masQuestions', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  label: text('label').notNull(),
  sortOrder: integer('sortOrder').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentAttendance = pgTable('studentAttendance', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  attendanceDate: date('attendanceDate').notNull(),
  academicYear: text('academicYear').notNull(),
  term: text('term').notNull(),
  status: text('status').notNull(), // present, absent, sick
  remarks: text('remarks'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentGoals = pgTable('studentGoals', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  goalQuarter: text('goalQuarter').notNull(),
  goalDescription: text('goalDescription').notNull(),
  targetDate: date('targetDate'),
  progressPercentage: integer('progressPercentage').default(0),
  status: text('status').default('active'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const studentTimeline = pgTable('studentTimeline', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  eventType: text('eventType').notNull(),
  eventDescription: text('eventDescription'),
  eventDate: timestamp('eventDate').defaultNow(),
  createdBy: text('createdBy'),
  metadata: jsonb('metadata'),
})

export const studentDocuments = pgTable('studentDocuments', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  documentType: text('documentType').notNull(),
  documentName: text('documentName'),
  documentUrl: text('documentUrl'),
  uploadedDate: timestamp('uploadedDate').defaultNow(),
  version: integer('version').default(1),
  uploadedBy: text('uploadedBy'),
  createdAt: timestamp('createdAt').defaultNow(),
})

// ============ Attendance Tracking ============
export const attendance = pgTable('attendance', {
  id: uuid('id').defaultRandom().primaryKey(),
  attendanceDate: date('attendanceDate').notNull(),
  totalPresent: integer('totalPresent').default(0),
  totalAbsent: integer('totalAbsent').default(0),
  totalSick: integer('totalSick').default(0),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// ============ Donor & Donation Management ============
export const donors = pgTable('donors', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  organizationName: text('organizationName'),
  contactEmail: text('contactEmail'),
  contactPhone: text('contactPhone'),
  pan: text('pan'),
  transactionId: text('transactionId'),
  studentId: uuid('studentId'),
  paymentMode: text('paymentMode'),
  printSections: jsonb('printSections').default([]),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  zipCode: text('zipCode'),
  donationType: text('donationType'),
  donationAmount: decimal('donationAmount', { precision: 10, scale: 2 }),
  donationDate: date('donationDate'),
  taxId: text('taxId'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const donationRecords = pgTable('donationRecords', {
  id: uuid('id').defaultRandom().primaryKey(),
  donorId: uuid('donorId').notNull(),
  donationAmount: decimal('donationAmount', { precision: 10, scale: 2 }).notNull(),
  donationDate: date('donationDate').notNull(),
  donationType: text('donationType'),
  paymentMethod: text('paymentMethod'),
  receiptNumber: text('receiptNumber').unique(),
  notes: text('notes'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// ============ Email Automation ============
export const emailAutomation = pgTable('emailAutomation', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('studentId').notNull(),
  emailType: text('emailType').notNull(),
  recipientEmail: text('recipientEmail').notNull(),
  subject: text('subject'),
  bodyTemplate: text('bodyTemplate'),
  scheduledDate: date('scheduledDate'),
  sentDate: timestamp('sentDate'),
  status: text('status').default('pending'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// ============ Reports & Settings ============
export const reportTemplates = pgTable('reportTemplates', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  sections: jsonb('sections'),
  createdBy: text('createdBy'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const auditLogs = pgTable('auditLogs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('userId').notNull(),
  action: text('action').notNull(),
  entityType: text('entityType'),
  entityId: text('entityId'),
  changes: jsonb('changes'),
  timestamp: timestamp('timestamp').defaultNow(),
  ipAddress: text('ipAddress'),
})

export const systemSettings = pgTable('systemSettings', {
  id: uuid('id').defaultRandom().primaryKey(),
  settingKey: text('settingKey').notNull().unique(),
  settingValue: jsonb('settingValue'),
  description: text('description'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const loginAttempts = pgTable('loginAttempts', {
  id: uuid('id').defaultRandom().primaryKey(),
  ipAddress: text('ipAddress').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
})

export const teachers = pgTable('teachers', {
  id: uuid('id').defaultRandom().primaryKey(),
  firstName: text('firstName').notNull(),
  lastName: text('lastName').notNull(),
  contactPhone: text('contactPhone'),
  contactEmail: text('contactEmail'),
  designation: text('designation'),
  joiningDate: date('joiningDate'),
  status: text('status').default('active'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const teacherAttendance = pgTable('teacherAttendance', {
  id: uuid('id').defaultRandom().primaryKey(),
  teacherId: uuid('teacherId').notNull(),
  attendanceDate: date('attendanceDate').notNull(),
  academicYear: text('academicYear').notNull(),
  term: text('term').notNull(),
  status: text('status').notNull(), // present, absent
  createdAt: timestamp('createdAt').defaultNow(),
})
