// src/components/chat/chat-input.tsx
"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Textarea } from "@/shared/components/ui/textarea";
import { Button } from "@/shared/components/ui/button";
import { VoiceInputButton } from "@/features/voice/components/voice-input-button";
import type { Language } from "@/shared/types/chat";

interface Props {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
  targetLanguage: Language;
  /** How voice transcripts are handled. "send" = auto-send, "fill" = fill the input so user can edit first */
  voiceMode?: "send" | "fill";
}

export function ChatInput({
  onSend,
  disabled,
  placeholder,
  targetLanguage,
  voiceMode = "send",
}: Props) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleVoiceTranscript = (text: string) => {
    if (voiceMode === "send") {
      // Auto-send the transcript as a message
      onSend(text);
    } else {
      // Drop it into the input so the user can edit before sending
      setValue((prev) => (prev ? `${prev} ${text}` : text));
      textareaRef.current?.focus();
    }
  };

  return (
    <div className="flex items-end gap-2 p-3 border-t bg-background">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        placeholder={placeholder ?? "Type or hit 🎤 to speak..."}
        disabled={disabled}
        rows={1}
        className="resize-none min-h-[44px] max-h-40"
      />
      <VoiceInputButton
        targetLanguage={targetLanguage}
        onTranscription={handleVoiceTranscript}
        disabled={disabled}
      />
      <Button onClick={submit} disabled={disabled || !value.trim()}>
        Send
      </Button>
    </div>
  );
}