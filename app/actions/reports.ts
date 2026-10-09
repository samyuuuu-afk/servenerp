'use server'

import { getSession } from '@/lib/simple-auth'
import { db } from '@/lib/db'
import { donors, studentAttendance, students } from '@/lib/db/schema'
import { getStudentFormDataMerged } from '@/app/actions/students'
import { getAcademicPeriod } from '@/lib/academic-year'
import { and, eq, inArray } from 'drizzle-orm'

async function requireSession() {
  const session = await getSession()
  if (!session?.user) throw new Error('Unauthorized')
}

export type TabularReport = {
  title: string
  columns: string[]
  rows: (string | number)[][]
}

export async function getPredefinedReport(type: 'attendance' | 'roster' | 'mdps' | 'donations'): Promise<TabularReport> {
  await requireSession()
  const period = getAcademicPeriod()

  if (type === 'roster') {
    const rows = await db
      .select({ firstName: students.firstName, lastName: students.lastName, registrationNumber: students.registrationNumber, status: students.status })
      .from(students)
      .orderBy(students.firstName)
    return {
      title: 'Full Student Roster',
      columns: ['Registration No.', 'Student', 'Status'],
      rows: rows.map((row) => [row.registrationNumber || '—', `${row.firstName} ${row.lastName}`, row.status || 'active']),
    }
  }

  if (type === 'attendance') {
    const records = await db
      .select({ studentId: studentAttendance.studentId, name: students.firstName, lastName: students.lastName, status: studentAttendance.status })
      .from(studentAttendance)
      .innerJoin(students, eq(students.id, studentAttendance.studentId))
      .where(and(eq(studentAttendance.academicYear, period.academicYear), eq(studentAttendance.term, period.term)))
      .orderBy(students.firstName)
    const summary = new Map<string, { name: string; present: number; absent: number; sick: number }>()
    for (const record of records) {
      const row = summary.get(record.studentId) || { name: `${record.name} ${record.lastName}`, present: 0, absent: 0, sick: 0 }
      if (record.status === 'present') row.present += 1
      if (record.status === 'absent') row.absent += 1
      if (record.status === 'sick') row.sick += 1
      summary.set(record.studentId, row)
    }
    return {
      title: `Attendance Summary · Term ${period.term} · ${period.academicYear}`,
      columns: ['Student', 'Present', 'Absent', 'Sick', 'Total'],
      rows: [...summary.values()].map((row) => [row.name, row.present, row.absent, row.sick, row.present + row.absent + row.sick]),
    }
  }

  if (type === 'mdps') {
    const roster = await db.select({ id: students.id, firstName: students.firstName, lastName: students.lastName }).from(students).where(eq(students.status, 'active')).orderBy(students.firstName)
    const rows = await Promise.all(roster.map(async (student) => {
      const formData = await getStudentFormDataMerged(student.id)
      const cells = formData['A2.1'] && typeof formData['A2.1'] === 'object' ? Object.values(formData['A2.1']) as { status?: string }[] : []
      const assessed = cells.filter((cell) => cell?.status).length
      const complete = cells.filter((cell) => cell?.status === 'green').length
      return [`${student.firstName} ${student.lastName}`, assessed, complete, assessed - complete]
    }))
    return { title: 'MDPS Progress Summary', columns: ['Student', 'Items Assessed', 'Done', 'In Progress / Alert'], rows }
  }

  const rows = await db
    .select({ donorName: donors.name, studentFirstName: students.firstName, studentLastName: students.lastName, amount: donors.donationAmount, date: donors.donationDate, purpose: donors.donationType })
    .from(donors)
    .leftJoin(students, eq(students.id, donors.studentId))
    .orderBy(donors.createdAt)
  return {
    title: 'Donor Contributions',
    columns: ['Donor', 'Student', 'Amount (₹)', 'Date', 'Purpose'],
    rows: rows.map((row) => [row.donorName, row.studentFirstName ? `${row.studentFirstName} ${row.studentLastName}` : '—', String(row.amount || '—'), row.date || '—', row.purpose || '—']),
  }
}

export async function getCustomReport(studentIds: string[], fieldCodes: string[], academicYear: string, term: string) {
  await requireSession()
  if (!studentIds.length || !fieldCodes.length) return []
  const selectedStudents = await db
    .select({ id: students.id, firstName: students.firstName, lastName: students.lastName })
    .from(students)
    .where(inArray(students.id, studentIds))
  return Promise.all(selectedStudents.map(async (student) => ({
    id: student.id,
    name: `${student.firstName} ${student.lastName}`,
    formData: await getStudentFormDataMerged(student.id, academicYear, term),
  })))
}
