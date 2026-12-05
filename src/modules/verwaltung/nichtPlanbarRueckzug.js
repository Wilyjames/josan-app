// ============================================================
//  M10-B4 · 04.12.2026 — INTERRUPTEUR `verwaltung:nicht_planbar_rueckzug_1204`
//  (AUS par défaut) : LA CLOCHE « NICHT PLANBAR — NACHWEIS FEHLT » SE RETIRE
//  QUAND LE NACHWEIS MANQUANT EST DÉPOSÉ ET CONTRÔLÉ.
//
//  Décision de la propriétaire, déléguée à M10 (DECISIONS-M10-1204.md pt 11).
//  La cloche `nicht-planbar:<regel>:<maId>` (repository.js, dokumentRegelSetzen)
//  n'était reprise QUE par un changement de régime : la personne qui apportait
//  la pièce et la voyait contrôlée gardait « wichtig — Nachweis fehlt ».
//
//  AN : appelé par `dokumentPruefen` après un verdict « geprueft » (une ligne,
//  en fin de ligne existante). La personne est rejugée avec la RÈGLE d'aujourd'hui
//  (`nichtPlanbar`, logic.js), sous le régime en vigueur (`app:stammdaten`) :
//   · encore bloquée (autre pièce manquante, périmée) → rien ;
//   · plus bloquée → ses cloches « nicht planbar » (tous régimes) sont retirées.
//  ON NE BALAIE JAMAIS SUR UNE SOURCE QU'ON N'A PAS LUE (la règle du pavé de
//  `nichtPlanbarGlockenRaeumen`) : Stammdaten illisibles, personne absente de
//  l'effectif, catalogue vide → rien n'est retiré. Muet à l'échec : une cloche
//  qui ne part pas ne défait pas un contrôle déjà écrit.
//  AUS (absente, toute autre valeur que « an », carte illisible) : aucun appel,
//  le comportement d'hier. La règle de la Plansperre ne change pas.
//  Fiche : docs/schalter/verwaltung-nicht-planbar-rueckzug-1204.md.
//  Banc : src/modules/verwaltung/__tests__/b4-nicht-planbar-rueckzug.test.js.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { sGet } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { nichtPlanbar } from "./logic.js";

export const NICHT_PLANBAR_RUECKZUG_SCHALTER = "verwaltung:nicht_planbar_rueckzug_1204";

/** `true` seulement si read_from["verwaltung:nicht_planbar_rueckzug_1204"] vaut exactement "an". */
export function nichtPlanbarRueckzugAn() {
  try { return schalterAn(NICHT_PLANBAR_RUECKZUG_SCHALTER) === true; } catch { return false; }
}

const PRAEFIX = "nicht-planbar:";
const maVonId = (id) => String(id || "").split(":").slice(2).join(":");   // même lecture que repository.js (nichtPlanbarGlockeMa)

/** Retire les cloches « nicht planbar » de `maId` s'il n'est plus bloqué. `S` = le magasin Verwaltung
 *  APRÈS l'écriture du contrôle. Rend le nombre retiré (0 si rien, si la source n'est pas lue, ou à l'échec). */
export async function nichtPlanbarNachPruefung(maId, S, notif, { jetzt = new Date() } = {}) {
  if (!maId || !S || !notif) return 0;
  try {
    let sd = null;
    try { sd = await sGet(STAMMDATEN_KEY, null); } catch { sd = null; }
    const leute = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : [];
    const ma = leute.find((m) => m && m.id === maId);
    if (!ma || !(S.dokumentTypen || []).length) return 0;   // source non lue ou incomplète : on ne retire rien
    const gesperrt = nichtPlanbar([ma], S.maDokumente || [], S.dokumentTypen || [], S.maFunktionen || {}, jetzt, sd);
    if (gesperrt.some((x) => x && x.id === maId)) return 0;   // encore bloqué : la cloche dit vrai
    const posee = await notif.meldungenVomTyp(["nicht_planbar"]);
    const weg = (posee || []).filter((n) => n && n.id && String(n.id).startsWith(PRAEFIX) && maVonId(n.id) === maId).map((n) => n.id);
    if (!weg.length) return 0;
    const r = await notif.zurueckziehenAlle(weg);
    return (r && r.entfernt) || 0;
  } catch (err) {
    console.warn("[verwaltung] Glocke nicht_planbar nach Prüfung", err);
    return 0;
  }
}
