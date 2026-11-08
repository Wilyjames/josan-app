// ============================================================
//  30.10.2026 — QCM-Los LOS-DOC2 : Glossar „Begriffe auf einen Blick" der
//  Cockpit-Beschreibung (docs/COCKPIT-TEST/beschreibung.txt) nach den
//  Antworten des Inhabers (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md).
//  Rot auf der Basis, grün auf dem Kopf.
//
//   K30.2   a) Corriger le glossaire      — „Disposition“ = die ganze Büro-Seite
//   K30.8   a) Garder les mots de l'écran — Schirm bleibt, Glossar erklärt „Zeitbefund“
//   K30.13  a) Élargir le glossaire       — „Nachtrag“ hat drei Bedeutungen
//   K30.15  a) Oui, compléter             — „Abweichung“ in mehreren Kontexten
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const TEXT = lies("../../docs/COCKPIT-TEST/beschreibung.txt");

// Der Glossarteil: ab „Begriffe auf einen Blick“ bis zu den Quellen.
const GLOSSAR = TEXT.slice(TEXT.indexOf("Begriffe auf einen Blick\nDie wichtigsten"), TEXT.indexOf("Quellengrundlage und Einordnung\nDiese Beschreibung"));
// Zeilen „  Begriff      Bedeutung …“ (Spalte 1 ab Spalte 2, Spalte 2 ab Spalte 45) mit ihren Folgezeilen.
const zeilen = GLOSSAR.split("\n");
const EINTRAEGE = {};
let aktuell = null;
for (const z of zeilen) {
  const m = /^ {2}(\S.*?) {2,}(\S.*)$/.exec(z);
  if (m && z.length > 45 && z.slice(2, 45).trim() === m[1]) { aktuell = m[1]; EINTRAEGE[aktuell] = m[2]; }
  else if (aktuell && /^ {45}\S/.test(z)) EINTRAEGE[aktuell] += " " + z.trim();
  else aktuell = null;
}
const GLATT = GLOSSAR.replace(/\s+/g, " ");

describe("QCM LOS-DOC2 · Glossar der Beschreibung", () => {
  it("der Glossar-Lesehelfer findet die vier Einträge", () => {
    for (const b of ["Disposition", "Zeitbefund", "Nachtrag", "Abweichung / NK"]) expect(EINTRAEGE[b], b).toBeTruthy();
  });

  it("K30.2 — Disposition ist die ganze Büro-Seite (Anmeldeart und jedes Büro-Profil), im engeren Sinn die Planung", () => {
    const e = EINTRAEGE["Disposition"];
    expect(e).toContain("Die Büro-Seite der Anwendung");
    expect(e).toContain("die Anmeldeart „Disposition“");
    expect(e).toContain("jedes Profil mit Dispositions-Rolle");
    expect(e).toContain("Im engeren Sinn die Planung und laufende organisatorische Steuerung der Einsätze");
  });

  it("K30.2 — belegt im Code: Anmeldung und Büro-Personal sagen so", () => {
    expect(lies("../AuthGate.jsx")).toContain("Bitte zuerst „Mitarbeiter“ oder „Disposition“ wählen.");
    expect(lies("../modules/lohn/components/BueroPersonal.jsx")).toContain("jedes Profil mit Dispositions-Rolle");
  });

  it("K30.8 — Zeitbefund: Schirm sagt Zeiterfassung / Präsenz / Feststellung, das Glossar sagt es auch", () => {
    const e = EINTRAEGE["Zeitbefund"];
    expect(e).toContain("Herkunftsbezogene Feststellung zu Anwesenheit und tatsächlicher Arbeitszeit");
    expect(e).toContain("„Zeiterfassung“, „Präsenz“ oder „Feststellung“");
    expect(e).toContain("nur in Meldungen und im Verlauf");
  });

  it("K30.8 — belegt im Code: der Schirm nennt „Zeitbefund“ in keinem tt(), der Verlauf schon", () => {
    const ze = lies("../modules/zeitbefund/components/Zeiterfassung.jsx");
    expect(ze).not.toMatch(/tt\("[^"]*Zeitbefund/);
    expect(ze).toMatch(/tt\("Präsenz"\)/);
    expect(lies("../modules/verlauf/aktionen.js")).toContain("Zeitbefund korrigiert");
  });

  it("K30.13 — Nachtrag hat drei Bedeutungen: Vertrag, späte Korrektur nach Monatsabschluss, Tankgeld", () => {
    const e = EINTRAEGE["Nachtrag"];
    expect(e).toContain("drei Bedeutungen");
    expect(e).toContain("(1) Vertragsnachtrag");
    expect(e).toContain("(2) späte Korrektur nach dem Monatsabschluss");
    expect(e).toContain("(3) Nachtrag zu einer Tankgeld-Anfrage");
  });

  it("K30.13 — belegt im Code: alle drei Verwendungen stehen so am Schirm", () => {
    expect(lies("../modules/zeitbefund/components/Zeiterfassung.jsx")).toContain("Nachtrag nach Monatsabschluss");
    expect(lies("../modules/kraftstoff/components/MeineAnfragen.jsx")).toContain("Betrag des Nachtrags €");
    expect(lies("../legacy/App.jsx")).toContain("Projekte & Nachträge");
  });

  it("K30.15 — Abweichung: QM-Fall, aber auch Plan/Ist und gesendeter Betrag gegen Vorschlag", () => {
    const e = EINTRAEGE["Abweichung / NK"];
    expect(e).toContain("Mehrere Kontexte");
    expect(e).toContain("Im QM ein geführter Fall");
    expect(e).toContain("Unterschied zwischen Plan und Ist");
    expect(e).toContain("gesendeten Betrag und dem Vorschlag");
  });

  it("K30.13 / K30.15 — der Kasten „Eine Bezeichnung, mehrere Kontexte“ nennt Nachtrag und Abweichung neben Freigabe", () => {
    expect(GLATT).toContain("Ebenso hat Nachtrag drei Bedeutungen und Abweichung mehrere Kontexte");
  });
});
