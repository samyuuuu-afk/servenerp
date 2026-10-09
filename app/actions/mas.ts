'use server'

import { db } from '@/lib/db'
import { auditLogs, masQuestions, systemSettings } from '@/lib/db/schema'
import { ACTIVITY_FIELDS } from '@/lib/student-fields'
import { asc, eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/simple-auth'

async function requireSuperadmin() {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  if (session.user.role !== 'superadmin') throw new Error('Not authorized')
  return session.user.id
}

async function seedDefaultQuestions() {
  await db.transaction(async (tx) => {
    const [marker] = await tx
      .select({ id: systemSettings.id })
      .from(systemSettings)
      .where(eq(systemSettings.settingKey, 'mas-defaults-seeded-v1'))
      .limit(1)
    if (marker) return

    const defaults = ACTIVITY_FIELDS.filter((field) => field.section === 'A3')
    for (const [index, question] of defaults.entries()) {
      await tx
        .insert(masQuestions)
        .values({
          code: question.code,
          label: question.label,
          sortOrder: index,
          active: true,
        })
        .onConflictDoNothing({ target: masQuestions.code })
    }

    await tx
      .insert(systemSettings)
      .values({
        settingKey: 'mas-defaults-seeded-v1',
        settingValue: { seeded: true },
        description: 'Default MAS questions imported from the original field definitions',
      })
      .onConflictDoNothing({ target: systemSettings.settingKey })
  })
}

export async function getMasQuestions() {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  await seedDefaultQuestions()
  return db
    .select({
      code: masQuestions.code,
      label: masQuestions.label,
      sortOrder: masQuestions.sortOrder,
      active: masQuestions.active,
    })
    .from(masQuestions)
    .orderBy(asc(masQuestions.sortOrder), asc(masQuestions.code))
}

export async function createMasQuestion(label: string) {
  const userId = await requireSuperadmin()
  const cleanLabel = label.trim()
  if (!cleanLabel) throw new Error('Question text is required')
  await seedDefaultQuestions()

  const question = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(731942802)`)
    const existing = await tx
      .select({ code: masQuestions.code, sortOrder: masQuestions.sortOrder })
      .from(masQuestions)
    const nextCodeNumber = existing.reduce((highest, item) => {
      const match = /^A3\.(\d+)$/.exec(item.code)
      return match ? Math.max(highest, Number(match[1])) : highest
    }, 0) + 1
    const sortOrder = existing.reduce((highest, item) => Math.max(highest, item.sortOrder), -1) + 1
    const code = `A3.${nextCodeNumber}`
    const [created] = await tx
      .insert(masQuestions)
      .values({ code, label: cleanLabel, sortOrder, active: true })
      .returning({ code: masQuestions.code })
    return created
  })

  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    userId,
    action: 'CREATE',
    entityType: 'mas-question',
    entityId: question.code,
    changes: { label: cleanLabel },
  })
  revalidatePath('/settings/mas')
  revalidatePath('/students')
  revalidatePath('/reports')
}

export async function setMasQuestionActive(code: string, active: boolean) {
  const userId = await requireSuperadmin()
  const [question] = await db
    .update(masQuestions)
    .set({ active, updatedAt: new Date() })
    .where(eq(masQuestions.code, code))
    .returning({ code: masQuestions.code })
  if (!question) throw new Error('MAS question not found')

  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    userId,
    action: active ? 'RESTORE' : 'ARCHIVE',
    entityType: 'mas-question',
    entityId: code,
  })
  revalidatePath('/settings/mas')
  revalidatePath('/students')
  revalidatePath('/reports')
}
