// ============================================================
//  n°1065f · FUHRPARK LOT 2 (24.11.2026) — TROIS SUJETS « À DÉCIDER » DU PLAN
//  (docs/schalter/fuhrpark-fahrzeug-akte-lot2-plan.md), tranchés par M8 sur
//  délégation du propriétaire (ordre 18.11 11:23–11:34Z : historique complet
//  par véhicule, lien Wochenplan / Tank / Unterkunft, le bon compte prévenu).
//
//  CE FICHIER EST PUR (aucun React, aucun stockage, aucune requête). Trois
//  clés NEUVES, chacune la sienne, read_from = "an" ; absente ou autre valeur
//  (carte illisible comprise) : rien ne change, au mot près.
//
//   ① `fuhrpark:akte_journal_1124` — onglet « Journal » dans l'Akte : le
//      journal d'audit du véhicule, `verlaufListe("fuhrpark")` filtré sur
//      `details.fahrzeugId` (et `ref`, quand l'entrée porte le véhicule
//      lui-même). SEULEMENT pour un profil qui lit DÉJÀ le Verlauf : la vue
//      `verlauf` de son menu vivant (`ansichtenVon`, = ansicht.verlauf de la
//      matrice, la garde de VerlaufView dans App.jsx). Aucun droit neuf,
//      aucune grant serveur : sans la vue, l'onglet n'existe pas.
//   ② `fuhrpark:akte_unterkunft_1124` — dans l'Akte : l'Unterkunft du
//      détenteur du véhicule à la date du jour (`maUnterkunftAm`), lue par le
//      chemin client existant (`unterkunftRepository.liste`, UNTERKUNFT_QK),
//      SEULEMENT pour un profil qui a déjà la vue `unterkunft`. Ni loyer ni
//      montant : le nom de la maison et les dates du séjour.
//   ③ `fuhrpark:glocke_ohne_uebergabe_1124` — une cloche par véhicule et par
//      jour au Fuhrpark (`dispo:fuhrpark`, id `fp-ohne-uebergabe:<fzId>:<JJJJ-MM-TT>`)
//      quand un véhicule est sorti sans Übergabe-Protokoll. Les écarts sont
//      ceux que l'Akte AFFICHE déjà (`halterAbweichung`, `planGegenIst`) :
//      rien n'est recalculé autrement. Jamais de diffusion au Mitarbeiter.
//      Texte stable dans la journée : une cloche retirée ne revient pas par
//      une réémission identique (glocke:keine_auferstehung_1064).
//
//   ④ `fuhrpark:akte_wochenplan_1124` — correctif du lot 1 : l'Akte appelait
//      `fahrtenJeFahrzeug` avec `mitarbeiter: []` ; le nom de l'Einsatz ne
//      trouvait donc aucun id, et AUCUNE ligne du Wochenplan n'arrivait à la
//      chronique ni à « Wochenplan und Tank gegen Protokoll ». AN : la liste
//      du personnel (`data.stammdaten.mitarbeiter`, comme la cloche ③). Clé
//      propre parce que `fuhrpark:fahrzeug_akte` est déjà AN en prod : la
//      corriger sous elle changerait l'écran d'aujourd'hui sans bascule.
//
//  HORS LOT (le plan le garde) : montants Tank dans l'Akte, carburant chiffré,
//  correction des écarts.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { ansichtenVon } from "../../lib/roles.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay, berlinDatum } from "../../lib/dates.js";
import { maUnterkunftAm } from "../unterkunft/logic.js";
import { fahrtenJeFahrzeug } from "./logic.js";
import { halterAbweichung, halterLautProtokoll, planGegenIst } from "./fahrzeugAkte.js";

export const AKTE_JOURNAL_SCHALTER = "fuhrpark:akte_journal_1124";
export const AKTE_UNTERKUNFT_SCHALTER = "fuhrpark:akte_unterkunft_1124";
export const OHNE_UEBERGABE_SCHALTER = "fuhrpark:glocke_ohne_uebergabe_1124";
export const AKTE_WOCHENPLAN_SCHALTER = "fuhrpark:akte_wochenplan_1124";

