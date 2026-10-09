import { getStudentsForList } from '@/app/actions/students'
import { getMasQuestions } from '@/app/actions/mas'
import { getFieldsWithMasQuestions } from '@/lib/student-fields'
import ReportsWorkspace from '@/components/reports/reports-workspace'

export default async function ReportsPage() {
  const [students, questions] = await Promise.all([getStudentsForList(), getMasQuestions()])
  const fields = getFieldsWithMasQuestions(questions)

  return (
    <div>
      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Reporting
      </div>
      <h1 className="mb-1 text-[28px]">Reports</h1>
      <p className="mb-7 text-sm text-muted-foreground">Build printable student, attendance, progress, and contribution reports.</p>
      <ReportsWorkspace students={students} fields={fields} />
    </div>
  )
}
