import { notFound } from 'next/navigation'
import { getAcademicTerms, getStudentPrintInfo, getStudentFormDataMerged } from '@/app/actions/students'
import { getMasQuestions } from '@/app/actions/mas'
import { ALL_SECTIONS, getFieldsWithMasQuestions } from '@/lib/student-fields'
import StudentPrintPreviewClient from '@/components/students/student-print-preview-client'

export default async function StudentPrintPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ academicYear?: string; term?: string }>
}) {
  const [{ id }, query] = await Promise.all([params, searchParams])
  const info = await getStudentPrintInfo(id)
  if (!info) notFound()

  const availablePeriods = await getAcademicTerms()
  const period = availablePeriods.find(
    (option) =>
      option.academicYear === query.academicYear &&
      option.term === query.term
  )
  if (!period) notFound()

  const [formData, masQuestions] = await Promise.all([
    getStudentFormDataMerged(id, period.academicYear, period.term),
    getMasQuestions(),
  ])
  const fields = getFieldsWithMasQuestions(masQuestions)

  const sections = info.printSections
    .map((code) => ALL_SECTIONS.find((s: any) => s.code === code))
    .filter(Boolean) as { code: string; label: string }[]

  const fieldsBySection = sections.map((s) => ({
    section: s,
    fields: fields.filter((f) => f.section === s.code),
  }))

  return (
    <StudentPrintPreviewClient
      studentId={id}
      studentName={info.name}
      fieldsBySection={fieldsBySection}
      formData={formData}
      academicYear={period.academicYear}
      term={period.term}
    />
  )
}
