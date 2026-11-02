// ============================================================
//  31.10.2026 · B-13 (K1E-17) — DAS AZK-GELD DES MONATS, JE MITARBEITER, FÜR
//  DEN LOHN-MONAT UND DATEV, UND DAS BEZAHLBARE GUTHABEN FÜR DEN NACHWEIS.
//
//  Dieselbe Rechnung wie der Nachweis (`nachweisMonat` → `azk.auszahlung`),
//  keine zweite Arithmetik, und mit der ECHTEN Kette : Vormonat aus
//  `azkVormonatAuto`, bezahlbares Guthaben aus dem Journal
//  (`azkGuthabenAusJournal`) — wie Nachweis-Schirm und PDF-Serie. Eine Zahl,
//  zwei Leser (Delta zu ROT K1-PRÜFER-R6 #43 6540168103, B1).
//  Nur wenn „AZK-Abbau wird bezahlt“ EIN ist und der Monat ab dem Stichtag
//  beginnt ; sonst leere Karte, keine Rechnung.
//
//  Eigene Datei, weil `nachweis.js` und `LohnBereich.jsx` in docs/ mit
//  Zeilennummern zitiert werden (sim5-stundenprotag ⑩) : dort wird ersetzt,
//  nie eingefügt.
// ============================================================
import { nachweisMonat, nachweisAufteilung, ohneEigenenSollFuer, azkVormonatAuto, azkJournalFuer, istBueroKategorie, kategorienAusDaten } from "./nachweis.js";
import { azkEinstellungenFuer } from "./azkEinstellungenRegel.js";
import { azkAuszahlungGilt, azkAuszahlungEinstellungen, azkBrauchtGuthaben, azkGuthabenAusJournal } from "./azkAuszahlungRegel.js";
import { namensSchluessel } from "../../lib/format.js";
import { baustellenPersonal } from "../../lib/einsatzbereich.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Das bezahlbare Guthaben vor dem Abbau des Monats (Stunden), mit denselben
 *  Quellen wie `azkVormonatAuto` / `azkJournalFuer` ; `null`, wenn die Rechnung
 *  es nicht braucht (Abbau nicht bezahlt, „auch ohne Guthaben“, vor dem Stichtag). */
export function azkGuthabenBezahlbarFuer({ monat, name, sd, einsaetze = [], kategorienVon = () => [], merk = {}, maId = null,
  ist = {}, bereich = null, sollStunden = null, azkKorrekturen = null, azkEinstellungen = null } = {}) {
  if (!azkBrauchtGuthaben(sd, monat)) return null;
  const journal = azkJournalFuer({ name, sd, einsaetze, kategorienVon, merk, maId, bisMonat: monat, bereich, sollStunden, ist, azkKorrekturen, azkEinstellungen });
  return azkGuthabenAusJournal(journal, monat, sd);
}

/** Für den Nachweis-Schirm (NachweisTab) : dieselben Quellen wie seine Kette
 *  (`azkVormonatAuto`, Journal), die Kategorien je Monat wie dort gebaut. */
export function azkGuthabenBezahlbarSchirm({ monat, ma, sd, einsaetze = [], ist = {}, merk = {}, bereich = null, nurBuero = false,
  sollStunden = null, azkEinstellungen = null, azkKorrekturen = null, antraege = [], schulungen = [], buero = [] } = {}) {
  if (!ma || !azkBrauchtGuthaben(sd, monat)) return null;
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const kategorienVon = (m) => {
    const alle = kategorienAusDaten({ monat: m, ma, antraege, schulungen, buero, feiertage, einsaetze, sd });
    return bereich !== "buero" ? alle.filter((k) => !istBueroKategorie(k)) : (nurBuero ? alle : alle.filter(istBueroKategorie));
  };
  return azkGuthabenBezahlbarFuer({ monat, name: ma.name, sd, einsaetze, kategorienVon, merk, maId: ma.id, ist, bereich, sollStunden, azkKorrekturen, azkEinstellungen });
}

