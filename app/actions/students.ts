'use server'

import { getSession } from '@/lib/simple-auth'
import { db } from '@/lib/db'
import {
  students,
  studentPersonalDetails,
  studentMedicalDetails,
  studentActivityDetails,
  studentIepRecords,
  studentAttendance,
  studentGoals,
  studentTimeline,
  studentDocuments,
  academicTerms,
  auditLogs,
} from '@/lib/db/schema'
import { eq, and, desc, gte, lte, count, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getAcademicPeriod } from '@/lib/academic-year'
import type { AcademicPeriod } from '@/lib/academic-year'

async function getUserId() {
  const session = await getSession()
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

async function logAudit(userId: string, action: string, entityType: string, entityId: string, changes?: any) {
  const id = crypto.randomUUID()
  await db.insert(auditLogs).values({
    id,
    userId,
    action,
    entityType,
    entityId,
    changes: changes ? JSON.parse(JSON.stringify(changes)) : null,
  })
}

// ============ Student CRUD ============
export async function createStudent(data: {
  firstName: string
  lastName: string
  dateOfBirth?: string
  gender?: string
  contactNumber?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  batch?: string
}) {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  const result = await db.transaction(async (tx) => {
    const sequence = await tx.execute(sql`SELECT nextval('"studentRegistrationNumberSeq"') AS next_number`)
    const nextNumber = Number(sequence.rows[0]?.next_number ?? 1)
    const registrationNumber = String(nextNumber).padStart(3, '0')

    return tx
      .insert(students)
      .values({
        id,
        userId,
        registrationNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : null,
        gender: data.gender,
        contactNumber: data.contactNumber,
        address: data.address,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        batch: data.batch,
        enrollmentDate: new Date().toISOString().split('T')[0],
        status: 'active',
      })
      .returning()
  })

  await logAudit(userId, 'CREATE', 'student', id, data)
  
  // Auto-populate timeline
  const timelineId = crypto.randomUUID()
  await db.insert(studentTimeline).values({
    id: timelineId,
    studentId: id,
    eventType: 'enrollment',
    eventDescription: `Student enrolled: ${data.firstName} ${data.lastName}`,
    createdBy: userId,
  })
  
  revalidatePath('/students')
  return result[0]
}

export async function getStudents() {
  const userId = await getUserId()
  return db.select().from(students).orderBy(desc(students.createdAt))
}

export async function getStudent(id: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(students)
    .where(eq(students.id, id))
    .then((res) => res[0])
}

export async function updateStudent(id: string, data: Partial<typeof students.$inferInsert>) {
  const userId = await getUserId()
  
  const result = await db
    .update(students)
    .set(data)
    .where(eq(students.id, id))
    .returning()
  
  await logAudit(userId, 'UPDATE', 'student', id, data)
  revalidatePath('/students')
  return result[0]
}

export async function deleteStudent(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(students)
    .where(eq(students.id, id))
  
  await logAudit(userId, 'DELETE', 'student', id)
  revalidatePath('/students')
}

// ============ Student Personal Details ============
export async function updatePersonalDetails(studentId: string, data: any) {
  const userId = await getUserId()
  
  let personalDetail = await db
    .select()
    .from(studentPersonalDetails)
    .where(eq(studentPersonalDetails.studentId, studentId))
    .then((res) => res[0])
  
  if (!personalDetail) {
    const id = crypto.randomUUID()
    await db.insert(studentPersonalDetails).values({
      id,
      studentId,
      ...data,
    })
    personalDetail = { id, studentId, ...data }
  } else {
    await db
      .update(studentPersonalDetails)
      .set(data)
      .where(eq(studentPersonalDetails.studentId, studentId))
  }
  
  await logAudit(userId, 'UPDATE', 'studentPersonalDetails', personalDetail.id, data)
  revalidatePath(`/students/${studentId}`)
}

// ============ Detailed field-level form data (P#/M#/A# codes) ============
// Each of these tables has a `formData` jsonb column keyed by field code
// (e.g. 'P1.3', 'M2.1', 'A3.5') matching lib/student-fields.ts.

export async function getAcademicTerms(): Promise<AcademicPeriod[]> {
  await getUserId()
  return db
    .select({
      academicYear: academicTerms.academicYear,
      term: academicTerms.term,
    })
    .from(academicTerms)
    .orderBy(desc(academicTerms.academicYear), desc(academicTerms.createdAt))
}

export async function createAcademicTerm(academicYear: string, term: string) {
  const userId = await getUserId()
  const normalizedYear = academicYear.trim()
  const normalizedTerm = term.trim()
  const yearMatch = /^(\d{4})-(\d{4})$/.exec(normalizedYear)

  if (!yearMatch || Number(yearMatch[2]) !== Number(yearMatch[1]) + 1) {
    throw new Error('Enter an academic year in YYYY-YYYY format, such as 2026-2027.')
  }
  if (!normalizedTerm || normalizedTerm.length > 80) {
    throw new Error('Enter a term name of 1 to 80 characters.')
  }

  const [created] = await db
    .insert(academicTerms)
    .values({ academicYear: normalizedYear, term: normalizedTerm })
    .onConflictDoNothing()
    .returning({ academicYear: academicTerms.academicYear, term: academicTerms.term })

  if (!created) throw new Error('This term already exists for the selected academic year.')

  await logAudit(userId, 'CREATE', 'academicTerm', `${normalizedYear}:${normalizedTerm}`)
  revalidatePath('/students')
  revalidatePath('/donors')
  return created
}

export async function getPersonalFormData(studentId: string): Promise<Record<string, any>> {
  const row = await db
    .select({ formData: studentPersonalDetails.formData })
    .from(studentPersonalDetails)
    .where(eq(studentPersonalDetails.studentId, studentId))
    .then((res) => res[0])
  const activityRow = await db
    .select({ formData: studentActivityDetails.formData })
    .from(studentActivityDetails)
    .where(eq(studentActivityDetails.studentId, studentId))
    .orderBy(desc(studentActivityDetails.createdAt))
    .limit(1)
    .then((res) => res[0])
  return {
    ...((activityRow?.formData as Record<string, any>) || {}),
    ...((row?.formData as Record<string, any>) || {}),
  }
}

export async function savePersonalFormData(studentId: string, formData: Record<string, any>) {
  const userId = await getUserId()

  const studentNameValue = typeof formData['P1.2'] === 'string' ? formData['P1.2'].trim() : ''
  if (studentNameValue) {
    const pieces = studentNameValue.split(/\s+/)
    const firstName = pieces.shift() || studentNameValue
    const lastName = pieces.join(' ')
    await db
      .update(students)
      .set({ firstName, lastName })
      .where(eq(students.id, studentId))
  }

  const existing = await db
    .select()
    .from(studentPersonalDetails)
    .where(eq(studentPersonalDetails.studentId, studentId))
    .then((res) => res[0])

  if (!existing) {
    const id = crypto.randomUUID()
    await db.insert(studentPersonalDetails).values({ id, studentId, formData })
  } else {
    await db
      .update(studentPersonalDetails)
      .set({ formData, updatedAt: new Date() })
      .where(eq(studentPersonalDetails.studentId, studentId))
  }

  await logAudit(userId, 'UPDATE', 'studentPersonalDetails.formData', studentId)
  revalidatePath(`/students/${studentId}`)
  revalidatePath('/students')
}

export async function getMedicalFormData(studentId: string): Promise<Record<string, any>> {
  const row = await db
    .select({ formData: studentMedicalDetails.formData })
    .from(studentMedicalDetails)
    .where(eq(studentMedicalDetails.studentId, studentId))
    .then((res) => res[0])
  return (row?.formData as Record<string, any>) || {}
}

export async function saveMedicalFormData(studentId: string, formData: Record<string, any>) {
  const userId = await getUserId()

  const existing = await db
    .select()
    .from(studentMedicalDetails)
    .where(eq(studentMedicalDetails.studentId, studentId))
    .then((res) => res[0])

  if (!existing) {
    const id = crypto.randomUUID()
    await db.insert(studentMedicalDetails).values({ id, studentId, formData })
  } else {
    await db
      .update(studentMedicalDetails)
      .set({ formData, updatedAt: new Date() })
      .where(eq(studentMedicalDetails.studentId, studentId))
  }

  await logAudit(userId, 'UPDATE', 'studentMedicalDetails.formData', studentId)
  revalidatePath(`/students/${studentId}`)
}

export async function getActivityFormData(studentId: string): Promise<Record<string, any>> {
  const row = await db
    .select({ formData: studentActivityDetails.formData })
    .from(studentActivityDetails)
    .where(eq(studentActivityDetails.studentId, studentId))
    .orderBy(desc(studentActivityDetails.createdAt))
    .limit(1)
    .then((res) => res[0])
  return (row?.formData as Record<string, any>) || {}
}

export async function getIepFormData(studentId: string, academicYear: string, term: string) {
  const record = await db
    .select({ formData: studentIepRecords.formData })
    .from(studentIepRecords)
    .where(
      and(
        eq(studentIepRecords.studentId, studentId),
        eq(studentIepRecords.academicYear, academicYear),
        eq(studentIepRecords.term, term)
      )
    )
    .then((rows) => rows[0])
  if (record) return (record.formData as Record<string, any>) || {}

  const currentPeriod = getAcademicPeriod()
  if (currentPeriod.academicYear !== academicYear || currentPeriod.term !== term) return {}

  const legacy = await getActivityFormData(studentId)
  return Object.fromEntries(Object.entries(legacy).filter(([code]) => code.startsWith('A1.')))
}

export async function saveIepFormData(
  studentId: string,
  academicYear: string,
  term: string,
  formData: Record<string, any>
) {
  const userId = await getUserId()
  const iepData = Object.fromEntries(Object.entries(formData).filter(([code]) => code.startsWith('A1.')))
  const existing = await db
    .select({ id: studentIepRecords.id })
    .from(studentIepRecords)
    .where(
      and(
        eq(studentIepRecords.studentId, studentId),
        eq(studentIepRecords.academicYear, academicYear),
        eq(studentIepRecords.term, term)
      )
    )
    .then((rows) => rows[0])

  if (existing) {
    await db
      .update(studentIepRecords)
      .set({ formData: iepData, updatedAt: new Date() })
      .where(eq(studentIepRecords.id, existing.id))
  } else {
    await db.insert(studentIepRecords).values({ studentId, academicYear, term, formData: iepData })
  }

  await logAudit(userId, 'UPDATE', 'studentIepRecords.formData', studentId, { academicYear, term })
  revalidatePath(`/students/${studentId}`)
}

export async function copyIepFormData(
  studentId: string,
  source: AcademicPeriod,
  target: AcademicPeriod,
  selectedFields: string[]
) {
  const userId = await getUserId()
  const fieldsToCopy = [...new Set(selectedFields)]
  if (!fieldsToCopy.length || fieldsToCopy.some((code) => !/^A1\.\d+$/.test(code))) {
    throw new Error('Select one or more valid IEP fields to copy.')
  }
  if (
    source.academicYear === target.academicYear &&
    source.term === target.term
  ) {
    throw new Error('Choose a different source term.')
  }

  const configuredPeriods = await db
    .select({
      academicYear: academicTerms.academicYear,
      term: academicTerms.term,
    })
    .from(academicTerms)
    .where(
      and(
        eq(academicTerms.academicYear, source.academicYear),
        eq(academicTerms.term, source.term)
      )
    )
  if (!configuredPeriods.length) throw new Error('The source term does not exist.')

  const targetExists = await db
    .select({ id: academicTerms.id })
    .from(academicTerms)
    .where(
      and(
        eq(academicTerms.academicYear, target.academicYear),
        eq(academicTerms.term, target.term)
      )
    )
    .then((rows) => rows[0])
  if (!targetExists) throw new Error('The destination term does not exist.')

  const sourceRecord = await db
    .select({ formData: studentIepRecords.formData })
    .from(studentIepRecords)
    .where(
      and(
        eq(studentIepRecords.studentId, studentId),
        eq(studentIepRecords.academicYear, source.academicYear),
        eq(studentIepRecords.term, source.term)
      )
    )
    .then((rows) => rows[0])
  if (!sourceRecord) throw new Error('There are no saved IEP values in the source term to copy.')
    const sourceData = (sourceRecord.formData as Record<string, any>) || {}
    const targetRecord = await db
      .select({ id: studentIepRecords.id, formData: studentIepRecords.formData })
      .from(studentIepRecords)
      .where(
        and(
          eq(studentIepRecords.studentId, studentId),
          eq(studentIepRecords.academicYear, target.academicYear),
          eq(studentIepRecords.term, target.term)
        )
      )
      .then((rows) => rows[0])
    const iepData = { ...((targetRecord?.formData as Record<string, any>) || {}) }
    for (const code of fieldsToCopy) {
      if (Object.prototype.hasOwnProperty.call(sourceData, code)) {
        iepData[code] = sourceData[code]
      } else {
        delete iepData[code]
      }
    }

    if (targetRecord) {
      await db
        .update(studentIepRecords)
        .set({ formData: iepData, updatedAt: new Date() })
        .where(eq(studentIepRecords.id, targetRecord.id))
    } else {
      await db.insert(studentIepRecords).values({
        studentId,
        academicYear: target.academicYear,
        term: target.term,
        formData: iepData,
      })
    }

    await logAudit(userId, 'COPY', 'studentIepRecords.formData', studentId, {
      source,
      target,
      fields: fieldsToCopy,
    })
  revalidatePath(`/students/${studentId}`)
}

export async function saveActivityFormData(studentId: string, formData: Record<string, any>) {
  const userId = await getUserId()
  const activityData = Object.fromEntries(Object.entries(formData).filter(([code]) => !code.startsWith('A1.')))

  const existing = await db
    .select()
    .from(studentActivityDetails)
    .where(eq(studentActivityDetails.studentId, studentId))
    .orderBy(desc(studentActivityDetails.createdAt))
    .limit(1)
    .then((res) => res[0])

  if (!existing) {
    const id = crypto.randomUUID()
    const today = new Date().toISOString().slice(0, 10)
    await db.insert(studentActivityDetails).values({
      id,
      studentId,
      activityDate: today,
      formData: activityData,
    })
  } else {
    await db
      .update(studentActivityDetails)
      .set({ formData: activityData, updatedAt: new Date() })
      .where(eq(studentActivityDetails.id, existing.id))
  }

  await logAudit(userId, 'UPDATE', 'studentActivityDetails.formData', studentId)
  revalidatePath(`/students/${studentId}`)
}

// ============ Student Medical Details ============
export async function updateMedicalDetails(studentId: string, data: any) {
  const userId = await getUserId()
  
  let medicalDetail = await db
    .select()
    .from(studentMedicalDetails)
    .where(eq(studentMedicalDetails.studentId, studentId))
    .then((res) => res[0])
  
  if (!medicalDetail) {
    const id = crypto.randomUUID()
    await db.insert(studentMedicalDetails).values({
      id,
      studentId,
      ...data,
    })
    medicalDetail = { id, studentId, ...data }
  } else {
    await db
      .update(studentMedicalDetails)
      .set(data)
      .where(eq(studentMedicalDetails.studentId, studentId))
  }
  
  await logAudit(userId, 'UPDATE', 'studentMedicalDetails', medicalDetail.id, data)
  revalidatePath(`/students/${studentId}`)
}

// ============ Activity Details ============
export async function createActivityRecord(studentId: string, data: {
  activityDate: string
  currentMdpsLevel: number
  targetMdpsLevel: number
  notes?: string
}) {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  
  // Get previous MDPS level
  const previous = await db
    .select()
    .from(studentActivityDetails)
    .where(eq(studentActivityDetails.studentId, studentId))
    .orderBy(desc(studentActivityDetails.activityDate))
    .limit(1)
    .then((res) => res[0])
  
  const result = await db
    .insert(studentActivityDetails)
    .values({
      id,
      studentId,
      activityDate: data.activityDate,
      currentMdpsLevel: data.currentMdpsLevel,
      previousMdpsLevel: previous?.currentMdpsLevel || data.currentMdpsLevel,
      targetMdpsLevel: data.targetMdpsLevel,
      notes: data.notes,
    })
    .returning()
  
  await logAudit(userId, 'CREATE', 'activity', id, data)
  revalidatePath(`/students/${studentId}`)
  return result[0]
}

// ============ Attendance ============
export async function recordAttendance(studentId: string, data: {
  date: string
  status: 'present' | 'absent' | 'sick'
  remarks?: string
}) {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  const period = getAcademicPeriod(new Date(`${data.date}T00:00:00.000Z`))
  
  const result = await db
    .insert(studentAttendance)
    .values({
      id,
      studentId,
      attendanceDate: data.date,
      ...period,
      status: data.status,
      remarks: data.remarks,
    })
    .returning()
  
  await logAudit(userId, 'CREATE', 'attendance', id, data)
  revalidatePath(`/students/${studentId}`)
  return result[0]
}

export async function getAttendanceRange(studentId: string, fromDate: string, toDate: string) {
  return db
    .select()
    .from(studentAttendance)
    .where(
      and(
        eq(studentAttendance.studentId, studentId),
        gte(studentAttendance.attendanceDate, fromDate),
        lte(studentAttendance.attendanceDate, toDate)
      )
    )
    .orderBy(desc(studentAttendance.attendanceDate))
}

// ============ Goals ============
export async function createGoal(studentId: string, data: {
  goalQuarter: string
  goalDescription: string
  targetDate?: string
}) {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  
  const result = await db
    .insert(studentGoals)
    .values({
      id,
      studentId,
      ...data,
      progressPercentage: 0,
      status: 'active',
    })
    .returning()
  
  await logAudit(userId, 'CREATE', 'goal', id, data)
  revalidatePath(`/students/${studentId}`)
  return result[0]
}

export async function updateGoalProgress(goalId: string, progressPercentage: number) {
  const userId = await getUserId()
  
  const result = await db
    .update(studentGoals)
    .set({ progressPercentage })
    .where(eq(studentGoals.id, goalId))
    .returning()
  
  await logAudit(userId, 'UPDATE', 'goal', goalId, { progressPercentage })
  return result[0]
}

// ============ Timeline ============
export async function getStudentTimeline(studentId: string) {
  return db
    .select()
    .from(studentTimeline)
    .where(eq(studentTimeline.studentId, studentId))
    .orderBy(desc(studentTimeline.eventDate))
}

// ============ Documents ============
export async function uploadDocument(studentId: string, data: {
  documentType: string
  documentName: string
  documentUrl: string
}) {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  
  const result = await db
    .insert(studentDocuments)
    .values({
      id,
      studentId,
      ...data,
      uploadedBy: userId,
    })
    .returning()
  
  await logAudit(userId, 'CREATE', 'document', id, data)
  revalidatePath(`/students/${studentId}`)
  return result[0]
}

export async function getStudentDocuments(studentId: string) {
  return db
    .select()
    .from(studentDocuments)
    .where(eq(studentDocuments.studentId, studentId))
    .orderBy(desc(studentDocuments.uploadedDate))
}
// ============ Students list with record-completion % (matches mockup grid) ============
export async function getStudentsForList() {
  await getUserId() // just require auth, don't scope by creator — all staff can see all students
  const currentPeriod = getAcademicPeriod()

  const rows = await db
    .select({
      id: students.id,
      firstName: students.firstName,
      lastName: students.lastName,
      registrationNumber: students.registrationNumber,
      personalData: studentPersonalDetails.formData,
      medicalData: studentMedicalDetails.formData,
      activityData: studentActivityDetails.formData,
      iepData: studentIepRecords.formData,
    })
    .from(students)
    .leftJoin(studentPersonalDetails, eq(studentPersonalDetails.studentId, students.id))
    .leftJoin(studentMedicalDetails, eq(studentMedicalDetails.studentId, students.id))
    .leftJoin(studentActivityDetails, eq(studentActivityDetails.studentId, students.id))
    .leftJoin(
      studentIepRecords,
      and(
        eq(studentIepRecords.studentId, students.id),
        eq(studentIepRecords.academicYear, currentPeriod.academicYear),
        eq(studentIepRecords.term, currentPeriod.term)
      )
    )
    .where(eq(students.status, 'active'))
    .orderBy(students.firstName)

  const { fillPercent } = await import('@/lib/student-fields')

  return rows.map((r) => {
    const merged = {
      ...((r.personalData as Record<string, any>) || {}),
      ...((r.medicalData as Record<string, any>) || {}),
      ...((r.activityData as Record<string, any>) || {}),
      ...((r.iepData as Record<string, any>) || {}),
    }
    return {
      id: r.id,
      name: `${r.firstName} ${r.lastName}`,
      registrationNumber: r.registrationNumber,
      diagnosis: merged['P1.7'] || 'Diagnosis not on file',
      pct: fillPercent(merged),
    }
  })
}
// ============ Merged form data (used by the donor print preview) ============
export async function getStudentFormDataMerged(
  studentId: string,
  academicYear = getAcademicPeriod().academicYear,
  term: string = getAcademicPeriod().term
) {
  const [personal, medical, activity, iep] = await Promise.all([
    getPersonalFormData(studentId),
    getMedicalFormData(studentId),
    getActivityFormData(studentId),
    getIepFormData(studentId, academicYear, term),
  ])
  return { ...activity, ...personal, ...medical, ...iep }
}

// ============ Student-scoped print selection (Custom Print from student profile) ============
export async function getStudentPrintInfo(studentId: string) {
  const s = await getStudent(studentId)
  if (!s) return null
  return {
    id: s.id,
    name: `${s.firstName} ${s.lastName}`,
    printSections: (s.printSections as string[]) || [],
  }
}

export async function saveStudentPrintSections(studentId: string, sections: string[]) {
  const userId = await getUserId()
  await db.update(students).set({ printSections: sections }).where(eq(students.id, studentId))
  await logAudit(userId, 'UPDATE', 'students.printSections', studentId, { sections })
  revalidatePath(`/students/${studentId}/print`)
}
