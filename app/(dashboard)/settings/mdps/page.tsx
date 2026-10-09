import { redirect } from 'next/navigation'
import { getSession } from '@/lib/simple-auth'
import { getMdpsDomains } from '@/app/actions/mdps'
import MdpsEditor from '@/components/mdps/mdps-editor'

export default async function MdpsSettingsPage() {
  const session = await getSession()
  if (session?.user.role !== 'superadmin') redirect('/attendance')

  const domains = await getMdpsDomains()

  return (
    <div>
      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Settings
      </div>
      <h1 className="mb-1 text-[28px]">MDPS Domains</h1>
      <p className="mb-7 text-sm text-muted-foreground">Manage the domains and skill items used in student progress charts.</p>
      <MdpsEditor initialDomains={domains} />
    </div>
  )
}
