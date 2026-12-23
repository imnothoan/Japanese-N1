import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import KanaPage from "@/app/learn/kana/page";
import { kanaCards } from "@/lib/kana-practice";

const { getUser, upsert } = vi.hoisted(() => ({ getUser: vi.fn(), upsert: vi.fn() }));
vi.mock("@/lib/client", () => ({ supabase: { auth: { getUser }, from: () => ({ upsert }) } }));
vi.mock("@/lib/env", () => ({ env: { NEXT_PUBLIC_SUPABASE_URL: "https://test.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture-key" } }));
vi.mock("@/components/app-shell", () => ({ AppShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));

describe("Kana trainer interaction", () => {
  beforeEach(() => {
    getUser.mockReset().mockResolvedValue({ data: { user: { id: "fixture-user" } }, error: null });
    upsert.mockReset();
  });

  const answer = (value: string) => {
    fireEvent.change(screen.getByRole("textbox", { name: "Romaji" }), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
  };

  it("does not score blanks or wrong answers and switches scripts independently", () => {
    render(<KanaPage />);
    const button = screen.getByRole("button", { name: "Check" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(screen.getByTestId("current-kana")).toHaveTextContent("あ");
    answer("a");
    expect(screen.getByText("Score: 1 / 92")).toBeInTheDocument();
    answer("wrong");
    expect(screen.getByText("Try again: い = i.")).toBeInTheDocument();
    expect(screen.getByText("Score: 1 / 92")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Katakana" }));
    expect(screen.getByTestId("current-kana")).toHaveTextContent("ア");
    fireEvent.click(screen.getByRole("button", { name: "Hiragana" }));
    expect(screen.getByTestId("current-kana")).toHaveTextContent("う");
  });

  it("reports failure honestly, and retries saving only when the learner clicks", async () => {
    upsert.mockResolvedValueOnce({ error: new Error("not saved") }).mockResolvedValueOnce({ error: null });
    render(<KanaPage />);
    for (const card of kanaCards("hiragana").slice(0, 20)) answer(card.romaji);
    const save = screen.getByRole("button", { name: "Mark Kana Gate as Completed" });
    expect(upsert).not.toHaveBeenCalled();
    fireEvent.click(save);
    await waitFor(() => expect(screen.getByText("Could not save your Kana gate. Please try again.")).toBeInTheDocument());
    expect(screen.queryByText("Kana gate saved. JLPT tracks unlocked.")).not.toBeInTheDocument();
    fireEvent.click(save);
    await waitFor(() => expect(screen.getByText("Kana gate saved. JLPT tracks unlocked.")).toBeInTheDocument());
    expect(upsert).toHaveBeenCalledTimes(2);
  });
});
