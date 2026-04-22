// src/app/api/chat/route.ts
import { z } from "zod";
import { ChatService } from "@/features/chat/services/chat.service";
import { generateTutorReply } from "@/features/chat/services/tutor.service";
import type { ChatSettings } from "@/shared/types/chat";

// ─── Request validation ───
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

const requestSchema = z.object({
  settings: settingsSchema,
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .min(1),
  conversationId: z.uuid().optional(),
});

// ─── Handler ───
export async function POST(req: Request) {
  try {
    // Auth
    const ctx = await ChatService.forCurrentUser();
    if (!ctx) {
      return Response.json(
        { ok: false, error: "unauthorized", message: "Please sign in." },
        { status: 401 }
      );
    }
    const { service, user } = ctx;

    // Validate
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: "bad_request", details: z.flattenError(parsed.error) },
        { status: 400 }
      );
    }
    const { settings, messages, conversationId } = parsed.data;

    // Generate reply
    const reply = await generateTutorReply(
      settings as ChatSettings,
      messages
    );

    // Persist (each save is independent; wrap in a try/catch if you want partial success)
    const activeId =
      conversationId ??
      (await service.createConversation(user.id, settings as ChatSettings));

    const lastUser = messages[messages.length - 1];
    if (lastUser.role === "user") {
      await service.saveUserMessage(activeId, user.id, lastUser.content);
    }
    await service.saveAssistantMessage(activeId, user.id, reply);
    await service.saveVocabItems(
      user.id,
      activeId,
      settings.targetLanguage.code,
      reply
    );

    return Response.json({ ok: true, data: reply, conversationId: activeId });
  } catch (error) {
    console.error("Chat API error:", error);
    const msg = error instanceof Error ? error.message : "Unknown";

    if (msg.includes("quota") || msg.includes("429")) {
      return Response.json(
        { ok: false, error: "rate_limited", message: "Hit rate limit. Try again in a moment." },
        { status: 429 }
      );
    }

    return Response.json(
      { ok: false, error: "server_error", message: msg },
      { status: 500 }
    );
  }
}