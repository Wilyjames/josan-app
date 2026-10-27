// ============================================================
//  r33 · Etappe 3 (Koordinator, Befund 2) — « Medizin. Unterlagen » prüft
//  personal.gesundheit_lesen selbst.
//
//  Weg: Administrator entzieht der Verwaltung in ALLE RECHTE „Gesundheitsdaten
//  lesen“. Vorher: der Menüpunkt blieb (er hing nur an menu.medizinisch), der
//  Reiter öffnete und zeigte die Liste; erst der Server sperrte die Dateien.
//  Jetzt: der Reiter prüft das Recht selbst und zeigt ohne es nur den Hinweis.
//  Der Menüpunkt bleibt: Inhaber-Entscheid 3.2 (QM sieht alle 68 Menüs
//  lesend, rollen-16-pglite) — der Inhalt, nicht das Menü, ist gesperrt.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";

vi.mock("../hooks.js", () => ({ useVerwaltung: () => ({ laedt: false, dokumentTypen: [], maDokumente: [], medizinischZugriffe: [] }) }));
const { default: VerwaltungBereich } = await import("../components/VerwaltungBereich.jsx");

const MIT = [{ rolle: "verwaltung", permission: "menu.medizinisch" }, { rolle: "verwaltung", permission: "personal.gesundheit_lesen" }, { rolle: "administrator", permission: "personal.gesundheit_lesen" }];
// Der Administrator behält das Recht — es ist der Verwaltung ENTZOGEN, nicht ungesät.
const ADMIN = { rolle: "administrator", permission: "personal.gesundheit_lesen" };
const OHNE = [{ rolle: "verwaltung", permission: "menu.medizinisch" }, ADMIN];

afterEach(() => setRechteZeilen([]));

const reiter = () => renderToStaticMarkup(createElement(VerwaltungBereich, {
  view: "medizinisch", drole: "verwaltung", mitarbeiter: [{ id: "ma-1", name: "Anna Muster" }], toast: null, akteur: "V" }));

describe("QM öffnet „Medizin. Unterlagen“", () => {
  it("nur der Hinweis — QM liest keine Gesundheitsdaten", () => {
    setRechteZeilen([]);
    const m = renderToStaticMarkup(createElement(VerwaltungBereich, {
      view: "medizinisch", drole: "qm", mitarbeiter: [{ id: "ma-1", name: "Anna Muster" }], toast: null, akteur: "QM" }));
    expect(m).toContain('data-testid="medizinisch-ohne-recht"');
  });
});

describe("der Reiter", () => {
  it("ohne das Recht: nur der Hinweis, kein Reiter", () => {
    setRechteZeilen(OHNE);
    const m = reiter();
    expect(m).toContain('data-testid="medizinisch-ohne-recht"');
    expect(m).not.toContain('data-anker="medizinisch"');
  });
  it("mit dem Recht: der Reiter (Kontrolle)", () => {
    setRechteZeilen(MIT);
    const m = reiter();
    expect(m).not.toContain('data-testid="medizinisch-ohne-recht"');
    expect(m).toContain('data-anker="medizinisch"');
  });
});
