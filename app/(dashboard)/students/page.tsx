import { getStudentsForList } from '@/app/actions/students'
import StudentsGrid from '@/components/students/students-grid'

export default async function StudentsPage() {
  const students = await getStudentsForList()

  return (
    <div>
      <div className="mono mb-1.5 text-[11px] font-semibold tracking-[0.09em] text-[var(--teal)] uppercase">
        Students
      </div>
      <h1 className="mb-1 text-[28px]">Student Records</h1>
      <p className="mb-7 text-sm text-muted-foreground">
        Personal, medical, and activity details for every enrolled student. Fields left blank are still to be
        filled in.
      </p>

      <StudentsGrid students={students} />
    </div>
  )
}
