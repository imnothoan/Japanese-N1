import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

export const getRequestUser = async (request: NextRequest) => {
  const match = /^Bearer[ \t]+(\S+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match) return null;
  if (env.NEXT_PUBLIC_SUPABASE_URL === "https://example.supabase.co" ||
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "local-dev-anon-key") return null;

  try {
    const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const { data, error } = await client.auth.getUser(match[1]);
    return error ? null : data.user ?? null;
  } catch {
    // A missing or unavailable auth service must never authorize a request.
    return null;
  }
};
