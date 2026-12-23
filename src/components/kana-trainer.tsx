"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { checkKanaAnswer, kanaCards, type KanaMode } from "@/lib/kana-practice";
import { decodeKanaProgress, emptyKanaProgress, missedInScript, recordKanaAnswer, type KanaProgress } from "@/lib/kana-progress";
import { kanaMessages, type PracticeLocale } from "@/lib/kana-messages";
import { emptyGuestSnapshot, getGuestSnapshot, noopSubscribe, subscribeGuestProgress, updateGuestProgress } from "@/lib/kana-guest-store";

export function KanaTrainer({ saveGate, locale = "en" }: { saveGate?: () => Promise<string>; locale?: PracticeLocale } = {}) {
  const messages = kanaMessages[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<KanaMode>("hiragana");
  const [sessionProgress, setSessionProgress] = useState(emptyKanaProgress);
  const [reviewing, setReviewing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{ kana: string; expected: string; correct: boolean } | null>(null);
  const [saveStatus, setSaveStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const configured = Boolean(saveGate);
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
    setFeedback({ kana: current, expected: result.expected ?? "", correct: result.correct });
    setAnswer("");
    inputRef.current?.focus();
  };

  const save = async () => {
    if (saving || !thresholdReached || !saveGate) return;
    setSaving(true);
    setSaveStatus("");
    try {
      setSaveStatus(await saveGate());
    } catch {
      setSaveStatus(messages.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
      <section className="card p-4 space-y-3">
        <div className="flex gap-2" role="group" aria-label={messages.scriptLabel}>
          {(["hiragana", "katakana"] as const).map((script) => (
            <button key={script} aria-pressed={mode === script} className="rounded-lg border px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white"
              onClick={() => { setMode(script); setReviewing(false); setAnswer(""); setFeedback(null); }}>
              {script === "hiragana" ? "Hiragana" : "Katakana"}
            </button>
          ))}
        </div>
        <p className="text-sm">{messages.introduction} {configured ? messages.configuredGoal : messages.guestGoal}</p>
        <div className="flex flex-wrap gap-2">
          <button aria-pressed={!reviewing} className="rounded-lg border px-3 py-1" onClick={() => { setReviewing(false); setAnswer(""); setFeedback(null); }}>{messages.all}</button>
          <button aria-pressed={reviewing} disabled={!missed.length && !reviewing} className="rounded-lg border px-3 py-1 disabled:opacity-50" onClick={() => { setReviewing(true); setAnswer(""); setFeedback(null); }}>{messages.review} ({missed.length})</button>
        </div>
        {current ? <p className="text-5xl font-bold" lang="ja" data-testid="current-kana">{current}</p> : <p>{messages.reviewed}</p>}
        <form className="flex flex-wrap items-end gap-2" onSubmit={submit}>
          <label className="grid min-w-0 w-full gap-1 text-sm sm:w-auto" htmlFor="kana-answer">{messages.romaji}
            <input ref={inputRef} id="kana-answer" className="min-w-0 w-full rounded-lg border p-2" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={messages.placeholder} autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={!current} />
          </label>
          <button type="submit" disabled={!current || !answer.trim()} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{messages.check}</button>
        </form>
        <p role="status" aria-live="polite">{feedback ? `${feedback.correct ? messages.correct : messages.incorrect}: ${feedback.kana} = ${feedback.expected}.` : ""}</p>
        <p>{messages.score}: {progress.correct.length} / 92</p>
        <p className="text-sm">Hiragana: {kanaCards("hiragana").filter(({ kana }) => progress.correct.includes(kana)).length} / 46 · Katakana: {kanaCards("katakana").filter(({ kana }) => progress.correct.includes(kana)).length} / 46</p>
        <p className={thresholdReached ? "text-green-600" : "text-amber-600"}>{thresholdReached ? messages.reached : configured ? messages.keepTraining : messages.keepPracticing}</p>
        {thresholdReached && configured ? (
          <button className="rounded-lg border px-3 py-2 disabled:opacity-50" disabled={saving} onClick={save}>
            {saving ? messages.saving : messages.mark}
          </button>
        ) : null}
        {saveStatus ? <p role="status" className="text-sm">{saveStatus}</p> : null}
        {!configured ? (
          <div className="space-y-2 border-t pt-3 text-sm">
            <p>{messages.privacy}</p>
            {confirmReset ? <div className="flex gap-2 items-center flex-wrap">
              <span>{messages.confirmReset}</span>
              <button className="rounded border px-3 py-1" onClick={() => { updateProgress(emptyKanaProgress); setConfirmReset(false); setReviewing(false); setAnswer(""); setFeedback(null); }}>{messages.yesReset}</button>
              <button className="rounded border px-3 py-1" onClick={() => setConfirmReset(false)}>{messages.cancel}</button>
            </div> : <button className="rounded border px-3 py-1" onClick={() => setConfirmReset(true)}>{messages.reset}</button>}
          </div>
        ) : null}
      </section>
  );
}
