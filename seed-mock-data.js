// Run with: node seed-mock-data.js
require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const uuid = () => crypto.randomUUID()

const STUDENTS = [
  { firstName: 'Arjun', lastName: 'Menon', gender: 'Male', diagnosis: 'Autism Spectrum Disorder', fatherName: 'Suresh Menon', fillLevel: 'high' },
  { firstName: 'Divya', lastName: 'Krishnan', gender: 'Female', diagnosis: 'Down Syndrome', fatherName: 'Ravi Krishnan', fillLevel: 'medium' },
  { firstName: 'Kabir', lastName: 'Iyer', gender: 'Male', diagnosis: 'Cerebral Palsy', fatherName: 'Anand Iyer', fillLevel: 'low' },
  { firstName: 'Meera', lastName: 'Nair', gender: 'Female', diagnosis: 'Intellectual Disability', fatherName: 'Vinod Nair', fillLevel: 'medium' },
  { firstName: 'Rohan', lastName: 'Pillai', gender: 'Male', diagnosis: 'Autism Spectrum Disorder', fatherName: 'Suresh Pillai', fillLevel: 'high' },
  { firstName: 'Ananya', lastName: 'Varma', gender: 'Female', diagnosis: 'Speech & Language Delay', fatherName: 'Krishna Varma', fillLevel: 'low' },
]

const DONORS = [
  { name: 'Rajesh Foundation', contactEmail: 'contact@rajeshfoundation.org', amount: '50000', purpose: 'General fund', mode: 'Cheque' },
  { name: 'Priya Sharma', contactEmail: 'priya.sharma@email.com', amount: '10000', purpose: 'Equipment', mode: 'UPI' },
  { name: 'Tech Innovations Ltd', contactEmail: 'csr@techinnovations.com', amount: '150000', purpose: 'Scholarship', mode: 'Bank Transfer' },
]

function buildFormData(s) {
  const data = { 'P1.2': `${s.firstName} ${s.lastName}`, 'P1.5': s.gender, 'P1.7': s.diagnosis, 'P1.3': s.fatherName }
  if (s.fillLevel === 'high') {
    Object.assign(data, { 'P1.4': '12 years', 'P1.8': 'Malayalam', 'P1.9': 'Indian', 'P1.13': 'Kochi, Kerala', 'P1.14': '+91 98765 43210', 'P1.18': '2023-06-01' })
  } else if (s.fillLevel === 'medium') {
    Object.assign(data, { 'P1.4': '10 years', 'P1.13': 'Kochi, Kerala' })
  }
  return data
}

async function main() {
  const userRes = await pool.query('SELECT id FROM "user" LIMIT 1')
  if (userRes.rows.length === 0) {
    console.error('No user found — sign up/sign in at least once before seeding.')
    process.exit(1)
  }
  const userId = userRes.rows[0].id
  const studentIds = []

  for (const s of STUDENTS) {
    const id = uuid()
    studentIds.push(id)
    await pool.query(
      `INSERT INTO "students" (id, "userId", "firstName", "lastName", gender, "enrollmentDate", status) VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, 'active')`,
      [id, userId, s.firstName, s.lastName, s.gender]
    )
    const pdId = uuid()
    await pool.query(`INSERT INTO "studentPersonalDetails" (id, "studentId", "formData") VALUES ($1, $2, $3)`, [pdId, id, JSON.stringify(buildFormData(s))])
    console.log('Created student:', s.firstName, s.lastName)
  }

  for (let i = 0; i < DONORS.length; i++) {
    const d = DONORS[i]
    const id = uuid()
    const linkedStudentId = i < studentIds.length ? studentIds[i] : null
    try {
      await pool.query(
        `INSERT INTO "donors" (id, name, "contactEmail", "studentId", "donationAmount", "donationDate", "donationType", "paymentMode") VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, $6, $7)`,
        [id, d.name, d.contactEmail, linkedStudentId, d.amount, d.purpose, d.mode]
      )
      console.log('Created donor:', d.name)
    } catch (e) {
      console.log('Skipped donor', d.name, '- likely missing studentId/paymentMode columns on donors table yet:', e.message)
    }
  }

  console.log('\nDone. Seeded', STUDENTS.length, 'students and', DONORS.length, 'donors.')
  await pool.end()
}

main().catch((e) => { console.error(e); process.exit(1) })
