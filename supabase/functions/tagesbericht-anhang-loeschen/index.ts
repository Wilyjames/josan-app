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
// Réponse : { version, menge, geholt, entfernt, schon_weg, ausgetragen, fehler, ungueltig, mehr, ok } — des nombres
// seulement. `mehr: true` = la file avait au moins `menge` lignes : relancer. AUCUNE HORLOGE ici (pas de pg_cron, pas
// de HMAC) : une planification éventuelle est une décision à part (forme de push_uhr_ticken / push_dispatch_tor).
//
// PORTE : seul un appel portant la clé service (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, injectée par la
// plateforme) est servi ; sinon 401. Aucun appel du navigateur (pas de bloc CORS : la fonction n'est pas dans la
// liste BROWSER de src/__tests__/s2/s2-edge-funktionen.test.js).
// Env (injectés par la plateforme, aucun secret dans le dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
// Aucune clé read_from lue : tagesbericht:aufbewahrung_loeschen n'est ni lue ni touchée.
// PAIE : aucun lien.

import { createClient } from "npm:@supabase/supabase-js@2";
import { loeschLauf, FUNKTION_VERSION } from "./kern.js";

const FILE = "tagesbericht_anhang_loeschauftraege";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !key) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  if ((req.headers.get("authorization") || "") !== `Bearer ${key}`) return new Response("Unauthorized", { status: 401 });
  let menge: unknown = undefined;
  try { const b = await req.json(); if (b && typeof b === "object") menge = (b as { menge?: unknown }).menge; } catch { /* corps vide */ }
  const sb = createClient(url, key, { auth: { persistSession: false } });
  try {
    const r = await loeschLauf({
      menge,
      holen: async (n: number) => {
        const { data, error } = await sb.from(FILE).select("bucket, pfad")
          .order("eingereiht_am", { ascending: true }).order("pfad", { ascending: true }).limit(n);
        if (error) throw error;
        return data || [];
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
