import { describe, expect, it } from "vitest";
import { addCorrectKana, checkKanaAnswer, kanaCards } from "@/lib/kana-practice";

describe("basic Kana practice", () => {
  it.each(["hiragana", "katakana"] as const)("maps all 46 distinct %s characters", (script) => {
    const cards = kanaCards(script);
    expect(cards).toHaveLength(46);
    expect(new Set(cards.map((card) => card.kana)).size).toBe(46);
    for (const { kana, romaji } of cards) {
      expect(romaji).toMatch(/^[a-z]+$/);
      expect(checkKanaAnswer(kana, romaji).correct).toBe(true);
      expect(checkKanaAnswer(kana, "").correct).toBe(false);
      expect(checkKanaAnswer(kana, "  ").correct).toBe(false);
    }
  });

  it.each([["か", "ka"], ["ン", "n"], ["し", "si"], ["ツ", "tu"], ["フ", "HU"], ["ち", "ti"], ["を", "o"], ["き", " ＫＩ "]])(
    "recognizes %s as %s",
    (kana, romaji) => expect(checkKanaAnswer(kana, romaji).correct).toBe(true),
  );

  it("rejects unknown symbols and incorrect answers, and counts each correct character once", () => {
    expect(checkKanaAnswer("漢", "").correct).toBe(false);
    expect(checkKanaAnswer("漢", "kan").correct).toBe(false);
    expect(checkKanaAnswer("か", "a").correct).toBe(false);
    let correct = addCorrectKana([], "か", "ka");
    correct = addCorrectKana(correct, "か", "ka");
    correct = addCorrectKana(correct, "カ", "ka");
    correct = addCorrectKana(correct, "き", "bad");
    expect(correct).toEqual(["か", "カ"]);
  });
});
