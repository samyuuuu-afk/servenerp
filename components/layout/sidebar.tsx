'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { signOut } from '@/app/actions/auth'

interface SidebarCounts {
  totalStudents: number
  presentCount: number
  donorsCount: number
}

export default function Sidebar({ counts, role }: { counts: SidebarCounts; role?: 'superadmin' | 'admin' }) {
  const pathname = usePathname()

  const MENU_ITEMS = [
    { label: 'Attendance', href: '/attendance', icon: '📋', count: `${counts.presentCount}/${counts.totalStudents}` },
    { label: 'Students', href: '/students', icon: '👥', count: String(counts.totalStudents) },
    { label: 'Donors', href: '/donors', icon: '🎁', count: String(counts.donorsCount) },
    { label: 'Reports', href: '/reports', icon: '📄', count: null },
    ...(role === 'superadmin'
      ? [
          { label: 'Teachers', href: '/teachers', icon: '🧑‍🏫', count: null },
          { label: 'Activity Log', href: '/activity-log', icon: '🕘', count: null },
          { label: 'MDPS Domains', href: '/settings/mdps', icon: '⚙️', count: null },
          { label: 'MAS Questions', href: '/settings/mas', icon: '📝', count: null },
        ]
      : []),
  ]

  return (
    <aside className="flex h-screen w-[230px] flex-shrink-0 flex-col bg-sidebar px-[18px] py-[26px]">
      <Link href="/attendance" className="mb-8 flex items-center gap-2.5 px-1.5">
        <div
          className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] font-display text-[15px] font-bold text-[#241a0c]"
          style={{ background: 'linear-gradient(135deg, var(--gold), var(--rose))' }}
        >
          S
        </div>
        <div>
          <div className="font-display text-lg leading-tight font-semibold text-sidebar-foreground">
            Swastha ERP
          </div>
          <div className="mt-0.5 text-[10.5px] tracking-wider text-[#9FC3BE] uppercase">
            Special School Records
          </div>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-[11px] rounded-[10px] border px-3.5 py-3 text-[14.5px] font-medium transition-colors ${
                isActive
                  ? 'border-transparent bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                  : 'border-transparent text-[#CFE4E0] hover:bg-white/[0.06]'
              }`}
            >
              <span className="w-[18px] flex-shrink-0 text-center text-[15px]">{item.icon}</span>
              <span>{item.label}</span>
              {item.count !== null && (
                <span
                  className={`ml-auto rounded-full px-[7px] py-[2px] text-[11px] font-semibold ${
                    isActive ? 'bg-[#DCEDEA] text-[var(--teal-deep)]' : 'bg-white/[0.12] text-[#EFF6F4]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-3">
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-[#CFE4E0] hover:bg-white/[0.06] hover:text-sidebar-foreground"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </form>
        <div className="px-1.5 text-[11px] leading-relaxed text-[#7FA6A0]">
          P# personal · M# medical · A# activity
          <br />
          Codes used in the custom print builder.
        </div>
      </div>
    </aside>
  )
}
