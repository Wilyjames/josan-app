// ============================================================
//  26.10.2026 · ORDRE DE PROPRIETAIRE — « corrige tout le module Statistik …
//  surtout si tous les Kosten remontent ».
//
//  LE FAIT MESURÉ (démo, inventaire du jour) : quatre sommes que la maison
//  paie bel et bien n'arrivaient à AUCUN total de la Statistik —
//    · le plancher 8 h (Mindestlohn-Aufstockung),
//    · les absences payées (Urlaub / Krank / UP),
//    · le Büro-Lohn,
//    · les positions « nicht umlegen » (Leerstand, Gemeinkosten) : calculées
//      dans `summe.nichtUmgelegt`, montrées à part, jamais retranchées.
//  Et ce qui attend sa Zuordnung (`nichtZugeordnet`) ou n'a trouvé aucun
//  chantier actif (pool pauschal non réparti) : visible, jamais au total.
//  Les seaux A17 (`lohnkosten.js#seaueVon`) existaient, mais le dépôt de
//  l'agrégat ne les portait pas (`agregatVon(zeilen)` sans seaux).
//
//  DÉCISIONS DU JOUR : lignes « ohne Baustelle », au TOTAL DE L'ENTREPRISE,
//  dans AUCUNE marge de chantier. Chaque somme se calcule par la MÊME porte que
//  la paie — `mindestAusGeld`, `kategorienAusDaten` + `lohnStamm` +
//  `kategorienLohn`, `bueroLohnMonat` — aucun second moteur.
//
//  Le Büro reste HORS de `kategorienAusDaten` (on ne lui passe pas `buero`) :
//  ses heures sont l'affaire de `bueroLohnMonat`, et les passer deux fois
//  paierait deux fois le même jour.
// ============================================================
import { durchziehen } from "../../lib/inSchritten1223.js"; import { firmenFichenGleichName, firmenQuellenDerFiche } from "./firmenkostenGruppe.js";   // lohn:gruppe_maid_1122 (M3.w12)
import { mindestAusGeld } from "../lohn/logic.js"; import { wieImPlan } from "./baustelleSchreibweise1224.js"; import { arbeitgeberSatz, mitArbeitgeber, seauMitArbeitgeber } from "./arbeitgeberAnteil1224.js";
import { kategorienAusDaten } from "../lohn/nachweis.js";
import { fixAbMonat } from "./fixAbMonat.js";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../lohn/buero.js"; import { istBuero } from "../../lib/einsatzbereich.js"; import { bueroEinsaetzeFuer } from "../../lib/lohnSchalter1117b1e.js"; import { azkAuszahlungStatistikSchritte } from "../lohn/azkAuszahlungMonat.js";
import { kategorienLohn, lohnStamm, geldLinie } from "../../lib/lohn.js"; import { namensSchluessel } from "../../lib/format.js";
import { inPeriode, rentabilitaetJeBaustelle, expandRecurring, kostenHorizont, wirkungFuer, kostenmodell, lohnUnbekanntExportAn } from "./logic.js";
import { fahrzeugKostenAnteilig } from "../fuhrpark/kostenAnteil.js";
import { buildGeld, margeRechnungAnwenden } from "../../lib/geld.js"; import { margeRechnungAn } from "../../lib/margeRechnungSchalter.js"; import { sortiereRentabilitaet } from "./logic.js"; import { mitLohnkosten, lohnkostenFehlenAusSumme } from "./lohnkosten.js"; import { unterkunftBelegungenAufloesen } from "./sammler.js";

export const FIRMEN_SEAUE = ["mindest", "kategorien", "buero", "gemeinkosten", "offen"];
// 31.10.2026 · B-13 Folge (r363.6) : das AZK-Geld (Abbau bezahlt, Lohnart 1007) — ein Lohn-Seau ohne
// Baustelle, nur wenn der Lohn-Manager den Abbau bezahlen lässt (Standard AUS) ; dieselbe Rechnung wie
// Lohn-Monat und DATEV (`azkAuszahlungStatistik` → `azkAuszahlungBauer`). Eigene Konstante : die fünf
// Seaux oben bleiben, wie sie sind.
export const AZK_SEAU = "azk";
const LOHN_SEAUE = new Set(["mindest", "kategorien", "buero", AZK_SEAU]);

