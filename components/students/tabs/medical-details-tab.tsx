'use client'

import { useEffect, useState } from 'react'
import { getMedicalFormData, saveMedicalFormData } from '@/app/actions/students'
import { MEDICAL_SECTIONS, MEDICAL_FIELDS } from '@/lib/student-fields'
import DetailForm from '@/components/students/detail-form'
import { Loader2 } from 'lucide-react'

export default function StudentMedicalDetailsTab({ studentId }: { studentId: string }) {
  const [loading, setLoading] = useState(true)
  const [initialData, setInitialData] = useState<Record<string, any>>({})

  useEffect(() => {
    let active = true
    getMedicalFormData(studentId).then((data) => {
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
        Loading medical details…
      </div>
    )
  }

  return (
    <DetailForm
      sections={MEDICAL_SECTIONS}
      fields={MEDICAL_FIELDS}
      initialData={initialData}
      onSave={(data) => saveMedicalFormData(studentId, data)}
      pillClass="pill-M"
    />
  )
}
