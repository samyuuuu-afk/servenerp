'use client'

import { useState } from 'react'
import StudentPersonalDetailsTab from '@/components/students/tabs/personal-details-tab'
import StudentMedicalDetailsTab from '@/components/students/tabs/medical-details-tab'
import StudentActivityDetailsTab from '@/components/students/tabs/activity-details-tab'

const TABS = [
  { key: 'personal', label: 'Personal Details', dot: 'var(--gold)' },
  { key: 'medical', label: 'Medical Details', dot: 'var(--rose)' },
  { key: 'activity', label: 'Activity Details', dot: 'var(--blue)' },
] as const

export default function StudentProfileTabs({
  studentId,
  registrationNumber,
}: {
  studentId: string
  registrationNumber: string | null
}) {
  const [active, setActive] = useState<(typeof TABS)[number]['key']>('personal')

  return (
    <div>
      <div className="mb-[22px] flex gap-1.5 border-b border-border">
        {TABS.map((t) => {
          const isActive = t.key === active
          return (
            <button
              key={t.key}
              onClick={() => setActive(t.key)}
              className={`mb-[-1px] flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13.5px] font-semibold transition-colors ${
                isActive
                  ? 'border-[var(--teal)] text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: t.dot }} />
              {t.label}
            </button>
          )
        })}
      </div>

      {active === 'personal' && (
        <StudentPersonalDetailsTab studentId={studentId} registrationNumber={registrationNumber} />
      )}
      {active === 'medical' && <StudentMedicalDetailsTab studentId={studentId} />}
      {active === 'activity' && <StudentActivityDetailsTab studentId={studentId} />}
    </div>
  )
}
