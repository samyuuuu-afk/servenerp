require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const alterations = [
  `ALTER TABLE "donors" ALTER COLUMN "id" TYPE uuid USING "id"::uuid`,
  `ALTER TABLE "emailAutomation" ALTER COLUMN "id" TYPE uuid USING "id"::uuid`,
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
