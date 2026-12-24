// ============================================================
//  22.11.2026 · M3.w10c, LOT PAIE — lohn:gruppe_maid_1122, le Nachweis (document remis au Mitarbeiter) et le solde
//  AZK affichés suivent la FICHE. NachweisTab choisissait par NOM (`maByName`, option value = nom) et `nachweisMonat`
//  / `azkVormonatAuto` / `azkJournalFuer` (nachweis.js) filtrent les Einsätze par nom : le second homonyme n'avait
//  pas de Nachweis, celui du premier portait les heures des deux.
//  Sous AN, et SEULEMENT pour un nom porté par plusieurs fiches (`fichenMitNamen`) :
//   · le choix porte « #id » ; la fiche se retrouve par son id ;
//   · le moteur reçoit une vue des Stammdaten à CETTE seule fiche et les Einsätze de CETTE fiche (maId) — une cellule
//     sans maId au nom partagé n'est à personne, jamais devinée. nachweis.js n'est pas touché.
//  AUS, ou nom d'une seule fiche : la valeur est le nom, la fiche est `maByName`, et `sd` / `einsaetze` sont les MÊMES
//  objets qu'aujourd'hui.
// ============================================================
import { maByName } from "../../lib/lohn.js";
import { clean, gleicherName } from "../../lib/format.js";
import { lohnGruppeMaIdAn, fichenMitNamen, trenntVonAusgetretenen } from "./lohnGruppeMaId.js";

const geteilt = (sd, name) => fichenMitNamen(sd || {}, name).length > 1;

/** La valeur d'option d'une fiche. AUS → `m.name`. AN → « #id » pour un homonyme, le nom sinon. */
export function nachweisFicheWert(sd, m) {
  if (!m) return "";
  if (!lohnGruppeMaIdAn() || !m.id || !geteilt(sd, m.name)) return m.name;
  return "#" + m.id;
}

/** La fiche d'une valeur choisie. AUS → `maByName(sd, wert) || null`, aujourd'hui. AN → « #id » : la fiche vivante
 *  de cet id ; un nom : `maByName`. */
export function nachweisFicheVon(sd, wert) {
  const w = String(wert == null ? "" : wert);
  if (lohnGruppeMaIdAn() && w[0] === "#") {
    const id = w.slice(1);
    return ((sd && sd.mitarbeiter) || []).find((m) => m && clean(m.id) === id) || null;
  }
  return maByName(sd, w) || null;
}

/** Ce que le moteur du Nachweis reçoit pour la fiche `ma`. AUS, sans fiche, ou nom d'une seule fiche → `{ sd, einsaetze }`
 *  tels quels. AN et nom partagé → les Stammdaten vues par cette seule fiche, et les Einsätze de ce nom réduits à ceux
 *  dont le maId est cette fiche (les autres noms restent : le moteur filtre par nom). */
export function nachweisFicheSicht(sd, einsaetze, ma) {
  const trennt = trenntVonAusgetretenen(sd, ma); if (trennt && !((sd.austritte || {})[ma.id])) return { sd, einsaetze: (einsaetze || []).filter((e) => !e || !gleicherName(e.name, ma.name) || trennt(e)) };   // MA-2 24.12
  if (!lohnGruppeMaIdAn() || !ma || !ma.id || !geteilt(sd, ma.name)) return { sd, einsaetze };
  const id = clean(ma.id);
  return {
    sd: { ...sd, mitarbeiter: [ma], austritte: {} },
    einsaetze: (einsaetze || []).filter((e) => !e || !gleicherName(e.name, ma.name) || clean(e.maId) === id),
  };
}
