import { expect, test } from "@playwright/test";

test("core learning pages are reachable", async ({ page }) => {
  await page.route("https://example.supabase.co/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByText("From Kana Zero to JLPT N1 Readiness")).toBeVisible();
  await page.goto("/onboarding");
  await expect(page.getByText("Onboarding & Diagnostic")).toBeVisible();
  await page.goto("/learn/kana");
  await expect(page.getByText("Kana Foundation")).toBeVisible();
  await page.goto("/review");
  await expect(page.getByText("Daily Review Queue")).toBeVisible();
  await page.goto("/quiz");
  await expect(page.getByText("Topic Quizzes")).toBeVisible();
  await page.goto("/mock-tests");
  await expect(page.getByText("Full Mock Tests")).toBeVisible();
  await page.goto("/analytics");
  await expect(page.getByRole("heading", { name: "Analytics" })).toBeVisible();
});

test("local learner flow surfaces expected states without a database", async ({ page }) => {
  await page.route("https://example.supabase.co/**", (route) => route.abort());
  await page.goto("/onboarding");
  const futureExam = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);
  await page.getByLabel("Exam date").fill(futureExam);
  await page.getByLabel("Daily minutes").fill("45");
  await expect(page.getByRole("button", { name: "Save onboarding" })).toBeEnabled();
  await expect(page.getByText(/Estimated placement:/)).toBeVisible();

  await page.goto("/learn/kana");
  await page.getByPlaceholder("Type romaji").fill("a");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText(/Score:/)).toBeVisible();

  await page.goto("/review");
  await expect(page.getByText(/Kana gate is required|No due reviews right now|Loading review queue/)).toBeVisible();

  await page.goto("/quiz");
  await expect(page.getByText(/Kana gate is required|Timed drills and JLPT-style section quizzes/)).toBeVisible();

  await page.goto("/mock-tests");
  await expect(page.getByText(/Timed sections with pause\/resume|Kana gate is required/)).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("Kana works without an account and does not reward blank answers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Try Kana without an account" }).click();
  await expect(page.getByRole("heading", { name: "Kana Foundation" })).toBeVisible();
  const answer = page.getByRole("textbox", { name: "Romaji" });
  const check = page.getByRole("button", { name: "Check", exact: true });
  await expect(check).toBeDisabled();
  await expect(page.getByTestId("current-kana")).toHaveText("あ");
  for (const [kana, romaji] of [["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"],["か","ka"]]) {
    await expect(page.getByTestId("current-kana")).toHaveText(kana);
    await answer.fill(romaji);
    await answer.press("Enter");
    await expect(page.getByRole("status")).toHaveText(`Correct: ${kana} = ${romaji}.`);
  }
  await expect(page.getByText("Score: 6 / 92")).toBeVisible();
  await page.getByRole("button", { name: "Katakana", exact: true }).click();
  await expect(page.getByTestId("current-kana")).toHaveText("ア");
  await answer.fill("wrong");
  await check.click();
  await expect(page.getByRole("status")).toHaveText("Try again: ア = a.");
  await expect(page.getByText("Score: 6 / 92")).toBeVisible();
  await page.getByRole("button", { name: "Hiragana", exact: true }).click();
  await expect(page.getByTestId("current-kana")).toHaveText("き");
});

test("guest Kana progress survives reload and allows focused review and reset", async ({ page }) => {
  await page.goto("/learn/kana");
  const answer = page.getByRole("textbox", { name: "Romaji" });
  const current = page.getByTestId("current-kana");
  await expect(current).toHaveText("あ");
  await answer.fill("a");
  await answer.press("Enter");
  await expect(current).toHaveText("い");
  await answer.fill("wrong");
  await answer.press("Enter");
  await expect(page.getByText("Score: 1 / 92")).toBeVisible();
  await expect(page.getByRole("button", { name: "Review missed (1)" })).toBeEnabled();

  await page.reload();
  await expect(page.getByText("Score: 1 / 92")).toBeVisible();
  await expect(current).toHaveText("う");
  await page.getByRole("button", { name: "Review missed (1)" }).click();
  await expect(current).toHaveText("い");
  await answer.fill("i");
  await answer.press("Enter");
  await expect(page.getByText("All missed characters in this script have been reviewed.")).toBeVisible();
  await expect(page.getByText("Score: 2 / 92")).toBeVisible();
  await page.getByRole("button", { name: "All characters" }).click();
  await expect(current).toHaveText("う");

  await page.getByRole("button", { name: "Reset local progress" }).click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByText("Score: 2 / 92")).toBeVisible();
  await page.getByRole("button", { name: "Reset local progress" }).click();
  await page.getByRole("button", { name: "Yes, reset" }).click();
  await page.reload();
  await expect(page.getByText("Score: 0 / 92")).toBeVisible();
  await expect(current).toHaveText("あ");
});
