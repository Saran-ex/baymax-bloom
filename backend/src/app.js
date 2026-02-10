import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import chatRoutes from "./routes/chatRoutes.js";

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

// ✅ Use regex instead of "*" (Express v5 fix)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

export default app;
