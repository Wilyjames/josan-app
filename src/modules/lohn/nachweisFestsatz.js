// ============================================================
//  P052-4 (parcours 052, 11.11.2026 ; M2.fautes-app, 12.11.2026) — LA LIGNE
//  GRUNDLOHN DU STUNDENZETTEL SE RECALCULE.
//
//  Un MA au Stundenlohn 17,00 € avec un taux EXPLICITE 20,00 € pour une
//  fonction (Lohn › Stundenlöhne), 7,5 h dans cette fonction : le document
//  imprimait « Grundlohn 7,5 h × 17,00 € = 150,00 € » (7,5 × 17 = 127,50) et
//  « 325 – BÜP 7,5 h — — ». Le total (150,00 €) est juste ; la ligne ne l'est
//  pas : la part au taux explicite se cachait sous le taux de base.
//
//  Sous l'interrupteur, la part au taux explicite sort de la ligne Grundlohn
//  et va sur la ligne de SA fonction, à SON taux (`fest : {stunden, satz,
//  summe}`, et sa `summe`) ; la ligne Grundlohn imprime ses heures restées au
//  taux de base (`stunden` = `stundenZumSatz` ; `stundenGesamt` garde toutes
//  les heures payées) et le reste de l'argent. Aucun Zusatz ne se
//  pose par-dessus un taux fixe (LNS-002 tient). La somme des lignes = le même
//  total au centime ; aucun montant versé ne change.
//
//  Document remis au Mitarbeiter : changement visible → interrupteur AUS
//  (PROTOCOLE §5) `read_from["lohn_nachweis_festsatz_zeile"] = "an"`, fiche
//  docs/schalter/lohn-nachweis-festsatz-zeile.md. AUS : octet pour octet
//  comme avant (aucun champ neuf).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { geldLinie } from "../../lib/lohn.js";

export const NACHWEIS_FESTSATZ_SCHALTER = "lohn_nachweis_festsatz_zeile";

export function festsatzZeileAn() {
  try { return schalterAn(NACHWEIS_FESTSATZ_SCHALTER); } catch { return false; }
}

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// T44 (décision 16.11, option 1) — LA LIMITE CONNUE « deux taux, même fonction, même mois ».
// Sous EIN seulement : quand une fonction a dans le mois des heures au taux EXPLICITE et des
// heures au taux IMPLICITE (Grundlohn + Zusatz du code), sa ligne ne porte que la part
// explicite ; la part implicite et SON Zusatz vont sur une ligne EN PLUS,
// `funktionen[code + FESTSATZ_IMPLIZIT]`, imprimée « <code> - <Kürzel> (implizit) » par le
// gabarit (nachweisVorlage.js) et l'écran (NachweisTab.jsx). Le Grundlohn garde les heures
// implicites × taux de base. Sous AUS cette entrée n'existe jamais.
export const FESTSATZ_IMPLIZIT = ":implizit";
/** La ligne « (implizit) » d'un code, ou null (toujours null sous AUS). */
export const festsatzImplizit = (funktionen, code) => (funktionen && funktionen[code + FESTSATZ_IMPLIZIT]) || null;

/** Accumule une heure d'Einsatz payée à un taux explicite différent du Grundlohn. */
export function festsatzMerken(fest, code, h, herkunft, grundsatz) {
  if (!code || !herkunft || herkunft.art !== "fest" || !(h > 0)) return;
  if (Math.abs((+herkunft.satz || 0) - (+grundsatz || 0)) < 1e-9) return;
  const f = fest[code] || (fest[code] = { stunden: 0, exakt: 0, satz: 0 });
  f.stunden += h; f.exakt += h * herkunft.satz; f.satz = herkunft.satz;
}

/** Sous EIN : déplace la part au taux explicite de `grundlohn` vers la ligne de
 *  sa fonction. Rend le montant déplacé (0 sous AUS ou sans taux explicite). */
export function festsatzAufteilen(lohnkosten, fest, { an = festsatzZeileAn(), stunden = {} } = {}) {
  const codes = Object.keys(fest || {});
  if (!an || !codes.length) return 0;
  let summe = 0, h = 0;
  for (const code of codes) {
    const f = fest[code];
    const s = geldLinie(f.exakt);
    const vorher = lohnkosten.funktionen[code];
    const L = vorher || (lohnkosten.funktionen[code] = { stunden: stunden[code] || R2(f.stunden), zusatz: 0, summe: 0 });
    const hImpl = vorher ? R2(vorher.stunden - R2(f.stunden)) : 0;
    if (hImpl > 0) {   // T44 : même fonction, même mois, deux taux — les heures au taux IMPLICITE et LEUR Zusatz ont leur ligne
      lohnkosten.funktionen[code + FESTSATZ_IMPLIZIT] = { stunden: hImpl, zusatz: vorher.zusatz || (vorher.summe ? R2(vorher.summe / hImpl) : 0), summe: vorher.summe, implizit: code };
      L.stunden = R2(f.stunden); L.zusatz = 0; L.summe = 0;
    }
    L.fest = { stunden: R2(f.stunden), satz: f.satz, summe: s };
    L.summe = geldLinie(L.summe + s);
    summe += s; h += f.stunden;
  }
  const g = lohnkosten.grundlohn;
  g.summe = geldLinie(g.summe - summe);
  g.stundenGesamt = g.stunden;            // toutes les heures payées (n°64), gardées à côté
  g.stunden = R2(g.stunden - h);          // la ligne IMPRIMÉE : les heures restées au taux de base
  g.stundenZumSatz = g.stunden;
  return summe;
}
