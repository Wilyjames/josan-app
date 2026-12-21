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
  const f = fest[code] || (fest[code] = { stunden: 0, exakt: 0, satz: 0, jeSatz: {} });
  f.stunden += h; f.exakt += h * herkunft.satz; f.satz = herkunft.satz;
  f.jeSatz[R2(herkunft.satz)] = (f.jeSatz[R2(herkunft.satz)] || 0) + h;   // HF P17 : les heures par taux fixe, pour ôter la part des lignes Grundlohn par taux
}

// HF P17 (19.11.2026) — sous EIN seulement. La liste `grundlohn.versionen` (une ligne Grundlohn
// par taux, lohn:grundlohn_je_satz) comptait encore les heures au taux fixe : « Grundlohn 24 h ×
// 20,00 € » restait à côté de « 325 – BÜP 24 h × 20,00 € » et la somme des lignes dépassait le total.
// On ôte des versions les heures passées sur la ligne de leur fonction, au même taux. La somme des
// versions restantes = `g.summe` (la dernière prend le reste, comme grundlohnLinie). S'il reste moins
// de deux versions, ou si les heures ne se retrouvent pas, la liste tombe : une seule ligne Grundlohn
// (`g.stunden × g.satz = g.summe`). Affichage seul : aucun montant ne change.
function versionenOhneFest(g, fest, codes) {
  if (!Array.isArray(g.versionen)) return;
  const rest = g.versionen.map((v) => ({ ...v }));
  let passt = true;
  for (const code of codes) {
    for (const [satz, h] of Object.entries(fest[code].jeSatz || {})) {
      const v = rest.find((x) => Math.abs((+x.satz || 0) - +satz) < 1e-9);
      if (!v) { passt = false; continue; }
      v.stunden = R2(v.stunden - h);
    }
  }
  const bleiben = rest.filter((v) => v.stunden > 1e-9);
  if (!passt || rest.some((v) => v.stunden < -0.005) || bleiben.length < 2
    || Math.abs(R2(bleiben.reduce((s, v) => s + v.stunden, 0)) - g.stunden) > 0.005) { delete g.versionen; return; }
  let r = g.summe;
  bleiben.forEach((v, i) => { v.summe = i === bleiben.length - 1 ? R2(r) : R2(v.stunden * v.satz); r = R2(r - v.summe); });
  g.versionen = bleiben;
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
  versionenOhneFest(g, fest, codes);      // HF P17 : les lignes Grundlohn par taux suivent
  return summe;
}
