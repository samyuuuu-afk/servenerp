import { getTeachers } from '@/app/actions/teachers'
import TeachersRoster from '@/components/teachers/teachers-roster'
import Link from 'next/link'
import { ClipboardList } from 'lucide-react'
import { getSession } from '@/lib/simple-auth'
import { redirect } from 'next/navigation'

export default async function TeachersPage() {
  const session = await getSession()
  if (session?.user.role !== 'superadmin') redirect('/attendance')

  const teachers = await getTeachers()

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
            Teachers
          </div>
          <h1 className="mb-1 text-[28px]">Teacher Roster</h1>
          <p className="text-sm text-muted-foreground">Superadmin only — staff records and attendance.</p>
        </div>
        <Link
          href="/teachers/attendance"
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--teal)] bg-[var(--teal)] px-[15px] py-[9px] text-[13px] font-semibold text-white transition-transform hover:-translate-y-px"
        >
          <ClipboardList className="h-3.5 w-3.5" />
          Mark Today's Attendance
        </Link>
      </div>

      <TeachersRoster initialTeachers={teachers} />
    </div>
  )
}
