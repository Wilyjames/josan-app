// Edge Function "wily-hoeren" — 25.12.2026 (FONCTIONS-2, Auftrag von COORD, 01:07) : Wily hört auf dem Server zu.
//
// EIN Beruf : bis zu 30 Sekunden Ton werden zu Text (Cloudflare Workers AI, whisper-large-v3-turbo, dasselbe Konto wie assistent-ki).
// Der Ton wird im Speicher gelesen, weitergereicht und vergessen : keine Ablage, keine Tabelle, kein Protokoll. Ins Journal gehen nur
// Sekunden, geschätzte Neuronen und Status ; nie der Ton, der Text, die Namen oder das Konto.
//
// Ein : { ton: base64 (WAV, 16 kHz, mono, 16 Bit ; oder art: "adpcm", werte: Zahl der Abtastwerte, 4 Bit), sprache?: "de" } . Aus : { text, sprache, sekunden, neuronen } .
// Nur der Ton geht hinaus (Wort des Chefs, 25.12.2026) : kein Name ; die Namen richtet das Gerät danach selbst.
// Kein Secret, kein Kontingent, zu langsam : Fehler, und das Gerät nimmt sein eigenes Ohr.
// Secrets : CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_AI_TOKEN (schon gesetzt für assistent-ki). OHR_AUS = "an" schaltet die Funktion ohne Deploy ab.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

const FUNKTION_VERSION = "wily-hoeren 2026-12-26.2";
const MODELL = "@cf/openai/whisper-large-v3-turbo";
const TAKT = 16_000, MAX_S = 30, KOPF = 44;
const KOERPER_MAX = Math.ceil((KOPF + (MAX_S + 1) * TAKT * 2) / 3) * 4 + 16 * 1024;
const KI_ZEIT_MS = 8000;
//  Je Konto höchstens 60 Aufnahmen in zehn Minuten ; gezählt im Bereich « assistent_ki » (der Zähler kennt nur seine fünf Bereiche ; so braucht es keine Migration).
const PLAFOND = 60, FENSTER_MS = 10 * 60_000;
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

// ---- kontingent — 25.12.2026 (Z0) : TEST und Produktion teilen 10 000 Neuronen am Tag. Auch das Zuhören zählt auf TEST in dieselbe Tagesgrenze wie assistent-ki
//  (edge_drossel, 200 Einheiten zu etwa 6 Neuronen) ; eine lange Aufnahme zählt mehrfach ; ohne Zähler kein Weg nach draussen. Die Produktion bleibt unberührt.
const TEST_BASIS = "sbiwnyrmfroabvnbjslj", TEST_KONTO = "00000000-0000-4000-8000-000000000025", TEST_ANFRAGEN_TAG = 200, NEURONEN_JE_EINHEIT = 6;
export async function testFrei(admin: any, url: string, sekunden: number): Promise<boolean> {
  if (!url.includes(TEST_BASIS)) return true;
  const einheiten = Math.max(1, Math.ceil(neuronen(sekunden) / NEURONEN_JE_EINHEIT)), ab = `${new Date().toISOString().slice(0, 10)}T00:00:00Z`;
  try {
    const { count, error } = await admin.from("edge_drossel").select("am", { count: "exact", head: true }).eq("konto", TEST_KONTO).eq("bereich", "assistent_ki").gte("am", ab);
    if (error || typeof count !== "number" || count + einheiten > TEST_ANFRAGEN_TAG) return false;
    const { error: nicht } = await admin.from("edge_drossel").insert(Array.from({ length: einheiten }, () => ({ konto: TEST_KONTO, bereich: "assistent_ki" })));
    return !nicht;
  } catch { return false; }
}
// ---- /kontingent

