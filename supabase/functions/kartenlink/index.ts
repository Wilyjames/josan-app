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

// ---- s2:cors — LOT S2 (03.11.2026) : CORS nur für die Ursprünge der App.
//  Vorher « * » : jede Seite im Netz durfte diese Funktion aus dem Browser
//  eines angemeldeten Nutzers rufen und die Antwort lesen. Jetzt : Produktion
//  (josan-cockpit.de, www), Staging (workers.dev), die iOS-Schale
//  (capacitor://localhost, https://localhost) und die Entwicklung
//  (http://localhost / 127.0.0.1, jeder Port). Ein anderer Ursprung erhält
//  keinen Allow-Origin-Kopf (der Browser gibt die Antwort nicht heraus), seine
//  Vorab-Anfrage (OPTIONS) ein 403. Aufrufe ohne Origin (Server, Skripte)
//  bleiben, wie sie waren : der JWT entscheidet.
//  Dieser Block steht wortgleich in jeder Funktion, die der Browser ruft
//  (der Deploy lädt nur index.ts hoch) ; die Bank src/__tests__/s2/s2-edge-funktionen vergleicht sie.
const CORS_URSPRUENGE = [
  "https://josan-cockpit.de",
  "https://www.josan-cockpit.de",
  "https://josan-app-staging.josan-cockpit.workers.dev",
  "capacitor://localhost",
  "https://localhost",
];
export function ursprungErlaubt(origin: string | null): boolean {
  const o = String(origin || "");
  return CORS_URSPRUENGE.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(o);
}
export function corsKoepfe(origin: string | null): Record<string, string> {
  const k: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ursprungErlaubt(origin)) k["Access-Control-Allow-Origin"] = String(origin);
  return k;
}
export async function mitCors(req: Request, behandeln: (req: Request) => Promise<Response>): Promise<Response> {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    return new Response(ursprungErlaubt(origin) ? "ok" : "Ursprung nicht erlaubt",
      { status: ursprungErlaubt(origin) ? 200 : 403, headers: corsKoepfe(origin) });
  }
  const antwort = await behandeln(req);
  const h = new Headers(antwort.headers);
  for (const [k, v] of Object.entries(corsKoepfe(origin))) h.set(k, v);
  return new Response(antwort.body, { status: antwort.status, statusText: antwort.statusText, headers: h });
}
// ---- /s2:cors
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

const FENSTER_MS = 10 * 60 * 1000, PLAFOND = 30;
const zaehler = new Map<string, number[]>();

const behandeln = async (req: Request): Promise<Response> => {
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
};

Deno.serve((req) => mitCors(req, behandeln));
