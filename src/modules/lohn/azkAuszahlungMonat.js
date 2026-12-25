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
import { nachweisMonat, nachweisAufteilung, ohneEigenenSollFuer, azkVormonatAuto, azkJournalFuer, istBueroKategorie, kategorienAusDaten, azkVormonatAufbauFuer } from "./nachweis.js"; import { zeilenLauf, jeLauf, neuerZeilenLauf } from "./zeilenLauf1223.js"; import { imLauf } from "./lohnGeteilt1223.js"; import { durchziehen } from "../../lib/inSchritten1223.js";   // 23.12 : les lignes d'un mois, une fois par calcul
import { azkEinstellungenFuer } from "./azkEinstellungenRegel.js";
import { azkAuszahlungGilt, azkAuszahlungEinstellungen, azkBrauchtGuthaben, azkGuthabenAusJournal } from "./azkAuszahlungRegel.js";
import { namensSchluessel } from "../../lib/format.js"; import { ausgeschiedenerStamm } from "../../lib/stammdaten.js"; import { lohnFicheSchluessel, lohnGruppeResolver, trenntVonAusgetretenen } from "./lohnGruppeMaId.js"; import { nachweisFicheSicht } from "./nachweisFiche.js";   /* lohn:gruppe_maid_1122 (T3) */
import { ausgetretenesPersonal, monatsPersonal, bisAustritt } from "./ausgetretenePersonal.js"; import { baustellenPersonal } from "../../lib/einsatzbereich.js";
import { lnAbgleichGilt } from "../../lib/lnAbgleich.js"; import { azkImKontoGilt } from "../../lib/lnOptimierung.js";   // 09.11.2026 · LN-OPTIMIERUNG ①
import { azkKostenSchritte } from "./azkKosten1225.js"; import { azkMonatsentscheidAm, ohneEntscheideDesMonats, monatVerschieben, aufbauAuszahlungStunden } from "./azkMonatsentscheidRegel.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Das bezahlbare Guthaben vor dem Abbau des Monats (Stunden), mit denselben
 *  Quellen wie `azkVormonatAuto` / `azkJournalFuer` ; `null`, wenn die Rechnung
 *  es nicht braucht (Abbau nicht bezahlt, „auch ohne Guthaben“, vor dem Stichtag). */
export function azkGuthabenBezahlbarFuer({ monat, name, sd, einsaetze = [], kategorienVon = () => [], merk = {}, maId = null,
  ist = {}, bereich = null, sollStunden = null, azkKorrekturen = null, azkEinstellungen = null, befund = null } = {}) {
  if (!azkBrauchtGuthaben(sd, monat)) return null;
  const journal = azkJournalFuer({ name, sd, einsaetze, kategorienVon, merk, maId, bisMonat: monat, bereich, sollStunden, ist, befund, azkKorrekturen, azkEinstellungen });
  return azkGuthabenAusJournal(journal, monat, sd);
}

/** Für den Nachweis-Schirm (NachweisTab) : dieselben Quellen wie seine Kette
 *  (`azkVormonatAuto`, Journal), die Kategorien je Monat wie dort gebaut. */
export function azkGuthabenBezahlbarSchirm({ monat, ma, sd, einsaetze = [], ist = {}, befund = null, merk = {}, bereich = null, nurBuero = false,
  sollStunden = null, azkEinstellungen = null, azkKorrekturen = null, antraege = [], schulungen = [], buero = [] } = {}) {
  if (!ma || !azkBrauchtGuthaben(sd, monat)) return null;
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const kategorienVon = (m) => {
    const alle = kategorienAusDaten({ monat: m, ma, antraege, schulungen, buero, feiertage, einsaetze, sd, ist, befund });
    return bereich !== "buero" ? alle.filter((k) => !istBueroKategorie(k)) : (nurBuero ? alle : alle.filter(istBueroKategorie));
  };
  const v = nachweisFicheSicht(sd, einsaetze, ma);   // M3.w10d · lohn:gruppe_maid_1122 : AN et nom partagé, la vue de CETTE fiche et SES Einsätze (les catégories gardent le sd complet : porte w9) ; AUS = mêmes objets
  return azkGuthabenBezahlbarFuer({ monat, name: ma.name, sd: v.sd, einsaetze: v.einsaetze, kategorienVon, merk, maId: ma.id, ist, befund, bereich, sollStunden, azkKorrekturen, azkEinstellungen });
}

