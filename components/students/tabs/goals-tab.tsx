'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function StudentGoalsTab({ studentId }: { studentId: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Quarterly Goals</CardTitle>
          <CardDescription>Student goals and progress tracking</CardDescription>
        </div>
        <Button>Add Goal</Button>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Goals section coming soon.</p>
      </CardContent>
    </Card>
  )
}
