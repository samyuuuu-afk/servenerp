'use client'

import { useEffect, useState, useTransition } from 'react'
import { getCustomReport, getPredefinedReport, type TabularReport } from '@/app/actions/reports'
import { getAcademicTerms } from '@/app/actions/students'
import type { FieldDef } from '@/lib/student-fields'
import type { AcademicPeriod } from '@/lib/academic-year'
import { ArrowLeft, ArrowRight, Printer } from 'lucide-react'
import { ReportFieldPicker } from '@/components/reports/field-picker'

interface StudentOption { id: string; name: string; diagnosis: string; pct: number }
interface CustomStudent { id: string; name: string; formData: Record<string, any> }

const PREDEFINED = [
  { type: 'attendance', title: 'Attendance Summary', description: 'Student attendance for the current academic term.' },
  { type: 'roster', title: 'Full Student Roster', description: 'Registration numbers, names, and enrolment status.' },
  { type: 'mdps', title: 'MDPS Progress Summary', description: 'Assessed and completed developmental skills by student.' },
  { type: 'donations', title: 'Donor Contributions', description: 'Recorded contributions, linked students, dates, and purposes.' },
] as const

function formatValue(value: any) {
  if (value === undefined || value === null || value === '') return '—'
  if (Array.isArray(value)) return value.map((item) => typeof item === 'object' ? JSON.stringify(item) : String(item)).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export default function ReportsWorkspace({ students, fields }: { students: StudentOption[]; fields: FieldDef[] }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedFields, setSelectedFields] = useState<string[]>([])
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [period, setPeriod] = useState<AcademicPeriod | null>(null)
  const [periods, setPeriods] = useState<AcademicPeriod[]>([])
  const [periodError, setPeriodError] = useState('')
  const [tableReport, setTableReport] = useState<TabularReport | null>(null)
  const [customReport, setCustomReport] = useState<CustomStudent[] | null>(null)
  const [isPending, startTransition] = useTransition()
  useEffect(() => {
    getAcademicTerms()
      .then((availablePeriods) => {
        setPeriods(availablePeriods)
        setPeriod(availablePeriods[0] || null)
      })
      .catch((error: unknown) => {
        setPeriodError(error instanceof Error ? error.message : 'Failed to load academic terms.')
      })
  }, [])

  const toggleField = (code: string) => setSelectedFields((current) => current.includes(code) ? current.filter((item) => item !== code) : [...current, code])
  const toggleStudent = (id: string) => setSelectedStudents((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  const openPredefined = (type: typeof PREDEFINED[number]['type']) => {
    startTransition(async () => {
      setCustomReport(null)
      setTableReport(await getPredefinedReport(type))
    })
  }

  const generateCustom = () => {
    if (!period) return
    startTransition(async () => {
      const data = await getCustomReport(selectedStudents, selectedFields, period.academicYear, period.term)
      setCustomReport(data)
      setTableReport(null)
    })
  }

  return (
    <div>
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PREDEFINED.map((report) => (
          <button
            key={report.type}
            type="button"
            onClick={() => openPredefined(report.type)}
            disabled={isPending}
            className="border-b-2 border-[var(--teal)] bg-card p-4 text-left transition-colors hover:bg-[var(--cream)] disabled:opacity-60"
          >
            <span className="mb-1 block text-sm font-bold">{report.title}</span>
            <span className="text-xs leading-relaxed text-muted-foreground">{report.description}</span>
          </button>
        ))}
      </div>

      <section className="border-t border-border pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Custom Report</h2>
            <p className="text-sm text-muted-foreground">Choose fields, then choose the students to include.</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className={step === 1 ? 'font-bold text-[var(--teal)]' : 'text-muted-foreground'}>1. Fields</span>
            <span className="text-muted-foreground">/</span>
            <span className={step === 2 ? 'font-bold text-[var(--teal)]' : 'text-muted-foreground'}>2. Students</span>
          </div>
        </div>

        {step === 1 ? (
          <div>
            <ReportFieldPicker fields={fields} selected={selectedFields} onToggle={toggleField} onSetAll={setSelectedFields} />
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setStep(2)} disabled={!selectedFields.length} className="inline-flex items-center gap-2 rounded-[8px] bg-[var(--teal)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                Choose Students <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--teal)]">
                <ArrowLeft className="h-4 w-4" /> Back to Fields
              </button>
              {periodError ? (
                <p role="alert" className="text-sm text-[#8A3A35]">{periodError}</p>
              ) : periods.length ? (
                <label className="flex items-center gap-2 text-sm font-semibold">
                  IEP term
                  <select
                    value={period ? `${period.academicYear}|${period.term}` : ''}
                    onChange={(event) => {
                      const [academicYear, term] = event.target.value.split('|')
                      setPeriod({ academicYear, term })
                    }}
                    className="rounded-[8px] border border-input bg-background px-3 py-2 font-normal"
                  >
                    {periods.map((item) => (
                      <option key={`${item.academicYear}|${item.term}`} value={`${item.academicYear}|${item.term}`}>
                        {item.term} · {item.academicYear}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="text-sm text-muted-foreground">Create an academic term in Activity Details first.</p>
              )}
            </div>
            <label className="mb-3 flex cursor-pointer items-center gap-2 border-b border-border pb-3 text-sm font-semibold">
              <input type="checkbox" checked={selectedStudents.length === students.length && students.length > 0} onChange={() => setSelectedStudents(selectedStudents.length === students.length ? [] : students.map((student) => student.id))} className="h-4 w-4 accent-[var(--teal)]" />
              Select all students ({selectedStudents.length}/{students.length})
            </label>
            <div className="grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((student) => (
                <label key={student.id} className="flex cursor-pointer items-center gap-2 border-b border-border py-2 text-sm">
                  <input type="checkbox" checked={selectedStudents.includes(student.id)} onChange={() => toggleStudent(student.id)} className="h-4 w-4 accent-[var(--teal)]" />
                  <span className="flex-1">{student.name}</span>
                  <span className="text-xs text-muted-foreground">{student.diagnosis}</span>
                </label>
              ))}
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={generateCustom} disabled={isPending || !selectedStudents.length || !period} className="rounded-[8px] bg-[var(--teal)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {isPending ? 'Preparing report…' : `Generate Report (${selectedStudents.length})`}
              </button>
            </div>
          </div>
        )}
      </section>

      {(tableReport || customReport) && (
        <section className="mt-8 border-t border-border pt-6">
          <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
            <h2 className="text-lg font-semibold">
              {tableReport?.title || `Custom Report · ${period?.term || ''} · ${period?.academicYear || ''}`}
            </h2>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-[8px] bg-[var(--teal)] px-3 py-2 text-sm font-semibold text-white">
              <Printer className="h-4 w-4" /> Print / Save PDF
            </button>
          </div>
          {tableReport ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead><tr>{tableReport.columns.map((column) => <th key={column} className="border-b border-border bg-muted px-3 py-2 text-left text-xs font-bold uppercase text-muted-foreground">{column}</th>)}</tr></thead>
                <tbody>{tableReport.rows.map((row, index) => <tr key={index}>{row.map((value, cellIndex) => <td key={cellIndex} className="border-b border-border px-3 py-2">{value}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-8">
              {customReport?.map((student) => (
                <article key={student.id} className="break-inside-avoid border-b border-border pb-5">
                  <h3 className="mb-3 text-base font-bold">{student.name}</h3>
                  <table className="w-full border-collapse text-sm">
                    <tbody>{fields.filter((field) => selectedFields.includes(field.code)).map((field) => (
                      <tr key={field.code}>
                        <th className="w-1/3 border-b border-border px-2 py-2 text-left font-medium">{field.label}</th>
                        <td className="border-b border-border px-2 py-2">{formatValue(student.formData[field.code])}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
