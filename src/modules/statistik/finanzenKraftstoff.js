// ============================================================
//  06.11.2026 · AUDIT-KOSTEN K08 — LA CARTE FINANZEN (legacy FinanzenView)
//  LIT LE CARBURANT COMME LA STATISTIK : « PAYÉ, SINON ESTIMATION ».
//
//  La carte agrégeait `G.fuelBy` (l'estimation hebdomadaire `fuelwk`) et
//  rien d'autre. Or la Statistik (décision du 26.10, hooks.js
//  `baustellenMitEchtemKraftstoff`, logic.js `rentabilitaetJeBaustelle`)
//  fait taire l'estimation d'un chantier dont le carburant RÉELLEMENT versé
//  est connu, et compte le versé à sa place. Deux écrans, deux Kraftstoff
//  pour le même chantier, le même mois.
//
//  La carte agrège PAR EINSATZ (Tag, Baustelle, Funktion, Kunde). Une
//  position de carburant porte un chantier et un jour : elle se répartit
//  sur les Einsätze de CE chantier CE jour, au prorata des minutes (la
//  règle de `buildGeld` pour l'estimation) ; à défaut, sur ceux du même
//  chantier la même semaine ISO ; à défaut (K08b : la Belegdifferenz est
//  datée de la Prüfung, la Rückzahlung du jour où elle est soldée), sur les
//  Einsätze qui portent déjà la position-MÈRE de la même Anfrage (même
//  `quelleId`). Ce qu'aucun Einsatz ne porte — ni ce jour, ni cette semaine,
//  ni par sa mère — n'est jamais perdu, ni posé sur un autre chantier ou dans
//  une autre période (verdict A.rel-paie 06.11 : le repli « tous les Einsätze
//  du chantier » déplaçait le coût de novembre en octobre) : il va dans `ohneEinsatz` (ligne « Kraftstoff ohne Einsatz »
//  de la carte, `ohneEinsatzEinbuchen`). Total de la carte = Statistik.
//  Rend une fonction `(einsatz) → euros`, avec `.ohneEinsatz`.
// ============================================================
import { zuordnungVon } from "./kostenFolgt1225.js"; import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js"; import { istBezahlt } from "./kraftstoffBezahlt1224.js"; import { echteKraftstoffMonate, effektiveZuordnung, expandRecurring, kostenHorizont, kostenmodell, wirkungFuer } from "./logic.js"; import { fahrzeugKostenAnteilig } from "../fuhrpark/kostenAnteil.js";

