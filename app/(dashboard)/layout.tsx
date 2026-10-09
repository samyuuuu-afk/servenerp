import { getSession } from '@/lib/simple-auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/sidebar'
import Topbar from '@/components/layout/topbar'
import { getSidebarCounts } from '@/app/actions/sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session?.user) {
    redirect('/sign-in')
  }

  const counts = await getSidebarCounts()

  return (
    <div className="flex h-screen">
      <Sidebar counts={counts} role={session.user.role} />
      <div className="flex flex-1 flex-col">
        <Topbar user={session.user} />
        <main className="flex-1 overflow-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
