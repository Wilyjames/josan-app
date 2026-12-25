// ============================================================
//  DOKUMENTATION — la porte : elle LIT les magasins, elle ÉCRIT la trace,
//  elle fait partir la cloche. Tout ce qui pense vit dans `logic.js`.
//
//  ORDRE DE PROPRIETAIRE (11.09.2026) — Wortlaut n°189 ; voir l'en-tête de
//  `logic.js` pour le texte complet.
//
//  TROIS RÈGLES DE CE FICHIER :
//
//  ① LES IMPORTS SONT DYNAMIQUES. Ce module lit QUATORZE domaines ; une arête
//     statique vers chacun ferait entrer tout le dépôt dans le bundle de
//     départ, et poserait autant d'occasions de cycle (material →
//     notifications → … ). Même recette que `notifications/repository.js`
//     pour `lib/verlauf.js`, et que `lib/export/pdf.js` pour jsPDF.
//
//  ② AUCUNE CLÉ DE MAGASIN N'EST RECOPIÉE ICI. Chaque constante vient du
//     module qui la possède (`MATERIAL_KEY`, `FUELREQ_KEY`, …). Deux vérités
//     sur le même magasin, c'est une de trop — la leçon du §14.2.
//
//  ③ CE MODULE NE MODIFIE RIEN DU MÉTIER. Il lit, il assemble, il dépose un
//     fichier et il journalise. Un document ne change jamais ce qu'il décrit.
// ============================================================
import { sGet, sSet, sSeriell, KOLLISION_MELDUNG } from "../../lib/storage.js"; import { leseFehlerFuer, leseFehlerListe } from "../../lib/leseFehler.js"; import { a22LesenAn } from "../../lib/wochenEintrag.js";   // HF 19.11 (homonym-lesen)
import { torWache, mitWache } from "../../lib/torwache.js";
import { clean, uid } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";   // K4-NOTATION-BAU (ROT 6531963988 B1) : state:notation wird IMMER gelesen — lohn liest ganz (Lesezeile), die anderen die Projektion
import { DROLE_LABEL } from "../../lib/roles.js";
import {
  abteilungVon, dokuFehler, periodeSpanne, dokuDateiname,
  imZeitraum, datumVon, einsatzZeilen, empfaengerVon, archivName, postfachVerzeichnis,
  tagVon,
} from "./logic.js";
// 12.09.2026 — LE LIVRE DE BORD (Wortlaut 195, décisions 197 ① à ⑮).
import { buchZuDokument, neuesBuch, objekt, tabelle as buchTabelle } from "./buch.js";
import { bilderBlock } from "../../lib/export/dokument.js";
import { schwellen, schwellenFehler, SCHWELLEN } from "./regeln.js";
import { bautagebuch, EL_DOMAENEN } from "./buecher/einsatzleitung.js";
import { tankbuch, KS_DOMAENEN } from "./buecher/kraftstoff.js";
import { bestandsbuch, MAT_DOMAENEN } from "./buecher/material.js";
import { fahrzeugakte, FP_DOMAENEN } from "./buecher/fuhrpark.js";
// Phase B (12.09.2026) : les dix autres livres — Lohn, Verwaltung, LN, Unterkunft, Fahrgemeinschaft, Statistik, Projekte, Koordination
// (Bestätigung et Durchführung sont des vues de l'Einsatzleitung, décision ①).
import { lohnbuch, LOHN_DOMAENEN } from "./buecher/lohn.js";
import { personalbuch, VW_DOMAENEN } from "./buecher/verwaltung.js";
import { lnbuch, LN_DOMAENEN } from "./buecher/ln.js";
import { belegungsbuch, UK_DOMAENEN } from "./buecher/unterkunft.js";
import { fahrtenbuch, FG_DOMAENEN } from "./buecher/fahrgemeinschaft.js";
import { wirtschaftsbuch, ST_DOMAENEN } from "./buecher/statistik.js";
import { qualitaetsbuch, QS_DOMAENEN } from "./buecher/qualitaet.js";
import { projektbuch, PJ_DOMAENEN } from "./buecher/projekte.js";
import { fuehrungsbuch, KO_DOMAENEN } from "./buecher/koordination.js";
import { allEinsaetze } from "../../lib/woche.js"; import { mitNamenAusStamm } from "../../lib/namenAusPlan1225.js";
import { normSd } from "../../lib/lohn.js";
import { buildGeld, normFin } from "../../lib/geld.js";
// Phase C (12.09.2026) : l'archive des pièces (⑮), l'Unternehmensbuch (⑫), « Mein Buch » (⑬).
import { DOKUMENTATIONEN_KEY, normArchiv, archivEintragBauen, archivEintragEinfuegen, mitNummer, archivFuer, archivSchluessel } from "./archiv.js"; import { archivBasisMitServer } from "./archivNummer.js";
import { unternehmensbuch } from "./buecher/unternehmen.js";
import { mitarbeiterChronik, CHRONIK_REIHENFOLGE } from "./buecher/mitarbeiter.js";
import { ABTEILUNGEN } from "./logic.js";
import { montagVonWeekTag } from "../../lib/dates.js";
import { DROLE_LABEL as ROLLEN_LABEL, LOHN_JE_PERSON, siehtLohnJePerson } from "../../lib/roles.js"; import { hatRecht } from "../../lib/rechte.js"; import { dokuGeldSperre } from "../../lib/geldSicht.js";
import { liestGesundheit } from "../verwaltung/medizinSicht.js";   // EXT-15

export const DOKU_DOMAENE = "dokumentation";

/** Trace : un journal muet ne fait jamais échouer l'acte, mais il se plaint. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: DOKU_DOMAENE, ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[dokumentation] Verlauf", err); }
}

// ------------------------------------------------------------
//  Lecture d'un magasin par la constante de SON module (règle ②).
// ------------------------------------------------------------
const leer = (v) => (Array.isArray(v) ? v : []);

/** Aplatit les magasins imbriqués `{ "<woche>_<name>": { schichten: {…} } }`
 *  de la Bestätigung et de la Durchführung en lignes datées. */
function schichtenFlach(store, zusatz = () => ({})) {
  const out = []; const a22 = a22LesenAn();
  for (const [k, wert] of Object.entries(store || {})) {
    const schichten = (wert && wert.schichten) || {};
    const strich = String(k).lastIndexOf("_");
    const woche = strich > 0 ? String(k).slice(0, strich) : String(k);
    const name = a22 && wert && typeof wert === "object" && typeof wert.name === "string" && wert.name.trim() ? wert.name.trim() : (strich > 0 ? String(k).slice(strich + 1) : "");   // HF 19.11 (homonym-lesen) : sous A22, une clé « <tag>_<maId> » porte le nom DANS l'entrée — c'est lui que le document nomme, pas la maId. AUS : la partie nom de la clé, comme hier
    for (const [sk, e] of Object.entries(schichten)) {
      if (!e || typeof e !== "object") continue;
      out.push({ woche, mitarbeiter: name, schicht: sk, ...e, ...zusatz(e, sk, woche, name) });
    }
  }
  return out;
}

// ------------------------------------------------------------
//  LES COLLECTEURS — un par Abteilung.
//
//  Chacun rend `[{ titel, spalten, objekte, hinweis? }]`, déjà borné à la
//  période. `spalten` = [[titre allemand, champ, format?], …] ; les formats
//  connus vivent dans `logic.js` (datum, zeit, euro, zahl, jaNein, liste).
//
//  Une colonne déclarée qui reste vide sur TOUTE la liste est NOMMÉE dans le
//  document (`tabelleAus`) : c'est ce qui empêche une spécification fausse de
//  passer pour un domaine calme.
// ------------------------------------------------------------
const inZeit = (spanne) => (o) => imZeitraum(datumVon(o), spanne);

/** 16.10.2026 · BUGS-947 JOSAN-V2-F14 — UN FAIT QUI DURE N'A PAS DEUX DATES
 *  DANS LA PERIODE. Les Belegungen et les Verträge etaient retenus par
 *  `imZeitraum(von) || imZeitraum(bis)` : une occupation qui ENJAMBE toute la
 *  periode (commencee avant, finie apres — ou pas finie du tout, le cas
 *  ordinaire d'un homme loge depuis trois mois) n'a NI son `von` NI son `bis`
 *  dedans, et disparaissait donc du livre pendant qu'elle courait.
 *  Un intervalle recouvre la periode des lors qu'il ne se termine pas avant
 *  elle et ne commence pas apres elle. Une borne absente est OUVERTE : pas de
 *  `bis` = encore en cours, pas de `von` = debut inconnu — on ne tire pas
 *  d'une date manquante la conclusion que le fait n'existait pas. */
const ueberlappt = (spanne) => (o) => {
  const v = tagVon(o && o.von);
  const b = tagVon(o && o.bis);
  if (!v && !b) return false;            // aucune date : rien a situer
  if (v && v > spanne.bis) return false; // commence apres la periode
  if (b && b < spanne.von) return false; // finit avant la periode
  return true;
};

