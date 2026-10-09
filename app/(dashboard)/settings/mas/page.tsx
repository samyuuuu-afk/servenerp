import { redirect } from 'next/navigation'
import { getMasQuestions } from '@/app/actions/mas'
import { getSession } from '@/lib/simple-auth'
import MasEditor from '@/components/mas/mas-editor'

export default async function MasSettingsPage() {
  const session = await getSession()
  if (session?.user.role !== 'superadmin') redirect('/attendance')

  const questions = await getMasQuestions()

  return (
    <div>
      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Settings
      </div>
      <h1 className="mb-1 text-[28px]">Motivational Assessment Scale</h1>
      <p className="mb-7 text-sm text-muted-foreground">
        Add or archive MAS questions. Archived questions remain available wherever students have saved an answer.
      </p>
      <MasEditor initialQuestions={questions} />
    </div>
  )
}
