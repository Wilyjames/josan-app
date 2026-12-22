// ============================================================
//  C2-ROUGES-SUITE p15 (22.12.2026) — deux défauts trouvés par VITESSE-SERVEUR, chacun sous SA clé fix, AUS par défaut
//  (app_config read_from, "an" = allumé ; absent, autre valeur, carte illisible : AUS = le comportement d'hier) :
//   · fix:dokument_baustellen_1222 — un LN né d'une grappe (LnwTab, planFolger : `nachfuehren({ baustellen })`) garde la
//     liste de TOUS ses Kästen (hier : le premier seul) ; les lecteurs qui la cherchent (lnDokumentAngenommen.js, abschluss/logic.js) la trouvent.
//   · fix:statistik_motiv_1222     — la statistique des retours lit le motif là où la porte l'écrit (`grundCode`,
//     ablage.korrekturAnfordern) au lieu de `motiv`, qu'aucun écrivain ne pose : plus de « unkategorisiert » forcé.
//  Fiches : docs/schalter/fix-dokument-baustellen-1222.md, docs/schalter/fix-statistik-motiv-1222.md. Pur (carte posée par l'app).
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const DOKUMENT_BAUSTELLEN_SCHALTER = "fix:dokument_baustellen_1222";
export const STATISTIK_MOTIV_SCHALTER = "fix:statistik_motiv_1222";

const ERZWUNGEN = {};   // clé absente = la carte ; true/false = forcé par un banc
const lesen = (key) => {
  if (ERZWUNGEN[key] !== undefined) return ERZWUNGEN[key];
  try { return schalterAn(key) === true; } catch { return false; }
};
const setzen = (key, an) => { if (an == null) delete ERZWUNGEN[key]; else ERZWUNGEN[key] = !!an; };

/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function dokumentBaustellenSetzen(an) { setzen(DOKUMENT_BAUSTELLEN_SCHALTER, an); }
export function dokumentBaustellenAn() { return lesen(DOKUMENT_BAUSTELLEN_SCHALTER); }
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function statistikMotivSetzen(an) { setzen(STATISTIK_MOTIV_SCHALTER, an); }
export function statistikMotivAn() { return lesen(STATISTIK_MOTIV_SCHALTER); }
