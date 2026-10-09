import { notFound } from 'next/navigation'
import { getDonorForPrint } from '@/app/actions/donors'
import { getStudentFormDataMerged } from '@/app/actions/students'
import { getMasQuestions } from '@/app/actions/mas'
import { ALL_SECTIONS, getFieldsWithMasQuestions } from '@/lib/student-fields'
import PrintPreviewClient from '@/components/donors/print-preview-client'
import { getAcademicTerms } from '@/app/actions/students'

export default async function DonorPrintPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ period?: string | string[] }>
}) {
  const [{ id }, query] = await Promise.all([params, searchParams])
  const donor = await getDonorForPrint(id)
  if (!donor || !donor.studentId) notFound()
  const studentId = donor.studentId

  const availablePeriods = await getAcademicTerms()
  const requestedPeriods = Array.isArray(query.period) ? query.period : query.period ? [query.period] : []
  const selectedPeriods = requestedPeriods
    .flatMap((value) => {
      try {
        const parsed = JSON.parse(value) as { academicYear?: unknown; term?: unknown }
        const period = availablePeriods.find(
          (period) =>
            period.academicYear === parsed.academicYear &&
            period.term === parsed.term
        )
        return period ? [period] : []
      } catch {
        return []
      }
    })
    .filter((period, index, periods) => period && periods.findIndex(
      (candidate) =>
        candidate.academicYear === period.academicYear &&
        candidate.term === period.term
    ) === index)
  if (!selectedPeriods.length) notFound()

  const [termData, masQuestions] = await Promise.all([
    Promise.all(
      selectedPeriods.map((period) =>
        getStudentFormDataMerged(studentId, period.academicYear, period.term)
      )
    ),
    getMasQuestions(),
  ])
  const formData = termData[0]
  const fields = getFieldsWithMasQuestions(masQuestions)

  const sections = donor.printSections
    .map((code) => ALL_SECTIONS.find((s: any) => s.code === code))
    .filter(Boolean) as { code: string; label: string }[]

  const fieldsBySection = sections.flatMap((section) => {
    const sectionFields = fields.filter((field) => field.section === section.code)
    if (section.code !== 'A1') return [{ section, fields: sectionFields }]
    return selectedPeriods.map((period, index) => ({
      section: {
        ...section,
        label: `${section.label} · ${period.term} · ${period.academicYear}`,
      },
      fields: sectionFields,
      formData: termData[index],
    }))
  })

  return (
    <PrintPreviewClient
      donorName={donor.name}
      studentName={donor.studentName || ''}
      donorId={donor.id}
      fieldsBySection={fieldsBySection}
      formData={formData}
      selectedPeriods={selectedPeriods}
    />
  )
}
