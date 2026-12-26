// Edge Function "lohnkosten-rechnen" (Z2, 24.12.2026) — die Summe der Lohnkosten je Baustelle für die Statistik, vom Server gerechnet.
//  · rechner.gen.js : die Rechenfunktionen der App in einem Paket (scripts/lohn-server-buendel-1224.mjs ; nach jeder Änderung am Lohn neu bauen) ;
//  · Migration 20261224009200 : die Uhr (alle 5 Minuten), das Lesen, das Ablegen ; 20261226010500 : ein Monat nach dem anderen. Bank : src/__tests__/z2-1224/lohnkosten-server-pglite.test.js.
// Nur der Dienstschlüssel (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>) wird bedient ; ohne ihn 401. Kein Aufruf aus dem Browser, kein CORS.
// Deployen mit --no-verify-jwt, wie netz-vorschlaege. Env von der Plattform : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// Die Antwort nennt nie einen Betrag, einen Namen oder eine Baustelle.

import { createClient } from "npm:@supabase/supabase-js@2";
import { lauf } from "./kern.js";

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
  if (!key || !gleich(req.headers.get("authorization") || "", `Bearer ${key}`)) return new Response("Unauthorized", { status: 401 });
  if (!url) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  const { zuGross, wert } = await koerperLesen(req, 1000);
  if (zuGross) return new Response("Payload Too Large", { status: 413 });
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  const rpc = async (name: string, args: Record<string, unknown>) => {
    const { data, error } = await sb.rpc(name, args);
    if (error) throw new Error(`${name}: ${error.message}`);
    return data;
  };
  const r = await lauf({ monat: wert?.monat, rpc });
  // der rohe Text (Tabellen, Meldungen der Base) bleibt im Server-Protokoll und in lohnkosten_server_monate
  if (!r.ok) console.error("lohnkosten-rechnen:", r.fehler);
  // 26.12.2026 : fehlen Daten (kern.js DATEN_GRUENDE, feste Sätze), ist das eine Antwort (422, mit Grund) und keine Störung (500)
  if (!r.ok) return Response.json({ ok: false, monat: r.monat, fehler: r.daten ? r.fehler : "Abbruch" }, { status: !r.monat ? 400 : r.daten ? 422 : 500 });
  return Response.json(r);
});
