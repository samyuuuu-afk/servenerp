'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  PERSONAL_SECTIONS,
  MEDICAL_SECTIONS,
  ACTIVITY_SECTIONS,
  ALL_SECTIONS,
} from '@/lib/student-fields'
import { getAcademicTerms, saveStudentPrintSections } from '@/app/actions/students'
import { getAcademicPeriod, type AcademicPeriod } from '@/lib/academic-year'
import FormSelectionPicker from '@/components/reports/form-selection-picker'
import { ArrowLeft, Printer, Save, ArrowUp, ArrowDown, X, GripVertical } from 'lucide-react'

interface StudentPrintInfo {
  id: string
  name: string
  printSections: string[]
}

const GROUPS = [
  { title: 'Personal Details', sections: PERSONAL_SECTIONS, pillClass: 'pill-P' },
  { title: 'Medical Details', sections: MEDICAL_SECTIONS, pillClass: 'pill-M' },
  { title: 'Activity Details', sections: ACTIVITY_SECTIONS, pillClass: 'pill-A' },
] as const

const PILL_STYLES: Record<string, string> = {
  'pill-P': 'bg-[var(--gold-soft)] text-[#7A5A14]',
  'pill-M': 'bg-[var(--rose-soft)] text-[#8A3A35]',
  'pill-A': 'bg-[var(--blue-soft)] text-[#22546C]',
}

function sectionLabel(code: string) {
  const s = ALL_SECTIONS.find((s: any) => s.code === code)
  return s?.label || code
}

export default function StudentPrintSelectionEditor({ student }: { student: StudentPrintInfo }) {
  const [selected, setSelected] = useState<string[]>(student.printSections || [])
  const [isPending, startTransition] = useTransition()
  const [savedTick, setSavedTick] = useState(false)
  const [periodOptions, setPeriodOptions] = useState<AcademicPeriod[]>([])
  const [period, setPeriod] = useState<AcademicPeriod | null>(null)
  const [termLoadError, setTermLoadError] = useState('')
  const router = useRouter()

  useEffect(() => {
    getAcademicTerms()
      .then((periods) => {
        setPeriodOptions(periods)
        const current = getAcademicPeriod()
        setPeriod(
          periods.find(
            (option) =>
              option.academicYear === current.academicYear &&
              option.term === current.term
          ) || periods[0] || null
        )
      })
      .catch((error: unknown) => {
        setTermLoadError(error instanceof Error ? error.message : 'Failed to load academic terms.')
      })
  }, [])

  const toggleSection = (code: string) => {
    setSelected((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]))
  }

  const removeSection = (code: string) => {
    setSelected((prev) => prev.filter((c) => c !== code))
  }

  const moveSection = (index: number, direction: -1 | 1) => {
    setSelected((prev) => {
      const next = [...prev]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const handleSave = () => {
    startTransition(async () => {
      await saveStudentPrintSections(student.id, selected)
      setSavedTick(true)
      setTimeout(() => setSavedTick(false), 2000)
    })
  }

  const handlePrint = () => {
    if (!period) return
    startTransition(async () => {
      await saveStudentPrintSections(student.id, selected)
      router.push(
        `/students/${student.id}/print/preview?academicYear=${encodeURIComponent(period.academicYear)}&term=${period.term}`
      )
    })
  }

  return (
    <div>
      <Link
        href={`/students/${student.id}`}
        className="mb-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {student.name}
      </Link>

      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Custom Printable
      </div>
      <h1 className="mb-2 text-[28px]">Print Selection — {student.name}</h1>
      <p className="mb-7 text-sm text-muted-foreground">Tick whole sections (P1, M2, A3…) to include in the printout.</p>

      {termLoadError ? (
        <p role="alert" className="mb-5 text-sm text-[#8A3A35]">{termLoadError}</p>
      ) : periodOptions.length ? (
        <label className="mb-5 flex w-fit items-center gap-3 text-sm font-semibold">
          <span>IEP Academic Term</span>
          <select
            value={period ? `${period.academicYear}|${period.term}` : ''}
            onChange={(event) => {
              const [academicYear, term] = event.target.value.split('|')
              setPeriod({ academicYear, term })
            }}
            className="rounded-[8px] border border-input bg-background px-3 py-2 text-sm font-normal"
          >
            {periodOptions.map((option) => (
              <option key={`${option.academicYear}|${option.term}`} value={`${option.academicYear}|${option.term}`}>
                {option.term} · {option.academicYear}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="mb-5 text-sm text-muted-foreground">
          No academic terms have been created yet. Create a term in Activity Details first.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-[14px] border border-border bg-card p-6">
          <h3 className="mb-4 text-[13px] font-bold tracking-wide text-muted-foreground uppercase">
            Choose Sections
          </h3>
          <FormSelectionPicker
            groups={GROUPS.map((group) => ({
              title: group.title,
              pillClass: PILL_STYLES[group.pillClass],
              options: group.sections.map((section) => ({ code: section.code, label: section.label })),
            }))}
            selected={selected}
            onToggle={toggleSection}
          />
        </div>

        <div>
          <div className="rounded-[14px] border border-border bg-card p-5">
            <h3 className="mb-3 text-[13px] font-bold tracking-wide text-muted-foreground uppercase">
              Selected — Drag to Reorder ({selected.length})
            </h3>
            <div className="min-h-[140px] rounded-[10px] border border-dashed border-border bg-[var(--cream)] p-3">
              {selected.length === 0 ? (
                <p className="py-8 text-center text-[13.5px] text-muted-foreground">
                  No sections selected yet. Check sections on the left, then reorder here.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {selected.map((code, i) => (
                    <div
                      key={code}
                      className="flex items-center gap-2 rounded-[8px] border border-border bg-card px-2.5 py-2"
                    >
                      <GripVertical className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                      <span className="mono rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">{code}</span>
                      <span className="flex-1 truncate text-[13px]">{sectionLabel(code)}</span>
                      <button
                        onClick={() => moveSection(i, -1)}
                        disabled={i === 0}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => moveSection(i, 1)}
                        disabled={i === selected.length - 1}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => removeSection(code)} className="p-1 text-muted-foreground hover:text-[#8A3A35]">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={isPending}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-4 py-3 text-[13.5px] font-semibold text-foreground hover:border-[var(--teal)]"
          >
            <Save className="h-4 w-4" />
            {savedTick ? 'Saved' : `Save Selection (${selected.length} sections)`}
          </button>

          <button
            onClick={handlePrint}
            disabled={selected.length === 0 || !period || isPending}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--teal)] bg-[var(--teal)] px-4 py-3 text-[13.5px] font-semibold text-white transition-transform hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            {selected.length === 0
              ? 'Select sections to print'
              : !period
                ? 'Create a term before printing'
                : 'Print Selection'}
          </button>
        </div>
      </div>
    </div>
  )
}
