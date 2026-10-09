'use client'

import { useState, useEffect } from 'react'
import { getStudentAttendanceByPeriod, getStudentAttendancePeriods } from '@/app/actions/attendance'
import { getAcademicPeriod, type AcademicPeriod } from '@/lib/academic-year'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import RecordAttendanceDialog from '../dialogs/record-attendance-dialog'

interface AttendanceRecord {
  id: string
  attendanceDate: string
  status: string
  remarks?: string
}

interface AttendanceStats {
  present: number
  absent: number
  sick: number
  total: number
  presentPercentage: string | number
}

export default function StudentAttendanceTab({ studentId }: { studentId: string }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [stats, setStats] = useState<AttendanceStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [showRecordDialog, setShowRecordDialog] = useState(false)
  const [period, setPeriod] = useState<AcademicPeriod>(getAcademicPeriod())
  const [periodOptions, setPeriodOptions] = useState<AcademicPeriod[]>([getAcademicPeriod()])

  useEffect(() => {
    getStudentAttendancePeriods(studentId)
      .then((periods) => setPeriodOptions(periods))
      .catch((error: unknown) => console.error('Failed to load attendance periods:', error))
  }, [studentId])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const attendanceRecords = await getStudentAttendanceByPeriod(studentId, period.academicYear, period.term)
        const present = attendanceRecords.filter((record) => record.status === 'present').length
        const absent = attendanceRecords.filter((record) => record.status === 'absent').length
        const sick = attendanceRecords.filter((record) => record.status === 'sick').length
        const total = attendanceRecords.length
        setRecords(attendanceRecords as AttendanceRecord[])
        setStats({
          present,
          absent,
          sick,
          total,
          presentPercentage: total ? ((present / total) * 100).toFixed(1) : 0,
        })
      } catch (error) {
        console.error('Failed to fetch attendance data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [studentId, period])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-green-500">Present</Badge>
      case 'absent':
        return <Badge className="bg-red-500">Absent</Badge>
      case 'sick':
        return <Badge className="bg-yellow-500">Sick</Badge>
      default:
        return <Badge>Unknown</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{stats.present}</div>
                <p className="text-sm text-muted-foreground">Present</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">{stats.absent}</div>
                <p className="text-sm text-muted-foreground">Absent</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">{stats.sick}</div>
                <p className="text-sm text-muted-foreground">Sick Leave</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.presentPercentage}%</div>
                <p className="text-sm text-muted-foreground">Attendance Rate</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Records Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <div>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>Term attendance history</CardDescription>
            </div>
            <select
              aria-label="Attendance academic term"
              value={`${period.academicYear}|${period.term}`}
              onChange={(event) => {
                const [academicYear, term] = event.target.value.split('|')
                setPeriod({ academicYear, term })
              }}
              className="rounded-[8px] border border-input bg-background px-3 py-2 text-sm"
            >
              {periodOptions.map((option) => (
                <option key={`${option.academicYear}|${option.term}`} value={`${option.academicYear}|${option.term}`}>
                  Term {option.term} · {option.academicYear}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={() => setShowRecordDialog(true)}>Record Attendance</Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-center py-8">Loading attendance records...</p>
          ) : records.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No attendance records found</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        {new Date(record.attendanceDate + 'T00:00:00').toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {record.remarks || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <RecordAttendanceDialog
        studentId={studentId}
        open={showRecordDialog}
        onOpenChange={setShowRecordDialog}
      />
    </div>
  )
}
