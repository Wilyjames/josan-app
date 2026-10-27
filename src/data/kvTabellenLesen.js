// ============================================================
//  27.10.2026 · W4 « Lese-Umstellung » — LA LECTURE D'UNE CLÉ KV PAR SES
//  TABLES, côté navigateur.
//
//  supabase.js (get, getViele) demande ici quelles clés passent par la porte
//  kv_tabellen_lesen (migration 20261027060000) : celles d'un domaine du
//  registre (kvLeseQuellen.js) dont read_from["kvs:<d>"] vaut dual ou tables.
//  Toutes les autres lisent app_state, comme avant. Même forme de retour que
//  app_state ({ value, version, da }) : storage.js, le CAS des écritures et
//  le temps réel (app_state_rt, par clé) ne voient pas la différence — le KV
//  reste l'écrivain.
//
//  UNE requête par lecture, comme avant : en tables la porte remplace la
//  lecture app_state ; en dual elle rend la valeur du KV ET mesure la
//  recomposition côté serveur (kv_lese_abweichungen). Le serveur relit le
//  mode lui-même et retombe sur le KV quand le miroir ne suit pas. Si la
//  porte manque (pas encore posée) ou échoue, la lecture app_state repart :
//  une erreur de la porte ne vide jamais un écran.
// ============================================================
import { KV_LESE_QUELLEN, LESE_PRAEFIX, leseDomaeneVon, leseOffen } from "./kvLeseQuellen.js";

/** Le mode de lecture d'une clé : 'kv' | 'dual' | 'tables'. `modusVon` =
 *  backendFlag.modusFuer (passé par l'appelant : aucun import ici). */
export function leseModusFuer(key, modusVon) {
  const d = leseDomaeneVon(key);
  if (!d || !leseOffen(d) || typeof modusVon !== "function") return "kv";
  const m = modusVon(LESE_PRAEFIX + d);
  return m === "dual" || m === "tables" ? m : "kv";
}

/** Les clés d'une liste qui passent par la porte. */
export function tabellenSchluessel(keys, modusVon) {
  return (Array.isArray(keys) ? keys : []).filter((k) => leseModusFuer(k, modusVon) !== "kv");
}

// Une abweichung ne se dit qu'une fois par clé et version (chaque relecture la redirait).
const gemeldet = new Set();
let porteFehlt = false;

/** Lit `keys` par la porte, en UNE requête. Rend { [key]: { value, version, da, eigen } }
 *  (clé absente, ou refusée sans part : da faux ; refusée avec une part : la
 *  part, eigen vrai — la projection du Mitarbeiter, lib/kvEigen.js du lot
 *  RLS-Lesen ; une clé dont la part a échoué manque : l'appelant la relit par
 *  son chemin ordinaire), ou null si la porte n'a pas répondu — l'appelant
 *  lit alors app_state. */
export async function ueberTabellenLesen(supabase, keys, sig) {
  if (porteFehlt || !keys.length || !supabase || typeof supabase.rpc !== "function") return null;
  let antwort;
  try {
    let rq = supabase.rpc("kv_tabellen_lesen", { p_keys: keys });
    if (sig && rq && typeof rq.abortSignal === "function") rq = rq.abortSignal(sig);
    antwort = await rq;
  } catch (e) {
    if (sig && sig.aborted) throw e;
    console.warn("[w4-lesen] Tabellen-Lesetür nicht erreichbar — KV", e);
    return null;
  }
  const { data, error, status } = antwort || {};
  if (error) {
    // 27.10.2026 W4 : porte pas encore posée (PGRST202 / 404) → KV pour la session, sans rebond à chaque clé
    if (error.code === "PGRST202" || error.code === "42883" || status === 404) porteFehlt = true;
    else console.warn("[w4-lesen] Tabellen-Lesetür lehnt ab — KV", error.message || error);
    return null;
  }
  const aus = {};
  for (const z of Array.isArray(data) ? data : []) {
    if (!z || typeof z.key !== "string") continue;
    // da faux = clé absente (lisible) ; une clé refusée n'est PAS dans la réponse (l'appelant prend son chemin ordinaire)
    // 27.10.2026 R3.2 : quelle 'eigen' = la PART d'une clé refusée (app_state_eigen_lesen,
    // 20261027070000) ; `eigen` dit à supabase.js d'écrire ensuite sur la part (kvEigen).
    aus[z.key] = z.da === false ? { value: null, version: null, da: false, eigen: false }
      : { value: z.value, version: z.version == null ? null : z.version, da: true, eigen: z.quelle === "eigen" };
    if (z.abweichung && z.abweichung !== "keine") {
      const m = z.key + "@" + z.version + ":" + z.abweichung;
      if (!gemeldet.has(m)) {
        gemeldet.add(m);
        console.warn(`[w4-lesen] ${leseDomaeneVon(z.key)} : Abweichung »${z.abweichung}« (${z.quelle}) — es gilt das KV`);
      }
    }
  }
  return aus;
}

/** Banc : remet l'état de module à zéro. */
export function _fuerBankZuruecksetzen() { gemeldet.clear(); porteFehlt = false; }

export { KV_LESE_QUELLEN };