const SAMMLER = {
  // ----- Einsatzleitung : les Schichten, « abgerechnet als » SEULEMENT -----
  async einsatzleitung(spanne) {
    // PR-verw-l-02 / S-INDEX-09 (11.11.2026) : plus une lecture par semaine de tout l'index, en série.
    const { weekEinsaetze } = await import("../../lib/woche.js");
    const weeks = await wochenLesen(spanne);   // seules les semaines qui recouvrent la période, d'un coup (plus bas)
    const alle = [];
    for (const week of weeks) {
      // Une semaine illisible n'arrête pas le document : elle manque, et le
      // journal du domaine, lui, reste complet (wochenLesen ne rend que les
      // semaines lues).
      if (!week) continue;
      for (const e of weekEinsaetze(week)) {
        const d = dayDate(week.monday, e.tag);
        const datum = d ? isoDay(d) : "";
        if (!imZeitraum(datum, spanne)) continue;
        alle.push({ ...e, datum, woche: week.tag });
      }
    }
    alle.sort((a, b) => String(a.datum).localeCompare(String(b.datum))
      || String(a.baustelle).localeCompare(String(b.baustelle)));
    const gefiltert = einsatzZeilen(alle);
    // 12.09.2026 : la pièce ne dit pas d'où vient le nom (ordre de Proprietaire).
    const hinweis = `Schichten im Zeitraum: ${gefiltert.gesamt}, alle aufgeführt.`;
    return [{
      titel: "Schichten je Tag",
      hinweis,
      // 11.09.2026, REPRISE — la règle suit la matière jusque dans le JOURNAL.
      // Le tableau ci-dessous écartait déjà les Schichten sans « abgerechnet
      // als » ; le Verlauf de la même page, lui, citait encore le remplacé
      // (`schicht_zugewiesen` porte `vorher: gemeldet`). `maskieren` voyage
      // avec la section et `zusammenstellen` le remet à `dokumentBauen`.
      maskieren: gefiltert.nurGemeldet,
      spalten: [["Datum", "datum", "datum"], ["KW", "woche"], ["Baustelle", "baustelle"],
        ["Kunde", "kunde"], ["ANR", "anr"], ["Uhrzeit", "uhrzeit"],
        ["Mitarbeiter", "name"], ["Funktion", "funktion"],
        ["Status", "status"], ["LN", "ln", "jaNein"], ["RE", "re", "jaNein"]],
      objekte: gefiltert.zeilen,
    }];
  },

  // ----- Bestätigungen -----
  async bestaetigung(spanne) {
    const m = await import("../bestaetigung/repository.js");
    const conf2 = await sGet(m.CONF2_KEY, {});
    const zeilen = schichtenFlach(conf2).filter(inZeit(spanne))
      .sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
    return [{
      titel: "Bestätigungen je Schicht",
      spalten: [["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["KW", "woche"],
        ["Mitarbeiter", "mitarbeiter"], ["Schicht", "schicht"], ["Status", "st"],
        ["Quelle", "quelle"], ["Stellvertretend durch", "durch"], ["Grund", "grund"]],
      objekte: zeilen,
    }];
  },

  // ----- Durchführung -----
  async durchfuehrung(spanne) {
    const m = await import("../durchfuehrung/logic.js");
    const durch = await sGet(m.DURCH_KEY, {});
    const zeilen = schichtenFlach(durch).filter(inZeit(spanne))
      .sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
    return [{
      titel: "Durchführung je Schicht",
      spalten: [["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["KW", "woche"],
        ["Mitarbeiter", "mitarbeiter"], ["Schicht", "schicht"], ["Status", "st"],
        ["Erfasst von", "akteur"], ["Ausfallgrund", "grundId"], ["Notiz", "notiz"]],
      objekte: zeilen,
    }];
  },

  // ----- Kraftstoff -----
  async kraftstoff(spanne) {
    const m = await import("../kraftstoff/repository.js");
    const S = (await sGet(m.FUELREQ_KEY, {})) || {};
    const f = inZeit(spanne);
    return [
      { titel: "Kraftstoff-Anfragen",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maName"], ["Fahrzeug", "kennzeichen"],
          ["Betrag angefragt", "betrag", "euro"], ["Freigegeben", "betragFreigegeben", "euro"],
          ["Status", "status"], ["Bearbeiter", "bearbeiter"], ["Grund", "grund"], ["Notiz", "notiz"]],
        objekte: leer(S.anfragen).filter(f) },
      { titel: "Transaktionen (ausgezahlt)",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maName"], ["Betrag", "betrag", "euro"],
          ["Beleg-Betrag", "belegBetrag", "euro"], ["Status", "status"], ["Tankstelle", "tankstelle"]],
        objekte: leer(S.transaktionen).filter(f) },
      { titel: "Tankbelege",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maName"], ["Betrag", "belegBetrag", "euro"],
          ["OCR", "ocrBetrag", "euro"], ["Geprüft", "geprueft", "jaNein"],
          ["Geprüft von", "prueferName"], ["Tankstelle", "tankstelle"], ["Datei", "dateiId"]],
        objekte: leer(S.belege).filter(f) },
      { titel: "Konto-Bewegungen",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maId"], ["Betrag", "betrag", "euro"],
          ["Grund", "grund"], ["Notiz", "notiz"]],
        objekte: leer(S.bewegungen).filter(f) },
      { titel: "Lohnabzüge",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maName"], ["Monat", "monat"],
          ["Betrag", "betrag", "euro"], ["Status", "status"], ["Bearbeiter", "bearbeiter"], ["Grund", "grund"]],
        objekte: leer(S.lohnabzuege).filter(f) },
      { titel: "Belegverluste",
        spalten: [["Datum", "ts", "datum"], ["Transaktion", "transaktionId"], ["Grund", "grund"], ["Erfasst von", "akteur"]],
        objekte: leer(S.belegverluste).filter(f) },
      { titel: "Rückzahlungen",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maName"], ["Betrag", "betrag", "euro"], ["Status", "status"]],
        objekte: leer(S.rueckzahlungen).filter(f) },
    ];
  },

  // ----- Materialwirtschaft -----
  async material(spanne) {
    const m = await import("../material/repository.js");
    const S = (await sGet(m.MATERIAL_KEY, {})) || {};
    const f = inZeit(spanne);
    const nachId = new Map(leer(S.inventar).map((a) => [a.id, a]));
    const mitName = (b) => ({ ...b, artikelName: (nachId.get(b.artikelId) || {}).name || b.artikelId });
    return [
      { titel: "Materialbewegungen",
        spalten: [["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["Art", "typ"],
          ["Artikel", "artikelName"], ["Menge", "menge", "zahl"], ["Baustelle", "baustelle"],
          ["Gebucht von", "wer"], ["Empfänger", "empfaenger"], ["Zustand", "zustand"],
          ["Annahme", "annahme"], ["Notiz", "notiz"]],
        objekte: leer(S.bewegungen).filter(f).map(mitName) },
      { titel: "Rückgaben",
        spalten: [["Datum", "ts", "datum"], ["Artikel", "artikelName"], ["Menge", "menge", "zahl"],
          ["Baustelle", "baustelle"], ["Mitarbeiter", "maName"], ["Status", "status"],
          ["Zustand", "zustand"], ["Entschieden von", "wer"], ["Notiz", "notiz"]],
        objekte: leer(S.rueckgaben).filter(f).map(mitName) },
      { titel: "Administrative Vorgänge (Audit des Moduls)",
        spalten: [["Datum", "ts", "datum"], ["Aktion", "aktion"], ["Artikel", "artikelName"],
          ["Menge", "menge", "zahl"], ["Baustelle", "baustelle"], ["Wer", "wer"], ["Grund", "grund"]],
        objekte: leer(S.audit).filter(f).map(mitName) },
    ];
  },

  // ----- Fuhrpark -----
  async fuhrpark(spanne) {
    const m = await import("../fuhrpark/repository.js");
    const S = (await sGet(m.FUHRPARK_KEY, {})) || {};
    const f = inZeit(spanne);
    const nachId = new Map(leer(S.fahrzeuge).map((x) => [x.id, x]));
    const kfz = (o) => ({ ...o, kennzeichen: o.kennzeichen || (nachId.get(o.fahrzeugId) || {}).kennzeichen || o.fahrzeugId });
    return [
      { titel: "Fahrzeug-Ereignisse (Panne · Unfall · Wartung)",
        spalten: [["Datum", "datum", "datum"], ["Fahrzeug", "kennzeichen"], ["Art", "art"],
          ["Beschreibung", "text"], ["Kosten", "kosten", "euro"], ["Erfasst von", "wer"]],
        objekte: leer(S.ereignisse).filter(f).map(kfz) },
      { titel: "Kfz-Kosten",
        spalten: [["Datum", "datum", "datum"], ["Fahrzeug", "kennzeichen"], ["Art", "art"],
          ["Betrag", "betrag", "euro"], ["Bemerkung", "notiz"], ["Erfasst von", "wer"]],
        objekte: leer(S.kfzKosten).filter(f).map(kfz) },
      { titel: "Übergabe-Protokolle",
        spalten: [["Datum", "ts", "datum"], ["Fahrzeug", "kennzeichen"], ["Art", "art"],
          ["Mitarbeiter", "maName"], ["km-Stand", "km", "zahl"], ["Widerrufen", "widerrufen", "jaNein"], ["Grund", "widerrufGrund"]],
        objekte: leer(S.protokolle).filter(f).map(kfz) },
      { titel: "Dokumente im Fahrzeugpostfach",
        spalten: [["Datum", "ts", "datum"], ["Fahrzeug", "kennzeichen"], ["Art", "art"],
          ["Titel", "titel"], ["Hinterlegt von", "wer"]],
        objekte: leer(S.dokumente).filter(f).map(kfz) },
      { titel: "Zuordnungen Fahrzeug ↔ Mitarbeiter",
        spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Fahrzeug", "kennzeichen"],
          ["Mitarbeiter", "mitarbeiterName"], ["Erfasst von", "akteur"], ["Grund", "grund"]],
        objekte: leer(S.zuordnungen).filter(f).map(kfz) },
      { titel: "Fahrzeug-Anfragen",
        spalten: [["Datum", "ts", "datum"], ["Mitarbeiter", "maName"], ["Fahrzeug", "kennzeichen"],
          ["Grund", "grund"], ["Status", "status"], ["Antwort", "antwort"]],
        objekte: leer(S.fahrzeugAnfragen).filter(f).map(kfz) },
    ];
  },

  // ----- Unterkunft -----
  async unterkunft(spanne) {
    const m = await import("../unterkunft/repository.js");
    const S = (await sGet(m.UNTERKUNFT_KEY, {})) || {};
    const haeuser = leer(S.unterkuenfte);
    const f = inZeit(spanne);
    const belegungen = [];
    const zahlungen = [];
    for (const h of haeuser) {
      for (const b of leer(h.belegungen)) belegungen.push({ ...b, haus: h.name || h.id, adresse: h.adresse });
      for (const z of leer(h.zahlungen)) zahlungen.push({ ...z, haus: h.name || h.id });
    }
    const vertraege = leer(((await sGet(m.UNTERKUNFT_VERTRAG_KEY, {})) || {}).vertraege);
    const geplant = leer(((await sGet(m.UNTERKUNFT_ZAHLUNG_KEY, {})) || {}).zahlungen);
    return [
      { titel: "Belegungen",
        spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Haus", "haus"],
          ["Bett", "bett"], ["Mitarbeiter", "name"], ["Erfasst von", "akteur"], ["Grund", "grund"]],
        objekte: belegungen.filter(ueberlappt(spanne)) },
      { titel: "Zahlungen je Haus",
        spalten: [["Datum", "bezahltAm", "datum"], ["Haus", "haus"], ["Monat", "monat"],
          ["Betrag", "betrag", "euro"], ["Notiz", "notiz"]],
        objekte: zahlungen.filter(f) },
      { titel: "Geplante / erfasste Zahlungen",
        spalten: [["Datum", "datum", "datum"], ["Unterkunft", "unterkunftId"], ["Monat", "monat"],
          ["Betrag", "betrag", "euro"], ["Status", "status"], ["Notiz", "notiz"]],
        objekte: geplant.filter(f) },
      { titel: "Verträge",
        spalten: [["Von", "von", "datum"], ["Bis", "bis", "datum"], ["Unterkunft", "unterkunftId"],
          ["Vermieter", "vermieter"], ["Miete", "miete", "euro"], ["Status", "status"]],
        objekte: vertraege.filter(ueberlappt(spanne)) },
    ];
  },

  // ----- Fahrgemeinschaft -----
  async fahrgemeinschaft(spanne) {
    const m = await import("../fahrgemeinschaft/repository.js");
    const fahrten = leer(((await sGet(m.FAHRG_KEY, {})) || {}).fahrten);
    const gemeinschaften = leer(((await sGet(m.FAHRGN_KEY, {})) || {}).fahrgemeinschaften);
    const probleme = leer(((await sGet(m.FAHRG_PROBLEM_KEY, {})) || {}).probleme);
    const f = inZeit(spanne);
    return [
      { titel: "Fahrten",
        spalten: [["Datum", "datum", "datum"], ["Baustelle", "baustelle"], ["Fahrer", "fahrerName"],
          ["Fahrzeug", "kennzeichen"], ["Mitfahrer", "mitfahrer", "liste"], ["Status", "status"],
          ["Treffpunkt", "treffpunkt"], ["Uhrzeit", "uhrzeit"]],
        objekte: fahrten.filter(f) },
      { titel: "Fahrgemeinschaften (bestätigt / abgelehnt)",
        spalten: [["Datum", "datum", "datum"], ["Baustelle", "baustelle"], ["Fahrer", "fahrerName"],
          ["Mitfahrer", "mitfahrer", "liste"], ["Status", "status"],
          ["Entschieden von", "akteur"], ["Grund", "grund"]],
        objekte: gemeinschaften.filter(f) },
      { titel: "Gemeldete Probleme",
        spalten: [["Datum", "ts", "datum"], ["Baustelle", "baustelle"], ["Gemeldet von", "von"],
          ["Beschreibung", "text"], ["Status", "status"], ["Geklärt von", "geklaertVon"]],
        objekte: probleme.filter(f) },
    ];
  },

  // ----- Lohnbuchhaltung -----
  async lohn(spanne) {
    const m = await import("../lohn/repository.js");
    const k = await import("../lohn/klaerung.js");
    const a = await import("../abschluss/repository.js");
    const freigaben = await sGet(m.LOHN_FREIGABE_KEY, {});
    const faelle = leer(await sGet(k.LOHN_KLAERUNG_KEY, []));
    const monate = await sGet(a.ABSCHLUSS_KEY, {});
    const f = inZeit(spanne);
    const frei = Object.entries(freigaben || {}).map(([schluessel, r]) =>
      ({ schluessel, ...(r && typeof r === "object" ? r : {}) })).filter(f);
    const abschluesse = Object.entries(monate || {}).map(([monat, r]) =>
      ({ monat, ...(r && typeof r === "object" ? r : {}) })).filter(f);
    return [
      { titel: "Lohn-Freigaben",
        spalten: [["Datum", "ts", "datum"], ["Monat", "monat"], ["Mitarbeiter", "name"],
          ["Status", "status"], ["Freigegeben von", "akteur"], ["Grund", "freigabeZurueckGrund"]],
        objekte: frei },
      { titel: "Klärungsfälle",
        spalten: [["Datum", "ts", "datum"], ["Monat", "monat"], ["Mitarbeiter", "name"],
          ["Status", "status"], ["Frage", "frage"], ["Antwort", "antwort"], ["Entschieden von", "akteur"]],
        objekte: faelle.filter(f) },
      { titel: "Monatsabschlüsse",
        spalten: [["Datum", "ts", "datum"], ["Monat", "monat"], ["Status", "status"],
          ["Durch", "akteur"], ["Grund", "grund"]],
        objekte: abschluesse },
    ];
  },

  // ----- Verwaltung -----
  async verwaltung(spanne) {
    const m = await import("../verwaltung/repository.js");
    const S = (await sGet(m.VERWALTUNG_KEY, {})) || {};
    const f = inZeit(spanne);
    return [
      { titel: "Dokumente & Scheine",
        spalten: [["Erfasst am", "ts", "datum"], ["Mitarbeiter", "maName"], ["Art", "typ"],
          ["Gültig bis", "ablauf", "datum"], ["Status", "status"], ["Geprüft von", "prueferName"], ["Notiz", "notiz"]],
        objekte: leer(S.maDokumente).filter(f) },
      { titel: "Schulungen",
        spalten: [["Datum", "datum", "datum"], ["Thema", "thema"], ["Mitarbeiter", "maName"],
          ["Ort", "ort"], ["Kosten", "kosten", "euro"], ["Bezahlt", "bezahlt", "jaNein"], ["Gültig bis", "gueltigBis", "datum"]],   // audit2 restes R4 : le magasin n'a pas d'« anbieter » (colonne toujours vide) — il a `ort` ; `bezahlt` y est « offen » / « bezahlt » (« offen » se lisait « ja »), l'échéance `ablaufAm`
        objekte: leer(S.schulungen).filter(f).map((s) => ({ ...s, bezahlt: s.bezahlt === true || s.bezahlt === "bezahlt", gueltigBis: s.gueltigBis || s.ablaufAm || "" })) },
      { titel: "Kostenpositionen",
        spalten: [["Datum", "datum", "datum"], ["Bezeichnung", "titel"], ["Kategorie", "kategorie"],
          ["Betrag", "betrag", "euro"], ["Baustelle", "baustelle"], ["Erfasst von", "wer"]],
        objekte: leer(S.kostenPositionen).filter(f) },
      { titel: "PSA-Bestellungen",
        spalten: [["Datum", "datum", "datum"], ["Artikel", "artikel"], ["Menge", "menge", "zahl"],
          ["Mitarbeiter", "maName"], ["Lieferant", "lieferant"], ["Betrag", "betrag", "euro"], ["Status", "status"]],
        objekte: leer(S.psaBestellungen).filter(f) },
      { titel: "Zugriffe auf medizinische Unterlagen (DSGVO)",
        spalten: [["Datum", "ts", "datum"], ["Zeit", "ts", "zeit"], ["Dokument", "dokumentId"], ["Wer", "akteur"]],
        objekte: leer(S.medizinischZugriffe).filter(f) },
    ];
  },

  // ----- LN-Management -----
  async ln(spanne) {
    const m = await import("../ln/repository.js");
    const a = await import("../ln/anfrageRepository.js");
    const store = (await sGet(m.LN_KEY, {})) || {};
    const f = inZeit(spanne);
    const nachweise = Object.entries(store).map(([schluessel, r]) =>
      ({ schluessel, ...(r && typeof r === "object" ? r : {}) })).filter(f);
    return [
      { titel: "Leistungsnachweise",
        spalten: [["Datum", "ts", "datum"], ["Schlüssel", "schluessel"], ["Status", "st"],
          ["Hochgeladen von", "wer"], ["Quelle", "quelle"], ["Von", "von", "datum"], ["Bis", "bis", "datum"],
          ["Dateien", "dateien", "liste"], ["Grund", "grund"]],
        objekte: nachweise },
      { titel: "Angeforderte Leistungsnachweise",
        spalten: [["Datum", "createdAt", "datum"], ["Baustelle", "titel"], ["ANR", "anr"],
          ["Status", "status"], ["Mahnungen", "mahnungen", "zahl"],
          ["Empfänger", "empfaenger", "liste"], ["Angefordert von", "wer"], ["Erledigt am", "erledigtAm", "datum"]],
        objekte: leer(await sGet(a.LNANFRAGE_KEY, [])).filter(f) },
    ];
  },

  // ----- Statistik -----
  //  `zuordnungen` est un OBJET (kostenId → décision), pas une liste : on le
  //  déplie en lignes, la clef devenant la colonne « Kostenposition ».
  // 01.10.2026 · LE QUALITÄTSMANAGEMENT — sa chronique brute. Deux matières,
  // celles du concept : les libérations de modèles (Aufgabe 1) et les
  // non-conformités avec leurs six étapes (Aufgaben 4 à 7). Le magasin des
  // libérations est une CARTE « modèle → libération » et non une liste :
  // l'absence d'entrée veut dire « pas libéré », jamais « libéré hier ».
  async qualitaet(spanne) {
    const [{ QM_FREIGABEN_KEY }, { NK_KEY, nkStatus }] = await Promise.all([
      import("../projekte/qmFreigabe.js"), import("../../lib/audit/nichtkonformitaeten.js")]);
    const [roh, nks] = await Promise.all([sGet(QM_FREIGABEN_KEY, {}), sGet(NK_KEY, [])]);
    const karte = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
    const f = inZeit(spanne);
    return [
      { titel: "QM-Freigaben der Vorlagen",
        spalten: [["Datum", "am", "datum"], ["Vorlage", "vorlage"], ["Version", "version"],
          ["Erteilt von", "von"]],
        objekte: Object.keys(karte)
          .map((id) => ({ vorlage: id, ...(karte[id] || {}) }))
          .filter((x) => f({ ...x, datum: x.am })) },
      { titel: "Nichtkonformitäten",
        spalten: [["Datum", "erfasstAm", "datum"], ["Titel", "titel"],
          ["Herkunft", "herkunftArt"], ["Stand", "stand"], ["Erfasst von", "erfasstVon"]],
        objekte: leer(nks)
          .map((n) => ({ ...n, herkunftArt: (n && n.herkunft && n.herkunft.art) || "",
            stand: nkStatus(n) || "" }))
          .filter((x) => f({ ...x, datum: x.erfasstAm })) },
    ];
  },
  async statistik(spanne) {
    const m = await import("../statistik/repository.js");
    const S = (await sGet(m.STATISTIK_KEY, {})) || {};
    const f = inZeit(spanne);
    const zuord = Object.entries((S.zuordnungen && typeof S.zuordnungen === "object") ? S.zuordnungen : {})
      .map(([kostenId, z]) => ({ kostenId, ...(z && typeof z === "object" ? z : {}) }));
    return [
      { titel: "Eigene Kosten",
        spalten: [["Datum", "datum", "datum"], ["Bezeichnung", "titel"], ["Kategorie", "kategorie"],
          ["Betrag", "betrag", "euro"], ["Baustelle", "baustelle"], ["Erfasst von", "wer"]],
        objekte: leer(S.eigeneKosten).filter(f) },
      { titel: "Kosten-Zuordnungen",
        spalten: [["Datum", "ts", "datum"], ["Kostenposition", "kostenId"], ["Baustelle", "baustelle"],
          ["Status", "status"], ["Entschieden von", "wer"], ["Notiz", "notiz"]],
        objekte: zuord.filter(f) },
    ];
  },

  // ----- Projektmanagement -----
  async projekte(spanne) {
    const m = await import("../projekte/repository.js");
    const liste = leer(await m.projekteRepository.liste());
    const nachtraege = leer(await m.projekteRepository.nachtraege());
    const f = inZeit(spanne);
    const nachName = new Map(liste.map((p) => [p.id, p.name || p.nummer || p.id]));
    return [
      { titel: "Projekte",
        spalten: [["Angelegt", "ts", "datum"], ["Projekt", "name"], ["Nummer", "nummer"],
          ["Kunde", "kunde"], ["Budget", "budget", "euro"], ["Status", "status"]],
        objekte: liste.filter(f) },
      { titel: "Nachträge",
        spalten: [["Datum", "ts", "datum"], ["Projekt", "projektName"], ["Betreff", "betreff"],
          ["Typ", "typ"], ["Menge", "menge", "zahl"], ["Betrag", "betrag", "euro"],
          ["Status", "status"], ["Entschieden von", "akteur"], ["Grund", "grund"]],
        objekte: nachtraege.filter(f)
          .map((n) => ({ ...n, projektName: nachName.get(n.projektId) || n.projektId })) },
    ];
  },

  // ----- Koordination (Teamleiter) -----
  async koordination(spanne) {
    const m = await import("../koordination/repository.js");
    const an = await import("../anschlaege/repository.js");
    const S = (await sGet(m.KOORD_KEY, {})) || {};
    const brett = (await sGet(an.ANSCHLAEGE_KEY, { items: [] })) || {};
    const f = inZeit(spanne);
    return [
      { titel: "Aufgaben",
        spalten: [["Datum", "ts", "datum"], ["Titel", "titel"], ["Zugewiesen an", "anName"],
          ["Von", "vonName"], ["Fällig", "faellig", "datum"], ["Status", "status"], ["Notiz", "notiz"]],
        objekte: leer(S.todos).filter(f) },
      { titel: "Ziele",
        spalten: [["Datum", "ts", "datum"], ["Titel", "titel"], ["Für", "anName"],
          ["Zeitraum", "zeitraum"], ["Status", "status"], ["Rückmeldung", "rueckmeldung"]],
        objekte: leer(S.ziele).filter(f) },
      { titel: "Berichte der Abteilungen",
        spalten: [["Datum", "ts", "datum"], ["Abteilung", "abteilung"], ["Titel", "titel"],
          ["Von", "vonName"], ["Status", "status"], ["Anhang", "dateiName"]],
        objekte: leer(S.berichte).filter(f) },
      { titel: "Aushänge am Schwarzen Brett",
        spalten: [["Datum", "ts", "datum"], ["Titel", "titel"], ["Von", "vonName"],
          ["Gültig bis", "bis", "datum"], ["Pflichtlektüre", "pflicht", "jaNein"], ["Anhang", "dateiName"]],
        objekte: leer(brett.items).filter(f) },
    ];
  },
};

