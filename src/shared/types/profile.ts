// src/shared/types/profile.ts
import type { ProficiencyLevel } from "./chat";

export type ThemeColor =
  | "violet"
  | "blue"
  | "teal"
  | "emerald"
  | "rose"
  | "orange"
  | "amber"
  | "slate";

export interface Profile {
  id: string;
  displayName: string | null;
  avatarUrl: string | null;
  onboardingCompleted: boolean;
  defaultTargetLanguageCode: string;
  defaultNativeLanguageCode: string;
  defaultLevel: ProficiencyLevel;
  theme: ThemeColor;
  createdAt: string;
  updatedAt: string;
}

// Matches the DB shape (snake_case) — internal helper
export interface ProfileRow {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  default_target_language_code: string;
  default_native_language_code: string;
  default_level: ProficiencyLevel;
  theme: ThemeColor;
  created_at: string;
  updated_at: string;
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    onboardingCompleted: row.onboarding_completed,
    defaultTargetLanguageCode: row.default_target_language_code,
    defaultNativeLanguageCode: row.default_native_language_code,
    defaultLevel: row.default_level,
    theme: row.theme,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}