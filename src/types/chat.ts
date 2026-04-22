// src/types/chat.ts

export type Language = {
  code: string;        // e.g. "es", "fr", "ja"
  name: string;        // e.g. "Spanish", "French", "Japanese"
  nativeName: string;  // e.g. "Español", "Français", "日本語"
  flag: string;        // emoji flag
};

export type ProficiencyLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type Scenario =
  | "free_chat"
  | "cafe"
  | "job_interview"
  | "travel"
  | "shopping"
  | "making_friends";

export type ChatSettings = {
  targetLanguage: Language;
  nativeLanguage: Language;  // user's native language, for explanations
  level: ProficiencyLevel;
  scenario: Scenario;
};

// What Gemini returns for each AI turn (structured output)
export type TutorResponse = {
  reply: string;                    // the AI's conversational reply in target language
  replyRomanization?:string;
  translation?: string;             // translation in user's native language
  corrections?: Correction[];       // corrections to user's last message
  vocabTips?: VocabTip[];          // useful words/phrases from this exchange
  pronunciationTips?: PronunciationTip[];
};

export type Correction = {
  original: string;       // what user wrote
  corrected: string;      // natural version
  explanation: string;    // why, in user's native language
};

export type VocabTip = {
  word: string;           // word/phrase in target language
  meaning: string;        // meaning in user's native language
  romanization?: string;
  pronunciation?:string;
  example?: string;       // example usage
};

// Messages as they flow through the chat
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;              // for assistant, this is the `reply` field
  tutorData?: TutorResponse;    // only on assistant messages
  createdAt: Date;
};

export type PronunciationTip = {
  word: string;
  romanization?: string;
  pronunciation?:string;
  note?:string;
}

