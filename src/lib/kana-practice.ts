import { hiragana, katakana } from "./app-data";

export type KanaMode = "hiragana" | "katakana";

const readings = [
  "a", "i", "u", "e", "o",
  "ka", "ki", "ku", "ke", "ko",
  "sa", "shi", "su", "se", "so",
  "ta", "chi", "tsu", "te", "to",
  "na", "ni", "nu", "ne", "no",
  "ha", "hi", "fu", "he", "ho",
  "ma", "mi", "mu", "me", "mo",
  "ya", "yu", "yo",
  "ra", "ri", "ru", "re", "ro",
  "wa", "wo", "n",
] as const;

const alternatives: Record<string, readonly string[]> = {
  shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], wo: ["o"],
};

export const kanaCards = (mode: KanaMode) =>
  (mode === "hiragana" ? hiragana : katakana).map((kana, index) => ({
    kana,
    romaji: readings[index],
  }));

const lookup = new Map(
  [...kanaCards("hiragana"), ...kanaCards("katakana")].map((card) => [card.kana, card.romaji]),
);

export const checkKanaAnswer = (kana: string, answer: string) => {
  const expected = lookup.get(kana);
  const normalized = answer.normalize("NFKC").trim().toLowerCase();
  return {
    expected,
    correct: Boolean(expected && normalized && (
      normalized === expected || alternatives[expected]?.includes(normalized)
    )),
  };
};

export const addCorrectKana = (correct: readonly string[], kana: string, answer: string) =>
  checkKanaAnswer(kana, answer).correct && !correct.includes(kana) ? [...correct, kana] : correct;
