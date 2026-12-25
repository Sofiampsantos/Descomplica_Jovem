import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../db";
import { AuthRequest, getJwtSecret, requireAuth } from "../middleware/auth";

const router = Router();

// Esquemas de validação dos dados recebidos do frontend
const registerSchema = z
  .object({
    name: z
      .string({ message: "O nome é obrigatório." })
      .trim()
      .min(2, "O nome deve ter pelo menos 2 caracteres.")
      .max(120, "O nome é demasiado longo."),
    email: z
      .string({ message: "O email é obrigatório." })
      .trim()
      .toLowerCase()
      .email("Introduz um email válido.")
      .max(255, "O email é demasiado longo."),
    password: z
      .string({ message: "A palavra-passe é obrigatória." })
      .min(6, "A palavra-passe deve ter pelo menos 6 caracteres.")
      .max(128, "A palavra-passe é demasiado longa."),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => data.confirmPassword === undefined || data.password === data.confirmPassword,
    {
      message: "As palavras-passe não coincidem.",
      path: ["confirmPassword"],
    }
  );

const loginSchema = z.object({
  email: z
    .string({ message: "O email é obrigatório." })
    .trim()
    .toLowerCase()
    .email("Introduz um email válido."),
  password: z
    .string({ message: "A palavra-passe é obrigatória." })
    .min(1, "A palavra-passe é obrigatória."),
});

// Cria um token JWT válido por 7 dias (permite manter a sessão iniciada)
function signToken(userId: number): string {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "7d" });
}

// POST /auth/register — Cria uma nova conta de utilizador
router.post("/register", async (req, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { name, email, password } = parsed.data;

  try {
    // 1. Verificar se o email já está registado
    const existing = await pool.query("SELECT id FROM utilizadores WHERE email = $1", [email]);
    if (existing.rowCount && existing.rowCount > 0) {
      res.status(409).json({ error: "Este email já está registado." });
      return;
    }

    // 2. Gerar hash seguro da palavra-passe (nunca guardar em texto simples)
    const passwordHash = await bcrypt.hash(password, 10);

    // 3. Guardar o utilizador na base de dados
    const result = await pool.query(
      `INSERT INTO utilizadores (nome, email, palavra_passe_hash)
       VALUES ($1, $2, $3)
       RETURNING id, nome AS name, email, criado_em AS created_at`,
      [name, email, passwordHash]
    );

    const user = result.rows[0];
    const token = signToken(user.id);

    res.status(201).json({ token, user });
  } catch (error) {
    console.error("Erro no registo:", error);
    res.status(500).json({ error: "Erro interno ao criar a conta." });
  }
});

// POST /auth/login — Verifica credenciais e inicia sessão
router.post("/login", async (req, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const { email, password } = parsed.data;

  try {
    const result = await pool.query(
      `SELECT id, nome AS name, email, palavra_passe_hash, criado_em AS created_at
       FROM utilizadores
       WHERE email = $1`,
      [email]
    );

    const userRow = result.rows[0];
    if (!userRow) {
      res.status(401).json({ error: "Email ou palavra-passe incorretos." });
      return;
    }

    // Comparar a palavra-passe escrita com o hash guardado na base de dados
    const passwordMatches = await bcrypt.compare(password, userRow.palavra_passe_hash);
    if (!passwordMatches) {
      res.status(401).json({ error: "Email ou palavra-passe incorretos." });
      return;
    }

    const token = signToken(userRow.id);
    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      created_at: userRow.created_at,
    };

    res.json({ token, user });
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ error: "Erro interno ao iniciar sessão." });
  }
});

// GET /auth/me — Devolve os dados do utilizador autenticado (rota protegida)
router.get("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, nome AS name, email, criado_em AS created_at
       FROM utilizadores
       WHERE id = $1`,
      [req.userId]
    );

    const user = result.rows[0];
    if (!user) {
      res.status(404).json({ error: "Utilizador não encontrado." });
      return;
    }

    res.json({ user });
  } catch (error) {
    console.error("Erro ao obter utilizador:", error);
    res.status(500).json({ error: "Erro interno ao obter os dados do utilizador." });
  }
});

export default router;
