// Run with: node seed-donors.js
require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const DONORS = [
  { name: 'Lakshmi Charitable Trust', contactEmail: 'contact@lakshmitrust.org', amount: '75000', purpose: 'General fund', mode: 'Bank Transfer', linkStudent: 'Arjun' },
  { name: 'Vivek Nambiar', contactEmail: 'vivek.nambiar@email.com', amount: '15000', purpose: 'Therapy equipment', mode: 'UPI', linkStudent: 'Divya' },
  { name: 'Bright Future Foundation', contactEmail: 'grants@brightfuture.org', amount: '200000', purpose: 'Scholarship', mode: 'Cheque', linkStudent: null },
]

async function main() {
  for (const d of DONORS) {
    const id = crypto.randomUUID()
    let studentId = null
    if (d.linkStudent) {
      const res = await pool.query('SELECT id FROM "students" WHERE "firstName" = $1 LIMIT 1', [d.linkStudent])
      if (res.rows.length > 0) studentId = res.rows[0].id
    }
    await pool.query(
      `INSERT INTO "donors" (id, name, "contactEmail", "studentId", "donationAmount", "donationDate", "donationType", "paymentMode")
       VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, $6, $7)`,
      [id, d.name, d.contactEmail, studentId, d.amount, d.purpose, d.mode]
    )
    console.log('Created donor:', d.name, studentId ? `(linked to ${d.linkStudent})` : '')
  }
  console.log('\nDone. Seeded', DONORS.length, 'donors.')
  await pool.end()
}

main().catch((e) => { console.error(e); process.exit(1) })
