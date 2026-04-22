// src/app/api/chat/route.ts
import { generateObject } from "ai";
import { chatModel } from "@/lib/gemini";
import { buildTutorSystemPrompt } from "@/lib/prompts";
import { tutorResponseSchema } from "@/lib/schemas";
import { z } from "zod";
import type { ChatSettings } from "@/types/chat";

// ─────────────────────────────────────────────────────────────
// Request validation
// ─────────────────────────────────────────────────────────────
const languageSchema = z.object({
  code: z.string(),
  name: z.string(),
  nativeName: z.string(),
  flag: z.string(),
});

const settingsSchema = z.object({
  targetLanguage: languageSchema,
  nativeLanguage: languageSchema,
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  scenario: z.enum([
    "free_chat",
    "cafe",
    "job_interview",
    "travel",
    "shopping",
    "making_friends",
  ]),
});

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});

const requestSchema = z.object({
  settings: settingsSchema,
  messages: z.array(messageSchema).min(1),
});

// ─────────────────────────────────────────────────────────────
// POST /api/chat
// ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    // 1. Parse and validate the incoming request
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { settings, messages } = parsed.data;

    // 2. Build the tutor system prompt for this specific learner
    const systemPrompt = buildTutorSystemPrompt(settings as ChatSettings);

    // 3. Ask Gemini for a structured response
    const { object } = await generateObject({
      model: chatModel,
      system: systemPrompt,
      schema: tutorResponseSchema,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      // Keep responses grounded, not too creative
      temperature: 0.7,
    });

    // 4. Return the validated tutor response
    return Response.json({ ok: true, data: object });
  } catch (error) {
    console.error("Chat API error:", error);

    // Differentiate error types for the UI
    const message =
      error instanceof Error ? error.message : "Something went wrong";

    // Rate limit from Gemini
    if (message.includes("quota") || message.includes("429")) {
      return Response.json(
        {
          ok: false,
          error: "rate_limited",
          message: "Hit Gemini's rate limit. Wait a moment and try again.",
        },
        { status: 429 }
      );
    }

    // Schema validation failure (model returned bad JSON)
    if (message.includes("schema") || message.includes("validation")) {
      return Response.json(
        {
          ok: false,
          error: "invalid_response",
          message: "Tutor gave a malformed response. Try rephrasing.",
        },
        { status: 502 }
      );
    }

    return Response.json(
      { ok: false, error: "server_error", message },
      { status: 500 }
    );
  }
}

// Optional: reject other methods cleanly
export async function GET() {
  return Response.json(
    { error: "Method not allowed. Use POST." },
    { status: 405 }
  );
}