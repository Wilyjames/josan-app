// ============================================================
//  R33 · NOTATION — wer darf hier schreiben?
//
//  Seit dem 24.10.2026 (Hotfix, Ordre de Wilfrid, lib/roles.js
//  `notation.standard`) schreiben NUR master, chefin und einsatzleiter
//  Bewertungen und Schuldfragen. Der Teamleiter behält die ANSICHT
//  (« il peut voir sans écrire »). Das Écran zeigte ihm trotzdem jeden
//  Schreib-Knopf — Stellungnahme erfassen, Schuldfrage entscheiden und
//  zurücknehmen, Erledigt, Löschen, Vorschlag annehmen/ablehnen, Notenpunkte
//  buchen, Bewertungsregeln ändern — und das KV-Repository nahm alles an.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const DATEN = { wert: null };
vi.mock("../hooks.js", () => ({
  useNotation: () => DATEN.wert,
}));
vi.mock("../../bestaetigung/index.js", () => ({
  useBestaetigung: () => ({ statusMap: {} }),
  alleSchichtenVon: () => [],
  offeneVon: () => [],
}));

const { default: StellungnahmeBereich } = await import("../components/StellungnahmeBereich.jsx");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");

const MA = [{ id: "ma-1", name: "Tomasz Nowak" }, { id: "ma-2", name: "Marek Lis" }];
const aktion = async () => ({});
const basis = (extra = {}) => ({
  laedt: false,
  bewertungEreignisse: [{ id: "b1", mitarbeiterId: "ma-1", quelle: "ln_verspaetung", delta: -2,
    createdAt: "2026-10-01T08:00:00.000Z" }],
  stellungnahmen: [{ id: "st1", status: "offen", betreff: "Verspätung", baustelle: "BS-1",
    verursacher: ["ma-1"], createdAt: "2026-10-01T08:00:00.000Z" }],
  notenVorschlaege: [{ id: "v1", status: "vorgeschlagen", quelle: "puenktlichkeit", delta: -1,
    mitarbeiterId: "ma-2", minutenVerspaetung: 12, createdAt: "2026-10-02T08:00:00.000Z" }],
  regeln: null, regelnEigen: false, refresh: () => {},
  regelnSpeichern: aktion, regelnZuruecksetzen: aktion, bewertungHinzufuegen: aktion,
  ereignisEntscheiden: aktion, stellungnahmeSpeichern: aktion, stellungnahmeAntworten: aktion,
  stellungnahmeStatus: aktion, schuldEntscheiden: aktion, stellungnahmeLoeschen: aktion,
  bewertungLoeschen: aktion,
  ...extra,
});
const render = (drole) => renderToStaticMarkup(
  <StellungnahmeBereich akteur={drole} drole={drole} mitarbeiter={MA} toast={() => {}} />);

const SCHREIBGESTEN = [
  ["＋ Erfassen", "Stellungnahme erfassen"],
  ["Schuldfrage entscheiden", "Schuldfrage entscheiden"],
  ["data-wert=\"erledigt\"", "Erledigt"],
  ["notation.notation.stellungnahme-loeschen", "Löschen"],
  ["notation.notation.ereignis-entscheiden", "Vorschlag annehmen/ablehnen"],
  ["notation.notation.bewertung-hinzufuegen", "Notenpunkt buchen"],
  ["Bewertungsregeln", "Bewertungsregeln"],
];

beforeEach(() => { DATEN.wert = basis(); setSchreibRechteAktuell(null); });

describe("R33 · Notation — Schreibrecht nach der Matrix", () => {
  it("einsatzleiter (schreibt) sieht alle Schreib-Gesten", () => {
    const html = render("einsatzleiter");
    for (const [marke, was] of SCHREIBGESTEN) expect(html, was).toContain(marke);
  });

  it("teamleiter (nur Ansicht seit 24.10) sieht KEINE Schreib-Geste", () => {
    const html = render("teamleiter");
    for (const [marke, was] of SCHREIBGESTEN) expect(html, was + " beim Teamleiter").not.toContain(marke);
    expect(html).toContain("Nur Lesen");
    // Lesen bleibt: die Stellungnahme und die Note sind sichtbar.
    expect(html).toContain("Verspätung");
    expect(html).toContain("Tomasz Nowak");
  });

  it("eine Überschreibung in den Stammdaten gibt dem Teamleiter das Schreiben zurück", () => {
    setSchreibRechteAktuell({ notation: ["master", "chefin", "einsatzleiter", "teamleiter"] });
    const html = render("teamleiter");
    expect(html).toContain("＋ Erfassen");
  });
});
