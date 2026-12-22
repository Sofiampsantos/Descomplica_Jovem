-- Esquema inicial da base de dados Descomplica Jovem (PostgreSQL / Neon)
-- Podes executar este ficheiro diretamente no DBeaver ou através do script init-db.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