// Banc seulement : une clé forcée (true/false), `null` rend la main à la carte.
const forciert = new Map();
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function lot2Setzen(schluessel, an) {
  if (an == null) forciert.delete(schluessel); else forciert.set(schluessel, !!an);
}
function an(schluessel) {
  if (forciert.has(schluessel)) return forciert.get(schluessel);
  try { return schalterAn(schluessel) === true; } catch { return false; }
}
export const akteJournalAn = () => an(AKTE_JOURNAL_SCHALTER);
export const akteUnterkunftAn = () => an(AKTE_UNTERKUNFT_SCHALTER);
export const ohneUebergabeAn = () => an(OHNE_UEBERGABE_SCHALTER);
export const akteWochenplanAn = () => an(AKTE_WOCHENPLAN_SCHALTER);

/** ④ La liste du personnel que l'Akte donne à `fahrtenJeFahrzeug` : `[]` sous
 *  AUS (l'Akte d'aujourd'hui, sans ligne de Wochenplan), le personnel du plan
 *  sous AN. Aucune lecture neuve : `data` est déjà dans l'Akte. */
export const ohneListe = Object.freeze([]);
export function akteMitarbeiter(data) {
  if (!akteWochenplanAn()) return ohneListe;
  const l = data && data.stammdaten && data.stammdaten.mitarbeiter;
  return Array.isArray(l) ? l : ohneListe;
}

const s = (x) => String(x == null ? "" : x).trim();
/** La vue est-elle au menu VIVANT du profil (role_permissions, sinon la liste du code) ? */
const hatAnsicht = (drole, ansicht) => {
  const d = s(drole);
  if (!d) return false;
  try { return (ansichtenVon(d) || []).includes(ansicht); } catch { return false; }
};

/** ① L'onglet Journal existe-t-il pour ce profil ? Clé AN ET vue `verlauf`
 *  au menu (= qui lit déjà le Verlauf global ; App.jsx : `allow.includes("verlauf")`). */
export const akteJournalSichtbar = (drole) => akteJournalAn() && hatAnsicht(drole, "verlauf");

/** ② La tuile Unterkunft existe-t-elle pour ce profil ? Clé AN ET vue `unterkunft` au menu. */
export const akteUnterkunftSichtbar = (drole) => akteUnterkunftAn() && hatAnsicht(drole, "unterkunft");

// ------------------------------------------------------------
//  ① LE JOURNAL D'UN VÉHICULE
// ------------------------------------------------------------
/** Les entrées du journal (domaine fuhrpark) qui portent CE véhicule :
 *  `details.fahrzeugId`, ou `ref` quand l'entrée vise le véhicule lui-même
 *  (fahrzeug_angelegt/geaendert, zuordnung_*, zuordnung_nach_protokoll_offen).
 *  L'ordre reçu (le plus récent d'abord) est gardé. */
export function journalFuerFahrzeug(eintraege, fahrzeugId) {
  const id = s(fahrzeugId);
  if (!id) return [];
  return (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && typeof e === "object"
    && !journalLohnVerdeckt(e)
    && (e.domaene == null || e.domaene === "fuhrpark")
    && ((e.details && typeof e.details === "object" && s(e.details.fahrzeugId) === id) || s(e.ref) === id));
}

/** REVUE M3 r9i9 (paie, 24.11) — LA PAIE NE PASSE PAS PAR L'AKTE, quel que soit
 *  le profil. Exclu avant tout rendu : toute entrée du domaine `lohn`, et toute
 *  action qui nomme un Lohnabzug (`*lohnabzug*`). Actions réelles (mesurées dans
 *  src au 24.11) : fuhrpark/abzugTuer.js `fuhrpark_lohnabzug_vorgeschlagen`,
 *  `fuhrpark_lohnabzug_zurueckgezogen` (domaine fuhrpark) ; lohn/fuhrparkAbzug.js
 *  `fuhrpark_lohnabzug_bestaetigt`, `fuhrpark_lohnabzug_abgelehnt` (domaine lohn) ;
 *  kraftstoff/repository.js `lohnabzug_vorgeschlagen`, `lohnabzug_bestaetigt`,
 *  `lohnabzug_abgelehnt`, `lohnabzug_storniert` (domaine kraftstoff). Une
 *  Richtigstellung d'une telle entrée hérite le silence (elle recopie l'action
 *  corrigée dans `details`). */
