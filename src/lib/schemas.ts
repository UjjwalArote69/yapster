// src/lib/schemas.ts
import { z } from "zod";

export const correctionSchema = z.object({
  original: z.string(),
  corrected: z.string(),
  explanation: z.string(),
});

export const vocabTipSchema = z.object({
  word: z.string(),
  romanization: z.string().optional(),
  pronunciation: z.string().optional(),
  meaning: z.string(),
  example: z.string().optional(),
});

export const pronunciationTipSchema = z.object({
  word: z.string(),
  romanization: z.string().optional(),
  pronunciation: z.string(),
  note: z.string().optional(),
});

export const tutorResponseSchema = z.object({
  reply: z.string().min(1),
  replyRomanization: z.string().optional(),
  translation: z.string().optional(),
  corrections: z.array(correctionSchema).default([]),
  vocabTips: z.array(vocabTipSchema).default([]),
  pronunciationTips: z.array(pronunciationTipSchema).default([]),
});

export type TutorResponseValidated = z.infer<typeof tutorResponseSchema>;