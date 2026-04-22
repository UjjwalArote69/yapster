/* eslint-disable react-hooks/set-state-in-effect */
// src/lib/use-speech-synthesis.ts
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SpeakState = "idle" | "speaking" | "paused";

interface SpeakOptions {
    lang?: string;
    rate?: number;
    pitch?: number;
    volume?: number;
    /** If provided, use this specific voice instead of auto-picking */
    preferredVoiceURI?: string | null;
}

/**
 * Map our short language codes to the BCP-47 tags that SpeechSynthesis expects.
 * The API is forgiving — "es" often works — but being explicit improves voice
 * selection accuracy across browsers.
 */
const LANG_TAG_MAP: Record<string, string> = {
    es: "es-ES",
    fr: "fr-FR",
    de: "de-DE",
    it: "it-IT",
    pt: "pt-PT",
    ja: "ja-JP",
    ko: "ko-KR",
    zh: "zh-CN",
    hi: "hi-IN",
    ar: "ar-SA",
    en: "en-US",
};

export function useSpeechSynthesis() {
    const [state, setState] = useState<SpeakState>("idle");
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [isSupported, setIsSupported] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    // Detect support and load voices (voices load async on first page load)
    useEffect(() => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
            setIsSupported(false);
            return;
        }

        setIsSupported(true);

        const loadVoices = () => {
            const available = window.speechSynthesis.getVoices();
            if (available.length > 0) {
                setVoices(available);
            }
        };

        loadVoices();
        // Chrome fires this when voices finish loading
        window.speechSynthesis.onvoiceschanged = loadVoices;

        return () => {
            window.speechSynthesis.cancel();
            window.speechSynthesis.onvoiceschanged = null;
        };
    }, []);

    /**
      * Pick the best available voice for a language.
      *
      * Voices are scored by multiple signals and the highest-scoring one wins.
      * The heuristics here are based on real-world voice names across
      * Chrome (Google), Edge (Microsoft), Safari (Apple), and Firefox (OS defaults).
      */
    const pickVoice = useCallback(
        (lang: string): SpeechSynthesisVoice | null => {
            if (voices.length === 0) return null;

            const targetTag = (LANG_TAG_MAP[lang] ?? lang).toLowerCase();
            const shortCode = lang.slice(0, 2).toLowerCase();

            const candidates = voices.filter((v) =>
                v.lang.toLowerCase().startsWith(shortCode)
            );

            if (candidates.length === 0) return null;

            const scored = candidates.map((v) => {
                const name = v.name.toLowerCase();
                let score = 0;

                // Exact BCP-47 match is strongly preferred (e.g. de-DE over de-AT)
                if (v.lang.toLowerCase() === targetTag) score += 20;

                // --- High-quality voice markers (modern, neural, cloud-based) ---
                // Microsoft's "Online" voices on Edge are their neural TTS — excellent
                if (/online/i.test(name)) score += 25;
                // Explicit quality markers
                if (/neural/i.test(name)) score += 20;
                if (/natural/i.test(name)) score += 18;
                if (/enhanced|premium|wavenet/i.test(name)) score += 15;
                // Google's voices in Chrome (e.g. "Google Deutsch") are high quality
                if (/^google /i.test(name)) score += 18;
                // Microsoft named voices (e.g. "Microsoft Katja") are usually neural
                // but only on modern Edge — the "Desktop" variants are old SAPI
                if (/microsoft/i.test(name) && !/desktop/i.test(name)) score += 12;

                // --- Low-quality voice markers (avoid if possible) ---
                // Old SAPI5 voices on Windows — robotic
                if (/desktop/i.test(name)) score -= 15;
                // eSpeak is the Linux fallback — very robotic
                if (/espeak/i.test(name)) score -= 25;
                // "Compact" voices on iOS/macOS are the low-quality ones
                if (/compact/i.test(name)) score -= 10;

                // Local voices are faster to start but cloud voices sound better.
                // We intentionally do NOT reward localService here — cloud wins on quality.

                return { voice: v, score, name: v.name, lang: v.lang };
            });

            scored.sort((a, b) => b.score - a.score);

            // Uncomment temporarily to see what's getting picked and why:
            // console.log("Voice candidates for", lang, scored);

            return scored[0]?.voice ?? candidates[0] ?? null;
        },
        [voices]
    );

    const speak = useCallback(
        (text: string, options: SpeakOptions = {}) => {
            if (!isSupported || !text.trim()) return;

            setError(null);

            // Cancel anything already speaking
            window.speechSynthesis.cancel();

            const lang = options.lang ?? "en";
            // Before:
            // const voice = pickVoice(lang);

            // After:
            const voice = options.preferredVoiceURI
                ? voices.find((v) => v.voiceURI === options.preferredVoiceURI) ?? pickVoice(lang)
                : pickVoice(lang);
            const bcpTag = LANG_TAG_MAP[lang] ?? lang;

            // Split into sentences so longer replies have natural pauses.
            // Keeps the punctuation so the TTS voice intones correctly.
            const sentences = text
                .split(/(?<=[.!?。！？])\s+/)
                .map((s) => s.trim())
                .filter(Boolean);

            // Fallback: if no sentence boundaries, just use the whole text
            const parts = sentences.length > 0 ? sentences : [text];

            let currentIndex = 0;
            setState("speaking");

            const speakNext = () => {
                if (currentIndex >= parts.length) {
                    setState("idle");
                    currentUtteranceRef.current = null;
                    return;
                }

                const part = parts[currentIndex++];
                const utterance = new SpeechSynthesisUtterance(part);

                if (voice) utterance.voice = voice;
                utterance.lang = bcpTag;
                utterance.rate = options.rate ?? 1;
                utterance.pitch = options.pitch ?? 1;
                utterance.volume = options.volume ?? 1;

                utterance.onend = () => {
                    // Small gap between sentences feels more natural
                    if (currentIndex < parts.length) {
                        setTimeout(speakNext, 180);
                    } else {
                        setState("idle");
                        currentUtteranceRef.current = null;
                    }
                };

                utterance.onerror = (e) => {
                    if (e.error !== "interrupted" && e.error !== "canceled") {
                        console.warn("TTS error:", e.error);
                        setError(e.error);
                    }
                    setState("idle");
                    currentUtteranceRef.current = null;
                };

                currentUtteranceRef.current = utterance;
                window.speechSynthesis.speak(utterance);
            };

            speakNext();
        },
        [isSupported, pickVoice]
    );

    const stop = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.cancel();
        setState("idle");
        currentUtteranceRef.current = null;
    }, [isSupported]);

    return { speak, stop, state, isSupported, voices, error };
}