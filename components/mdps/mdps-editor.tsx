'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  createMdpsDomain,
  createMdpsItem,
  deleteMdpsDomain,
  deleteMdpsItem,
  updateMdpsDomain,
  updateMdpsItem,
} from '@/app/actions/mdps'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Save, Trash2 } from 'lucide-react'

interface MdpsDomain {
  code: string
  label: string
  items: { id: string; label: string }[]
}

export default function MdpsEditor({ initialDomains }: { initialDomains: MdpsDomain[] }) {
  const [domains, setDomains] = useState(initialDomains)
  const [newCode, setNewCode] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [newItemLabels, setNewItemLabels] = useState<Record<string, string>>({})
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  const run = (action: () => Promise<void>) => {
    startTransition(async () => {
      await action()
      router.refresh()
    })
  }

  return (
    <div className="space-y-7">
      <form
        className="flex flex-wrap items-end gap-3 border-b border-border pb-5"
        onSubmit={(event) => {
          event.preventDefault()
          run(async () => {
            await createMdpsDomain(newCode, newLabel)
            setNewCode('')
            setNewLabel('')
          })
        }}
      >
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
          Domain code
          <Input value={newCode} onChange={(event) => setNewCode(event.target.value)} placeholder="daily_living" required />
        </label>
        <label className="grid min-w-[220px] gap-1 text-xs font-semibold text-muted-foreground">
          Domain name
          <Input value={newLabel} onChange={(event) => setNewLabel(event.target.value)} placeholder="Daily Living" required />
        </label>
        <Button type="submit" disabled={pending} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add Domain
        </Button>
      </form>

      {domains.map((domain) => (
        <section key={domain.code} className="border-b border-border pb-6 last:border-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="mono w-40 text-xs font-semibold text-muted-foreground">{domain.code}</div>
            <Input
              aria-label={`${domain.label} domain name`}
              value={domain.label}
              onChange={(event) =>
                setDomains((current) => current.map((item) => item.code === domain.code ? { ...item, label: event.target.value } : item))
              }
              className="max-w-md"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => run(() => updateMdpsDomain(domain.code, domains.find((item) => item.code === domain.code)?.label || ''))}
              aria-label={`Save ${domain.label} domain`}
            >
              <Save className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => {
                if (window.confirm(`Delete the ${domain.label} domain and all its items?`)) {
                  run(() => deleteMdpsDomain(domain.code))
                }
              }}
              aria-label={`Delete ${domain.label} domain`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="ml-3 space-y-2 border-l border-border pl-4">
            {domain.items.map((item) => (
              <div key={item.id} className="flex max-w-3xl items-center gap-2">
                <span className="mono w-8 text-xs text-muted-foreground">{domain.items.indexOf(item) + 1}</span>
                <Input
                  aria-label={`${domain.label} item ${domain.items.indexOf(item) + 1}`}
                  value={item.label}
                  onChange={(event) =>
                    setDomains((current) => current.map((entry) => entry.code === domain.code
                      ? { ...entry, items: entry.items.map((candidate) => candidate.id === item.id ? { ...candidate, label: event.target.value } : candidate) }
                      : entry))
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => run(() => updateMdpsItem(item.id, item.label))}
                  aria-label={`Save ${domain.label} item ${domain.items.indexOf(item) + 1}`}
                >
                  <Save className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => {
                    if (window.confirm('Delete this MDPS item?')) run(() => deleteMdpsItem(item.id))
                  }}
                  aria-label={`Delete ${domain.label} item ${domain.items.indexOf(item) + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <form
              className="flex max-w-3xl items-center gap-2 pt-2"
              onSubmit={(event) => {
                event.preventDefault()
                const label = newItemLabels[domain.code] || ''
                run(async () => {
                  await createMdpsItem(domain.code, label)
                  setNewItemLabels((current) => ({ ...current, [domain.code]: '' }))
                })
              }}
            >
              <Input
                aria-label={`New item for ${domain.label}`}
                value={newItemLabels[domain.code] || ''}
                onChange={(event) => setNewItemLabels((current) => ({ ...current, [domain.code]: event.target.value }))}
                placeholder="Add a skill or milestone"
                required
              />
              <Button type="submit" variant="outline" size="sm" disabled={pending}>
                <Plus className="h-4 w-4" /> Item
              </Button>
            </form>
          </div>
        </section>
      ))}
    </div>
  )
}
