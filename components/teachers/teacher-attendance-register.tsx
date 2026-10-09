'use client'

import { useState, useTransition } from 'react'
import { toggleTeacherAttendance } from '@/app/actions/teachers'

interface RegisterTeacher {
  id: string
  name: string
  designation: string
  isPresent: boolean
}

export default function TeacherAttendanceRegister({
  initialTeachers,
  date,
}: {
  initialTeachers: RegisterTeacher[]
  date: string
}) {
  const [teachers, setTeachers] = useState(initialTeachers)
  const [, startTransition] = useTransition()

  const handleToggle = (id: string) => {
    setTeachers((prev) => prev.map((t) => (t.id === id ? { ...t, isPresent: !t.isPresent } : t)))
    startTransition(async () => {
      await toggleTeacherAttendance(id, date)
    })
  }

  if (teachers.length === 0) {
    return (
      <div className="rounded-[14px] border border-border bg-card px-[22px] py-10 text-center text-sm text-muted-foreground shadow-sm">
        No teachers added yet — add staff from the Teacher Roster page first.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card shadow-sm">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="border-b border-border px-[22px] py-3 text-left text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
              Teacher
            </th>
            <th className="border-b border-border px-[22px] py-3 text-left text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
              Designation
            </th>
            <th className="border-b border-border px-[22px] py-3 text-right text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id} className="last:[&>td]:border-b-0">
              <td className="border-b border-border px-[22px] py-3 text-[14px] font-semibold">{t.name}</td>
              <td className="border-b border-border px-[22px] py-3 text-[14px] text-muted-foreground">
                {t.designation}
              </td>
              <td className="border-b border-border px-[22px] py-3 text-right">
                <button
                  onClick={() => handleToggle(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[9px] border px-[15px] py-[9px] text-[13px] font-semibold transition-transform hover:-translate-y-px ${
                    t.isPresent
                      ? 'border-[var(--teal)] bg-[var(--teal)] text-white'
                      : 'border-[var(--rose-soft)] bg-[var(--rose-soft)] text-[#8A3A35]'
                  }`}
                >
                  {t.isPresent ? '✓ Present' : '✕ Absent'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
