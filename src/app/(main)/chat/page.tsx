// src/app/chat/page.tsx
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  Suspense,
} from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import { Button } from "@/shared/components/ui/button";
import { MessageBubble } from "@/features/chat/components/message-bubble";
import { ChatInput } from "@/features/chat/components/chat-input";
import { useChat } from "@/features/chat/hooks/use-chat";
import { useSpeechSynthesis } from "@/features/voice/hooks/use-speech-synthesis";
import { getLanguageByCode } from "@/shared/constants/languages";
import type {
  ChatSettings,
  ProficiencyLevel,
  Scenario,
} from "@/shared/types/chat";
import { VoicePicker } from "@/features/voice/components/voice-picker";
import { UserMenu } from "@/features/auth/components/user-menu";

function ChatPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const scrollRef =
    useRef<HTMLDivElement>(null);
  const [voiceURI, setVoiceURI] =
    useState<string | null>(null);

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

  // Auto-speak toggle + speech synthesis
  const [autoSpeak, setAutoSpeak] =
    useState(false);
  const { speak } =
    useSpeechSynthesis();
  const lastSpokenIdRef = useRef<
    string | null
  >(null);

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

  useEffect(() => {
    if (!autoSpeak || !settings) return;
    const lastMsg =
      messages[messages.length - 1];
    if (
      lastMsg &&
      lastMsg.role === "assistant" &&
      lastMsg.id !==
        lastSpokenIdRef.current
    ) {
      lastSpokenIdRef.current =
        lastMsg.id;
      speak(lastMsg.content, {
        lang: settings.targetLanguage
          .code,
        rate: 0.95,
        preferredVoiceURI: voiceURI,
      });
    }
  }, [
    messages,
    autoSpeak,
    settings,
    speak,
    voiceURI,
  ]);

  // Guard: missing settings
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

        <div className="flex items-center gap-2">
          <VoicePicker 
            languageCode={settings.targetLanguage.code}
            selectedVoiceURI={voiceURI}
            onVoiceChange={setVoiceURI}
          />
          <Button
            variant={
              autoSpeak
                ? "default"
                : "ghost"
            }
            size="sm"
            onClick={() =>
              setAutoSpeak((v) => !v)
            }
            title={
              autoSpeak
                ? "Disable auto-speak"
                : "Auto-speak the tutor's replies"
            }
          >
            {autoSpeak
              ? "🔊 Auto"
              : "🔇 Auto"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              router.push("/")
            }
          >
            ← New
          </Button>
          <UserMenu/>
        </div>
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
              targetLanguage={
                settings.targetLanguage
              }
              voiceURI={voiceURI}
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
          // voiceMode="fill"  // ← uncomment if you'd rather review transcripts before sending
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
