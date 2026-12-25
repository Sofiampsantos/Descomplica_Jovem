import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { checkDatabaseConnection } from "./db";
import authRouter from "./routes/auth";
import tasksRouter from "./routes/tasks";
import favoritesRouter from "./routes/favorites";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Rotas de autenticação (/auth/register, /auth/login, /auth/me)
app.use("/auth", authRouter);
// Rotas CRUD de tarefas (/tasks)
app.use("/tasks", tasksRouter);
// Rotas de favoritos (/favorites)
app.use("/favorites", favoritesRouter);

app.get("/", (_req, res) => {
  res.json({ message: "API Descomplica Jovem a funcionar" });
});

// Rota para verificar a ligação à base de dados e ver as tabelas existentes
app.get("/health", async (_req, res) => {
  try {
    const dbStatus = await checkDatabaseConnection();
    res.json({
      status: "ok",
      database: "connected",
      time: dbStatus.now,
      tables: dbStatus.tables,
    });
  } catch (error) {
    console.error("Erro ao ligar à base de dados:", error);
    res.status(500).json({
      status: "error",
      database: "disconnected",
      message: "Não foi possível ligar à base de dados.",
    });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor a correr em http://localhost:${port}`);
});