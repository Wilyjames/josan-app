// Edge Function "lexoffice-tankbeleg" — M9 (01.12) : un Tankbeleg geprüft → un voucher Lexware Office (+ ses pièces).
// La logique entière vit dans kern.js (JS pur, banc src/__tests__/lexoffice-tankbeleg-1201/) ; ici : la colle SQL et la porte.
// File : public.kraftstoff_lexoffice_belege (20261201005100), réclamée par kraftstoff_lexoffice_holen, comptée par
// kraftstoff_lexoffice_ergebnis (service_role seul). Clé kraftstoff:lexoffice_1201 AUS → holen ne rend rien.
//
// LIVRÉE PRÊTE, NI DÉPLOYÉE NI PLANIFIÉE. Gestes de la coordination, staging d'abord :
//
//   npx supabase functions deploy lexoffice-tankbeleg --project-ref <ref du monde> --no-verify-jwt --use-api
//   (--no-verify-jwt OBLIGATOIRE : l'appel vient de pg_net, sans jeton d'utilisateur ; la fonction se garde elle-même par
//    le bearer service_role comparé en temps constant — convention du projet, docs/BETRIEB-STAGING-MESSREGELN.md §3,
//    push-dispatch. Revenir à la v1 (kern de 240c3c9065) si l'inverse de 20261201005140 est joué.)
//   update public.kraftstoff_lexoffice_uhr set edge_url = 'https://<ref du monde>.supabase.co/functions/v1/lexoffice-tankbeleg' where id = 1;
//   -- secret au Vault (nom lexoffice_tankbeleg_schluessel) = la valeur de SUPABASE_SERVICE_ROLE_KEY de la plateforme
//   -- le job pg_cron « kraftstoff-lexoffice » (*/5) est posé par 20261201005110
//   -- allumer (absente = AUS) : read_from["kraftstoff:lexoffice_1201"] = "an"
//   M3 08.12 kraftstoff:lexoffice_schon_da_1208 (AUS = le passage d'hier) : AN → avant tout POST, recherche d'un voucher
//   déjà présent (même montant, ±1 jour) ; corps {"aktion":"abgleichen"} = Abgleich à blanc (jamais de POST). Migration
//   20261208032000. Même déploiement (--no-verify-jwt). Fiche docs/schalter/kraftstoff-lexoffice-schon-da-1208.md.
//   M3 08.12 kraftstoff:lexoffice_streng_1208 (effective avec la clé schon-da ; AUS = le 401 d'hier pour tout appel sans
//   la clé de la plateforme) : AN → le NAVIGATEUR appelle {"aktion":"pruefen","beleg_id",…} avec le jeton de l'utilisateur
//   juste avant la Freigabe (CORS pour cette action seule) ; jeton vérifié ici (auth.getUser), droit jugé par la RPC
//   kraftstoff_lexoffice_streng_auftrag appelée AVEC ce jeton (SUPABASE_ANON_KEY de la plateforme) ; « Doch senden »
//   ignoré. Migration 20261208033000. Fiche docs/schalter/kraftstoff-lexoffice-streng-1208.md.
//
// SECRETS DE LA FONCTION (Dashboard → Edge Functions → Secrets ; la PROPRIÉTAIRE seule) :
//   LEXOFFICE_API_KEY     — absente ou vide = la clé saisie dans l'app (M9 02.12, 20261202000700, clé
//                           lexoffice:schluessel_app_1202) ; les deux vides = mode TROCKEN : aucun appel réseau, la ligne devient « trocken » ;
//   LEXOFFICE_MODUS       — "trocken" force le mode TROCKEN même avec la clé ;
//   LEXOFFICE_CATEGORY_ID — non secrète, défaut « Fahrtkosten MA » 3620798f-ae06-4492-b775-1c87eb99247c.
// PORTE : seul un appel portant la clé de la plateforme (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>) est servi ;
// sinon 401. Aucun appel du navigateur (pas de CORS). Journal : numéros TB-…, statuts, nombres — jamais un nom, jamais
// la clé, jamais le payload en clair (en trocken, contactName est remplacé par « <name> »).
// PAIE : aucun lien.

