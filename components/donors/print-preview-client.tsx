'use client'

import Link from 'next/link'
import { ArrowLeft, Printer } from 'lucide-react'
import type { FieldDef } from '@/lib/student-fields'
import type { AcademicPeriod } from '@/lib/academic-year'

interface PrintPreviewClientProps {
  donorName: string
  studentName: string
  donorId: string
  selectedPeriods: AcademicPeriod[]
  fieldsBySection: {
    section: { code: string; label: string }
    fields: FieldDef[]
    formData?: Record<string, any>
  }[]
  formData: Record<string, any>
}

function displayValue(field: FieldDef, formData: Record<string, any>): string {
  const v = formData[field.code]
  const type = field.type || 'text'

  if (v === undefined || v === null || v === '') return '—'

  if (type === 'multicheck' && Array.isArray(v)) return v.length ? v.join(', ') : '—'
  if (type === 'file') return v?.name || '—'
  if (type === 'canvas') return v ? '(diagram attached)' : '—'
  if (type === 'table' && Array.isArray(v)) {
    const filled = v.filter((row: any[]) => Array.isArray(row) && row.some((c) => c && String(c).trim()))
    return filled.length ? `${filled.length} row(s) recorded` : '—'
  }
  if (type === 'doclist' && Array.isArray(v)) {
    const named = v.filter((d: any) => d.name)
    return named.length ? named.map((d: any) => d.name).join(', ') : '—'
  }
  if (type === 'matrix' && v && typeof v === 'object') {
    const entries = Object.entries(v).filter(([, c]: any) => c?.status)
    return entries.length ? `${entries.length} item(s) assessed` : '—'
  }
  return String(v)
}

export default function PrintPreviewClient({
  donorName,
  studentName,
  selectedPeriods,
  fieldsBySection,
  formData,
}: PrintPreviewClientProps) {
  return (
    <div>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="no-print mb-5 flex items-center justify-between">
        <Link
          href="/donors"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Donors
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--teal)] bg-[var(--teal)] px-[15px] py-[9px] text-[13px] font-semibold text-white"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save as PDF
        </button>
      </div>

      <div id="print-area" className="mx-auto max-w-[820px] rounded-[14px] border border-border bg-white p-10 shadow-sm">
        <div className="mb-8 border-b border-border pb-6 text-center">
          <div className="font-display text-2xl font-bold">Swastha ERP</div>
          <div className="text-sm text-muted-foreground">Vocational Training Centre</div>
          <div className="mt-3 text-[13px] text-muted-foreground">
            Prepared for <span className="font-semibold text-foreground">{donorName}</span> · Student:{' '}
            <span className="font-semibold text-foreground">{studentName}</span>
            <span className="mt-1 block">
              IEP · {selectedPeriods.map((period) => `${period.term} · ${period.academicYear}`).join(', ')}
            </span>
          </div>
        </div>

        {fieldsBySection.map(({ section, fields, formData: sectionFormData }) => {
          const groups = Array.from(new Set(fields.map((f) => f.group)))
          return (
            <div key={`${section.code}-${section.label}`} className="mb-8 break-inside-avoid">
              <h2 className="font-display mb-3 text-lg font-semibold text-[var(--teal)]">{section.label}</h2>
              {groups.map((group) => (
                <div key={group} className="mb-5">
                  {group !== section.label && (
                    <h4 className="mb-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">{group}</h4>
                  )}
                  <table className="w-full border-collapse text-[13px]">
                    <tbody>
                      {fields
                        .filter((f) => f.group === group)
                        .map((f) => (
                          <tr key={f.code}>
                            <td className="w-[240px] border-b border-border py-2 pr-4 align-top font-medium text-foreground">
                              {f.label}
                            </td>
                            <td className="border-b border-border py-2 text-foreground">
                              {displayValue(f, sectionFormData || formData)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
