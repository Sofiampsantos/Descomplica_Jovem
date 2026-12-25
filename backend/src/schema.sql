-- Esquema da base de dados Descomplica Jovem (PostgreSQL / Neon) em pt-PT
-- Podes executar este ficheiro diretamente no DBeaver ou através do script init-db.

CREATE TABLE IF NOT EXISTS utilizadores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  palavra_passe_hash TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tarefas (
  id SERIAL PRIMARY KEY,
  utilizador_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  titulo VARCHAR(160) NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  categoria VARCHAR(40) NOT NULL DEFAULT 'Geral',
  data_limite DATE,
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendente'
    CHECK (estado IN ('Pendente', 'Em curso', 'Concluída')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tarefas_utilizador_id ON tarefas(utilizador_id);

CREATE TABLE IF NOT EXISTS favoritos (
  id SERIAL PRIMARY KEY,
  utilizador_id INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  item_id VARCHAR(100) NOT NULL,
  categoria VARCHAR(40) NOT NULL,
  titulo VARCHAR(200) NOT NULL,
  tipo VARCHAR(80) NOT NULL DEFAULT 'Guia passo a passo',
  icone VARCHAR(16) NOT NULL DEFAULT '🔖',
  cor_papel VARCHAR(20) NOT NULL DEFAULT 'primary'
    CHECK (cor_papel IN ('primary', 'secondary', 'success', 'info')),
  rota VARCHAR(120) NOT NULL DEFAULT '/abas',
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (utilizador_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_favoritos_utilizador_id ON favoritos(utilizador_id);
