import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GOOGLE_STUDIO_API_KEY;

if (!apiKey) {
  throw new Error("GOOGLE_STUDIO_API_KEY is missing in environment variables");
}

export const gemini = new GoogleGenAI({
  apiKey,
});

export const GEMINI_MODEL = "gemini-helium";