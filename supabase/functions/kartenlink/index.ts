// Edge Function "kartenlink" — r363.8 · 01.11. (Auftrag K1-BAU-FUELZIEL).
//
// EIN Metier : einen Karten-Kurz-Link (`maps.app.goo.gl/…`, `goo.gl/maps/…`)
// aus dem Treffpunkt einer Schicht in einen Punkt { lat, lon } verwandeln. Der
// Browser kann den Weiterleitungen nicht folgen (CORS) ; die Adresse zum Punkt
// holt danach das Geraet selbst (src/lib/geo.js, adresseAusPunkt).
//
// KEIN OFFENER PROXY (regeln.js) : nur https, nur Hosts einer festen Liste —
// am Start UND bei jedem Sprung —, hoechstens 5 Weiterleitungen, 4 s fuer
// alles, nie ein Inhalt zurueck. Vertrauen : jedes ANGEMELDETE Konto. Plafond :
// 30 Aufrufe je Konto und zehn Minuten (je Instanz). Die URL wird nie
// protokolliert. Keine Secrets ausser den Standard-Variablen der Plattform.
//
// body : { url: "https://maps.app.goo.gl/…" } (hoechstens 1024 Byte) → { punkt: { lat, lon } | null, grund? }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { kurzLinkAufloesen, startErlaubt, anfrageUrlLesen, MAX_ANFRAGE } from "./regeln.js";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const FENSTER_MS = 10 * 60 * 1000, PLAFOND = 30;
const zaehler = new Map<string, number[]>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);
  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const anon = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } });
    const { data: u, error: uErr } = await anon.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);

    const jetzt = Date.now();
    const spur = (zaehler.get(u.user.id) || []).filter((t) => jetzt - t < FENSTER_MS);
    if (spur.length >= PLAFOND) return json({ punkt: null, grund: "zu_viele_anfragen" }, 429);
    spur.push(jetzt); zaehler.set(u.user.id, spur);

    // Folge-Delta C : Groessengrenze — erst die angesagte Laenge, dann die gelesene.
    const angesagt = Number(req.headers.get("content-length") || 0);
    if (angesagt > MAX_ANFRAGE) return json({ punkt: null, grund: "zu_gross" }, 413);
    const gelesen = anfrageUrlLesen(await req.text().catch(() => ""));
    if (gelesen.grund === "zu_gross") return json({ punkt: null, grund: "zu_gross" }, 413);
    const url = gelesen.url || "";
    if (!startErlaubt(url)) return json({ punkt: null, grund: "nicht_erlaubt" }, 400);
    const r = await kurzLinkAufloesen(url);
    return json(r);
  } catch {
    return json({ punkt: null, grund: "server" }, 500);
  }
});
