'use server'

import { getSession } from '@/lib/simple-auth'
import { db } from '@/lib/db'
import { donors, students, auditLogs } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  return session.user.id
}

async function logAudit(userId: string, action: string, entity: string, entityId?: string, changes?: any) {
  const id = crypto.randomUUID()
  await db.insert(auditLogs).values({
    id,
    userId,
    action,
    entityType: entity,
    entityId,
    changes,
  })
}

export async function getDonorsForList() {
  await getUserId()

  const rows = await db
    .select({
      id: donors.id,
      name: donors.name,
      contactEmail: donors.contactEmail,
      contactPhone: donors.contactPhone,
      pan: donors.pan,
      transactionId: donors.transactionId,
      address: donors.address,
      studentId: donors.studentId,
      studentFirstName: students.firstName,
      studentLastName: students.lastName,
      donationAmount: donors.donationAmount,
      donationDate: donors.donationDate,
      donationType: donors.donationType,
      paymentMode: donors.paymentMode,
    })
    .from(donors)
    .leftJoin(students, eq(students.id, donors.studentId))
    .orderBy(donors.createdAt)

  return rows.map((r) => ({
    id: r.id,
    name: r.name || '',
    contactEmail: r.contactEmail || '',
    contactPhone: r.contactPhone || '',
    address: r.address || '',
    pan: r.pan || '',
    transactionId: r.transactionId || '',
    studentId: r.studentId,
    studentName: r.studentFirstName ? `${r.studentFirstName} ${r.studentLastName}` : '',
    amount: r.donationAmount || '',
    date: r.donationDate || '',
    purpose: r.donationType || '',
    mode: r.paymentMode || '',
  }))
}

export async function getStudentOptions() {
  await getUserId()
  const rows = await db
    .select({ id: students.id, firstName: students.firstName, lastName: students.lastName })
    .from(students)
    .where(eq(students.status, 'active'))
    .orderBy(students.firstName)
  return rows.map((r) => ({ id: r.id, name: `${r.firstName} ${r.lastName}` }))
}

const FIELD_COLUMN_MAP: Record<string, any> = {
  name: donors.name,
  contact: donors.contactEmail,
  contactEmail: donors.contactEmail,
  contactPhone: donors.contactPhone,
  address: donors.address,
  pan: donors.pan,
  transactionId: donors.transactionId,
  amount: donors.donationAmount,
  date: donors.donationDate,
  purpose: donors.donationType,
  mode: donors.paymentMode,
}

export async function updateDonorField(donorId: string, field: string, value: string) {
  const userId = await getUserId()
  const column = FIELD_COLUMN_MAP[field]
  if (!column) throw new Error(`Unknown donor field: ${field}`)

  await db
    .update(donors)
    .set({ [column.name]: value === '' ? null : value })
    .where(eq(donors.id, donorId))

  await logAudit(userId, 'UPDATE', 'donors', donorId, { field, value })
  revalidatePath('/donors')
}

export async function updateDonorStudent(donorId: string, studentId: string | null) {
  const userId = await getUserId()
  await db.update(donors).set({ studentId }).where(eq(donors.id, donorId))
  await logAudit(userId, 'UPDATE', 'donors.studentId', donorId, { studentId })
  revalidatePath('/donors')
}

export async function createDonor() {
  const userId = await getUserId()
  const id = crypto.randomUUID()
  await db.insert(donors).values({ id, name: '' })
  await logAudit(userId, 'CREATE', 'donors', id)
  revalidatePath('/donors')
  return id
}

export async function deleteDonor(donorId: string) {
  const userId = await getUserId()
  await db.delete(donors).where(eq(donors.id, donorId))
  await logAudit(userId, 'DELETE', 'donors', donorId)
  revalidatePath('/donors')
}

// ============ Custom Print Selection ============
export async function getDonorForPrint(donorId: string) {
  await getUserId()
  const rows = await db
    .select({
      id: donors.id,
      name: donors.name,
      studentId: donors.studentId,
      printSections: donors.printSections,
      studentFirstName: students.firstName,
      studentLastName: students.lastName,
    })
    .from(donors)
    .leftJoin(students, eq(students.id, donors.studentId))
    .where(eq(donors.id, donorId))
    .then((res) => res[0])

  if (!rows) return null
  return {
    id: rows.id,
    name: rows.name,
    studentId: rows.studentId,
    studentName: rows.studentFirstName ? `${rows.studentFirstName} ${rows.studentLastName}` : null,
    printSections: (rows.printSections as string[]) || [],
  }
}

export async function saveDonorPrintSections(donorId: string, sections: string[]) {
  const userId = await getUserId()
  await db.update(donors).set({ printSections: sections }).where(eq(donors.id, donorId))
  await logAudit(userId, 'UPDATE', 'donors.printSections', donorId, { sections })
  revalidatePath(`/donors/${donorId}/print`)
}
