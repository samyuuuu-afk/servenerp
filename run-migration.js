require('dotenv').config({ path: '.env.local' })
const fs = require('fs')
const { Pool } = require('pg')

const file = process.argv[2]
if (!file) {
  console.error('Usage: node run-migration.js path/to/file.sql')
  process.exit(1)
}

const sql = fs.readFileSync(file, 'utf8')
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

pool
  .query(sql)
  .then(() => console.log('OK: migration applied:', file))
  .catch((e) => console.error('FAILED:', e.message))
  .finally(() => pool.end())
