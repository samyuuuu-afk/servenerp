'use server'

import { db } from '@/lib/db'
import { teachers, teacherAttendance, auditLogs } from '@/lib/db/schema'
import { getSession } from '@/lib/simple-auth'
import { eq, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAcademicPeriod } from '@/lib/academic-year'

// Every action here is superadmin-only — teachers/attendance data is meant
// to be invisible to the shared Admin (teacher) login, not just hidden from
// the sidebar. This throws if an Admin somehow calls these directly.
async function requireSuperadmin() {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  if (session.user.role !== 'superadmin') throw new Error('Not authorized')
  return session.user.id
}

async function logAudit(userId: string, action: string, entity: string, entityId?: string, changes?: any) {
  const id = crypto.randomUUID()
  await db.insert(auditLogs).values({ id, userId, action, entityType: entity, entityId, changes })
}

export async function getTeachers() {
  await requireSuperadmin()
  return db.select().from(teachers).where(eq(teachers.status, 'active')).orderBy(teachers.firstName)
}

export async function createTeacher(data: {
  firstName: string
  lastName: string
  contactPhone?: string
  contactEmail?: string
  designation?: string
}) {
  const userId = await requireSuperadmin()
  const id = crypto.randomUUID()
  await db.insert(teachers).values({
    id,
    firstName: data.firstName,
    lastName: data.lastName,
    contactPhone: data.contactPhone,
    contactEmail: data.contactEmail,
    designation: data.designation,
    joiningDate: new Date().toISOString().slice(0, 10),
  })
  await logAudit(userId, 'CREATE', 'teachers', id)
  revalidatePath('/teachers')
  return id
}

export async function deleteTeacher(teacherId: string) {
  const userId = await requireSuperadmin()
  await db.update(teachers).set({ status: 'inactive' }).where(eq(teachers.id, teacherId))
  await logAudit(userId, 'DELETE', 'teachers', teacherId)
  revalidatePath('/teachers')
}

// ============ Teacher attendance ============
export async function getTodaysTeacherRegister(date: string) {
  await requireSuperadmin()

  const rows = await db
    .select({
      id: teachers.id,
      firstName: teachers.firstName,
      lastName: teachers.lastName,
      designation: teachers.designation,
      status: teacherAttendance.status,
    })
    .from(teachers)
    .leftJoin(
      teacherAttendance,
      and(eq(teacherAttendance.teacherId, teachers.id), eq(teacherAttendance.attendanceDate, date))
    )
    .where(eq(teachers.status, 'active'))
    .orderBy(teachers.firstName)

  return rows.map((r) => ({
    id: r.id,
    name: `${r.firstName} ${r.lastName}`,
    designation: r.designation || '—',
    isPresent: r.status === 'present',
  }))
}

export async function toggleTeacherAttendance(teacherId: string, date: string) {
  const userId = await requireSuperadmin()
  const period = getAcademicPeriod(new Date(`${date}T00:00:00.000Z`))

  const existing = await db
    .select()
    .from(teacherAttendance)
    .where(and(eq(teacherAttendance.teacherId, teacherId), eq(teacherAttendance.attendanceDate, date)))
    .then((res) => res[0])

  const nextStatus = existing?.status === 'present' ? 'absent' : 'present'

  if (existing) {
    await db.update(teacherAttendance).set({ status: nextStatus, ...period }).where(eq(teacherAttendance.id, existing.id))
  } else {
    const id = crypto.randomUUID()
    await db.insert(teacherAttendance).values({ id, teacherId, attendanceDate: date, ...period, status: nextStatus })
  }

  await logAudit(userId, 'UPDATE', 'teacherAttendance', teacherId, { date, status: nextStatus })
  revalidatePath('/teachers/attendance')
}
