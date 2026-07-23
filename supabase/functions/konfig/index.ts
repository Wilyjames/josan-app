// Edge Function "konfig" — levier de bascule LECTURE par domaine (24.07).
// app_config.read_from est protégée par la RLS `config.write`, qui exige le
// claim JWT user_role ∈ {administrator, geschaeftsfuehrung} (hook d'accès).
// Les comptes de production portent les rôles v1 (disposition/master) : le
// claim n'est pas posé et l'écriture directe est refusée. Cette fonction
// applique donc le MÊME contrôle que `backfill` (Disposition master/chefin)
// et écrit avec service_role — aucun droit élargi côté client.
//
// body : { action:"lesen" } | { action:"setzen", domain:"planung", wert:"tables"|"kv" }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// Domaines basculables — liste blanche : une clé inconnue ne doit pas polluer
// la config runtime (elle serait invisible et impossible à annuler depuis l'UI).
const DOMAENEN = ["planung", "notifications", "chat", "kraftstoff", "ln", "lohn", "material", "verwaltung"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST attendu" }, 405);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } });

    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: prof } = await admin.from("profiles").select("role,drole,droles").eq("id", u.user.id).maybeSingle();
    const rollen = [prof?.drole, ...(Array.isArray(prof?.droles) ? prof.droles : [])];
    if (!(prof?.role === "disposition" && rollen.some((r) => r === "master" || r === "chefin")))
      return json({ error: "Keine Berechtigung" }, 403);

    const body = await req.json().catch(() => ({}));
    const { data: row } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    const karte: Record<string, string> = (row?.value as Record<string, string>) || {};

    if (body?.action === "setzen") {
      const domain = String(body.domain || "");
      const wert = String(body.wert || "");
      if (!DOMAENEN.includes(domain)) return json({ error: "Unbekannte Domäne: " + domain }, 400);
      if (wert !== "kv" && wert !== "tables") return json({ error: "wert muss kv|tables sein" }, 400);
      const neu = { ...karte, [domain]: wert };
      const { error } = await admin.from("app_config")
        .upsert({ key: "read_from", value: neu, geaendert_von: u.user.id, geaendert_am: new Date().toISOString() },
          { onConflict: "key" });
      if (error) return json({ error: "app_config: " + error.message }, 500);
      return json({ ok: true, read_from: neu });
    }
    return json({ ok: true, read_from: karte });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
