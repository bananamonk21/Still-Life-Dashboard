import { createClient } from "npm:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Cache-Control": "no-store"
};

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "GET") return reply({ error: "GET only" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const key = keys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return reply({ error: "Server configuration missing" }, 503);

    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data, error, count } = await db
      .from("still_life_dashboard_v1")
      .select("mode,rounds,escapes,escape_seconds,caught_0,caught_1,caught_2",
              { count: "exact" })
      .order("mode");
    if (error) {
      console.error("Dashboard query failed", error.code);
      return reply({ error: "Summary unavailable" }, 502);
    }
    if (!data || data.length !== count || data.length > 24) return reply({ error: "Unexpected data" }, 502);
    return reply(data);
  } catch {
    return reply({ error: "Server error" }, 500);
  }
});
