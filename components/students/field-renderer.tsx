'use client'

import { useRef, useState, useEffect } from 'react'
import type { FieldDef } from '@/lib/student-fields'
import { SCALES } from '@/lib/student-fields'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Paperclip, X, Eraser } from 'lucide-react'
import { getMdpsDomains } from '@/app/actions/mdps'

interface FieldRendererProps {
  field: FieldDef
  value: any
  onChange: (code: string, value: any) => void
}

function optionVal(opt: string | { val: string; label: string }) {
  return typeof opt === 'string' ? opt : opt.val
}
function optionLabel(opt: string | { val: string; label: string }) {
  return typeof opt === 'string' ? opt : opt.label
}

// Renders JUST the input/control — DetailForm wraps this with the correct
// row (label left, input right) or block (label above, content below)
// layout depending on field type, matching the mockup exactly.
export default function FieldRenderer({ field, value, onChange }: FieldRendererProps) {
  const type = field.type || 'text'
  const inputBase =
    'w-full font-sans text-[13.5px] px-[11px] py-2 rounded-[8px] border border-border bg-[var(--cream)] text-foreground focus:outline-none focus:border-[var(--teal)] focus:bg-white'

  if (type === 'text') {
    return (
      <input
        value={value ?? ''}
        onChange={(e) => onChange(field.code, e.target.value)}
        placeholder="Not filled yet"
        className={`${inputBase} ${!value ? 'border-dashed text-muted-foreground italic' : ''}`}
      />
    )
  }

  if (type === 'date') {
    return (
      <input
        type="date"
        value={value ?? ''}
        onChange={(e) => onChange(field.code, e.target.value)}
        className={inputBase}
      />
    )
  }

  if (type === 'textarea') {
    return (
      <textarea
        value={value ?? ''}
        onChange={(e) => onChange(field.code, e.target.value)}
        rows={typeof field.rows === 'number' ? field.rows : 3}
        placeholder="Not filled yet"
        className={`${inputBase} resize-y ${!value ? 'border-dashed text-muted-foreground italic' : ''}`}
      />
    )
  }

  if (type === 'scale') {
    const options = field.options || SCALES[field.scaleKey || 'mas'] || []
    return (
      <div className="grid gap-[10px]" style={{ gridTemplateColumns: `repeat(${options.length || 1}, minmax(0, 1fr))` }}>
        {options.map((opt) => {
          const v = optionVal(opt)
          const label = optionLabel(opt)
          const showValue = String(v) !== String(label)
          const selected = String(value) === String(v)
          return (
            <button
              type="button"
              key={v}
              disabled={field.readOnly}
              onClick={() => onChange(field.code, v)}
              className={`flex flex-col items-center gap-1 rounded-[9px] border px-[10px] py-3 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? 'border-[var(--blue)] bg-[var(--blue-soft)] shadow-[0_0_0_1px_var(--blue)]'
                  : 'border-border bg-[var(--cream)] hover:border-[var(--blue)]'
              }`}
            >
              <span
                className={`text-[13.5px] leading-tight font-semibold ${
                  selected ? 'text-[#22546C]' : 'text-foreground'
                }`}
              >
                {label}
              </span>
              {showValue && <span className="mono text-[12px] text-muted-foreground">{v}</span>}
            </button>
          )
        })}
      </div>
    )
  }

  if (type === 'multicheck') {
    const options = field.options || []
    const selectedValues: string[] = Array.isArray(value) ? value : []
    const toggle = (v: string) => {
      const next = selectedValues.includes(v)
        ? selectedValues.filter((x) => x !== v)
        : [...selectedValues, v]
      onChange(field.code, next)
    }
    return (
      <div>
        {options.map((opt) => {
          const v = optionVal(opt)
          return (
            <label key={v} className="flex items-center gap-[9px] px-0.5 py-1.5 text-[13.5px]">
              <Checkbox checked={selectedValues.includes(v)} onCheckedChange={() => toggle(v)} />
              {optionLabel(opt)}
            </label>
          )
        })}
      </div>
    )
  }

  if (type === 'table') {
    const columns = field.columns || []
    const rowCount = typeof field.rows === 'number' ? field.rows : field.rowLabels ? field.rowLabels.length : 3
    const rows: string[][] = Array.isArray(value)
      ? value
      : Array.from({ length: rowCount }, () => Array(columns.length).fill(''))

    const updateCell = (r: number, c: number, val: string) => {
      const next = rows.map((row) => [...row])
      if (!next[r]) next[r] = Array(columns.length).fill('')
      next[r][c] = val
      onChange(field.code, next)
    }

    return (
      <div className="overflow-x-auto rounded-[10px] border border-border">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              {field.rowLabels && <th className="border-b border-border bg-muted px-2.5 py-2" />}
              {columns.map((col, i) => (
                <th
                  key={i}
                  className="border-b border-border bg-muted px-2.5 py-2 text-left text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }).map((_, r) => (
              <tr key={r}>
                {field.rowLabels && (
                  <td className="border-b border-border bg-muted/40 px-2.5 py-1.5 text-[12.5px] font-medium">
                    {field.rowLabels[r]}
                  </td>
                )}
                {columns.map((_, c) => (
                  <td key={c} className="border-b border-border p-1 last:border-b-0">
                    <input
                      value={rows[r]?.[c] ?? ''}
                      onChange={(e) => updateCell(r, c, e.target.value)}
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-[13px] outline-none focus:border-[var(--teal)] focus:bg-background"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (type === 'canvas') {
    return <CanvasField value={value} onChange={(v) => onChange(field.code, v)} />
  }

  if (type === 'file') {
    const fileInfo = value as { name?: string } | undefined
    return (
      <div className="flex flex-wrap items-center gap-2">
        {fileInfo?.name ? (
          <span className="inline-flex max-w-[220px] items-center gap-1.5 truncate rounded-full bg-[var(--gold-soft)] px-[11px] py-[5px] text-[12.5px] font-semibold text-[#7A5A14]">
            <Paperclip className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{fileInfo.name}</span>
            <button
              type="button"
              onClick={() => onChange(field.code, null)}
              className="ml-1 flex-shrink-0 opacity-70 hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ) : (
          <span className="text-[12.5px] text-muted-foreground italic">Not attached</span>
        )}
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-[12.5px] font-semibold text-foreground hover:border-[var(--teal)]">
          <Paperclip className="h-3 w-3" />
          {fileInfo?.name ? 'Replace' : 'Attach PDF / JPG'}
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/jpg"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onChange(field.code, { name: file.name })
            }}
          />
        </label>
      </div>
    )
  }

  if (type === 'doclist') {
    const docs: { id: string; name: string; file?: { name: string } }[] = Array.isArray(value) ? value : []
    const updateDocs = (next: typeof docs) => onChange(field.code, next)
    const addDoc = () => updateDocs([...docs, { id: crypto.randomUUID(), name: '' }])
    const renameDoc = (id: string, name: string) => updateDocs(docs.map((d) => (d.id === id ? { ...d, name } : d)))
    const attachFile = (id: string, file: File) =>
      updateDocs(docs.map((d) => (d.id === id ? { ...d, file: { name: file.name } } : d)))
    const removeFile = (id: string) => updateDocs(docs.map((d) => (d.id === id ? { ...d, file: undefined } : d)))
    const removeDoc = (id: string) => updateDocs(docs.filter((d) => d.id !== id))

    return (
      <div>
        <div className="overflow-hidden rounded-[10px] border border-border">
          {docs.length === 0 ? (
            <div className="px-2.5 py-[18px] text-center text-[13.5px] text-muted-foreground italic">
              No documents added yet.
            </div>
          ) : (
            docs.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-3 py-[11px] last:border-b-0"
              >
                <input
                  value={d.name}
                  onChange={(e) => renameDoc(d.id, e.target.value)}
                  placeholder="Name this document (e.g. Speech Therapy Report)"
                  className="min-w-[220px] flex-1 rounded-[8px] border border-border bg-[var(--cream)] px-[11px] py-2 text-[13.5px] focus:border-[var(--teal)] focus:bg-white focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  {d.file?.name ? (
                    <span className="inline-flex max-w-[220px] items-center gap-1.5 truncate rounded-full bg-[var(--gold-soft)] px-[11px] py-[5px] text-[12.5px] font-semibold text-[#7A5A14]">
                      <Paperclip className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{d.file.name}</span>
                      <button onClick={() => removeFile(d.id)} className="opacity-70 hover:opacity-100">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ) : (
                    <span className="text-[12.5px] text-muted-foreground italic">Not attached</span>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-[12.5px] font-semibold hover:border-[var(--teal)]">
                    <Paperclip className="h-3 w-3" />
                    {d.file?.name ? 'Replace' : 'Attach PDF / JPG'}
                    <input
                      type="file"
                      accept="application/pdf,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) attachFile(d.id, f)
                      }}
                    />
                  </label>
                </div>
                <button
                  onClick={() => removeDoc(d.id)}
                  title="Remove this document"
                  className="ml-auto p-1 text-muted-foreground hover:text-[#8A3A35]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addDoc} className="mt-2.5">
          + Add Document
        </Button>
      </div>
    )
  }

  if (type === 'matrix') {
    return <MdpsMatrixField field={field} value={value} onChange={onChange} />
  }

  // Fallback for any type not yet built — plain text so nothing crashes.
  return (
    <input
      value={typeof value === 'string' ? value : ''}
      onChange={(e) => onChange(field.code, e.target.value)}
      placeholder="Not filled yet"
      className={inputBase}
    />
  )
}

interface MdpsCell {
  status?: 'green' | 'yellow' | 'red'
  date?: string
  remarks?: string
}

const STATUS_COLOR: Record<string, string> = {
  none: '#F1EEE4',
  green: '#4C9A6A',
  yellow: '#E0B23A',
  red: '#D3574F',
}

function MdpsMatrixField({
  field,
  value,
  onChange,
}: {
  field: FieldDef
  value: any
  onChange: (code: string, value: any) => void
}) {
  const [domains, setDomains] = useState<{ code: string; label: string; items: { id: string; label: string }[] }[]>([])
  const [loadingDomains, setLoadingDomains] = useState(true)
  const cellData: Record<string, MdpsCell> = value || {}
  const [openCell, setOpenCell] = useState<{
    domainCode: string
    domainLabel: string
    index: number
    itemId: string
    legacyIndex: number
    desc: string
  } | null>(null)
  const [draft, setDraft] = useState<MdpsCell>({})

  useEffect(() => {
    let active = true
    getMdpsDomains()
      .then((rows) => {
        if (active) setDomains(rows)
      })
      .catch((error) => console.error('Failed to load MDPS domains:', error))
      .finally(() => {
        if (active) setLoadingDomains(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loadingDomains) {
    return <div className="py-6 text-center text-sm text-muted-foreground">Loading MDPS domains…</div>
  }

  if (domains.length === 0) {
    return (
      <div className="rounded-[10px] border border-dashed border-border px-4 py-6 text-center text-[13px] text-muted-foreground italic">
        No domain data configured for this chart.
      </div>
    )
  }

  const openModal = (domainCode: string, domainLabel: string, index: number, itemId: string, desc: string) => {
    const key = `${domainCode}_${itemId}`
    const itemOrdinal = Number(itemId.match(/_(\d+)$/)?.[1])
    const legacyIndex = Number.isFinite(itemOrdinal) && itemOrdinal > 0 ? itemOrdinal - 1 : index
    setDraft(cellData[key] || cellData[`${domainCode}_${legacyIndex}`] || {})
    setOpenCell({ domainCode, domainLabel, index, itemId, legacyIndex, desc })
  }

  const saveCell = () => {
    if (!openCell) return
    const key = `${openCell.domainCode}_${openCell.itemId}`
    const legacyKey = `${openCell.domainCode}_${openCell.legacyIndex}`
    const next = { ...cellData }
    delete next[legacyKey]
    if (!draft.status) {
      delete next[key]
    } else {
      next[key] = draft
    }
    onChange(field.code, next)
    setOpenCell(null)
  }

  const STATUS_OPTIONS = [
    { val: 'green', label: 'Done' },
    { val: 'yellow', label: 'In Progress' },
    { val: 'red', label: 'Alert' },
  ] as const

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR.green }} /> Done
        </span>
        <span className="flex items-center gap-1.5 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR.yellow }} /> In Progress
        </span>
        <span className="flex items-center gap-1.5 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR.red }} /> Alert
        </span>
        <span className="flex items-center gap-1.5 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full border border-border" style={{ background: STATUS_COLOR.none }} />{' '}
          Not Assessed
        </span>
        <span className="italic">Hover a cell to see the skill it represents · click to log status, date & remarks</span>
      </div>
      <div className="max-h-[520px] overflow-auto rounded-[10px] border border-border">
        <table className="w-full table-fixed border-collapse">
          <colgroup>
            <col style={{ width: '190px' }} />
            {Array.from({ length: 20 }, (_, i) => (
              <col key={i} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-[3] border-r border-b border-border bg-[var(--cream)] px-[10px] py-[5px] text-left text-[11px] font-bold text-muted-foreground">
                Domain
              </th>
              {Array.from({ length: 20 }, (_, i) => (
                <th
                  key={i}
                  className="sticky top-0 z-[2] border-b border-l border-border bg-[var(--cream)] px-1 py-[7px] text-center text-[11px] font-bold text-muted-foreground"
                >
                  {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {domains.map((d: any) => (
              <tr key={d.code}>
                <th
                  title={d.label}
                  className="sticky left-0 z-[1] truncate border-r border-b border-border bg-[var(--cream)] px-[10px] py-[5px] text-left text-[11.5px] font-bold text-foreground uppercase"
                >
                  {d.label}
                </th>
                {(d.items || []).map((item: { id: string; label: string }, i: number) => {
                  const itemOrdinal = Number(item.id.match(/_(\d+)$/)?.[1])
                  const legacyIndex = Number.isFinite(itemOrdinal) && itemOrdinal > 0 ? itemOrdinal - 1 : i
                  const status = cellData[`${d.code}_${item.id}`]?.status || cellData[`${d.code}_${legacyIndex}`]?.status || 'none'
                  return (
                    <td key={item.id} className="relative z-0 border-b border-l border-border p-[2px] text-center">
                      <button
                        type="button"
                        onClick={() => openModal(d.code, d.label, i, item.id, item.label)}
                        title={`${d.label} — Item ${i + 1}: ${item.label}`}
                        className="mx-auto h-[22px] w-[22px] cursor-pointer rounded-[5px] border transition-transform duration-75 hover:scale-[1.15] hover:shadow-[0_0_0_1px_var(--teal)]"
                        style={{
                          background: STATUS_COLOR[status],
                          borderColor: status === 'none' ? '#E3DCCB' : STATUS_COLOR[status],
                        }}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!openCell} onOpenChange={(open) => !open && setOpenCell(null)}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogDescription className="mono text-[11px] font-semibold tracking-wide text-[var(--teal)] uppercase">
              {openCell?.domainLabel} · Item {openCell ? openCell.index + 1 : ''}
            </DialogDescription>
              <DialogTitle className="text-[17px]">{openCell?.desc}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const selected = draft.status === opt.val
              return (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, status: opt.val }))}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                    selected ? 'border-transparent text-white' : 'border-border bg-background text-foreground'
                  }`}
                  style={selected ? { background: STATUS_COLOR[opt.val] } : undefined}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[opt.val] }} />
                  {opt.label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, status: undefined }))}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                !draft.status ? 'border-transparent bg-[var(--ink-soft)] text-white' : 'border-border bg-background text-foreground'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full border border-border" style={{ background: STATUS_COLOR.none }} />
              Not Assessed
            </button>
          </div>

          <div className="mt-3 space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Date</label>
            <input
              type="date"
              value={draft.date || ''}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
              className="w-full rounded-[8px] border border-border bg-[var(--cream)] px-[11px] py-2 text-[13.5px] focus:border-[var(--teal)] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-3 space-y-1.5">
            <label className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Remarks</label>
            <textarea
              value={draft.remarks || ''}
              onChange={(e) => setDraft((d) => ({ ...d, remarks: e.target.value }))}
              placeholder="Notes (optional)"
              rows={3}
              className="w-full resize-y rounded-[8px] border border-border bg-[var(--cream)] px-[11px] py-2 text-[13.5px] focus:border-[var(--teal)] focus:bg-white focus:outline-none"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpenCell(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveCell}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function CanvasField({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = '#26302B'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    if (value) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0)
      img.src = value
    }
  }, [])

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const point = 'touches' in e ? e.touches[0] : e
    return { x: point.clientX - rect.left, y: point.clientY - rect.top }
  }

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    drawing.current = true
    const ctx = canvasRef.current!.getContext('2d')!
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }
  const move = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing.current) return
    const ctx = canvasRef.current!.getContext('2d')!
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }
  const end = () => {
    if (!drawing.current) return
    drawing.current = false
    onChange(canvasRef.current!.toDataURL())
  }
  const clear = () => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    onChange('')
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={600}
        height={240}
        className="w-full max-w-[600px] cursor-crosshair rounded-[10px] border border-dashed border-border bg-[var(--cream)]"
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={end}
        onMouseLeave={end}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
      />
      <div className="mt-2 flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Sketch freehand with mouse or finger.</span>
        <Button type="button" variant="ghost" size="sm" onClick={clear} className="ml-auto gap-1.5">
          <Eraser className="h-3.5 w-3.5" />
          Clear Diagram
        </Button>
      </div>
    </div>
  )
}
