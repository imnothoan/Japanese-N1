import { expect, test } from "@playwright/test";

test("standalone Kana demo works without contacting a backend", async ({ page }) => {
  const externalRequests: string[] = [];
  await page.route("**/*", async (route) => {
    if (new URL(route.request().url()).origin !== "http://127.0.0.1:4173") {
      externalRequests.push(route.request().url());
      await route.abort();
      return;
    }
    await route.continue();
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Kana Foundation" })).toBeVisible();
  await expect(page.getByText("No installation or account is needed.", { exact: false })).toBeVisible();
  const answer = page.getByRole("textbox", { name: "Romaji" });
  await expect(page.getByTestId("current-kana")).toHaveText("あ");
  await answer.fill("a");
  await answer.press("Enter");
  await answer.fill("wrong");
  await answer.press("Enter");
  await expect(page.getByText("Score: 1 / 92")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Score: 1 / 92")).toBeVisible();
  await page.getByRole("button", { name: "Review missed (1)" }).click();
  await expect(page.getByTestId("current-kana")).toHaveText("い");
  await answer.fill("i");
  await answer.press("Enter");
  await expect(page.getByText("Score: 2 / 92")).toBeVisible();
  await expect(page.getByRole("link", { name: "Project license" })).toBeVisible();
  expect(externalRequests).toEqual([]);
});
