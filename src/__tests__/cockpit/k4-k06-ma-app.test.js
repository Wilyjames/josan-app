// ============================================================
//  COCKPIT-TEST K4 · Kapitel 06 „Die Anwendung für Mitarbeiter“ (Phase A).
//  Logik-Regeln direkt, Schirme über ihre Anker im Quelltext (wie die Register-Bänke).
//  Katalog : docs/COCKPIT-TEST/K4-K06-KATALOG.md. Grün = Wache ; `it.fails` = gefundener Befund.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MA_REITER } from "../../ma/maSchale.js";
import { ablehnungGrundFehler, bestaetigungErneutNoetig, relanceStufe } from "../../modules/bestaetigung/versionierung.js";
import { buildAbsences, isAbsent } from "../../lib/woche.js";
import { LANGS } from "../../i18n.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
/** Der Körper einer Funktion des Monolithen (bis zur nächsten Funktion auf Spalte 0). */
const fn = (name) => {
  const i = APP.indexOf(`\nfunction ${name}(`);
  expect(i, name).toBeGreaterThan(0);
  const j = APP.indexOf("\nfunction ", i + 10);
  return APP.slice(i, j > 0 ? j : undefined);
};
const ohneKommentare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const MAPPE = lies("src/components/SakraMappe.jsx");