export const JOURNAL_LOHN_MUSTER = /lohnabzug/i;
export function journalLohnVerdeckt(e) {
  if (!e || typeof e !== "object") return false;
  if (s(e.domaene).toLowerCase() === "lohn") return true;
  if (JOURNAL_LOHN_MUSTER.test(s(e.aktion))) return true;
  const d = e.details && typeof e.details === "object" ? e.details : null;
  if (!d) return false;
  const vor = d.vorher && typeof d.vorher === "object" ? s(d.vorher.aktion) : "";
  return JOURNAL_LOHN_MUSTER.test(s(d.korrigierteAktion)) || JOURNAL_LOHN_MUSTER.test(vor) || s(d.vorher && d.vorher.domaene).toLowerCase() === "lohn";
}

/** Aucun montant dans l'Akte (le masque des montants n'y est pas branché) :
 *  un « 1.234,50 € » devient « ••• ». */
export function ohneBetrag(text) {
  return s(text).replace(/-?\d[\d.\s]*(?:,\d{1,2})?\s?€|€\s?-?\d[\d.,]*/g, "•••");
}

/** Un « vorher » / « nachher » lisible : un id de Mitarbeiter devient son nom
 *  quand on le connaît ; un objet, son nom ; jamais un montant. */
export function journalWert(v, maName = () => null) {
  if (v == null || v === "") return "";
  if (typeof v === "object") return ohneBetrag(s(v.name || v.kennzeichen || v.id || ""));
  const t = s(v);
  let n;
  try { n = maName(t); } catch { n = null; }
  return ohneBetrag(n && n !== t ? n : t);
}

// ------------------------------------------------------------
//  ② L'UNTERKUNFT DU DÉTENTEUR
// ------------------------------------------------------------
/** Le détenteur du véhicule : celui du dernier protocole s'il en existe un
 *  (après une Rückgabe : personne), sinon celui du dossier. */
export function aktuellerHalter(f, protokolle, maName = () => null) {
  if (!f) return null;
  const p = halterLautProtokoll(protokolle, f.id);
  if (p) return { maId: p.maId || null, name: p.maName || (p.maId ? maName(p.maId) : null) || null };
  if (p === null) return null;
  if (f.mitarbeiterId) return { maId: f.mitarbeiterId, name: maName(f.mitarbeiterId) || null };
  return null;
}

/** L'Unterkunft du détenteur au jour `datum` (JJJJ-MM-TT) : par l'id, sinon
 *  par le nom (comme `SchichtUnterkunftAnzeige`). Rend { haus, von, bis } —
 *  le nom de la maison et les dates du séjour, RIEN d'autre (ni loyer, ni
 *  montant) — ou null. */
export function halterUnterkunft(unterkuenfte, halter, datum) {
  if (!halter || !datum) return null;
  const uh = (halter.maId && maUnterkunftAm(unterkuenfte, halter.maId, datum)) || (halter.name && maUnterkunftAm(unterkuenfte, halter.name, datum)) || null;
  if (!uh) return null;
  return { haus: s(uh.unterkunft && uh.unterkunft.name) || "—", von: (uh.belegung && uh.belegung.von) || null, bis: (uh.belegung && uh.belegung.bis) || null };
}

// ------------------------------------------------------------
//  ③ LA CLOCHE « SORTI SANS ÜBERGABE »
// ------------------------------------------------------------
export const OHNE_UEBERGABE_PRAEFIX = "fp-ohne-uebergabe:";
export const OHNE_UEBERGABE_TYP = "fz_ohne_uebergabe";
export const OHNE_UEBERGABE_EMPFAENGER = "dispo:fuhrpark";
/** L'écart du dossier qui dit « sorti sans Übergabe » : attribué, et JAMAIS remis
 *  par protocole. (« frei_laut_protokoll », rendu au protocole mais encore
 *  attribué, n'en est pas un : décision M8 du 24.11, la cloche dit exactement
 *  « véhicule sorti sans Übergabe ».) */
export const OHNE_UEBERGABE_ARTEN = Object.freeze(["ohne_protokoll"]);

/** QUI SONNE : le Fuhrpark lui-même (`fuhrpark.write` — administrator, fuhrpark
 *  en prod). Un seul cercle d'émetteurs qui voit tout (protocoles, Zuordnungen) :
 *  pas de ping-pong entre profils qui calculeraient un autre `soll` (leçon
 *  fz_bedarf, planBedarf.js). `darf` = `hatRecht`, injecté. */
export function ohneUebergabeSender(darf) {
  try { return typeof darf === "function" && darf("fuhrpark.write") === true; } catch { return false; }
}

