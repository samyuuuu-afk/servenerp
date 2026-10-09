'use server'

import { getSession } from '@/lib/simple-auth'
import { db } from '@/lib/db'
import { studentAttendance, attendance, auditLogs, students, studentPersonalDetails } from '@/lib/db/schema'
import { eq, and, desc, gte, lte, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getAcademicPeriod } from '@/lib/academic-year'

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

// ============ Record Attendance ============
export async function recordStudentAttendance(
  studentId: string,
  data: {
    date: string
    status: 'present' | 'absent' | 'sick'
    remarks?: string
  }
) {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  const period = getAcademicPeriod(new Date(`${data.date}T00:00:00.000Z`))

  // Check if attendance record already exists for this date
  const existing = await db
    .select()
    .from(studentAttendance)
    .where(
      and(
        eq(studentAttendance.studentId, studentId),
        eq(studentAttendance.attendanceDate, data.date)
      )
    )
    .then((res) => res[0])

  if (existing) {
    // Update existing record
    const result = await db
      .update(studentAttendance)
      .set({
        status: data.status,
        remarks: data.remarks,
        ...period,
      })
      .where(eq(studentAttendance.id, existing.id))
      .returning()

    await logAudit(userId, 'UPDATE', 'attendance', existing.id, data)
    revalidatePath(`/students/${studentId}`)
    return result[0]
  } else {
    // Create new record
    const result = await db
      .insert(studentAttendance)
      .values({
        id,
        studentId,
        attendanceDate: data.date,
        status: data.status,
        remarks: data.remarks,
        ...period,
      })
      .returning()

    await logAudit(userId, 'CREATE', 'attendance', id, data)
    revalidatePath(`/students/${studentId}`)
    return result[0]
  }
}

// ============ Get Attendance Records ============
export async function getStudentAttendanceByDateRange(
  studentId: string,
  fromDate: string,
  toDate: string
) {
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

export async function getStudentAttendanceByPeriod(
  studentId: string,
  academicYear: string,
  term: string
) {
  return db
    .select()
    .from(studentAttendance)
    .where(
      and(
        eq(studentAttendance.studentId, studentId),
        eq(studentAttendance.academicYear, academicYear),
        eq(studentAttendance.term, term)
      )
    )
    .orderBy(desc(studentAttendance.attendanceDate))
}

export async function getStudentAttendancePeriods(studentId: string) {
  await getUserId()
  const periods = await db
    .selectDistinct({
      academicYear: studentAttendance.academicYear,
      term: studentAttendance.term,
    })
    .from(studentAttendance)
    .where(eq(studentAttendance.studentId, studentId))
    .orderBy(desc(studentAttendance.academicYear), desc(studentAttendance.term))
  const currentPeriod = getAcademicPeriod()

  if (
    !periods.some(
      (period) =>
        period.academicYear === currentPeriod.academicYear &&
        period.term === currentPeriod.term
    )
  ) {
    periods.unshift(currentPeriod)
  }

  return periods
}

// ============ Attendance Statistics ============
export async function getAttendanceStats(studentId: string, fromDate?: string, toDate?: string) {
  const conditions = [eq(studentAttendance.studentId, studentId)]
  if (fromDate && toDate) {
    conditions.push(
      gte(studentAttendance.attendanceDate, fromDate),
      lte(studentAttendance.attendanceDate, toDate)
    )
  }

  const result = await db
    .select({
      status: studentAttendance.status,
      count: sql`COUNT(*)`.as('count'),
    })
    .from(studentAttendance)
    .where(and(...conditions))
    .groupBy(studentAttendance.status)

  const stats = {
    present: 0,
    absent: 0,
    sick: 0,
    total: 0,
  }

  result.forEach((row) => {
    const count = Number(row.count)
    if (row.status === 'present') stats.present = count
    if (row.status === 'absent') stats.absent = count
    if (row.status === 'sick') stats.sick = count
    stats.total += count
  })

  return {
    ...stats,
    presentPercentage: stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(1) : 0,
  }
}

// ============ Daily Attendance Summary ============
export async function updateDailyAttendanceSummary(date: string) {
  const userId = await getUserId()

  // Get all attendance records for the date
  const records = await db
    .select()
    .from(studentAttendance)
    .where(eq(studentAttendance.attendanceDate, date))

  const summary = {
    present: 0,
    absent: 0,
    sick: 0,
  }

  records.forEach((record) => {
    if (record.status === 'present') summary.present++
    if (record.status === 'absent') summary.absent++
    if (record.status === 'sick') summary.sick++
  })

  // Check if summary exists
  const existing = await db
    .select()
    .from(attendance)
    .where(eq(attendance.attendanceDate, date))
    .then((res) => res[0])

  if (existing) {
    await db
      .update(attendance)
      .set({
        totalPresent: summary.present,
        totalAbsent: summary.absent,
        totalSick: summary.sick,
      })
      .where(eq(attendance.id, existing.id))
  } else {
    const id = crypto.randomUUID()
    await db.insert(attendance).values({
      id,
      attendanceDate: date,
      totalPresent: summary.present,
      totalAbsent: summary.absent,
      totalSick: summary.sick,
    })
  }

  await logAudit(userId, 'UPDATE', 'dailyAttendance', date)
}

// ============ Get Attendance Trends ============
export async function getAttendanceTrends(studentId: string, days: number = 30) {
  const fromDate = new Date()
  fromDate.setDate(fromDate.getDate() - days)
  const fromDateStr = fromDate.toISOString().split('T')[0]

  const records = await db
    .select()
    .from(studentAttendance)
    .where(
      and(
        eq(studentAttendance.studentId, studentId),
        gte(studentAttendance.attendanceDate, fromDateStr)
      )
    )
    .orderBy(studentAttendance.attendanceDate)

  // Group by week
  const weeklyData: { [key: string]: { present: number; absent: number; sick: number } } = {}

  records.forEach((record) => {
    const date = new Date(record.attendanceDate + 'T00:00:00')
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const weekKey = weekStart.toISOString().split('T')[0]

    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = { present: 0, absent: 0, sick: 0 }
    }

    if (record.status === 'present') weeklyData[weekKey].present++
    if (record.status === 'absent') weeklyData[weekKey].absent++
    if (record.status === 'sick') weeklyData[weekKey].sick++
  })

  return Object.entries(weeklyData).map(([week, data]) => ({
    week,
    ...data,
  }))
}