import { createClient } from "npm:@supabase/supabase-js@2";
import { lauf, modus, schluesselAufloesen } from "./kern.js";
import { mitZuschnitt, versandBereit, zuschnittAn, ZUSCHNITT_SUFFIX } from "./kern.js";   // M3 08.12 HOTFIX kraftstoff:beleg_zuschneiden_1208
import { abgleichLauf, schonDaAn } from "./kern.js";   // M3 08.12 kraftstoff:lexoffice_schon_da_1208
import { strengAn, bearerToken, pruefenAnfrage, vorabLauf, neuerTakt } from "./kern.js";   // M3 08.12 kraftstoff:lexoffice_streng_1208
import { vorschauAn, mitVorschau, kategorienLauf } from "./kern.js";   // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214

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

/** Comparaison en temps constant (comme netz-vorschlaege). */
function gleich(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a); const y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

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
// M3 08.12 streng : l'en-tête CORS de l'action « pruefen » (le navigateur) — jamais posé sous AUS.
// S2 (24.12.2026) : les origines de l'app seulement, la même liste que les autres fonctions (hier : « * »).
const kopfPruefen = (req: Request) => ({ ...corsKoepfe(req.headers.get("origin")), "Access-Control-Max-Age": "600" });
const PRUEFEN_KOERPER_MAX = 8 * 1024;
// « pruefen » : 120 recherches (ou refus) par compte et par minute, le rythme que Lexware accepte au total (2 par seconde).
const PRUEFEN_PLAFOND = 120, PRUEFEN_FENSTER_MS = 60_000;
const zaehler = new Map<string, number[]>();
async function strengLesen(url: string, key: string): Promise<boolean> {
  if (!url || !key) return false;
  try {
    const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
    const { data: rf } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    return strengAn(rf ? rf.value : null);
  } catch { return false; }
}
const envLexoffice = () => ({
  LEXOFFICE_API_KEY: Deno.env.get("LEXOFFICE_API_KEY") || "",
  LEXOFFICE_MODUS: Deno.env.get("LEXOFFICE_MODUS") || "",
  LEXOFFICE_CATEGORY_ID: Deno.env.get("LEXOFFICE_CATEGORY_ID") || "",
});
/** L'action « pruefen » (navigateur, jeton de l'utilisateur) — appelée seulement sous la clé streng AN. */
async function pruefen(req: Request, body: unknown, url: string, key: string): Promise<Response> {
  const antwort = (status: number, b: unknown) => Response.json(b, { status, headers: kopfPruefen(req) });
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!anon) return antwort(500, { fehler: "env fehlt" });
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  try {
    const env = await schluesselAufloesen(envLexoffice(), async () => {
      const { data, error } = await sb.rpc("lexoffice_api_schluessel_lesen");
      if (error) throw error;
      return typeof data === "string" ? data : "";
    });
    const r = await pruefenAnfrage({
      token: bearerToken(req.headers.get("authorization")), body, env, fetch,
      nutzer: async (token: string) => {
        const { data, error } = await sb.auth.getUser(token);
        if (error || !data || !data.user) return null;
        return { id: data.user.id };
      },
      auftrag: async (token: string, belegId: string, teilId: string | null) => {
        const ich = createClient(url, anon, { auth: { persistSession: false }, global: { fetch: fetchMitFrist, headers: { Authorization: `Bearer ${token}` } } });
        const { data, error } = await ich.rpc("kraftstoff_lexoffice_streng_auftrag", { p_beleg_id: belegId, p_teil_id: teilId });
        if (error) throw error;
        return data;
      },
      frei: (uid: string) => drosselErlaubt(sb, uid, "lexoffice_pruefen", PRUEFEN_PLAFOND, zaehler, Date.now(), PRUEFEN_FENSTER_MS),
      melden: async (id: number, treffer: Record<string, unknown> | null) => {
        const { data, error } = await sb.rpc("kraftstoff_lexoffice_schon_da_melden", { p_id: id, p_treffer: treffer, p_quelle: "abgleich" });
        if (error) throw error;
        return data;
      },
      protokoll: (eintrag: Record<string, unknown>) => console.log(JSON.stringify(eintrag)),
    });
    return antwort(r.status, r.body);
  } catch {
    console.log(JSON.stringify({ fn: "lexoffice-tankbeleg", aktion: "pruefen", fehler: "lauf" }));
    return antwort(500, { fehler: "lauf" });
  }
}

