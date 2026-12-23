import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/mock-tests/route";

const learnerId = "550e8400-e29b-41d4-a716-446655440000";
const attemptId = "550e8400-e29b-41d4-a716-446655440001";

const { getRequestUser, from, profileQuery, attemptQuery, findAttempt, insertSection, insertAudit, updateAttempt } = vi.hoisted(() => {
  const findAttempt = vi.fn();
  const attemptQuery = { select: vi.fn(), eq: vi.fn(), maybeSingle: findAttempt };
  const profileQuery = { select: vi.fn(), eq: vi.fn(), maybeSingle: vi.fn() };
  const insertSection = vi.fn();
  const insertAudit = vi.fn();
  const updateAttempt = vi.fn();
  return { getRequestUser: vi.fn(), from: vi.fn(), profileQuery, attemptQuery, findAttempt, insertSection, insertAudit, updateAttempt };
});

vi.mock("@/lib/server-auth", () => ({ getRequestUser }));
vi.mock("@/lib/rate-limit", () => ({ checkRateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
vi.mock("@/lib/supabase", () => ({ createServiceSupabase: () => ({ from }) }));

function request(payload: object) {
  return new NextRequest("http://localhost/api/mock-tests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: learnerId, attemptId, ...payload }),
  });
}

const section = { action: "submit_section", sectionName: "Reading", score: 1, total: 2, elapsedSeconds: 10 };

describe("mock test attempt isolation (mocked database)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getRequestUser.mockResolvedValue({ id: learnerId });
    profileQuery.select.mockReturnValue(profileQuery);
    profileQuery.eq.mockReturnValue(profileQuery);
    profileQuery.maybeSingle.mockResolvedValue({ data: { kana_mastered: true }, error: null });
    attemptQuery.select.mockReturnValue(attemptQuery);
    attemptQuery.eq.mockReturnValue(attemptQuery);
    updateAttempt.mockReturnValue(attemptQuery);
    findAttempt.mockResolvedValue({ data: null, error: null });
    insertSection.mockResolvedValue({ error: null });
    insertAudit.mockResolvedValue({ error: null });
    from.mockImplementation((table: string) => {
      if (table === "profiles") return profileQuery;
      if (table === "mock_test_attempts") return { ...attemptQuery, update: updateAttempt };
      if (table === "mock_test_section_results") return { insert: insertSection };
      if (table === "audit_events") return { insert: insertAudit };
      throw new Error(`Unexpected table: ${table}`);
    });
  });

  it("does not insert a section for an attempt that is not visible to the authenticated owner", async () => {
    const result = await POST(request(section));
    expect(result.status).toBe(404);
    expect(attemptQuery.eq).toHaveBeenCalledWith("id", attemptId);
    expect(attemptQuery.eq).toHaveBeenCalledWith("user_id", learnerId);
    expect(insertSection).not.toHaveBeenCalled();
  });

  it("allows an authenticated owner to submit a section only after a matching attempt lookup", async () => {
    findAttempt.mockResolvedValue({ data: { id: attemptId }, error: null });
    const result = await POST(request(section));
    expect(result.status).toBe(200);
    expect(insertSection).toHaveBeenCalledWith(expect.objectContaining({ attempt_id: attemptId, score: 1 }));
  });

  it("fails safely on an ownership lookup error", async () => {
    findAttempt.mockResolvedValue({ data: null, error: { message: "fixture-error" } });
    const result = await POST(request(section));
    expect(result.status).toBe(500);
    expect(insertSection).not.toHaveBeenCalled();
  });

  it.each([
    { action: "pause", remainingSeconds: 30, currentSection: "Reading", sectionState: {} },
    { action: "resume" },
    { action: "finish", totalScore: 1, totalQuestions: 2, sectionScores: { Reading: 1 } },
  ])("does not report successful mutation on a missing owner-scoped attempt: $action", async (action) => {
    const result = await POST(request(action));
    expect(result.status).toBe(404);
    expect(attemptQuery.eq).toHaveBeenCalledWith("user_id", learnerId);
    expect(insertAudit).not.toHaveBeenCalled();
  });
});