/** LN-ABGLEICH 04.11.2026 — für den Nachweis-Schirm (nur Baustelle) : aus der Kette des Schirms der Aufbau
 *  (Stunden) des Vormonats, der in `monat` ausgezahlt wird, und der bezahlbare Saldo davor. */
export function azkKetteSchirm({ monat, ma, sd, einsaetze = [], ist = {}, befund = null, merk = {}, azkEinstellungen = null, azkKorrekturen = null, antraege = [], schulungen = [], buero = [] } = {}) {
  if (!ma) return { vormonatAufbau: 0, bezahlbar: 0 };
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma, antraege, schulungen, buero, feiertage, einsaetze, sd, ist, befund }).filter((k) => !istBueroKategorie(k));
  const v = nachweisFicheSicht(sd, einsaetze, ma);   // M3.w10d · lohn:gruppe_maid_1122 : comme ci-dessus
  const k = azkVormonatAuto({ monat, name: ma.name, sd: v.sd, einsaetze: v.einsaetze, kategorienVon, merk, maId: ma.id, ist, befund, bereich: "baustelle", azkKorrekturen, azkEinstellungen, mitAufbau: true });
  return { vormonatAufbau: k.vormonatAufbau, bezahlbar: k.bezahlbar };
}

// 05.11.2026 · D19-G1 — DER MONATSWECHSEL IM LOHN DAUERTE 2,8 s.
//  Gemessen (Banc, 40 Mitarbeiter, 11.040 Einsätze) : `azkAuszahlungJeMa` ≈ 3,1–3,7 s je Monat, alles
//  andere < 0,3 s. Die AZK-Kette (`azkVormonatAuto`, `azkJournalFuer`, `azkVormonatAufbauFuer`) ruft
//  `nachweisMonat` einmal je Mitarbeiter UND je Monat der Kette — und jeder Aufruf lief über ALLE
//  Einsätze des Hauses, um die des einen Mannes herauszufiltern (`gleicherName`). Die Kette liest
//  `einsaetze` nirgends anders als durch diesen Namensfilter : sie bekommt jetzt nur die Einsätze des
//  Mitarbeiters, einmal gruppiert (Schlüssel `namensSchluessel` = genau `gleicherName`), Reihenfolge
//  unverändert. Kein Betrag ändert sich — nur die Zahl der übersprungenen Zeilen.
export function einsaetzeJeName(einsaetze) {
  const liste = Array.isArray(einsaetze) ? einsaetze : [];
  const map = new Map();
  for (const e of liste) {
    if (!e) continue;
    const k = namensSchluessel(e.name);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(e);
  }
  return map;
}

/** Map namensSchluessel(name) → { abbauStunden, abbauEuro, betrag }.
 *  `kategorienJeMaFuer(monat)` : die Karte des Schirms je Monat (Schlüssel →
 *  Kategorien) ; `merk` (state:nachweis) und `azkKorrekturen` (alle) für die
 *  Kette ; `personal` : die Mitarbeiter des Schirms (ohne Angabe alle). */
