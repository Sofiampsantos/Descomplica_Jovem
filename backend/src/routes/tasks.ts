import { Router, Response } from "express";
import { z } from "zod";
import { pool } from "../db";
import { AuthRequest, requireAuth } from "../middleware/auth";

const router = Router();

// Todas as rotas de tarefas exigem utilizador autenticado
router.use(requireAuth);

const VALID_STATUSES = ["Pendente", "Em curso", "Concluída"] as const;
const VALID_CATEGORIES = [
  "Educação",
  "Apoios Sociais",
  "Saúde",
  "Cidadania",
  "Geral",
] as const;

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const dueDateSchema = z
  .union([z.string().trim(), z.null(), z.undefined()])
  .transform((val) => (val === undefined || val === null || val === "" ? null : val))
  .refine((val) => val === null || dateRegex.test(val), {
    message: "A data deve estar no formato AAAA-MM-DD (ex.: 2026-12-31).",
  });

const createTaskSchema = z.object({
  title: z
    .string({ message: "O título é obrigatório." })
    .trim()
    .min(2, "O título deve ter pelo menos 2 caracteres.")
    .max(160, "O título é demasiado longo."),
  description: z
    .string()
    .trim()
    .max(1000, "A descrição é demasiado longa.")
    .optional()
    .default(""),
  category: z.enum(VALID_CATEGORIES).optional().default("Geral"),
  due_date: dueDateSchema.optional().default(null),
  status: z.enum(VALID_STATUSES).optional().default("Pendente"),
});

const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "O título deve ter pelo menos 2 caracteres.")
    .max(160, "O título é demasiado longo.")
    .optional(),
  description: z.string().trim().max(1000, "A descrição é demasiado longa.").optional(),
  category: z.enum(VALID_CATEGORIES).optional(),
  due_date: dueDateSchema.optional(),
  status: z.enum(VALID_STATUSES).optional(),
});

function parseTaskId(rawId: string | string[] | undefined): number | null {
  if (typeof rawId !== "string") return null;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

// Seleciona colunas em pt-PT da tabela "tarefas" mantendo o formato esperado pelo frontend
const SELECT_TASK_COLUMNS = `
  id,
  utilizador_id AS user_id,
  titulo AS title,
  descricao AS description,
  categoria AS category,
  TO_CHAR(data_limite, 'YYYY-MM-DD') AS due_date,
  estado AS status,
  criado_em AS created_at,
  atualizado_em AS updated_at
`;

// GET /tasks — Read: lista todas as tarefas do utilizador autenticado
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_TASK_COLUMNS}
       FROM tarefas
       WHERE utilizador_id = $1
       ORDER BY
         CASE estado
           WHEN 'Em curso' THEN 1
           WHEN 'Pendente' THEN 2
           ELSE 3
         END,
         data_limite ASC NULLS LAST,
         criado_em DESC`,
      [req.userId]
    );

    res.json({ tasks: result.rows });
  } catch (error) {
    console.error("Erro ao listar tarefas:", error);
    res.status(500).json({ error: "Erro interno ao carregar as tarefas." });
  }
});

// POST /tasks — Create: cria uma nova tarefa associada ao utilizador autenticado
router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { title, description, category, due_date, status } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO tarefas (utilizador_id, titulo, descricao, categoria, data_limite, estado)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${SELECT_TASK_COLUMNS}`,
      [req.userId, title, description, category, due_date, status]
    );

    res.status(201).json({ task: result.rows[0] });
  } catch (error) {
    console.error("Erro ao criar tarefa:", error);
    res.status(500).json({ error: "Erro interno ao criar a tarefa." });
  }
});

// PUT /tasks/:id — Update: edita uma tarefa do utilizador autenticado
router.put("/:id", async (req: AuthRequest, res: Response) => {
  const taskId = parseTaskId(req.params.id);
  if (!taskId) {
    res.status(400).json({ error: "ID de tarefa inválido." });
    return;
  }

  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  try {
    const current = await pool.query(
      `SELECT titulo AS title,
              descricao AS description,
              categoria AS category,
              TO_CHAR(data_limite, 'YYYY-MM-DD') AS due_date,
              estado AS status
       FROM tarefas
       WHERE id = $1 AND utilizador_id = $2`,
      [taskId, req.userId]
    );

    if (!current.rowCount || current.rowCount === 0) {
      res.status(404).json({ error: "Tarefa não encontrada." });
      return;
    }

    const existing = current.rows[0];
    const title = parsed.data.title ?? existing.title;
    const description = parsed.data.description ?? existing.description;
    const category = parsed.data.category ?? existing.category;
    const dueDate =
      parsed.data.due_date !== undefined ? parsed.data.due_date : existing.due_date;
    const status = parsed.data.status ?? existing.status;

    const result = await pool.query(
      `UPDATE tarefas
       SET titulo = $1,
           descricao = $2,
           categoria = $3,
           data_limite = $4,
           estado = $5,
           atualizado_em = NOW()
       WHERE id = $6 AND utilizador_id = $7
       RETURNING ${SELECT_TASK_COLUMNS}`,
      [title, description, category, dueDate, status, taskId, req.userId]
    );

    res.json({ task: result.rows[0] });
  } catch (error) {
    console.error("Erro ao atualizar tarefa:", error);
    res.status(500).json({ error: "Erro interno ao atualizar a tarefa." });
  }
});

// DELETE /tasks/:id — Delete: elimina uma tarefa do utilizador autenticado
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const taskId = parseTaskId(req.params.id);
  if (!taskId) {
    res.status(400).json({ error: "ID de tarefa inválido." });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM tarefas
       WHERE id = $1 AND utilizador_id = $2
       RETURNING id`,
      [taskId, req.userId]
    );

    if (!result.rowCount || result.rowCount === 0) {
      res.status(404).json({ error: "Tarefa não encontrada." });
      return;
    }

    res.json({ deletedId: result.rows[0].id });
  } catch (error) {
    console.error("Erro ao eliminar tarefa:", error);
    res.status(500).json({ error: "Erro interno ao eliminar a tarefa." });
  }
});

export default router;
