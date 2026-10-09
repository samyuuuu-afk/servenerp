import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getTodaysTeacherRegister } from '@/app/actions/teachers'
import TeacherAttendanceRegister from '@/components/teachers/teacher-attendance-register'
import { getSession } from '@/lib/simple-auth'
import { redirect } from 'next/navigation'

export default async function TeacherAttendancePage() {
  const session = await getSession()
  if (session?.user.role !== 'superadmin') redirect('/attendance')

  const today = new Date().toISOString().slice(0, 10)
  const teachers = await getTodaysTeacherRegister(today)

  const todayLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const present = teachers.filter((t) => t.isPresent).length

  return (
    <div>
      <Link
        href="/teachers"
        className="mb-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Teacher Roster
      </Link>

      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Today · {todayLabel}
      </div>
      <h1 className="mb-1 text-[28px]">Teacher Attendance</h1>
      <p className="mb-7 text-sm text-muted-foreground">
        {present} of {teachers.length} present today.
      </p>

      <TeacherAttendanceRegister initialTeachers={teachers} date={today} />
    </div>
  )
}