// ============ Today's Register (Attendance page) ============
export async function getTodaysRegister(date: string) {
  const rows = await db
    .select({
      id: students.id,
      firstName: students.firstName,
      lastName: students.lastName,
      gender: students.gender,
      formData: studentPersonalDetails.formData,
      status: studentAttendance.status,
    })
    .from(students)
    .leftJoin(studentPersonalDetails, eq(studentPersonalDetails.studentId, students.id))
    .leftJoin(
      studentAttendance,
      and(eq(studentAttendance.studentId, students.id), eq(studentAttendance.attendanceDate, date))
    )
    .where(eq(students.status, 'active'))
    .orderBy(students.firstName)

  return rows.map((r) => ({
    id: r.id,
    name: `${r.firstName} ${r.lastName}`,
    sex: r.gender || '—',
    diagnosis: (r.formData as Record<string, any> | null)?.['P1.7'] || 'No diagnosis on file',
    isPresent: r.status === 'present',
  }))
}

export async function toggleStudentAttendance(studentId: string, date: string) {
  const userId = await getUserId()
  const period = getAcademicPeriod(new Date(`${date}T00:00:00.000Z`))

  const existing = await db
    .select()
    .from(studentAttendance)
    .where(and(eq(studentAttendance.studentId, studentId), eq(studentAttendance.attendanceDate, date)))
    .then((res) => res[0])

  const nextStatus = existing?.status === 'present' ? 'absent' : 'present'

  if (existing) {
    await db.update(studentAttendance).set({ status: nextStatus, ...period }).where(eq(studentAttendance.id, existing.id))
  } else {
    const id = crypto.randomUUID()
    await db.insert(studentAttendance).values({
      id,
      studentId,
      attendanceDate: date,
      ...period,
      status: nextStatus,
    })
  }

  await logAudit(userId, 'UPDATE', 'attendance', studentId, { date, status: nextStatus })
  revalidatePath('/attendance')
}
