// ============================================================
//  27.10.2026 · RELEASE 3.2 — F1, DÉCISION DU PROPRIÉTAIRE (QCM, via le
//  coordinateur) : « Urlaubsentgelt = § 11 BUrlG, Durchschnitt der letzten
//  13 Wochen — regelmäßige Zuschläge ja, Überstunden nein ».
//
//  AVANT. Un jour d'Urlaub se payait `stundenProTag` (8 h) × Grundlohn du
//  jour : un homme payé surtout de nuit ou le dimanche perdait, en congé, les
//  Zuschläge qu'il touche chaque semaine.
//
//  27.10.2026, précision du propriétaire : « le F1 doit être une alternative
//  qu'il peut activer ou pas ». C'est donc une OPTION des Stammdaten
//  (`sd.urlaubsentgelt === "13wochen"`), réglée à l'écran Lohn → Konditionen
//  par la Lohnbuchhaltung. Absente : rien ne change (8 h × Grundlohn).
//
//  RÈGLE POSÉE QUAND ELLE EST ACTIVE (facteur argent × facteur temps, la lecture du BAG) :
//   · facteur ARGENT — le gain moyen PAR HEURE PAYÉE des 13 semaines (91 jours)
//     qui précèdent le premier jour du congé : (Grundlohn + Zuschläge) / heures,
//     Einsatz par Einsatz, par la MÊME porte que la paie (`lohnVoll`).
//     Les Überstunden n'entrent pas : une moyenne PAR HEURE ne compte pas le
//     VOLUME des heures en plus, et la maison n'a pas de Zuschlag d'Überstunden.
//   · facteur TEMPS — inchangé (`stundenProTag`, 8 h) : la maison ne connaît
//     pas de Tagessoll (Feature-Agent Stundenkonto, 27.10 : « ich führe KEIN
//     Tagessoll ein »).
//   · plancher : jamais moins que le Grundlohn du jour de congé (§ 11 Abs. 1
//     S. 2 — une hausse durable pendant la période compte).
//   · sans heure payée dans la fenêtre : le Grundlohn du jour, comme avant.
// ============================================================
import { lohnVoll, grundlohnAm } from "../../lib/lohn.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { gleicherName } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";
/** M1.ba-03 · L17 (audit M2 lohn.md), interrupteur AUS : la moyenne des 13 semaines ne compte que le PAYÉ
 *  (§ 11 BUrlG, Arbeitsverdienst) — une Schicht `lohnZaehltNicht` (non payée) en sort. Fiche docs/schalter/lohn-ba03-l17.md. */
export const URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER = "lohn:urlaubsentgelt_nur_bezahlt";
const nurBezahltAn = () => { try { return schalterAn(URLAUBSENTGELT_NUR_BEZAHLT_SCHALTER) === true; } catch { return false; } };

export const URLAUBSENTGELT_WOCHEN = 13;
/** L'option est-elle active ? Absente ou autre valeur = le calcul d'avant. */
export const urlaubsentgelt13Wochen = (sd) => !!(sd && sd.urlaubsentgelt === "13wochen");
const R2 = (x) => Math.round(x * 100) / 100;

const datumVon = (e) => {
  const d = e && (e.date instanceof Date ? e.date : (e.monday != null && e.tag != null ? dayDate(e.monday, e.tag) : null));
  return d && !isNaN(d) ? isoDay(d) : "";
};

/** Le jour ISO `n` jours avant `iso` (midi local : pas de saut d'heure d'été). */
function tageVor(iso, n) {
  const d = new Date(String(iso).slice(0, 10) + "T12:00:00");
  d.setDate(d.getDate() - n);
  return isoDay(d);
}

/** Le taux horaire d'un jour d'Urlaub qui commence le `von`.
 *  Rend { satz, quelle: "13-wochen"|"grundlohn", stunden, betrag, ab, bis }. */
export function urlaubStundensatz({ sd, ma, einsaetze = [], von, tag = null } = {}) {
  const start = String(von || "").slice(0, 10);
  const grund = grundlohnAm(sd, ma && ma.id, tag || start || undefined) || 0;
  if (!sd || !ma || !/^\d{4}-\d{2}-\d{2}$/.test(start))
    return { satz: grund, quelle: "grundlohn", stunden: 0, betrag: 0, ab: null, bis: null };
  const ab = tageVor(start, URLAUBSENTGELT_WOCHEN * 7), bis = tageVor(start, 1);
  let min = 0, eur = 0; const nurBezahlt = nurBezahltAn();
  for (const e of einsaetze || []) {
    if (!e || !gleicherName(e.name, ma.name)) continue;
    if (nurBezahlt && e.lohnZaehltNicht) continue;   // L17 (AN) : non payée → hors de la moyenne
    const t = datumVon(e);
    if (!t || t < ab || t > bis) continue;
    const L = lohnVoll(sd, e, e.date instanceof Date ? e.date : new Date(t + "T12:00:00"));
    if (!L || !(L.net > 0) || !(L.total > 0)) continue;
    min += L.net; eur += L.total;
  }
  if (!(min > 0)) return { satz: grund, quelle: "grundlohn", stunden: 0, betrag: 0, ab, bis };
  const schnitt = R2(eur / (min / 60));
  return { satz: Math.max(schnitt, grund), quelle: schnitt >= grund ? "13-wochen" : "grundlohn",
    stunden: R2(min / 60), betrag: R2(eur), ab, bis };
}

