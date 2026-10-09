'use client'

import { useEffect, useState } from 'react'
import { getPersonalFormData, savePersonalFormData } from '@/app/actions/students'
import { PERSONAL_SECTIONS, PERSONAL_FIELDS } from '@/lib/student-fields'
import DetailForm from '@/components/students/detail-form'
import { Loader2 } from 'lucide-react'

interface PersonalDetailsTabProps {
  studentId: string
  registrationNumber: string | null
}

export default function StudentPersonalDetailsTab({
  studentId,
  registrationNumber,
}: PersonalDetailsTabProps) {
  const [loading, setLoading] = useState(true)
  const [initialData, setInitialData] = useState<Record<string, any>>({})

  useEffect(() => {
    let active = true
    getPersonalFormData(studentId).then((data) => {
      if (active) {
        setInitialData(data)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [studentId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading personal details…
      </div>
    )
  }

  return (
    <>
      <div className="mb-4 rounded-[14px] border border-border bg-card px-6 py-4">
        <div className="mb-1 text-[12px] font-medium text-muted-foreground">
          Registration Number
        </div>
        <div className="font-medium text-[var(--teal)]">
          {registrationNumber || 'Not assigned'}
        </div>
      </div>
      <DetailForm
        sections={PERSONAL_SECTIONS}
        fields={PERSONAL_FIELDS}
        initialData={initialData}
        onSave={(data) => savePersonalFormData(studentId, data)}
        pillClass="pill-P"
      />
    </>
  )
}