describe("K06 · Heute und die persönliche Schichtmappe", () => {
  it("K06.1 · die MA-App hat die Bereiche der Beschreibung (Heute, Plan, Stunden, Chat, Material, Anträge, Profil)", () => {
    expect(MA_REITER.map(([, l]) => l)).toEqual(["Heute", "Plan", "Stunden", "Chat", "Material", "Anträge", "Profil"]);
    for (const id of ["heute", "plan", "stunden", "chat", "material", "antr", "profil"]) expect(APP).toContain(`tab==="${id}"&&`);
  });
  it("K06.2 · Heute zeigt die eigene Schicht : Zeit, Treffpunkt, Funktion, offene Punkte, Dokumente", () => {
    expect(APP).toMatch(/tab==="heute"&&!maDokId&&<SakraMappe /);
    expect(MAPPE).toMatch(/<Wert v=\{e\.uhrzeit\} \/>/);
    expect(MAPPE).toContain('data-anker="sakra-mappe-treffpunkt"');
    expect(MAPPE).toContain('data-anker="sakra-mappe-funktion"');
    expect(MAPPE).toMatch(/Dokumente/);
    expect(MAPPE).toMatch(/offen/i);
  });
  it("K06.3 · aus der Mappe öffnet sich der Schicht-Chat", () => {
    expect(MAPPE).toMatch(/data-anker="sakra-mappe-chat-oeffnen"[\s\S]{0,120}gehe\(\{ tab: "chat"/);
    expect(APP).toMatch(/onGehZu=\{\(z\)=>\{if\(!z\)return;if\(z\.tab\)setTab\(z\.tab\)/);
  });
  it("K06.4 · fehlende oder nicht gemessene Angaben sind sichtbar markiert, nie leer (nicht als erledigt)", () => {
    expect(MAPPE).toMatch(/const Wert = \(\{ v \}\) => \(v \? <>\{v\}<\/> : <em className="sm-leer">\{tt\("nicht angegeben"\)\}<\/em>\)/);
    expect(MAPPE).toContain('tt("Nicht gemessen")');
    expect(lies("src/modules/smart/components/LageMitarbeiter.jsx")).toMatch(/nicht gemessen/);
  });
});

describe("K06 · Plan und Bestätigung", () => {
  const PLAN = fn("MaPlan");
  it("K06.5 · der Plan zeigt Baustelle, Kunde, Zeitraum, Ansprechpartner und Team", () => {
    expect(PLAN).toMatch(/<b>\{e\.baustelle\}<\/b><span className="mc-time">\{e\.uhrzeit\}<\/span>/);
    expect(PLAN).toMatch(/\{sm\.kunde\}/);
    expect(PLAN).toMatch(/👤 Ansprechpartner:/);
    expect(PLAN).toMatch(/<MaSchichtInfo m=\{sm\}/);   // Team, Fahrzeug, Material (schichtModell, Wortlaut 552)
  });
  it("K06.6 · Bestätigen oder Ablehnen — Ablehnen nur mit Begründung", () => {
    expect(PLAN).toMatch(/<SchichtBestaetigung e=\{e\} status=\{bst\}/);
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "" })).toMatch(/Ablehnungsgrund ist Pflicht/);
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "Arzttermin" })).toBe(null);
    expect(ablehnungGrundFehler({ status: "bestaetigt", grund: "" })).toBe(null);
  });
  it("K06.7 · eine wesentliche Änderung verlangt eine neue Bestätigung, eine unwesentliche nicht", () => {
    const alt = { d: "2026-11-02", u: "07:00-16:00", b: "Baustelle A", t: "Bf Nord", f: "100" };
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, b: "Baustelle B" } }).noetig).toBe(true);
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, d: "2026-11-03" } }).noetig).toBe(true);
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, u: "07:30-16:30" } }).noetig).toBe(false);   // Uhrzeit : gesagt, nicht neu bestätigt (Ordre 22.10)
    expect(PLAN).toContain('tt("Geänderte Schichten bitte neu bestätigen")');
  });
  it("K06.8 · Route, Kontakt (Telefon) und Kalenderexport (.ics)", () => {
    expect(PLAN).toMatch(/treffpunktRoute\(e\.tp\)&&<a className="linkbtn" href=\{treffpunktRoute\(e\.tp\)\}/);
    expect(PLAN).toMatch(/href=\{?[`"]tel:/);
    expect(PLAN).toMatch(/downloadText\(`Josan_Schichten_\$\{slug\(name\)\}\.ics`,buildICS\(/);
  });
});

describe("K06 · Bereiche", () => {
  it("K06.9 · Stunden : Netto-Stunden je Tag/Woche/Monat und das Urlaubskonto", () => {
    const S = fn("MaStunden");
    expect(S).toMatch(/NETTO-ARBEITSSTUNDEN/);
    expect(S).toMatch(/\[\["tag",tt\("Tag"\)\],\["woche",tt\("Woche"\)\],\["monat",tt\("Monat"\)\]\]/);
    expect(S).toMatch(/urlaubKonto/);
  });
  it("K06.10 · Chat : mit den Kollegen der Schichten und mit der Disposition (Themen der Bürobereiche)", () => {
    const C = fn("MaChat");
    expect(C).toMatch(/setSeg\("team"\)\}>👥 \{tt\("Schichten"\)\}/);
    expect(C).toMatch(/setSeg\("dispo"\)\}>\{tt\("Disposition"\)\}/);
    expect(C).toMatch(/TOPICS\[/);
  });
  it("K06.11 · Material : übernommenes Material, offene Rückgaben, schichtbezogen", () => {
    expect(APP).toMatch(/tab==="material"&&<MaterialMaBereich maName=\{name\} maId=\{me\?\.id\} weeks=\{data\.weeks\}/);
    const M = lies("src/modules/material/components/MaterialMaBereich.jsx");
    expect(M).toMatch(/offeneRueckgabeMenge/);
    expect(M).toMatch(/BEI MIR/);
  });
  it("K06.12 · Anträge : Urlaub, Krankmeldung, Kraftstoff, Sonstiges — mit Bearbeitungsstand", () => {
    const A = fn("MaAntraege");
    for (const m of ['setModal("urlaub")', 'setModal("krank")', 'setBereich("kraftstoff")', 'setModal("sonstige")']) expect(A).toContain(m);
    expect(A).toMatch(/<span className=\{"st-chip "\+a\.status\}>/);
  });
  it("K06.13 · Profil : Startpunkt/Adresse, Telefon, Notfallkontakt, Verfügbarkeit, Darstellung", () => {
    const P = fn("MaProfil");
    for (const t of ['tt("Startpunkt / Adresse")', 'tt("Telefon")', 'tt("Notfallkontakt — Name")', 'tt("Notfallkontakt — Telefon")', "MEINE VERFÜGBARKEIT", 'tt("Hell oder dunkel")', 'tt("Schriftgröße")']) expect(P).toContain(t);
  });
  // FRAGE (kein Fehler des Codes) : die Beschreibung verspricht „Sprache pflegen“ ; seit dem 26.10.2026 spricht die App
  // nur Deutsch (Entscheid des Inhabers, src/i18n.js:1) — der MA kann keine Sprache wählen.
  it.fails("K06.13b · Profil : der MA kann seine Sprache wählen (mehr als eine Sprache)", () => {
    expect(LANGS.length).toBeGreaterThan(1);
  });
});

describe("K06 · Grenzen", () => {
  it("K06.14 · Verfügbarkeit ist keine Genehmigung : nur ein GENEHMIGTER Antrag macht abwesend", () => {
    const tag = "2026-11-10";
    const eingereicht = [{ name: "Muster", typ: "urlaub", status: "eingereicht", von: tag, bis: tag }];
    const genehmigt = [{ ...eingereicht[0], status: "genehmigt" }];
    expect(isAbsent(buildAbsences(eingereicht), "Muster", new Date(tag + "T12:00:00"))).toBeFalsy();
    expect(isAbsent(buildAbsences(genehmigt), "Muster", new Date(tag + "T12:00:00"))).toBeTruthy();
    // die Verfügbarkeit (state:verf) speist die Abwesenheiten nicht
    expect(lies("src/lib/woche.js")).not.toMatch(/export function buildAbsences\([^)]*verf/);
  });
  it("K06.15 · Krankmeldung, Problem auf der Baustelle und nachträgliche Absage lösen je einen eigenen Vorgang aus", () => {
    expect(fn("MaAntraege")).toContain('setModal("krank")');
    expect(APP).toMatch(/data-anker="heute\.abweichung\.tor"><MaAbweichungMelden/);
    expect(relanceStufe({ abgelehnt: true }).stufe).toBe("ersatz");
  });
  it("K06.16 · die Stundenübersicht zeigt keine Lohnbeträge und keine Zuverlässigkeitsnoten", () => {
    const S = ohneKommentare(fn("MaStunden"));
    expect(S).not.toMatch(/€|Stundensatz|Lohnsatz|Zuverlässig|Bewertung|score/i);
  });
});
