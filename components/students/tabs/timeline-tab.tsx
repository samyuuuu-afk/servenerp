'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function StudentTimelineTab({ studentId }: { studentId: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Timeline</CardTitle>
        <CardDescription>Chronological history of all activities and events</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Timeline section coming soon.</p>
      </CardContent>
    </Card>
  )
}
