'use client'

import { useEffect, useState } from 'react'
import {
  copyIepFormData,
  createAcademicTerm,
  getAcademicTerms,
  getActivityFormData,
  getIepFormData,
  saveActivityFormData,
  saveIepFormData,
} from '@/app/actions/students'
import { getMasQuestions } from '@/app/actions/mas'
import { ACTIVITY_SECTIONS, ACTIVITY_FIELDS, getMasFields, type MasQuestionDef } from '@/lib/student-fields'
import { getAcademicPeriod, type AcademicPeriod } from '@/lib/academic-year'
import DetailForm from '@/components/students/detail-form'
import { Loader2 } from 'lucide-react'

export default function StudentActivityDetailsTab({ studentId }: { studentId: string }) {
  const [loading, setLoading] = useState(true)
  const [initialData, setInitialData] = useState<Record<string, any>>({})
  const [masQuestions, setMasQuestions] = useState<MasQuestionDef[]>([])
  const [periods, setPeriods] = useState<AcademicPeriod[]>([])
  const [period, setPeriod] = useState<AcademicPeriod | null>(null)
  const [showCreateTerm, setShowCreateTerm] = useState(false)
  const [newAcademicYear, setNewAcademicYear] = useState(getAcademicPeriod().academicYear)
  const [newTermName, setNewTermName] = useState('')
  const [sourceTermKey, setSourceTermKey] = useState('')
  const [selectedCopyFields, setSelectedCopyFields] = useState<string[]>([])
  const [formRevision, setFormRevision] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      getAcademicTerms(),
      getActivityFormData(studentId),
      getMasQuestions(),
      period ? getIepFormData(studentId, period.academicYear, period.term) : Promise.resolve({}),
    ]).then(([availablePeriods, activityData, questions, iepData]) => {
      if (active) {
        setPeriods(availablePeriods)
        if (!period && availablePeriods.length) {
          const currentPeriod = getAcademicPeriod()
          setPeriod(
            availablePeriods.find(
              (available) =>
                available.academicYear === currentPeriod.academicYear &&
                available.term === currentPeriod.term
            ) || availablePeriods[0]
          )
          const sourcePeriod = availablePeriods.find(
            (available) =>
              available.academicYear !== availablePeriods[0].academicYear ||
              available.term !== availablePeriods[0].term
          )
          if (sourcePeriod) setSourceTermKey(JSON.stringify(sourcePeriod))
        }
        setInitialData({ ...activityData, ...iepData })
        setMasQuestions(questions)
        setLoading(false)
      }
    }).catch((loadError: unknown) => {
      if (active) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load activity details.')
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [studentId, period])

  const handleCreateTerm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    try {
      const created = await createAcademicTerm(newAcademicYear, newTermName)
      setPeriods((current) => [created, ...current])
      setPeriod(created)
      setNewTermName('')
      setShowCreateTerm(false)
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Failed to create the term.')
    }
  }

  const handleCopyTerm = async () => {
    if (!period) return
    if (!selectedCopyFields.length) {
      setError('Select at least one IEP field to copy.')
      return
    }
    const source = periods.find(
      (available) => JSON.stringify(available) === sourceTermKey
    )
    if (!source) {
      setError('Choose a different term with saved IEP values to copy from.')
      return
    }
    if (
      !window.confirm(
        `Copy ${selectedCopyFields.length} selected IEP value(s) from ${source.term} · ${source.academicYear} to ${period.term} · ${period.academicYear}? Matching values in the selected term will be replaced.`
      )
    ) {
      return
    }

    setError('')
    try {
      await copyIepFormData(studentId, source, period, selectedCopyFields)
      const copiedData = await getIepFormData(studentId, period.academicYear, period.term)
      setInitialData((current) => ({
        ...Object.fromEntries(Object.entries(current).filter(([code]) => !code.startsWith('A1.'))),
        ...copiedData,
      }))
      setFormRevision((revision) => revision + 1)
    } catch (copyError) {
      setError(copyError instanceof Error ? copyError.message : 'Failed to copy term values.')
    }
  }

  const activityFields = [
    ...ACTIVITY_FIELDS.filter((field) => field.section !== 'A3'),
    ...getMasFields(masQuestions, initialData),
  ]
  const iepFields = activityFields.filter((field) => field.code.startsWith('A1.'))

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading activity details…
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {period ? (
          <label className="flex items-center gap-3 text-sm font-semibold">
            <span>IEP Academic Term</span>
            <select
              value={`${period.academicYear}|${period.term}`}
              onChange={(event) => {
                const [academicYear, term] = event.target.value.split('|')
                setPeriod({ academicYear, term })
              }}
              className="rounded-[8px] border border-input bg-background px-3 py-2 text-sm font-normal"
            >
              {periods.map((option) => (
                <option key={`${option.academicYear}|${option.term}`} value={`${option.academicYear}|${option.term}`}>
                  {option.term} · {option.academicYear}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-sm text-muted-foreground">Create an academic term to begin entering activity details.</p>
        )}
        <button
          type="button"
          onClick={() => {
            setError('')
            setShowCreateTerm((visible) => !visible)
          }}
          className="rounded-[8px] border border-[var(--teal)] px-3 py-2 text-sm font-semibold text-[var(--teal)]"
        >
          {showCreateTerm ? 'Cancel' : 'Create New Term'}
        </button>
      </div>

      {showCreateTerm && (
        <form
          onSubmit={handleCreateTerm}
          className="mb-4 flex flex-wrap items-end gap-3 rounded-[12px] border border-border bg-card p-4"
        >
          <label className="grid gap-1 text-sm font-medium">
            Academic Year
            <input
              value={newAcademicYear}
              onChange={(event) => setNewAcademicYear(event.target.value)}
              pattern="[0-9]{4}-[0-9]{4}"
              placeholder="2026-2027"
              required
              className="rounded-[8px] border border-input bg-background px-3 py-2 font-normal"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Term Name
            <input
              value={newTermName}
              onChange={(event) => setNewTermName(event.target.value)}
              maxLength={80}
              placeholder="Term 1"
              required
              className="rounded-[8px] border border-input bg-background px-3 py-2 font-normal"
            />
          </label>
          <button
            type="submit"
            className="rounded-[8px] bg-[var(--teal)] px-4 py-2 text-sm font-semibold text-white"
          >
            Save Term
          </button>
        </form>
      )}

      {error && <p role="alert" className="mb-4 text-sm text-[#8A3A35]">{error}</p>}

      {period ? (
        <>
          {periods.length > 1 && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[12px] border border-border bg-card p-4">
              <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
                Repeat IEP values from
                <select
                  value={sourceTermKey}
                  onChange={(event) => setSourceTermKey(event.target.value)}
                  className="rounded-[8px] border border-input bg-background px-3 py-2 font-normal"
                >
                  <option value="">Choose a source term</option>
                  {periods
                    .filter(
                      (option) =>
                        option.academicYear !== period.academicYear ||
                        option.term !== period.term
                    )
                    .map((option) => (
                      <option key={`${option.academicYear}|${option.term}`} value={JSON.stringify(option)}>
                        {option.term} · {option.academicYear}
                      </option>
                    ))}
                </select>
              </label>
              <div className="w-full border-t border-border pt-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">Values to copy</span>
                  <div className="flex gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedCopyFields(iepFields.map((field) => field.code))}
                      className="font-semibold text-[var(--teal)] hover:underline"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCopyFields([])}
                      className="font-semibold text-[var(--teal)] hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {iepFields.map((field) => (
                    <label key={field.code} className="flex items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedCopyFields.includes(field.code)}
                        onChange={(event) =>
                          setSelectedCopyFields((current) =>
                            event.target.checked
                              ? [...current, field.code]
                              : current.filter((code) => code !== field.code)
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>{field.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyTerm}
                disabled={
                  selectedCopyFields.length === 0 ||
                  !periods.some((option) => JSON.stringify(option) === sourceTermKey)
                }
                className="rounded-[8px] border border-[var(--teal)] px-3 py-2 text-sm font-semibold text-[var(--teal)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Copy {selectedCopyFields.length || ''} selected values
              </button>
              <span className="text-xs text-muted-foreground">
                Only selected fields are updated; all other destination values stay unchanged.
              </span>
            </div>
          )}
          <DetailForm
            key={`${studentId}-${period.academicYear}-${period.term}-${formRevision}`}
            sections={ACTIVITY_SECTIONS}
            fields={activityFields}
            initialData={initialData}
            onSave={async (data) => {
              await Promise.all([
                saveActivityFormData(studentId, data),
                saveIepFormData(studentId, period.academicYear, period.term, data),
              ])
            }}
            pillClass="pill-A"
          />
        </>
      ) : (
        <div className="rounded-[14px] border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
          No academic terms have been created yet.
        </div>
      )}
    </div>
  )
}
