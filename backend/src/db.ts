import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("A variável DATABASE_URL não está definida no ficheiro .env");
}

// Pool de ligações ao PostgreSQL (Neon exige SSL)
export const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: true,
  },
});

// Função simples para testar a ligação e listar as tabelas existentes
export async function checkDatabaseConnection() {
  const result = await pool.query<{ now: string }>("SELECT NOW() AS now");
  const tables = await pool.query<{ table_name: string }>(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public'
     ORDER BY table_name`
  );

  return {
    now: result.rows[0].now,
    tables: tables.rows.map((row) => row.table_name),
  };
}
