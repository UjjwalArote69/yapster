// src/components/chat/voice-input-button.tsx
"use client";

import { useCallback, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { useAudioRecorder } from "@/features/voice/hooks/use-audio-recorder";
import type { Language } from "@/shared/types/chat";

interface Props {
  targetLanguage: Language;
  onTranscription: (text: string) => void;
  disabled?: boolean;
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VoiceInputButton({
  targetLanguage,
  onTranscription,
  disabled,
}: Props) {
  const { state, error, duration, start, stop, cancel, setIdle } =
    useAudioRecorder();
  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  const handleStop = useCallback(async () => {
    setTranscribeError(null);
    const blob = await stop();
    if (!blob) {
      setIdle();
      return;
    }

    try {
      const formData = new FormData();
      // Whisper needs a filename with an extension to pick the right decoder
      const extension = blob.type.includes("webm") ? "webm"
        : blob.type.includes("ogg") ? "ogg"
        : blob.type.includes("mp4") ? "mp4"
        : "webm";
      formData.append("audio", blob, `recording.${extension}`);
      formData.append("language", targetLanguage.code);

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!json.ok) {
        setTranscribeError(json.message || "Transcription failed");
        setIdle();
        return;
      }

      const text = (json.text ?? "").trim();
      if (!text) {
        setTranscribeError("Didn't catch that — try speaking a bit longer.");
        setIdle();
        return;
      }

      onTranscription(text);
      setIdle();
    } catch (err) {
      console.error("Transcription fetch failed:", err);
      setTranscribeError("Network error. Check your connection.");
      setIdle();
    }
  }, [stop, setIdle, targetLanguage.code, onTranscription]);

  // ─── IDLE state — show mic button ───
  if (state === "idle" || state === "requesting") {
    return (
      <div className="flex flex-col items-end">
        <Button
          variant="outline"
          size="icon"
          onClick={start}
          disabled={disabled || state === "requesting"}
          title={`Record in ${targetLanguage.name}`}
          aria-label="Start recording"
        >
          🎤
        </Button>
        {transcribeError && (
          <p className="text-xs text-red-500 mt-1 max-w-[200px] text-right">
            {transcribeError}
          </p>
        )}
        {error && (
          <p className="text-xs text-red-500 mt-1 max-w-[200px] text-right">
            {error}
          </p>
        )}
      </div>
    );
  }

  // ─── RECORDING state — show stop + cancel + duration ───
  if (state === "recording") {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-md">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-xs font-mono text-red-700 dark:text-red-400">
            {formatDuration(duration)}
          </span>
        </div>
        <Button variant="outline" size="icon" onClick={cancel} title="Cancel">
          ✕
        </Button>
        <Button onClick={handleStop} title="Stop and transcribe">
          ✓
        </Button>
      </div>
    );
  }

  // ─── PROCESSING state — sending to Groq ───
  if (state === "processing") {
    return (
      <Button variant="outline" size="icon" disabled title="Transcribing...">
        <span className="animate-spin">⏳</span>
      </Button>
    );
  }

  // ─── ERROR state fallback ───
  return (
    <Button variant="outline" size="icon" onClick={setIdle} title="Try again">
      🎤
    </Button>
  );
}