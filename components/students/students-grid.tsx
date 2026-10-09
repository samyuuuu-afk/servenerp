'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Plus } from 'lucide-react'
import CreateStudentDialog from '@/components/students/create-student-dialog'

interface StudentListItem {
  id: string
  name: string
  registrationNumber: string | null
  diagnosis: string
  pct: number
}

const AVATAR_COLORS = ['#1F6F6B', '#C9922E', '#C5615B', '#3E7C9C', '#164F4C']

function colorFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function StudentsGrid({ students }: { students: StudentListItem[] }) {
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const router = useRouter()

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return students.filter((s) =>
      `${s.registrationNumber || ''} ${s.name}`.toLowerCase().includes(q)
    )
  }, [students, search])

  return (
    <>
      <div className="mb-[22px] flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-border bg-card px-5 py-4 shadow-sm">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search students…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-[9px] border border-border bg-background py-2.5 pr-3 pl-9 text-[13.5px] outline-none focus:border-[var(--teal)]"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12.5px] text-muted-foreground">
            {filtered.length} of {students.length} shown
          </span>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--teal)] bg-[var(--teal)] px-[15px] py-[9px] text-[13px] font-semibold text-white transition-transform hover:-translate-y-px"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Student
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[14px] border border-border bg-card px-5 py-10 text-center text-[13.5px] text-muted-foreground shadow-sm">
          {students.length === 0 ? 'No students enrolled yet.' : `No students match "${search}".`}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3.5">
          {filtered.map((s) => (
            <button
              key={s.id}
              onClick={() => router.push(`/students/${s.id}`)}
              className="rounded-[14px] border border-border bg-card p-[18px] text-left shadow-sm transition-transform hover:-translate-y-0.5 hover:border-[var(--teal)]"
            >
              <div
                className="font-display mb-3 flex h-[42px] w-[42px] items-center justify-center rounded-[11px] text-[16px] font-bold text-white"
                style={{ background: colorFor(s.id) }}
              >
                {initials(s.name)}
              </div>
              <div className="mb-1 text-[12px] font-medium text-[var(--teal)]">
                Registration No. {s.registrationNumber || 'Not assigned'}
              </div>
              <h4 className="mb-0.5 text-[15px] font-semibold">{s.name}</h4>
              <div className="text-[12.5px] text-muted-foreground">{s.diagnosis}</div>
              <div className="mt-3 flex gap-1">
                <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[var(--line)]">
                  <div className="h-full rounded-full bg-[var(--teal)]" style={{ width: `${s.pct}%` }} />
                </div>
              </div>
              <div className="mt-1.5 text-[12.5px] text-muted-foreground">{s.pct}% of record complete</div>
            </button>
          ))}
        </div>
      )}

      <CreateStudentDialog open={showCreate} onOpenChange={setShowCreate} />
    </>
  )
}
