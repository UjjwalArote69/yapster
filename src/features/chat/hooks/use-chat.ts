// src/lib/use-chat.ts
"use client";

import { useState, useCallback, useRef } from "react";
import type { ChatMessage, ChatSettings, TutorResponse } from "@/shared/types/chat";

type ApiResponse =
  | { ok: true; data: TutorResponse; conversationId: string }
  | { ok: false; error: string; message: string };

export function useChat(
  settings: ChatSettings,
  initialConversationId?: string,
  initialMessages?: ChatMessage[]
) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages ?? []);
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastSendRef = useRef<number>(0);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const now = Date.now();
      if (now - lastSendRef.current < 1500) {
        setError("Slow down — one message at a time.");
        return;
      }
      lastSendRef.current = now;

      setError(null);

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
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            settings,
            conversationId,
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

        // Remember the conversation ID so subsequent sends append to it
        if (!conversationId) {
          setConversationId(json.conversationId);
        }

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
    [messages, isLoading, settings, conversationId]
  );

  const startConversation = useCallback(async () => {
    if (messages.length > 0) return;
    await sendMessage("Hello, let's start!");
  }, [messages.length, sendMessage]);

  const reset = useCallback(() => {
    setMessages([]);
    setConversationId(undefined);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    messages,
    conversationId,
    isLoading,
    error,
    sendMessage,
    startConversation,
    reset,
  };
}