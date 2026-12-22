import fs from "fs";
import path from "path";
import { pool, checkDatabaseConnection } from "./db";

async function initDatabase() {
  try {
    const schemaPath = path.join(__dirname, "schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");

    console.log("A ligar ao Neon PostgreSQL...");
    const before = await checkDatabaseConnection();
    console.log("Ligação OK! Tabelas antes:", before.tables);

    console.log("A aplicar schema.sql...");
    await pool.query(sql);

    const after = await checkDatabaseConnection();
    console.log("Sucesso! Tabelas agora:", after.tables);
  } catch (error) {
    console.error("Erro ao inicializar a base de dados:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();
