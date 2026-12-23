import { addCorrectKana, checkKanaAnswer, kanaCards, type KanaMode } from "./kana-practice";

export type KanaProgress = {
  version: 1;
  positions: Record<KanaMode, number>;
  correct: readonly string[];
  missed: readonly string[];
};

const scripts = {
  hiragana: new Set(kanaCards("hiragana").map((card) => card.kana)),
  katakana: new Set(kanaCards("katakana").map((card) => card.kana)),
};
const knownKana = new Set([...scripts.hiragana, ...scripts.katakana]);

export const emptyKanaProgress = (): KanaProgress => ({
  version: 1,
  positions: { hiragana: 0, katakana: 0 },
  correct: [],
  missed: [],
});

export const encodeKanaProgress = (value: KanaProgress) => JSON.stringify(value);

const cleanCards = (value: unknown) => Array.isArray(value)
  ? [...new Set(value.filter((card): card is string => typeof card === "string" && knownKana.has(card)))]
  : [];

const cleanPosition = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value % 46 : 0;

export function decodeKanaProgress(raw: string | null): KanaProgress {
  if (!raw || raw.length > 8192) return emptyKanaProgress();
  try {
    const value = JSON.parse(raw);
    if (!value || value.version !== 1) return emptyKanaProgress();
    return {
      version: 1,
      positions: {
        hiragana: cleanPosition(value.positions?.hiragana),
        katakana: cleanPosition(value.positions?.katakana),
      },
      correct: cleanCards(value.correct),
      missed: cleanCards(value.missed),
    };
  } catch {
    return emptyKanaProgress();
  }
}

export const missedInScript = (progress: KanaProgress, script: KanaMode) =>
  progress.missed.filter((card) => scripts[script].has(card));

export function recordKanaAnswer(progress: KanaProgress, mode: KanaMode, card: string, answer: string, reviewOnly: boolean): KanaProgress {
  if (!scripts[mode].has(card) || !answer.trim()) return progress;
  const result = checkKanaAnswer(card, answer);
  const remaining = progress.missed.filter((missed) => missed !== card);
  return {
    version: 1,
    positions: reviewOnly ? progress.positions : {
      ...progress.positions,
      [mode]: (progress.positions[mode] + 1) % 46,
    },
    correct: addCorrectKana(progress.correct, card, answer),
    // A miss stays in the focused review queue until a correct response.
    missed: result.correct ? remaining : [...remaining, card],
  };
}
