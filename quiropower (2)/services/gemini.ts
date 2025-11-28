import { GoogleGenAI } from "@google/genai";

// Initialize the client globally to be reused
export const createGeminiClient = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};
