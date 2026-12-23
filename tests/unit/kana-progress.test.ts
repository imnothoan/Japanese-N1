import { describe, expect, it } from "vitest";
import { decodeKanaProgress, emptyKanaProgress, encodeKanaProgress, missedInScript, recordKanaAnswer } from "@/lib/kana-progress";

describe("Kana progress and mistake review", () => {
  it("retains valid browser progress across serialization", () => {
    const progress = recordKanaAnswer(emptyKanaProgress(), "hiragana", "あ", "a", false);
    expect(decodeKanaProgress(encodeKanaProgress(progress))).toEqual(progress);
  });

  it.each([null, "", "{", '{"version":2}', "undefined"])("safely handles missing or unknown storage: %s", (raw) => {
    expect(decodeKanaProgress(raw)).toEqual(emptyKanaProgress());
  });

  it("rejects unknown cards, duplicates, unsafe indices and non-arrays", () => {
    const progress = decodeKanaProgress(JSON.stringify({ version: 1, positions: { hiragana: -10, katakana: 47 }, correct: ["あ", "あ", "bad", 9], missed: "bad" }));
    expect(progress).toEqual({ version: 1, positions: { hiragana: 0, katakana: 1 }, correct: ["あ"], missed: [] });
  });

  it("remembers missed cards, reviews only that script, rotates misses and removes corrected cards", () => {
    let progress = recordKanaAnswer(emptyKanaProgress(), "hiragana", "あ", "wrong", false);
    progress = recordKanaAnswer(progress, "hiragana", "い", "wrong", false);
    progress = recordKanaAnswer(progress, "katakana", "ア", "wrong", false);
    expect(missedInScript(progress, "hiragana")).toEqual(["あ", "い"]);
    progress = recordKanaAnswer(progress, "hiragana", "あ", "wrong", true);
    expect(missedInScript(progress, "hiragana")).toEqual(["い", "あ"]);
    progress = recordKanaAnswer(progress, "hiragana", "い", "i", true);
    expect(progress.positions.hiragana).toBe(2);
    expect(missedInScript(progress, "hiragana")).toEqual(["あ"]);
    expect(missedInScript(progress, "katakana")).toEqual(["ア"]);
    expect(progress.correct).toEqual(["い"]);
  });

  it("does not alter progress on mismatched script, blank or unknown card", () => {
    const progress = emptyKanaProgress();
    expect(recordKanaAnswer(progress, "hiragana", "ア", "a", false)).toBe(progress);
    expect(recordKanaAnswer(progress, "hiragana", "あ", " ", false)).toBe(progress);
    expect(recordKanaAnswer(progress, "hiragana", "?", "a", false)).toBe(progress);
  });
});
