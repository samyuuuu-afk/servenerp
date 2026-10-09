'use server'

import { db } from '@/lib/db'
import { students, studentAttendance, donors } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'

export async function getSidebarCounts() {
  const today = new Date().toISOString().slice(0, 10)

  const [totalStudentsRows, presentRows, donorsRows] = await Promise.all([
    db.select({ id: students.id }).from(students).where(eq(students.status, 'active')),
    db
      .select({ id: studentAttendance.id })
      .from(studentAttendance)
      .where(and(eq(studentAttendance.attendanceDate, today), eq(studentAttendance.status, 'present'))),
    db.select({ id: donors.id }).from(donors),
  ])

  return {
    totalStudents: totalStudentsRows.length,
    presentCount: presentRows.length,
    donorsCount: donorsRows.length,
  }
}
