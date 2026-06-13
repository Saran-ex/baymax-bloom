import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import chatRoutes from "./routes/chatRoutes.js";
import logger from "./utils/logger.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/chat", chatRoutes);

app.get("/api", (req, res) => {
  res.json({
    message: "Baymax Healthcare Backend",
    endpoint: "POST /api/chat",
    model: "gemini-2.5-flash-lite",
    timestamp: new Date().toISOString(),
  });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, "../../dist");

app.use(express.static(frontendPath));

const indexPath = path.join(frontendPath, "index.html");

app.get(/.*/, (req, res) => {
  if (!fs.existsSync(indexPath)) {
    logger.warn("Frontend build not found", { path: indexPath });
    return res.status(404).json({ error: "Frontend build not found. Run `npm run build` first." });
  }
  res.sendFile(indexPath);
});

// Global error-handling middleware (must be registered after all routes)
app.use((err, req, res, _next) => {
  logger.error("Unhandled request error", {
    method: req.method,
    url: req.originalUrl,
    message: err.message,
    stack: err.stack,
  });
  res.status(err.status || 500).json({ error: "Internal server error" });
});

export default app;
