import { describe, expect, it, vi } from "vitest";
import { decodeKanaProgress, emptyKanaProgress, recordKanaAnswer } from "@/lib/kana-progress";
import { getGuestSnapshot, subscribeGuestProgress, updateGuestProgress } from "@/lib/kana-guest-store";

describe("Guest Kana storage", () => {
  it("notifies the active browser and retains progress", () => {
    updateGuestProgress(emptyKanaProgress);
    const listener = vi.fn();
    const unsubscribe = subscribeGuestProgress(listener);
    updateGuestProgress((previous) => recordKanaAnswer(previous, "hiragana", "あ", "a", false));
    expect(listener).toHaveBeenCalledOnce();
    expect(decodeKanaProgress(getGuestSnapshot()).correct).toEqual(["あ"]);
    unsubscribe();
    updateGuestProgress(emptyKanaProgress);
    expect(listener).toHaveBeenCalledOnce();
    expect(decodeKanaProgress(getGuestSnapshot())).toEqual(emptyKanaProgress());
  });

  it("keeps the current session usable even when storage writes fail", () => {
    updateGuestProgress(emptyKanaProgress);
    const mock = vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => { throw new Error("storage disabled"); });
    updateGuestProgress((previous) => recordKanaAnswer(previous, "hiragana", "あ", "a", false));
    expect(decodeKanaProgress(getGuestSnapshot()).correct).toEqual(["あ"]);
    mock.mockRestore();
    updateGuestProgress(emptyKanaProgress);
    expect(decodeKanaProgress(getGuestSnapshot())).toEqual(emptyKanaProgress());
  });
});
