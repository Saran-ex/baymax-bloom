import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error(
    'GEMINI_API_KEY is not set. Add it to backend/.env or export it as an environment variable.'
  );
}

export const genAI = new GoogleGenerativeAI(apiKey);
