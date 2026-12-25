// Edge Function "dateien-auslagern" — geprüfte Dateien aus app_state auslagern und zurückholen (25.12.2026, K7).
// Ein Anruf = EIN Auftrag aus public.kv_dateien_lauf (docs/schalter/dateien-auslagern-1225.md).
// PORTE : das Einmal-Ticket der Basis (x-lauf-ticket, 2 Minuten, nur einmal gültig : kv_dateien_lauf_nehmen) ; sonst 401.
// Auslagern verweigert die Basis, solange read_from["dateien:auslagern_1225"] nicht 'an' ist. Es wird nichts gelöscht.
// DÉPLOIEMENT : le coordinateur, projet de test d'abord, mit --no-verify-jwt. Jamais par le lot.
// Env (von der Plattform, kein Geheimnis im Dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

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

const sha256 = async (text: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))), (x) => x.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "", key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const ticket = req.headers.get("x-lauf-ticket") || "";
  if (!/^[0-9a-f]{64}$/.test(ticket)) return new Response("Unauthorized", { status: 401 });
  if (!url || !key) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  const rpc = async (name: string, args: Record<string, unknown>) => { const { data, error } = await sb.rpc(name, args); if (error) throw new Error(`${name}: ${error.message}`); return data; };
  try {
    await koerperLesen(req, 1000);
    const auftrag = await rpc("kv_dateien_lauf_nehmen", { p_ticket: ticket });
    if (!auftrag) return new Response("Unauthorized", { status: 401 });
    const arbeit = (async () => {
      const { bericht, keys } = await lauf({
        auftrag, sha256,
        objekt: async (k: string) => {
          const { data, error } = await sb.storage.from("kv-dateien").download(k);
          if (data) return new TextDecoder("utf-8", { ignoreBOM: true }).decode(await data.arrayBuffer());
          if (/not.?found/i.test(String(error?.message || ""))) return null;
          throw new Error("Ablage nicht lesbar");
        },
        auslagern: (k: string, s: string) => rpc("kv_datei_auslagern", { p_key: k, p_sha: s }),
        zurueckholen: (k: string, w: string) => rpc("kv_datei_zurueckholen", { p_key: k, p_wert: w }),
      });
      await rpc("kv_dateien_lauf_fertig", { p_id: auftrag.id, p_keys: keys, p_ergebnis: bericht });
    })().catch((e) => console.error("dateien-auslagern:", String((e as Error)?.message || e).slice(0, 200)));
    // pg_net wartet nur kurz : die Antwort geht gleich, die Arbeit läuft weiter, das Ergebnis steht in kv_dateien_lauf
    (globalThis as any).EdgeRuntime?.waitUntil ? (globalThis as any).EdgeRuntime.waitUntil(arbeit) : await arbeit;
    return Response.json({ angenommen: true, aktion: auftrag.aktion, dateien: auftrag.zeilen.length });
  } catch (e) {
    console.error("dateien-auslagern:", String((e as Error)?.message || e).slice(0, 200));
    return Response.json({ fehler: "Abbruch" }, { status: 500 });
  }
});
