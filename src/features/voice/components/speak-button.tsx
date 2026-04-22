// src/components/chat/speak-button.tsx
"use client";

import { useSpeechSynthesis } from "@/features/voice/hooks/use-speech-synthesis";
import { Button } from "@/shared/components/ui/button";
interface Props {
  text: string;
  lang: string;
  rate?: number;
  size?: "sm" | "default";
  variant?: "ghost" | "outline";
  voiceURI?: string | null;
}

export function SpeakButton({
  text,
  lang,
  rate = 0.95,
  size = "sm",
  variant = "ghost",
  voiceURI,
}: Props) {
  const { speak, stop, state, isSupported } = useSpeechSynthesis();
  const isSpeaking = state === "speaking";

  if (!isSupported) return null;

  const handleClick = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(text, { lang, rate, preferredVoiceURI: voiceURI });
    }
  };

  return (
    <Button
      variant={variant}
      size={size === "sm" ? "icon" : "default"}
      onClick={handleClick}
      className={size === "sm" ? "h-7 w-7" : ""}
      aria-label={isSpeaking ? "Stop speaking" : "Play audio"}
      title={isSpeaking ? "Stop" : "Hear pronunciation"}
    >
      {isSpeaking ? "⏹" : "🔊"}
    </Button>
  );
}