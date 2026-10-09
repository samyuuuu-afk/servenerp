'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createMasQuestion, setMasQuestionActive } from '@/app/actions/mas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, RotateCcw, Trash2 } from 'lucide-react'

interface MasQuestion {
  code: string
  label: string
  sortOrder: number
  active: boolean
}

export default function MasEditor({ initialQuestions }: { initialQuestions: MasQuestion[] }) {
  const [questions, setQuestions] = useState(initialQuestions)
  const [newQuestion, setNewQuestion] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  useEffect(() => setQuestions(initialQuestions), [initialQuestions])

  const run = (action: () => Promise<void>) => {
    setError('')
    startTransition(async () => {
      try {
        await action()
        router.refresh()
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Unable to update MAS questions.')
      }
    })
  }

  const activeQuestions = questions.filter((question) => question.active)
  const archivedQuestions = questions.filter((question) => !question.active)

  return (
    <div className="space-y-7">
      <form
        className="flex flex-wrap items-end gap-3 border-b border-border pb-5"
        onSubmit={(event) => {
          event.preventDefault()
          run(async () => {
            await createMasQuestion(newQuestion)
            setNewQuestion('')
          })
        }}
      >
        <label className="grid min-w-[280px] flex-1 gap-1 text-xs font-semibold text-muted-foreground">
          New question
          <Input
            value={newQuestion}
            onChange={(event) => setNewQuestion(event.target.value)}
            placeholder="Enter a Motivational Assessment Scale question"
            required
          />
        </label>
        <Button type="submit" disabled={pending || !newQuestion.trim()} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add Question
        </Button>
      </form>

      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-muted-foreground uppercase">Active questions ({activeQuestions.length})</h2>
        {activeQuestions.map((question) => (
          <div key={question.code} className="flex items-start gap-3 border-b border-border py-3">
            <span className="mono w-14 flex-shrink-0 text-xs font-semibold text-muted-foreground">{question.code}</span>
            <p className="flex-1 text-sm">{question.label}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => {
                if (window.confirm('Archive this question? Existing student answers will remain available as read-only history.')) {
                  run(() => setMasQuestionActive(question.code, false))
                }
              }}
              aria-label={`Archive ${question.code}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </section>

      {archivedQuestions.length > 0 && (
        <section className="space-y-2 border-t border-border pt-5">
          <h2 className="text-sm font-bold text-muted-foreground uppercase">Archived questions ({archivedQuestions.length})</h2>
          {archivedQuestions.map((question) => (
            <div key={question.code} className="flex items-start gap-3 border-b border-border py-3">
              <span className="mono w-14 flex-shrink-0 text-xs font-semibold text-muted-foreground">{question.code}</span>
              <p className="flex-1 text-sm text-muted-foreground">{question.label}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => run(() => setMasQuestionActive(question.code, true))}
                aria-label={`Restore ${question.code}`}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
