// src/lib/gemini.ts
import { google } from "@ai-sdk/google";

export const geminiFlash = google("gemini-2.5-flash");
export const geminiFlashLite = google("gemini-2.5-flash-lite");
export const geminiPro = google("gemini-2.5-pro");

export const chatModel = geminiFlashLite;