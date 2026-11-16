// ============================================================
//  PROJEKTIERUNG · LA FESTE ABSPERRUNG (calcul pur)
//
//  Quand la BzS retient une Feste Absperrung (voie voisine, mesure 2, ou
//  mesure 3 en combinaison avec l'ATWS), la maison doit dire sur quelle
//  longueur elle se pose et avec combien d'éléments.
//
//  Sources : DGUV Regel 101-024, 5.8 (hauteur d'au moins 0,75 m au-dessus
//  du rail ; le Gleisbereich latéral peut être réduit de 0,2 m) ; le
//  Vordruck 132.0118V10 (case « mit / ohne Reduzierung », section 2.15 pour
//  121 à 160 km/h, exclusion au-delà de 160 km/h).
//
//  Ce que la règle ne fixe pas — la longueur d'un élément, l'entraxe des
//  poteaux, le dépassement de part et d'autre du chantier — dépend du
//  système posé : ce sont des paramètres SANS valeur par défaut. Tant qu'ils
//  manquent, la longueur sort, pas les quantités.
// ============================================================
import { kmZahl } from "./regeln.js";
import { PARAMETER, regelwerk } from "./regelwerk.js";

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);

/**
 * @param {{kmVon:any, kmBis:any, vArbeitKmh?:number, unter?:object}} gleis
 * @param {object} optionen  `werte` déjà résolus, ou des paramètres de regelwerk.js
 * @returns {{kmVon:number, kmBis:number, laengeM:number, ueberstandM:number, gesamtM:number,
 *   elemente:number|null, pfosten:number|null, hoeheMinM:number, hinweise:string[]} | {fehler:string}}
 */
export function festeAbsperrung(gleis, optionen = {}) {
  const w = optionen.werte || regelwerk(optionen).werte;
  const a = kmZahl(gleis.kmVon);
  const b = kmZahl(gleis.kmBis);
  if (a == null || b == null) return { fehler: "km_fehlt" };
  const klein = Math.min(a, b);
  const gross = Math.max(a, b);
  const laengeM = Math.round((gross - klein) * 1000);
  const ueberstandM = w.faUeberstandM ?? PARAMETER.faUeberstandM.wert;
  const gesamtM = laengeM + 2 * ueberstandM;
  const hinweise = [];
  const element = w.faElementLaengeM;
  const pfostenAbstand = w.faPfostenAbstandM ?? element;
  const elemente = istZahl(element) ? Math.ceil(gesamtM / element - 1e-9) : null;
  const pfosten = istZahl(pfostenAbstand) ? Math.ceil(gesamtM / pfostenAbstand - 1e-9) + 1 : null;
  if (elemente == null) hinweise.push("fa_element_fehlt");
  return {
    kmVon: Math.round((klein - ueberstandM / 1000) * 1000) / 1000,
    kmBis: Math.round((gross + ueberstandM / 1000) * 1000) / 1000,
    laengeM, ueberstandM, gesamtM, elemente, pfosten,
    hoeheMinM: w.faHoeheMinM ?? PARAMETER.faHoeheMinM.wert,
    hinweise,
  };
}
