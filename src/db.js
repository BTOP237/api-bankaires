const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : false
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      balance NUMERIC(10,2) NOT NULL DEFAULT 0.00
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('deposit', 'withdraw')),
      amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  console.log("Tables créées ou déjà existantes");
}

module.exports = { pool, initDb };