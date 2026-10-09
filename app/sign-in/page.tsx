import { getSession } from '@/lib/simple-auth'
import { redirect } from 'next/navigation'
import SignInForm from '@/components/sign-in-form'

export default async function SignInPage() {
  const session = await getSession()
  if (session?.user) redirect('/attendance')
  return <SignInForm />
}
