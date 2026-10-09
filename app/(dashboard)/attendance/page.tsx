import { getTodaysRegister } from '@/app/actions/attendance'
import AttendanceRegister from '@/components/attendance/attendance-register'

export default async function AttendancePage() {
  const today = new Date().toISOString().slice(0, 10)
  const students = await getTodaysRegister(today)

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const total = students.length
  const present = students.filter((s) => s.isPresent).length
  const absent = total - present
  const pct = total > 0 ? Math.round((present / total) * 100) : 0

  return (
    <div>
      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Today · {todayLabel}
      </div>
      <h1 className="mb-1 text-[28px]">Attendance</h1>
      <p className="mb-7 text-sm text-muted-foreground">
        Daily headcount for the school. Tap a student to mark present or absent.
      </p>

      <div className="mb-8 flex flex-wrap gap-[18px]">
        <div className="relative min-w-[210px] flex-1 overflow-hidden rounded-[14px] border border-border bg-card px-6 py-[22px] shadow-sm">
          <div className="absolute top-0 left-0 h-full w-[5px] bg-[var(--blue)]" />
          <div className="text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Total No. of Students
          </div>
          <div className="font-display mt-1.5 text-[42px] leading-none font-bold">{total}</div>
          <div className="mt-2 text-[12.5px] text-muted-foreground">Enrolled across all programs</div>
        </div>
        <div className="relative min-w-[210px] flex-1 overflow-hidden rounded-[14px] border border-border bg-card px-6 py-[22px] shadow-sm">
          <div className="absolute top-0 left-0 h-full w-[5px] bg-[var(--teal)]" />
          <div className="text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Present Today
          </div>
          <div className="font-display mt-1.5 text-[42px] leading-none font-bold">{present}</div>
          <div className="mt-2 text-[12.5px] text-muted-foreground">
            {absent} absent · {pct}% attendance
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-border bg-card shadow-sm">
        <div className="border-b border-border px-[22px] py-4">
          <h3 className="text-[16px] font-semibold">Today's Register</h3>
        </div>
        <AttendanceRegister initialStudents={students} date={today} />
      </div>
    </div>
  )
}
