// src/app/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { LANGUAGES } from "@/shared/constants/languages";
import type {
  ProficiencyLevel,
  Scenario,
} from "@/shared/types/chat";
import { UserMenu } from "@/features/auth/components/user-menu";

const LEVELS: {
  value: ProficiencyLevel;
  label: string;
}[] = [
  {
    value: "A1",
    label: "A1 — Beginner",
  },
  {
    value: "A2",
    label: "A2 — Elementary",
  },
  {
    value: "B1",
    label: "B1 — Intermediate",
  },
  {
    value: "B2",
    label: "B2 — Upper Intermediate",
  },
  {
    value: "C1",
    label: "C1 — Advanced",
  },
  {
    value: "C2",
    label: "C2 — Mastery",
  },
];

const SCENARIOS: {
  value: Scenario;
  label: string;
  emoji: string;
}[] = [
  {
    value: "free_chat",
    label: "Free Chat",
    emoji: "💬",
  },
  {
    value: "cafe",
    label: "At a Café",
    emoji: "☕",
  },
  {
    value: "job_interview",
    label: "Job Interview",
    emoji: "💼",
  },
  {
    value: "travel",
    label: "Traveling",
    emoji: "✈️",
  },
  {
    value: "shopping",
    label: "Shopping",
    emoji: "🛍️",
  },
  {
    value: "making_friends",
    label: "Making Friends",
    emoji: "🤝",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [targetCode, setTargetCode] =
    useState("es");
  const [nativeCode, setNativeCode] =
    useState("en");
  const [level, setLevel] =
    useState<ProficiencyLevel>("A2");
  const [scenario, setScenario] =
    useState<Scenario>("free_chat");

  const handleStart = () => {
    const params = new URLSearchParams({
      target: targetCode,
      native: nativeCode,
      level,
      scenario,
    });
    router.push(
      `/chat?${params.toString()}`,
    );
  };

  const canStart =
    targetCode !== nativeCode;

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4 relative">
      <div className="absolute top-4 right-4">
        <UserMenu />
      </div>

      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="text-4xl">
              🗣️
            </span>
            <div>
              <CardTitle className="text-3xl">
                Yapster
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Your AI language
                conversation partner
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Target language */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              I want to learn
            </label>
            <Select
              value={targetCode}
              onValueChange={
                setTargetCode
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map(
                  (lang) => (
                    <SelectItem
                      key={lang.code}
                      value={lang.code}
                    >
                      {lang.flag}{" "}
                      {lang.name} (
                      {lang.nativeName})
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Native language */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              My native language (for
              explanations)
            </label>
            <Select
              value={nativeCode}
              onValueChange={
                setNativeCode
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map(
                  (lang) => (
                    <SelectItem
                      key={lang.code}
                      value={lang.code}
                    >
                      {lang.flag}{" "}
                      {lang.name}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
            {!canStart && (
              <p className="text-xs text-red-500">
                Target and native
                languages must be
                different.
              </p>
            )}
          </div>

          {/* Level */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              My level
            </label>
            <Select
              value={level}
              onValueChange={(v) =>
                setLevel(
                  v as ProficiencyLevel,
                )
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem
                    key={l.value}
                    value={l.value}
                  >
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Scenario */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Practice scenario
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SCENARIOS.map((s) => (
                <button
                  key={s.value}
                  onClick={() =>
                    setScenario(s.value)
                  }
                  className={`p-3 rounded-lg border text-sm text-left transition-colors ${
                    scenario === s.value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="text-xl mb-1">
                    {s.emoji}
                  </div>
                  <div className="font-medium">
                    {s.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <Button
            size="lg"
            className="w-full"
            disabled={!canStart}
            onClick={handleStart}
          >
            Start yapping →
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
