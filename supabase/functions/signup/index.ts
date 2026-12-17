// Labo PPL : création d'un compte élève sans e-mail de confirmation.
// Appelée sans session (verify_jwt désactivé) ; la fonction fait ses propres contrôles.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

// limite simple : 10 créations par heure et par adresse IP (par instance)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 3600_000;
  const arr = (hits.get(ip) || []).filter((t) => now - t < win);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 10;
}

function secretKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (keys && keys.default) return keys.default;
  } catch (_) { /* clés héritées */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  if (limited(ip)) return json({ error: "too_many" }, 429);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch (_) { return json({ error: "bad_json" }, 400); }
  const id = String(b.id ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const name = String(b.name ?? "").trim().replace(/\s+/g, " ").slice(0, 60);
  let email: string;
  if (id.includes("@")) {
    if (id.length > 120 || !/^[^\s@]{1,64}@[^\s@]+\.[a-z]{2,}$/.test(id)) return json({ error: "bad_id" }, 400);
    email = id;
  } else {
    if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(id)) return json({ error: "bad_id" }, 400);
    email = `${id}@eleves.labo-ppl.invalid`;
  }
  if (password.length < 8 || password.length > 72) return json({ error: "bad_password" }, 400);
  if (!name) return json({ error: "bad_name" }, 400);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { name, login: id },
  });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return json({ error: exists ? "exists" : "create_failed", detail: exists ? undefined : error.message }, exists ? 409 : 400);
  }
  return json({ ok: true, user_id: data.user?.id });
});