const p2 = (x) => String(x).padStart(2, "0"); const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k); const MARKIERT = new WeakMap(); /** mod-statistik 1 (11.11.2026) — LA PORTE DE LA PAIE, AUSSI POUR LES ABSENCES ET L'AZK. `buildGeld` appelé avec `lohnZaehlt` met à 0 l'euro d'une Schicht que la paie ne paie pas (non confirmée) et ne lui donne NI minutes NI taux (`rateBy` sans sa clé — le même signe que lit `mindestAusGeld`). Le Lohn-Monat marque ces Schichten `lohnZaehltNicht` (lohnMonatQuelle.js#lohnZaehltMarkiert) : ce jour-là n'est pas un jour travaillé, l'Urlaub accordé EST payé (nachweis.js#arbeitsTageVon) et l'AZK ne le compte pas. Les seaux de la Statistik lisaient la liste NON marquée : ni la Schicht ni l'Urlaub n'étaient comptés (mesuré : 144,00 € de moins qu'au Lohn-Monat). Sans porte (`rateBy` complet ou absent) : la liste telle quelle. */ export function lohnPforteMarkiert(einsaetze, geld) { if (!geld || typeof geld !== "object" || !geld.rateBy || !geld.lohnBy || !Array.isArray(einsaetze)) return einsaetze; const zu = (e) => !!e && e.id != null && !e.lohnZaehltNicht && hat(geld.lohnBy, e.id) && !hat(geld.rateBy, e.id); let je = MARKIERT.get(geld); if (!je) { je = new WeakMap(); MARKIERT.set(geld, je); } if (!je.has(einsaetze)) je.set(einsaetze, einsaetze.some(zu) ? einsaetze.map((e) => (zu(e) ? { ...e, lohnZaehltNicht: true } : e)) : einsaetze); return je.get(einsaetze); }
const isoTag = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const ct = (eur) => Math.round((+eur || 0) * 100);

/** Les jours (ISO) de la période ancrée sur `anker`, du premier au dernier. */
export function tageDerPeriode(periode, anker) {
  const a = new Date(String(anker).slice(0, 10) + "T12:00:00");
  if (isNaN(a)) return [];
  const tage = [isoTag(a)];
  for (let d = new Date(a); ; ) { d.setDate(d.getDate() - 1); const i = isoTag(d); if (!inPeriode(i, periode, anker)) break; tage.unshift(i); }
  for (let d = new Date(a); ; ) { d.setDate(d.getDate() + 1); const i = isoTag(d); if (!inPeriode(i, periode, anker)) break; tage.push(i); }
  return tage;
}

/** Ce que la rentabilité a tenu hors chantier : écarté (Gemeinkosten,
 *  Leerstand) et en attente (sans Zuordnung, ou pool sans chantier actif). */
export function ohneBaustelleVon(res) {
  const p = (res && res.pauschal) || {};
  return { gemeinkosten: geldLinie(+p.nichtUmgelegt || 0),
    offen: geldLinie((+p.nichtZugeordnet || 0) + Math.max(0, (+p.gesamt || 0) - (+p.verteilt || 0))) };
}

