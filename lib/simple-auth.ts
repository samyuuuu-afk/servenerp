import { cookies } from 'next/headers'
import crypto from 'crypto'

const SESSION_COOKIE = 'swastha_session'
const ATTEMPTS_COOKIE = 'swastha_login_attempts'

const SUPERADMIN_USERNAME = process.env.SUPERADMIN_USERNAME || 'principal'
const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || ''
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-in-env-local'

export type Role = 'superadmin' | 'admin'

// Fixed, valid UUIDs used anywhere the schema expects a real userId
// (e.g. auditLogs.userId) — one per role so activity logs can still tell
// superadmin actions apart from admin/teacher actions.
export const SUPERADMIN_USER_ID = 'a0000000-0000-4000-8000-000000000001'
export const ADMIN_USER_ID = 'a0000000-0000-4000-8000-000000000002'

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000 // 15 minutes

function sign(value: string) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex')
}

function readAttempts(raw: string | undefined): { count: number; lastAttempt: number } {
  if (!raw) return { count: 0, lastAttempt: 0 }
  const parts = raw.split('.')
  if (parts.length !== 3) return { count: 0, lastAttempt: 0 }
  const [count, lastAttempt, sig] = parts
  if (sign(`${count}.${lastAttempt}`) !== sig) return { count: 0, lastAttempt: 0 }
  return { count: parseInt(count, 10) || 0, lastAttempt: parseInt(lastAttempt, 10) || 0 }
}

function writeAttempts(count: number, lastAttempt: number) {
  return `${count}.${lastAttempt}.${sign(`${count}.${lastAttempt}`)}`
}

export async function checkLoginLockout(): Promise<number | null> {
  const store = await cookies()
  const { count, lastAttempt } = readAttempts(store.get(ATTEMPTS_COOKIE)?.value)
  if (count < MAX_ATTEMPTS) return null
  const elapsed = Date.now() - lastAttempt
  if (elapsed >= LOCKOUT_MS) return null
  return Math.ceil((LOCKOUT_MS - elapsed) / 60000)
}

export async function recordFailedAttempt() {
  const store = await cookies()
  const { count, lastAttempt } = readAttempts(store.get(ATTEMPTS_COOKIE)?.value)
  const elapsed = Date.now() - lastAttempt
  const nextCount = count >= MAX_ATTEMPTS && elapsed >= LOCKOUT_MS ? 1 : count + 1
  store.set(ATTEMPTS_COOKIE, writeAttempts(nextCount, Date.now()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  })
}

export async function clearLoginAttempts() {
  const store = await cookies()
  store.delete(ATTEMPTS_COOKIE)
}

/**
 * Checks the given credentials against both the Superadmin and Admin
 * accounts and returns which role matched, or null if neither did.
 */
export function verifyCredentials(username: string, password: string): Role | null {
  if (SUPERADMIN_PASSWORD && username === SUPERADMIN_USERNAME && password === SUPERADMIN_PASSWORD) {
    return 'superadmin'
  }
  if (ADMIN_PASSWORD && username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    return 'admin'
  }
  return null
}

export async function createSession(role: Role, username: string) {
  const payload = `${role}.${username}.${Date.now()}`
  const token = `${payload}.${sign(payload)}`
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
}

export async function getSession(): Promise<{
  user: { id: string; name: string; username: string; email: string; role: Role }
} | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null

  const parts = token.split('.')
  if (parts.length !== 4) return null
  const [role, username, ts, sig] = parts
  if (sign(`${role}.${username}.${ts}`) !== sig) return null
  if (role !== 'superadmin' && role !== 'admin') return null

  const id = role === 'superadmin' ? SUPERADMIN_USER_ID : ADMIN_USER_ID
  const name = role === 'superadmin' ? 'Principal' : 'Admin'

  return { user: { id, name, username, email: username, role: role as Role } }
}

export async function destroySession() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}
