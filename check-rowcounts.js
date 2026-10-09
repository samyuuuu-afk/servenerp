require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function main() {
  const tables = [
    'students', 'studentPersonalDetails', 'studentMedicalDetails', 'studentActivityDetails',
    'studentAttendance', 'studentGoals', 'studentTimeline', 'studentDocuments',
    'donors', 'donationRecords', 'emailAutomation', 'reportTemplates', 'auditLogs', 'systemSettings', 'attendance'
  ]
  for (const t of tables) {
    const res = await pool.query(`SELECT COUNT(*) FROM "${t}"`)
    console.log(t.padEnd(28), res.rows[0].count)
  }
  await pool.end()
}
main()
