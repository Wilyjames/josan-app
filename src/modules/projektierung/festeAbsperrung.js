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

// ─────────────────────────────────────────────────────────────────────
//  Ajout du 16.11.2026 : une FA coupée par des passages (Durchgänge).
//
//  Un passage ouvre la FA : elle se pose alors en plusieurs tronçons, et
//  chaque tronçon a ses deux extrémités, ses champs et ses montants. Les
//  fonctions ci-dessous ne changent RIEN à `festeAbsperrung` : sans passage,
//  `faMengen(faAbschnitte(fa).abschnitte, …)` rend les mêmes nombres.
//  La largeur d'un passage n'est fixée par aucune source publique : elle se
//  saisit, et tant qu'elle manque la coupe vaut 0 m (alerte, pas supposition).
// ─────────────────────────────────────────────────────────────────────
const MENGE_EPS = 1e-9;

/**
 * Coupe une FA par ses passages.
 * @param {{kmVon:number, kmBis:number}} fa  résultat de `festeAbsperrung`
 * @param {Array<{km:any, breiteM?:number}>} durchgaenge
 * @returns {{abschnitte:Array<{vonM:number, bisM:number, laengeM:number}>,
 *   durchgaenge:Array<{km:number, breiteM:number|null, innerhalb:boolean}>,
 *   abgesperrtM:number, hinweise:string[]}}
 */
export function faAbschnitte(fa, durchgaenge = []) {
  const gesamt = Math.round((fa.kmBis - fa.kmVon) * 1000);
  const hinweise = [];
  const gelesen = [];
  const schnitte = [];
  for (const d of durchgaenge || []) {
    const km = kmZahl(d && d.km);
    if (km == null) { hinweise.push("fa_durchgang_km_fehlt"); continue; }
    const ort = Math.round((km - fa.kmVon) * 1000);
    const innerhalb = ort >= 0 && ort <= gesamt;
    const breiteM = d && istZahl(d.breiteM) && d.breiteM > 0 ? d.breiteM : null;
    gelesen.push({ km, breiteM, innerhalb });
    if (!innerhalb) { hinweise.push("fa_durchgang_ausserhalb"); continue; }
    if (breiteM == null) hinweise.push("fa_durchgang_breite_fehlt");
    const halb = (breiteM || 0) / 2;
    schnitte.push([Math.max(0, ort - halb), Math.min(gesamt, ort + halb)]);
  }
  schnitte.sort((x, y) => x[0] - y[0]);
  const abschnitte = [];
  let von = 0;
  for (const [a, b] of schnitte) {
    if (a - von > MENGE_EPS) abschnitte.push({ vonM: von, bisM: a, laengeM: a - von });
    von = Math.max(von, b);
  }
  if (gesamt - von > MENGE_EPS) abschnitte.push({ vonM: von, bisM: gesamt, laengeM: gesamt - von });
  return {
    abschnitte, durchgaenge: gelesen,
    abgesperrtM: Math.round(abschnitte.reduce((s, x) => s + x.laengeM, 0) * 100) / 100,
    hinweise: [...new Set(hinweise)],
  };
}

/**
 * Champs, montants et extrémités de tronçons posés bout à bout.
 * Un tronçon de longueur L : ceil(L / élément) champs, ceil(L / entraxe) + 1
 * montants, 2 extrémités. Sans longueur d'élément : `null`, pas d'estimation.
 * @param {Array<{laengeM:number}>} abschnitte
 * @param {{elementLaengeM?:number|null, pfostenAbstandM?:number|null}} werte
 * @returns {{felder:number|null, pfosten:number|null, enden:number}}
 */
export function faMengen(abschnitte, werte = {}) {
  const element = istZahl(werte.elementLaengeM) && werte.elementLaengeM > 0 ? werte.elementLaengeM : null;
  const abstand = istZahl(werte.pfostenAbstandM) && werte.pfostenAbstandM > 0 ? werte.pfostenAbstandM : element;
  const liste = (abschnitte || []).filter((x) => x && istZahl(x.laengeM) && x.laengeM > 0);
  const summe = (mass, mehr) => (mass == null ? null : liste.reduce((s, x) => s + Math.ceil(x.laengeM / mass - MENGE_EPS) + mehr, 0));
  return { felder: summe(element, 0), pfosten: summe(abstand, 1), enden: 2 * liste.length };
}
