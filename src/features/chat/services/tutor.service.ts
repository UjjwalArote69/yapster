// src/features/chat/services/tutor.service.ts
import { Output, generateText } from "ai";
import { chatModel } from "@/lib/gemini";
import { buildTutorSystemPrompt } from "./prompts";
import { tutorResponseSchema } from "../schemas";
import type { ChatSettings, TutorResponse } from "@/shared/types/chat";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export async function generateTutorReply(
  settings: ChatSettings,
  messages: ChatTurn[]
): Promise<TutorResponse> {
  const { output } = await generateText({
    model: chatModel,
    system: buildTutorSystemPrompt(settings),
    output: Output.object({ schema: tutorResponseSchema }),
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
    temperature: 0.7,
  });
  return output;
}