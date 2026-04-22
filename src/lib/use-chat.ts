// src/lib/use-chat.ts
"use client";

import { useState, useCallback } from "react";
import type { ChatMessage, ChatSettings, TutorResponse } from "@/types/chat";

type ApiResponse =
  | { ok: true; data: TutorResponse }
  | { ok: false; error: string; message: string };

export function useChat(settings: ChatSettings) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      setError(null);

      // 1. Optimistically add user message
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: content.trim(),
        createdAt: new Date(),
      };

      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setIsLoading(true);

      try {
        // 2. Send full history to API so Gemini has context
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            settings,
            messages: nextMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const json: ApiResponse = await res.json();

        if (!json.ok) {
          setError(json.message || "Something went wrong");
          return;
        }

        // 3. Add the tutor's response
        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: json.data.reply,
          tutorData: json.data,
          createdAt: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Network error");
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading, settings]
  );

  // Kick off the conversation with a silent "start" trigger
  const startConversation = useCallback(async () => {
    if (messages.length > 0) return;
    await sendMessage("Hello, let's start!");
  }, [messages.length, sendMessage]);

  const reset = useCallback(() => {
    setMessages([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return { messages, isLoading, error, sendMessage, startConversation, reset };
}