export const azkAuszahlungJeMa = (q) => zeilenLauf(() => durchziehen(azkAuszahlungJeMaSchritte(q))); export function* azkAuszahlungJeMaSchritte({ monat, sd, einsaetze = [], kategorienJeMaFuer = () => new Map(), ist = {}, befund = null,
  azkEinstellungen = null, azkKorrekturen = null, merk = {}, personal = null } = {}) {   // B-13 Folge-3 : `bueroSollVon` entfällt mit dem Büro-Teil (niemand reichte es)
  const out = new Map();
  // LN-ABGLEICH 04.11.2026 : ab `sd.azkFolgemonatAb` (Standard 01.09.2026) rechnet das AZK nach den Lohnnachweisen
  // (Aufbau einbehalten, im Folgemonat ausgezahlt ; Abbau aus dem Saldo) — dieselbe Zahl wie der Nachweis
  // (`azk.auszahlung`, art « folgemonat »), auch NEGATIV (einbehaltener Aufbau). Der Hauptschalter
  // « AZK-Abbau wird bezahlt » (Standard EIN) bleibt die Tür.
  const folge = !!monat && lnAbgleichGilt(sd, "azkFolgemonatAb", monat);
  if (!monat || (!folge && !azkAuszahlungGilt(sd, monat)) || !azkAuszahlungEinstellungen(sd).abbauBezahlt) return out;
  const katsVon = (m, key) => { const k = kategorienJeMaFuer(m); return (k instanceof Map ? k.get(key) : null) || []; };
  const jeName = jeLauf(einsaetze, () => einsaetzeJeName(einsaetze)); const G = lohnGruppeResolver(sd);   // 05.11.2026 · D19-G1 (Lohn-Monatswechsel 2,8 s) : die Kette bekommt nur die Einsätze DES Mitarbeiters
  // 06.11.2026 · AUDIT L-B5 (AS-2) : le registre des départs (`sd.austritte`) garde contrat et taux « pour payer une
  // dernière fois ». Celui qui est sorti CE mois-ci ou le mois d'avant touche encore l'Aufbau retenu le mois d'avant
  // (LN-ABGLEICH : retenu en M, versé en M+1) — sans cela, la sortie effaçait le Grundlohn retenu.
  const ausgetreten = Object.entries((sd && sd.austritte) || {})
    .filter(([id, e]) => e && e.datum && e.name && [monat, monatVerschieben(monat, -1)].includes(String(e.datum).slice(0, 7)) && ausgeschiedenerStamm(sd, id))
    .map(([id, e]) => ({ id, name: e.name, vertrag: e.vertrag || "", ausgeschieden: true }));
  for (const ma of ausgetretenesPersonal({ sd, abMonat: monat, einsaetze })) if (!ausgetreten.some((x) => x.id === ma.id)) ausgetreten.push(ma);   // lohn:austritt_abwesenheit_1223 : fiche retirée APRÈS ce mois — sa retenue AZK du mois reste ; AUS = []
  for (const ma of [...(personal || (sd && sd.mitarbeiter) || []), ...ausgetreten]) {
    yield; if (!ma || !ma.name) continue;
    const key = G ? lohnFicheSchluessel(sd, ma) : namensSchluessel(ma.name);   // lohn:gruppe_maid_1122 (T3) — AUS : G null, le nom ; AN, « #id » pour un homonyme
    const gk = G && key[0] === "#" ? G.name(key) : null, sdM = gk ? gk.sd : sd;   // AN, homonyme : la vue de CETTE fiche (son taux, son contrat) et ses seuls Einsätze
    const einsaetze = gk ? (jeName.get(namensSchluessel(ma.name)) || []).filter((e) => G.einsatz(e).key === gk.key) : (jeName.get(key) || []).filter((G && trenntVonAusgetretenen(sd, ma)) || (() => true));   // dieselbe Auswahl wie `gleicherName(e.name, ma.name)` in nachweisMonat / azkStartMonat / azkJournalFuer — in derselben Reihenfolge
    const auf = nachweisAufteilung({ monat, name: ma.name, kategorien: katsVon(monat, key), einsaetze });
    const teile = [];
    if (!auf.nurBuero) teile.push({ bereich: "baustelle", einsaetze, kategorien: auf.baustelleKategorien, soll: null });
    // B-13 Folge-3 (Inhaber 31.10. ~09:05Z « l'AZK est évalué seulement pour le personnel du baustelle ») : der Büro-Teil zählt nicht — kein Teil „buero“ mehr (nachweis.js bewertet ihn auch nicht).
    let summe = null;
    for (const t of teile) {
      const ein = azkEinstellungenFuer(azkEinstellungen, { maId: ma.id, bereich: t.bereich });
      const ohneSoll = ohneEigenenSollFuer(t.bereich, t.soll);
      // Schnell : ohne Abbau im Monat gibt es nichts zu bezahlen — die Kette läuft nicht.
      const probe = nachweisMonat({ monat, name: ma.name, sd: sdM, einsaetze: t.einsaetze, kategorien: t.kategorien, ist, befund, sollStunden: t.soll, azkEinstellungen: ein, ohneEigenenSoll: ohneSoll });
      const kor0 = (Array.isArray(azkKorrekturen) ? azkKorrekturen : []).filter((k) => k && String(k.maId) === String(ma.id) && ((k.bereich === "buero") === (t.bereich === "buero")));
      const katsT = (m) => { const alle = katsVon(m, key); return t.bereich === "buero" ? (auf.nurBuero ? alle : alle.filter(istBueroKategorie)) : alle.filter((k) => !istBueroKategorie(k)); };
      const vorAufbau = folge && !(probe.azk && (probe.azk.abbau > 0 || probe.azk.aufbau > 0))
        ? azkVormonatAufbauFuer({ monat, name: ma.name, sd: sdM, einsaetze: t.einsaetze, kategorienVon: katsT, bereich: t.bereich, sollStunden: t.soll, ist, befund, azkKorrekturen: kor0, azkEinstellungen: ein }) : 0;
      const schlussMonat = folge && String(ma.austritt || (((sd && sd.austritte) || {})[ma.id] || {}).datum || "").slice(0, 7) === monat;   // L-M17 : le mois de la sortie, le solde se paie même sans mouvement
      if (!schlussMonat && !(probe.azk && (probe.azk.abbau > 0 || (folge && (probe.azk.aufbau > 0 || vorAufbau > 0 || probe.azk.abbauOhneSaldo > 0))))) continue;   // LN-KONFORMITÄT 05.11.2026 : die Probe kennt den Vormonat nicht (0) — ihr Abbau ist auf 0 gekappt ; ein Monat UNTER dem Soll fragt die Kette trotzdem (Rejeu : Krank 64 h + Feiertag gegen Soll 168, Saldo 58,75 h — der Nachweis zahlte den Abbau, der Lohn-Monat nicht)
      const kor = (Array.isArray(azkKorrekturen) ? azkKorrekturen : []).filter((k) => k && String(k.maId) === String(ma.id) && ((k.bereich === "buero") === (t.bereich === "buero")));
      const kategorienVon = (m) => { const alle = katsVon(m, key); return t.bereich === "buero" ? (auf.nurBuero ? alle : alle.filter(istBueroKategorie)) : alle.filter((k) => !istBueroKategorie(k)); };
      const quellen = { name: ma.name, sd: sdM, einsaetze: t.einsaetze, kategorienVon, merk: merk || {}, maId: ma.id, ist, befund, bereich: t.bereich, sollStunden: t.soll, azkKorrekturen: kor, azkEinstellungen: ein };
      const kAuto = azkVormonatAuto({ monat, ...quellen, mitAufbau: true }); const azkVormonat = kAuto.vormonat;
      const azkGuthabenBezahlbar = azkGuthabenBezahlbarFuer({ monat, ...quellen });
      const n = nachweisMonat({ monat, name: ma.name, sd: sdM, einsaetze: t.einsaetze, kategorien: t.kategorien, azkVormonat, azkGuthabenBezahlbar, azkVormonatAufbau: kAuto.vormonatAufbau, azkBezahlbar: kAuto.bezahlbar,
        ist, befund, sollStunden: t.soll, azkKorrekturen: kor, azkEinstellungen: ein, ohneEigenenSoll: ohneSoll });
      const a = n.azk && n.azk.auszahlung;
      if (!a) continue;
      if (a.art === "folgemonat") {
        if (!(a.aufbauEuro || a.abbauEuro || a.vormonatEuro)) continue;
        summe = summe || { art: "folgemonat", abbauStunden: 0, abbauEuro: 0, aufbauStunden: 0, aufbauEuro: 0, vormonatStunden: 0, vormonatEuro: 0, betrag: 0 };
      } else {
        if (!(a.betrag > 0)) continue;
        summe = summe || { abbauStunden: 0, abbauEuro: 0, betrag: 0 };
      }
      for (const k of Object.keys(summe)) if (k !== "art") summe[k] = R2(summe[k] + (+a[k] || 0));
    }
    if (summe && (summe.betrag || summe.art === "folgemonat")) out.set(key, summe);
  }
  return out;
}

