// src/components/chat/message-bubble.tsx
"use client";

import { Badge } from "@/shared/components/ui/badge";
import { Card } from "@/shared/components/ui/card";
import { SpeakButton } from "@/features/voice/components/speak-button";
import type { ChatMessage, Language } from "@/shared/types/chat";

interface Props {
  message: ChatMessage;
  targetLanguage: Language;
  voiceURI?: string | null;
}

export function MessageBubble({ message, targetLanguage, voiceURI }: Props) {
 
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-4 py-2">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  const data = message.tutorData;

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] space-y-2">
        {/* Main reply */}
        <div className="rounded-2xl rounded-bl-md bg-muted px-4 py-2">
          <div className="flex items-start gap-2">
            <p className="whitespace-pre-wrap flex-1">{message.content}</p>
            <SpeakButton text={message.content} lang={targetLanguage.code} />
          </div>

          {/* Romanization */}
          {data?.replyRomanization && (
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              {data.replyRomanization}
            </p>
          )}

          {/* Translation */}
          {data?.translation && (
            <p className="text-xs text-muted-foreground mt-2 italic">
              {data.translation}
            </p>
          )}
        </div>

        {/* Pronunciation tips — speak each tricky word */}
        {data?.pronunciationTips && data.pronunciationTips.length > 0 && (
          <Card className="p-3 bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-900">
            <div className="flex items-center gap-2 mb-2">
              <span>🔊</span>
              <Badge variant="outline" className="text-xs">
                How to say it
              </Badge>
            </div>
            <div className="space-y-2">
              {data.pronunciationTips.map((p, i) => (
                <div key={i} className="text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{p.word}</span>
                    <SpeakButton text={p.word} lang={targetLanguage.code} rate={0.75} />
                    {p.romanization && (
                      <span className="text-muted-foreground font-mono text-xs">
                        ({p.romanization})
                      </span>
                    )}
                    <span className="text-muted-foreground">→</span>
                    <span className="font-mono text-purple-700 dark:text-purple-300">
                      {p.pronunciation}
                    </span>
                  </div>
                  {p.note && (
                    <p className="text-xs text-muted-foreground mt-1">{p.note}</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Corrections — speak the corrected version */}
        {data?.corrections && data.corrections.length > 0 && (
          <Card className="p-3 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900">
            <div className="flex items-center gap-2 mb-2">
              <span>✏️</span>
              <Badge variant="outline" className="text-xs">
                Corrections
              </Badge>
            </div>
            <div className="space-y-2">
              {data.corrections.map((c, i) => (
                <div key={i} className="text-sm">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="line-through text-red-600 dark:text-red-400">
                      {c.original}
                    </span>
                    <span>→</span>
                    <span className="text-green-700 dark:text-green-400 font-medium">
                      {c.corrected}
                    </span>
                    <SpeakButton text={c.corrected} lang={targetLanguage.code} rate={0.85} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {c.explanation}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Vocab tips — speak each vocab word */}
        {data?.vocabTips && data.vocabTips.length > 0 && (
          <Card className="p-3 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900">
            <div className="flex items-center gap-2 mb-2">
              <span>📚</span>
              <Badge variant="outline" className="text-xs">
                Vocab
              </Badge>
            </div>
            <div className="space-y-2">
              {data.vocabTips.map((v, i) => (
                <div key={i} className="text-sm">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{v.word}</span>
                    <SpeakButton text={v.word} lang={targetLanguage.code} rate={0.8} />
                    {v.romanization && (
                      <span className="text-muted-foreground font-mono text-xs">
                        ({v.romanization})
                      </span>
                    )}
                    {v.pronunciation && (
                      <span className="font-mono text-blue-700 dark:text-blue-300 text-xs">
                        [{v.pronunciation}]
                      </span>
                    )}
                    <span className="text-muted-foreground">— {v.meaning}</span>
                  </div>
                  {v.example && (
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-muted-foreground italic">
                        e.g. {v.example}
                      </p>
                      <SpeakButton text={v.example} lang={targetLanguage.code} rate={0.85} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}