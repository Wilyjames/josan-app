// ============================================================
//  C2-NICHT-GELESEN P8b (22.12.2026, compte 2) — clé fix:v2_tafel_verlust_quelle_1221 (AUS par défaut ; agit seulement avec
//  concept:v2_echte_daten_1217 ET concept:v2_verlust_korrektur_1220 AN, le moteur de la ligne, déjà en place).
//  Constat (NICHT-GELESEN-1221.md n° 69 et 75) : la ligne « Festgestellter Verlust » de la Tafel (6.4) reste « nicht gelesen » : son
//  moteur (tafel/verlust1220) attend `quelle.verlustEinheiten`, que personne ne lui donne. Le constat existe : la Durchführung,
//  saisie et datée par le bureau (« nicht durchgeführt »).
//  AN : les Einsätze de la Lage (même semaine, mêmes heures que les autres lignes) reçoivent leur constat, lu par la porte
//  v2Zufuhr (src/lib/v2Zufuhr.js#v2DurchfuehrungLaden, hors V2, lecture seule, sans nom ni motif).
//  Concept 6.4 : « fehlende Erfassung oder Verspätung reicht nicht » → un Einsatz sans constat est compté « ohne Eingabe, kein Verlust ».
//  Lecture refusée, en échec ou non fraîche, sans droit « plan », copie, clé AUS : la même source (même objet), « nicht gelesen ».
//  Les constats du LN ne sont pas lus ici ; une seule entrée par Einsatz (le dernier constat) : les corrections passées ne sont pas gardées
//  par l'app à cet endroit.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { appTorTeil } from "../../kern/appTor.js";
import { wocheEntpacken } from "../../ziel/lesen/wocheEntpacken.js";
import { tafelBild } from "../tafel/tafelWelt.js";

export const TAFEL_VERLUST_SCHALTER = "fix:v2_tafel_verlust_quelle_1221";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const tafelVerlustAn = () => { try { return an(TAFEL_VERLUST_SCHALTER) && an("concept:v2_verlust_korrektur_1220") && v2EchteDatenAn() === true; } catch { return false; } };

/** Les Einsätze de la Lage + les constats → `verlustEinheiten` du moteur. Non lu → null. PUR. */
export function verlustEinheitenAus(verdikte, befund) {
  if (!befund || typeof befund !== "object" || !Array.isArray(verdikte) || !verdikte.length) return null;
  const mit = verdikte.filter((v) => v && v.engagementId && v.segment && v.segment.bis > v.segment.von);
  if (!mit.length) return null;                                       // aucun Einsatz daté lu : rien à dire
  return mit.map((v) => ({ id: v.engagementId, stunden: (v.segment.bis - v.segment.von) / 60, durchfuehrung: befund[v.engagementId] || [], ln: [] }));
}

/** La Tafel recalculée avec la ligne « Verlust » (les options de la porte V2Tafel), ou null. PUR. */
export function verlustTafelBild(quelle) {
  if (!quelle || quelle.kopie || !(Array.isArray(quelle.verlustEinheiten) || Array.isArray(quelle.leistungen))) return null;   // P9 : `leistungen` (ligne « Nachweis »)
  const { tafelOptionen, ...q } = quelle;
  return tafelBild(q, tafelOptionen && typeof tafelOptionen === "object" ? tafelOptionen : {});
}

/** Le crochet : la source complétée, ou LA MÊME source (clé AUS, copie, sans droit, non lu). */
export function useVerlustQuelle(quelle, darf, stand) {
  const lesen = !!quelle && !quelle.kopie && darf === true && tafelVerlustAn();
  const weeks = lesen && stand ? stand.weeks : null;
  const [befund, setBefund] = useState(null);
  useEffect(() => {
    if (!lesen || !Array.isArray(weeks)) { setBefund(null); return undefined; }
    const laden = appTorTeil("v2Zufuhr");
    if (typeof laden !== "function") { setBefund(null); return undefined; }
    let weg = false;
    const w = weeks.map((x) => { try { return wocheEntpacken(x); } catch { return null; } }).filter(Boolean);
    Promise.resolve().then(() => laden())
      .then((m) => (m && typeof m.v2DurchfuehrungLaden === "function" ? m.v2DurchfuehrungLaden({ weeks: w }) : null))
      .then((b) => { if (!weg) setBefund(b); }, () => { if (!weg) setBefund(null); });
    return () => { weg = true; };
  }, [lesen, weeks]);
  return useMemo(() => {
    const e = lesen ? verlustEinheitenAus(quelle.verdikte, befund) : null;
    return e ? { ...quelle, verlustEinheiten: e } : quelle;
  }, [lesen, quelle, befund]);
}
