// src/lib/languages.ts
import type { Language } from "@/shared/types/chat";

export const LANGUAGES: Language[] = [
  { code: "es", name: "Spanish",    nativeName: "Español",    flag: "🇪🇸" },
  { code: "fr", name: "French",     nativeName: "Français",   flag: "🇫🇷" },
  { code: "de", name: "German",     nativeName: "Deutsch",    flag: "🇩🇪" },
  { code: "it", name: "Italian",    nativeName: "Italiano",   flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", nativeName: "Português",  flag: "🇵🇹" },
  { code: "ja", name: "Japanese",   nativeName: "日本語",       flag: "🇯🇵" },
  { code: "ko", name: "Korean",     nativeName: "한국어",       flag: "🇰🇷" },
  { code: "zh", name: "Chinese",    nativeName: "中文",         flag: "🇨🇳" },
  { code: "hi", name: "Hindi",      nativeName: "हिन्दी",        flag: "🇮🇳" },
  { code: "ar", name: "Arabic",     nativeName: "العربية",     flag: "🇸🇦" },
  { code: "en", name: "English",    nativeName: "English",    flag: "🇬🇧" },
];

export function getLanguageByCode(code: string): Language | undefined {
  return LANGUAGES.find((l) => l.code === code);
}