function wocheVon(tag) {
  const d = new Date(String(tag || "").slice(0, 10) + "T12:00:00Z");
  if (isNaN(d)) return "";
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** 24.12.2026 — DIESELBEN POSITIONEN WIE DIE STATISTIK. Ein Tankgeld, das am Fahrzeug hängt (Besondere Fahrt), teilt sie auf die
 *  Baustellen seiner Fahrzeugtage auf ; hier fehlte es ganz (gemessen : 62,40 € statt 63,82 €). Also dieselbe Kette wie
 *  `firmenkosten.js#kostenPositionenFuer` und `verteileKostenPositionen` : wiederkehrende auffalten, nach Fahrzeugtagen teilen, dann
 *  Entscheidung und Kostenmodell. Pauschal, offen oder « nicht umlegen » steht dort in einer anderen Spalte, also auch hier nicht. */
function wieDieStatistik(valid, G, st) {
  if (!st || !Array.isArray(st.alleKosten)) return st;
  const roh = st.alleKosten.filter((p) => p && p.kategorie === "kraftstoff"), decisions = st.zuordnungen || {}, modell = kostenmodell(st.einstellungen);
  const letzter = valid.reduce((m, e) => { const d = isoDay(e && e.date); return d > m ? d : m; }, isoDay(new Date()));
  const teile = fahrzeugKostenAnteilig(expandRecurring(roh, { bis: kostenHorizont("monat", letzter) }), { ...(st.fahrzeugPlan || {}), einsaetze: (G && G.all) || valid },
    { decisions, ausnehmen: (p) => wirkungFuer(p, modell) === "nicht_umlegen" });
  const bekannt = [...new Map(valid.map((e) => [clean(e.baustelle), { baustelle: clean(e.baustelle), anr: e.anr }])).values()].filter((b) => b.baustelle);
  const zugeordnet = teile.flatMap((p) => {
    const eff = effektiveZuordnung(p, zuordnungVon(decisions, p), modell, bekannt);
    if (eff.nichtUmlegen || (eff.offen && !eff.baustelle)) return [];
    const auf = p.verteilungsregel === "aufteilen" && Array.isArray(p.aufteilung) ? p.aufteilung.filter((a) => clean(a && a.baustelle)) : [];
    if (auf.length) { const summe = auf.reduce((x, a) => x + (+a.prozent || 0), 0); return auf.map((a) => ({ ...p, baustelle: clean(a.baustelle), betrag: +p.betrag * (summe > 0 ? (+a.prozent || 0) / summe : 1 / auf.length) })); }
    return eff.baustelle ? [{ ...p, baustelle: eff.baustelle }] : [];
  });
  return { ...st, abgeleiteteKosten: zugeordnet, alleKosten: teile };
}

export function kraftstoffJeEinsatz(G, st) {
  const echter = st && st.echterKraftstoff instanceof Set ? st.echterKraftstoff : new Set();
  const fuelBy = (G && G.fuelBy) || {};
  const valid = (G && G.valid) || [];
  const netz = (e) => (G && G.netBy && G.netBy[e.id]) || e.net || 0;
  const jeBaustelle = new Map();
  for (const e of valid) {
    const bs = clean(e && e.baustelle);
    if (!bs) continue;
    if (!jeBaustelle.has(bs)) jeBaustelle.set(bs, []);
    jeBaustelle.get(bs).push(e);
  }
  const echtBy = {}; const ohneEinsatz = []; const zielVon = new Map();   // quelleId → Einsätze de la position-mère
  const S = wieDieStatistik(valid, G, st);
  const pos = ((S && S.abgeleiteteKosten) || []).filter((p) => p && p.kategorie === "kraftstoff" && clean(p.baustelle) && Number.isFinite(+p.betrag));
  const passe = (p, alle) => {
    let ziel = alle.filter((e) => isoDay(e.date) === p.datum);
    if (!ziel.length) { const w = wocheVon(p.datum), m = String(p.datum || "").slice(0, 7); ziel = w ? alle.filter((e) => wocheVon(isoDay(e.date)) === w && isoDay(e.date).slice(0, 7) === m) : []; }   // mod-statistik 25 (11.11.2026) : le repli « même semaine » ne change plus de MOIS (ticket du dim. 01.11 posé sur l'Einsatz du 28.10 : octobre à la carte, novembre à la Statistik)
    return ziel;
  };
  // Deux passes : les positions qui trouvent leur jour/semaine d'abord (les mères), puis les autres.
  const spaeter = [];
  const buchen = (p, ziel) => {
    const tot = ziel.reduce((s, e) => s + netz(e), 0);
    if (!(tot > 0)) return false;
    for (const e of ziel) echtBy[e.id] = (echtBy[e.id] || 0) + (+p.betrag) * netz(e) / tot;
    if (p.quelleId && !zielVon.has(p.quelleId)) zielVon.set(p.quelleId, ziel);
    return true;
  };
  for (const p of pos) { if (!buchen(p, passe(p, jeBaustelle.get(clean(p.baustelle)) || []))) spaeter.push(p); }
  for (const p of spaeter) {
    if (p.quelleId && zielVon.has(p.quelleId) && buchen(p, zielVon.get(p.quelleId))) continue;
    ohneEinsatz.push({ baustelle: clean(p.baustelle), datum: p.datum || "", betrag: +p.betrag });
  }
  const mon = echteKraftstoffMonate((S && (S.alleKosten || S.abgeleiteteKosten)) || [], echter); const istEcht = (e) => { const b = clean(e && e.baustelle); return istBezahlt(mon, echter, b, isoDay(e.date)) || (!(mon && mon.has(b)) && echter.has(e && e.baustelle)); };   // mod-statistik 24 (11.11.2026) : le réel ne fait taire l'estimation que dans le MOIS où il existe — la règle de la Statistik (LAUF 4 · R3, logic.js#echteKraftstoffMonate)
  const fn = (e) => (echtBy[e.id] || 0) + (istEcht(e) ? 0 : (fuelBy[e.id] || 0));   // 24.12.2026 : ein geteiltes Tankgeld zählt auch dort, wo die Schätzung weiterläuft, wie in der Statistik
  fn.ohneEinsatz = ohneEinsatz;
  return fn;
}

/** Une date `YYYY-MM-DD` dans la période de la carte : le mois `selM`, ou la semaine qui
 *  commence au lundi `montag` (YYYY-MM-DD). */
export function imZeitraum(tag, { mode, selM, montag } = {}) {
  const t = String(tag || "").slice(0, 10);
  if (!t) return false;
  return mode === "monat" ? t.slice(0, 7) === selM : !!montag && wocheVon(t) === wocheVon(montag);
}

/** K08b — la ligne « Kraftstoff ohne Einsatz » : ajoute à une table de la carte (agrégat
 *  `{h,ein,lohn,zu,fuel,aus,n}` par clé) le carburant payé qu'aucun Einsatz ne porte, dans la
 *  période. `schluessel(p)` donne la clé de la ligne (jour, chantier, ou libellé fixe). */
export const OHNE_EINSATZ = "— Kraftstoff ohne Einsatz —";
export function ohneEinsatzEinbuchen(m, fuE, schluessel, zr) {
  for (const p of (fuE && fuE.ohneEinsatz) || []) {
    if (!imZeitraum(p.datum, zr)) continue;
    const k = schluessel(p) || OHNE_EINSATZ;
    const o = m[k] = m[k] || { h: 0, ein: 0, lohn: 0, zu: 0, fuel: 0, aus: 0, n: 0 };
    o.fuel += p.betrag;
  }
  return m;
}

/** 24.12.2026 — dieselbe Zeile für die Reihen « Monat für Monat » und « je Woche » : was in der Periode `zr` keinem
 *  Einsatz gehört. Ohne sie stand im selben Monat oben ein anderer Kraftstoff als in der Reihe. */
export const ohneEinsatzSumme = (fuE, zr) => ((fuE && fuE.ohneEinsatz) || []).reduce((s, p) => (imZeitraum(p.datum, zr) ? s + p.betrag : s), 0);
