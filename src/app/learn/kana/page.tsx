"use client";

import { AppShell } from "@/components/app-shell";
import { KanaTrainer } from "@/components/kana-trainer";
import { supabase } from "@/lib/client";
import { env } from "@/lib/env";

export default function KanaPage() {
  const configured = env.NEXT_PUBLIC_SUPABASE_URL !== "https://example.supabase.co" &&
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "local-dev-anon-key";
  const saveGate = async () => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return "Sign in using onboarding before saving your Kana gate.";
    const { error } = await supabase.from("profiles").upsert({ id: user.id, kana_mastered: true, display_name: "Learner" });
    return error ? "Could not save your Kana gate. Please try again." : "Kana gate saved. JLPT tracks unlocked.";
  };

  return (
    <AppShell title="Kana Foundation">
      <KanaTrainer saveGate={configured ? saveGate : undefined} />
    </AppShell>
  );
}
