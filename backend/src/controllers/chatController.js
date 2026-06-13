import { genAI } from '../config/gemini.js';
import { STELLA_INSTRUCTION } from '../prompts/stellaPrompt.js';
import { conversationTopics } from '../prompts/conversationTopics.js';
import logger from '../utils/logger.js';

function randomTopic() {
  const keys = Object.keys(conversationTopics);
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  const questions = conversationTopics[randomKey];
  return questions[Math.floor(Math.random() * questions.length)];
}

export const handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ reply: "Please send a message." });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

    const extra = Math.random() < 0.3 ? randomTopic() : "";

    const prompt = `
${STELLA_INSTRUCTION}
${extra ? "Here's something you might ask next: " + extra : ""}
User: ${message}
Baymax:
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.json({ reply: text });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    const errStack = error instanceof Error ? error.stack : undefined;

    logger.error("Gemini API error", { message: errMsg, stack: errStack });

    const status = error?.status || error?.httpStatusCode || 500;
    res.status(status).json({ reply: "Baymax had a small glitch. Please try again." });
  }
};
