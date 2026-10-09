'use client'

import { useState } from 'react'
import { createActivityRecord } from '@/app/actions/students'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface AddActivityDialogProps {
  studentId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const MDPS_LEVELS = [
  { value: 1, label: 'Level 1 - Awareness', description: 'Initial awareness and recognition' },
  { value: 2, label: 'Level 2 - Engagement', description: 'Active participation and interest' },
  { value: 3, label: 'Level 3 - Development', description: 'Skill development and progress' },
  { value: 4, label: 'Level 4 - Proficiency', description: 'Proficient and independent' },
  { value: 5, label: 'Level 5 - Mastery', description: 'Mastery and advanced skills' },
]

export default function AddActivityDialog({
  studentId,
  open,
  onOpenChange,
}: AddActivityDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    activityDate: new Date().toISOString().split('T')[0],
    currentMdpsLevel: '2',
    targetMdpsLevel: '4',
    notes: '',
  })

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await createActivityRecord(studentId, {
        activityDate: formData.activityDate,
        currentMdpsLevel: Number(formData.currentMdpsLevel),
        targetMdpsLevel: Number(formData.targetMdpsLevel),
        notes: formData.notes || undefined,
      })
      setFormData({
        activityDate: new Date().toISOString().split('T')[0],
        currentMdpsLevel: '2',
        targetMdpsLevel: '4',
        notes: '',
      })
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to add activity record:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Activity Record</DialogTitle>
          <DialogDescription>Track MDPS level progress for this student</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="activityDate">Date *</Label>
            <Input
              id="activityDate"
              name="activityDate"
              type="date"
              value={formData.activityDate}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentMdpsLevel">Current MDPS Level *</Label>
            <select
              id="currentMdpsLevel"
              name="currentMdpsLevel"
              value={formData.currentMdpsLevel}
              onChange={handleInputChange}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              required
            >
              {MDPS_LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {MDPS_LEVELS.find((l) => l.value === Number(formData.currentMdpsLevel))?.description}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetMdpsLevel">Target MDPS Level *</Label>
            <select
              id="targetMdpsLevel"
              name="targetMdpsLevel"
              value={formData.targetMdpsLevel}
              onChange={handleInputChange}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              required
            >
              {MDPS_LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {MDPS_LEVELS.find((l) => l.value === Number(formData.targetMdpsLevel))?.description}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Add notes about progress, observations, or next steps..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Record'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
