import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import chatRoutes from "./routes/chatRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/chat", chatRoutes);

// Root route (for backend check)
app.get("/api", (req, res) => {
  res.json({
    message: "Baymax Healthcare Backend",
    endpoint: "POST /api/chat",
    model: "gemini-2.5-flash-lite",
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------------------
// ✅ Serve Frontend (from Vite build folder)
// ----------------------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Go up two levels from backend/src → to root → dist/
const frontendPath = path.join(__dirname, "../../dist");

app.use(express.static(frontendPath));

// Fallback route for React
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

export default app;