/** Les faits d'une Abteilung sur la période — [] si le domaine n'a pas de
 *  collecteur (son document est alors celui du journal, et il le dit). */
export async function faktenFuer(abteilungId, spanne) {
  const s = SAMMLER[abteilungId];
  if (!s) return [];
  try { return (await s(spanne)) || []; }
  catch (e) {
    console.warn("[dokumentation] Sammler", abteilungId, e);
    return [{ titel: "Fachdaten nicht lesbar",
      hinweis: "Die Fachdaten dieser Abteilung konnten für diesen Zeitraum nicht gelesen werden. "
        + "Der Verlauf unten ist vollständig.",
      spalten: [["Meldung", "text"]], objekte: [{ text: clean(e && e.message) }] }];
  }
}

// ------------------------------------------------------------
//  LE JOURNAL DE L'ABTEILUNG — fenêtre vive ET archives.
//
//  Le journal vif ne garde que 500 entrées ; une documentation ANNUELLE les
//  aurait perdues sans un mot. Les deux sources sont donc lues, fusionnées et
//  dédoublonnées par id — et le nombre d'entrées venues des archives est
//  rendu à l'appelant, pour que le document puisse le dire.
// ------------------------------------------------------------
export async function verlaufFuer(domaenen, spanne) {
  const { verlaufListe, verlaufArchiv } = await import("../../lib/verlauf.js");
  const wunsch = new Set(leer(domaenen));
  const [vive, archiv] = await Promise.all([verlaufListe(null, spanne), verlaufArchiv(null, spanne)]);   // OPT-01 : la spanne BORNE la lecture (verlauf.js#spanneWeit)
  const gesehen = new Set();
  const out = [];
  let ausArchiv = 0;
  for (const [quelle, liste] of [["vive", vive], ["archiv", archiv]]) {
    for (const e of leer(liste)) {
      if (!e || !wunsch.has(e.domaene)) continue;
      if (!imZeitraum(e.ts, spanne)) continue;
      const id = e.id || `${e.ts}|${e.aktion}|${e.akteur}`;
      if (gesehen.has(id)) continue;
      gesehen.add(id);
      if (quelle === "archiv") ausArchiv += 1;
      out.push(e);
    }
  }
  return { eintraege: out, ausArchiv };
}

/** Les noms des pièces jointes citées par le journal — « fichiers joints
 *  nommés » : un identifiant `file-1757…` n'est pas un nom. */
async function dateiNamenFuer(eintraege) {
  const ids = new Set();
  for (const e of leer(eintraege)) for (const d of leer(e && e.dateien)) if (d) ids.add(String(d));
  if (!ids.size) return {};
  const { dateiNamen, getFile } = await import("../../lib/files.js");
  // W2 P08 (26.10.2026) : plus une lecture par pièce l'une après l'autre, mais des lectures groupées
  // (`dateiNamen`, lib/files.js) — même verdict : une pièce introuvable garde son identifiant.
  try { return await dateiNamen([...ids], getFile); }   // `getFile` : la lecture pièce par pièce, en repli
  catch { return {}; /* on ne l'invente pas */ }
  // (le serveur ne sait pas encore rendre un nom sans ses octets : voir files.js)
  // (même ligne de lecture qu'avant pour le relevé LAUF 4 : getFile, ici l.584)
}

// ============================================================
//  LA PORTE
// ============================================================
// ============================================================
//  12.09.2026 — LES LECTEURS DES LIVRES (I/O). Chacun lit, pour son livre, ce
//  que les magasins des modules rangent — par la constante du module qui les
//  possède (règle ②), sans en recopier une seule. Le constructeur pur
//  (`buecher/<abteilung>.js`) reçoit ce `welt` et rend le livre.
// ============================================================
export const DOKU_REGELN_KEY = "state:dokumentation_regeln";

/** Les semaines du plan dont le lundi tombe dans [von − rueckstandTage − 7, bis] ; `spanne` null = toutes. */
async function wochenLesen(spanne, { rueckstandTage = 0 } = {}) {
  const { planungRepository, wochenLesen: wochenGruppe } = await import("../../data/repositories/planung.js");
  const tags = leer(await planungRepository.listWeeks());
  const von = spanne ? new Date(spanne.von + "T00:00:00") : null; if (von) von.setDate(von.getDate() - rueckstandTage - 7);
  const untere = von ? isoDay(von) : "";
  const weeks = [];
  const gewaehlt = tags.filter((tag) => {
    if (!spanne) return true;
    const montag = montagVonWeekTag(tag);
    const m = montag ? isoDay(new Date(montag)) : "";
    return !(m && (m < untere || m > spanne.bis));
  });
  // PR-verw-l-02 / S-INDEX-09 (11.11.2026) : par lots de 60, une lecture groupée par lot (planung.js#wochenLesen), plus une semaine après l'autre ;
  // sans porte groupée, les semaines en parallèle. Une semaine illisible rend null et manque ici, comme avant ; un lot entier tombé manque de même.
  const gruppe = typeof wochenGruppe === "function" ? wochenGruppe : (ts) => Promise.all(ts.map((t) => planungRepository.readWeek(t, { basis: false }).catch(() => null)));
  const merk = wochenMerkAktiv(); if (merk) { await wochenMerkFuellen(merk, gewaehlt, gruppe); for (const t of gewaehlt) { const w = merk.get(t); if (w) weeks.push(w); } } else for (let i = 0; i < gewaehlt.length; i += 60) for (const w of await gruppe(gewaehlt.slice(i, i + 60), { basis: false }).catch(() => [])) if (w) weeks.push(w);   // S-CHANTIER pd-08 (b) : dans un livre composé, chaque semaine se lit UNE fois (fin de fichier)
  return weeks;
}

/** Les chats des Schichten de ces semaines, EN NOMBRES seulement (décision ②) :
 *  { konvId → { anzahl, angepinnt } }. Jamais un texte de message. */
async function chatsZaehlen(weeks) {
  const { schichtKonvId } = await import("../chat/logic.js");
  const { CHAT_KONV_KEY } = await import("../chat/repository.js");
  const index = new Set(leer(await sGet("state:chatindex", [])));
  const out = {}; const ids = [];
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks)) continue;
    for (let bi = 0; bi < w.blocks.length; bi++) {
      for (let d = 0; d < 7; d++) {
        const id = schichtKonvId(w.tag, bi, d);
        if (index.size && !index.has(id)) continue;
        ids.push(id);
      }
    }
  }
  // S-INDEX-10 (11.11.2026) : les fils collectés, puis lus d'un coup (sGetViele), plus un fil après l'autre.
  const { sGetViele } = await import("../../lib/storage.js"); let alle;
  try { alle = await sGetViele(ids.map((id) => CHAT_KONV_KEY(id)), null); } catch { alle = {}; }
  for (const id of ids) { const store = alle && alle[CHAT_KONV_KEY(id)];
    const msgs = store && Array.isArray(store.messages) ? store.messages : [];
    if (msgs.length) out[id] = { anzahl: msgs.length, angepinnt: msgs.filter((m) => m && m.gepinnt).length }; }
  return out;
}

const LESER = {
  // 01.10.2026 · LE MONDE DU QUALITÄTSBUCH. Il rend les deux magasins TELS
  // QU'ILS SONT, et le livre juge : `nkStatus` et `nkFehlendeSchritte` sont
  // appelés là-bas, pas ici, pour qu'il n'existe qu'un seul jugement d'un
  // dossier. Une liste absente rend `[]` et une carte absente rend `{}` : le
  // livre dit alors que la période n'a rien vu, ce qui n'est pas la même chose
  // qu'une qualité démontrée, et il l'écrit en tête.
  async qualitaet(spanne) {
    const [{ QM_FREIGABEN_KEY }, { NK_KEY }] = await Promise.all([
      import("../projekte/qmFreigabe.js"), import("../../lib/audit/nichtkonformitaeten.js")]);
    const [freigaben, nichtkonformitaeten] = await Promise.all([
      sGet(QM_FREIGABEN_KEY, {}), sGet(NK_KEY, [])]);
    return { freigaben, nichtkonformitaeten: leer(nichtkonformitaeten), spanne };
  },
  async einsatzleitung(spanne) {
    const [{ CONF2_KEY }, { DURCH_KEY }, { LN_KEY }, { BAUSTELLENFOTOS_KEY }, { NOTATION_KEY }, { SONSTIGE_KEY },
      { MATERIAL_KEY }, { FUELREQ_KEY }, { TANKBELEG_ZUORDNUNG_KEY }, { FAHRG_KEY }] = await Promise.all([
      import("../bestaetigung/repository.js"), import("../durchfuehrung/logic.js"), import("../ln/repository.js"),
      import("../dateien/repository.js"), import("../notation/repository.js"), import("../antraege/repository.js"),
      import("../material/repository.js"), import("../kraftstoff/repository.js"), import("../ln/managementRepository.js"),
      import("../fahrgemeinschaft/repository.js")]);
    const weeks = await wochenLesen(spanne, { rueckstandTage: 120 });
    const [conf2, durch, ist, lnState, fotos, notation, sonstige, materialStore, fuelreq, tbZuordnung, fahrg] = await Promise.all([
      sGet(CONF2_KEY, {}), sGet(DURCH_KEY, {}), sGet("state:ist", {}), sGet(LN_KEY, {}), sGet(BAUSTELLENFOTOS_KEY, {}),
      sGet(NOTATION_KEY, {}), sGet(SONSTIGE_KEY, {}), sGet(MATERIAL_KEY, {}), sGet(FUELREQ_KEY, {}), sGet(TANKBELEG_ZUORDNUNG_KEY, {}),
      sGet(FAHRG_KEY, {})]);
    const grenze = new Date(spanne.von + "T00:00:00"); grenze.setDate(grenze.getDate() - 7);
    const chats = await chatsZaehlen(weeks.filter((w) => w && w.monday && isoDay(new Date(w.monday)) >= isoDay(grenze)));
    const inv = new Map(leer(materialStore && materialStore.inventar).map((a) => [a.id, a]));
    const bew = leer(materialStore && materialStore.bewegungen).map((b) => ({ ...b, artikelName: (inv.get(b.artikelId) || {}).name || b.artikelId }));
    return {
      weeks, conf2: conf2 || {}, durch: durch || {}, ist: ist || {}, lnState: lnState || {}, fotos: fotos || {},
      stellungnahmen: leer(notation && notation.stellungnahmen),
      tausch: leer(sonstige && (Array.isArray(sonstige) ? sonstige : sonstige.antraege)),
      materialStore: { ...(materialStore || {}), bewegungen: bew },
      fuelreq: fuelreq || {}, tbZuordnung: tbZuordnung || {},
      fahrten: leer(fahrg && fahrg.fahrten), chats, bautagebuchEintraege: await (await import("../bautagebuch/repository.js")).eintraegeFuerDoku(spanne),   // T48 : AUS → [] sans requête
    };
  },
  async kraftstoff(spanne) {
    const [{ FUELREQ_KEY }, { TANKBELEG_ZUORDNUNG_KEY }, { FUHRPARK_KEY }] = await Promise.all([
      import("../kraftstoff/repository.js"), import("../ln/managementRepository.js"), import("../fuhrpark/repository.js")]);
    const [fuelreq, tbZuordnung, fp] = await Promise.all([sGet(FUELREQ_KEY, {}), sGet(TANKBELEG_ZUORDNUNG_KEY, {}), sGet(FUHRPARK_KEY, {})]);
    return { fuelreq: fuelreq || {}, tbZuordnung: tbZuordnung || {}, fahrzeuge: leer(fp && fp.fahrzeuge), spanne };
  },
  async material(spanne) {
    const { MATERIAL_KEY } = await import("../material/repository.js");
    const [material, weeks] = await Promise.all([sGet(MATERIAL_KEY, {}), wochenLesen(spanne)]);
    return { material: material || {}, weeks };
  },
  async fuhrpark(spanne) {
    const [{ FUHRPARK_KEY }, { FUELREQ_KEY }, { FAHRG_KEY }] = await Promise.all([
      import("../fuhrpark/repository.js"), import("../kraftstoff/repository.js"), import("../fahrgemeinschaft/repository.js")]);
    const [fp, fuelreq, fahrg] = await Promise.all([sGet(FUHRPARK_KEY, {}), sGet(FUELREQ_KEY, {}), sGet(FAHRG_KEY, {})]);
    return { fuhrpark: fp || {}, fuelreq: fuelreq || {}, fahrten: leer(fahrg && fahrg.fahrten), spanne };
  },
};
// ---- Phase B : les lecteurs des dix autres livres ----
/** Les Stammdaten normalisées, avec les Lohnsätze — comme les écrans de la paie. */
async function stammdatenNorm() {
  const [sd, ls] = await Promise.all([sGet("app:stammdaten", null), sGet("state:lohnsaetze", null)]);
  return normSd({ ...(sd || {}), ...(ls || {}) });
}

/** Rend la main à l'écran entre deux calculs (S1-FRAGEN 23.12) : le même résultat, sans figer la page. */
const luft = () => new Promise((r) => { setTimeout(r, 0); });
let LOHN_LETZTE = null;   // le dernier calcul, en mémoire de cette page seulement
/** L'empreinte de tout ce qui entre dans le calcul ; "" : pas d'empreinte, on calcule. */
export function lohnMarke(teile) {
  let s; try { s = JSON.stringify(teile); } catch { return ""; } let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return `${s.length}:${a >>> 0}:${b >>> 0}`;
}
/** Le Lohn-Monat de chaque mois de la période, calculé EXACTEMENT comme
 *  l'écran Lohn-Monat (berechneLohnMonat + mitAbzuegen), jamais autrement. */