/** Les seaux de la période, en euros. `geld` absent : pas de plancher. */
export const firmenSeaue = (q) => durchziehen(firmenSeaueSchritte(q)); function* firmenSeaueSchritte({ geld = null, sd = {}, einsaetze = [], antraege = [], schulungen = [], buero = [],
  bueroKonfig = {}, periode, anker, gemeinkosten = 0, offen = 0, ist = {}, befund = null, azk = null, sonderfaelle = undefined } = {}) {   // mod-statistik 2 (11.11.2026) : `sonderfaelle` — la carte `state:lohnsonderfall` de la paie (firmenQuellen.js) ; absente : le drapeau de module, comme avant
  const tage = new Set(tageDerPeriode(periode, anker)); einsaetze = lohnPforteMarkiert(einsaetze, geld);   // mod-statistik 1 (11.11.2026) : la Schicht que la paie ne paie pas porte `lohnZaehltNicht`, comme au Lohn-Monat
  const drin = (iso) => tage.has(String(iso || "").slice(0, 10));
  const monate = [...new Set([...tage].map((t) => t.slice(0, 7)))];
  const ganzeMonate = periode === "monat" || periode === "quartal" || periode === "jahr";   // 04.11.2026 · AUD-D17-004

  const mindest = geld ? geldLinie(mindestAusGeld(geld, { imZeitraum: (d) => inPeriode(d, periode, anker), sonderfaelle }).summe) : 0;

  // les absences payées — par homme et par mois, la porte de la paie
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const namen = new Set([...(sd.mitarbeiter || []).map((m) => m && m.name),
    ...(antraege || []).filter((a) => a && a.status === "genehmigt").map((a) => a.name)].filter(Boolean));
  let kategorien = 0;
  const gesehen = new Set(); const jeSchluessel = (liste) => { const m = new Map(); for (const x of liste || []) if (x) { const k = namensSchluessel(x.name); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; }, einsaetzeJe = jeSchluessel(einsaetze), antraegeJe = jeSchluessel(antraege), lebend = new Map(); for (const m of (sd && sd.mitarbeiter) || []) if (m && !lebend.has(namensSchluessel(m.name))) lebend.set(namensSchluessel(m.name), m);   // deux graphies d'un même homme ne paient pas deux fois · R3.4 perf : gleicherName ≡ même namensSchluessel — chaque ligne rangée UNE fois
  for (const name of namen) {
    const st = lebend.has(namensSchluessel(name)) ? { ma: lebend.get(namensSchluessel(name)), sd: sd || {}, ausgeschieden: false } : lohnStamm(sd || {}, name);   // ≡ lohnStamm (maByName : la 1re fiche vivante de ce nom), sans relire la liste pour chaque nom
    if (!st || !st.ma || gesehen.has(st.ma.id || st.ma.name)) continue; yield;
    const fichen = firmenFichenGleichName(sd, st, antraegeJe.get(namensSchluessel(st.ma.name)));   // lohn:gruppe_maid_1122 (M3.w12) : AUS / nom non partagé → null, le chemin d'aujourd'hui
    if (fichen) { for (const f of fichen) { if (gesehen.has(f.ma.id) || istBuero(f.ma)) continue; gesehen.add(f.ma.id);
      const q = firmenQuellenDerFiche({ ma: f.ma, antraege: antraegeJe.get(namensSchluessel(f.ma.name)) || [], einsaetze: einsaetzeJe.get(namensSchluessel(f.ma.name)) || [], sdVoll: sd || {} });
      for (const monat of monate) { const kats = kategorienAusDaten({ monat, ma: f.ma, antraege: q.antraege, schulungen, feiertage, einsaetze: q.einsaetze, sd: f.sd, ist, befund }).filter((k) => drin(k.datum)); if (kats.length) kategorien += geldLinie(kategorienLohn(f.sd, f.ma, kats).betrag); } }
      continue; }
    if (istBuero(st.ma)) continue;   // L-M13..15 (LAUF 4) : le Büro-Personal est payé par la paie Büro (Soll/Tag, Krank, fixe) — son absence se lit plus bas, au seau « buero », jamais deux fois
    gesehen.add(st.ma.id || st.ma.name); const eig = einsaetzeJe.get(namensSchluessel(st.ma.name)) || [], ant = antraegeJe.get(namensSchluessel(st.ma.name)) || [];   // R3.4 perf : la part de CET homme, triée une fois — pas à chacun de ses mois (kategorienAusDaten ne lit que ses lignes à lui)
    for (const monat of monate) {
      const kats = kategorienAusDaten({ monat, ma: st.ma, antraege: ant, schulungen, feiertage, einsaetze: eig, sd: st.sd || sd, ist, befund }).filter((k) => drin(k.datum));
      if (!kats.length) continue;
      kategorien += geldLinie(kategorienLohn(st.sd || sd, st.ma, kats).betrag);
    }
  }

  // le Büro — heures validées du jour ; le salaire fixe ne se lit qu'au mois
  // entier, et seulement pour un mois COMMENCÉ où cet homme est déjà au bureau
  // (première écriture Büro, ou la pose de sa condition). La condition ne porte
  // pas de date d'effet : sans cette borne, un fixe posé en octobre compterait
  // de janvier à décembre — 30 000 € pour 2 500 € réellement dus.
  let bueroEur = 0;
  const imTag = (buero || []).filter((b) => b && drin(b.datum));
  const jetzt = isoTag(new Date()).slice(0, 7);
  const abMonat = {};
  for (const b of buero || []) {
    const m = String((b && b.datum) || "").slice(0, 7);
    if (b && b.maId && m && (!abMonat[b.maId] || m < abMonat[b.maId])) abMonat[b.maId] = m;
  }
  // ST-05 (LAUF 4) : la date de la DERNIÈRE édition (`k.ts`, réécrit par konditionSetzen à chaque
  // modif) n'est pas une date d'effet. Si la fiche porte un `eintritt`, le fixe court depuis l'entrée
  // — comme la paie (bueroLohnMonat → bueroFixAnteil prorate entrée/sortie). Sans eintritt : l'ancienne borne.
  const eintrittMonat = {};
  for (const ma of ((sd && sd.mitarbeiter) || [])) {
    if (ma && ma.id && /^\d{4}-\d{2}-\d{2}$/.test(String(ma.eintritt || ""))) eintrittMonat[ma.id] = String(ma.eintritt).slice(0, 7);
  }
  // 42 ST-16 (T44) : l'entree n'est pas une date d'effet non plus. Sous la cle
  // `statistik:fix_nur_bezahlte_monate` (ETEINTE, donc rien ne bouge), le fixe
  // commence au PLUS TARD de l'entree et de la prise d'effet de la condition :
  // les mois d'avant, payes A L'HEURE, n'ajoutent plus un fixe jamais verse.
  // AUS : la regle ST-05 ci-dessus, a la ligne pres. Calcul de COUTS seulement
  // — la paie (BueroTab) appelle `bueroLohnMonat` avec sa propre configuration.
  for (const [maId, k] of Object.entries(bueroKonfig || {})) {
    const borne = fixAbMonat(k, eintrittMonat[maId], abMonat[maId]);
    if (borne) abMonat[maId] = borne; else delete abMonat[maId];
  }
  for (const monat of monate) {
    const fixe = {};
    if (ganzeMonate && monat <= jetzt) {
      for (const [maId, k] of Object.entries(bueroKonfig || {})) if (abMonat[maId] && abMonat[maId] <= monat) fixe[maId] = k;
    }
    // L-M13/14/15 (LAUF 4, audit paie) : le coût Büro = ce que la paie Büro VERSE
    // (BueroTab : bueroAbwesenheitDazu(bueroLohnMonat, bueroKategorienJeMa)) — Urlaub au
    // Soll/Tag, Krank payé (R355 Nachtrag), rien en plus du Fixgehalt. Les absences
    // gardent le filtre de la période (une semaine ne porte que ses jours).
    const katsRoh = bueroKategorienJeMa({ sd, monat, eintraege: buero || [], antraege: antraege || [], schulungen: schulungen || [], konfig: bueroKonfig || {}, einsaetze: bueroEinsaetzeFuer(einsaetze), ist, befund });
    const kats = new Map(); for (const [maId, liste] of katsRoh) { const l = (liste || []).filter((k) => k && drin(k.datum)); if (l.length) kats.set(maId, l); }
    const je = bueroAbwesenheitDazu(bueroLohnMonat(imTag, sd, monat, fixe), sd, monat, kats);
    for (const v of Object.values(je)) bueroEur += geldLinie(v.betrag); yield;
  }

  // B-13 Folge : das AZK-Geld ist ein MONATS-Geld (wie der Büro-Fixlohn) — nur ganze Monate · Folge-2 (R6) : nur ABGESCHLOSSENE (der laufende Monat hätte am 3. fast nur Abbau).
  // `azk` = { merk, azkKorrekturen, azkEinstellungen } (firmenQuellen) ; ohne : 0.
  const azkMonate = azk && ganzeMonate ? monate.filter((m) => m < jetzt) : [];
  const azkEur = azkMonate.length ? (yield* azkAuszahlungStatistikSchritte({ sd, einsaetze, antraege, schulungen, ist, befund,
    merk: azk.merk || {}, azkKorrekturen: azk.azkKorrekturen || [], azkEinstellungen: azk.azkEinstellungen || [], monate: azkMonate })).betrag : 0;

  return { mindest: geldLinie(mindest), kategorien: geldLinie(kategorien), buero: geldLinie(bueroEur),
    gemeinkosten: geldLinie(+gemeinkosten || 0), offen: geldLinie(+offen || 0), ...(azkEur ? { [AZK_SEAU]: geldLinie(azkEur) } : {}) };
}

/** Ajoute les seaux au TOTAL de l'entreprise ; aucune ligne de chantier ne bouge. */
export function mitFirmenKosten(res, seaue = {}) {
  if (!res || !res.summe) return res;
  const neu = [...FIRMEN_SEAUE, AZK_SEAU].filter((art) => ct(seaue[art]) !== 0)
    .map((art) => ({ schluessel: "#ohneBaustelle:" + art, art, betrag: geldLinie(+seaue[art]) }));
  if (!neu.length) return res;
  const s = res.summe;
  const plusCt = neu.reduce((a, x) => a + ct(x.betrag), 0);
  const lohnCt = neu.filter((x) => LOHN_SEAUE.has(x.art)).reduce((a, x) => a + ct(x.betrag), 0);
  const gewinnCt = ct(s.gewinn) - plusCt;
  const alt = s.seaue || [];
  return { ...res, summe: { ...s,
    lohn: (ct(s.lohn) + lohnCt) / 100, kosten: (ct(s.kosten) + plusCt) / 100, gewinn: gewinnCt / 100,
    marge: ct(s.erloes) > 0 ? Math.round((gewinnCt / ct(s.erloes)) * 1000) / 10 : null,
    seaue: [...alt, ...neu], seaueSumme: (ct(s.seaueSumme) + plusCt) / 100,
    kostenJeBaustelle: s.kostenJeBaustelle != null ? s.kostenJeBaustelle : s.kosten } };
}

// ============================================================
//  26.10.2026 · DÉCISION DE PROPRIETAIRE — « le GF-Cockpit lit l'année en cours,
//  par la même fonction que la Statistik "Jahr" ». Avant : le Cockpit
//  additionnait SES propres sources, sans période (`lohnBy + fuelBy + Kfz +
//  Verwaltung`, depuis toujours) — ni Unterkunft, ni Material, ni carburant
//  payé, ni Ereignisse, ni Versicherungen, ni Schulungen, ni eigene Kosten.
//  Mesuré sur la démo : 15 240 € au Cockpit contre 17 030 € à la Statistik
//  pour les mêmes chantiers. Désormais UN calcul, deux lecteurs.
// ============================================================

// PERF 03.11.2026 (audit : connexion Statistiker 12,1 s, dont 8 s de long tasks).
// Les positions de coûts dépliées (récurrences jusqu'à l'horizon, Belegungen
// lues dans les Schichten, parts de véhicule) ne dépendent que de `geld`, de
// `st` et de l'HORIZON — pas de la période. Le Cockpit en demande 12 semaines,
// qui partagent deux ou trois horizons (la fin du mois) : on les déplie une
// fois par (geld, st, horizon). Lecture seule en aval (verteileKostenPositionen
// ne modifie aucune position). Banc : src/__tests__/perf-0311/statistik-cockpit.test.js
const POSITIONEN_MEMO = new WeakMap();
const OHNE_ST = {};
function kostenPositionenFuer(geld, st, horizont) {
  const rechnen = () => fahrzeugKostenAnteilig(unterkunftBelegungenAufloesen(expandRecurring((st && st.alleKosten) || [], { bis: horizont }), geld.all), { ...((st && st.fahrzeugPlan) || {}), einsaetze: geld.all }, { decisions: (st && st.zuordnungen) || {}, ausnehmen: (kp) => wirkungFuer(kp, kostenmodell(st && st.einstellungen)) === "nicht_umlegen" });
  if (!geld || typeof geld !== "object") return rechnen();
  let jeSt = POSITIONEN_MEMO.get(geld);
  if (!jeSt) { jeSt = new WeakMap(); POSITIONEN_MEMO.set(geld, jeSt); }
  const stSchluessel = st && typeof st === "object" ? st : OHNE_ST;
  let jeHorizont = jeSt.get(stSchluessel);
  if (!jeHorizont) { jeHorizont = new Map(); jeSt.set(stSchluessel, jeHorizont); }
  const k = String(horizont);
  if (!jeHorizont.has(k)) jeHorizont.set(k, rechnen());
  return jeHorizont.get(k);
}

/** La rentabilité de la période, avec exactement les entrées de l'écran. */
export function rentabilitaetGesamt({ geld, st: stRoh, besondereKosten = 0, periode, anker, sortBy = "gewinn" }) {
  const st = wieImPlan(geld, stRoh);   // 24.12.2026 : « bau nord » zählt bei « Bau Nord »
  return rentabilitaetJeBaustelle({
    einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, erloes: geld.erloes,
    // 05.09.2026 · DÉCISION 4 — le coût Lohn d'un chantier s'agrège COMME LA
    // PAIE : par ligne de Lohnart, par mois (n°230).
    lohnTeile: geld.lohnTeileBy,
    // 27.10.2026 R3.3 (Etappe 2, Punkt 5) : dépliées jusqu'au horizon affiché, pas 60 mois.
    // R3.4 S2 : la Baustelle d'une Belegung se lit dans les Schichten de la personne.
    // EXT-01 · 28.10.2026 (Inhaber-Entscheid) : les coûts d'un véhicule vont aux chantiers de ses jours planifiés (fuhrpark/kostenAnteil.js).
    kostenPositionen: kostenPositionenFuer(geld, st, kostenHorizont(periode, anker)), decisions: (st && st.zuordnungen) || {},
    // Le modèle réglé décide de la répartition (Wortlaut 25.07, 26-27).
    einstellungen: st && st.einstellungen,
    // Là où le carburant RÉEL est connu, l'estimation se tait (25.07) :
    // « payé, sinon estimation » (décision du 26.10.2026).
    echterKraftstoff: (st && st.echterKraftstoff) || new Set(),
    besondereKosten, periode, ankerIso: anker, sortBy,
  });
}

/** 13.09.2026 · CLASSE A — des Einsätze comptés et une paie totale nulle :
 *  le barème n'a pas été lu (profil sans taux), ce n'est pas un zéro. */
export function lohnDatenFehlenIn(geld, res) {
  const lohnWerte = Object.values(geld && geld.lohnBy ? geld.lohnBy : {});
  return lohnWerte.length > 0 && lohnWerte.every((v) => !(+v > 0)) && (res && res.zeilen ? res.zeilen.length : 0) > 0;
} export const lohnOhneSatz = (geld, wann) => namenOhneSatz(geld, wann).size;   /* une seule règle pour le nombre et pour la liste (FONCTIONS-1, 24.12) */ export function namenOhneSatz(geld, { periode = "jahr", anker = new Date() } = {}) { const net = (geld && geld.netBy) || {}, rate = (geld && geld.rateBy) || {}; const personen = new Set(); for (const e of (geld && geld.all) || []) { if (!e || !(+net[e.id] > 0) || +rate[e.id] > 0) continue; if (!inPeriode(e.date || e.datum, periode, anker)) continue; personen.add(namensSchluessel(e.name)); } return personen; }   /* GF-10 (G15, source d59681812b) : lohnDatenFehlenIn ne voit que le cas où TOUS les taux manquent ; ici on compte les PERSONNES (leurs noms seulement chez qui a « Stundenlöhne » au menu, useFehltInKosten1224.js) qui ont des heures payées dans la période et aucun taux ce jour-là. */

/** Les seaux de l'entreprise posés sur un résultat. `quellen` absent (pas
 *  encore lu) ou taux absents : aucun seau de paie calculé ici, et
 *  `lohnSeaue` reste null — le dépôt n'emporte jamais un seau incomplet. */
export const mitFirmenSeaue = (res, q) => durchziehen(mitFirmenSeaueSchritte(res, q)); function* mitFirmenSeaueSchritte(res, { geld, sd, quellen, lohnDatenFehlen = false, periode, anker, ist = {}, befund = null }) {
  if (!res) return { res, lohnSeaue: null };
  const ankerIso = anker instanceof Date ? isoTag(anker) : String(anker || "").slice(0, 10);
  const mitLohn = !!quellen && !lohnDatenFehlen;
  const lohn = mitLohn
    ? yield* firmenSeaueSchritte({ geld, sd: sd || {}, einsaetze: (geld && geld.all) || [], antraege: quellen.antraege || [],
      schulungen: quellen.schulungen || [], buero: quellen.buero || [], bueroKonfig: quellen.bueroKonfig || {}, periode, anker: ankerIso,
      ist: ist || {}, befund, azk: quellen.azk || null, sonderfaelle: quellen.sonderfaelle })
    : { mindest: 0, kategorien: 0, buero: 0 };
  const azkTeil = lohn[AZK_SEAU] ? { [AZK_SEAU]: lohn[AZK_SEAU] } : {};   // B-13 Folge : nur wenn es AZK-Geld gibt (sonst bleibt das Agregat wie bisher)
  const ag = (arbeitgeberSatz(sd, ankerIso) || {}).prozent, an = (x) => seauMitArbeitgeber(x, ag); res = mitArbeitgeber(res, ag);   // 24.12.2026 : les Arbeitgeberanteile, à cette seule porte ; `lohnSeaue` (déposé) reste sans eux
  const lohnSeaue = mitLohn ? { mindest: lohn.mindest, kategorien: lohn.kategorien, buero: lohn.buero, ...azkTeil } : null;
  return { res: mitFirmenKosten(res, { mindest: an(lohn.mindest), kategorien: an(lohn.kategorien), buero: an(lohn.buero), ...(azkTeil[AZK_SEAU] ? { [AZK_SEAU]: an(azkTeil[AZK_SEAU]) } : {}), ...ohneBaustelleVon(res) }), lohnSeaue };
}

/** Le résultat complet d'une période — ce que lisent la Statistik et le Cockpit. */
export const firmenErgebnis = (q) => durchziehen(firmenErgebnisSchritte(q)); export function* firmenErgebnisSchritte({ data, fin, fuelwk, rechnreg, ist, st, quellen, periode = "jahr", anker = new Date(), sortBy = "gewinn", lohnAgregate = null, schichtRechnung = null, befund = null, lohnZaehlt = null }) {
  const geld = buildGeld(data, fin, { fuelwk, rechnreg, ist, befund, lohnZaehlt, schichtRechnung });   // LAUF 4 · R2 : l'Ist par le Zeitbefund + la porte de la paie, quand l'appelant les a   // QCM A1 (K1-ERLOES) : la Nr. posée sur la Schicht
  // 27.10.2026 (liste des modules n°6) : le calcul d'une période vit dans
  // `ergebnisAusGeld` (fin de fichier) — `firmenErgebnisse` le rejoue sur
  // plusieurs périodes sans refaire `buildGeld`. Une règle, plusieurs lecteurs.
  yield; return yield* ergebnisAusGeldSchritte({ geld, data, st, quellen, lohnAgregate, periode, anker, sortBy, ist, befund });
}

/** Les postes du Cockpit, lus sur le résultat de l'année : leur somme fait
 *  `summe.kosten` au centime (le reste se range sous « Sonstige »). */
export function kostenPostenAus(summe = {}) {
  const seau = (art) => ((summe.seaue || []).find((x) => x.art === art) || {}).betrag || 0;
  const p = [
    { key: "lohn", label: "Lohn", betrag: +summe.lohn || 0 },
    { key: "kraftstoff", label: "Kraftstoff", betrag: +summe.kraftstoff || 0 },
    { key: "kfz", label: "Kfz-Kosten", betrag: +summe.kfz || 0 },
    { key: "pauschal", label: "Pauschal-Umlage", betrag: +summe.pauschalUmlage || 0 },   // 27.10.2026 : « sépare le Kfz »
    { key: "material", label: "Material", betrag: +summe.material || 0 },
    { key: "unterkunft", label: "Unterkunft", betrag: +summe.unterkunft || 0 },
    { key: "ohneBaustelle", label: "Gemeinkosten / ohne Baustelle", betrag: geldLinie(seau("gemeinkosten") + seau("offen")) },
  ];
  const rest = (ct(summe.kosten) - p.reduce((a, x) => a + ct(x.betrag), 0)) / 100;
  p.push({ key: "verwaltung", label: "Verwaltung & Sonstige", betrag: rest });
  return p.filter((x) => ct(x.betrag) !== 0);
}

// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 3 — chefin : Statistik
//  « Jahr » 50 023,82 €, Zahlen-Cockpit 48 433,22 € ; Δ = la colonne Lohn.
//  Qui n'a pas les taux (chefin) reçoit de `buildGeld` un Lohn à zéro ; la
//  Statistik lisait alors l'agrégat déposé par un profil qui les a
//  (lohnkosten.js), le Cockpit non. La règle, sortie de StatistikBereich
//  telle quelle, sert désormais aux deux.
// ============================================================
export function mitLohnAgregat(roh, agregate) {
  if (!roh.lohnDatenFehlen) return { ...roh, ausAgregat: false, fehlend: 0, agregatTs: null };
  const ag = (agregate || {})[roh.res && roh.res.ankerKey];
  if (!ag) return { ...roh, ausAgregat: false, fehlend: (roh.res && roh.res.zeilen ? roh.res.zeilen.length : 0), agregatTs: null };
  const { res: ergaenzt, fehlend } = mitLohnkosten(roh.res, ag);
  return { ...roh, res: ergaenzt, ausAgregat: true, fehlend, agregatTs: ag._ts || null };
}

// ============================================================
//  27.10.2026 — LISTE DES MODULES DE PROPRIETAIRE, n°6 : « la rentabilité vit
//  seulement dans la Statistik ». Kosten & Erlöse (Finanzen) et le Cockpit
//  calculaient chacun LEUR Gewinn (Einnahmen − Lohn − Kraftstoff [− Ausgaben]),
//  sans Material, Unterkunft, Kfz, Pauschal-Umlage ni seaux « ohne Baustelle »
//  — trois chiffres pour la même semaine. Ils lisent désormais celui-ci.
// ============================================================

/** Le résultat d'UNE période sur un `geld` déjà construit — le cœur de
 *  `firmenErgebnis`, mot pour mot. */
export const ergebnisAusGeld = (q) => durchziehen(ergebnisAusGeldSchritte(q)); function* ergebnisAusGeldSchritte({ geld, data, st, quellen, lohnAgregate = null, periode = "jahr", anker = new Date(), sortBy = "gewinn", ist = {}, befund = null }) {
  const roh = rentabilitaetGesamt({ geld, st, periode, anker, sortBy });
  const lohnDatenFehlen = lohnDatenFehlenIn(geld, roh); const lk = mitLohnAgregat({ geld, res: roh, lohnDatenFehlen }, lohnAgregate);   // 27.10.2026 · Smoke R3 : sans taux, l'agrégat déposé — la règle de la Statistik
  yield; const { res, lohnSeaue } = yield* mitFirmenSeaueSchritte(lk.res, { geld, sd: (data && data.stammdaten) || {}, quellen, lohnDatenFehlen, periode, anker, ist, befund });
  return { geld, res: lohnkostenFehlenAusSumme(margeRechnungAnwenden(res, geld, { an: margeRechnungAn(), imZeitraum: (t) => inPeriode(t, periode, anker), sortiere: (z) => sortiereRentabilitaet(z, sortBy) })), lohnDatenFehlen, lohnSeaue, ausAgregat: lk.ausAgregat, fehlend: lk.fehlend, lohnFehlt: lohnDatenFehlen && !lk.ausAgregat, ...(lohnUnbekanntExportAn() ? { ohneSatz: lohnDatenFehlen ? 0 : lohnOhneSatz(geld, { periode, anker }) } : {}) };   // M2 hotfix marge : interrupteur `wirtschaft:marge_rechnung` (AUS : le même `res`)
}

/** R3.3 — POUR LES ÉCRANS QUI N'AFFICHENT QUE LE GEWINN (Cockpit « Gewinn /
 *  Woche », Kosten & Erlöse) : une période dont le Lohn n'est ni calculé (pas
 *  de taux) ni déposé (aucun agrégat) n'a PAS de Gewinn — sans la main-d'œuvre
 *  il serait trop haut, en silence. Le résultat s'efface (`res: null`, « nicht
 *  gemessen ») et `lohnFehlt` reste, pour que l'écran dise pourquoi. */
export function ohneLohnKeinGewinn(ergebnisse) {
  return (ergebnisse || []).map((e) => (e && e.lohnFehlt ? { ...e, res: null } : e));
}

/** Plusieurs périodes (`[{ periode, anker }]`), un seul `buildGeld`. */
export const firmenErgebnisse = (q) => durchziehen(firmenErgebnisseSchritte(q)); export function* firmenErgebnisseSchritte({ data, fin, fuelwk, rechnreg, ist, st, quellen, lohnAgregate = null, perioden = [], sortBy = "gewinn", schichtRechnung = null, befund = null, lohnZaehlt = null, geld: geldVorab = null }) {
  const geld = geldVorab || buildGeld(data, fin, { fuelwk, rechnreg, ist, befund, lohnZaehlt, schichtRechnung });   // LAUF 4 · R2   // QCM A1 (K1-ERLOES) · c-stat 01 (11.11.2026) : `geld` déjà construit par l'appelant (useFirmenErgebnisse le garde d'un rendu au suivant) → pas de second buildGeld
  const aus = []; for (const p of perioden || []) { yield; aus.push(yield* ergebnisAusGeldSchritte({ geld, data, st, quellen, lohnAgregate, periode: p.periode, anker: p.anker, sortBy, ist, befund })); } return aus;
}

/** statistik C1 (10.11.2026) — LE VERDICT « + / − » PAR CHANTIER, compté une fois pour les tuiles du Cockpit.
 *  « − » : `defizit` (un vrai déficit, Erlös > 0). « ohneErloes » : des coûts, aucune recette (attend sa facture).
 *  « + » : une marge CALCULABLE et pas de déficit. Ni recette ni coût (`marge == null`) : ni « + » ni « − » —
 *  `ohneBewegung`, comme l'écran Rentabilität qui tient cette ligne « unvollständig ». */
export function baustellenVerdikt(zeilen = []) {
  let plus = 0, minus = 0, ohneErloes = 0, ohneBewegung = 0;
  for (const z of zeilen || []) {
    if (!z) continue;
    if (z.erloesFehlt) ohneErloes++; else if (z.defizit) minus++; else if (z.marge == null) ohneBewegung++; else plus++;
  }
  return { plus, minus, ohneErloes, ohneBewegung };
}
