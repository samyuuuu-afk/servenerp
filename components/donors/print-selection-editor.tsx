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
import { saveDonorPrintSections } from '@/app/actions/donors'
import { getAcademicTerms } from '@/app/actions/students'
import { getAcademicPeriod, type AcademicPeriod } from '@/lib/academic-year'
import FormSelectionPicker from '@/components/reports/form-selection-picker'
import { ArrowLeft, Printer, Save, GripVertical, ArrowUp, ArrowDown, X } from 'lucide-react'

interface DonorPrintInfo {
  id: string
  name: string
  studentId: string | null
  studentName: string | null
  printSections: string[]
}

const GROUPS = [
  { title: 'Personal Details', sections: PERSONAL_SECTIONS, pillClass: 'pill-P' },
  { title: 'Medical Details', sections: MEDICAL_SECTIONS, pillClass: 'pill-M' },
  { title: 'Activity Details', sections: ACTIVITY_SECTIONS, pillClass: 'pill-A' },
] as const

const REPORT_PRESETS: Record<string, string[]> = {
  'Full Student Summary': ['P1', 'P2', 'P5', 'P3', 'M1', 'M2', 'A1', 'A2', 'A3'],
  'Medical & Development Overview': ['M1', 'M2', 'M3', 'P2', 'P5', 'A2'],
  'IEP Progress Pack': ['A1', 'A2', 'A3', 'P2', 'P5'],
  'Donation Receipt Pack': ['P1', 'P3'],
}

const PILL_STYLES: Record<string, string> = {
  'pill-P': 'bg-[var(--gold-soft)] text-[#7A5A14]',
  'pill-M': 'bg-[var(--rose-soft)] text-[#8A3A35]',
  'pill-A': 'bg-[var(--blue-soft)] text-[#22546C]',
}

function sectionLabel(code: string) {
  const s = ALL_SECTIONS.find((s: any) => s.code === code)
  return s?.label || code
}

export default function PrintSelectionEditor({ donor }: { donor: DonorPrintInfo }) {
  const [selected, setSelected] = useState<string[]>(donor.printSections || [])
  const [isPending, startTransition] = useTransition()
  const [savedTick, setSavedTick] = useState(false)
  const [periodOptions, setPeriodOptions] = useState<AcademicPeriod[]>([])
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([])
  const [periodError, setPeriodError] = useState('')
  const router = useRouter()

  useEffect(() => {
    getAcademicTerms().then((periods) => {
      setPeriodOptions(periods)
      if (periods.length) {
        const current = getAcademicPeriod()
        const defaultPeriod =
          periods.find(
            (option) =>
              option.academicYear === current.academicYear &&
              option.term === current.term
          ) || periods[0]
        setSelectedPeriods([JSON.stringify(defaultPeriod)])
      }
    }).catch((error: unknown) => {
      setPeriodError(error instanceof Error ? error.message : 'Failed to load academic terms.')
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
      await saveDonorPrintSections(donor.id, selected)
      setSavedTick(true)
      setTimeout(() => setSavedTick(false), 2000)
    })
  }

  const handlePrint = () => {
    if (!selectedPeriods.length) return
    startTransition(async () => {
      await saveDonorPrintSections(donor.id, selected)
      const query = new URLSearchParams()
      selectedPeriods.forEach((value) => query.append('period', value))
      router.push(`/donors/${donor.id}/print/preview?${query.toString()}`)
    })
  }

  const togglePeriod = (value: string) => {
    setSelectedPeriods((current) =>
      current.includes(value) ? current.filter((period) => period !== value) : [...current, value]
    )
  }

  const applyPreset = (presetName: string) => {
    setSelected(REPORT_PRESETS[presetName] || [])
  }

  return (
    <div>
      <Link
        href="/donors"
        className="mb-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Donors
      </Link>

      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Custom Printable
      </div>
      <h1 className="mb-2 text-[28px]">Print Selection — {donor.name}</h1>
      <p className="mb-7 text-sm text-muted-foreground">
        Tick whole sections (P1, M2, A3…) to grant this donor access to.{' '}
        {!donor.studentId && (
          <span className="font-semibold text-[#8A3A35]">
            No student linked yet — set one from the Donors page first.
          </span>
        )}
        {donor.studentId && (
          <span className="font-semibold text-[var(--teal)]">Linked to {donor.studentName}.</span>
        )}
      </p>

      <fieldset className="mb-5 rounded-[12px] border border-border bg-card p-4">
        <legend className="px-1 text-sm font-semibold">IEP Academic Terms to Include</legend>
        {periodOptions.length ? (
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {periodOptions.map((option) => {
              const value = JSON.stringify(option)
              return (
                <label key={value} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedPeriods.includes(value)}
                    onChange={() => togglePeriod(value)}
                  />
                  {option.term} · {option.academicYear}
                </label>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No terms have been created. Create them in a student’s Activity Details before preparing a printout.
          </p>
        )}
        {periodError && <p role="alert" className="mt-2 text-sm text-[#8A3A35]">{periodError}</p>}
      </fieldset>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-[14px] border border-border bg-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[13px] font-bold tracking-wide text-muted-foreground uppercase">Choose Sections</h3>
            <select
              defaultValue=""
              onChange={(e) => {
                const preset = e.target.value
                if (preset) applyPreset(preset)
                e.target.value = ''
              }}
              className="rounded-[8px] border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Quick report presets</option>
              {Object.keys(REPORT_PRESETS).map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
            </select>
          </div>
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
                      <span className="mono rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">
                        {code}
                      </span>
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
                      <button
                        onClick={() => removeSection(code)}
                        className="p-1 text-muted-foreground hover:text-[#8A3A35]"
                      >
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
            {savedTick ? 'Saved' : `Save Selection to ${donor.name} (${selected.length} sections)`}
          </button>

          {donor.studentId ? (
            <button
              onClick={handlePrint}
              disabled={selected.length === 0 || selectedPeriods.length === 0 || isPending}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--teal)] bg-[var(--teal)] px-4 py-3 text-[13.5px] font-semibold text-white transition-transform hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Printer className="h-4 w-4" />
              {selected.length === 0
                ? 'Select sections to print'
                : selectedPeriods.length === 0
                  ? 'Select at least one term'
                  : 'Print Selection'}
            </button>
          ) : (
            <button
              disabled
              title="Set a linked student from the Donors page first"
              className="mt-3 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-[10px] border border-[var(--teal)] bg-[var(--teal)] px-4 py-3 text-[13.5px] font-semibold text-white opacity-60"
            >
              <Printer className="h-4 w-4" />
              Link a student to enable printing
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
