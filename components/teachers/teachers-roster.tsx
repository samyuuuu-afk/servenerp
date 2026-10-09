'use client'

import { useState, useTransition } from 'react'
import { createTeacher, deleteTeacher } from '@/app/actions/teachers'
import { Plus, X } from 'lucide-react'

interface Teacher {
  id: string
  firstName: string
  lastName: string
  contactPhone: string | null
  contactEmail: string | null
  designation: string | null
}

export default function TeachersRoster({ initialTeachers }: { initialTeachers: Teacher[] }) {
  const [teachers, setTeachers] = useState(initialTeachers)
  const [showForm, setShowForm] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState({ firstName: '', lastName: '', contactPhone: '', contactEmail: '', designation: '' })

  const handleAdd = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) return
    startTransition(async () => {
      const id = await createTeacher(form)
      setTeachers((prev) => [...prev, { id, ...form }])
      setForm({ firstName: '', lastName: '', contactPhone: '', contactEmail: '', designation: '' })
      setShowForm(false)
    })
  }

  const handleRemove = (id: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== id))
    startTransition(async () => {
      await deleteTeacher(id)
    })
  }

  return (
    <div className="rounded-[14px] border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-[22px] py-4">
        <h3 className="text-[16px] font-semibold">Staff ({teachers.length})</h3>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--teal)] bg-[var(--teal)] px-[15px] py-[9px] text-[13px] font-semibold text-white transition-transform hover:-translate-y-px"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Teacher
        </button>
      </div>

      {showForm && (
        <div className="grid grid-cols-1 gap-3 border-b border-border bg-[var(--cream)] px-[22px] py-4 sm:grid-cols-2 lg:grid-cols-5">
          <input
            placeholder="First name"
            value={form.firstName}
            onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            className="rounded-[8px] border border-border bg-white px-3 py-2 text-[13.5px] focus:border-[var(--teal)] focus:outline-none"
          />
          <input
            placeholder="Last name"
            value={form.lastName}
            onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            className="rounded-[8px] border border-border bg-white px-3 py-2 text-[13.5px] focus:border-[var(--teal)] focus:outline-none"
          />
          <input
            placeholder="Designation"
            value={form.designation}
            onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
            className="rounded-[8px] border border-border bg-white px-3 py-2 text-[13.5px] focus:border-[var(--teal)] focus:outline-none"
          />
          <input
            placeholder="Phone"
            value={form.contactPhone}
            onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
            className="rounded-[8px] border border-border bg-white px-3 py-2 text-[13.5px] focus:border-[var(--teal)] focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              placeholder="Email"
              value={form.contactEmail}
              onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
              className="min-w-0 flex-1 rounded-[8px] border border-border bg-white px-3 py-2 text-[13.5px] focus:border-[var(--teal)] focus:outline-none"
            />
            <button
              onClick={handleAdd}
              disabled={isPending}
              className="flex-shrink-0 rounded-[8px] bg-[var(--teal)] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {teachers.length === 0 ? (
        <div className="px-5 py-10 text-center text-[13.5px] text-muted-foreground">No teachers added yet.</div>
      ) : (
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              {['Name', 'Designation', 'Phone', 'Email', ''].map((h) => (
                <th
                  key={h}
                  className="border-b border-border bg-muted px-[22px] py-2.5 text-left text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t.id}>
                <td className="border-b border-border px-[22px] py-3 font-semibold">
                  {t.firstName} {t.lastName}
                </td>
                <td className="border-b border-border px-[22px] py-3 text-muted-foreground">{t.designation || '—'}</td>
                <td className="border-b border-border px-[22px] py-3 text-muted-foreground">{t.contactPhone || '—'}</td>
                <td className="border-b border-border px-[22px] py-3 text-muted-foreground">{t.contactEmail || '—'}</td>
                <td className="border-b border-border px-[22px] py-3 text-center">
                  <button
                    onClick={() => handleRemove(t.id)}
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-[var(--rose-soft)] hover:text-[#8A3A35]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
