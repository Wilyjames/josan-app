// Edge Function "tagesbericht-anhang-loeschen" — vide la file public.tagesbericht_anhang_loeschauftraege
// (20261128150000 ①) : retire chaque fichier du bucket privé `tagesbericht-anhang` par l'API Storage, PUIS efface sa
// ligne. Décision de la propriétaire du 28.11.2026 (purge Q5 et retrait Art. 17, 20261128300000).
//  · kern.js : le passage (borné, prudent, idempotent, journal sans nom) — banc :
//    src/modules/tagesbericht/__tests__/anhang-loeschen-pglite.test.js
//  · ici : la colle (service_role) et la porte.
//
// LIVRÉE PRÊTE, NI DÉPLOYÉE NI PLANIFIÉE. Le déploiement est un geste de la coordination (M4), staging d'abord :
//
//   npx supabase functions deploy tagesbericht-anhang-loeschen --project-ref <ref du monde> --use-api
//
// puis, pour un passage à la main (le corps est facultatif ; menge 1..100, défaut 25) :
//
//   curl -sS -X POST "https://<ref du monde>.supabase.co/functions/v1/tagesbericht-anhang-loeschen" \
//     -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" -H "Content-Type: application/json" -d '{"menge":25}'
//
// Réponse : { version, menge, geholt, entfernt, schon_weg, ausgetragen, fehler, ungueltig, beiseite_neu, offen,
// beiseite, mehr, ok } — des nombres seulement. `mehr: true` = au moins `menge` lignes servies : relancer.
// DSGVO2 (20261128410000) : la file ne se bloque plus — `holen` passe par tagesbericht_anhang_loeschauftraege_holen
// (jamais essayées d'abord, puis essayées le plus anciennement ; jamais une ligne mise de côté), chaque échec est
// compté par tagesbericht_anhang_loeschauftrag_fehlschlag (après 10 : mise de côté, jamais effacée), `stand` donne
// offen / beiseite au journal. Remettre une ligne mise de côté en jeu (acte de la coordination, en SQL) :
//   update public.tagesbericht_anhang_loeschauftraege set versuche = 0, letzter_versuch = null, beiseite_am = null
//    where beiseite_am is not null;
// PLANIFICATION (acte de la coordination, jamais par le lot) : pg_cron + pg_net, la clé service lue au Vault à chaque
// appel (comme push_uhr_ticken lit push_dispatch_secret) — aucun secret dans un fichier. Le texte exact du job est
// dans le rapport du lot DSGVO2 ; il n'appelle la fonction que si une ligne est servable.
//
// PORTE : seul un appel portant la clé service (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, injectée par la
// plateforme) est servi ; sinon 401. Aucun appel du navigateur (pas de bloc CORS : la fonction n'est pas dans la
// liste BROWSER de src/__tests__/s2/s2-edge-funktionen.test.js).
// Env (injectés par la plateforme, aucun secret dans le dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// Aucune clé read_from lue : tagesbericht:aufbewahrung_loeschen n'est ni lue ni touchée.
// PAIE : aucun lien.

import { createClient } from "npm:@supabase/supabase-js@2";
import { loeschLauf, FUNKTION_VERSION } from "./kern.js";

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

const FILE = "tagesbericht_anhang_loeschauftraege";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!key || !gleich(req.headers.get("authorization") || "", `Bearer ${key}`)) return new Response("Unauthorized", { status: 401 });
  if (!url) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  const { zuGross, wert: b } = await koerperLesen(req, 64 * 1024);
  if (zuGross) return Response.json({ fehler: "zu_gross" }, { status: 413 });
  const menge: unknown = b && typeof b === "object" ? (b as { menge?: unknown }).menge : undefined;   // corps vide = undefined
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });
  try {
    const r = await loeschLauf({
      menge,
      holen: async (n: number) => {
        const { data, error } = await sb.rpc("tagesbericht_anhang_loeschauftraege_holen", { p_menge: n });
        if (error) throw error;
        return data || [];
      },
      fehlschlag: async (bucket: string, pfad: string) => {
        const { data, error } = await sb.rpc("tagesbericht_anhang_loeschauftrag_fehlschlag", { p_bucket: bucket, p_pfad: pfad });
        if (error) throw error;
        return data;
      },
      stand: async () => {
        const { data, error } = await sb.rpc("tagesbericht_anhang_loeschauftraege_stand");
        if (error) throw error;
        return data;
      },
      entfernen: async (bucket: string, pfad: string) => {
        const { data, error } = await sb.storage.from(bucket).remove([pfad]);
        if (error) return { fehler: error };
        return { entfernt: Array.isArray(data) && data.length > 0 };
      },
      austragen: async (bucket: string, pfad: string) => {
        const { error } = await sb.from(FILE).delete().eq("bucket", bucket).eq("pfad", pfad);
        if (error) throw error;
      },
      // des nombres et des genres d'erreur seulement (kern.js ④) : jamais un chemin ni un nom de fichier
      protokoll: (eintrag: Record<string, unknown>) => console.log(JSON.stringify({ fn: "tagesbericht-anhang-loeschen", ...eintrag })),
    });
    return Response.json(r, { status: "grund" in r ? 500 : 200 });   // grund = la file illisible
  } catch {
    console.log(JSON.stringify({ fn: "tagesbericht-anhang-loeschen", ereignis: "abbruch" }));
    return Response.json({ version: FUNKTION_VERSION, fehler: "Abbruch" }, { status: 500 });
  }
});
