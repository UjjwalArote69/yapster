/* eslint-disable react-hooks/set-state-in-effect */
// src/components/chat/voice-picker.tsx
"use client";

import {
  useEffect,
  useState,
} from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useSpeechSynthesis } from "@/features/voice/hooks/use-speech-synthesis";

interface Props {
  languageCode: string;
  selectedVoiceURI: string | null;
  onVoiceChange: (
    uri: string | null,
  ) => void;
}

export function VoicePicker({
  languageCode,
  selectedVoiceURI,
  onVoiceChange,
}: Props) {
  const { voices, speak } =
    useSpeechSynthesis();
  const [
    availableVoices,
    setAvailableVoices,
  ] = useState<SpeechSynthesisVoice[]>(
    [],
  );
  // Filter voices to just this language, keep best-looking names first
  useEffect(() => {
    const filtered = voices
      .filter((v) =>
        v.lang
          .toLowerCase()
          .startsWith(
            languageCode
              .slice(0, 2)
              .toLowerCase(),
          ),
      )
      .sort((a, b) => {
        const aScore =
          /online|neural|natural|google/i.test(
            a.name,
          )
            ? 1
            : 0;
        const bScore =
          /online|neural|natural|google/i.test(
            b.name,
          )
            ? 1
            : 0;
        return bScore - aScore;
      });
    setAvailableVoices(filtered);
  }, [voices, languageCode]);

  if (availableVoices.length === 0)
    return null;

  const handleChange = (
    uri: string,
  ) => {
    const value =
      uri === "auto" ? null : uri;
    onVoiceChange(value);
    // Preview the voice immediately when user picks one
    const voice = availableVoices.find(
      (v) => v.voiceURI === uri,
    );
    if (voice) {
      const preview = getPreviewText(
        languageCode,
      );
      const utterance =
        new SpeechSynthesisUtterance(
          preview,
        );
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(
        utterance,
      );
    }
  };

  return (
    <Select
      value={selectedVoiceURI ?? "auto"}
      onValueChange={handleChange}
    >
      <SelectTrigger className="h-8 text-xs w-45">
        <SelectValue placeholder="Voice" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="auto">
          Auto (best available)
        </SelectItem>
        {availableVoices.map((v) => (
          <SelectItem
            key={v.voiceURI}
            value={v.voiceURI}
          >
            {v.name} ({v.lang})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Short preview phrase per language so users can compare voices
function getPreviewText(
  lang: string,
): string {
  const previews: Record<
    string,
    string
  > = {
    de: "Guten Tag, ich bin dein Sprachlehrer.",
    es: "Hola, soy tu profesor de idiomas.",
    fr: "Bonjour, je suis votre professeur.",
    it: "Ciao, sono il tuo insegnante.",
    pt: "Olá, sou seu professor.",
    ja: "こんにちは、私はあなたの先生です。",
    ko: "안녕하세요, 저는 당신의 선생님입니다.",
    zh: "你好，我是你的老师。",
    hi: "नमस्ते, मैं आपका शिक्षक हूँ।",
    ar: "مرحبا، أنا معلمك.",
    en: "Hello, I am your language tutor.",
  };
  return previews[lang] ?? "Hello!";
}
