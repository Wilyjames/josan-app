// Edge Function "kartenlink" — r363.8 · 01.11. (Auftrag K1-BAU-FUELZIEL).
//
// EIN Metier : einen Karten-Kurz-Link (`maps.app.goo.gl/…`, `goo.gl/maps/…`)
// aus dem Treffpunkt einer Schicht in einen Punkt { lat, lon } verwandeln. Der
// Browser kann den Weiterleitungen nicht folgen (CORS) ; die Adresse zum Punkt
// holt danach das Geraet selbst (src/lib/geo.js, adresseAusPunkt).
//
// KEIN OFFENER PROXY (regeln.js) : nur https, nur Hosts einer festen Liste —
// am Start UND bei jedem Sprung —, hoechstens 5 Weiterleitungen, 4 s fuer
// alles, nie ein Inhalt zurueck. Vertrauen : jedes ANGEMELDETE, AKTIVE Konto. Plafond :
// 30 Aufrufe je Konto und zehn Minuten (je Instanz). Die URL wird nie
// protokolliert. Keine Secrets ausser den Standard-Variablen der Plattform.
//
// body : { url: "https://maps.app.goo.gl/…" } (hoechstens 1024 Byte) → { punkt: { lat, lon } | null, grund? }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { kurzLinkAufloesen, startErlaubt, anfrageUrlLesen, MAX_ANFRAGE } from "./regeln.js";

// ---- f3:grenzen — AUDIT-SERVEUR S2/F3 (24.12.2026). Dieser Block steht wortgleich in jeder Funktion
//  (Bank : src/__tests__/ma2-edge-1224/edge-grenzen-1224.test.js).
//  fetchMitFrist : kein Ruf der Funktion an Base, Auth oder Ablage wartet ohne Ende (30 s, Antwort eingeschlossen).
//  Ein LESEN (GET, HEAD), das am Netz oder an 502/503/504 scheitert, wird EINMAL wiederholt ; ein Schreiben nie :
//  es kann angekommen sein. koerperLesen : ein zu grosser Koerper wird beim Lesen abgebrochen, nie ganz geladen.
const FRIST_MS = 30_000, WIEDERHOLEN_NACH_MS = 250;
async function fetchMitFrist(ziel: any, init: any = {}): Promise<Response> {
  const art = String(init?.method || ziel?.method || "GET").toUpperCase();
  const einmal = () => {
    const uhr = AbortSignal.timeout(FRIST_MS);
    return fetch(ziel, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, uhr]) : uhr });
  };
  if (art !== "GET" && art !== "HEAD") return einmal();
  let r: Response | null = null;
  try { r = await einmal(); } catch (e) { if (init?.signal?.aborted) throw e; }
  if (r && ![502, 503, 504].includes(r.status)) return r;
  try { await r?.body?.cancel(); } catch { /* leer */ }
  await new Promise((weiter) => setTimeout(weiter, WIEDERHOLEN_NACH_MS));
  return einmal();
}
async function koerperLesen(req: Request, max: number): Promise<{ zuGross: boolean; wert: any }> {
  if (Number(req.headers.get("content-length") || 0) > max) return { zuGross: true, wert: undefined };
  try {
    const leser = req.body?.getReader();
    const teile: Uint8Array[] = [];
    let n = 0;
    while (leser) {
      const { done, value } = await leser.read();
      if (done) break;
      n += value.byteLength;
      if (n > max) { leser.cancel().catch(() => {}); return { zuGross: true, wert: undefined }; }
      teile.push(value);
    }
    return { zuGross: false, wert: JSON.parse(await new Blob(teile as BlobPart[]).text()) };
  } catch { return { zuGross: false, wert: undefined }; }
}
// ---- /f3:grenzen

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
function ursprungErlaubt(origin: string | null): boolean {
  const o = String(origin || "");
  return CORS_URSPRUENGE.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(o);
}
function corsKoepfe(origin: string | null): Record<string, string> {
  const k: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ursprungErlaubt(origin)) k["Access-Control-Allow-Origin"] = String(origin);
  return k;
}
async function mitCors(req: Request, behandeln: (req: Request) => Promise<Response>): Promise<Response> {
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
// T23 (12.11.2026) : chaque fonction porte sa version, comme les autres (admin-accounts, konfig, notify…).
const FUNKTION_VERSION = "kartenlink 2026-12-24.2";
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

const FENSTER_MS = 10 * 60 * 1000, PLAFOND = 30;
const zaehler = new Map<string, number[]>();

// ---- g6:drossel — AUD-BACK-G6-028 (04.11.2026) : die Grenze gilt je KONTO,
//  nicht je Instanz. Der Zähler lebt in der Base (edge_drossel_zaehlen, nur
//  service_role) ; antwortet sie nicht, gilt wie bisher die Map der Instanz.
async function drosselErlaubt(admin: any, uid: string, bereich: string, plafond: number,
  lokal: Map<string, number[]>, jetzt: number, fensterMs: number): Promise<boolean> {
  try {
    const { data, error } = await admin.rpc("edge_drossel_zaehlen",
      { p_uid: uid, p_bereich: bereich, p_max: plafond, p_fenster_s: Math.round(fensterMs / 1000) });
    if (!error && typeof data === "boolean") return data;
  } catch { /* Netz : lokale Drossel */ }
  const spur = (lokal.get(uid) || []).filter((t) => jetzt - t < fensterMs);
  if (spur.length >= plafond) return false;
  spur.push(jetzt); lokal.set(uid, spur);
  return true;
}
// ---- /g6:drossel

const behandeln = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);
  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const anon = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
    const { data: u, error: uErr } = await anon.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);

    const dienst = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const admin = dienst ? createClient(Deno.env.get("SUPABASE_URL")!, dienst, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } }) : null;
    const jetzt = Date.now();
    if (!(await drosselErlaubt(admin, u.user.id, "kartenlink", PLAFOND, zaehler, jetzt, FENSTER_MS)))
      return json({ punkt: null, grund: "zu_viele_anfragen" }, 429);

    // audit2 restes R8 (EDGE-4, 10.11.2026) : ein DEAKTIVIERTES Konto, dessen JWT noch gilt, loeste weiter Links auf.
    // Dieselbe Pruefung und dieselbe Absage wie notify (profiles.aktiv) ; ohne Dienst-Schluessel liest das Konto
    // seine eigene Zeile mit seinem JWT. Kein Profil lesbar = keine Berechtigung (geschlossen, nicht offen).
    const leser = admin || createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false }, global: { fetch: fetchMitFrist, headers: { Authorization: `Bearer ${jwt}` } } });
    const { data: profil } = await leser.from("profiles").select("id,aktiv").eq("id", u.user.id).maybeSingle();
    if (!profil || profil.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);

    // Folge-Delta C : Groessengrenze — erst die angesagte Laenge, dann die gelesene.
    const { zuGross, wert } = await koerperLesen(req, MAX_ANFRAGE);
    if (zuGross) return json({ punkt: null, grund: "zu_gross" }, 413);
    const gelesen = anfrageUrlLesen(wert === undefined ? "" : JSON.stringify(wert));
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
