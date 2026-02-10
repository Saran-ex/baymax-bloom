import express from 'express';
import cors from 'cors';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/chat', chatRoutes);

// Root Route
app.get('/', (req, res) => {
  res.json({
    message: 'Baymax Healthcare Backend',
    endpoint: 'POST /api/chat',
    model: 'gemini-2.5-flash-lite',
    timestamp: new Date().toISOString(),
  });
});

export default app;
