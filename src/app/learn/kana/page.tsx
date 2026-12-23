"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import { checkKanaAnswer, kanaCards, type KanaMode } from "@/lib/kana-practice";
import { decodeKanaProgress, emptyKanaProgress, missedInScript, recordKanaAnswer, type KanaProgress } from "@/lib/kana-progress";
import { emptyGuestSnapshot, getGuestSnapshot, noopSubscribe, subscribeGuestProgress, updateGuestProgress } from "@/lib/kana-guest-store";
import { supabase } from "@/lib/client";
import { env } from "@/lib/env";

export default function KanaPage() {
  const [mode, setMode] = useState<KanaMode>("hiragana");
  const [sessionProgress, setSessionProgress] = useState(emptyKanaProgress);
  const [reviewing, setReviewing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const configured = env.NEXT_PUBLIC_SUPABASE_URL !== "https://example.supabase.co" &&
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "local-dev-anon-key";
  const stored = useSyncExternalStore(
    configured ? noopSubscribe : subscribeGuestProgress,
    configured ? emptyGuestSnapshot : getGuestSnapshot,
    emptyGuestSnapshot,
  );
  const guestProgress = useMemo(() => decodeKanaProgress(stored), [stored]);
  const progress = configured ? sessionProgress : guestProgress;
  const updateProgress = (update: (previous: KanaProgress) => KanaProgress) => {
    if (configured) setSessionProgress(update);
    else updateGuestProgress(update);
  };

  const cards = kanaCards(mode);
  const missed = missedInScript(progress, mode);
  const current = reviewing ? missed[0] : cards[progress.positions[mode]].kana;
  const thresholdReached = progress.correct.length >= 20;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!current || !answer.trim()) return;
    const result = checkKanaAnswer(current, answer);
    updateProgress((previous) => recordKanaAnswer(previous, mode, current, answer, reviewing));
    setFeedback(result.correct ? `Correct: ${current} = ${result.expected}.` : `Try again: ${current} = ${result.expected}.`);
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
              onClick={() => { setMode(script); setReviewing(false); setAnswer(""); setFeedback(""); }}>
              {script === "hiragana" ? "Hiragana" : "Katakana"}
            </button>
          ))}
        </div>
        <p className="text-sm">Practice all 46 basic characters in each script. Answer 20 distinct characters correctly to qualify for the Kana gate.</p>
        <div className="flex flex-wrap gap-2">
          <button aria-pressed={!reviewing} className="rounded-lg border px-3 py-1" onClick={() => { setReviewing(false); setAnswer(""); setFeedback(""); }}>All characters</button>
          <button aria-pressed={reviewing} disabled={!missed.length && !reviewing} className="rounded-lg border px-3 py-1 disabled:opacity-50" onClick={() => { setReviewing(true); setAnswer(""); setFeedback(""); }}>Review missed ({missed.length})</button>
        </div>
        {current ? <p className="text-5xl font-bold" lang="ja" data-testid="current-kana">{current}</p> : <p>All missed characters in this script have been reviewed.</p>}
        <form className="flex flex-wrap items-end gap-2" onSubmit={submit}>
          <label className="grid gap-1 text-sm" htmlFor="kana-answer">Romaji
            <input id="kana-answer" className="rounded-lg border p-2" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type romaji" autoComplete="off" disabled={!current} />
          </label>
          <button type="submit" disabled={!current || !answer.trim()} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">Check</button>
        </form>
        <p role="status">{feedback}</p>
        <p>Score: {progress.correct.length} / 92</p>
        <p className="text-sm">Hiragana: {kanaCards("hiragana").filter(({ kana }) => progress.correct.includes(kana)).length} / 46 · Katakana: {kanaCards("katakana").filter(({ kana }) => progress.correct.includes(kana)).length} / 46</p>
        <p className={thresholdReached ? "text-green-600" : "text-amber-600"}>{thresholdReached ? "Kana practice target reached" : "Keep training to unlock"}</p>
        {thresholdReached && configured ? (
          <button className="rounded-lg border px-3 py-2 disabled:opacity-50" disabled={saving} onClick={save}>
            {saving ? "Saving…" : "Mark Kana Gate as Completed"}
          </button>
        ) : null}
        {saveStatus ? <p role="status" className="text-sm">{saveStatus}</p> : null}
        {!configured ? (
          <div className="space-y-2 border-t pt-3 text-sm">
            <p>No account required. Progress and missed characters stay on this browser when local storage is available. No learning records are sent to a server.</p>
            {confirmReset ? <div className="flex gap-2 items-center flex-wrap">
              <span>Clear your local Kana progress?</span>
              <button className="rounded border px-3 py-1" onClick={() => { updateProgress(emptyKanaProgress); setConfirmReset(false); setReviewing(false); setAnswer(""); setFeedback(""); }}>Yes, reset</button>
              <button className="rounded border px-3 py-1" onClick={() => setConfirmReset(false)}>Cancel</button>
            </div> : <button className="rounded border px-3 py-1" onClick={() => setConfirmReset(true)}>Reset local progress</button>}
          </div>
        ) : null}
      </section>
    </AppShell>
  );
}
