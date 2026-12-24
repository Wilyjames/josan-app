// Edge Function "ks-schaetz-waechter" — T40 étape 5 (M3.t40e5, 13.11.2026).
// La cloche « Kraftstoff über der Wochenschätzung » posée par le SERVEUR, plus seulement par l'écran.
//  · kern.js         : la porte (read_from["kraftstoff:alarm_server"] lu d'abord ; AUS → rien d'autre lu, rien écrit) ;
//  · serverQuellen.js : les 8 sources, relues selon le MÊME interrupteur que l'app, normaliseurs de l'app importés ;
//  · schaetzLauf.js  : la colle de l'écran ; public.ks_schaetz_glocken_fuehren (402140) : l'écriture, une fois.
// Bancs : src/__tests__/t40/ks-schaetz-waechter-tor-pglite.test.js, -kv-gleich-pglite, -gleich-pglite (égalité avec l'écran sur PGlite).
// planung=tables : lu en lecture seule (plan_wochen + netz_plan_wochen_lesen).
// PORTE : ou la clé service (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, appel à la main), ou l'horloge
// (x-uhr-zeit / x-uhr-sig, HMAC jugé par la base : ks_schaetz_waechter_tor, migration 20261224008400) ; sinon 401.
// La fonction ne connaît pas le secret. Déploiement avec --no-verify-jwt (appel pg_net sans jeton).
// DÉPLOIEMENT : le coordinateur, staging d'abord (docs/schalter/kraftstoff-alarm-server.md). Jamais par le lot.
// Env (injectés par la plateforme, aucun secret dans le dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

import { createClient } from "npm:@supabase/supabase-js@2";
// La règle et les sources viennent d'UN paquet (scripts/ks-waechter-buendel-1224.mjs) : sans lui le déploiement envoie tout src/ (413).
import { waechterLauf, waechterProbe, berlinTag, FUNKTION_VERSION, serverQuellen, schalterLeserSetzen, schaetzLauf, FAHRZEUG_SPALTEN, FAHRZEUG_AUSSER_DIENST } from "./rechner.gen.js";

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
/** Vergleich in fester Zeit (wie netz-vorschlaege). */
function gleich(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a); const y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const dienst = !!key && gleich(req.headers.get("authorization") || "", `Bearer ${key}`);
  const zeit = req.headers.get("x-uhr-zeit") || "";
  const sig = req.headers.get("x-uhr-sig") || "";
  if (!dienst && !(key && url && /^[0-9]{10}$/.test(zeit) && /^[0-9a-f]{64}$/.test(sig))) return new Response("Unauthorized", { status: 401 });
  if (!url) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  if (!dienst) {
    const tor = await sb.rpc("ks_schaetz_waechter_tor", { p_zeit: zeit, p_sig: sig });
    if (tor.error || tor.data !== true) return new Response("Unauthorized", { status: 401 });
  }
  const db = {
    appState: async (k: string) => {
      const { data, error } = await sb.from("app_state").select("value").eq("key", k).maybeSingle();
      if (error) throw new Error("app_state: " + error.message);
      return data ? data.value : null;
    },
    tuer: async (keys: string[]) => {
      const { data, error } = await sb.rpc("kv_tabellen_lesen", { p_keys: keys });
      return error ? null : data;
    },
    fahrzeugeZeilen: async () => {
      const { data, error } = await sb.from("fahrzeuge").select(FAHRZEUG_SPALTEN).neq("status", FAHRZEUG_AUSSER_DIENST).order("kennzeichen");
      if (error) throw new Error("fahrzeuge: " + error.message);
      return data || [];
    },
    planWochen: async () => {
      const { data, error } = await sb.from("plan_wochen").select("tag,monday").not("kopf", "is", null).is("deleted_at", null).order("monday", { ascending: true });
      if (error) throw new Error("plan_wochen: " + error.message);
      return data || [];
    },
    planWochenLesen: async (montage: string[]) => {
      const { data, error } = await sb.rpc("netz_plan_wochen_lesen", { p_montage: montage });
      if (error) throw new Error("netz_plan_wochen_lesen: " + error.message);
      return data || [];
    },
  };
  const karteLesen = async () => {
    const { data, error } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    if (error) throw error;
    return data ? data.value : {};
  };
  const fuehren = async (p: unknown) => {
    const { data, error } = await sb.rpc("ks_schaetz_glocken_fuehren", { p });
    if (error) throw new Error("ks_schaetz_glocken_fuehren: " + error.message);
    return data;
  };
  const melden = async (ok: boolean, grund: string) => {
    const { error } = await sb.rpc("ks_schaetz_waechter_melden", { p_ok: ok, p_grund: grund });
    if (error) console.error("ks-schaetz-waechter: Meldung nicht angenommen", error.message);
  };
  const quellenBauen = ({ karte, heuteIsoTag }: { karte: Record<string, unknown>; heuteIsoTag: string }) => serverQuellen({ db, karte, heuteIsoTag });
  // Passage à blanc {"trocken":true} : clé service seulement (jamais l'horloge) ; rien n'est écrit.
  const trocken = dienst && (await koerperLesen(req, 1000)).wert?.trocken === true;
  const empfaenger = async (an: string) => {
    const { data, error } = await sb.rpc("glocke_empfaenger", { p_an: an });
    if (error) throw new Error("glocke_empfaenger: " + error.message);
    return (data || []).map((z: any) => (typeof z === "string" ? z : z?.glocke_empfaenger));
  };
  const bestand = async () => {
    const alle: unknown[] = [];
    for (let von = 0; ; von += 1000) {
      const { data, error } = await sb.from("notifications").select("empfaenger_id,quelle_id,zurueckgezogen_am")
        .eq("typ", "kraftstoff_ueber_schaetzung").order("id").range(von, von + 999);
      if (error) throw new Error("notifications: " + error.message);
      alle.push(...(data || []));
      if (!data || data.length < 1000) return alle;
    }
  };
  try {
    const gemeinsam = { karteLesen, lauf: schaetzLauf, heuteIsoTag: berlinTag(), leserSetzen: schalterLeserSetzen, quellenBauen };
    const r = trocken
      ? await waechterProbe({ ...gemeinsam, empfaenger, bestand })
      : await waechterLauf({ ...gemeinsam, fuehren, melden });
    return Response.json({ version: FUNKTION_VERSION, ...r });
  } catch (e) {
    // S2 (24.12.2026) : der rohe Text (Tabellen, Meldungen der Base) bleibt im Server-Protokoll
    console.error("ks-schaetz-waechter:", String((e as Error)?.message || e).slice(0, 300));
    return Response.json({ version: FUNKTION_VERSION, fehler: "Abbruch" }, { status: 500 });
  }
});
