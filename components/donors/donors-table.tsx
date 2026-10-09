'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { updateDonorField, updateDonorStudent, createDonor, deleteDonor } from '@/app/actions/donors'
import { Plus, X, Printer } from 'lucide-react'

interface DonorRow {
  id: string
  name: string
  contactEmail: string
  contactPhone: string
  address: string
  pan: string
  transactionId: string
  studentId: string | null
  studentName: string
  amount: string | number
  date: string
  purpose: string
  mode: string
}

interface StudentOption {
  id: string
  name: string
}

export default function DonorsTable({
  initialDonors,
  studentOptions,
}: {
  initialDonors: DonorRow[]
  studentOptions: StudentOption[]
}) {
  const [donors, setDonors] = useState(initialDonors)
  const [, startTransition] = useTransition()

  const patchLocal = (id: string, field: keyof DonorRow, value: any) => {
    setDonors((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)))
  }

  const handleFieldChange = (id: string, field: keyof DonorRow, value: string) => {
    patchLocal(id, field, value)
  }

  const handleFieldBlur = (id: string, field: keyof DonorRow, value: string) => {
    startTransition(async () => {
      await updateDonorField(id, field, value)
    })
  }

  const handleStudentChange = (id: string, typedName: string) => {
    const match = studentOptions.find((s) => s.name.trim().toLowerCase() === typedName.trim().toLowerCase())
    patchLocal(id, 'studentName', match ? match.name : typedName)
    patchLocal(id, 'studentId', match ? match.id : null)
    if (match || typedName.trim() === '') {
      startTransition(async () => {
        await updateDonorStudent(id, match ? match.id : null)
      })
    }
  }

  const handleAdd = () => {
    startTransition(async () => {
      const id = await createDonor()
      setDonors((prev) => [
        ...prev,
        {
          id,
          name: '',
          contactEmail: '',
          contactPhone: '',
          address: '',
          pan: '',
          transactionId: '',
          studentId: null,
          studentName: '',
          amount: '',
          date: '',
          purpose: '',
          mode: '',
        },
      ])
    })
  }

  const handleRemove = (id: string) => {
    setDonors((prev) => prev.filter((d) => d.id !== id))
    startTransition(async () => {
      await deleteDonor(id)
    })
  }

  const cellInputClass =
    'w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-[13px] outline-none focus:border-[var(--teal)] focus:bg-background'

  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-[22px] py-4">
        <h3 className="text-[16px] font-semibold">Donations</h3>
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--teal)] bg-[var(--teal)] px-[15px] py-[9px] text-[13px] font-semibold text-white transition-transform hover:-translate-y-px"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Donor
        </button>
      </div>

      <datalist id="donorStudentOptions">
        {studentOptions.map((s) => (
          <option key={s.id} value={s.name} />
        ))}
      </datalist>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1600px] border-collapse text-[13px]">
          <thead>
            <tr>
              {['Name', 'Student', 'Address', 'Phone', 'Email', 'PAN', 'Transaction ID', 'Amount (₹)', 'Date', 'Purpose', 'Mode', 'Report', ''].map((h) => (
                <th
                  key={h}
                  className="border-b border-border bg-muted px-2.5 py-2.5 text-left text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {donors.length === 0 ? (
              <tr>
                <td colSpan={13} className="px-5 py-8 text-center text-[13.5px] text-muted-foreground">
                  No donors recorded yet.
                </td>
              </tr>
            ) : (
              donors.map((d) => (
                <tr key={d.id}>
                  <td className="border-b border-border p-1">
                    <input
                      className={cellInputClass}
                      placeholder="Donor name"
                      value={d.name}
                      onChange={(e) => handleFieldChange(d.id, 'name', e.target.value)}
                      onBlur={(e) => handleFieldBlur(d.id, 'name', e.target.value)}
                    />
                  </td>
                  <td className="border-b border-border p-1">
                    <input
                      className={cellInputClass}
                      list="donorStudentOptions"
                      placeholder="Search student…"
                      value={d.studentName}
                      onChange={(e) => patchLocal(d.id, 'studentName', e.target.value)}
                      onBlur={(e) => handleStudentChange(d.id, e.target.value)}
                    />
                  </td>
                  <td className="border-b border-border p-1">
                    <input className={cellInputClass} placeholder="Address" value={d.address} onChange={(e) => handleFieldChange(d.id, 'address', e.target.value)} onBlur={(e) => handleFieldBlur(d.id, 'address', e.target.value)} />
                  </td>
                  <td className="border-b border-border p-1">
                    <input className={cellInputClass} placeholder="Phone" value={d.contactPhone} onChange={(e) => handleFieldChange(d.id, 'contactPhone', e.target.value)} onBlur={(e) => handleFieldBlur(d.id, 'contactPhone', e.target.value)} />
                  </td>
                  <td className="border-b border-border p-1">
                    <input className={cellInputClass} placeholder="Email" value={d.contactEmail} onChange={(e) => handleFieldChange(d.id, 'contactEmail', e.target.value)} onBlur={(e) => handleFieldBlur(d.id, 'contactEmail', e.target.value)} />
                  </td>
                  <td className="border-b border-border p-1">
                    <input className={cellInputClass} placeholder="PAN" value={d.pan} onChange={(e) => handleFieldChange(d.id, 'pan', e.target.value)} onBlur={(e) => handleFieldBlur(d.id, 'pan', e.target.value)} />
                  </td>
                  <td className="border-b border-border p-1">
                    <input className={cellInputClass} placeholder="Transaction ID" value={d.transactionId} onChange={(e) => handleFieldChange(d.id, 'transactionId', e.target.value)} onBlur={(e) => handleFieldBlur(d.id, 'transactionId', e.target.value)} />
                  </td>
                  <td className="border-b border-border p-1">
                    <input
                      className={cellInputClass}
                      placeholder="0"
                      value={d.amount}
                      onChange={(e) => handleFieldChange(d.id, 'amount', e.target.value)}
                      onBlur={(e) => handleFieldBlur(d.id, 'amount', e.target.value)}
                    />
                  </td>
                  <td className="border-b border-border p-1">
                    <input
                      className={cellInputClass}
                      type="date"
                      value={d.date}
                      onChange={(e) => handleFieldChange(d.id, 'date', e.target.value)}
                      onBlur={(e) => handleFieldBlur(d.id, 'date', e.target.value)}
                    />
                  </td>
                  <td className="border-b border-border p-1">
                    <input
                      className={cellInputClass}
                      placeholder="Fund / purpose"
                      value={d.purpose}
                      onChange={(e) => handleFieldChange(d.id, 'purpose', e.target.value)}
                      onBlur={(e) => handleFieldBlur(d.id, 'purpose', e.target.value)}
                    />
                  </td>
                  <td className="border-b border-border p-1">
                    <input
                      className={cellInputClass}
                      placeholder="Cash / UPI / Cheque"
                      value={d.mode}
                      onChange={(e) => handleFieldChange(d.id, 'mode', e.target.value)}
                      onBlur={(e) => handleFieldBlur(d.id, 'mode', e.target.value)}
                    />
                  </td>
                  <td className="border-b border-border p-1 text-center">
                    <Link
                      href={`/donors/${d.id}/print`}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--teal)] bg-[var(--teal)] px-2.5 py-1.5 text-[12px] font-semibold text-white transition-transform hover:-translate-y-px"
                    >
                      <Printer className="h-3 w-3" />
                      Custom Print
                    </Link>
                  </td>
                  <td className="border-b border-border p-1 text-center">
                    <button
                      onClick={() => handleRemove(d.id)}
                      title="Remove donor"
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-[var(--rose-soft)] hover:text-[#8A3A35]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
