import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { getRequestUser } from "@/lib/server-auth";

const { config, createClient, getUser } = vi.hoisted(() => ({
  config: { NEXT_PUBLIC_SUPABASE_URL: "https://test.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture-key" },
  createClient: vi.fn(),
  getUser: vi.fn(),
}));
vi.mock("@/lib/env", () => ({ env: config }));
vi.mock("@supabase/supabase-js", () => ({ createClient }));

const request = (authorization?: string) => new NextRequest("http://localhost/api/planner", {
  headers: authorization === undefined ? {} : { authorization },
});

describe("request authentication (mock auth client)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    config.NEXT_PUBLIC_SUPABASE_URL = "https://test.invalid";
    config.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-key";
    createClient.mockReturnValue({ auth: { getUser } });
    getUser.mockResolvedValue({ data: { user: { id: "fixture-user" } }, error: null });
  });

  it.each([undefined, "", "Bearer", "Bearer ", "Basic token", "Bearer two tokens"])("rejects malformed auth without network: %s", async (authorization) => {
    expect(await getRequestUser(request(authorization))).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it("does not contact the placeholder development endpoint", async () => {
    config.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    expect(await getRequestUser(request("Bearer fixture-token"))).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it("verifies valid bearer tokens with the configured auth client", async () => {
    expect(await getRequestUser(request("bearer fixture-token"))).toEqual({ id: "fixture-user" });
    expect(getUser).toHaveBeenCalledWith("fixture-token");
  });

  it("fails closed when the auth provider rejects a token or is unavailable", async () => {
    getUser.mockResolvedValueOnce({ data: { user: null }, error: { message: "fixture" } });
    expect(await getRequestUser(request("Bearer fixture-token"))).toBeNull();
    getUser.mockRejectedValueOnce(new Error("fixture network failure"));
    expect(await getRequestUser(request("Bearer fixture-token"))).toBeNull();
  });
});
