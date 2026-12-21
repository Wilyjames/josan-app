// ============================================================
//  14.11.2026 · TRAIN 41 · P3 P75 (QCM LOS-L1, Inhaber-Entscheide 30.10)
//  LES INTERRUPTEURS, un par comportement, tous AUS par défaut
//  (app_config read_from, "an" = allumé ; absent, autre valeur, carte
//  illisible : AUS = le comportement d'hier) :
//   · ln:folge_ln       — D4 : LN signé figé, nouveaux jours dans un Folge-LN,
//                         « Archivieren » retire toute la chaîne (folgeLn.js) ;
//   · ln:digital_hinweis — D6 : la source « plan » s'affiche « Digital » avec
//                         son Hinweis, au lieu de « Sakra ».
//  Fiches : docs/schalter/ln-folge-ln.md, docs/schalter/ln-digital-hinweis.md.
// ============================================================
import { schalterAn } from "../schalterKarte.js";   // 14.11 · VERLAUF n°4 (M5, un seul écrivain) : src/lib reste PUR — la carte entre par le lecteur que l'app pose (backendFlag → schalterLeserSetzen, T40), jamais par un import de backendFlag. Même valeur dans l'app, comme P76.

export const LN_FOLGE_LN_SCHALTER = "ln:folge_ln";
export const LN_DIGITAL_HINWEIS_SCHALTER = "ln:digital_hinweis";

const ERZWUNGEN = {};   // clé absente = la carte ; true/false = forcé par un banc
const lesen = (key) => {
  if (ERZWUNGEN[key] !== undefined) return ERZWUNGEN[key];
  try { return schalterAn(key) === true; } catch { return false; }
};
const setzen = (key, an) => { if (an == null) delete ERZWUNGEN[key]; else ERZWUNGEN[key] = !!an; };

/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnFolgeLnSetzen(an) { setzen(LN_FOLGE_LN_SCHALTER, an); }
export function lnFolgeLnAn() { return lesen(LN_FOLGE_LN_SCHALTER); }
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnDigitalHinweisSetzen(an) { setzen(LN_DIGITAL_HINWEIS_SCHALTER, an); }
export function lnDigitalHinweisAn() { return lesen(LN_DIGITAL_HINWEIS_SCHALTER); }
