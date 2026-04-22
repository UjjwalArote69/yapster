// src/features/chat/services/chat.service.ts
import { createClient } from "@/lib/supabase/server";
import type { ChatSettings, TutorResponse } from "@/shared/types/chat";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * All database operations related to chats live here.
 * Route handlers call these functions — never query Supabase directly.
 */
export class ChatService {
  constructor(private supabase: SupabaseClient) {}

  static async forCurrentUser() {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return { service: new ChatService(supabase), user };
  }

  async createConversation(
    userId: string,
    settings: ChatSettings
  ): Promise<string> {
    const { data, error } = await this.supabase
      .from("conversations")
      .insert({
        user_id: userId,
        target_language_code: settings.targetLanguage.code,
        target_language_name: settings.targetLanguage.name,
        native_language_code: settings.nativeLanguage.code,
        native_language_name: settings.nativeLanguage.name,
        level: settings.level,
        scenario: settings.scenario,
        title: `${settings.targetLanguage.name} — ${settings.scenario.replace("_", " ")}`,
      })
      .select("id")
      .single();

    if (error || !data) throw new Error(`Create conversation failed: ${error?.message}`);
    return data.id;
  }

  async saveUserMessage(
    conversationId: string,
    userId: string,
    content: string
  ): Promise<void> {
    await this.supabase.from("messages").insert({
      conversation_id: conversationId,
      user_id: userId,
      role: "user",
      content,
    });
  }

  async saveAssistantMessage(
    conversationId: string,
    userId: string,
    response: TutorResponse
  ): Promise<void> {
    await this.supabase.from("messages").insert({
      conversation_id: conversationId,
      user_id: userId,
      role: "assistant",
      content: response.reply,
      tutor_data: response,
    });
  }

  async saveVocabItems(
    userId: string,
    conversationId: string,
    languageCode: string,
    response: TutorResponse
  ): Promise<void> {
    if (!response.vocabTips?.length) return;

    const rows = response.vocabTips.map((v) => ({
      user_id: userId,
      conversation_id: conversationId,
      target_language_code: languageCode,
      word: v.word,
      romanization: v.romanization ?? null,
      pronunciation: v.pronunciation ?? null,
      meaning: v.meaning,
      example: v.example ?? null,
    }));

    await this.supabase
      .from("vocab_items")
      .upsert(rows, {
        onConflict: "user_id,target_language_code,word",
        ignoreDuplicates: true,
      });
  }
}