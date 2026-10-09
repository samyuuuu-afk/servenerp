'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function StudentDocumentsTab({ studentId }: { studentId: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Documents</CardTitle>
          <CardDescription>Uploaded documents and file versions</CardDescription>
        </div>
        <Button>Upload Document</Button>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Documents section coming soon.</p>
      </CardContent>
    </Card>
  )
}
