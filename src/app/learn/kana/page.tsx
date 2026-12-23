"use client";

import { useState, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import { addCorrectKana, checkKanaAnswer, kanaCards, type KanaMode } from "@/lib/kana-practice";
import { supabase } from "@/lib/client";
import { env } from "@/lib/env";

export default function KanaPage() {
  const [mode, setMode] = useState<KanaMode>("hiragana");
  const [positions, setPositions] = useState({ hiragana: 0, katakana: 0 });
  const [answer, setAnswer] = useState("");
  const [correct, setCorrect] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const cards = kanaCards(mode);
  const current = cards[positions[mode] % cards.length].kana;
  const thresholdReached = correct.length >= 20;
  const configured = env.NEXT_PUBLIC_SUPABASE_URL !== "https://example.supabase.co" &&
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "local-dev-anon-key";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!answer.trim()) return;
    const result = checkKanaAnswer(current, answer);
    setCorrect((previous) => addCorrectKana(previous, current, answer));
    setFeedback(result.correct ? `Correct: ${current} = ${result.expected}.` : `Try again: ${current} = ${result.expected}.`);
    setPositions((previous) => ({ ...previous, [mode]: previous[mode] + 1 }));
    setAnswer("");
  };

  const save = async () => {
    if (saving || !thresholdReached) return;
    if (!configured) {
      setSaveStatus("Practice is local-only. Configure Supabase to save your Kana gate.");
      return;
    }
    setSaving(true);
    setSaveStatus("");
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setSaveStatus("Sign in using onboarding before saving your Kana gate.");
        return;
      }
      const { error } = await supabase.from("profiles").upsert({ id: user.id, kana_mastered: true, display_name: "Learner" });
      setSaveStatus(error ? "Could not save your Kana gate. Please try again." : "Kana gate saved. JLPT tracks unlocked.");
    } catch {
      setSaveStatus("Could not save your Kana gate. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell title="Kana Foundation">
      <section className="card p-4 space-y-3">
        <div className="flex gap-2" aria-label="Kana script">
          {(["hiragana", "katakana"] as const).map((script) => (
            <button key={script} aria-pressed={mode === script} className="rounded-lg border px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white"
              onClick={() => { setMode(script); setAnswer(""); setFeedback(""); }}>
              {script === "hiragana" ? "Hiragana" : "Katakana"}
            </button>
          ))}
        </div>
        <p className="text-sm">Practice all 46 basic characters in each script. Answer 20 distinct characters correctly to qualify for the Kana gate.</p>
        <p className="text-5xl font-bold" lang="ja" data-testid="current-kana">{current}</p>
        <form className="flex flex-wrap items-end gap-2" onSubmit={submit}>
          <label className="grid gap-1 text-sm" htmlFor="kana-answer">Romaji
            <input id="kana-answer" className="rounded-lg border p-2" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type romaji" autoComplete="off" />
          </label>
          <button type="submit" disabled={!answer.trim()} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">Check</button>
        </form>
        <p role="status">{feedback}</p>
        <p>Score: {correct.length} / 92</p>
        <p className={thresholdReached ? "text-green-600" : "text-amber-600"}>{thresholdReached ? "Kana practice target reached" : "Keep training to unlock"}</p>
        {thresholdReached ? (
          <button className="rounded-lg border px-3 py-2 disabled:opacity-50" disabled={saving} onClick={save}>
            {saving ? "Saving…" : "Mark Kana Gate as Completed"}
          </button>
        ) : null}
        {saveStatus ? <p role="status" className="text-sm">{saveStatus}</p> : null}
        {!configured ? <p className="text-sm">No account required for practice. Progress is not persisted in this demo.</p> : null}
      </section>
    </AppShell>
  );
}