/** Wie `kategorienJeMaBauer` (LohnBereich.jsx) : eine Karte je Monat, einmal
 *  gerechnet. Für den Lohn-Monat : nur das Baustellen-Personal (EXT-15). */
export function azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist = {}, befund = null, azkEinstellungen = [], azkKorrekturen = [], merk = {} }) {
  const jeMonat = new Map(), lauf = neuerZeilenLauf();   // 23.12 : la chaîne d'un mois repasse par les mois d'avant — leurs lignes restent, aussi longtemps que ce `fuer` et ses mois faits
  const frage = (monat) => ({ monat, sd, einsaetze, kategorienJeMaFuer, ist, befund, azkEinstellungen, azkKorrekturen, merk, personal: baustellenPersonal((sd && sd.mitarbeiter) || []) }), fuer = (monat) => {
    if (!jeMonat.has(monat)) jeMonat.set(monat, zeilenLauf(() => azkAuszahlungJeMa(frage(monat)), lauf));
    // 23.12 : `fuer.schritte(m)` — le même mois, un Mitarbeiter par étape (components/MonatRuhig1223.jsx)
    return jeMonat.get(monat);
  };
  fuer.schritte = function* (monat) { if (!jeMonat.has(monat)) { const k = yield* imLauf(azkAuszahlungJeMaSchritte(frage(monat)), lauf); if (!jeMonat.has(monat)) jeMonat.set(monat, k); } }; fuer.quellen = { azkEinstellungen, azkKorrekturen, merk };   // LN-ABGLEICH : dieselben Lesungen für die Rechnung « alte Regel » (lohnMonatQuelle.js#lohnMonatAltRechner)
  return fuer;
}

