// ============================================================
//  23.12.2026 — LA LISTE DES COMPTES (`admin-accounts`, action « list »), demandée seulement par qui le serveur laisse lire.
//  La fonction de bord juge : compte du bureau ET (sonder.vollzugriff OU sonder.mitarbeiter_einladen OU ansicht.diagnose). Sans l'un d'eux : 403.
//  Ici la même règle (refusVorab1218.js#REGEL.KONTEN_LISTE, clé fix:refus_vorab_1218) ; à la place de l'appel, le même refus, avec son 403 :
//  chaque appelant le traite comme hier. Droits inconnus : on demande, le serveur juge.
// ============================================================
import { vorabRpc, REGEL } from "./refusVorab1218.js";

/** → { data, error }, la forme de `functions.invoke`. */
export const kontenListeRufen = (supabase) => vorabRpc("admin-accounts", REGEL.KONTEN_LISTE,
  () => supabase.functions.invoke("admin-accounts", { body: { action: "list" } }), { warten: true })
  .then((r) => (r && r.error && r.error.vorab ? { data: null, error: { ...r.error, context: { status: 403 } } } : r));
