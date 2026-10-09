'use client'

import { useState, useTransition } from 'react'
import { toggleStudentAttendance } from '@/app/actions/attendance'

interface RegisterStudent {
  id: string
  name: string
  sex: string
  diagnosis: string
  isPresent: boolean
}

export default function AttendanceRegister({
  initialStudents,
  date,
}: {
  initialStudents: RegisterStudent[]
  date: string
}) {
  const [students, setStudents] = useState(initialStudents)
  const [, startTransition] = useTransition()

  const handleToggle = (id: string) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, isPresent: !s.isPresent } : s)))
    startTransition(async () => {
      await toggleStudentAttendance(id, date)
    })
  }

  if (students.length === 0) {
    return (
      <div className="px-[22px] py-10 text-center text-sm text-muted-foreground">
        No active students found.
      </div>
    )
  }

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th className="border-b border-border px-[22px] py-3 text-left text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Student
          </th>
          <th className="border-b border-border px-[22px] py-3 text-left text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Sex
          </th>
          <th className="border-b border-border px-[22px] py-3 text-right text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {students.map((s) => (
          <tr key={s.id} className="last:[&>td]:border-b-0">
            <td className="border-b border-border px-[22px] py-3 text-[14px]">
              <div className="font-semibold">{s.name}</div>
              <div className="text-[12px] text-muted-foreground">{s.diagnosis}</div>
            </td>
            <td className="border-b border-border px-[22px] py-3 text-[14px]">{s.sex}</td>
            <td className="border-b border-border px-[22px] py-3 text-right">
              <button
                onClick={() => handleToggle(s.id)}
                className={`inline-flex items-center gap-1.5 rounded-[9px] border px-[15px] py-[9px] text-[13px] font-semibold transition-transform hover:-translate-y-px ${
                  s.isPresent
                    ? 'border-[var(--teal)] bg-[var(--teal)] text-white'
                    : 'border-[var(--rose-soft)] bg-[var(--rose-soft)] text-[#8A3A35]'
                }`}
              >
                {s.isPresent ? '✓ Present' : '✕ Absent'}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
