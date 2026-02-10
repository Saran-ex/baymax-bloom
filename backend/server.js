import app from './src/app.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`(●—●) Baymax server running on http://localhost:${PORT}`);
  console.log(`📡 Local: http://localhost:${PORT}`);
  console.log(`🤖 Model: gemini-2.5-flash-lite`);
});