/** Map namensSchluessel(name) → { abbauStunden, abbauEuro, betrag }.
 *  `kategorienJeMaFuer(monat)` : die Karte des Schirms je Monat (Schlüssel →
 *  Kategorien) ; `merk` (state:nachweis) und `azkKorrekturen` (alle) für die
 *  Kette ; `personal` : die Mitarbeiter des Schirms (ohne Angabe alle). */
export function azkAuszahlungJeMa({ monat, sd, einsaetze = [], kategorienJeMaFuer = () => new Map(), ist = {}, befund = null,
  azkEinstellungen = null, azkKorrekturen = null, merk = {}, personal = null } = {}) {   // B-13 Folge-3 : `bueroSollVon` entfällt mit dem Büro-Teil (niemand reichte es)
  const out = new Map();
  if (!monat || !azkAuszahlungGilt(sd, monat) || !azkAuszahlungEinstellungen(sd).abbauBezahlt) return out;
  const katsVon = (m, key) => { const k = kategorienJeMaFuer(m); return (k instanceof Map ? k.get(key) : null) || []; };
  for (const ma of personal || (sd && sd.mitarbeiter) || []) {
    if (!ma || !ma.name) continue;
    const key = namensSchluessel(ma.name);
    const auf = nachweisAufteilung({ monat, name: ma.name, kategorien: katsVon(monat, key), einsaetze });
    const teile = [];
    if (!auf.nurBuero) teile.push({ bereich: "baustelle", einsaetze, kategorien: auf.baustelleKategorien, soll: null });
    // B-13 Folge-3 (Inhaber 31.10. ~09:05Z « l'AZK est évalué seulement pour le personnel du baustelle ») : der Büro-Teil zählt nicht — kein Teil „buero“ mehr (nachweis.js bewertet ihn auch nicht).
    let summe = null;
    for (const t of teile) {
      const ein = azkEinstellungenFuer(azkEinstellungen, { maId: ma.id, bereich: t.bereich });
      const ohneSoll = ohneEigenenSollFuer(t.bereich, t.soll);
      // Schnell : ohne Abbau im Monat gibt es nichts zu bezahlen — die Kette läuft nicht.
      const probe = nachweisMonat({ monat, name: ma.name, sd, einsaetze: t.einsaetze, kategorien: t.kategorien, ist, befund, sollStunden: t.soll, azkEinstellungen: ein, ohneEigenenSoll: ohneSoll });
      if (!(probe.azk && probe.azk.abbau > 0)) continue;
      const kor = (Array.isArray(azkKorrekturen) ? azkKorrekturen : []).filter((k) => k && String(k.maId) === String(ma.id) && ((k.bereich === "buero") === (t.bereich === "buero")));
      const kategorienVon = (m) => { const alle = katsVon(m, key); return t.bereich === "buero" ? (auf.nurBuero ? alle : alle.filter(istBueroKategorie)) : alle.filter((k) => !istBueroKategorie(k)); };
      const quellen = { name: ma.name, sd, einsaetze: t.einsaetze, kategorienVon, merk: merk || {}, maId: ma.id, ist, bereich: t.bereich, sollStunden: t.soll, azkKorrekturen: kor, azkEinstellungen: ein };
      const azkVormonat = azkVormonatAuto({ monat, ...quellen });
      const azkGuthabenBezahlbar = azkGuthabenBezahlbarFuer({ monat, ...quellen });
      const n = nachweisMonat({ monat, name: ma.name, sd, einsaetze: t.einsaetze, kategorien: t.kategorien, azkVormonat, azkGuthabenBezahlbar,
        ist, befund, sollStunden: t.soll, azkKorrekturen: kor, azkEinstellungen: ein, ohneEigenenSoll: ohneSoll });
      const a = n.azk && n.azk.auszahlung;
      if (!a || !(a.betrag > 0)) continue;
      summe = summe || { abbauStunden: 0, abbauEuro: 0, betrag: 0 };
      for (const k of Object.keys(summe)) summe[k] = R2(summe[k] + (+a[k] || 0));
    }
    if (summe && summe.betrag) out.set(key, summe);
  }
  return out;
}