async function lohnMonateLesen(spanne, weeks, sd) {
  const [{ mitAbzuegen, abzuegeJeMitarbeiter, statusMapAlle }, { lohnMonatRechner, LOHN_MONAT_LAGER }, { kraftstoffRepository }, { verwaltungRepository }, { bueroRepository }, { sonstigeAntraegeRepository }, { lohnMonatKonfig, lohnZaehltMarkiert }, { sonderfallRepository }] = await Promise.all([
    import("../lohn/logic.js"), import("../lohn/lohnMonatRezept.js"), import("../kraftstoff/repository.js"), import("../verwaltung/repository.js"), import("../lohn/buero.js"), import("../antraege/repository.js"), import("../lohn/lohnMonatQuelle.js"), import("../lohn/sonderfall.js")]);
  const [konfigRoh, ist, antraege, u, buero, sonstigeU, conf, conf2, anwesen, durchfuehrung, zeitbefunde, azkEinstellungen, merk, azkKorrekturen, abschluesse, sonderfaelle] = await Promise.all([
    sGet("state:lohnkonfig", {}), sGet("state:ist", {}), sGet("state:antraege", []), verwaltungRepository.uebersicht(), bueroRepository.liste(), sonstigeAntraegeRepository.uebersicht(), sGet("state:conf", {}), sGet("state:conf2", {}), sGet(LOHN_MONAT_LAGER.anwesen, {}), sGet(LOHN_MONAT_LAGER.durchfuehrung, {}), sGet(LOHN_MONAT_LAGER.zeitbefunde, null), sGet(LOHN_MONAT_LAGER.azkEinstellungen, []), sGet(LOHN_MONAT_LAGER.merk, {}), sGet(LOHN_MONAT_LAGER.azkKorrekturen, []), sGet(LOHN_MONAT_LAGER.abschluesse, {}), sonderfallRepository.alle()]);
  const konfig = lohnMonatKonfig(konfigRoh || {});
  // A5 24.12 (COORD, S1) : « Welche Löhne sind noch offen? » refaisait tout le calcul à chaque question. Les magasins sont relus à chaque fois ; si RIEN n'y a changé (et dans les mêmes cinq minutes, une Schicht finit), le résultat d'avant est le bon.
  const kraft = {}; for (let k = spanne.von.slice(0, 7), n = 0; k <= spanne.bis.slice(0, 7) && n < 400; n++) { let ks, ksFehlt = false; try { ks = (await kraftstoffRepository.lohnabzuege(k)) || []; } catch { ks = []; ksFehlt = true; } kraft[k] = { l: ks, fehlt: ksFehlt }; const [a, b] = k.split("-").map(Number); k = b === 12 ? `${a + 1}-01` : `${a}-${String(b + 1).padStart(2, "0")}`; }
  let fpa, fpaFehlt = false; try { const fpm = await import("../lohn/fuhrparkAbzug.js"); fpa = (await fpm.fuhrparkAbzugRepository.bestaetigte()) || []; } catch { fpa = []; fpaFehlt = true; }   // M3 08.12 (audit Lohn n°12) : lecture tombée ≠ « aucune retenue » — marquée plus bas
  let pfaend = null, pfFehlt = false; const { pfaendungNeutral } = await import("../lohn/pfaendungRegel.js"); try { pfaend = await (await import("../lohn/pfaendung.js")).pfaendungRepository.stand(); } catch { pfFehlt = true; }
  const marke = lohnMarke([spanne.von, spanne.bis, Math.floor(Date.now() / 300000), { ...konfig, bisJetzt: null }, weeks, sd, ist, antraege, u, buero, sonstigeU, conf, conf2, anwesen, durchfuehrung, zeitbefunde, azkEinstellungen, merk, azkKorrekturen, abschluesse, sonderfaelle, kraft, fpa, fpaFehlt, pfaend, pfFehlt]); if (marke && LOHN_LETZTE && LOHN_LETZTE.marke === marke) return LOHN_LETZTE.L;
  const statusMap = konfig.nurBestaetigt ? (({ statusMapMitIst, statusMapMitAbrechnung }, { statusMapOhneAbwesende }) => statusMapMitAbrechnung(statusMapMitIst(statusMapOhneAbwesende(statusMapAlle({ weeks }, conf || {}, conf2 || {}), { weeks }, { antraege, freigaben: u && u.urlaubFreigaben, abschluesse: leseFehlerFuer("state:monatsabschluss") ? null : abschluesse || {}, durchfuehrung, ist }), ist || {}), zeitbefunde || {}, { weeks }))(await import("../lohn/istGilt.js"), await import("../lohn/abwesendSofort1224.js")) : null; const einsaetze = lohnZaehltMarkiert(mitNamenAusStamm(allEinsaetze({ weeks, stammdaten: sd }), sd).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date), konfig, statusMap);   // audit 10.11 (lot « reste », suite de Lohn M1) : la porte du Lohn-Monat — « nur bestätigt », bisTag/bisJetzt — et la marque lohnZaehltNicht, comme l'écran
  const sonstige = (sonstigeU && sonstigeU.antraege) || [];
  await luft(); const monate = {}; const rechne = lohnMonatRechner({ einsaetze, sd, konfig, statusMap, lager: { ist: ist || {}, anwesen, durchfuehrung, antraege: antraege || [], conf2: conf2 || {}, zeitbefunde, verwaltung: u, azkEinstellungen, merk, azkKorrekturen, abschluesse, sonderfaelle } });
  // T07 : retenues Fuhrpark CONFIRMÉES par le Lohn (toutes, filtrées par mois plus bas) ; bestaetigte() rend [] sans lecture quand fuhrpark:bussgeld_abzug est AUS
  let m = spanne.von.slice(0, 7); let schutz = 0;
  while (m <= spanne.bis.slice(0, 7) && schutz++ < 400) {
    // paie A1 (10.11.2026) : LA RECETTE DE L'ÉCRAN, entière (lohn/lohnMonatRezept.js). Hier ce livre refaisait la carte des
    // catégories à sa façon (avec les jours Büro, que l'écran ne paie pas ici — n°143) et appelait berechneLohnMonat sans
    // AZK-Geld, sans Sonderfälle du plancher 8 h, sans carte des Zeitbefunde (Konstat, décompte du Lohn-Manager), sans
    // Ausgleich : Teilzeit 80 h, 88 h en octobre → écran 1 120,00 €, livre 1 232,00 € ; novembre 672,00 € contre 560,00 €.
    // EXT-15 tient : `kategorienJeMaBauer` et `azkAuszahlungBauer` ne prennent que le personnel de chantier.
    await luft(); let res = null;
    try {
      res = rechne(m);
      const { l: ks, fehlt: ksFehlt } = kraft[m] || { l: [], fehlt: true };
      res = pfaendungNeutral(mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: sonstige, kraftstoff: ks || [], monat: m, fuhrpark: fpa, sd, pfaendungen: pfaend })), false); const nichtGelesen = [...(ksFehlt ? ["Kraftstoff"] : []), ...(fpaFehlt ? ["Fuhrpark"] : []), ...(pfFehlt ? ["Lohn"] : [])]; if (res && nichtGelesen.length) res = { ...res, abzuegeNichtGelesen: nichtGelesen };   // lohn:gruppe_maid_1122 (M3.w12b) : AUS sans effet · M3 08.12 (audit Lohn n°12) : le livre DIT ce qu'il n'a pas pu lire
    } catch (e) { console.warn("[dokumentation] Lohn-Monat", m, e); }
    if (res) monate[m] = res;
    const j = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
    m = mo === 12 ? `${j + 1}-01` : `${j}-${String(mo + 1).padStart(2, "0")}`;
  }
  const L = { monate, einsaetze, buero: buero || [], antraege: antraege || [], sonstige, uebersicht: u }; LOHN_LETZTE = marke ? { marke, L } : null;
  return L;
}

LESER.lohn = async (spanne) => {
  const [{ LOHN_FREIGABE_KEY }, { LOHN_KLAERUNG_KEY }, { ABSCHLUSS_KEY }] = await Promise.all([import("../lohn/repository.js"), import("../lohn/klaerung.js"), import("../abschluss/repository.js")]);
  const weeks = await wochenLesen(null);   // P7-LOHN 23.12 : TOUTES les semaines, comme l'écran — la chaîne AZK (Vormonat ausgezahlt, solde) part du premier mois ; coupée à la période, le livre disait un autre Brutto
  const sd = await stammdatenNorm();
  const L = await lohnMonateLesen(spanne, weeks, sd);
  const [freigaben, klaerung, abschluss, bueroAbschluss] = await Promise.all([sGet(LOHN_FREIGABE_KEY, {}), sGet(LOHN_KLAERUNG_KEY, []), sGet(ABSCHLUSS_KEY, {}), sGet("state:bueroabschluss", {})]);
  return { monate: L.monate, freigaben: freigaben || {}, klaerung: leer(klaerung), abschluss: abschluss || {}, bueroAbschluss: bueroAbschluss || {}, buero: L.buero, mitarbeiter: sd.mitarbeiter || [], sd };
};
/** S1-FRAGEN 23.12 : le même livre « Lohn », pour Josan (deux mois). Aucune écriture, aucun calcul d'ici. */
export const lohnBuchLesen = (von, bis) => LESER.lohn({ von: `${von}-01`, bis: `${bis}-28` });
LESER.verwaltung = async () => {
  const { verwaltungRepository, QUALIS_KEY } = await import("../verwaltung/repository.js");
  const { sonstigeAntraegeRepository } = await import("../antraege/repository.js"); const { feiertageZeitraum } = await import("../abwesenheit/wirkung.js");
  const [u, antraege, sonstigeU, verf, qualis, sd] = await Promise.all([verwaltungRepository.uebersicht(), sGet("state:antraege", []), sonstigeAntraegeRepository.uebersicht(), sGet("state:verf", {}), sGet(QUALIS_KEY, []), stammdatenNorm()]);
  return { verwaltung: u || {}, antraege: leer(antraege), sonstige: (sonstigeU && sonstigeU.antraege) || [], verf: verf || {}, qualis: leer(qualis), mitarbeiter: sd.mitarbeiter || [], feiertage: (von, bis) => feiertageZeitraum(sd, von, bis) };   // audit2 métier A1
};
LESER.ln = async (spanne) => {
  const [{ LN_KEY }, { LNANFRAGE_KEY }, { KLAERUNG_KEY }, { RECHNUNG_ZUORDNUNG_KEY }] = await Promise.all([import("../ln/repository.js"), import("../ln/anfrageRepository.js"), import("../ln/klaerung.js"), import("../ln/rechnungRepository.js")]);
  const [weeks, lnState, anfragen, klaerung, rechnungZuordnung, rechnreg] = await Promise.all([wochenLesen(spanne), sGet(LN_KEY, {}), sGet(LNANFRAGE_KEY, []), sGet(KLAERUNG_KEY, []), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet("state:rechnreg", { rows: [] })]);
  return { weeks, lnState: lnState || {}, anfragen: leer(anfragen), klaerung: leer(klaerung), rechnungZuordnung: rechnungZuordnung || {}, rechnreg: rechnreg || { rows: [] } };
};
LESER.unterkunft = async () => {
  const { UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY } = await import("../unterkunft/repository.js");
  const [u, z, v, za] = await Promise.all([sGet(UNTERKUNFT_KEY, {}), sGet(UNTERKUNFT_ZUORDNUNG_KEY, {}), sGet(UNTERKUNFT_VERTRAG_KEY, {}), sGet(UNTERKUNFT_ZAHLUNG_KEY, {})]);
  return { unterkunft: u || {}, zuordnungen: leer(z && z.zuordnungen), vertraege: leer(v && v.vertraege), zahlungen: leer(za && za.zahlungen) };
};
LESER.fahrgemeinschaft = async () => {
  const { FAHRG_KEY, FAHRGN_KEY, FAHRG_VORSCHLAG_KEY, FAHRG_PROBLEM_KEY } = await import("../fahrgemeinschaft/repository.js");
  const [f, g, v, p] = await Promise.all([sGet(FAHRG_KEY, {}), sGet(FAHRGN_KEY, {}), sGet(FAHRG_VORSCHLAG_KEY, {}), sGet(FAHRG_PROBLEM_KEY, {})]);
  return { fahrten: leer(f && f.fahrten), fahrgemeinschaften: leer(g && g.fahrgemeinschaften), vorschlaege: leer(v && v.vorschlaege), probleme: leer(p && p.probleme) };
};
// `ohnePaie` (22.12.2026, AU-8.8 : la ville du Planspiel) : ni taux, ni Konfig, ni Sonderfälle, ni Büro, ni AZK ne sont lus et aucune paie de
// personne n'est calculée ; seule la somme déjà déposée par Baustelle entre (règle de baustellenKosten1222.js). Sans elle : « Kosten fehlen ».
LESER.statistik = async (spanne, { jetzt = new Date(), ohnePaie = false, lohnSumme = true } = {}) => {
  // L'assemblage de l'écran Kosten & Erlöse, à l'identique (StatistikBereich.jsx l.222, messung.js#mondeJusqua).
  const [{ rentabilitaetJeBaustelle, kostenZuordnungListe }, { abgeleiteteKosten, unterkunftBelegungenAufloesen, baustellenMitEchtemKraftstoff }, { kostenAusFuhrpark }, { statistikRepository }, { verwaltungRepository }, { entscheidungRepository, wirtschaftRegelnRepository }] = await Promise.all([
    import("../statistik/logic.js"), import("../statistik/sammler.js"), import("../statistik/hooks.js"), import("../statistik/repository.js"), import("../verwaltung/repository.js"), import("../statistik/entscheidungen.js")]);
  const weeks = await wochenLesen(null);   // S-INDEX-09 (11.11.2026) : toutes les semaines, comme l'écran, mais lues par lots de 60 (plus une après l'autre)
  const sd = ohnePaie ? normSd((await sGet("app:stammdaten", null)) || {}) : await stammdatenNorm();
  const [fin, ist, fuelwk, rechnreg, stat, u, fp, material, fuelreq, unterkunft, ukZu, ukVer, ukZahl, tbZu] = await Promise.all([
    sGet("state:finanzen", null), sGet("state:ist", {}), sGet("state:fuelwk", {}), sGet("state:rechnreg", { rows: [] }), statistikRepository.uebersicht(), verwaltungRepository.uebersicht(),
    sGet("state:fuhrpark", {}), sGet("state:material", {}), sGet("state:fuelreq", {}), sGet("state:unterkunft", {}), sGet("state:unterkunft_zuordnungen", {}), sGet("state:unterkunft_vertraege", {}), sGet("state:unterkunft_zahlungen", {}), sGet("state:tankbelegzuordnung", {})]);
  const { schichtRechnungKarte, ERLOES_SCHICHT_KEY } = await import("../ln/erloesSchicht.js"); const { rechnregMitZahlungLesen } = await import("../ln/useRechnregEineQuelle1213.js"); const { lohnQuellenLesen } = await import("../statistik/lohnPforte.js"); const lq = ohnePaie ? { befund: null, lohnZaehlt: await (await import("../statistik/baustellenKosten1222.js")).keineArbeit(undefined, { weeks, ist: ist || {}, heute: isoDay(jetzt) }) /* 25.12.2026 (Z2) : krank oder im Urlaub zählt auch in der Stadt nicht als Einsatz */ } : await lohnQuellenLesen(sGet, { weeks, stammdaten: sd }); const geld = buildGeld({ weeks, stammdaten: sd }, normFin(fin), { fuelwk: fuelwk || {}, rechnreg: await rechnregMitZahlungLesen(rechnreg), ist: ist || {}, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt, schichtRechnung: schichtRechnungKarte(await sGet(ERLOES_SCHICHT_KEY, {})) });   /* LAUF 4 · R2 : l'Ist par le Zeitbefund + la porte de la paie, comme l'écran */   // QCM A1 (K1-ERLOES) : la Nr. posée sur la Schicht
  const kostenPositionen = [
    ...abgeleiteteKosten({ material: material || {}, fuelreq: fuelreq || {}, verwaltung: u || {}, fuhrpark: fp || {}, unterkunft: unterkunft || {}, bisMonat: [spanne.bis.slice(0, 7), isoDay(jetzt).slice(0, 7)].sort()[0],
      // BUGS-947 / L13 (R1-20, et le cas « payee sans contrat » de R1-16) :
      // `state:unterkunft_zahlungen` est la cle soeur des deux precedentes, et
      // ce point d'appel etait le seul des deux appelants de production a ne pas
      // la lire. MESURE sur l'arbre d'integration (seul endroit ou le lecteur
      // existe), fixture a trois maisons : sans la cle 3 positions / 1500 EUR,
      // avec elle 5 / 2243 EUR, aucune position perdue. Ce que la cle AJOUTE est
      // donc l'Ist : un loyer verse sur un mois que le Soll ne chiffre pas, et
      // une maison supprimee dont la seule trace est un versement. Le Soll reste
      // l'autorite : un mois deja chiffre n'en recoit aucune position de plus.
      mitarbeiter: sd.mitarbeiter || [], unterkunftZuordnungen: leer(ukZu && ukZu.zuordnungen), unterkunftVertraege: leer(ukVer && ukVer.vertraege), unterkunftZahlungen: leer(ukZahl && ukZahl.zahlungen), tankbelegZuordnung: tbZu || {} }),
    ...kostenAusFuhrpark(fp || {}), ...leer(u && u.kostenPositionen), ...leer(stat && stat.eigeneKosten)];
  kostenPositionen.push(...(await import("../statistik/kostenQuellen1224.js")).kostenAusFinanzen(fin || {}, kostenPositionen)); { const L = await import("../statistik/lohnabzugNetto1224.js"); kostenPositionen.push(...L.lohnabzugPositionen(await L.lohnabzuegeLesen(), kostenPositionen, leer(fp && fp.kfzKosten), material)); }   // 24.12.2026 : dieselben Ausgaben und Abzüge wie am Schirm
  const [{ fahrzeugKostenAnteilig }, { wirkungFuer, kostenmodell, expandRecurring, kostenHorizont }] = await Promise.all([import("../fuhrpark/kostenAnteil.js"), import("../statistik/logic.js")]); const stPeriode = spanne.art === "woche" ? "woche" : spanne.art; let rent = rentabilitaetJeBaustelle({ einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, echterKraftstoff: baustellenMitEchtemKraftstoff(kostenPositionen), erloes: geld.erloes, lohnTeile: geld.lohnTeileBy,   // 06.11.2026 (AUDIT-KOSTEN K04) : « payé, sinon estimation » (décision du 26.10), comme l'écran (firmenkosten.js) — `fuelBy: {}` datait du 12.09, d'avant la règle ; EXT-01 (28.10.2026) : la même répartition des coûts de véhicule que l'écran (firmenkosten.js)
    kostenPositionen: fahrzeugKostenAnteilig(unterkunftBelegungenAufloesen(expandRecurring(kostenPositionen, { bis: kostenHorizont(stPeriode, spanne.von), jeMonat: true }) /* statistik W6 (10.11.2026) : les coûts récurrents dépliés jusqu'à l'horizon, comme l'écran (firmenkosten.js#kostenPositionenFuer) — un Leasing mensuel ne pesait que sur le mois de sa saisie */, geld.all), { fahrzeuge: leer(fp && fp.fahrzeuge), zuordnungen: leer(fp && fp.zuordnungen), anfragen: leer(fuelreq && fuelreq.anfragen), mitarbeiter: sd.mitarbeiter || [], einsaetze: geld.all }, { decisions: (stat && stat.zuordnungen) || {}, ausnehmen: (kp) => wirkungFuer(kp, kostenmodell(stat && stat.einstellungen)) === "nicht_umlegen" }), decisions: (stat && stat.zuordnungen) || {}, periode: stPeriode, ankerIso: spanne.von, einstellungen: stat && stat.einstellungen });
  try { const [{ mitFirmenSeaue, mitLohnAgregat, lohnDatenFehlenIn }, { firmenQuellenLesen }, { lohnkostenRepository }] = await Promise.all([import("../statistik/firmenkosten.js"), import("../statistik/firmenQuellen.js"), import("../statistik/lohnkosten.js")]);   // statistik W7 (10.11.2026) : le total du livre = celui de l'écran — Lohn-Agregat sans taux, puis les seaux « ohne Baustelle » (Abwesenheiten, Büro, Mindestlohn, Gemeinkosten, nicht zugeordnet), par les fonctions de l'écran (firmenkosten.js#ergebnisAusGeld)
    const fehlt = ohnePaie || lohnDatenFehlenIn(geld, rent), lk = mitLohnAgregat({ geld, res: rent, lohnDatenFehlen: fehlt }, lohnSumme ? await lohnkostenRepository.liste().catch(() => null) : null); rent = mitFirmenSeaue(lk.res, { geld, sd, quellen: ohnePaie ? null : await firmenQuellenLesen(), lohnDatenFehlen: fehlt, periode: stPeriode, anker: spanne.von, ist: ist || {}, befund: lq.befund }).res || rent; } catch (e) { console.warn("[dokumentation] statistik · seaux", e); } try { const [{ margeRechnungAnwenden }, { margeRechnungAn }, { inPeriode, sortiereRentabilitaet }, { lohnkostenFehlenAusSumme }] = await Promise.all([import("../../lib/geld.js"), import("../../lib/margeRechnungSchalter.js"), import("../statistik/logic.js"), import("../statistik/lohnkosten.js")]); rent = lohnkostenFehlenAusSumme(margeRechnungAnwenden(rent, geld, { an: margeRechnungAn(), imZeitraum: (t) => inPeriode(t, stPeriode, spanne.von), sortiere: (z) => sortiereRentabilitaet(z, "gewinn") })); } catch (e) { console.warn("[dokumentation] marge auf Rechnungen", e); }   // M2 hotfix marge : le livre lit la même porte que l'écran ; G15 Teil-Ablage (statistik:teil_ablage_ehrlich_1122) : puis la passe finale de l'écran, lohnkostenFehlenAusSumme (AUS : le même objet)
  if (ohnePaie) { const { lohnkostenRepository } = await import("../statistik/lohnkosten.js"), ag = ((lohnSumme ? await lohnkostenRepository.liste().catch(() => null) : null) || {})[rent && rent.ankerKey] || {};
    rent = { ...rent, zeilen: leer(rent && rent.zeilen).map((z) => ((+z.anzahl || 0) > 0 && !Number.isFinite(ag[String(z.baustelle).trim()]) ? { ...z, lohnkostenFehlen: true } : z)) }; }
  let kostenListe;
  try { kostenListe = kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(kostenPositionen, geld.all), decisions: (stat && stat.zuordnungen) || {}, einstellungen: stat && stat.einstellungen, baustellen: (await import("../statistik/offeneKosten1225.js")).orteAus(geld.all) }); } catch { kostenListe = []; }
  let entscheidungen, regeln;
  try { const e = await entscheidungRepository.liste(); entscheidungen = leer(Array.isArray(e) ? e : (e && e.entscheidungen)); } catch { entscheidungen = []; }
  try { regeln = await wirtschaftRegelnRepository.lesen(); } catch { regeln = {}; }
  return { rent, kostenListe, eigeneKosten: leer(stat && stat.eigeneKosten), entscheidungen, regeln, rechnungen: leer(rechnreg && rechnreg.rows) };
};
LESER.projekte = async (spanne) => {
  const { projekteRepository } = await import("../projekte/repository.js");
  const [projekte, nachtraege, kataloge, weeks] = await Promise.all([projekteRepository.liste(), projekteRepository.nachtraege(), projekteRepository.kataloge(), wochenLesen(spanne, { rueckstandTage: 366 })]);
  return { projekte: leer(projekte), nachtraege: leer(nachtraege), kataloge: kataloge || {}, weeks };
};
LESER.koordination = async () => {
  const [{ KOORD_KEY }, { ANSCHLAEGE_KEY, LESUNGEN_KEY }, { NOTATION_KEY }] = await Promise.all([import("../koordination/repository.js"), import("../anschlaege/repository.js"), import("../notation/repository.js")]);
  const [k, a, l, n, m] = await Promise.all([sGet(KOORD_KEY, {}), sGet(ANSCHLAEGE_KEY, { items: [] }), sGet(LESUNGEN_KEY, {}), sGet(NOTATION_KEY, {}), sGet("state:dispomsgs", [])]);
  return { koordination: k || {}, anschlaege: a || { items: [] }, lesungen: l || {}, notation: n || {}, mitteilungen: leer(m) };
};

