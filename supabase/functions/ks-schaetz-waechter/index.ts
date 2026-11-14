// Edge Function "ks-schaetz-waechter" — T40 étape 5 (M3.t40e5, 13.11.2026).
// La cloche « Kraftstoff über der Wochenschätzung » posée par le SERVEUR, plus seulement par l'écran.
//  · kern.js         : la porte (read_from["kraftstoff:alarm_server"] lu d'abord ; AUS → rien d'autre lu, rien écrit) ;
//  · serverQuellen.js : les 8 sources, relues selon le MÊME interrupteur que l'app, normaliseurs de l'app importés ;
//  · schaetzLauf.js  : la colle de l'écran ; public.ks_schaetz_glocken_fuehren (402140) : l'écriture, une fois.
// Bancs : src/__tests__/t40/ks-schaetz-waechter-tor-pglite.test.js, -kv-gleich-pglite, -gleich-pglite (égalité avec l'écran sur PGlite).
// DÉCLARÉ : planung=tables (et planung absente = TEAM_STANDARD) n'est pas branché : la source lève, rien n'est écrit.
// PAS D'HORLOGE NI DE HMAC ici (étape 6, pas commencée, NON de M4 pour l'instant). En attendant, seul un appel portant
// la clé service (Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>, injectée par la plateforme) est servi ; sinon 401.
// DÉPLOIEMENT : M4 seulement, staging d'abord. Jamais par le lot.
// Env (injectés par la plateforme, aucun secret dans le dépôt) : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

import { createClient } from "npm:@supabase/supabase-js@2";
import { waechterLauf, berlinTag, FUNKTION_VERSION } from "./kern.js";
import { serverQuellen } from "./serverQuellen.js";
import { schalterLeserSetzen } from "../../../src/lib/schalterKarte.js";
import { schaetzLauf } from "../../../src/modules/kraftstoff/schaetzLauf.js";
import { FAHRZEUG_SPALTEN, FAHRZEUG_AUSSER_DIENST } from "../../../src/modules/kraftstoff/fuelreqRein.js";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !key) return Response.json({ fehler: "env fehlt" }, { status: 500 });
  if ((req.headers.get("authorization") || "") !== `Bearer ${key}`) return new Response("Unauthorized", { status: 401 });
  const sb = createClient(url, key, { auth: { persistSession: false } });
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
  try {
    const r = await waechterLauf({
      karteLesen, lauf: schaetzLauf, fuehren, heuteIsoTag: berlinTag(), leserSetzen: schalterLeserSetzen,
      quellenBauen: ({ karte, heuteIsoTag }: { karte: Record<string, unknown>; heuteIsoTag: string }) => serverQuellen({ db, karte, heuteIsoTag }),
    });
    return Response.json({ version: FUNKTION_VERSION, ...r });
  } catch (e) {
    return Response.json({ version: FUNKTION_VERSION, fehler: String((e as Error)?.message || e) }, { status: 500 });
  }
});
