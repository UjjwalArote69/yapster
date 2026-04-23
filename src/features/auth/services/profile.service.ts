// src/features/auth/services/profile.service.ts
import { createClient } from "@/lib/supabase/server";
import { mapProfileRow, type Profile, type ProfileRow, type ThemeColor } from "@/shared/types/profile";
import type { ProficiencyLevel } from "@/shared/types/chat";
import type { SupabaseClient } from "@supabase/supabase-js";

export class ProfileService {
  constructor(private supabase: SupabaseClient) {}

  static async forCurrentUser() {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return { service: new ProfileService(supabase), user };
  }

  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await this.supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle<ProfileRow>();

    if (error) throw new Error(`Get profile failed: ${error.message}`);
    return data ? mapProfileRow(data) : null;
  }

  async completeOnboarding(
    userId: string,
    prefs: {
      targetLanguageCode: string;
      level: ProficiencyLevel;
      nativeLanguageCode?: string;
    }
  ): Promise<void> {
    const { error } = await this.supabase
      .from("profiles")
      .update({
        onboarding_completed: true,
        default_target_language_code: prefs.targetLanguageCode,
        default_native_language_code: prefs.nativeLanguageCode ?? "en",
        default_level: prefs.level,
      })
      .eq("id", userId);

    if (error) throw new Error(`Complete onboarding failed: ${error.message}`);
  }

  async updateTheme(userId: string, theme: ThemeColor): Promise<void> {
    const { error } = await this.supabase
      .from("profiles")
      .update({ theme })
      .eq("id", userId);

    if (error) throw new Error(`Update theme failed: ${error.message}`);
  }

  async updateDefaults(
    userId: string,
    prefs: {
      targetLanguageCode?: string;
      nativeLanguageCode?: string;
      level?: ProficiencyLevel;
    }
  ): Promise<void> {
    const updates: Record<string, unknown> = {};
    if (prefs.targetLanguageCode) updates.default_target_language_code = prefs.targetLanguageCode;
    if (prefs.nativeLanguageCode) updates.default_native_language_code = prefs.nativeLanguageCode;
    if (prefs.level) updates.default_level = prefs.level;

    if (Object.keys(updates).length === 0) return;

    const { error } = await this.supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId);

    if (error) throw new Error(`Update defaults failed: ${error.message}`);
  }
}