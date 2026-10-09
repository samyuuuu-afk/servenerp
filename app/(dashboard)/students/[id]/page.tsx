import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStudent, getPersonalFormData, getMedicalFormData, getActivityFormData } from '@/app/actions/students'
import { fillPercent } from '@/lib/student-fields'
import StudentProfileTabs from '@/components/students/student-profile-tabs'
import { ArrowLeft, Printer } from 'lucide-react'

const AVATAR_COLORS = ['#1F6F6B', '#C9922E', '#C5615B', '#3E7C9C', '#164F4C']

function colorFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const student = await getStudent(id)
  if (!student) notFound()

  const [personalData, medicalData, activityData] = await Promise.all([
    getPersonalFormData(id),
    getMedicalFormData(id),
    getActivityFormData(id),
  ])
  const merged = { ...personalData, ...medicalData, ...activityData }
  const diagnosis = merged['P1.7'] || 'No diagnosis on file'
  const pct = fillPercent(merged)
  const name = `${student.firstName} ${student.lastName}`

  return (
    <div>
      <Link
        href="/students"
        className="mb-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All students
      </Link>

      <div className="mb-[22px] flex flex-wrap items-center gap-4">
        <div
          className="font-display flex h-[58px] w-[58px] flex-shrink-0 items-center justify-center rounded-[11px] text-[22px] font-bold text-white"
          style={{ background: colorFor(student.id) }}
        >
          {initials(name)}
        </div>
        <div className="flex-1">
          <p className="mb-0.5 text-sm font-medium text-[var(--teal)]">
            Registration No. {student.registrationNumber || 'Not assigned'}
          </p>
          <h1 className="mb-0.5 text-[28px]">{name}</h1>
          <p className="text-sm text-muted-foreground">
            {pct}% of record complete · {diagnosis}
          </p>
        </div>
        <Link
          href={`/students/${student.id}/print`}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--teal)] bg-[var(--teal)] px-[15px] py-[9px] text-[13px] font-semibold text-white transition-transform hover:-translate-y-px"
        >
          <Printer className="h-3.5 w-3.5" />
          Custom Print
        </Link>
      </div>

      <StudentProfileTabs
        studentId={id}
        registrationNumber={student.registrationNumber}
      />
    </div>
  )
}
