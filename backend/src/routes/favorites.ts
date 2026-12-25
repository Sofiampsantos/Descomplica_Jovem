import { Router, Response } from "express";
import { z } from "zod";
import { pool } from "../db";
import { AuthRequest, requireAuth } from "../middleware/auth";

const router = Router();

// Todas as rotas de favoritos exigem utilizador autenticado
router.use(requireAuth);

const addFavoriteSchema = z.object({
  item_id: z
    .string({ message: "O identificador do conteúdo é obrigatório." })
    .trim()
    .min(1)
    .max(100),
  categoria: z.string().trim().min(1).max(40),
  titulo: z.string().trim().min(1).max(200),
  tipo: z.string().trim().min(1).max(80).optional().default("Guia passo a passo"),
  icone: z.string().trim().min(1).max(16).optional().default("🔖"),
  cor_papel: z
    .enum(["primary", "secondary", "success", "info"])
    .optional()
    .default("primary"),
  rota: z.string().trim().min(1).max(120).optional().default("/abas"),
});

// Colunas em pt-PT da tabela "favoritos" com aliases para o frontend
const SELECT_FAVORITE_COLUMNS = `
  id,
  utilizador_id AS user_id,
  item_id,
  categoria,
  titulo,
  tipo,
  icone,
  cor_papel AS "colorRole",
  rota,
  criado_em AS created_at
`;

// GET /favorites — lista todos os favoritos do utilizador autenticado
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_FAVORITE_COLUMNS}
       FROM favoritos
       WHERE utilizador_id = $1
       ORDER BY criado_em DESC`,
      [req.userId]
    );

    res.json({ favorites: result.rows });
  } catch (error) {
    console.error("Erro ao listar favoritos:", error);
    res.status(500).json({ error: "Erro interno ao carregar os favoritos." });
  }
});

// POST /favorites — guarda um conteúdo nos favoritos (evita duplicados)
router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = addFavoriteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { item_id, categoria, titulo, tipo, icone, cor_papel, rota } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO favoritos (utilizador_id, item_id, categoria, titulo, tipo, icone, cor_papel, rota)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (utilizador_id, item_id) DO UPDATE
         SET titulo = EXCLUDED.titulo,
             categoria = EXCLUDED.categoria,
             tipo = EXCLUDED.tipo,
             icone = EXCLUDED.icone,
             cor_papel = EXCLUDED.cor_papel,
             rota = EXCLUDED.rota
       RETURNING ${SELECT_FAVORITE_COLUMNS}`,
      [req.userId, item_id, categoria, titulo, tipo, icone, cor_papel, rota]
    );

    res.status(201).json({ favorite: result.rows[0] });
  } catch (error) {
    console.error("Erro ao guardar favorito:", error);
    res.status(500).json({ error: "Erro interno ao guardar o favorito." });
  }
});

// DELETE /favorites/:id — remove um favorito pelo id
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const rawId = req.params.id;
  const favId = typeof rawId === "string" ? Number(rawId) : NaN;

  if (!Number.isInteger(favId) || favId <= 0) {
    res.status(400).json({ error: "ID de favorito inválido." });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM favoritos
       WHERE id = $1 AND utilizador_id = $2
       RETURNING id`,
      [favId, req.userId]
    );

    if (!result.rowCount || result.rowCount === 0) {
      res.status(404).json({ error: "Favorito não encontrado." });
      return;
    }

    res.json({ deletedId: result.rows[0].id });
  } catch (error) {
    console.error("Erro ao remover favorito:", error);
    res.status(500).json({ error: "Erro interno ao remover o favorito." });
  }
});

export default router;
