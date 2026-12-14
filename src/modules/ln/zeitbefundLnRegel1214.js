// ============================================================
//  CONCEPT MANQUE n°282 (14.12.2026, audit AUTO-LN) — LE ZEITBEFUND ENTRE DANS LA BOUCLE LN.
//  La règle, la clé et le raccord à l'objectif — un seul import (backendFlag, déjà lu par lib/entscheidungen.js : aucun
//  cycle ; profilRegelkreis.js reste léger). La source est dans zeitbefundLn1214.js.
//  Clé read_from["concept:zeitbefund_ln_1214"] = "an". AUS : la règle n'existe pas dans la file (regelnMitSchalter), sa
//  source n'est pas lue (useC2Quellen), l'objectif « LN der Woche … versendet » garde ses deux règles d'hier.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ZEITBEFUND_LN_SCHALTER = "concept:zeitbefund_ln_1214";
export const ZEITBEFUND_LN_REGEL = "ln_zeitbefund_offen";

/** « an » seulement ; carte illisible = AUS. */
export function zeitbefundLnAn() {
  try { return schalterAn(ZEITBEFUND_LN_SCHALTER) === true; } catch { return false; }
}

/** Les règles de la clé (même forme que les règles TB C2 : `nurWennGefragt`, aucune pastille neuve au menu). */
export const ZB_LN_REGELN = Object.freeze([
  Object.freeze({ regel: ZEITBEFUND_LN_REGEL, herkunft: "concept-manque-282", nurWennGefragt: true, pastille: false, schalter: ZEITBEFUND_LN_SCHALTER,
    quellen: ["lnZeitbefundOffen"], schwere: "orange", ic: "⏱", impakt: "geld", schicht: "beleg", ziel: "ln", besitzer: "lnb",
    text: "Zeitbefund offen — LN erst nach Freigabe versenden",
    abschluss: "Die Ist-Zeiten der Woche sind freigegeben, oder der LN ist belegt.",
    ursache: "Für Schichten einer abgelaufenen Woche weichen die erfassten Ist-Zeiten vom Plan ab und sind noch nicht freigegeben; der LN dieser Tage ist noch nicht belegt. Ein jetzt versendeter LN trüge ungeprüfte Stunden." }),
]);

/** L'objectif de la boucle LN qui la lit : « LN der Woche spätestens 3 Werktage danach versendet » (profil lnb). */
export const ZEITBEFUND_LN_ZIEL = Object.freeze({ profil: "lnb", ziel: "ln_3t" });

/** Le raccord à la boucle LN : AUS → l'objectif tel quel (le même objet) ; AN → + la règle pour lnb / ln_3t. */
export function zielMitZeitbefund(profil, zl, an = zeitbefundLnAn()) {
  if (!an || !zl || profil !== ZEITBEFUND_LN_ZIEL.profil || zl.id !== ZEITBEFUND_LN_ZIEL.ziel || zl.regeln.includes(ZEITBEFUND_LN_REGEL)) return zl;
  return Object.freeze({ ...zl, regeln: Object.freeze([...zl.regeln, ZEITBEFUND_LN_REGEL]) });
}
