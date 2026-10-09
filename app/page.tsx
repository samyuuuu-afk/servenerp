import { getSession } from '@/lib/simple-auth'
import { redirect } from 'next/navigation'

export default async function Page() {
  const session = await getSession()
  if (session?.user) redirect('/attendance')
  redirect('/sign-in')
}
