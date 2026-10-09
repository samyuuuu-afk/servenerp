require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const tables = [
  'attendance', 'auditLogs', 'donationRecords', 'donors', 'emailAutomation',
  'reportTemplates', 'studentActivityDetails', 'studentAttendance', 'studentDocuments',
  'studentGoals', 'studentMedicalDetails', 'studentPersonalDetails', 'studentTimeline',
  'students', 'systemSettings',
]

async function main() {
  for (const t of tables) {
    const sql = `ALTER TABLE "${t}" ALTER COLUMN "id" TYPE uuid USING "id"::uuid`
    try {
      await pool.query(sql)
      console.log('OK  ', t)
    } catch (e) {
      console.log('FAIL', t, '->', e.message)
    }
  }
  await pool.end()
}
main()
