// src/app/login/page.tsx
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

function LoginInner() {
  const params = useSearchParams();
  const nextPath = params.get("next") ?? "/";
  const hasError = params.get("error");
  const [loading, setLoading] = useState(false);

  const signInWithGoogle = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="text-4xl">🗣️</span>
            <div>
              <CardTitle className="text-3xl">Welcome to Yapster</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Sign in to save your conversations and track your progress
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {hasError && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 p-3 rounded-lg">
              Login failed. Please try again.
            </p>
          )}

          <Button
            className="w-full"
            size="lg"
            onClick={signInWithGoogle}
            disabled={loading}
          >
            {loading ? "Redirecting..." : "Continue with Google"}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            By signing in, you agree to let Yapster save your chat history.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <LoginInner />
    </Suspense>
  );
}