/*  31.10.2026 · B-13 Folge (r363.6) — DIESELBE ZAHL FÜR LOHN › BÜRO UND DIE
 *  STATISTIK. Beide lesen `azkAuszahlungBauer` (wie Lohn-Monat und DATEV),
 *  mit denselben Kategorien je Monat wie `kategorienJeMaBauer`
 *  (LohnBereich.jsx — dort in docs zitiert, daher hier gespiegelt ; der Bank
 *  `b13-folge` prüft, dass beide dieselbe Karte geben). */
export function azkKategorienJeMaBauer({ antraege = null, schulungen = [], sd, einsaetze = [], ist = null, befund = null } = {}) {
  const jeMonat = new Map();
  return (monat) => {
    if (jeMonat.has(monat)) return jeMonat.get(monat);
    const map = new Map();
    const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
    for (const ma of monatsPersonal(sd, monat, einsaetze)) {
      const kats = bisAustritt(ma, kategorienAusDaten({ monat, ma, antraege: antraege || [], schulungen: schulungen || [], feiertage, einsaetze, sd, ist, befund }));
      if (kats.length) map.set(lohnFicheSchluessel(sd, ma), kats);   // lohn:gruppe_maid_1122 (T3) : AUS = namensSchluessel(ma.name), comme kategorienJeMaBauer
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
    for (const a of karte.values()) { if (!a) continue; if (a.art === "folgemonat") { mct += Math.round((+a.betrag || 0) * 100); st += (+a.abbauStunden || 0) + (+a.vormonatStunden || 0) - (+a.aufbauStunden || 0); continue; } if (!(+a.betrag > 0)) continue; mct += Math.round((+a.abbauEuro || 0) * 100); st += +a.abbauStunden || 0; }   // LN-ABGLEICH : art « folgemonat » — das Saldo-Geld (−Aufbau +Abbau +Vormonats-Aufbau)
    if (mct) jeMonat[m] = mct / 100;
    ct += mct;
  }
  return { betrag: ct / 100, abbauStunden: R2(st), jeMonat };
}

/** Die Statistik (firmenkosten.js, Seau „azk“) : was das Stundenkonto in diesen Monaten KOSTET (azkKosten1225.js),
 *  mit denselben Eingaben wie Lohn-Monat (Kategorien je Monat, Kette aus
 *  `state:nachweis` + Korrekturzeilen + AZK-Einstellungen). Ohne „Abbau
 *  bezahlen“ : 0, keine Rechnung. */
export const azkAuszahlungStatistik = (q) => durchziehen(azkAuszahlungStatistikSchritte(q)); export function* azkAuszahlungStatistikSchritte({ sd, einsaetze = [], antraege = [], schulungen = [], ist = {}, befund = null,
  merk = {}, azkKorrekturen = [], azkEinstellungen = [], monate = [] } = {}) {
  if (!azkAuszahlungEinstellungen(sd).abbauBezahlt || !(monate || []).length) return { betrag: 0, abbauStunden: 0, jeMonat: {} };
  const kategorienJeMaFuer = azkKategorienJeMaBauer({ antraege, schulungen, sd, einsaetze, ist, befund });
  const fuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist, befund, azkEinstellungen, azkKorrekturen, merk });
  return yield* azkKostenSchritte(fuer, monate, sd);   // 25.12.2026 : Kosten statt Zahlung (azkKosten1225.js) ; un mois par étape
}

