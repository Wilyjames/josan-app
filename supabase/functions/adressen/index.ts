// Edge Function "adressen" — 24.12.2026 (Z5-SERVER). Die Adressfragen der App (src/lib/adressenServer1224.js) : aus dem Speicher
// beantwortet, sonst EINMAL beim Kartendienst gefragt und behalten. Regeln und Grenzen : regeln.js ; Speicher und Reihe : 20261224000100.
// Vertrauen : jedes ANGEMELDETE, AKTIVE Konto. Die Adresse wird nie protokolliert. body : { url } → { status, daten? }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { anfrageLesen, beantworten, MAX_ANFRAGE } from "./regeln.js";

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
const FUNKTION_VERSION = "adressen 2026-12-24.1";
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "X-Funktion": FUNKTION_VERSION } });

const behandeln = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);
  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: profil } = await admin.from("profiles").select("id,aktiv").eq("id", u.user.id).maybeSingle();
    if (!profil || profil.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);
    if (Number(req.headers.get("content-length") || 0) > MAX_ANFRAGE) return json({ error: "Anfrage zu gross" }, 413);
    const frage = anfrageLesen(await req.text().catch(() => ""));
    if (!frage) return json({ error: "Nicht erlaubt" }, 400);
    const ruf = async (name: string, args: Record<string, unknown>) => {
      const { data, error } = await admin.rpc(name, args);
      if (error) throw error;
      return data;
    };
    return json(await beantworten(frage, { speicher: {
      gemerkt: (key: string) => ruf("adressen_gemerkt_1224", { p_schluessel: key }),
      merken: (key: string, daten: unknown, leer: boolean) => ruf("adressen_merken_1224", { p_schluessel: key, p_daten: daten, p_leer: leer }),
      reihe: (dienst: string) => ruf("adressen_reihe_nehmen_1224", { p_konto: u.user.id, p_dienst: dienst }),
    } }));
  } catch {
    return json({ error: "Server" }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
