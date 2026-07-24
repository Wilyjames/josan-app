// ============================================================
//  Repository Lohn — réglages v2 einstellbar (PLAN-V2 §7-P7, Wortlaut §24).
//
//  Sidecar state:lohnkonfig {
//    ausfallBezahltZuschlaege, nurBestaetigt, rundung, zielStundenWoche
//  }
//
//  Les CONDITIONS de calcul (Stundensätze par Funktion, Zuschlag-Sätze,
//  Pausenregeln, Feiertage) restent dans stammdaten (app = source unique) :
//  l'écran Konditionen les édite via setStammdaten — les MÊMES valeurs
//  alimentent le Lohn-Monat v1, buildGeld (Statistiker) et ce module. Ce
//  repository ne porte QUE les réglages propres au calcul automatique v2.
//
//  Backends (comme statistik/verwaltung) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//    'tables' → miroir best-effort (app_config) non consommé tant que la
//               bascule tables n'est pas câblée.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { LOHN_KONFIG_DEF, normLohnKonfig } from "./logic.js";

export const LOHN_KONFIG_KEY = "state:lohnkonfig";

export function lohnBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

// ============================================================
//  Backend KV — sidecar state:lohnkonfig
// ============================================================
const kv = {
  async konfig() {
    return normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
  },
  async konfigSetzen(patch) {
    const alt = normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
    const neu = normLohnKonfig({ ...alt, ...(patch || {}) });
    await sSet(LOHN_KONFIG_KEY, neu);
    return neu;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (app_config), le KV reste le
//  modèle de lecture (comme statistik/verwaltung/kraftstoff).
// ============================================================
async function tUpsertConfig(neu) {
  try {
    const m = await import("../../supabase.js");
    const { error } = await m.supabase.from("app_config")
      .upsert({ key: "lohn_konfig", value: neu }, { onConflict: "key" });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[lohn] tables app_config", e); }
}

// ============================================================
//  Façade
// ============================================================
const _lohnRepositoryRoh = {
  async konfig() { return kv.konfig(); },
  async konfigSetzen(patch) {
    const neu = await kv.konfigSetzen(patch);
    if (dualSchreiben()) await tUpsertConfig(neu);
    return neu;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const lohnRepository = seriellesRepository(LOHN_KONFIG_KEY, _lohnRepositoryRoh);

// ============================================================
//  Seed DÉMO — banc de recette. La configuration par défaut suffit
//  (Ausfall bezahlt OHNE Zuschläge = règle §2.7, calcul sur toutes les
//  heures zählenden). On matérialise la clé pour que l'écran Konditionen
//  montre des valeurs explicites en démo.
// ============================================================
export function seedeDemoLohn() {
  sSet(LOHN_KONFIG_KEY, { ...LOHN_KONFIG_DEF });
  try { queryClient.invalidateQueries({ queryKey: ["lohn"] }); } catch { /* hors React */ }
}
