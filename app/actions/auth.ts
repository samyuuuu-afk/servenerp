'use server'

import {
  verifyCredentials,
  createSession,
  destroySession,
  checkLoginLockout,
  recordFailedAttempt,
  clearLoginAttempts,
} from '@/lib/simple-auth'
import { redirect } from 'next/navigation'

export async function signIn(formData: FormData) {
  const lockoutMinutes = await checkLoginLockout()
  if (lockoutMinutes) {
    return { error: `Too many failed attempts. Try again in ${lockoutMinutes} minute(s).` }
  }

  const username = String(formData.get('username') || '').trim()
  const password = String(formData.get('password') || '')

  const role = verifyCredentials(username, password)
  if (!role) {
    await recordFailedAttempt()
    return { error: 'Incorrect username or password.' }
  }

  await clearLoginAttempts()
  await createSession(role, username)
  redirect('/attendance')
}

export async function signOut() {
  await destroySession()
  redirect('/sign-in')
}