LESER.bestaetigung = LESER.einsatzleitung;
LESER.durchfuehrung = LESER.einsatzleitung;

// r33 · Inhaber-Entscheid — die Chronik EINER Person für einen Leser ohne
// Beträge je Person (Teamleiter) : jeder €-Betrag ihrer Teilbücher wird « — ».
// Der Lohn hat seine eigene Fassung ohne Beträge ; die übrigen Teilbücher
// (Vorschuss, Kraftstoff-Erstattung, Schulungskosten …) nennen ebenso Geld
// DIESER Person.
const EURO_BETRAG = /[-−]?\d[\d.\u00a0\u202f ]*(?:,\d+)?\s?€/g;
function ohneEuro(x) {
  if (typeof x === "string") return x.includes("€") ? x.replace(EURO_BETRAG, "—") : x;
  if (Array.isArray(x)) return x.map(ohneEuro);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ohneEuro(v)]));
  return x;
}

/** Les livres qui existent (phase A). Les autres Abteilungen rendent leurs
 *  Fachdaten (phase B à venir), et le document le dit. */
export const BUECHER = {
  einsatzleitung: { bauen: (welt, o) => bautagebuch(welt, { ...o, sicht: "einsatzleitung" }), domaenen: EL_DOMAENEN, varianten: ["kunde"] },
  bestaetigung: { bauen: (welt, o) => bautagebuch(welt, { ...o, sicht: "bestaetigung" }), domaenen: EL_DOMAENEN, varianten: [] },
  durchfuehrung: { bauen: (welt, o) => bautagebuch(welt, { ...o, sicht: "durchfuehrung" }), domaenen: EL_DOMAENEN, varianten: [] },
  kraftstoff: { bauen: (welt, o) => tankbuch(welt, o), domaenen: KS_DOMAENEN, varianten: [] },
  material: { bauen: (welt, o) => bestandsbuch(welt, o), domaenen: MAT_DOMAENEN, varianten: [] },
  fuhrpark: { bauen: (welt, o) => fahrzeugakte(welt, o), domaenen: FP_DOMAENEN, varianten: [] },
  // Phase B
  lohn: { bauen: (welt, o) => lohnbuch(welt, o), domaenen: LOHN_DOMAENEN, varianten: ["ohneBetraege"] },
  verwaltung: { bauen: (welt, o) => personalbuch(welt, o), domaenen: VW_DOMAENEN, varianten: [] },
  ln: { bauen: (welt, o) => lnbuch(welt, o), domaenen: LN_DOMAENEN, varianten: [] },
  unterkunft: { bauen: (welt, o) => belegungsbuch(welt, o), domaenen: UK_DOMAENEN, varianten: [] },
  fahrgemeinschaft: { bauen: (welt, o) => fahrtenbuch(welt, o), domaenen: FG_DOMAENEN, varianten: [] },
  statistik: { bauen: (welt, o) => wirtschaftsbuch(welt, o), domaenen: ST_DOMAENEN, varianten: [] },
  projekte: { bauen: (welt, o) => projektbuch(welt, o), domaenen: PJ_DOMAENEN, varianten: [] },
  koordination: { bauen: (welt, o) => fuehrungsbuch(welt, o), domaenen: KO_DOMAENEN, varianten: [] },
  // 01.10.2026 · le livre du Qualitätsmanagement, né avec le quinzième profil
  // (Wortlaut 286). La maison tient deux règles que deux bancs gardent
  // ensemble : aucun profil sans Abteilung à documenter, aucune Abteilung sans
  // son livre. Celui-ci est l'autre moitié de l'Abteilung « qualitaet ».
  qualitaet: { bauen: (welt, o) => qualitaetsbuch(welt, o), domaenen: QS_DOMAENEN, varianten: [] },
  // Phase C, décision ⑫ : le livre de la maison — composé des quatorze autres (zusammenstellen).
  unternehmen: { bauen: (welt, o) => unternehmensbuch(welt, o), domaenen: [], varianten: [], zusammengesetzt: true },
  // Décision ⑩ : la chronique d'un homme — composée comme l'Unternehmensbuch,
  // mais sur les livres d'UNE personne : sans nom au Fokus, elle refuse.
  mitarbeiter: { bauen: (welt, o) => mitarbeiterChronik(welt, o), domaenen: [], varianten: [], zusammengesetzt: true, brauchtFokus: true, teile: CHRONIK_REIHENFOLGE },
};
export const hatBuch = (abteilungId) => !!BUECHER[abteilungId];

/** Le Stand d'une pièce : endgültig quand CHAQUE mois de la période est clos
 *  (Monatsabschluss), vorläufig sinon (règle transversale 2 du concept). */
async function standVon(spanne) {
  const { ABSCHLUSS_KEY } = await import("../abschluss/repository.js");
  const monate = (await sGet(ABSCHLUSS_KEY, {})) || {};
  const liste = [];
  let m = spanne.von.slice(0, 7);
  let schutz = 0;
  while (m <= spanne.bis.slice(0, 7) && schutz++ < 400) {
    liste.push(m);
    const j = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
    m = mo === 12 ? `${j + 1}-01` : `${j}-${String(mo + 1).padStart(2, "0")}`;
  }
  const zu = liste.every((mk) => { const r = monate[mk]; return r && typeof r === "object" && r.status === "geschlossen"; });
  return liste.length && zu ? "endgueltig" : "vorlaeufig";
}

/** Le livre générique d'une Abteilung sans constructeur (phase B) : ses
 *  Fachdaten en un objet, un chiffre par table — et il le DIT. */
function fachdatenBuch(abschnitte, spanne, abteilungId) {
  const buch = neuesBuch({ abteilungId, spanne });
  const tabellen = (abschnitte || []).filter(Boolean);
  buch.kennzahlen = tabellen.slice(0, 5).map((a) => ({ label: a.titel, wert: (a.objekte || []).length }));
  buch.kennzahlen.push({ label: "Datensätze gesamt", wert: tabellen.reduce((s, a) => s + (a.objekte || []).length, 0) });
  buch.hinweise.push("Dieses Buch zeigt die Fachdaten der Abteilung im Zeitraum. Der Soll-Ist-Abgleich mit "
    + "Auffälligkeiten und offenen Posten ist für diese Abteilung noch nicht angebunden (Phase B des Konzepts vom 12.09.2026).");
  for (const a of tabellen) if (a.hinweis) buch.hinweise.push(a.hinweis);
  buch.objekte = [objekt({ art: "fachdaten", id: "fachdaten", titel: "Fachdaten der Abteilung",
    bloecke: tabellen.map((a) => buchTabelle(buch, { titel: a.titel, spalten: a.spalten, objekte: a.objekte, akzent: a.akzent })) })];
  buch.leer = !tabellen.some((a) => (a.objekte || []).length);
  buch.maskieren = tabellen.flatMap((a) => (a && a.maskieren) || []);
  return buch;
}

// ============================================================
//  LA PORTE
// ============================================================
// ------------------------------------------------------------
//  12.09.2026, DÉCISION ⑭ — LES PETITES IMAGES DANS LE PDF, SUR OPTION.
//
//  « Les pièces partent en ZIP à côté du PDF, les petites images dans le PDF
//  sur option. » Une image n'entre dans la pièce que si elle est PETITE : le
//  PDF se lit, s'envoie et s'archive, ce n'est pas un album. Les autres
//  restent dans le ZIP, où elles n'ont jamais cessé d'être.
//
//  Le seuil vit ici, en clair : 900 Ko par image (une photo de téléphone
//  recompressée par l'app en fait 150 à 400), 24 images au plus par pièce.
// ------------------------------------------------------------
export const BILD_MAX_BYTES = 900 * 1024;
export const BILD_MAX_ANZAHL = 24;

/** Le numéro qu'une pièce porte SUR elle (méta « Nummer »), ou null. */
export const nummerVon = (d) => Object.fromEntries(((d && d.meta) || []).filter((m) => Array.isArray(m))).Nummer || null;

/** Les Anlagen qui PEUVENT porter une image (elles ont un fichier au magasin). */
export function bildbareAnlagen(anlagen) {
  return leer(anlagen).filter((a) => a && a.dateiId);
}

/** Relit les fichiers des Anlagen et rend le bloc d'images — ou null.
 *  Exportée sous les deux noms : la porte l'appelle, le banc la mesure. */
export async function bilderBlockFuer(anlagen) {
  const kandidaten = bildbareAnlagen(anlagen);
  if (!kandidaten.length) return null;
  const { getFile } = await import("../../lib/files.js");
  const bilder = [];
  for (const a of kandidaten) {
    if (bilder.length >= BILD_MAX_ANZAHL) break;
    try {
      const f = await getFile(a.dateiId);
      const daten = f && f.data ? String(f.data) : "";
      // Seules les images, et seulement les petites (la taille se lit sur le
      // data-URL : 4 caractères de base64 pour 3 octets).
      if (!/^data:image\/(png|jpe?g|webp);base64,/i.test(daten)) continue;
      const bytes = Math.floor((daten.length - daten.indexOf(",") - 1) * 3 / 4);
      if (bytes > BILD_MAX_BYTES) continue;
      bilder.push({ datenUrl: daten, name: clean(a.name) || clean(f.name) || "Beleg",
        untertitel: [a.art, a.datum, a.objekt].map(clean).filter(Boolean).join(" · ") });
    } catch (e) { console.warn("[dokumentation] Bild", e); }
  }
  if (!bilder.length) return null;
  return bilderBlock({ titel: "Belege als Bild", bilder });
}

