require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const alterations = [
  `ALTER TABLE "studentPersonalDetails" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "studentMedicalDetails" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "studentActivityDetails" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "studentAttendance" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "studentGoals" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "studentTimeline" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "studentDocuments" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "emailAutomation" ALTER COLUMN "studentId" TYPE uuid USING "studentId"::uuid`,
  `ALTER TABLE "donationRecords" ALTER COLUMN "donorId" TYPE uuid USING "donorId"::uuid`,
  `ALTER TABLE "donationRecords" ALTER COLUMN "id" TYPE uuid USING "id"::uuid`,
  `ALTER TABLE "students" ALTER COLUMN "userId" TYPE uuid USING "userId"::uuid`,
  `ALTER TABLE "auditLogs" ALTER COLUMN "userId" TYPE uuid USING "userId"::uuid`,
]

async function main() {
  for (const sql of alterations) {
    try {
      await pool.query(sql)
      console.log('OK  ', sql)
    } catch (e) {
      console.log('FAIL', sql)
      console.log('     ->', e.message)
    }
  }
  await pool.end()
}
main()