/** Wie `kategorienJeMaBauer` (LohnBereich.jsx) : eine Karte je Monat, einmal
 *  gerechnet. Für den Lohn-Monat : nur das Baustellen-Personal (EXT-15). */
export function azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist = {}, befund = null, azkEinstellungen = [], azkKorrekturen = [], merk = {} }) {
  const jeMonat = new Map();
  return (monat) => {
    if (!jeMonat.has(monat)) jeMonat.set(monat, azkAuszahlungJeMa({ monat, sd, einsaetze, kategorienJeMaFuer, ist, befund,
      azkEinstellungen, azkKorrekturen, merk, personal: baustellenPersonal((sd && sd.mitarbeiter) || []) }));
    return jeMonat.get(monat);
  };
}

/*  31.10.2026 · B-13 Folge (r363.6) — DIESELBE ZAHL FÜR LOHN › BÜRO UND DIE
 *  STATISTIK. Beide lesen `azkAuszahlungBauer` (wie Lohn-Monat und DATEV),
 *  mit denselben Kategorien je Monat wie `kategorienJeMaBauer`
 *  (LohnBereich.jsx — dort in docs zitiert, daher hier gespiegelt ; der Bank
 *  `b13-folge` prüft, dass beide dieselbe Karte geben). */
export function azkKategorienJeMaBauer({ antraege = null, schulungen = [], sd, einsaetze = [] } = {}) {
  const jeMonat = new Map();
  return (monat) => {
    if (jeMonat.has(monat)) return jeMonat.get(monat);
    const map = new Map();
    const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
    for (const ma of baustellenPersonal((sd && sd.mitarbeiter) || [])) {
      const kats = kategorienAusDaten({ monat, ma, antraege: antraege || [], schulungen: schulungen || [], feiertage, einsaetze, sd });
      if (kats.length) map.set(namensSchluessel(ma.name), kats);
    }
    jeMonat.set(monat, map);
    return map;
  };
}

/** Das AZK-Geld (Abbau bezahlt) über mehrere Monate — die Summe der Zeilen,
 *  die Lohn-Monat setzt (`A.azkAuszahlung = geldLinie(abbauEuro)`, logic.js)
 *  und DATEV als Lohnart 1007 schreibt. `fuer` = `azkAuszahlungBauer(...)`.
 *  Rend `{ betrag, abbauStunden, jeMonat }` (Euro, Stunden). */
export function azkAuszahlungSumme(fuer, monate = []) {
  let ct = 0, st = 0; const jeMonat = {};
  for (const m of monate || []) {
    const karte = typeof fuer === "function" ? fuer(m) : null;
    if (!(karte instanceof Map)) continue;
    let mct = 0;
    for (const a of karte.values()) { if (!a || !(+a.betrag > 0)) continue; mct += Math.round((+a.abbauEuro || 0) * 100); st += +a.abbauStunden || 0; }
    if (mct) jeMonat[m] = mct / 100;
    ct += mct;
  }
  return { betrag: ct / 100, abbauStunden: R2(st), jeMonat };
}

/** Die Statistik (firmenkosten.js, Seau „azk“) : das AZK-Geld der Monate,
 *  mit denselben Eingaben wie Lohn-Monat (Kategorien je Monat, Kette aus
 *  `state:nachweis` + Korrekturzeilen + AZK-Einstellungen). Ohne „Abbau
 *  bezahlen“ : 0, keine Rechnung. */
export function azkAuszahlungStatistik({ sd, einsaetze = [], antraege = [], schulungen = [], ist = {}, befund = null,
  merk = {}, azkKorrekturen = [], azkEinstellungen = [], monate = [] } = {}) {
  if (!azkAuszahlungEinstellungen(sd).abbauBezahlt || !(monate || []).length) return { betrag: 0, abbauStunden: 0, jeMonat: {} };
  const kategorienJeMaFuer = azkKategorienJeMaBauer({ antraege, schulungen, sd, einsaetze });
  const fuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist, befund, azkEinstellungen, azkKorrekturen, merk });
  return azkAuszahlungSumme(fuer, monate);
}