Deno.serve(async (req: Request) => {
  // M3 08.12 streng : le pré-vol CORS du navigateur, sous la clé seulement (AUS : le 405 d'hier)
  if (req.method === "OPTIONS" && await strengLesen(Deno.env.get("SUPABASE_URL") || "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "")) {
    return new Response(null, { status: ursprungErlaubt(req.headers.get("origin")) ? 204 : 403, headers: kopfPruefen(req) });
  }
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!key || !gleich(req.headers.get("authorization") || "", `Bearer ${key}`)) {
    // M3 08.12 streng : SEULE l'action « pruefen », sous la clé AN, est servie avec le jeton d'un utilisateur ; tout le
    // reste : le 401 d'hier, à l'octet.
    if (key) {
      const b: unknown = (await koerperLesen(req, PRUEFEN_KOERPER_MAX)).wert ?? null;   // trop grand ou illisible : le 401
      const u = Deno.env.get("SUPABASE_URL") || "";
      if (b && typeof b === "object" && (b as { aktion?: unknown }).aktion === "pruefen" && await strengLesen(u, key)) return pruefen(req, b, u, key);
    }
    return new Response("Unauthorized", { status: 401 });
  }
  const url = Deno.env.get("SUPABASE_URL") || "";
  if (!url) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  let menge: unknown = 10;
  let aktion: unknown = null;   // M3 08.12 schon-da : « abgleichen » (Abgleich à blanc demandé par le Büro) ; absent = le passage d'hier
  const { zuGross, wert: b } = await koerperLesen(req, 64 * 1024);
  if (zuGross) return Response.json({ fehler: "zu_gross" }, { status: 413 });
  if (b && typeof b === "object") { menge = (b as { menge?: unknown }).menge ?? 10; aktion = (b as { aktion?: unknown }).aktion ?? null; }   // corps vide : les valeurs par défaut
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  const envRoh = {
    LEXOFFICE_API_KEY: Deno.env.get("LEXOFFICE_API_KEY") || "",
    LEXOFFICE_MODUS: Deno.env.get("LEXOFFICE_MODUS") || "",
    LEXOFFICE_CATEGORY_ID: Deno.env.get("LEXOFFICE_CATEGORY_ID") || "",
  };
  try {
    // M9 (02.12) lexoffice-schluessel-app : env vide → la clé saisie dans l'app (Vault, 20261202000700), jamais journalisée
    // (hier : env seule)
    const env = await schluesselAufloesen(envRoh, async () => {
      const { data, error } = await sb.rpc("lexoffice_api_schluessel_lesen");
      if (error) throw error;
      return typeof data === "string" ? data : "";
    });
    // M3 08.12 HOTFIX kraftstoff:beleg_zuschneiden_1208 : AN → la pièce rognée (file:<id>-zuschnitt) part à la place de
    // l'original ; carte illisible = AUS : alors rien ne part (versandBereit, plus bas)
    let zAn = false;
    let sAn = false;   // M3 08.12 kraftstoff:lexoffice_schon_da_1208 — lue dans la MÊME lecture de read_from ; illisible = AUS
    let stAn = false;   // M3 08.12 kraftstoff:lexoffice_streng_1208 — même lecture ; illisible = AUS
    let vAn = false;   // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214 — même lecture ; illisible = AUS
    let karte: unknown = null;
    try {
      const { data: rf } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
      karte = rf ? rf.value : null;
      zAn = zuschnittAn(rf ? rf.value : null);
      sAn = schonDaAn(rf ? rf.value : null);
      stAn = strengAn(rf ? rf.value : null);
      vAn = vorschauAn(rf ? rf.value : null);
    } catch { karte = null; zAn = false; sAn = false; stAn = false; vAn = false; }
    // M3 08.12 schon-da : le Abgleich À BLANC (RPC kraftstoff_lexoffice_abgleichen → pg_net → ici). Jamais un POST
    // chez Lexware, jamais holen : il marque seulement (kraftstoff_lexoffice_schon_da_melden, quelle « abgleich »).
    if (aktion === "abgleichen" && sAn) {   // AUS : le corps est ignoré, le passage d'hier
      const { data: zeilen, error: fehlerHolen } = await sb.rpc("kraftstoff_lexoffice_abgleich_holen", { p_menge: 200 });
      if (fehlerHolen) throw fehlerHolen;
      const r = await abgleichLauf({
        auftraege: Array.isArray(zeilen) ? zeilen : [], env, fetch,
        melden: async (id: number, treffer: Record<string, unknown> | null) => {
          const { error } = await sb.rpc("kraftstoff_lexoffice_schon_da_melden", { p_id: id, p_treffer: treffer, p_quelle: "abgleich" });
          if (error) throw error;
        },
        protokoll: (eintrag: Record<string, unknown>) => console.log(JSON.stringify(eintrag)),
      });
      return Response.json(r);
    }
    // la pièce : app_state 'file:<id>' ({ name, type, data }) ; sinon le bucket privé kv-dateien (même nom d'objet).
    // Pour un Zuschnitt (streng) : une erreur de lecture LÈVE (reprise), seule l'absence rend null.
    const ladenRoh = async (id: string) => {
      const streng = id.endsWith(ZUSCHNITT_SUFFIX);
      const { data, error } = await sb.from("app_state").select("value").eq("key", "file:" + id).maybeSingle();
      if (streng && error) throw error;
      let o: { data?: string } | null = null;
      try { o = data && data.value ? JSON.parse(data.value) : null; } catch { o = null; }
      if (o && typeof o.data === "string") return o;
      const { data: blob, error: fehlerBlob } = await sb.storage.from("kv-dateien").download("file:" + id);
      if (!blob) {
        if (streng && fehlerBlob && !/not.?found|404|400/i.test(String((fehlerBlob as { message?: unknown }).message || "") + String((fehlerBlob as { statusCode?: unknown }).statusCode || ""))) throw fehlerBlob;
        return null;
      }
      try { const s = JSON.parse(await blob.text()); return s && typeof s.data === "string" ? s : null; } catch { return null; }
    };
    // M3 08.12 streng, 2e ordre « EN AMONT » (AUS : rien, le passage d'hier) : avant l'envoi, les unités en attente jamais
    // vérifiées le sont, au même métronome que le passage (2 req/s, budget partagé) ; jamais un POST.
    const takt = neuerTakt();
    let vorab: Record<string, unknown> | null = null;
    if (stAn) {
      try {
        const { data: offen, error: fehlerVorab } = await sb.rpc("kraftstoff_lexoffice_vorab_holen", { p_menge: 20 });
        if (fehlerVorab) throw fehlerVorab;
        if (Array.isArray(offen) && offen.length) {
          vorab = await vorabLauf({ auftraege: offen, env, fetch, takt,
            melden: async (id: number, treffer: Record<string, unknown> | null) => {
              const { error } = await sb.rpc("kraftstoff_lexoffice_schon_da_melden", { p_id: id, p_treffer: treffer, p_quelle: "abgleich" });
              if (error) throw error;
            },
            protokoll: (eintrag: Record<string, unknown>) => console.log(JSON.stringify(eintrag)) });
        }
      } catch { vorab = { aktion: "vorab", fehler: 1 }; }   // l'envoi suit : il cherche de toute façon avant chaque POST
    }
    // AUTO-GELD 14.12 HOTFIX (AUS : rien) : les catégories d'achat LUES chez Lexoffice, une fois par jour (GET seul), pour
    // la feuille « Vor dem Senden prüfen » ; un échec n'arrête pas l'envoi (la catégorie d'hier reste proposée).
    let kat: Record<string, unknown> | null = null;
    if (vAn) {
      try {
        const { data: alter } = await sb.rpc("kraftstoff_lexoffice_kategorien_alter");
        kat = await kategorienLauf({ env, fetch, alter: alter ?? null, melden: async (liste: unknown[]) => {
          const { error } = await sb.rpc("kraftstoff_lexoffice_kategorien_melden", { p_liste: liste });
          if (error) throw error;
        } });
      } catch { kat = { kategorien: "fehler" }; }
    }
    // A4 24.12 (réponse du Chef) : sans rognage ou sans recherche, l'envoi réel attend ; aucune ligne n'est réclamée
    const tor = versandBereit(karte, env);
    if (!tor.bereit) {
      console.log(JSON.stringify({ fn: "lexoffice-tankbeleg", modus: "echt", schritt: "wartet_auf_pruefung", fehlt: tor.fehlt }));
      return Response.json({ geholt: 0, wartet_auf_pruefung: tor.fehlt, ...(vorab ? { vorab } : {}), ...(kat ? kat : {}) });
    }
    const r = await lauf({
      ...(stAn ? { takt } : {}),
      menge, env, fetch,
      holen: async (n: number) => {
        // p_modus (20261201005140) : en mode TROCKEN, holen ne prend jamais une ligne déjà passée en trocken puis
        // re-freigegeben (elle attend la clé) et ne pose pas le drapeau « POST tenté ».
        const { data, error } = await sb.rpc("kraftstoff_lexoffice_holen", { p_menge: n, p_modus: modus(env) });
        if (error) throw error;
        let zeilen = Array.isArray(data) ? data : [];
        // AUTO-GELD 14.12 HOTFIX (AUS : rien) : ce qui a été réglé avant l'envoi part tel quel — illisible = la ligne revient plus tard
        if (vAn && zeilen.length) {
          const { data: werte, error: fehlerWerte } = await sb.rpc("kraftstoff_lexoffice_vorschau_werte",
            { p_ids: zeilen.map((z: { id?: unknown }) => z.id) });
          if (fehlerWerte) throw fehlerWerte;
          zeilen = mitVorschau(zeilen, werte);
        }
        // M3 08.12 schon-da (AUS : rien) : le drapeau « Doch senden » des lignes réclamées (holen ne le rend pas)
        if (sAn && zeilen.length) {
          const { data: doch, error: fehlerDoch } = await sb.rpc("kraftstoff_lexoffice_schon_da_flags",
            { p_ids: zeilen.map((z: { id?: unknown }) => z.id) });
          if (fehlerDoch) throw fehlerDoch;
          const d = doch && typeof doch === "object" ? doch as Record<string, unknown> : {};
          // M3 08.12 streng (AUS : le drapeau d'hier) : AN → « Doch senden » ignoré, la recherche vaut pour toutes les lignes
          return zeilen.map((z: { id?: unknown }) => ({ ...z, doch_senden: !stAn && d[String(z.id)] === true }));
        }
        return zeilen;
      },
      ergebnis: async (id: number, e: Record<string, unknown>) => {
        if (e.ergebnis === "bereits_in_lexoffice") {   // M3 08.12 schon-da : aucun voucher créé, la ligne est marquée
          const { error } = await sb.rpc("kraftstoff_lexoffice_schon_da_melden", { p_id: id, p_treffer: e.schon_da ?? null, p_quelle: "versand" });
          if (error) throw error;
          return;
        }
        const { error } = await sb.rpc("kraftstoff_lexoffice_ergebnis", {
          p_id: id, p_ergebnis: e.ergebnis, p_klasse: e.klasse ?? null, p_fehler: e.fehler ?? null,
          p_voucher_id: e.voucher_id ?? null, p_hochgeladen: e.hochgeladen ?? {},
          p_adoption: e.adoption ?? null,   // 20261201005150 (N1) : un voucher TROUVÉ, comparé — jamais le nom
        });
        if (error) throw error;
      },
      laden: mitZuschnitt(ladenRoh, zAn),
      protokoll: (eintrag: Record<string, unknown>) => console.log(JSON.stringify(eintrag)),
      schonDaPruefen: sAn,   // M3 08.12 schon-da (AUS : false, le passage d'hier)
    });
    return Response.json({ ...r, ...(vorab ? { vorab } : {}), ...(kat ? kat : {}) });
  } catch (e) {
    const status = e && typeof e === "object" && "code" in e ? String((e as { code?: unknown }).code).replace(/[^A-Za-z0-9]/g, "").slice(0, 10) : "";
    console.log(JSON.stringify({ fn: "lexoffice-tankbeleg", fehler: "lauf", code: status }));
    return Response.json({ fehler: "lauf", code: status }, { status: 500 });
  }
});
