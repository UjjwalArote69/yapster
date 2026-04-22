// src/app/api/transcribe/route.ts
import Groq from "groq-sdk";
import { NextRequest } from "next/server";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Map our language codes to ISO-639-1 codes Whisper expects
const LANGUAGE_MAP: Record<string, string> = {
    es: "es", fr: "fr", de: "de", it: "it", pt: "pt",
    ja: "ja", ko: "ko", zh: "zh", hi: "hi", ar: "ar", en: "en",
};

export async function POST(req: NextRequest) {

    try {
        if (!process.env.GROQ_API_KEY) {
            return Response.json(
                { ok: false, error: "config", message: "Groq API key not configured." },
                { status: 500 }
            );
        }

        const formData = await req.formData();
        const audioFile = formData.get("audio") as File | null;
        const languageCode = formData.get("language") as string | null;

        if (!audioFile) {
            return Response.json(
                { ok: false, error: "missing_audio", message: "No audio file provided." },
                { status: 400 }
            );
        }

        // Basic size guard — Whisper can handle up to ~25MB, but we want to limit
        // how much users can upload. 10MB is ~10 minutes of compressed audio, plenty.
        if (audioFile.size > 10 * 1024 * 1024) {
            return Response.json(
                { ok: false, error: "too_large", message: "Audio file too large (max 10MB)." },
                { status: 413 }
            );
        }

        // Call Groq's Whisper endpoint
        const transcription = await groq.audio.transcriptions.create({
            file: audioFile,
            model: "whisper-large-v3-turbo", // fastest + cheapest + most accurate
            language: languageCode ? LANGUAGE_MAP[languageCode] : undefined,
            response_format: "json",
            // Low temperature = less creative, more literal transcription
            temperature: 0,
        });

        return Response.json({
            ok: true,
            text: transcription.text.trim(),
        });
    } catch (error) {
        console.error("Transcribe API error:", error);
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("rate") || message.includes("429")) {
            return Response.json(
                { ok: false, error: "rate_limited", message: "Hit Groq's rate limit. Wait a moment." },
                { status: 429 }
            );
        }

        return Response.json(
            { ok: false, error: "server_error", message },
            { status: 500 }
        );
    }
}