// Edge Function "ks-schaetz-waechter" — T40 étape 5 (M3.t40e5, 13.11.2026).
// La cloche « Kraftstoff über der Wochenschätzung » posée par le SERVEUR, plus seulement par l'écran.
// Le noyau est kern.js (JS pur, partagé avec le banc src/__tests__/t40/ks-schaetz-waechter-tor-pglite.test.js).
//
// ÉTAT : porte AUS ; 2 sources sur 8 prêtes (kvQuelle.js : unterkunft, distanz/matrix, banc d'égalité vert). Les 6 autres
// attendent le OUI de M4 (normaliseurs à extraire, bus …b1pw) : quellenBauen n'est pas posé, sous AN rien n'est écrit.
// PAS D'HORLOGE NI DE HMAC ici (étape 6, pas commencée). En attendant, seul un appel portant la clé service
// (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, injectée par la plateforme) est servi ; tout autre → 401.
// DÉPLOIEMENT : M4 seulement, staging d'abord. Jamais par le lot.
//
// Env (injectés par la plateforme, aucun secret dans le dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

import { createClient } from "npm:@supabase/supabase-js@2";
import { waechterLauf, berlinTag, FUNKTION_VERSION } from "./kern.js";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !key) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  if ((req.headers.get("authorization") || "") !== `Bearer ${key}`) return new Response("Unauthorized", { status: 401 });
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const karteLesen = async () => {
    const { data, error } = await sb.from("app_config").select("value").eq("key", "read_from").maybeSingle();
    if (error) throw error;
    return data ? data.value : {};
  };
  const r = await waechterLauf({ karteLesen, heuteIsoTag: berlinTag() });
  return Response.json({ version: FUNKTION_VERSION, ...r });
});
