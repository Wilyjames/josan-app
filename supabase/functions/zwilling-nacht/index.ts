// Edge Function "zwilling-nacht" — T3, la nuit au serveur (24.12.2026, ZWILLING-SMART-3).
// Un appel = une tranche du calcul « der Zwilling probt morgen » (kern.js). N'écrit jamais dans le plan, n'envoie rien.
// PORTE : la clé service (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, appel à la main), ou l'horloge (x-uhr-zeit / x-uhr-sig, HMAC jugé par la base :
// zwilling_nacht_tor, migration 20261224015900) ; sinon 401. Déploiement avec --no-verify-jwt. {"messen":true} (clé service, ou signature de la base) : mesure à blanc, des nombres seulement.
// DÉPLOIEMENT : le coordinateur, projet de test d'abord (docs/schalter/zwilling-nacht-server-1224.md). Jamais par le lot.
// Env (injectés par la plateforme, aucun secret dans le dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

import { createClient } from "npm:@supabase/supabase-js@2";
import { nachtLauf, nachtMessen, standLesen, FUNKTION_VERSION } from "./rechner.gen.js";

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

const berlin = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const plus = (tag: string, n: number) => new Date(Date.parse(`${tag}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const dienst = !!key && gleich(req.headers.get("authorization") || "", `Bearer ${key}`);
  const zeit = req.headers.get("x-uhr-zeit") || "", sig = req.headers.get("x-uhr-sig") || "";
  if (!dienst && !(key && url && /^[0-9]{10}$/.test(zeit) && /^[0-9a-f]{64}$/.test(sig))) return new Response("Unauthorized", { status: 401 });
  if (!url) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  const rpc = async (name: string, args: Record<string, unknown>) => { const { data, error } = await sb.rpc(name, args); if (error) throw new Error(`${name}: ${error.message}`); return data; };
  if (!dienst) {
    const tor = await sb.rpc("zwilling_nacht_tor", { p_zeit: zeit, p_sig: sig });
    if (tor.error || tor.data !== true) return new Response("Unauthorized", { status: 401 });
  }
  const db = {
    appState: async (k: string) => {
      const { data, error } = await sb.from("app_state").select("value").eq("key", k).maybeSingle();
      if (error) throw new Error("app_state nicht lesbar: " + error.message);
      return data ? data.value : null;
    },
    tuer: async (keys: string[]) => { const { data, error } = await sb.rpc("kv_tabellen_lesen", { p_keys: keys }); return error ? null : data; },
    werDa: (von: string, bis: string) => rpc("verfuegbarkeit_woche_lesen", { p_von: von, p_bis: bis }),   // « Wer ist da? », clé plan:verfuegbarkeit_woche_1226
    standardwerte: async () => {
      const { data, error } = await sb.from("standardwerte").select("schluessel,wert").eq("aktiv", true);
      if (error) throw new Error("standardwerte nicht lesbar: " + error.message);
      return data || [];
    },
    praefix: async (p: string) => {   // le cache de la carte (geo:, route:), par pages de mille
      const aus: Record<string, unknown> = {};
      for (let ab = 0; ; ab += 1000) {
        const { data, error } = await sb.from("app_state").select("key,value").like("key", `${p}%`).order("key").range(ab, ab + 999);
        if (error) throw new Error("app_state nicht lesbar: " + error.message);
        for (const z of data || []) aus[z.key] = typeof z.value === "string" ? JSON.parse(z.value) : z.value;
        if (!data || data.length < 1000) return aus;
      }
    },
    planWochen: async () => {
      const { data, error } = await sb.from("plan_wochen").select("tag,monday").not("kopf", "is", null).is("deleted_at", null).order("monday", { ascending: true });
      if (error) throw new Error("plan_wochen nicht lesbar: " + error.message);
      return data || [];
    },
    planWochenLesen: async (montage: string[]) => (await rpc("netz_plan_wochen_lesen", { p_montage: montage })) || [],
  };
  const karteLesen = async () => {
    const { data, error } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    if (error) throw error;
    return data ? data.value : {};
  };
  const standHolen = ({ karte, heute }: { karte: Record<string, unknown>; heute: string }) => standLesen({ db, karte, heute });
  try {
    const wunsch = (await koerperLesen(req, 1000)).wert;   // après la porte : clé service ou signature de la base
    if (wunsch?.messen === true) {
      const heute = berlin(Date.now()), ab = Number.isInteger(wunsch.ab) && wunsch.ab >= 0 ? wunsch.ab : 0;
      return Response.json({ version: FUNKTION_VERSION, ...(await nachtMessen({ karteLesen, standHolen, heute, tag: plus(heute, 1), ab, vergleich: wunsch.vergleich === true })) });
    }
    const r = await nachtLauf({ karteLesen, standHolen, nehmen: () => rpc("zwilling_nacht_nehmen", {}), speichern: (m: string, p: unknown) => rpc("zwilling_nacht_speichern", { p_marke: m, p }),
      scheitern: (m: string, g: string) => rpc("zwilling_nacht_scheitern", { p_marke: m, p_grund: g }) });
    return Response.json({ version: FUNKTION_VERSION, ...r });
  } catch (e) {
    console.error("zwilling-nacht:", String((e as Error)?.message || e).slice(0, 300));   // le texte brut reste au journal du serveur
    return Response.json({ version: FUNKTION_VERSION, fehler: "Abbruch" }, { status: 500 });
  }
});