/** Les Einsätze « mit Auto » du Wochenplan, datés (même forme que l'Akte). */
export function planEinsaetze(data) {
  if (!data || !data.weeks || !data.weeks.length) return [];
  return allEinsaetze(data).filter((e) => e.auto).map((e) => {
    const d = dayDate(e.monday, e.tag);
    return { id: e.id, name: e.name, auto: true, baustelle: e.baustelle, uhrzeit: e.uhrzeit, datumIso: d ? isoDay(d) : null };
  }).filter((e) => e.datumIso);
}

/** Les cloches qu'émettrait la règle AUJOURD'HUI (`tag`, jour de Berlin) :
 *  une par véhicule (non stillgelegt) qui, ce jour-là,
 *   · est attribué au dossier sans détenteur au protocole (`halterAbweichung`
 *     « ohne_protokoll » : attribué, jamais remis par protocole), ou
 *   · roule d'après le Wochenplan sans détenteur au protocole (`planGegenIst`
 *     « ohne_uebergabe » sur ce jour).
 *  Un seul destinataire, `dispo:fuhrpark`. Le texte ne dépend que du véhicule
 *  et du jour : réémis dans la journée, il est identique.
 *  @returns { lot, soll } — soll = les ids à garder. */
export function ohneUebergabeGlocken({ fahrzeuge = [], protokolle = [], zuordnungen = [], einsaetze = [], mitarbeiter = [], tag, jetzt = Date.now() } = {}) {
  const lot = [], soll = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s(tag))) return { lot, soll };
  const fzListe = (fahrzeuge || []).filter((f) => f && f.id && f.status !== "stillgelegt");
  const heute = (einsaetze || []).filter((e) => e && e.datumIso === tag);
  const zeilen = heute.length ? fahrtenJeFahrzeug({ fahrzeuge: fzListe, mitarbeiter, einsaetze: heute, anfragen: [], zuordnungen, periode: "woche", ankerIso: null }) : [];
  const fahrtenVon = new Map(zeilen.map((z) => [z.fahrzeug.id, z.fahrten]));
  for (const f of fzListe) {
    const abw = halterAbweichung(f, protokolle);
    const dossier = !!abw && OHNE_UEBERGABE_ARTEN.includes(abw.art);
    const plan = !dossier && planGegenIst({ fahrzeugId: f.id, fahrten: fahrtenVon.get(f.id) || [], protokolle }, jetzt)
      .some((x) => x.tag === tag && x.art === "ohne_uebergabe");
    if (!dossier && !plan) continue;
    const id = `${OHNE_UEBERGABE_PRAEFIX}${f.id}:${tag}`;
    soll.push(id);
    lot.push({ id, an: OHNE_UEBERGABE_EMPFAENGER, typ: OHNE_UEBERGABE_TYP, prioritaet: "hoch",
      titel: "Fahrzeug ohne Übergabe-Protokoll",
      text: `${s(f.kennzeichen) || "Fahrzeug"}${f.name ? " · " + s(f.name) : ""} — ausgegeben, aber ohne Übergabe-Protokoll (${berlinDatum(tag)}).`,
      ziel: { view: "fzprotokoll" } });
  }
  return { lot, soll };
}

/** UN TOUR de la sentinelle (appelé par le hook, testable seul). Rend null —
 *  sans un appel — sous AUS, pour un émetteur hors cercle, ou tant qu'une
 *  source n'est pas LUE (un soll vide sur une donnée absente retirerait des
 *  cloches qui, réémises à l'identique, ne reviendraient plus). */
export function ohneUebergabePlan({ fp, data, tag, darf, jetzt = Date.now() } = {}) {
  if (!ohneUebergabeAn() || !ohneUebergabeSender(darf)) return null;
  if (!fp || !fp.geladen || fp.lesefehler || !Array.isArray(fp.fahrzeuge) || !Array.isArray(fp.protokolle)) return null;   // audit C2 (30.11) : lecture tombée (`sGet` sert le repli comme un succès) → rien, ni envoi ni retrait
  if (!data || !Array.isArray(data.weeks) || !data.weeks.length) return null;
  const mitarbeiter = (data.stammdaten && data.stammdaten.mitarbeiter) || [];
  return ohneUebergabeGlocken({ fahrzeuge: fp.fahrzeuge, protokolle: fp.protokolle, zuordnungen: fp.zuordnungen || [],
    einsaetze: planEinsaetze(data), mitarbeiter, tag, jetzt });
}
