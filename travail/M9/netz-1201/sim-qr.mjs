// ============================================================
//  LOT D · Q-R (et contrôle Q-E) — simulation avec le JUMEAU (src/lib/zwilling/ablaufNetz.js).
//  Lecture seule : n'écrit que le fichier de sortie passé en argument. Aucun réseau, aucune base.
//  AUCUN NOM : la sortie ne contient que des ids de fonction, d'Ablauf, d'étape, de lien, des dates et des nombres
//  (les titres d'étape sont retirés de la sortie).
//
//  Usage :
//    node sim-qr.mjs <worktree origin/m3/train59> <export ablaeufe-prod-20261128.json> <sortie.json>
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [, , REPO = "../lotD-wt", EXPORT = "../lotD-daten/export.json", OUT = "./sim-qr-sortie.json"] = process.argv;
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);

const { netzBauen, netzPruefen, simuliereSignal, ausfallWirkung, SIM_MAX_TIEFE } = await imp("src/lib/zwilling/ablaufNetz.js");
const { DRAHT_VORSCHLAEGE, NACH_D1 } = await imp("src/lib/zwilling/drahtVorschlaege.js");
const { draehteMitEntscheidung } = await imp("src/lib/zwilling/verdrahtungKern.js");
const { verdrahten } = await imp("src/lib/zwilling/verdrahtung.js");
const { netzSignalRegeln } = await imp("src/lib/zwilling/signalRegister.js");
const { werktagePlus, istWerktag, ablaufPruefen } = await imp("src/modules/tagesbericht/ablauf.js");

const EXP = JSON.parse(readFileSync(resolve(EXPORT), "utf8"));
const D1 = JSON.parse(readFileSync(resolve(REPO, "src/lib/zwilling/draht-entscheidungen-20261128.json"), "utf8"));
const klon = (x) => JSON.parse(JSON.stringify(x));
const EL = "einsatzleitung";

