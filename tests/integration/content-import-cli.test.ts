import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const script = resolve("scripts/import-content.mjs");
const dirs: string[] = [];
const sample = { term: "学生", reading: "がくせい", meaning: "student", jlpt_level: "N5" };

function fixture(rows: unknown[]) {
  const cwd = mkdtempSync(join(tmpdir(), "nihongo-import-"));
  dirs.push(cwd);
  mkdirSync(join(cwd, "data/import"), { recursive: true });
  const output = join(cwd, "data/import/vocabulary.ndjson");
  writeFileSync(output, "previous data\n");
  writeFileSync(join(cwd, "input.json"), JSON.stringify(rows));
  return { cwd, output };
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("content import CLI", () => {
  it.each([undefined, "CC BY-NC 4.0", "CC BY-SA 4.0 (asset dependent)"])("fails closed for %s and preserves previous output", (license) => {
    const { cwd, output } = fixture([sample]);
    const args = [script, "input.json", "vocabulary", "Example"];
    if (license) args.push(license);
    const result = spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(readFileSync(output, "utf8")).toBe("previous data\n");
  });

  it("handles malformed rows without replacing data when the batch fails", () => {
    const { cwd, output } = fixture([sample, null, "bad"]);
    const result = spawnSync(process.execPath, [script, "input.json", "vocabulary", "Example", "MIT"], { cwd, encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(readFileSync(output, "utf8")).toBe("previous data\n");
  });

  it("writes normalized rows when the license and quality gates pass", () => {
    const { cwd, output } = fixture([sample]);
    const result = spawnSync(process.execPath, [script, "input.json", "vocabulary", "Example", "MIT"], { cwd, encoding: "utf8" });
    expect(result.status).toBe(0);
    expect(JSON.parse(readFileSync(output, "utf8"))).toEqual({ ...sample, tags: [] });
  });
});
