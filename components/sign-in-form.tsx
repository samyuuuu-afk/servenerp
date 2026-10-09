'use client'

import { useState, useTransition } from 'react'
import { signIn } from '@/app/actions/auth'
import { Loader2 } from 'lucide-react'

export default function SignInForm() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (formData: FormData) => {
    setError(null)
    startTransition(async () => {
      const result = await signIn(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-[420px] rounded-[16px] border border-border bg-card p-10 shadow-sm">
        <div className="mb-8 text-center">
          <div
            className="mx-auto mb-4 flex h-[46px] w-[46px] items-center justify-center rounded-[10px] font-display text-lg font-bold text-[#241a0c]"
            style={{ background: 'linear-gradient(135deg, var(--gold), var(--rose))' }}
          >
            S
          </div>
          <h1 className="mb-1 text-2xl">Swastha ERP</h1>
          <p className="text-sm text-muted-foreground">Vocational Training Centre</p>
        </div>

        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="username" className="text-[13px] font-semibold text-foreground">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              className="w-full rounded-[9px] border border-border bg-[var(--cream)] px-3.5 py-2.5 text-[14px] focus:border-[var(--teal)] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-[13px] font-semibold text-foreground">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-[9px] border border-border bg-[var(--cream)] px-3.5 py-2.5 text-[14px] focus:border-[var(--teal)] focus:bg-white focus:outline-none"
            />
          </div>

          {error && <p className="text-[13px] font-medium text-[#8A3A35]">{error}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-[9px] bg-[var(--teal)] px-4 py-2.5 text-[14px] font-semibold text-white transition-transform hover:-translate-y-px disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isPending ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
