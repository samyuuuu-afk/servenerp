'use client'

import { useState, useTransition } from 'react'
import type { FieldDef, SectionDef } from '@/lib/student-fields'
import { SCALES } from '@/lib/student-fields'
import FieldRenderer from '@/components/students/field-renderer'
import { Button } from '@/components/ui/button'
import { Loader2, Check } from 'lucide-react'

interface DetailFormProps {
  sections: SectionDef[]
  fields: FieldDef[]
  initialData: Record<string, any>
  onSave: (data: Record<string, any>) => Promise<void>
  pillClass: 'pill-P' | 'pill-M' | 'pill-A'
}

const PILL_STYLES: Record<string, string> = {
  'pill-P': 'bg-[var(--gold-soft)] text-[#7A5A14]',
  'pill-M': 'bg-[var(--rose-soft)] text-[#8A3A35]',
  'pill-A': 'bg-[var(--blue-soft)] text-[#22546C]',
}

const BLOCK_TYPES = new Set(['textarea', 'multicheck', 'table', 'canvas', 'matrix', 'doclist', 'scale'])

export default function DetailForm({ sections, fields, initialData, onSave, pillClass }: DetailFormProps) {
  const [data, setData] = useState<Record<string, any>>(initialData)
  const [activeSection, setActiveSection] = useState(sections[0]?.code)
  const [isPending, startTransition] = useTransition()
  const [savedTick, setSavedTick] = useState(false)

  const handleChange = (code: string, value: any) => {
    setData((prev) => ({ ...prev, [code]: value }))
  }

  const handleSave = () => {
    startTransition(async () => {
      await onSave(data)
      setSavedTick(true)
      setTimeout(() => setSavedTick(false), 2000)
    })
  }

  const section = sections.find((s) => s.code === activeSection) || sections[0]
  const sectionFields = fields.filter((f) => f.section === section?.code)
  const groupNames = Array.from(new Set(sectionFields.map((f) => f.group)))
  const showGroupTitles = !(groupNames.length === 1 && groupNames[0] === section?.label)

  const scaleField = sectionFields.find((f) => f.type === 'scale')
  const scaleKey = scaleField?.scaleKey || (section?.code === 'A3' ? 'mas' : undefined)
  const legendScale = scaleKey ? SCALES[scaleKey] : null
  const legendTitle = scaleKey === 'mas' ? 'Motivation Assessment Scale — II (Test Edition 2.0)' : 'Rating Scale'
  const masNumberMap = new Map<string, number>()
  if (scaleKey === 'mas') {
    sectionFields
      .filter((f) => f.type === 'scale')
      .forEach((f, index) => {
        masNumberMap.set(f.code, index + 1)
      })
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {sections.map((s) => {
          const isActive = s.code === activeSection
          return (
            <button
              key={s.code}
              onClick={() => setActiveSection(s.code)}
              className={`flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                isActive
                  ? 'border-[var(--gold)] bg-[var(--gold-soft)] text-[#7A5A14]'
                  : 'border-border bg-card text-muted-foreground hover:border-[var(--gold)] hover:text-foreground'
              }`}
            >
              <span className={`mono rounded-full px-2 py-0.5 text-[11px] font-semibold ${PILL_STYLES[pillClass]}`}>
                {s.code}
              </span>
              {s.label}
            </button>
          )
        })}
      </div>

      <div className="rounded-[14px] border border-border bg-card px-6 py-[22px]">
        {legendScale && scaleKey !== 'mas' && (
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1.5 border-b-2 border-foreground pb-3">
            <h4 className="display m-0 text-[15px]">{legendTitle}</h4>
            <div className="text-[11.5px] text-muted-foreground">
              {legendScale.map((o: any) => `${o.label} ${o.val}`).join(' · ')}
            </div>
          </div>
        )}

        {groupNames.map((groupName) => (
          <div key={groupName} className="mb-[26px] last:mb-0">
            {showGroupTitles && (
              <div className="mb-2.5 border-b border-dashed border-border pb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                {groupName}
              </div>
            )}
            {sectionFields
              .filter((f) => f.group === groupName)
              .map((field) => {
                const isBlock = BLOCK_TYPES.has(field.type || 'text')
                const isMasQuestion = field.type === 'scale' && scaleKey === 'mas'
                const labelText = isMasQuestion ? `${masNumberMap.get(field.code) || ''}. ${field.label}` : field.label

                if (isBlock) {
                  return (
                    <div key={field.code} className="mb-0.5 rounded-[8px] px-1 py-[11px] hover:bg-[#FBF9F4]">
                      <span
                        className={`field-label mb-2.5 block text-[13.5px] text-foreground ${
                          isMasQuestion ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {labelText}
                      </span>
                      <FieldRenderer field={field} value={data[field.code]} onChange={handleChange} />
                    </div>
                  )
                }
                return (
                  <div
                    key={field.code}
                    className="grid grid-cols-[220px_1fr] items-center gap-3.5 rounded-[8px] px-1 py-[9px] hover:bg-[#FBF9F4]"
                  >
                    <span className={`text-[13.5px] font-medium text-foreground ${isMasQuestion ? 'font-bold' : ''}`}>
                      {labelText}
                    </span>
                    <FieldRenderer field={field} value={data[field.code]} onChange={handleChange} />
                  </div>
                )
              })}
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <Button onClick={handleSave} disabled={isPending} className="gap-1.5">
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : savedTick ? (
            <Check className="h-4 w-4" />
          ) : null}
          {isPending ? 'Saving…' : savedTick ? 'Saved' : 'Save Changes'}
        </Button>
      </div>
    </div>
  )
}
