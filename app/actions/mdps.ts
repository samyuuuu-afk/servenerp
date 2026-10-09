'use server'

import { db } from '@/lib/db'
import { auditLogs, mdpsDomainItems, mdpsDomains, systemSettings } from '@/lib/db/schema'
import { MDPS_DOMAIN_DEFAULTS } from '@/lib/student-fields'
import { asc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/simple-auth'

async function requireSuperadmin() {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  if (session.user.role !== 'superadmin') throw new Error('Not authorized')
  return session.user.id
}

async function logChange(userId: string, action: string, entityId: string, changes?: Record<string, unknown>) {
  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    userId,
    action,
    entityType: 'mdps',
    entityId,
    changes: changes ?? null,
  })
}

async function seedDefaultDomains() {
  await db.transaction(async (tx) => {
    const marker = await tx
      .select({ id: systemSettings.id })
      .from(systemSettings)
      .where(eq(systemSettings.settingKey, 'mdps-defaults-seeded-v1'))
      .then((rows) => rows[0])
    if (marker) return

    for (const [domainIndex, domain] of MDPS_DOMAIN_DEFAULTS.entries()) {
      await tx
        .insert(mdpsDomains)
        .values({ code: domain.code, label: domain.label, sortOrder: domainIndex })
        .onConflictDoNothing({ target: mdpsDomains.code })
      await tx
        .insert(mdpsDomainItems)
        .values(
          domain.items.map((item: { label: string }, itemIndex: number) => ({
            id: `${domain.code}_${String(itemIndex + 1).padStart(3, '0')}`,
            domainCode: domain.code,
            label: item.label,
            sortOrder: itemIndex,
          }))
        )
        .onConflictDoNothing({ target: mdpsDomainItems.id })
    }

    await tx
      .insert(systemSettings)
      .values({
        settingKey: 'mdps-defaults-seeded-v1',
        settingValue: { seeded: true },
        description: 'Default MDPS domains imported from the original field definitions',
      })
      .onConflictDoNothing({ target: systemSettings.settingKey })
  })
}

export async function getMdpsDomains() {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  await seedDefaultDomains()
  const rows = await db
    .select({
      code: mdpsDomains.code,
      label: mdpsDomains.label,
      sortOrder: mdpsDomains.sortOrder,
      itemId: mdpsDomainItems.id,
      itemLabel: mdpsDomainItems.label,
      itemSortOrder: mdpsDomainItems.sortOrder,
    })
    .from(mdpsDomains)
    .leftJoin(mdpsDomainItems, eq(mdpsDomainItems.domainCode, mdpsDomains.code))
    .orderBy(asc(mdpsDomains.sortOrder), asc(mdpsDomainItems.sortOrder))

  const domains = new Map<string, { code: string; label: string; items: { id: string; label: string }[] }>()
  for (const row of rows) {
    let domain = domains.get(row.code)
    if (!domain) {
      domain = { code: row.code, label: row.label, items: [] }
      domains.set(row.code, domain)
    }
    if (row.itemId && row.itemLabel) domain.items.push({ id: row.itemId, label: row.itemLabel })
  }
  return [...domains.values()]
}

export async function createMdpsDomain(code: string, label: string) {
  const userId = await requireSuperadmin()
  const normalizedCode = code.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '')
  const cleanLabel = label.trim()
  if (!normalizedCode || !cleanLabel) throw new Error('Domain code and label are required')
  await db.insert(mdpsDomains).values({ code: normalizedCode, label: cleanLabel })
  await logChange(userId, 'CREATE', normalizedCode, { label: cleanLabel })
  revalidatePath('/settings/mdps')
  revalidatePath('/students')
}

export async function updateMdpsDomain(code: string, label: string) {
  const userId = await requireSuperadmin()
  const cleanLabel = label.trim()
  if (!cleanLabel) throw new Error('Domain label is required')
  await db.update(mdpsDomains).set({ label: cleanLabel, updatedAt: new Date() }).where(eq(mdpsDomains.code, code))
  await logChange(userId, 'UPDATE', code, { label: cleanLabel })
  revalidatePath('/settings/mdps')
  revalidatePath('/students')
}

export async function deleteMdpsDomain(code: string) {
  const userId = await requireSuperadmin()
  await db.delete(mdpsDomains).where(eq(mdpsDomains.code, code))
  await logChange(userId, 'DELETE', code)
  revalidatePath('/settings/mdps')
  revalidatePath('/students')
}

export async function createMdpsItem(domainCode: string, label: string) {
  const userId = await requireSuperadmin()
  const cleanLabel = label.trim()
  if (!cleanLabel) throw new Error('Item label is required')
  const existing = await db
    .select({ sortOrder: mdpsDomainItems.sortOrder })
    .from(mdpsDomainItems)
    .where(eq(mdpsDomainItems.domainCode, domainCode))
    .orderBy(asc(mdpsDomainItems.sortOrder))
  const id = crypto.randomUUID()
  await db.insert(mdpsDomainItems).values({ id, domainCode, label: cleanLabel, sortOrder: existing.length })
  await logChange(userId, 'CREATE', id, { domainCode, label: cleanLabel })
  revalidatePath('/settings/mdps')
  revalidatePath('/students')
}

export async function updateMdpsItem(itemId: string, label: string) {
  const userId = await requireSuperadmin()
  const cleanLabel = label.trim()
  if (!cleanLabel) throw new Error('Item label is required')
  await db.update(mdpsDomainItems).set({ label: cleanLabel, updatedAt: new Date() }).where(eq(mdpsDomainItems.id, itemId))
  await logChange(userId, 'UPDATE', itemId, { label: cleanLabel })
  revalidatePath('/settings/mdps')
  revalidatePath('/students')
}

export async function deleteMdpsItem(itemId: string) {
  const userId = await requireSuperadmin()
  await db.delete(mdpsDomainItems).where(eq(mdpsDomainItems.id, itemId))
  await logChange(userId, 'DELETE', itemId)
  revalidatePath('/settings/mdps')
  revalidatePath('/students')
}
