require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function main() {
  const res = await pool.query(`
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND (column_name = 'id' OR column_name ILIKE '%studentId%' OR column_name ILIKE '%userId%' OR column_name ILIKE '%donorId%')
    ORDER BY table_name, column_name;
  `)
  console.table(res.rows)
  await pool.end()
}
main()