// ------------------------------------------------------------
//  1. Les liens VALIDÉS (D1 « ja ») → verknuepfungen du jumeau
// ------------------------------------------------------------
const entscheidungen = Object.entries(D1.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
const { geltend, offen } = draehteMitEntscheidung(DRAHT_VORSCHLAEGE, entscheidungen);

/** Un lien du catalogue → arêtes du jumeau. `ende:X` et `schritt:X#n` deviennent « X meldet <clé> » (le jumeau
 *  ne sait relayer qu'à la FIN d'un Ablauf : un sous-Ablauf `schritt:` y démarre donc à la fin de X — approximation
 *  pessimiste sur les dates, sans effet sur la charge). `meldet` / `beendet` renseignent une étape : ignorés. */
function kanten(draehte) {
  const v = [];
  for (const d of draehte) {
    if (d.wirkung && d.wirkung !== "startet") continue;
    const art = d.von.split(":")[0];
    if (art === "ende" || art === "schritt") {
      const ablauf = d.von.slice(art.length + 1).split("#")[0];
      v.push({ art: "meldet", von: ablauf, nach: d.von });
    }
    v.push({ art: "startet", von: d.von, nach: d.nach, notiz: d.id });
  }
  const seen = new Set();
  return v.filter((k) => { const key = `${k.art}|${k.von}|${k.nach}`; if (seen.has(key)) return false; seen.add(key); return true; });
}

// ------------------------------------------------------------
//  2. Les répartitions (Q-R) et les ajouts (Q-E)
// ------------------------------------------------------------
const FU = "fuhrpark_uebergabe"; const SI = "sicherung";
/** A : transferts nets (le contenu de l'étape est dans le périmètre de la fonction cible). */
const VERSCHIEBUNG_A = [
  { schritt: "fahrzeug#3", nach: FU, titel: "Fahrzeugbedarf aus dem Wochenplan decken: Fahrten des Fahrzeugs bis zum TÜV absichern" },
  { schritt: "fahrzeug_nehmen#3", nach: FU, titel: "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)" },
  { schritt: "fahrzeug_rueckgabe#3", nach: FU, titel: "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben" },
  { schritt: "fahrzeug_schaden#2", nach: FU, titel: "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen" },
  { schritt: "mietmaterial#1", nach: SI, titel: "Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)" },
  { schritt: "sicherungsplan#4", nach: SI, titel: "Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten" },
];
/** B : transferts possibles sous condition (droit de lecture du plan, indépendance du contrôle, décision GF). */
const VERSCHIEBUNG_B = [
  { schritt: "fahrgemeinschaft_ausfall#1", nach: FU, titel: "Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: neuen Fahrer bestimmen und Mitfahrer informieren" },
  { schritt: "fuehrerschein_kontrolle#3", nach: FU, titel: "Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen" },
  { schritt: "unterkunft_einzug#3", nach: FU, titel: "Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: Fahrgemeinschaft ab der Unterkunft einteilen" },
  { schritt: "strafzettel#3", nach: FU, titel: "Pannen, Schäden, Unfälle und Bußgelder bearbeiten: Fahrer am Tattag mit der Einsatztabelle abgleichen" },
  { schritt: "tank_beleg_fehlt#2", nach: FU, titel: "Kfz-Kosten erfassen: Fahrten am Tanktag mit Übergabeprotokoll und Einsatztabelle abgleichen" },
  { schritt: "nachtrag#1", nach: SI, titel: "Baustelle koordinieren: Mehrleistung auf der Baustelle melden (Menge, Fotos, LN)" },
  { schritt: "qualitaet_baustelle#3", nach: SI, titel: "Baustelle koordinieren: Mängel aus dem Baustellencheck beheben" },
  { schritt: "problem_baustelle#3", nach: SI, titel: "Baustelle koordinieren: Lösung umsetzen und dem Mitarbeiter antworten" },
];
/** Recommandation : A + les trois B « véhicule » qui ne demandent qu'un droit de lecture du plan déjà donné à fuhrpark (Spalte Auto). */
const EMPFOHLEN_B = ["fahrgemeinschaft_ausfall#1", "fuehrerschein_kontrolle#3", "unterkunft_einzug#3"];

/** Q-E : nouveaux Abläufe et ajouts EN FIN d'Ablauf existant (numéros inchangés → liens U01…U17, R01…R38 intacts). */
const PA = "projekt_altlasten_steuer"; const AQ = "ausschreibung_qm";
const QE_NEU = [
  { id: "ausschreibung_angebot", name: "Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe", version: 1, archiviert: false, schritte: [
    { nr: 1, funktion_id: AQ, frist_werktage: 2, titel: "Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen" },
    { nr: 2, funktion_id: "rechnungswesen", frist_werktage: 3, titel: "Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)" },
    { nr: 3, funktion_id: SI, frist_werktage: 3, titel: "Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren" },
    { nr: 4, funktion_id: "rechnungswesen", frist_werktage: 3, titel: "Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen" },
    { nr: 5, funktion_id: AQ, frist_werktage: 2, titel: "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen" },
    { nr: 6, funktion_id: AQ, frist_werktage: 1, titel: "Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben" },
  ] },
  { id: "qm_jahresbewertung", name: "QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen", version: 1, archiviert: false, schritte: [
    { nr: 1, funktion_id: AQ, frist_werktage: 10, titel: "Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)" },
    { nr: 2, funktion_id: "qm", frist_werktage: 5, titel: "Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern" },
    { nr: 3, funktion_id: AQ, frist_werktage: 5, titel: "Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen" },
    { nr: 4, funktion_id: "qm", frist_werktage: 3, titel: "QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren" },
  ] },
  { id: "steuer_finanzamt", name: "Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung", version: 1, archiviert: false, schritte: [
    { nr: 1, funktion_id: PA, frist_werktage: 1, titel: "Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen" },
    { nr: 2, funktion_id: "buchhaltung", frist_werktage: 3, titel: "Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen" },
    { nr: 3, funktion_id: PA, frist_werktage: 5, titel: "Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF" },
    { nr: 4, funktion_id: PA, frist_werktage: 3, titel: "Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)" },
    { nr: 5, funktion_id: "buchhaltung", frist_werktage: 2, titel: "Kontoführung: Steuerzahlung erfassen und abgleichen" },
  ] },
  { id: "altfall_klaerung", name: "Altfall: Klärung eines offenen Altfalls", version: 1, archiviert: false, schritte: [
    { nr: 1, funktion_id: PA, frist_werktage: 5, titel: "Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären" },
    { nr: 2, funktion_id: PA, frist_werktage: 5, titel: "Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen" },
    { nr: 3, funktion_id: PA, frist_werktage: 10, titel: "Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen" },
  ] },
  { id: "projekt_wochenstatus", name: "Großprojekt: Wochenstand und Steuerung", version: 1, archiviert: false, schritte: [
    { nr: 1, funktion_id: PA, frist_werktage: 2, titel: "Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)" },
    { nr: 2, funktion_id: "rechnungswesen", frist_werktage: 2, titel: "Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern" },
    { nr: 3, funktion_id: PA, frist_werktage: 1, titel: "Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen" },
  ] },
];
/** Q-E : Aufgaben proposées (ids fictifs « qe-… » pour le banc d'ancrage ; en prod l'écran Stamm donne l'id). */
const QE_AUFGABEN = [
  ["qe-p7", PA, 7, "Steuerbescheide prüfen und Einspruchsfristen überwachen"],
  ["qe-p8", PA, 8, "Steuervorauszahlungen und Steuertermine überwachen"],
  ["qe-p9", PA, 9, "Altfälle-Liste führen und nachverfolgen"],
  ["qe-p10", PA, 10, "Projekt-Statusbericht an die Geschäftsführung"],
  ["qe-p11", PA, 11, "SPEZIALE AUFGABEN"],
  ["qe-p12", PA, 12, "SONSTIGES"],
  ["qe-a6", AQ, 6, "Vergabeportale und Ausschreibungen sichten"],
  ["qe-a7", AQ, 7, "Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten"],
  ["qe-a8", AQ, 8, "Angebotsunterlagen zusammenstellen und Abgabefristen überwachen"],
  ["qe-a9", AQ, 9, "Jährliche QM-Bewertung (Management-Review)"],
  ["qe-a10", AQ, 10, "SPEZIALE AUFGABEN"],
  ["qe-a11", AQ, 11, "SONSTIGES"],
].map(([id, funktion_id, position, titel]) => ({ id, funktion_id, position, titel, gueltig_ab: "2026-12-01", gueltig_bis: null }));
const QE_ANHANG = [
  { ablauf: "neue_baustelle", schritt: { funktion_id: AQ, frist_werktage: 5, titel: "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart" } },
  { ablauf: "jahresabschluss", schritt: { funktion_id: PA, frist_werktage: 10, titel: "Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen" } },
  { ablauf: "nichtkonformitaet", schritt: { funktion_id: AQ, frist_werktage: 2, titel: "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten" }, optional: true },
];
/** Liens proposés pour Q-E (QUESTIONS, pas des faits) — ajoutés seulement dans le scénario Q-E. */
const QE_DRAEHTE = [
  { id: "QE1", von: "kalender:jaehrlich", nach: "qm_jahresbewertung", wirkung: "startet", wenn: "im Januar, 1. Werktag" },
  { id: "QE2", von: "kalender:woechentlich", nach: "projekt_wochenstatus", wirkung: "startet", wenn: "jeden Montag, solange das Großprojekt läuft" },
  { id: "QE3", von: "ende:ausschreibung_angebot", nach: "neue_baustelle", wirkung: "startet", wenn: "Zuschlag erteilt" },
  { id: "QE4", von: "ende:qm_jahresbewertung", nach: "prozess_verbesserung", wirkung: "startet", wenn: "Maßnahme beschlossen" },
  { id: "QE5", von: "ende:projekt_wochenstatus", nach: "nachtrag", wirkung: "startet", wenn: "Mehrleistung erkannt" },
  { id: "QE6", von: "ende:altfall_klaerung", nach: "prozess_verbesserung", wirkung: "startet", wenn: "Ursache im Ablauf" },
  { id: "QE7", von: "hand:ausschreibung", nach: "ausschreibung_angebot", wirkung: "startet", wenn: "von Hand (Anlass = Vergabe-Nr.)" },
  { id: "QE8", von: "hand:finanzamt", nach: "steuer_finanzamt", wirkung: "startet", wenn: "von Hand (Anlass = Aktenzeichen ohne Namen)" },
  { id: "QE9", von: "hand:altfall", nach: "altfall_klaerung", wirkung: "startet", wenn: "von Hand (Anlass = Altfall-Nr.)" },
];

function verschieben(ablaeufe, liste) {
  const out = klon(ablaeufe);
  for (const v of liste) {
    const [id, nr] = v.schritt.split("#");
    const a = out.find((x) => x.id === id);
    const s = a && a.schritte.find((x) => x.nr === Number(nr));
    if (!s) throw new Error(`étape inconnue ${v.schritt}`);
    if (s.funktion_id !== EL) throw new Error(`${v.schritt} n'est pas portée par ${EL}`);
    s.funktion_id = v.nach; s.titel = v.titel;
  }
  return out;
}
function qeAnwenden(ablaeufe, { optional = false } = {}) {
  const out = klon(ablaeufe);
  for (const x of QE_ANHANG) {
    if (x.optional && !optional) continue;
    const a = out.find((y) => y.id === x.ablauf);
    a.schritte.push({ nr: a.schritte.length + 1, ...x.schritt });
  }
  return [...out, ...klon(QE_NEU)];
}

// ------------------------------------------------------------
//  3. Mesures
// ------------------------------------------------------------
const FUNKTIONEN = EXP.funktionen.map((f) => ({ id: f.id, name: f.id, abteilung: f.abteilung, position: f.position, archiviert: f.archiviert }));   // name remplacé par l'id : aucun texte libre
const AUFGABEN_IST = EXP.aufgaben.map((a) => ({ id: a.id, funktion_id: a.funktion_id, titel: a.titel, gueltig_ab: a.gueltig_ab, gueltig_bis: a.gueltig_bis, position: a.position }));
let AUFGABEN = AUFGABEN_IST;
const STICHTAG = "2026-12-01";

function netzVon(ablaeufe, extraDraehte = []) {
  const v = kanten([...geltend, ...extraDraehte]);
  const regeln = netzSignalRegeln().map((r) => ({ ...r, typ: `regel:${r.typ}` }));
  const bekannt = new Set(regeln.map((r) => r.typ));
  for (const k of v) if (k.art === "startet" && !bekannt.has(k.von)) { regeln.push({ typ: k.von, funktion_id: null, aufgabe: null }); bekannt.add(k.von); }
  for (const k of v) if (k.art === "meldet" && !bekannt.has(k.nach)) { regeln.push({ typ: k.nach, funktion_id: null, aufgabe: null }); bekannt.add(k.nach); }
  return netzBauen({ funktionen: FUNKTIONEN, aufgaben: AUFGABEN, ablaeufe, signalRegeln: regeln, ketten: [], verknuepfungen: v }, { stichtag: STICHTAG });
}
const startSignale = (netz) => [...new Set(netz.verknuepfungen.filter((k) => k.art === "startet" && !/^(ende|schritt):/.test(k.von)).map((k) => k.von))].sort();

function statisch(ablaeufe) {
  const je = {};
  for (const f of FUNKTIONEN) je[f.id] = { schritte: 0, ablaeufe: 0, fristSumme: 0, ersteSchritte: 0 };
  for (const a of ablaeufe) {
    const fs = new Set();
    a.schritte.forEach((s, i) => { je[s.funktion_id].schritte += 1; je[s.funktion_id].fristSumme += s.frist_werktage; if (i === 0) je[s.funktion_id].ersteSchritte += 1; fs.add(s.funktion_id); });
    for (const f of fs) je[f].ablaeufe += 1;
  }
  return { ablaeufe: ablaeufe.length, schritte: ablaeufe.reduce((n, a) => n + a.schritte.length, 0), jeFunktion: je };
}

const werktageZwischen = (a, b) => { let n = 0; let d = a; while (d < b) { d = werktagePlus(d, 1); n += 1; if (n > 2000) break; } return n; };

/** Toutes les cascades (un signal de départ chacun, poids 1), via simuliereSignal du jumeau. */
function kaskaden(netz, { am, ausfall = [] }) {
  const out = [];
  for (const sig of startSignale(netz)) {
    const r = simuliereSignal(netz, { signal: sig, am, ausfall });
    if (!r.gueltig) { out.push({ signal: sig, gueltig: false, grund: r.grund }); continue; }
    const abl = new Set(r.zeitlinie.map((z) => z.ablauf));
    out.push({ signal: sig, ablaeufe: abl.size, schritteGeplant: r.zeitlinie.filter((z) => z.stand === "geplant").length,
      tiefe: Math.max(0, ...r.zeitlinie.map((z) => z.ebene)), ende: r.ende, werktage: werktageZwischen(am, r.ende),
      last: r.last, blockiert: r.blockiert.map((b) => ({ ablauf: b.ablauf, nr: b.nr, funktion_id: b.funktion_id, ab: b.ab, ebene: b.ebene })),
      kreise: r.kreise.length });
  }
  return out;
}
function zusammenfassen(ks) {
  const last = {}; let schritte = 0; let maxA = 0; let maxW = 0; let maxT = 0; let block = 0; let sigBlock = 0;
  for (const k of ks) if (k.gueltig !== false) {
    for (const [f, n] of Object.entries(k.last)) last[f] = (last[f] || 0) + n;
    schritte += k.schritteGeplant; maxA = Math.max(maxA, k.ablaeufe); maxW = Math.max(maxW, k.werktage); maxT = Math.max(maxT, k.tiefe);
    block += k.blockiert.length; if (k.blockiert.length) sigBlock += 1;
  }
  const n = ks.filter((k) => k.gueltig !== false).length;
  const mittel = (f) => Math.round((ks.reduce((s, k) => s + (k[f] || 0), 0) / n) * 100) / 100;
  const sorted = Object.fromEntries(Object.entries(last).sort((a, b) => b[1] - a[1]));
  return { signale: n, schritteGeplant: schritte, lastJeFunktion: sorted, anteilProzentEL: Math.round((1000 * (last[EL] || 0)) / schritte) / 10,
    maxAblaeufeJeKaskade: maxA, mittelAblaeufeJeKaskade: mittel("ablaeufe"), maxWerktage: maxW, mittelWerktage: mittel("werktage"), maxTiefe: maxT,
    blockierteSchritte: block, signaleMitBlockade: sigBlock };
}

/**
 * Absence BORNÉE (le jumeau ne connaît que l'absence « sur toute la période ») : même parcours que simuliereSignal
 * — mêmes liens, même ordre, même werktagePlus — mais une étape de la fonction absente qui commencerait dans la
 * fenêtre [von, bis] attend le premier jour ouvré après `bis`. Contrôle : sans fenêtre, la zeitlinie est
 * identique à celle du jumeau (vérifié plus bas, `kontrolleFenster`).
 */
function simuliereFenster(netz, { signal, am, fenster = null, tiefe = SIM_MAX_TIEFE }) {
  const abl = new Map(netz.ablaeufe.map((a) => [a.id, a]));
  const startetVon = (s) => netz.verknuepfungen.filter((v) => v.art === "startet" && v.von === s).map((v) => v.nach);
  const meldetVon = (id) => netz.verknuepfungen.filter((v) => v.art === "meldet" && v.von === id).map((v) => v.nach);
  const zl = []; const verzoegert = [];
  const nachFenster = fenster ? werktagePlus(fenster.bis, 1) : null;
  const laufe = (sig, tag, ebene, pfad) => {
    if (ebene >= tiefe) return;
    for (const id of startetVon(sig)) {
      const a = abl.get(id);
      if (!a || a.archiviert || pfad.includes(id)) continue;
      let d = werktagePlus(tag, 0);
      for (const s of a.schritte) {
        let beginn = d;
        if (fenster && s.funktion_id === fenster.funktion && beginn >= fenster.von && beginn <= fenster.bis) {
          verzoegert.push({ ablauf: id, nr: s.nr, geplant: beginn, neu: nachFenster, werktage: werktageZwischen(beginn, nachFenster), ebene });
          beginn = nachFenster;
        }
        d = werktagePlus(beginn, s.frist_werktage);
        zl.push({ tag: beginn, faellig: d, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, ebene });
      }
      for (const f of meldetVon(id)) laufe(f, d, ebene + 1, [...pfad, id]);
    }
  };
  laufe(signal, am, 0, []);
  const ende = zl.reduce((m, z) => (z.faellig > m ? z.faellig : m), am);
  return { zeitlinie: zl, verzoegert, ende };
}
function kontrolleFenster(netz, am) {
  let abweichungen = 0;
  for (const sig of startSignale(netz)) {
    const t = simuliereSignal(netz, { signal: sig, am });
    const e = simuliereFenster(netz, { signal: sig, am });
    const a = t.zeitlinie.map((z) => `${z.tag}|${z.faellig}|${z.ablauf}|${z.nr}`).sort().join(";");
    const b = e.zeitlinie.map((z) => `${z.tag}|${z.faellig}|${z.ablauf}|${z.nr}`).sort().join(";");
    if (a !== b || t.ende !== e.ende) abweichungen += 1;
  }
  return { signale: startSignale(netz).length, abweichungen };
}
function fensterWirkung(netz, { am, fenster }) {
  let verz = 0; let sigBetroffen = 0; let summeVerschiebung = 0; let maxVerschiebung = 0; const jeAblauf = {};
  const detail = [];
  for (const sig of startSignale(netz)) {
    const ohne = simuliereFenster(netz, { signal: sig, am });
    const mit = simuliereFenster(netz, { signal: sig, am, fenster });
    const shift = werktageZwischen(ohne.ende, mit.ende);
    verz += mit.verzoegert.length; if (mit.verzoegert.length) sigBetroffen += 1;
    summeVerschiebung += shift; maxVerschiebung = Math.max(maxVerschiebung, shift);
    for (const v of mit.verzoegert) jeAblauf[`${v.ablauf}#${v.nr}`] = (jeAblauf[`${v.ablauf}#${v.nr}`] || 0) + 1;
    if (mit.verzoegert.length) detail.push({ signal: sig, verzoegerteSchritte: mit.verzoegert.length, endeOhne: ohne.ende, endeMit: mit.ende, verschiebungWerktage: shift });
  }
  return { fenster, am, verzoegerteSchritte: verz, signaleBetroffen: sigBetroffen, summeVerschiebungWerktage: summeVerschiebung,
    maxVerschiebungWerktage: maxVerschiebung, wartendeSchritte: Object.fromEntries(Object.entries(jeAblauf).sort()), detail };
}

function ausfall(netz, f) {
  const w = ausfallWirkung(netz, f);
  return { funktion: f, ablaeufeBetroffen: w.betroffen.length, schritteDahinter: w.betroffen.reduce((s, b) => s + b.dahinter, 0),
    ersteBlockade: w.betroffen.map((b) => `${b.ablauf}#${b.nr}`), signaleDerFunktion: w.signale.length };
}

/** Ancrage des étapes déplacées ou nouvelles (verdrahten) : à quelle Aufgabe le titre proposé s'accroche. */
function anker(ablaeufe, schluessel) {
  const vd = verdrahten({ funktionen: FUNKTIONEN, aufgaben: AUFGABEN, ablaeufe, draehte: [], stichtag: STICHTAG });
  const auf = new Map(AUFGABEN.map((a) => [a.id, a]));   // `position` portée par l'Aufgabe
  return schluessel.map((k) => {
    const [id, nr] = k.split("#");
    const z = vd.schritte.find((s) => s.ablauf === id && s.nr === Number(nr));
    if (!z) return { schritt: k, gefunden: false };
    const a = z.aufgabe_id ? auf.get(z.aufgabe_id) : null;
    return { schritt: k, modellFunktion: z.modellFunktion, ankerFunktion: a ? a.funktion_id : null, aufgabePosition: a ? a.position : null, aufgabeNeu: a ? String(a.id).startsWith("qe-") : null,
      sicherheit: z.sicherheit, naehe: z.naehe, umgezogen: z.umgezogen, titelLaenge: ablaeufe.find((x) => x.id === id).schritte.find((s) => s.nr === Number(nr)).titel.length };
  });
}

function pruefModelle(ablaeufe, ids) {
  return ids.map((id) => { const m = ablaeufe.find((a) => a.id === id); const r = ablaufPruefen(m, { funktionen: FUNKTIONEN });
    return { ablauf: id, ok: !!r.ok, fehler: r.ok ? null : r, nameLaenge: m.name.length, schritte: m.schritte.length }; });
}
const befundeVon = (netz, codes) => netzPruefen(netz).filter((b) => codes.includes(b.code)).map((b) => ({ code: b.code, funktion: b.funktion || null, ablauf: b.ablauf || null, ablaeufe: b.ablaeufe || null }));

// ------------------------------------------------------------
//  4. Scénarios
// ------------------------------------------------------------
const IST = EXP.ablaeufe.map((a) => ({ id: a.id, name: a.id, version: a.version, archiviert: a.archiviert, schritte: a.schritte.map((s) => ({ ...s })) }));
const VERTEILUNGEN = {
  ist: IST,
  vorschlag_a: verschieben(IST, VERSCHIEBUNG_A),
  empfohlen: verschieben(IST, [...VERSCHIEBUNG_A, ...VERSCHIEBUNG_B.filter((v) => EMPFOHLEN_B.includes(v.schritt))]),
  vorschlag_ab: verschieben(IST, [...VERSCHIEBUNG_A, ...VERSCHIEBUNG_B]),
};
VERTEILUNGEN.empfohlen_mit_qe = qeAnwenden(VERTEILUNGEN.empfohlen);

const AM = "2026-12-07";                                   // lundi
const FENSTER = { funktion: EL, von: "2026-12-07", bis: "2026-12-18" };   // 2 semaines, 10 jours ouvrés
const AM_VORHER = "2026-11-30";
const BEISPIELE = ["glocke:arbeitsunfall", "glocke:machbarkeit_angenommen", "kalender:woechentlich", "regel:fahrzeug_bedarf", "glocke:fz_panne", "regel:schicht_problem", "glocke:fahrgemeinschaft_fahrer_ausgefallen"];                            // signal arrivé une semaine avant l'absence

const ergebnis = {
  _quelle: "lotD sim-qr.mjs — jumeau origin/m3/train59 (ablaufNetz.js), export prod 28.11 (lecture seule). Aucun nom : ids, dates, nombres.",
  _annahmen: [
    "liens = DRAHT_VORSCHLAEGE avec décision D1 « ja » (draht-entscheidungen-20261128.json) ; NACH_D1 (S96, S97) sans décision dans ce fichier : hors simulation",
    "un lien ende:/schritt: est relayé à la FIN de l'Ablauf source (le jumeau ne relaie qu'en fin) : sous-Abläufe datés au plus tard",
    "toutes les suites conditionnelles sont comptées comme réalisées (pire cas, comme au §12 du concept)",
    "chaque signal de départ pèse 1 (aucune fréquence réelle : la prod n'est pas lue)",
    "chaque étape prend exactement son délai en jours ouvrés RP ; profondeur max = SIM_MAX_TIEFE",
    "absence bornée : extension du parcours du jumeau (simuliereFenster), contrôlée identique au jumeau sans fenêtre",
  ],
  links: { geltend: geltend.length, offen: offen.length, offenIds: offen, nachD1: NACH_D1 },
  verschiebungA: VERSCHIEBUNG_A.map((v) => ({ schritt: v.schritt, nach: v.nach })),
  verschiebungB: VERSCHIEBUNG_B.map((v) => ({ schritt: v.schritt, nach: v.nach })),
  empfohlenB: EMPFOHLEN_B,
  szenarien: {},
};

for (const [name, ablaeufe] of Object.entries(VERTEILUNGEN)) {
  const extra = name.endsWith("_qe") ? QE_DRAEHTE : [];
  AUFGABEN = name.endsWith("_qe") ? [...AUFGABEN_IST, ...QE_AUFGABEN] : AUFGABEN_IST;
  const netz = netzVon(ablaeufe, extra);
  const st = statisch(ablaeufe);
  const ks = kaskaden(netz, { am: AM });
  const ksAus = kaskaden(netz, { am: AM, ausfall: [EL] });
  ergebnis.szenarien[name] = {
    statisch: { ablaeufe: st.ablaeufe, schritte: st.schritte,
      einsatzleitung: st.jeFunktion[EL], sicherung: st.jeFunktion[SI], fuhrpark_uebergabe: st.jeFunktion[FU],
      jeFunktion: st.jeFunktion },
    ausfallWirkung: { einsatzleitung: ausfall(netz, EL), sicherung: ausfall(netz, SI), fuhrpark_uebergabe: ausfall(netz, FU),
      ...(name.endsWith("_qe") ? { projekt_altlasten_steuer: ausfall(netz, PA), ausschreibung_qm: ausfall(netz, AQ) } : {}) },
    kaskaden: zusammenfassen(ks),
    ausfallGanzerZeitraum: zusammenfassen(ksAus),
    abwesenheit2Wochen: fensterWirkung(netz, { am: AM, fenster: FENSTER }),
    abwesenheit2WochenSignalVorher: (({ detail, ...r }) => r)(fensterWirkung(netz, { am: AM_VORHER, fenster: FENSTER })),
    kontrolleFenster: kontrolleFenster(netz, AM),
    netzBefunde: befundeVon(netz, ["schritt_funktion_fehlt", "kreislauf", "funktion_ungenutzt", "verknuepfung_ungueltig"]),
    kaskadenDetail: ks.map(({ last, blockiert, ...k }) => k),
    beispiele: BEISPIELE.map((sig) => {
      const o = simuliereSignal(netz, { signal: sig, am: AM });
      const a = simuliereSignal(netz, { signal: sig, am: AM, ausfall: [EL] });
      const f0 = simuliereFenster(netz, { signal: sig, am: AM }); const f1 = simuliereFenster(netz, { signal: sig, am: AM, fenster: FENSTER });
      return { signal: sig, ablaeufe: new Set(o.zeitlinie.map((z) => z.ablauf)).size, schritte: o.zeitlinie.length, ende: o.ende, last: o.last,
        ohneEL: { schritteGeplant: a.zeitlinie.filter((z) => z.stand === "geplant").length, blockiert: a.blockiert.map((b) => `${b.ablauf}#${b.nr}`), ende: a.ende },
        abwesenheit2Wochen: { verzoegert: f1.verzoegert.map((v) => `${v.ablauf}#${v.nr}`), ende: f1.ende, verschiebungWerktage: werktageZwischen(f0.ende, f1.ende) } };
    }),
  };
}

// Ancrage et validation de l'écran (ablaufPruefen) des étapes déplacées et des modèles Q-E
AUFGABEN = AUFGABEN_IST;
const ankerIst = {
  verschiebungA: anker(VERTEILUNGEN.vorschlag_ab, VERSCHIEBUNG_A.map((v) => v.schritt)),
  verschiebungB: anker(VERTEILUNGEN.vorschlag_ab, VERSCHIEBUNG_B.map((v) => v.schritt)),
};
AUFGABEN = [...AUFGABEN_IST, ...QE_AUFGABEN];
ergebnis.anker = { ...ankerIst,
  qe: anker(qeAnwenden(IST, { optional: true }), [
    ...QE_NEU.flatMap((a) => a.schritte.map((s) => `${a.id}#${s.nr}`)),
    "neue_baustelle#7", "jahresabschluss#6", "nichtkonformitaet#5",
  ]),
};
ergebnis.ablaufPruefen = pruefModelle(qeAnwenden(VERTEILUNGEN.empfohlen, { optional: true }),
  ["ausschreibung_angebot", "qm_jahresbewertung", "steuer_finanzamt", "altfall_klaerung", "projekt_wochenstatus", "neue_baustelle", "jahresabschluss", "nichtkonformitaet",
    ...new Set([...VERSCHIEBUNG_A, ...VERSCHIEBUNG_B].map((v) => v.schritt.split("#")[0]))]);
AUFGABEN = AUFGABEN_IST;
ergebnis.qeBefundeIst = befundeVon(netzVon(IST), ["funktion_ungenutzt"]);

// Garde-fou de sortie : aucun titre, aucun texte libre de l'export dans la sortie
const json = JSON.stringify(ergebnis, null, 1);
for (const a of EXP.aufgaben) if (a.titel.length > 12 && json.includes(a.titel)) throw new Error("titre d'Aufgabe dans la sortie : " + a.funktion_id + "/" + a.position);
for (const a of EXP.ablaeufe) for (const s of a.schritte) if (json.includes(s.titel)) throw new Error("titre d'étape dans la sortie");
writeFileSync(resolve(OUT), json + "\n");
const k = (n) => ergebnis.szenarien[n];
console.log(JSON.stringify(Object.fromEntries(Object.keys(VERTEILUNGEN).map((n) => [n, {
  EL: k(n).statisch.einsatzleitung, SI: k(n).statisch.sicherung, FU: k(n).statisch.fuhrpark_uebergabe,
  kaskaden: (({ lastJeFunktion, ...r }) => r)(k(n).kaskaden), lastTop: Object.entries(k(n).kaskaden.lastJeFunktion).slice(0, 6),
  ausfallEL: k(n).ausfallGanzerZeitraum.blockierteSchritte, ausfallELsig: k(n).ausfallGanzerZeitraum.signaleMitBlockade, ausfallSchritte: k(n).ausfallGanzerZeitraum.schritteGeplant,
  fenster: (({ detail, wartendeSchritte, fenster, ...r }) => r)(k(n).abwesenheit2Wochen), fensterVorher: (({ wartendeSchritte, fenster, ...r }) => r)(k(n).abwesenheit2WochenSignalVorher),
  ausfallWirkungEL: (({ ersteBlockade, ...r }) => r)(k(n).ausfallWirkung.einsatzleitung), kontrolle: k(n).kontrolleFenster, befunde: k(n).netzBefunde,
}])), null, 1));