// ---- hoeren:rein — rein, die Bank liest es in dieser Datei
/** 0,000513 $ je Minute, 0,011 $ je 1000 Neuronen : 46,64 Neuronen je Minute Ton. */
export const neuronen = (sekunden: number): number => Math.round((sekunden / 60) * 46.64 * 10) / 10;
export const SPRACHEN = ["de", "fr", "en", "tr", "pl", "ro"];
const NAME_SPRACHE: Record<string, string> = { german: "de", french: "fr", english: "en", turkish: "tr", polish: "pl", romanian: "ro" };
export const spracheKurz = (x: unknown): string => { const s = String(x ?? "").toLowerCase(); return NAME_SPRACHE[s] || s.slice(0, 2); };
/** Die Sekunden einer WAV-Datei 16 kHz, mono, 16 Bit ; null : etwas anderes, dann wird nichts weitergereicht. */
export function wavSekunden(b: Uint8Array): number | null {
  if (b.length <= KOPF) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), t = (i: number) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
  if (t(0) !== "RIFF" || t(8) !== "WAVE" || t(12) !== "fmt " || t(36) !== "data") return null;
  if (v.getUint16(20, true) !== 1 || v.getUint16(22, true) !== 1 || v.getUint32(24, true) !== TAKT || v.getUint16(34, true) !== 16) return null;
  return (b.length - KOPF) / (TAKT * 2);
}
const SCHRITT = [7]; while (SCHRITT.length < 89) { const x = SCHRITT[SCHRITT.length - 1]; SCHRITT.push(SCHRITT.length < 10 ? x + 1 : Math.min(32767, Math.floor(x * 1.1 + 0.5))); }
const RUECK = [-1, -1, -1, -1, 2, 4, 6, 8];
/** ADPCM, 4 Bit je Abtastwert → WAV 16 kHz, mono, 16 Bit (für ein schwaches Netz ; Gegenstück : `packen` in src/modules/assistent/ohrServer.js). */
export function auspacken(b: Uint8Array, werte: number): Uint8Array | null {
  if (!Number.isInteger(werte) || werte < 1 || Math.ceil(werte / 2) !== b.length || werte > (MAX_S + 1) * TAKT) return null;
  const aus = new Uint8Array(KOPF + werte * 2), w = new DataView(aus.buffer), t = (o: number, s: string) => { for (let i = 0; i < s.length; i++) aus[o + i] = s.charCodeAt(i); };
  t(0, "RIFF"); w.setUint32(4, 36 + werte * 2, true); t(8, "WAVEfmt "); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, TAKT, true); w.setUint32(28, TAKT * 2, true); w.setUint16(32, 2, true); w.setUint16(34, 16, true); t(36, "data"); w.setUint32(40, werte * 2, true);
  let v = 0, i = 0;
  for (let k = 0; k < werte; k++) {
    const c = (k & 1 ? b[k >> 1] >> 4 : b[k >> 1]) & 15, s = SCHRITT[i]; let g = s >> 3; if (c & 4) g += s; if (c & 2) g += s >> 1; if (c & 1) g += s >> 2;
    v = Math.max(-32768, Math.min(32767, c & 8 ? v - g : v + g)); i = Math.max(0, Math.min(88, i + RUECK[c & 7])); w.setInt16(KOPF + k * 2, v, true);
  }
  return aus;
}
const zuBase64 = (b: Uint8Array): string => { let s = ""; for (let i = 0; i < b.length; i += 8190) s += btoa(String.fromCharCode(...b.subarray(i, i + 8190))); return s; };
//  26.12. : dazu die häufigsten kurzen Sätze der Mitarbeiter. Gemessen mit demselben Modell, französischer Klang im Baustellenlärm : 2 → 12 von 24 Sätzen richtig (« Ich habe getankt », « Ich will den Tankbeleg hochladen ») ; die Fragen des Büros bleiben gleich.
//  Die Reihenfolge zählt : der letzte Satz zieht am stärksten, darum steht « krank » nie am Ende. Reines Rauschen wird damit leichter zu einem Satz : siehe `guete`.
const FACH = "Wily, wer arbeitet morgen? Ich bin krank. Ich habe getankt. Ich möchte Urlaub. Es fehlt Material. Ich hatte einen Unfall. Das Auto ist kaputt. Ich komme zu spät. Ich bin heute krank. Ich kann morgen nicht kommen. Ich bestätige meine Schicht. Ich brauche neue Handschuhe. Ich brauche einen Vorschuss. Ich will den Tankbeleg hochladen. Ich will einen Schaden melden. Baustelle, Sakra, Sicherungsposten, Bahnerder, Bahnübergangsposten, Sperrpause, Leistungsnachweis, Kalenderwoche, Krankmeldung, Lohnabrechnung, Überstunden, Unterkunft.";
/** Whisper liest nur die letzten 224 Stücke : die Namen bekommen 500 Zeichen, die Wörter des Berufs den Rest. */
export function schreibhilfe(namen: unknown): string {
  const aus: string[] = []; let n = 0;
  for (const x of Array.isArray(namen) ? namen.slice(0, 200) : []) {
    const t = String(x ?? "").replace(/[^\p{L}\p{M}\d .\/-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    if (!t || aus.includes(t)) continue; if (n + t.length + 2 > 500) break; aus.push(t); n += t.length + 2;
  }
  return (aus.length ? aus.join(", ") + ". " : "") + FACH;
}
//  Was Whisper aus Stille macht (Abspänne von Filmen) : das hat niemand gesagt.
const STILLE = /^((vielen dank( fürs zuschauen)?|danke fürs zuschauen|bis zum nächsten mal|merci d'avoir regardé.{0,20}|thanks for watching|thank you for watching)[.! ]*|(untertitel|untertitelung|sous-titr|altyazı|napisy|subtitrarea)\S*( |$).{0,60})$/i;
export function textPutzen(roh: unknown, hilfe = ""): string {
  const t = String(roh ?? "").replace(/\s+/g, " ").trim();
  if (!/[\p{L}\d]/u.test(t) || STILLE.test(t) || (t.length > 60 && hilfe.includes(t))) return "";
  return t.slice(0, 2000);
}
/** Wie sicher sich Whisper war : der Mittelwert über alle Stücke (0 : ganz sicher, unter -1 : geraten) ; null, wenn der Dienst nichts dazu sagt. */
export function guete(segmente: unknown): number | null {
  let s = 0, n = 0; for (const x of Array.isArray(segmente) ? segmente : []) { const p = Number((x as any)?.avg_logprob), l = Math.max(1, String((x as any)?.text ?? "").length); if ((x as any)?.avg_logprob == null || !Number.isFinite(p)) continue; s += p * l; n += l; }
  return n ? Math.round((s / n) * 100) / 100 : null;
}
//  26.12. (abends) : versteht Whisper einen starken Akzent nicht, schreibt es gern einen Satz der Hilfe ab (« Ich bin heute Morgen »). Darum hört es dann EINMAL neu, ohne Hilfe.
//  Gemessen mit demselben Modell, erzeugte Stimmen : von 32 geratenen Sätzen wurden 17 lesbar. Reiner Lärm wird ohne Hilfe zu « Musik », « Okay », « Amen » : erst ab drei Wörtern gilt der Text.
//  Die App wartet 7 Sekunden : beides zusammen bleibt darunter.
export const ZWEITES_BIS_MS = 3500, GESAMT_BIS_MS = 6000;
/** Lohnt das zweite Hören ? */
export const nochEinmal = (sicher: number | null, sekunden: number, vergangenMs: number): boolean => sicher !== null && sicher < -1 && sekunden >= 0.8 && vergangenMs < ZWEITES_BIS_MS;
/** Der Text des zweiten Hörens, oder "". Er bleibt unsicher (höchstens -0.7) : die App fragt nach, bevor etwas an das Büro geht. */
export function zweitesOhr(text: unknown, sicher: number | null): { text: string; guete: number } | null {
  const t = textPutzen(text); if (!t || sicher === null || sicher < -1 || (t.match(/[\p{L}\d]+/gu) || []).length < 3) return null;
  return { text: t, guete: Math.min(sicher, -0.7) };
}
// ---- /hoeren:rein

const behandeln = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);
  const KEY = Deno.env.get("CLOUDFLARE_AI_TOKEN"), KONTO = (Deno.env.get("CLOUDFLARE_ACCOUNT_ID") || "").trim();
  if (Deno.env.get("OHR_AUS") === "an" || !KEY || !/^[0-9a-f]{32}$/i.test(KONTO)) return json({ error: "Zuhören nicht eingerichtet" }, 503);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: prof } = await admin.from("profiles").select("aktiv").eq("id", u.user.id).maybeSingle();
    if (!prof || prof.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);

    const gelesen = await koerperLesen(req, KOERPER_MAX);
    if (gelesen.zuGross) return json({ error: "Aufnahme zu lang.", grund: "zu_lang" }, 413);
    const body = gelesen.wert ?? {}, gepackt = body?.art === "adpcm"; let ton = typeof body?.ton === "string" ? body.ton : "";
    let bytes: Uint8Array | null = null;
    try { bytes = Uint8Array.from(atob(ton), (c) => c.charCodeAt(0)); } catch { /* kein base64 */ }
    if (gepackt && bytes) { bytes = auspacken(bytes, Number(body?.werte)); ton = bytes ? zuBase64(bytes) : ""; }
    const sekunden = bytes ? wavSekunden(bytes) : null;
    if (sekunden === null) return json({ error: "Aufnahme fehlt" }, 400);
    if (sekunden > MAX_S + 0.5) return json({ error: "Aufnahme zu lang.", grund: "zu_lang" }, 413);
    if (sekunden < 0.3) return json({ text: "", sprache: null, sekunden, neuronen: 0 });
    if (!(await drosselErlaubt(admin, u.user.id, "assistent_ki", PLAFOND, zaehler, Date.now(), FENSTER_MS)))
      return json({ error: "Zu viele Aufnahmen. Bitte kurz warten.", grund: "zu_viele" }, 429);
    const basis = Deno.env.get("SUPABASE_URL") || "";
    if (!(await testFrei(admin, basis, sekunden))) return json({ error: "Kontingent erreicht", grund: "tageskontingent" }, 429);

    const hilfe = schreibhilfe(null), gewuenscht = SPRACHEN.includes(String(body?.sprache ?? "")) ? String(body.sprache) : "";
    const ctl = new AbortController(), uhr = setTimeout(() => ctl.abort(), KI_ZEIT_MS); let rufe = 0; const start = Date.now();
    const hoeren = async (sprache: string, prompt = hilfe): Promise<{ status: number; daten: any }> => {
      rufe += 1;
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${KONTO}/ai/run/${MODELL}`, {
        method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
        body: JSON.stringify({ audio: ton, task: "transcribe", vad_filter: true, condition_on_previous_text: false, ...(prompt ? { initial_prompt: prompt } : {}), ...(sprache ? { language: sprache } : {}) }),
      });
      if (!r.ok) { try { await r.body?.cancel(); } catch { /* leer */ } return { status: r.status, daten: null }; }
      return { status: r.status, daten: await r.json().catch((e) => { if (ctl.signal.aborted) throw e; return null; }) };
    };
    let a: { status: number; daten: any }, zweit: { text: string; guete: number } | null = null;
    try {
      a = await hoeren(gewuenscht);
      //  Eine Sprache, die hier niemand spricht (Niederländisch, Luxemburgisch …) : es war Deutsch, einmal neu.
      const erkannt = spracheKurz(a.daten?.result?.transcription_info?.language);
      if (a.status === 200 && !gewuenscht && erkannt && !SPRACHEN.includes(erkannt) && await testFrei(admin, basis, sekunden)) a = await hoeren("de");
      if (a.status === 200 && nochEinmal(guete(a.daten?.result?.segments), sekunden, Date.now() - start) && await testFrei(admin, basis, sekunden)) {
        let ende: any = 0; const genug = new Promise<null>((ok) => { ende = setTimeout(() => ok(null), GESAMT_BIS_MS - (Date.now() - start)); });
        try { const b = await Promise.race([hoeren(gewuenscht || spracheKurz(a.daten?.result?.transcription_info?.language), ""), genug]); if (b && b.status === 200) zweit = zweitesOhr(b.daten?.result?.text, guete(b.daten?.result?.segments)); } catch { /* Panne : es bleibt beim ersten Hören */ } finally { clearTimeout(ende); }
      }
    } catch (e) {
      if (ctl.signal.aborted) return json({ error: "Zuhören dauert zu lange" }, 504);
      throw e;
    } finally { clearTimeout(uhr); }
    const verbraucht = neuronen(sekunden * rufe);
    console.log("wily-hoeren", JSON.stringify({ v: FUNKTION_VERSION, sekunden: Math.round(sekunden * 10) / 10, neuronen: verbraucht, status: a.status }));
    if (a.status === 429) return json({ error: "Kontingent erreicht" }, 429);
    if (a.status !== 200 || !a.daten?.result) return json({ error: "Zuhören nicht erreichbar" }, 502);
    const erst = guete(a.daten.result.segments), sicher = zweit ? zweit.guete : erst;
    return json({ text: zweit ? zweit.text : sicher !== null && sicher < -1 ? "" : textPutzen(a.daten.result.text, hilfe),   // unter -1 geraten : aus Rauschen würde ein Satz der Hilfe
       sprache: spracheKurz(a.daten.result.transcription_info?.language) || null, sekunden: Math.round(sekunden * 10) / 10, neuronen: verbraucht, ...(sicher === null ? {} : { guete: sicher }) });
  } catch (e) {
    console.error("wily-hoeren error:", String((e as Error)?.name || "Fehler"));   // nur der Name, nie ein Inhalt
    return json({ error: "Fehler beim Zuhören" }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
