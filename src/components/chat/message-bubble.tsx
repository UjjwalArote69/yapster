// src/components/chat/message-bubble.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ChatMessage } from "@/types/chat";

interface Props {
  message: ChatMessage;
}

export function MessageBubble({ message }: Props) {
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
          <p className="whitespace-pre-wrap">{message.content}</p>

          {/* Romanization for non-Latin scripts */}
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

        {/* Pronunciation tips for tricky words in the reply */}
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
                  <p>
                    <span className="font-semibold">{p.word}</span>
                    {p.romanization && (
                      <span className="text-muted-foreground ml-1 font-mono text-xs">
                        ({p.romanization})
                      </span>
                    )}
                    {" → "}
                    <span className="font-mono text-purple-700 dark:text-purple-300">
                      {p.pronunciation}
                    </span>
                  </p>
                  {p.note && (
                    <p className="text-xs text-muted-foreground mt-1">{p.note}</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Corrections */}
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
                  <p>
                    <span className="line-through text-red-600 dark:text-red-400">
                      {c.original}
                    </span>
                    {" → "}
                    <span className="text-green-700 dark:text-green-400 font-medium">
                      {c.corrected}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {c.explanation}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Vocab tips with pronunciation */}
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
                  <p>
                    <span className="font-semibold">{v.word}</span>
                    {v.romanization && (
                      <span className="text-muted-foreground ml-1 font-mono text-xs">
                        ({v.romanization})
                      </span>
                    )}
                    {v.pronunciation && (
                      <span className="font-mono text-blue-700 dark:text-blue-300 ml-2 text-xs">
                        [{v.pronunciation}]
                      </span>
                    )}
                    {" — "}
                    <span className="text-muted-foreground">{v.meaning}</span>
                  </p>
                  {v.example && (
                    <p className="text-xs text-muted-foreground italic mt-1">
                      e.g. {v.example}
                    </p>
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