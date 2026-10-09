'use client'

import { ALL_SECTIONS, type FieldDef } from '@/lib/student-fields'
import FormSelectionPicker from '@/components/reports/form-selection-picker'

export function ReportFieldPicker({
  selected,
  fields,
  onToggle,
  onSetAll,
}: {
  selected: string[]
  fields: FieldDef[]
  onToggle: (code: string) => void
  onSetAll: (codes: string[]) => void
}) {
  const groups = ALL_SECTIONS.map((section) => ({
    title: section.label,
    options: fields.filter((field) => field.section === section.code).map((field) => ({
      code: field.code,
      label: field.label,
    })),
  })).filter((group) => group.options.length > 0)

  return (
    <FormSelectionPicker
      groups={groups}
      selected={selected}
      onToggle={onToggle}
      onSetAll={onSetAll}
      selectAllLabel="Select All Fields"
    />
  )
}
