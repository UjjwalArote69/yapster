// src/app/api/test-prompt/route.ts
import { generateText } from "ai";
import { chatModel } from "@/lib/gemini";
import { buildTutorSystemPrompt } from "@/features/chat/services/prompts";
import { tutorResponseSchema } from "@/features/chat/schemas";
import { getLanguageByCode } from "@/shared/constants/languages";

export async function GET() {
  const settings = {
    targetLanguage: getLanguageByCode("es")!,
    nativeLanguage: getLanguageByCode("en")!,
    level: "A2" as const,
    scenario: "cafe" as const,
  };

  const { text } = await generateText({
    model: chatModel,
    system: buildTutorSystemPrompt(settings),
    messages: [{ role: "user", content: "Yo quiero un cafe" }],
  });

  // Validate
  try {
    const parsed = tutorResponseSchema.parse(JSON.parse(text));
    return Response.json({ ok: true, raw: text, parsed });
  } catch (err) {
    return Response.json({
      ok: false,
      raw: text,
      error: err instanceof Error ? err.message : "parse failed",
    });
  }
}