const _dokumentationRepositoryRoh = {
  /** Les seuils des Auffälligkeiten (décision ⑥) : le standard, recouvert par
   *  ce que la Geschäftsführung a réglé. */
  async regelnLesen() {
    const roh = (await sGet(DOKU_REGELN_KEY, null)) || {};
    const werte = roh && typeof roh === "object" && roh.schwellen && typeof roh.schwellen === "object" ? roh.schwellen : {};
    return { schwellen: schwellen(werte), roh: werte, katalog: SCHWELLEN };
  },

  /** Régler les seuils — Geschäftsführung et Administrator seulement, avec la
   *  trace. Un refus dit son motif. */
  async regelnSpeichern({ schwellen: werte = {}, drole = null, akteur = null } = {}) {
    // r33 : le droit nommé `sonder.doku_schwellen` (role_permissions), plus une liste écrite ici.
    if (!hatRecht("sonder.doku_schwellen", clean(drole))) throw new Error("Nur Geschäftsführung und Administrator dürfen die Schwellen regeln");
    const fehler = schwellenFehler(werte);
    if (fehler) throw new Error(fehler);
    // 16.10.2026 · BUGS-947 S118-4 — LIRE, FONDRE, ÉCRIRE, SANS FILE. Deux
    // administrateurs réglant deux seuils différents au même instant : chacun
    // lisait l'état d'avant, y fondait SON seuil, et le second écrasait le
    // premier — un réglage perdu sans un mot. C'est la même faute que le
    // compteur du registre (`archivieren`, plus bas) et elle se répare de la
    // même façon : la relecture ET l'écriture dans `sSeriell`, sur la clef
    // concernée, pour que la fonte porte sur ce que l'autre vient d'écrire.
    const { alt, neu } = await sSeriell(DOKU_REGELN_KEY, async () => {
      const a = (await sGet(DOKU_REGELN_KEY, null)) || {};
      const n = { ...((a && a.schwellen) || {}) };
      for (const [k, v] of Object.entries(werte || {})) {
        if (v == null || v === "") delete n[k]; else n[k] = Number(v);
      }
      await sSet(DOKU_REGELN_KEY, { ...a, schwellen: n, ts: new Date().toISOString(), akteur: clean(akteur) || null });
      return { alt: a, neu: n };
    });
    await spure({ aktion: "dokumentation_regeln_geaendert", akteur: clean(akteur) || null, rolle: ROLLEN_LABEL[drole] || drole || null,
      vorher: JSON.stringify((alt && alt.schwellen) || {}), nachher: JSON.stringify(neu), details: { schwellen: neu } });
    return { schwellen: schwellen(neu), roh: neu };
  },

  /** Assemble SANS rien écrire — c'est ce que l'écran montre avant de
   *  télécharger, et ce que le banc mesure. Rend `{ dok, abteilung, spanne,
   *  eintraege, ausArchiv, abschnitte, maskieren, buch, varianten, stand }`.
   *  Jette avec le motif exact quand le profil n'a pas le droit.
   *
   *  12.09.2026 — LE LIVRE DE BORD : pour une Abteilung qui a son livre
   *  (`BUECHER`), le lecteur lit les magasins, le constructeur pur rend le
   *  livre, `buchZuDokument` en fait la pièce ; le Verlauf n'entre qu'en
   *  annexe, sur demande (`mitVerlauf`, décision ⑨) ; `variante: "kunde"`
   *  rend AUSSI le Bautagebuch pour l'Auftraggeber (décision ④, Einsatzleitung). */
  async zusammenstellen({ abteilungId, art = "tag", datum = null, drole = null, akteur = null, schreibRechte = null,
    jetzt = new Date(), fokus = "", mitVerlauf = false, mitBildern = false, variante = null, teilVon = null } = {}) {
    // r33 · Inhaber-Entscheid — wer ein ZUSAMMENGESETZTES Buch erstellen darf
    // (die Mitarbeiter-Chronik : der Teamleiter), LIEST dessen Teilbücher
    // (`teilVon`), auch ohne die Abteilung selbst zu dokumentieren. Nur lesen :
    // erstellen, senden und archivieren prüfen weiter dokuFehler der Abteilung.
    const teilDef = teilVon ? BUECHER[teilVon] : null;
    const fehler = teilVon
      ? (!teilDef || !teilDef.zusammengesetzt || (teilDef.teile && !teilDef.teile.includes(abteilungId))
        ? "Kein Teilbuch dieses Buches" : dokuFehler(drole, teilVon, schreibRechte))
      : dokuFehler(drole, abteilungId, schreibRechte);
    if (fehler) throw new Error(fehler); const losAm = Date.now();   // parcours 088-1 : l'instant où les lectures de CETTE pièce commencent
    const abteilung = abteilungVon(abteilungId);
    const spanne = periodeSpanne({ art, datum }, jetzt);
    const buchDef = BUECHER[abteilungId] || null;
    const domaenen = buchDef ? [...new Set([...abteilung.domaenen, ...buchDef.domaenen])] : abteilung.domaenen;
    const [{ eintraege, ausArchiv }, regeln, stand] = await Promise.all([verlaufFuer(domaenen, spanne), this.regelnLesen(), standVon(spanne)]);
    const [dateiNamen, aktionen] = await Promise.all([dateiNamenFuer(eintraege), import("../verlauf/aktionen.js")]);
    const { tt } = await import("../../i18n.js");
    const aktionName = (c) => aktionen.aktionLabel(c, tt);
    const datenstand = eintraege.length ? eintraege.map((e) => String(e.ts || "")).sort().pop() : "";
    const erstelltVon = { name: clean(akteur) || "—", rolle: ROLLEN_LABEL[drole] || clean(drole) || "—" };
    const gemeinsam = { abteilung, spanne, erstelltVon, stand, datenstand, aktionName, dateiNamen };

    let buch, maskieren = [], abschnitte, buchOhneBetraege = null; let kundenBautagebuchFotos = [];   // T48
    const varianten = {};
    if (buchDef && buchDef.zusammengesetzt) {
      // Décision ⑫ : une page par Abteilung, relue de son livre (même période, même Fokus).
      // Décision ⑩ : la chronique d'un homme exige son NOM — un refus qui se lit.
      if (buchDef.brauchtFokus && !clean(fokus))
        throw new Error("Für die Mitarbeiter-Chronik fehlt der Name: bitte oben einen Mitarbeiter wählen.");
      const teile = buchDef.teile || null;
      const buecher = {}; const labels = {};
      // R33 · 27.10.2026 — « Verdienst € je Person nur master / chefin / lohn »
      // et décision ③ : la chronique d'UN homme porte, avec son Lohnbuch, ses
      // montants de paie à lui. Elle reçoit donc, comme le Lohnbuch, une
      // fassung sans montants, composée des livres sans montants là où ils
      // existent — sinon la Geschäftsführung l'envoyait entière au Teamleiter.
      const buecherOhne = {}; let hatBetraege = false;
      // 16.10.2026 · BUGS-947 S118-5 — UNE ABTEILUNG QUI TOMBE SE TAISAIT.
      // Le `catch` ci-dessous n'appelait que `console.warn` et passait a la
      // suivante : le livre reuni, ses `abschnitte` et la fiche d'archive ne
      // portaient AUCUNE trace du trou. L'Unternehmensbuch se lisait complet
      // en etant amput d'une Abteilung — et il est signe, archive, et il part
      // a la Geschaeftsfuehrung sous cette forme.
      // La doctrine de la maison existe deja ailleurs pour exactement cela
      // (`datencenter/repository.js#quellen`, K0 du concept : « une source
      // illisible SE NOMME »). On la tient ici aussi : la chute entre dans
      // `fehlend`, et le livre rend une page « nicht verfuegbar » pour cette
      // Abteilung, avec le motif.
      const fehlend = []; const wochenMerk = new Map();   // S-CHANTIER pd-08 (b) : les semaines du plan lues pour une Abteilung servent aux suivantes (fin de fichier)
      for (const a of ABTEILUNGEN) {
        if (a.id === abteilungId || (BUECHER[a.id] && BUECHER[a.id].zusammengesetzt)) continue;
        if (teile && !teile.includes(a.id)) continue;
        try {
          const r = await mitWochenMerk(wochenMerk, () => this.zusammenstellen({ abteilungId: a.id, art, datum, drole, akteur, schreibRechte, jetzt, fokus, teilVon: abteilungId }));
          buecher[a.id] = r.buch; labels[a.id] = a.label;
          buecherOhne[a.id] = r.buchOhneBetraege || r.buch;
          if (r.buchOhneBetraege) hatBetraege = true;
        } catch (e) {
          console.warn("[dokumentation] Unternehmensbuch", a.id, e);
          fehlend.push({ id: a.id, label: a.label, grund: clean(e && e.message) || "unbekannt" });
        }
      }
      // R33 : la chronique d'un homme lit son NOM au Fokus (`welt.name`), et
      // ce qui n'a pas pu être lu se nomme, comme dans l'Unternehmensbuch.
      // r33 : wer keine Beträge je Person sieht (Teamleiter), bekommt das Buch
      // NUR aus den Fassungen ohne Beträge — auch in Vorschau und Download.
      const ohneBetraegeLeser = !!clean(drole) && !siehtLohnJePerson(clean(drole));
      const ohneGeld = ohneBetraegeLeser ? Object.fromEntries(Object.entries(buecherOhne).map(([k, b]) => [k, ohneEuro(b)])) : null;
      buch = buchDef.bauen({ buecher: ohneBetraegeLeser ? ohneGeld : buecher, labels, fehlend, name: clean(fokus) }, { spanne }).buch;
      buch.verlauf = { eintraege: [], ausArchiv: 0 };
      if (ohneBetraegeLeser) buch.hinweise.push("Fassung ohne Beträge und ohne Gesundheitsangaben: Geldbeträge dieser Person, Krankheit, AU und medizinische Unterlagen stehen nur in der Fassung für Geschäftsführung, Administrator und die zuständigen Stellen.");
      if (hatBetraege && !ohneBetraegeLeser) {
        const o = buchDef.bauen({ buecher: buecherOhne, labels, fehlend, name: clean(fokus) }, { spanne }).buch;
        o.verlauf = { eintraege: [], ausArchiv: 0 };
        o.hinweise.push("Fassung ohne Beträge (Entscheidung ③ vom 12.09.2026): die Lohnbeträge je Person stehen nur in der Fassung für Geschäftsführung, Administrator und Lohnbuchhaltung.");
        varianten.ohneBetraege = buchZuDokument(o, { ...gemeinsam, optionen: { mitVerlauf: !!mitVerlauf, variante: "ohneBetraege", fokus: fokus ? { label: fokus } : null } });
      }
      abschnitte = buch.objekte.map((o) => ({ titel: o.titel, anzahl: o.bloecke.filter((b) => b.typ === "tabelle").reduce((s, b) => s + (b.zeilen || []).length, 0) }));
    } else if (buchDef) {
      const welt = await LESER[abteilungId](spanne, { jetzt });
      welt.verlauf = eintraege;
      // r33 : ohne personal.gesundheit_lesen ein Buch ohne Gesundheitsangaben (Personalbuch).
      const r = buchDef.bauen(welt, { spanne, schwellen: regeln.schwellen, fokus, jetzt, aktionName, mitGesundheit: !clean(drole) || liestGesundheit(clean(drole)) });
      buch = r.buch; maskieren = r.maskieren || [];
      buch.verlauf = { eintraege, ausArchiv };
      abschnitte = buch.objekte.map((o) => ({ titel: o.titel, anzahl: o.bloecke.filter((b) => b.typ === "tabelle").reduce((s, b) => s + (b.zeilen || []).length, 0) }));
      if (buchDef.varianten.includes("ohneBetraege")) {
        // Décision ③ : le Lohnbuch pour le Teamleiter, sans montants — toujours
        // construit, pour que l'envoi choisisse la bonne fassung (fuerEmpfaenger).
        const o = buchDef.bauen(welt, { spanne, schwellen: regeln.schwellen, fokus, jetzt, aktionName, mitBetraegen: false });
        o.buch.verlauf = { eintraege, ausArchiv };
        buchOhneBetraege = o.buch;   // R33 : les livres composés (chronique) le relisent
        varianten.ohneBetraege = buchZuDokument(o.buch, { ...gemeinsam, optionen: { mitVerlauf: !!mitVerlauf, variante: "ohneBetraege", fokus: fokus ? { label: fokus } : null } });
      }
      if (variante === "kunde" && buchDef.varianten.includes("kunde")) {
        const k = bautagebuch(welt, { spanne, schwellen: regeln.schwellen, fokus, jetzt, aktionName, sicht: "kunde" });
        k.buch.verlauf = { eintraege: [], ausArchiv: 0 };
        varianten.kunde = buchZuDokument(k.buch, { ...gemeinsam, optionen: { mitVerlauf: false, variante: "kunde", fokus: fokus ? { label: fokus } : null } }); kundenBautagebuchFotos = k.buch.bautagebuchFotos || [];   // T48
      }
    } else {
      const roh = await faktenFuer(abteilungId, spanne);
      buch = fachdatenBuch(roh, spanne, abteilungId);
      maskieren = buch.maskieren;
      buch.verlauf = { eintraege, ausArchiv };
      abschnitte = roh.map((a) => ({ titel: a.titel, anzahl: (a.objekte || []).length }));
    }
    const dok = buchZuDokument(buch, { ...gemeinsam, optionen: { mitVerlauf: !!mitVerlauf, variante: null, fokus: fokus ? { label: fokus } : null } });
    // Décision ⑭ : les petites images DANS la pièce, sur option. La variante
    // client les reçoit aussi (ce sont ses propres Belege) ; la fassung sans
    // montants aussi : une image n'est pas un montant.
    const bilder = mitBildern ? await bilderBlockFuer(buch.anlagen) : null;
    if (bilder) {
      dok.bloecke.push(bilder);
      for (const v of Object.values(varianten)) if (v && Array.isArray(v.bloecke)) v.bloecke.push(bilder);
    } if (mitBildern && varianten.kunde && kundenBautagebuchFotos.length) { const kb = await bilderBlockFuer(kundenBautagebuchFotos); if (kb && Array.isArray(varianten.kunde.bloecke)) varianten.kunde.bloecke.push({ ...kb, titel: "Fotos aus dem Bautagebuch" }); }   // T48 : les photos du Bautagebuch LIBÉRÉES par le bureau, dans les images du client seulement
    const gefallen = leseFehlerListe().filter((f) => f.am >= losAm); if (gefallen.length) throw new Error(`Nicht gelesen: ${gefallen.map((f) => f.key).join(", ")} — ohne diese Daten wird keine Dokumentation erstellt.`);   /* parcours 088-1 (11.11.2026) : une lecture tombée pendant la fabrication (réseau qui répond mal, navigateur « en ligne ») ne devient plus une pièce vide « keine Vorgänge » — refus nommé */ return { dok, abteilung, spanne, eintraege, ausArchiv, abschnitte, maskieren, buch, buchOhneBetraege, varianten, stand, datenstand,
      bilder: bilder ? bilder.bilder.length : 0, bildQuellen: bildbareAnlagen(buch.anlagen).length,
      schwellen: regeln.schwellen, hatBuch: !!buchDef, hatKundenVariante: !!(buchDef && buchDef.varianten.includes("kunde")) };
  },

  /** La pièce qui part chez CE destinataire (décision ③) : le Teamleiter
   *  reçoit la fassung sans montants quand elle existe ; les autres la pièce
   *  entière. Pur, exporté pour le banc. */
  fuerEmpfaenger(r, an) {
    if (!r) return null;
    if (clean(an) === "teamleiter" && r.varianten && r.varianten.ohneBetraege) return r.varianten.ohneBetraege;
    return r.dok;
  },

  // ------------------------------------------------------------
  //  12.09.2026, DÉCISION ⑮ — UNE DOCUMENTATION PRODUITE EST UNE PIÈCE FIGÉE,
  //  NUMÉROTÉE ET VERSIONNÉE. Le registre `state:dokumentationen` (archiv.js)
  //  reconnaît un contenu déjà produit par son empreinte ; sinon il ouvre la
  //  version suivante, nomme ce qui a changé, et dépose le PDF au magasin des
  //  fichiers (la pièce voyage, s'ouvre, se retrouve au Datencenter sous
  //  « Dokumentationen »).
  // ------------------------------------------------------------
  async archivieren({ abteilungId, spanne, dok, fokus = "", variante = "", akteur = null, drole = null, stand = "vorlaeufig", datei = null, jetzt = new Date(), betraege = false } = {}) {
    if (!dok || !dok.titel) throw new Error("Kein Dokument zum Archivieren");
    const abteilung = abteilungVon(abteilungId);
    const altGelesen = normArchiv(await sGet(DOKUMENTATIONEN_KEY, null));
    const erstelltVon = { name: clean(akteur) || "—", rolle: ROLLEN_LABEL[drole] || clean(drole) || "—" }; const { alt, serverNr } = await archivBasisMitServer(altGelesen, { abteilungId, art: spanne.art, schluessel: spanne.schluessel, fokus, variante, dok, erstelltVon, stand, jetzt, betraege });   // LOT G 3, suite (11.11.2026) : le serveur donne le numéro d'une pièce neuve quand nummern_server est EIN ; sinon `alt` = le carnet lu, comme avant
    const { neu, eintrag, archiv } = archivEintragBauen(alt, { abteilungId, art: spanne.art, schluessel: spanne.schluessel, fokus, variante, dok, erstelltVon, stand, jetzt, betraege });
    const dokMitNummer = mitNummer(dok, eintrag);
    if (!neu) return { neu: false, eintrag, dok: dokMitNummer };
    // Le carnet RELU contre notre entrée — la même règle dans la garde d'avant
    // le dépôt et dans la file (plus bas) : `konflikt` (refus), `schon` (la
    // même empreinte est déjà rangée : on rend cette pièce) ou `archiv`.
    const gegenFrisch = (frisch, e) => {
      const r = archivEintragEinfuegen(frisch, { alt, archiv, eintrag: e, serverNr });
      if (!r.konflikt) return { archiv: r.archiv };
      const nochmal = archivEintragBauen(normArchiv(frisch), { abteilungId, art: spanne.art, schluessel: spanne.schluessel, fokus, variante, dok, erstelltVon, stand, jetzt, betraege });
      return nochmal.neu ? { konflikt: r.konflikt } : { schon: nochmal.eintrag };
    };
    const kollision = (grund) => { const e = new Error(KOLLISION_MELDUNG); e.kollision = true; e.grund = grund; return e; };
    // La pièce : le PDF, déposé AVANT que le registre ne le nomme (une entrée
    // qui pointe sur un fichier absent serait pire que pas d'entrée).
    let dateiId = null, dateiName = eintrag.dateiName || dokMitNummer.dateiname || "Josan_Dokumentation.pdf";
    let stueckAbgelegt = null;
    let stueck;   // audit2 restes R6 : le `null` initial n'était jamais lu (écrasé dès la première ligne du try ; le catch pose le sien)
    try {
      // ⑮ : la pièce déposée porte SON numéro. Les octets qu'on nous tend ne
      // valent que si la pièce dessinée le portait déjà ; sinon on redessine
      // depuis la pièce numérotée. (Mesure 197 bis du 12.09 : le Teamleiter
      // recevait et l'archive gardait un PDF sans numéro, pendant que le
      // registre annonçait DOK-2026-LO-0001.)
      stueck = datei && datei.data && nummerVon(dok) ? datei : null;
      if (!stueck) {
        const { pdfDatenUrl } = await import("../../lib/export/pdf.js");
        stueck = await pdfDatenUrl(dokMitNummer);
      }
    } catch (e) {
      console.warn("[dokumentation] Pièce nicht abgelegt", e);
      stueck = null;
    }
    // LAUF 4 · D3 — LA GARDE AVANT LE DÉPÔT. Mesuré au banc (STALE
    // VERSION/CAS, 06.12) : une collision déjà au carnet n'était dite
    // qu'APRÈS le dépôt ; monatArchivieren, erstellen et senden refusés
    // laissaient chacun une ligne neuve au fileindex. Le carnet est relu ici,
    // juste avant le dépôt : refus ou pièce déjà rangée, RIEN n'est déposé.
    // Ce qui arrive PENDANT le dépôt reste à la file (plus bas).
    const vorab = gegenFrisch(await sGet(DOKUMENTATIONEN_KEY, null), eintrag);
    if (vorab.schon) return { neu: false, eintrag: vorab.schon, dok: mitNummer(dok, vorab.schon) };
    if (vorab.konflikt) throw kollision(vorab.konflikt);
    if (stueck) {
      try {
        const { saveFile } = await import("../../lib/files.js");
        dateiId = "doku-" + uid();
        await saveFile(dateiId, { name: stueck.name || dateiName, type: stueck.type || "application/pdf", data: stueck.data });
        dateiName = stueck.name || dateiName;
        stueckAbgelegt = stueck;
      } catch (e) {
        console.warn("[dokumentation] Pièce nicht abgelegt", e);
        dateiId = null;
      }
    }
    const fertig = { ...eintrag, dateiId, dateiName, dateiFehler: dateiId ? null : "Datei nicht abgelegt" };
    // 29.09.2026 — L'ÉCRITURE ENTRE DANS LA FILE DU CARNET. Ce carnet a un
    // second écrivain, la porte des AKTE (projekte/repository.js), qui y
    // monte ses compteurs « akte|… » dans `sSeriell(DOKUMENTATIONEN_KEY)`.
    // Écrire ici hors de cette file, sur la lecture du DÉBUT, laissait dans un
    // même onglet deux pertes possibles : notre écriture tombée entre sa
    // lecture et la sienne disparaissait sous la sienne (la version connue de
    // l'onglet était déjà la nôtre, le CAS passait), et la nôtre faisait
    // reculer son compteur. L'écriture se fait donc dans la file, sur le
    // carnet RELU (`archivEintragEinfuegen`) : ce que les autres ont écrit
    // entre-temps reste. Entre deux appareils, une collision rejoue la
    // lecture au lieu d'échouer. Le seul refus : un numéro ou une version
    // qui a pu être donné entre-temps. Il se dit comme toute collision
    // (§14.3), et rien n'est écrit ni tracé. Le PDF déjà déposé reste au
    // magasin des fichiers lors d'une collision.
    // 05.11.2026 — LE SECOND CLIC REND LA PIÈCE DU PREMIER. Mesuré au banc
    // (LAUF 4, DOUBLE CLICK et STALE VERSION/CAS, 06.12) : deux appels en vol
    // pour le même contenu lisaient tous deux un carnet sans cette pièce et
    // déposaient chacun leur PDF. Les appels de même lignée passent l'un
    // après l'autre dans l'onglet (plus bas) ; et dans la file, le carnet
    // RELU qui porte déjà la même empreinte rend cette pièce (neu:false,
    // comme la reconnaissance du début).
    // AUCUN RETRAIT DE FICHIER SUR CE CHEMIN (décision de coordination,
    // règle du propriétaire « aucune suppression de données sans décision ») :
    // un dépôt que le registre ne nomme pas (second appel d'un autre onglet,
    // vraie collision) reste au magasin et au fileindex ; l'orphelin reste,
    // fileindexZeilenPruefen le signale. Ne pas réintroduire de
    // dateiEntfernen ici sans un mot du propriétaire.
    let schon = null;
    const konflikt = await sSeriell(DOKUMENTATIONEN_KEY, async () => {
      const g = gegenFrisch(await sGet(DOKUMENTATIONEN_KEY, null), fertig);
      if (g.archiv) { await sSet(DOKUMENTATIONEN_KEY, g.archiv); return null; }
      if (g.schon) { schon = g.schon; return null; }
      return g.konflikt;
    });
    if (schon) return { neu: false, eintrag: schon, dok: mitNummer(dok, schon) };
    if (konflikt) throw kollision(konflikt);
    await spure({ aktion: "dokumentation_archiviert", akteur: clean(akteur) || null, rolle: ROLLEN_LABEL[drole] || drole || null,
      ref: fertig.nummer, dateien: dateiId ? [dateiId] : [],
      details: { abteilung: abteilung ? abteilung.label : abteilungId, zeitraum: spanne.label, nummer: fertig.nummer, version: fertig.version,
        unterschied: fertig.unterschied, stand, datei: dateiName, dateiFehler: fertig.dateiFehler } });
    return { neu: true, datei: stueckAbgelegt, eintrag: fertig, dok: dokMitNummer };
  },

  /** Les pièces archivées d'une ou plusieurs Abteilungen, les plus récentes d'abord. */
  async archivListe({ abteilungIds = null, drole = null } = {}) {
    // R33 : sans profil (banc, hors session), la liste entière, comme avant.
    const siehtBetraege = !clean(drole) || siehtLohnJePerson(clean(drole));
    return archivFuer(await sGet(DOKUMENTATIONEN_KEY, null), abteilungIds,
      { siehtBetraege, betraegeRollen: LOHN_JE_PERSON.map((d) => ROLLEN_LABEL[d]).filter(Boolean) });
  },

  /** Décision ⑤ : au Monatsabschluss, le livre du mois de CHAQUE Abteilung se
   *  produit et s'archive de lui-même. Une Abteilung qui échoue est NOMMÉE,
   *  jamais tue ; la clôture n'en dépend pas. */
  async monatArchivieren({ monat, akteur = null, drole = "master", jetzt = new Date() } = {}) {
    const datum = `${String(monat).slice(0, 7)}-01`;
    const archiviert = [], fehler = [];
    for (const a of ABTEILUNGEN) {
      if (BUECHER[a.id] && BUECHER[a.id].zusammengesetzt) continue;
      try {
        const r = await this.zusammenstellen({ abteilungId: a.id, art: "monat", datum, drole: "master", akteur, jetzt });
        const e = await this.archivieren({ abteilungId: a.id, spanne: r.spanne, dok: r.dok, akteur, drole, stand: "endgueltig", jetzt, betraege: !!(r.varianten && r.varianten.ohneBetraege) });
        // 27.10.2026 — Inhaber-QCM « € je Person nur master / chefin / lohn » :
        // le livre du mois avec montants va, au Datencenter, sous « Lohn-
        // abrechnungen » (confidentiel) ; sa fassung SANS montants est archivée
        // à côté, et c'est elle que les autres services y retrouvent. (Le livre
        // fait à la main l'archive déjà à l'envoi au Teamleiter, `senden`.)
        if (r.varianten && r.varianten.ohneBetraege) await this.archivieren({ abteilungId: a.id, spanne: r.spanne, dok: r.varianten.ohneBetraege, variante: "ohneBetraege", akteur, drole, stand: "endgueltig", jetzt });
        archiviert.push({ abteilung: a.label, nummer: e.eintrag.nummer, version: e.eintrag.version, neu: e.neu });
      } catch (e) { fehler.push({ abteilung: a.label, fehler: String((e && e.message) || e).slice(0, 160) }); }
    }
    // 23.09.2026 (Gate Sweep ⑦) — LE SECOND PASSAGE SE NOMME. Le registre
    // n'empile rien (⑮ : `archivieren` reconnaît un contenu déjà rangé à son
    // empreinte et rend la version existante) ; mais la ligne de Verlauf
    // disait « 12 archiviert » à chaque clôture, même quand un mois rouvert
    // puis refermé sans un changement n'avait RIEN rangé de neuf. Doctrine
    // K1690 : le geste qui ne change rien ne disparaît pas du récit, il se
    // NOMME — `unveraendert` quand chaque livre était déjà au registre, et le
    // compte de ce qui est vraiment entré.
    const neuAbgelegt = archiviert.filter((x) => x.neu).length;
    const unveraendert = !fehler.length && archiviert.every((x) => x.neu === false);
    await spure({ aktion: "dokumentation_monat_archiviert", akteur: clean(akteur) || null, rolle: ROLLEN_LABEL[drole] || drole || null,
      ref: `dokumentation|monat|${String(monat).slice(0, 7)}`, details: { archiviert: archiviert.length, neu: neuAbgelegt, unveraendert, fehler, nummern: archiviert.map((x) => x.nummer) } });
    return { archiviert, fehler, unveraendert };
  },

  // 12.09.2026 — la porte « Mein Buch » est RETIRÉE : ordre de Proprietaire, la
  // documentation d'un homme ne se lit plus chez lui mais chez le Teamleiter,
  // l'Administrator et la Geschäftsführung (Abteilung « Mitarbeiter-Chronik »).
  /** Assemble ET journalise — l'acte que le bouton « Erstellen » accomplit.
   *  12.09.2026 (⑮) : et il ARCHIVE — le numéro et la version entrent dans le Kopf de la pièce. */
  async erstellen(args) {
    // S115-7 : la piece REMISE est celle qui a ete LUE (Wortlaut 191). Quand
    // l'ecran a deja assemble l'apercu, c'est CE document-la qu'on numerote,
    // qu'on journalise et qu'on rend ; reassembler ici ferait partir une piece
    // que personne n'a vue, si les donnees ont bouge entre la lecture et le
    // clic. La copie est deliberee : l'objet de l'appelant n'est pas mute.
    const vor = args && args.vorbereitet;
    const r = vor
      ? { ...vor, varianten: { ...(vor.varianten || {}) } }
      : await this.zusammenstellen(args);
    try {
      const a = await this.archivieren({ abteilungId: r.abteilung.id, spanne: r.spanne, dok: r.dok, fokus: clean(args && args.fokus), variante: (clean(args && args.drole) && !siehtLohnJePerson(clean(args.drole)) && BUECHER[r.abteilung.id] && BUECHER[r.abteilung.id].zusammengesetzt) ? "ohneBetraege" : "",   /* S-CHANTIER-11 : la Fassung sans montants a sa propre lignée (comme senden) — plus de 2ᵉ « Version 1 » ni de 42501 */
        akteur: args && args.akteur, drole: args && args.drole, stand: r.stand, jetzt: (args && args.jetzt) || new Date(),
        betraege: !!(r.varianten && r.varianten.ohneBetraege) });   // R33
      r.dok = a.dok; r.archiv = a.eintrag; r.archivNeu = a.neu;
    } catch (e) { console.warn("[dokumentation] Archiv", e); r.archivFehler = String((e && e.message) || e); }
    // 16.10.2026 · BUGS-947 S117-8 — LES DEUX ARCHIVAGES PARTAGEAIENT UN SEUL
    // `try`. Une chute sur la variante client posait `archivFehler` alors que
    // la pièce PRINCIPALE était déjà numérotée et `r.archiv` déjà rempli :
    // l'écran annonçait un échec d'archivage pour une pièce bien rangée, et
    // la variante client restait sans numéro sans que son propre motif soit
    // nommé. Deux pièces, deux registres, deux motifs (K0).
    if (r.varianten && r.varianten.kunde) {
      try {
        const k = await this.archivieren({ abteilungId: r.abteilung.id, spanne: r.spanne, dok: r.varianten.kunde, fokus: clean(args && args.fokus), variante: "kunde",
          akteur: args && args.akteur, drole: args && args.drole, stand: r.stand, jetzt: (args && args.jetzt) || new Date() });
        r.varianten.kunde = k.dok; r.archivKunde = k.eintrag;
      } catch (e) { console.warn("[dokumentation] Archiv Kunde", e); r.archivKundeFehler = String((e && e.message) || e); }
    }
    // 23.09.2026 (Gate Sweep ⑦) — LE MÊME LIVRE, PRODUIT DEUX FOIS, SE NOMME.
    // Le second clic sur « Erstellen » ne crée pas de seconde version : le
    // registre reconnaît l'empreinte et rend la pièce déjà numérotée
    // (`archivNeu: false`, banc ⑮). Il ne faut pas pour autant TAIRE le
    // geste : chaque « Erstellen » remet la pièce entre les mains de
    // quelqu'un (téléchargement, envoi), et c'est ce que la ligne raconte.
    // Doctrine K1690 : nommé, pas effacé — `unveraendert` dit que la pièce
    // remise est celle que le registre portait déjà.
    const unveraendert = r.archivNeu === false;
    await spure({
      aktion: "dokumentation_erstellt",
      akteur: clean(args && args.akteur) || null,
      rolle: DROLE_LABEL[args && args.drole] || (args && args.drole) || null,
      ref: `${r.abteilung.id}|${r.spanne.art}|${r.spanne.schluessel}`,
      details: {
        abteilung: r.abteilung.label, zeitraum: r.spanne.label,
        von: r.spanne.von, bis: r.spanne.bis,
        vorgaenge: r.eintraege.length, ausArchiv: r.ausArchiv,
        datensaetze: r.abschnitte.reduce((s, a) => s + (a.anzahl != null ? Number(a.anzahl) || 0 : (a.objekte || []).length), 0),
        datei: r.dok.dateiname,
        unveraendert,
      },
    });
    return r;
  },

  /**
   *  L'envoi — « envoyée à la Chefin, au Teamleiter ou au Master ».
   *
   *  La pièce est DÉPOSÉE d'abord (`saveFile`, magasin `file:<id>` + ligne
   *  d'index), la cloche part ensuite avec `dateien: [id]`, et le journal
   *  garde l'acte. L'ordre n'est pas indifférent : une cloche qui annonce une
   *  pièce que personne ne peut ouvrir est pire que pas de cloche (n°158, et
   *  la garde de `saveFile` qui relit le binaire avant de rendre la main).
   *
   *  `datei` = ce que `prepFile`/le moteur PDF a produit : `{ name, type, data }`
   *  où `data` est une data-URL.
   */
  async senden({ abteilungId, spanne, an, datei, akteur = null, drole = null,
    // 16.10.2026 · BUGS-947 S118-1 — `variante` n'a plus de defaut "". L'ecran
    // la passe TOUJOURS, "" comprise, pour dire « la fassung complete » ; avec
    // un defaut "" on ne pouvait pas distinguer ce choix d'un appelant muet, et
    // le repli par expression reguliere (plus bas) s'appliquait a un choix
    // DEJA fait. Un appelant qui ne dit rien laisse `undefined` et garde le
    // repli ; celui qui dit "" est cru.
    schreibRechte = null, hinweis = "", dok = null, fokus = "", variante,
    clientRequestId = null, betraege = false } = {}) {
    const fehler = dokuFehler(drole, abteilungId, schreibRechte);
    if (fehler) throw new Error(fehler);
    const ziel = empfaengerVon(an);
    if (!ziel) throw new Error("Empfänger fehlt — Geschäftsführung, Teamleiter oder Administrator");
    if (!datei || !datei.data) throw new Error("Kein Dokument zum Senden"); { const geldSperre = dokuGeldSperre({ abteilungId, an, variante }); if (geldSperre) throw new Error(geldSperre); }   // LOT J 11.11 (F2) : geld_sicht.doku EIN → un Geld-Buch sans Fassung « ohne Beträge » ne part pas vers un destinataire sans montants
    const abteilung = abteilungVon(abteilungId);
    const sp = spanne || periodeSpanne({});
    const titel = `Dokumentation ${abteilung.label} — ${sp.label || sp.schluessel}`;
    const { notificationsRepository } = await import("../notifications/repository.js");
    // 23.09.2026 (Gate Sweep ⑦) — UN ENVOI, UNE CLOCHE, MÊME SI LE BOUTON
    // PART DEUX FOIS. Le second départ du même envoi — double clic, rejeu
    // après une coupure — redéposait la pièce (un second `file:<id>`),
    // refaisait sonner la Geschäftsführung pour la même documentation, et le
    // Verlauf portait deux `dokumentation_gesendet`. Deux envois délibérés
    // restent deux envois : on ne reconnaît pas le doublon au contenu, mais à
    // la CLEF DE L'APPELANT (`clientRequestId`, comme kraftstoff et notation),
    // frappée par l'écran pour CET envoi. La cloche porte un id qui en
    // dérive ; si elle est déjà posée chez ce destinataire, pour cette même
    // pièce, la porte rend l'envoi déjà fait.
    const ruf = clean(clientRequestId) || null;
    const glockeId = ruf ? `dokumentation-gesendet:${ruf}:${ziel.an}` : null;
    const schon = glockeId
      ? (((await notificationsRepository.meldungenVomTyp(["dokumentation"]).catch(() => [])) || [])
        .find((m) => m && m.id === glockeId && m.titel === titel) || null)
      : null;
    if (schon) return { dateiId: (Array.isArray(schon.dateien) && schon.dateien[0]) || null,
      an: ziel, meldung: schon, titel, archiv: null, schon: true };
    // 12.09.2026 (⑮) : la pièce envoyée est archivée sous son numéro — avec la
    // fassung reçue (le Teamleiter reçoit celle sans montants, décision ③).
    let archivEintrag = null;
    // 16.10.2026 · BUGS-947 S118-1 — UNE PIECE PARTAIT SANS NUMERO, SANS
    // REGISTRE ET SANS UN MOT. La chute de `archivieren` n'etait qu'un
    // `console.warn` : l'envoi continuait, rendait `archiv: null`, et l'ecran
    // annoncait « gesendet » comme pour un envoi complet. La decision ⑮ dit
    // que la piece envoyee EST archivee sous son numero : sans lui, la piece
    // que le destinataire ouvre n'est rattachable a rien, et personne ne
    // l'apprend. On ne bloque pas l'envoi — il peut etre urgent, et refuser
    // d'envoyer parce que le registre est tombe serait pire — mais la chute
    // VOYAGE avec le resultat, et l'ecran la dit.
    let archivFehler = null;
    if (dok && dok.titel) {
      try {
        const a = await this.archivieren({ abteilungId, spanne: sp, dok, fokus,
          variante: variante !== undefined ? variante
            : (clean(an) === "teamleiter" && /ohne Beträge|Fassung ohne/i.test(JSON.stringify(dok.bloecke && dok.bloecke.slice(0, 3))) ? "ohneBetraege" : ""),
          akteur, drole, stand: "vorlaeufig", datei, jetzt: new Date(), betraege: !!betraege && variante !== "ohneBetraege" });
        archivEintrag = a.eintrag;
        // ⑮ : le PDF tendu par l'appelant a pu être dessiné AVANT que l'archive
        // ne donne son numéro (c'est le cas de la fassung sans montants,
        // décision ③, que l'écran dessine après `erstellen`). On le redessine
        // alors depuis la pièce numérotée : un numéro qui n'existe que dans le
        // registre ne prouve rien sur la pièce que le destinataire ouvre.
        if (a.dok && !nummerVon(dok) && nummerVon(a.dok)) {
          // L'archive vient de dessiner la pièce numérotée : on envoie CES
          // octets-là, pour que la pièce reçue et la pièce archivée soient la
          // même. Si elle n'en avait pas à rendre (contenu déjà connu), on la
          // redessine ici.
          if (a.datei && a.datei.data) datei = a.datei;
          else {
            const { pdfDatenUrl } = await import("../../lib/export/pdf.js");
            const neuGezeichnet = await pdfDatenUrl(a.dok);
            if (neuGezeichnet && neuGezeichnet.data) datei = neuGezeichnet;
          }
        }
      } catch (e) {
        console.warn("[dokumentation] Archiv beim Senden", e);
        archivFehler = clean(e && e.message) || "unbekannt";   // S118-1
      }
    }

    const { saveFile } = await import("../../lib/files.js");
    const dateiId = "doku-" + uid();
    await saveFile(dateiId, {
      name: datei.name || dokuDateiname({ abteilungId, spanne: sp }),
      type: datei.type || "application/pdf",
      data: datei.data,
    });

    let meldungFehler = null; const meldung = await notificationsRepository.sende({
      ...(glockeId ? { id: glockeId } : {}),
      an: ziel.an, typ: "dokumentation", prioritaet: "info",
      titel,
      text: `${clean(akteur) || DROLE_LABEL[drole] || "Disposition"} hat die Dokumentation der `
        + `Abteilung ${abteilung.label} für den Zeitraum ${sp.label || sp.schluessel} gesendet.`
        + (clean(hinweis) ? ` — ${clean(hinweis)}` : ""),
      // La pièce voyage avec l'avis : c'est `dateien` que la cloche ouvre.
      dateien: [dateiId],
      dateiName: datei.name || null,
      ziel: { view: "datencenter" },
    }).catch((e) => { console.warn("[dokumentation] Glocke beim Senden", e); meldungFehler = clean(e && e.message) || "unbekannt"; return null; });   // A5 (23.12.2026) : la pièce est déposée ; la cloche tombée se DIT, elle ne perd pas l'envoi

    await spure({
      aktion: "dokumentation_gesendet",
      akteur: clean(akteur) || null,
      rolle: DROLE_LABEL[drole] || drole || null,
      ref: `${abteilung.id}|${sp.art}|${sp.schluessel}`,
      dateien: [dateiId],
      details: {
        abteilung: abteilung.label, zeitraum: sp.label,
        an: ziel.label, empfaenger: ziel.an,
        datei: datei.name || null, meldung: (meldung && meldung.id) || null, ...(meldungFehler ? { meldungFehler } : {}),
      },
    });
    return { dateiId, an: ziel, meldung, titel, archiv: archivEintrag,
      ...(archivFehler ? { archivFehler } : {}), ...(meldungFehler ? { meldungFehler } : {}) };   // S118-1
  },

  // ------------------------------------------------------------
  //  12.09.2026, DÉCISION ⑭ — « MIT BELEGEN » : le PDF du livre, puis chaque
  //  Beleg nommé dans « Anlagen », dans une archive avec son inventaire. Le
  //  même écrivain ZIP que les Postfächer ; une pièce dont le binaire a
  //  disparu reste au verzeichnis avec sa raison, jamais comme un fichier vide.
  // ------------------------------------------------------------
  async archivMitBelegen({ dok, anlagen = [], akteur = null, drole = null, jetzt = new Date() } = {}) {
    if (!dok || !dok.titel) throw new Error("Kein Dokument für das Archiv");
    const { getFile } = await import("../../lib/files.js");
    const { zipBauen, dataUrlBytes, VERZEICHNIS_FEHLT_DATEI, verzeichnisFehltBytes } = await import("./zip.js");
    const { pdfBytes } = await import("../../lib/export/pdf.js");
    const gesehen = new Set();
    const dateien = {};
    const zeilen = [];
    let fehlend = 0;
    const basis = String(dok.dateiname || "Josan_Dokumentation.pdf").replace(/\.pdf$/i, "");
    dateien[archivName(basis + ".pdf", 0, gesehen)] = await pdfBytes(dok);
    const vus = new Set(); for (const [i, a] of leer(anlagen).entries()) { if (a && a.dateiId && vus.has(a.dateiId)) continue; if (a && a.dateiId) vus.add(a.dateiId);   // audit n°16 (11.11.2026) : deux Anlagen au même `dateiId` — le Beleg entre UNE fois dans le ZIP et dans son index
      const rang = i + 1;
      let bin = null;
      let name = clean(a && a.name) || "";
      try {
        const f = a && a.dateiId ? await getFile(a.dateiId) : null;
        if (f && f.data) { bin = dataUrlBytes(f.data); name = name || clean(f.name); }
      } catch (e) { console.warn("[dokumentation] Beleg", e); }
      const eintrag = { datei: name || `Datei-${rang}`, art: clean(a && a.art), datum: (a && a.datum) || null, wer: clean(a && a.wer), notiz: clean(a && a.objekt) };
      if (bin && bin.length) dateien[archivName(eintrag.datei, rang, gesehen)] = bin;
      else { fehlend += 1; eintrag.notiz = [eintrag.notiz, "Datei nicht mehr im Speicher — nur als Eintrag geführt"].filter(Boolean).join(" · "); }
      zeilen.push(eintrag);
    }
    const verzeichnis = postfachVerzeichnis({ art: "dokumentation", titel: dok.titel, stuecke: zeilen,
      erstelltVon: { name: clean(akteur) || "—", rolle: ROLLEN_LABEL[drole] || drole || "—" } });
    // 16.10.2026 · BUGS-947 S118-2 — L'INVENTAIRE S'ÉCRIVAIT SOUS UN NOM NU.
    // La pièce principale se nomme `archivName(basis + ".pdf", 0, gesehen)`,
    // soit `000_<basis>.pdf` : un `dok.dateiname` valant exactement
    // « Inhaltsverzeichnis.pdf » aurait donné le MÊME nom, et l'inventaire
    // aurait écrasé le PDF du livre dans le ZIP — silencieusement, puisqu'un
    // objet n'a qu'une clef par nom. Les noms générés ne prennent jamais
    // cette forme aujourd'hui ; c'est une garde, et elle ne coûte rien : le
    // même `gesehen` qui dédoublonne les Belege s'en charge.
    let verzeichnisFehlt = null; try { dateien[archivName("Inhaltsverzeichnis.pdf", 0, gesehen)] = await pdfBytes(verzeichnis); } catch (e) { verzeichnisFehlt = clean(e && e.message) || "unbekannt"; dateien[archivName(VERZEICHNIS_FEHLT_DATEI, 0, gesehen)] = verzeichnisFehltBytes(verzeichnisFehlt, jetzt); console.warn("[dokumentation] Verzeichnis-PDF", e); }   // SIM5 X05 : voir zip.js#verzeichnisFehltBytes
    const { daten, motor } = await zipBauen(dateien, jetzt);
    const name = basis + "_mit-Belegen.zip";
    await spure({ aktion: "dokumentation_mit_belegen", akteur: clean(akteur) || null, rolle: ROLLEN_LABEL[drole] || drole || null,
      ref: basis, details: { belege: zeilen.length, fehlend, motor, datei: name, verzeichnisFehlt } });
    return { daten, name, motor, anzahl: Object.keys(dateien).length, fehlend, verzeichnis, verzeichnisFehlt };
  },

  // ------------------------------------------------------------
  //  LES POSTFÄCHER, TÉLÉCHARGEABLES.
  //
  //  `stuecke` = [{ dateiId, datei, art, datum, wer, notiz }] — l'écran les
  //  apporte, parce que c'est lui qui sait ce que SON Postfach contient. La
  //  porte relit les binaires, fabrique l'archive, et NOMME ce qui manque :
  //  une pièce dont le binaire a disparu apparaît dans le verzeichnis avec
  //  sa raison, jamais comme un fichier vide.
  // ------------------------------------------------------------
  async postfachArchiv({ art = "baustelle", titel = "", stuecke = [],
    akteur = null, drole = null, jetzt = new Date() } = {}) {
    const { getFile } = await import("../../lib/files.js");
    const { zipBauen, dataUrlBytes, VERZEICHNIS_FEHLT_DATEI, verzeichnisFehltBytes } = await import("./zip.js");
    const gesehen = new Set();
    const dateien = {};
    const zeilen = [];
    let fehlend = 0;

    for (const [i, s] of leer(stuecke).entries()) {
      const rang = i + 1;
      let bin = null;
      let name = clean(s && (s.datei || s.name)) || "";
      try {
        const f = s && s.dateiId ? await getFile(s.dateiId) : null;
        if (f && f.data) { bin = dataUrlBytes(f.data); name = name || clean(f.name); }
      } catch (e) { console.warn("[dokumentation] Postfach-Datei", e); }
      const eintrag = {
        datei: name || `Datei-${rang}`, art: clean(s && s.art), datum: (s && s.datum) || null,
        wer: clean(s && s.wer), notiz: clean(s && s.notiz),
      };
      if (bin && bin.length) {
        dateien[archivName(eintrag.datei, rang, gesehen)] = bin;
      } else {
        fehlend += 1;
        eintrag.notiz = [eintrag.notiz, "Datei nicht mehr im Speicher — nur als Eintrag geführt"]
          .filter(Boolean).join(" · ");
      }
      zeilen.push(eintrag);
    }

    // Le verzeichnis part AVEC l'archive, en PDF : sans lui, trente photos
    // numérotées ne sont pas un dossier.
    const verzeichnis = postfachVerzeichnis({
      art, titel, stuecke: zeilen,
      erstelltVon: { name: clean(akteur) || "—", rolle: DROLE_LABEL[drole] || drole || "—" },
    });
    let verzeichnisFehlt = null;   // SIM5 X05 — le `if (roh)` d'ici etait MORT : `pdfBytes` rend
    try {                          // toujours un Uint8Array (pdf.js:362-365) ou LEVE. La silence
      const { pdfBytes } = await import("../../lib/export/pdf.js");   // etait dans le catch.
      dateien[archivName("Inhaltsverzeichnis.pdf", 0, gesehen)] = await pdfBytes(verzeichnis);
    } catch (e) { verzeichnisFehlt = clean(e && e.message) || "unbekannt"; dateien[archivName(VERZEICHNIS_FEHLT_DATEI, 0, gesehen)] = verzeichnisFehltBytes(verzeichnisFehlt, jetzt); console.warn("[dokumentation] Verzeichnis-PDF", e); }

    const { daten, motor } = await zipBauen(dateien, jetzt);
    const name = `Josan_Postfach_${art === "fahrzeug" ? "Fahrzeug" : "Baustelle"}_`
      + (clean(titel).replace(/[^\p{L}\p{N}_.-]+/gu, "-") || "Dossier") + "_" + isoDay(jetzt) + ".zip";

    await spure({
      aktion: "postfach_heruntergeladen",
      akteur: clean(akteur) || null, rolle: DROLE_LABEL[drole] || drole || null,
      ref: `${art}|${clean(titel)}`,
      details: { art, titel: clean(titel), stuecke: zeilen.length, fehlend, motor, datei: name, verzeichnisFehlt },
    });
    return { daten, name, motor, anzahl: Object.keys(dateien).length, fehlend, verzeichnis, verzeichnisFehlt };
  },
};
// 05.11.2026 — LE SECOND CLIC ATTEND LE PREMIER, DANS LE MÊME ONGLET.
// Mesuré au banc (LAUF 4, DOUBLE CLICK, 06.12) : deux `archivieren` en vol
// pour la même lignée lisaient tous deux un carnet sans la pièce et
// déposaient chacun un PDF ; deux `senden` en vol avec la même clef de
// l'appelant ne trouvaient ni l'un ni l'autre la cloche, et déposaient
// chacun leur fichier. La fiche promet pourtant « une seule pièce pour deux
// clics » (reconnaissance de l'empreinte, resp. de la cloche). Les appels de
// MÊME clef passent donc l'un après l'autre : le second relit ce que le
// premier a rangé et rend la pièce (neu:false) ou l'envoi (schon:true) déjà
// faits. Entre deux onglets, c'est la file du carnet qui tranche (plus haut).
const ZUGLEICH = new Map();
function nacheinander(schluessel, fn) {
  const vor = ZUGLEICH.get(schluessel) || Promise.resolve();
  const lauf = vor.then(fn, fn);
  const kette = lauf.then(() => {}, () => {});
  ZUGLEICH.set(schluessel, kette);
  kette.then(() => { if (ZUGLEICH.get(schluessel) === kette) ZUGLEICH.delete(schluessel); });
  return lauf;
}
for (const [name, schluesselVon] of [
  ["archivieren", (a) => (a && a.spanne ? "archiv|" + archivSchluessel({ abteilungId: a.abteilungId, art: a.spanne.art, schluessel: a.spanne.schluessel, fokus: a.fokus || "", variante: a.variante || "" }) : null)],
  ["senden", (a) => (a && clean(a.clientRequestId) ? "senden|" + clean(a.clientRequestId) + "|" + clean(a.an) : null)],  // PIÈGE : clean(an) vaut ziel.an tant qu'empfaengerVon (logic.js) compare l'id à l'identique ; si elle normalise un jour (casse, espaces, alias), aligner CETTE clé dans le même commit.
]) {
  const roh = _dokumentationRepositoryRoh[name];
  _dokumentationRepositoryRoh[name] = async function (a) { const k = schluesselVon(a); return k ? nacheinander(k, () => roh.call(this, a)) : roh.call(this, a); };
}
// 17.09.2026 — domaine `dokumentation`, celui du 11.09 : « CHAQUE Abteilung
// doit pouvoir telecharger une documentation ». Les quatorze profils y sont ;
// ce que la garde arrete, c'est le profil a qui la Geschaeftsfuehrung
// RETIRE ce droit au tableau des Stammdaten — la porte le sait aussitot.
export const dokumentationRepository = mitWache(_dokumentationRepositoryRoh, torWache("dokumentation"), { nurLesen: ["archivListe", "fuerEmpfaenger", "regelnLesen", "zusammenstellen"] });


