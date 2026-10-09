'use client'

import { useEffect, useRef, useState } from 'react'
import { Bell, Search, User, LogOut, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getRecentActivity } from '@/app/actions/activity'
import { signOut } from '@/app/actions/auth'

interface TopbarProps {
  user: {
    name?: string | null
    email?: string
    image?: string | null
  }
}

interface ActivityItem {
  id: string
  label: string
  timestamp: Date | string | null
}

function timeAgo(date: Date | string | null) {
  if (!date) return ''
  const d = new Date(date)
  const diffMs = Date.now() - d.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function Topbar({ user }: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activity, setActivity] = useState<ActivityItem[]>([])
  const [loadingActivity, setLoadingActivity] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const openNotifications = () => {
    setNotifOpen((prev) => !prev)
    setMenuOpen(false)
    if (!notifOpen && activity.length === 0) {
      setLoadingActivity(true)
      getRecentActivity(8)
        .then(setActivity)
        .finally(() => setLoadingActivity(false))
    }
  }

  return (
    <div className="border-b border-border bg-card px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-input bg-background px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search students, reports..."
            className="border-0 bg-transparent focus:outline-none focus-visible:ring-0"
          />
        </div>

        <div className="flex items-center gap-4">
          <div ref={notifRef} className="relative">
            <Button variant="ghost" size="icon" className="relative" onClick={openNotifications}>
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive"></span>
            </Button>

            {notifOpen && (
              <div className="absolute right-0 z-50 mt-2 w-[320px] rounded-[12px] border border-border bg-card p-2 shadow-lg">
                <div className="px-2.5 py-2 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Recent Activity
                </div>
                {loadingActivity ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading…
                  </div>
                ) : activity.length === 0 ? (
                  <div className="px-2.5 py-6 text-center text-sm text-muted-foreground">No recent activity.</div>
                ) : (
                  <div className="max-h-[320px] overflow-y-auto">
                    {activity.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between gap-3 rounded-[8px] px-2.5 py-2 text-[13px] hover:bg-[var(--cream)]"
                      >
                        <span className="text-foreground">{a.label}</span>
                        <span className="flex-shrink-0 text-xs text-muted-foreground">{timeAgo(a.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div ref={menuRef} className="relative">
            <button
              onClick={() => {
                setMenuOpen((prev) => !prev)
                setNotifOpen(false)
              }}
              className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 hover:border-[var(--teal)]"
            >
              <div className="flex flex-col items-end text-sm">
                <div className="font-medium text-foreground">{user.name || 'User'}</div>
                <div className="text-xs text-muted-foreground">{user.email || 'staff'}</div>
              </div>
              <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-full">
                <User className="text-primary-foreground h-4 w-4" />
              </div>
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-50 mt-2 w-[200px] rounded-[12px] border border-border bg-card p-1.5 shadow-lg">
                <form action={signOut}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[13.5px] font-medium text-foreground hover:bg-[var(--rose-soft)] hover:text-[#8A3A35]"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
