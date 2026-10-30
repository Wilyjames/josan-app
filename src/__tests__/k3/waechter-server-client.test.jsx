// ============================================================
//  K3-FIX-WAECHTER-SERVER · 30.10.2026 — die Client-Befunde aus 08 und 10
//  (Audit Business 08-B4, 08-B7, 08-B8, 10-M1, 10-M2, 10-M4, 10-K3, 10-K4).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import UnterkunftUebersicht from "../../modules/unterkunft/components/UnterkunftUebersicht.jsx";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

const lies = (f) => readFileSync(path.join(process.cwd(), f), "utf8");
afterEach(() => { setRechteZeilen(null); });

const HAUS = { id: "u-test-1", name: "Haus Test", status: "Aktiv", betten: 2, adresse: "Teststraße 1",
  belegungen: [{ id: "b-test-1", bett: "1", name: "Test Person", von: "2026-01-01", bis: "" }] };
const uebersicht = (drole) => renderToStaticMarkup(createElement(UnterkunftUebersicht, {
  unterkuenfte: [HAUS], zuordnungen: [], vertraege: [], zahlungen: [], regeln: {}, baustellen: [], geladen: true, drole }));
const GESTE = 'data-anker="unterkunft.uebersicht.nachfassen.geste"';

describe("08-B7 · „Noch aktuell“ nur mit Schreibrecht", () => {
  it("die Unterkunft sieht den Knopf", () => {
    expect(uebersicht("unterkunft")).toContain(GESTE);
  });
  it("der Teamleiter (nur lesen) sieht ihn nicht, die Zeile bleibt", () => {
    const h = uebersicht("teamleiter");
    expect(h).not.toContain(GESTE);
    expect(h).toContain("Test Person");
  });
  it("die Rechte-Tabelle entscheidet", () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "schreiben.unterkunft" }]);
    expect(uebersicht("teamleiter")).toContain(GESTE);
  });
});

describe("08-B8 · schreibRechte erreicht alle Reiter", () => {
  it("App reicht schreibRechte an UnterkunftBereich", () => {
    expect(lies("src/legacy/App.jsx")).toMatch(/<UnterkunftBereich [\s\S]{0,400}drole=\{drole\} schreibRechte=\{data\.stammdaten\.schreibrechte\|\|null\}/);
  });
  it("UnterkunftBereich gibt sie an die fünf Reiter weiter", () => {
    const B = lies("src/modules/unterkunft/components/UnterkunftBereich.jsx");
    for (const k of ["UnterkunftEntscheidung", "UnterkunftUebersicht", "UnterkunftHaeuser", "UnterkunftZuordnungen", "UnterkunftVertraege"]) {
      const i = B.indexOf("<" + k + " ");
      expect(i, k).toBeGreaterThan(0);
      expect(B.slice(i, B.indexOf("/>}", i)), k).toContain("schreibRechte={schreibRechte}");
    }
  });
  it("jeder Reiter fragt darfSchreiben mit der Überschreibung", () => {
    for (const f of ["UnterkunftEntscheidung", "UnterkunftUebersicht", "UnterkunftHaeuser", "UnterkunftZuordnungen", "UnterkunftVertraege"]) {
      expect(lies(`src/modules/unterkunft/components/${f}.jsx`), f).toMatch(/darfSchreiben\("unterkunft", drole, schreibRechte\)/);
    }
  });
});
