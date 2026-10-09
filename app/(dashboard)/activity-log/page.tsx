import Link from 'next/link'
import { ArrowLeft, Filter } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getActivityLogRows } from '@/app/actions/activity'
import { getSession } from '@/lib/simple-auth'

const ACTIVITY_ENTITY_OPTIONS = ['all', 'student', 'attendance', 'teacher', 'donor', 'activity', 'goal'] as const
const PAGE_SIZE = 20

function formatDate(date: Date | string | null) {
  if (!date) return '—'
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default async function ActivityLogPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string; role?: string; entityType?: string }>
}) {
  const params = (await searchParams) ?? {}
  const page = Math.max(1, Number(params.page ?? '1') || 1)
  const role = (params.role ?? 'all') as 'all' | 'superadmin' | 'admin'
  const entityType = (params.entityType ?? 'all') as string

  const session = await getSession()
  if (session?.user.role !== 'superadmin') redirect('/attendance')

  const { rows, total } = await getActivityLogRows({ page, limit: PAGE_SIZE, role, entityType })
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
            Audit Trail
          </div>
          <h1 className="mb-1 text-[28px]">Activity Log</h1>
          <p className="text-sm text-muted-foreground">Superadmin-only system activity and account actions.</p>
        </div>
        <Link
          href="/teachers"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Teachers
        </Link>
      </div>

      <div className="mb-6 rounded-[14px] border border-border bg-card p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
          <Filter className="h-3.5 w-3.5" />
          Filters
        </div>

        <form className="flex flex-wrap gap-3">
          <select
            name="role"
            defaultValue={role}
            className="rounded-[8px] border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All roles</option>
            <option value="superadmin">Superadmin</option>
            <option value="admin">Admin</option>
          </select>

          <select
            name="entityType"
            defaultValue={entityType}
            className="rounded-[8px] border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All entity types</option>
            {ACTIVITY_ENTITY_OPTIONS.filter((option) => option !== 'all').map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="rounded-[8px] border border-[var(--teal)] bg-[var(--teal)] px-3 py-2 text-sm font-semibold text-white"
          >
            Apply
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 text-sm text-muted-foreground">
          <span>
            Showing {rows.length} of {total} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/40">
              <tr>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-muted-foreground" colSpan={4}>
                    No activity matches the selected filters.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-t border-border hover:bg-[var(--cream)]/70">
                    <td className="px-4 py-3 font-medium text-foreground">{row.label}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.entityType}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-[var(--teal-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--teal-deep)]">
                        {row.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(row.timestamp)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
            <div className="text-muted-foreground">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={{ pathname: '/activity-log', query: { page: String(page - 1), role, entityType } }}
                  className="rounded-md border border-border px-3 py-1.5 font-medium hover:bg-[var(--cream)]"
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={{ pathname: '/activity-log', query: { page: String(page + 1), role, entityType } }}
                  className="rounded-md border border-border px-3 py-1.5 font-medium hover:bg-[var(--cream)]"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
