'use server'

import { db } from '@/lib/db'
import { auditLogs } from '@/lib/db/schema'
import { ADMIN_USER_ID, getSession, SUPERADMIN_USER_ID } from '@/lib/simple-auth'
import { and, count, desc, eq } from 'drizzle-orm'

function describeAction(action: string, entityType: string | null) {
  const base = (entityType || 'record').split('.')[0]
  const entity = base.replace(/([A-Z])/g, ' $1').trim()
  const verb = { CREATE: 'Created', UPDATE: 'Updated', DELETE: 'Deleted' }[action] || action
  return `${verb} ${entity}`
}

function describeRole(userId: string) {
  if (userId === SUPERADMIN_USER_ID) return 'Superadmin'
  if (userId === ADMIN_USER_ID) return 'Admin'
  return 'Unknown'
}

export async function getRecentActivity(limit: number = 8) {
  const session = await getSession()
  if (!session?.user) return []

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      timestamp: auditLogs.timestamp,
      userId: auditLogs.userId,
    })
    .from(auditLogs)
    .orderBy(desc(auditLogs.timestamp))
    .limit(limit)

  return rows.map((r) => ({
    id: r.id,
    label: describeAction(r.action, r.entityType),
    timestamp: r.timestamp,
    role: describeRole(r.userId),
  }))
}

export async function getActivityLogRows({
  page = 1,
  limit = 20,
  role = 'all',
  entityType = 'all',
}: {
  page?: number
  limit?: number
  role?: 'all' | 'superadmin' | 'admin'
  entityType?: string
} = {}) {
  const session = await getSession()
  if (!session?.user || session.user.role !== 'superadmin') return { rows: [], total: 0 }

  const offset = (page - 1) * limit
  const roleFilter = role === 'all' ? null : role === 'superadmin' ? SUPERADMIN_USER_ID : ADMIN_USER_ID

  const conditions = []
  if (roleFilter) conditions.push(eq(auditLogs.userId, roleFilter))
  if (entityType !== 'all') conditions.push(eq(auditLogs.entityType, entityType))
  const whereClause = conditions.length ? and(...conditions) : undefined

  const totalResult = await db
    .select({ count: count() })
    .from(auditLogs)
    .where(whereClause)

  const total = Number(totalResult[0]?.count || 0)

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      timestamp: auditLogs.timestamp,
      userId: auditLogs.userId,
    })
    .from(auditLogs)
    .where(whereClause)
    .orderBy(desc(auditLogs.timestamp))
    .limit(limit)
    .offset(offset)

  return {
    total,
    rows: rows.map((row) => ({
      id: row.id,
      action: row.action,
      entityType: row.entityType || 'unknown',
      role: describeRole(row.userId),
      timestamp: row.timestamp,
      label: describeAction(row.action, row.entityType),
    })),
  }
}
