import { genAI } from '../config/gemini.js';
import { STELLA_INSTRUCTION } from '../prompts/stellaPrompt.js';
import { conversationTopics } from '../prompts/conversationTopics.js';

const MAX_MESSAGE_LENGTH = 500;

function randomTopic() {
  const keys = Object.keys(conversationTopics);
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  const questions = conversationTopics[randomKey];
  return questions[Math.floor(Math.random() * questions.length)];
}

export const handleChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ reply: "Please send a message." });
    }

    const trimmed = message.trim();
    if (trimmed.length === 0) {
      return res.status(400).json({ reply: "Please send a message." });
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ reply: `Message too long (max ${MAX_MESSAGE_LENGTH} characters).` });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

    // occasionally add a question prompt
    const extra = Math.random() < 0.3 ? randomTopic() : "";

    const prompt = `
${STELLA_INSTRUCTION}
${extra ? "Here's something you might ask next: " + extra : ""}
User: ${trimmed}
Baymax:
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.json({ reply: text });
  } catch (error) {
    console.error("Gemini Error:", error.message);
    res.status(500).json({ reply: "Baymax had a small glitch." });
  }
};
