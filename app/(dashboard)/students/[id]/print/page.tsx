import { notFound } from 'next/navigation'
import { getStudentPrintInfo } from '@/app/actions/students'
import StudentPrintSelectionEditor from '@/components/students/student-print-selection-editor'

export default async function StudentPrintSelectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const info = await getStudentPrintInfo(id)
  if (!info) notFound()

  return <StudentPrintSelectionEditor student={info} />
}