/*  05.11.2026 · AZK-MONATSENTSCHEID — DIE ÜBERSICHT DES LOHN-MONATS : je Mitarbeiter der Baustelle mit
 *  AZK-Bewegung (Aufbau, Defizit unter dem Soll, Aufbau des Vormonats zur Auszahlung, oder ein Entscheid)
 *  die Rechnung MIT Entscheid und der Vorschlag der Regeln (dieselbe Kette ohne die Entscheide des Monats),
 *  dazu der Entscheid über den Aufbau DIESES Monats (Wirkung im Folgemonat). Dieselbe Rechnung wie
 *  Nachweis, Lohn-Monat und DATEV (`nachweisMonat`), keine zweite Arithmetik. */
export const azkEntscheidUebersicht = (q) => zeilenLauf(() => durchziehen(azkEntscheidSchritte(q))); export const azkEntscheidImLauf = (q) => imLauf(azkEntscheidSchritte(q), neuerZeilenLauf()); export function* azkEntscheidSchritte({ monat, sd, einsaetze = [], kategorienJeMaFuer = () => new Map(), ist = {}, befund = null,
  azkEinstellungen = [], azkKorrekturen = [], merk = {}, personal = null } = {}) {
  const out = [];
  if (!monat || !lnAbgleichGilt(sd, "azkFolgemonatAb", monat) || !azkAuszahlungEinstellungen(sd).abbauBezahlt) return out;
  const folgemonat = monatVerschieben(monat, 1), jeName = jeLauf(einsaetze, () => einsaetzeJeName(einsaetze)); const G = lohnGruppeResolver(sd);   // lohn:gruppe_maid_1122 (T3) : AUS = null   // 11.11.2026 · PR-lohn-l-02 / Z7 : comme D19-G1, la chaîne ne reçoit que les Einsätze DU Mitarbeiter (sortie identique)
  const katsVon = (m, key) => { const k = kategorienJeMaFuer(m); return (k instanceof Map ? k.get(key) : null) || []; };
  for (const ma of personal || baustellenPersonal((sd && sd.mitarbeiter) || [])) {
    yield; if (!ma || !ma.name) continue;
    const key = G ? lohnFicheSchluessel(sd, ma) : namensSchluessel(ma.name), gk = G && key[0] === "#" ? G.name(key) : null, sdM = gk ? gk.sd : sd, einsaetze = gk ? (jeName.get(namensSchluessel(ma.name)) || []).filter((e) => G.einsatz(e).key === gk.key) : (jeName.get(key) || []).filter((G && trenntVonAusgetretenen(sd, ma)) || (() => true));   // T3 : AN, homonyme → la vue et les Einsätze de CETTE fiche
    const auf = nachweisAufteilung({ monat, name: ma.name, kategorien: katsVon(monat, key), einsaetze });
    if (auf.nurBuero) continue;
    const einAlle = azkEinstellungenFuer(azkEinstellungen, { maId: ma.id, bereich: "baustelle" });
    const entHier = azkMonatsentscheidAm(einAlle, monat, ma.id), entFolge = azkMonatsentscheidAm(einAlle, folgemonat, ma.id);
    const hatEntscheid = entHier.verlauf.length > 0;
    const kategorienVon = (m) => katsVon(m, key).filter((k) => !istBueroKategorie(k));
    const kor = (Array.isArray(azkKorrekturen) ? azkKorrekturen : []).filter((k) => k && String(k.maId) === String(ma.id) && k.bereich !== "buero");
    const probe = nachweisMonat({ monat, name: ma.name, sd: sdM, einsaetze, kategorien: auf.baustelleKategorien, ist, befund, azkEinstellungen: einAlle });
    const vorAufbau = azkVormonatAufbauFuer({ monat, name: ma.name, sd: sdM, einsaetze, kategorienVon, bereich: "baustelle", ist, befund, azkKorrekturen: kor, azkEinstellungen: einAlle });
    const pa = probe.azk || {};
    if (!(pa.aufbau > 0 || (pa.entscheid && pa.entscheid.abbau.defizit > 0) || vorAufbau > 0 || hatEntscheid || entFolge.verlauf.length)) continue;
    const rechne = (ein) => {
      const quellen = { name: ma.name, sd: sdM, einsaetze, kategorienVon, merk: merk || {}, maId: ma.id, ist, befund, bereich: "baustelle", azkKorrekturen: kor, azkEinstellungen: ein };
      const k = azkVormonatAuto({ monat, ...quellen, mitAufbau: true });
      return nachweisMonat({ monat, name: ma.name, sd: sdM, einsaetze, kategorien: auf.baustelleKategorien, azkVormonat: k.vormonat, azkGuthabenBezahlbar: azkGuthabenBezahlbarFuer({ monat, ...quellen }),
        azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar, ist, befund, azkKorrekturen: kor, azkEinstellungen: ein, ohneEigenenSoll: false });
    };
    const n = rechne(einAlle);
    yield; const v = hatEntscheid ? rechne(ohneEntscheideDesMonats(einAlle, monat)) : n;
    const a = n.azk || {}, b = v.azk || {};
    if (!a.folgemonat) continue;
    const geld = (x) => (x && x.auszahlung && x.auszahlung.art === "folgemonat" ? x.auszahlung : { betrag: 0, aufbauEuro: 0, abbauEuro: 0, vormonatEuro: 0 });
    const ga = geld(a), gb = geld(b);
    const verfuegbar = R2(Math.min(a.entscheid ? a.entscheid.vormonatAufbau.verfuegbar : 0, Math.max(0, (+a.vormonat || 0) + (+a.korrektur || 0))));   // was noch im Konto liegt
    // Z4 24.12. (Abnahme Jahreswechsel) : wer am Vormonatsende ging, hat sein Konto mit dem letzten Lohn bekommen ; im Folgemonat stand trotzdem « verfügbar 16 h » mit einer Wahl, die nichts tut.
    if (!verfuegbar && !(a.aufbau > 0) && !hatEntscheid && !entFolge.verlauf.length && /^\d{4}-\d{2}-\d{2}/.test(String(ma.austritt || "")) && String(ma.austritt).slice(0, 7) < monat) continue;
    const imKontoFolge = azkImKontoGilt(sd, folgemonat, ma);   // LN-OPTIMIERUNG ① : ab 12.2026 « vortragen »
    const einbehalten = R2(a.einbehalten != null ? a.einbehalten : a.aufbau);
    out.push({ maId: ma.id, name: ma.name, grundlohn: +a.grundlohn || 0, soll: R2(a.soll), ist: R2(a.ist), nichtGefuehrt: !!a.nichtGefuehrt,
      saldoVor: R2((+a.vormonat || 0) + (+a.korrektur || 0)), neu: R2(a.neu), neuVorschlag: R2(b.neu),
      aufbau: R2(a.aufbau), einbehalten, defizit: a.entscheid ? a.entscheid.abbau.defizit : 0, ...(a.entscheid && a.entscheid.abbau.wartet ? { abbauWartet: a.entscheid.abbau.wartet } : {}),
      abbau: R2(a.abbau), abbauBezahlt: R2(a.abbauBezahlt), abbauVorschlag: R2(b.abbau), abbauBezahltVorschlag: R2(b.abbauBezahlt),
      vormonatVerfuegbar: verfuegbar, vormonatVorschlagH: a.entscheid ? a.entscheid.vormonatAufbau.vorschlag : 0, ausgezahlt: R2(a.ausgezahlt), ausgezahltVorschlag: R2(b.ausgezahlt),
      betrag: +ga.betrag || 0, betragVorschlag: +gb.betrag || 0, abbauEuro: +ga.abbauEuro || 0, vormonatEuro: +ga.vormonatEuro || 0, aufbauEuro: +ga.aufbauEuro || 0,
      entscheidAbbau: entHier.abbau, entscheidVormonat: entHier.vormonatAufbau,
      folgemonat, entscheidFolge: entFolge.vormonatAufbau, folgeVorschlag: imKontoFolge ? 0 : einbehalten,
      folgeStunden: aufbauAuszahlungStunden(entFolge.vormonatAufbau && entFolge.vormonatAufbau.wert, einbehalten, imKontoFolge ? 0 : einbehalten),
      verlauf: [...entHier.verlauf, ...entFolge.verlauf].sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || ""))) });
  }
  return out;
}
