// src/app/chat/page.tsx
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  Suspense,
} from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "@/components/chat/message-bubble";
import { ChatInput } from "@/components/chat/chat-input";
import { useChat } from "@/lib/use-chat";
import { getLanguageByCode } from "@/lib/languages";
import type {
  ChatSettings,
  ProficiencyLevel,
  Scenario,
} from "@/types/chat";

function ChatPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const scrollRef =
    useRef<HTMLDivElement>(null);

  // Build settings from URL params
  const settings =
    useMemo<ChatSettings | null>(() => {
      const target = getLanguageByCode(
        params.get("target") ?? "",
      );
      const native = getLanguageByCode(
        params.get("native") ?? "",
      );
      const level = params.get(
        "level",
      ) as ProficiencyLevel | null;
      const scenario = params.get(
        "scenario",
      ) as Scenario | null;

      if (
        !target ||
        !native ||
        !level ||
        !scenario
      )
        return null;
      return {
        targetLanguage: target,
        nativeLanguage: native,
        level,
        scenario,
      };
    }, [params]);

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    startConversation,
  } = useChat(
    settings ?? {
      targetLanguage:
        getLanguageByCode("es")!,
      nativeLanguage:
        getLanguageByCode("en")!,
      level: "A2",
      scenario: "free_chat",
    },
  );

  // Auto-start the conversation when page loads
  useEffect(() => {
    if (
      settings &&
      messages.length === 0 &&
      !isLoading
    ) {
      startConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop =
        scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (!settings) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <p className="text-muted-foreground">
            Missing conversation
            settings.
          </p>
          <Button
            onClick={() =>
              router.push("/")
            }
          >
            Start a new conversation
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">
            {
              settings.targetLanguage
                .flag
            }
          </span>
          <div>
            <h1 className="font-semibold">
              {
                settings.targetLanguage
                  .name
              }{" "}
              — {settings.level}
            </h1>
            <p className="text-xs text-muted-foreground capitalize">
              {settings.scenario.replace(
                "_",
                " ",
              )}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            router.push("/")
          }
        >
          ← New
        </Button>
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
      >
        <div className="max-w-3xl mx-auto p-4 space-y-4">
          {messages.length === 0 &&
            !isLoading && (
              <p className="text-center text-sm text-muted-foreground py-8">
                Starting conversation...
              </p>
            )}

          {messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
            />
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2">
                <div className="flex gap-1">
                  <span
                    className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                    style={{
                      animationDelay:
                        "0ms",
                    }}
                  />
                  <span
                    className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                    style={{
                      animationDelay:
                        "150ms",
                    }}
                  />
                  <span
                    className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                    style={{
                      animationDelay:
                        "300ms",
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="text-center">
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 rounded-lg p-3 inline-block">
                {error}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="max-w-3xl w-full mx-auto">
        <ChatInput
          onSend={sendMessage}
          disabled={isLoading}
          placeholder={`Reply in ${settings.targetLanguage.name}...`}
          targetLanguage={
            settings.targetLanguage
          }
          voiceMode="fill"
        />
      </div>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center">
          Loading...
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