/** Alias de banc (décision ⑭) : mesurer la règle sans passer par l'écran. */
export const bilderBlockFuerTest = bilderBlockFuer;
/** Alias de banc (K4-NOTATION-BAU, 30.10.2026) : les LECTEURS d'une Abteilung
 *  mesurés sans l'écran — le banc quelle-fehlt-lesematrix lit `notation` tel
 *  que le livre le reçoit (Einsatzleitung, Koordination). */
export const LESER_FUER_TEST = LESER;

// ============================================================
//  S-CHANTIER pd-08 (b) (12.11.2026, M1.ba-13) — LE LIVRE COMPOSÉ LIT CHAQUE SEMAINE DU PLAN UNE FOIS.
//  L'Unternehmensbuch (et la Mitarbeiter-Chronik) se compose Abteilung après Abteilung (`zusammenstellen`,
//  `teilVon`) ; chaque livre relisait par `wochenLesen` les semaines de SA période — les mêmes semaines,
//  relues d'Abteilung en Abteilung. Pendant la composition d'un livre composé, `wochenLesen` passe par une
//  mémoire { tag → semaine } : une semaine lue pour une Abteilung est rendue telle quelle aux suivantes,
//  seules les semaines encore absentes partent (par lots de 60, la même porte groupée). Chaque livre reçoit
//  EXACTEMENT les semaines de sa période, comme avant ; une semaine illisible reste absente, comme avant.
//  La mémoire vit le temps d'une composition (`mitWochenMerk` la pose et la retire, finally).
//  En fin de fichier : ce fichier est cité par numéro de ligne.
// ============================================================
let _wochenMerk = null;
function wochenMerkAktiv() { return _wochenMerk; }
async function mitWochenMerk(merk, fn) {
  const vorher = _wochenMerk; _wochenMerk = merk;
  try { return await fn(); } finally { _wochenMerk = vorher; }
}
async function wochenMerkFuellen(merk, tags, gruppe) {
  const fehlen = tags.filter((t) => !merk.has(t));
  for (let i = 0; i < fehlen.length; i += 60) {
    const teil = fehlen.slice(i, i + 60);
    const r = await gruppe(teil, { basis: false }).catch(() => []);
    teil.forEach((t, j) => merk.set(t, (Array.isArray(r) && r[j]) || null));
  }
}
