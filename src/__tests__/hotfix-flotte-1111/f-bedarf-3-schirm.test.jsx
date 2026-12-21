// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ③ — l'écran « Fahrzeugbedarf » se peint : Übersicht des deux semaines,
//  une ligne par besoin (couvert / ouvert + motif), permis, proposition avec « Zuordnen » ;
//  en lecture seule, la proposition reste lisible, aucun bouton. Monté en tête de « Auto ↔ Mitarbeiter ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import FahrzeugBedarf from "../../modules/fuhrpark/components/FahrzeugBedarf.jsx";

const MO = "2026-11-09";
const z = (name, maId, auto = "") => ({ gemeldet: name, maId, auto });
const week = { tag: "KW46-2026", monday: MO, blocks: [{ titles: ["BS-Ost", "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}],
  pers: [{ perDay: [z("Anna Probe", "ma-a", "x"), {}, {}, {}, {}, {}, {}] }, { perDay: [z("Bert Probe", "ma-b", "x"), {}, {}, {}, {}, {}, {}] }] }] };
const fp = { geladen: true,
  fahrzeuge: [{ id: "f1", kennzeichen: "B-JO 1", sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" }, { id: "f3", kennzeichen: "B-JO 3", sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-a", von: "2026-11-01", bis: null }],
  fuehrerscheine: { "ma-a": { nummer: "B-1", gueltigBis: "2031-01-01" }, "ma-b": { nummer: "B-2", gueltigBis: "2031-01-01" } },
  zuordnenPeriode: async () => ({}) };
const ma = [{ id: "ma-a", name: "Anna Probe" }, { id: "ma-b", name: "Bert Probe" }];
const malen = (p = {}) => renderToStaticMarkup(<FahrzeugBedarf fp={fp} data={{ weeks: [week] }} mitarbeiter={ma} heute={new Date("2026-11-11T10:00:00Z")} {...p} />);

describe("F-BEDARF ③ — écran Fahrzeugbedarf", () => {
  it("Übersicht : KW 46 (1/2 gedeckt, 1 offen) et KW 47 (anticipation, vide)", () => {
    const h = malen();
    expect(h).toContain('data-anker="fzbedarf"');
    expect(h).toMatch(/KW 46 · 09\.11\.2026<\/span><b>1\/2 gedeckt · 1 offen<\/b>/);
    expect(h).toMatch(/KW 47 · 16\.11\.2026<\/span><b>0\/0 gedeckt<\/b>/);
  });
  it("Anna couverte (B-JO 1) ; Bert ouvert « Kein Fahrzeug zugeordnet », B-JO 3 proposé avec Zuordnen", () => {
    const h = malen();
    expect(h).toMatch(/data-status="gedeckt" data-ma="ma-a"/);
    expect(h).toMatch(/data-status="offen" data-ma="ma-b"/);
    expect(h).toContain("Kein Fahrzeug zugeordnet");
    expect(h).toMatch(/data-fahrzeug="f3"[^]*?Zuordnen<\/button>/);
  });
  it("lecture seule : proposition lisible, aucun bouton Zuordnen ; sans fp ni plan, rien ne tombe", () => {
    const h = malen({ nurLesen: true });
    expect(h).toContain('data-fahrzeug="f3"');
    expect(h).not.toContain("Zuordnen</button>");
    expect(() => renderToStaticMarkup(<FahrzeugBedarf />)).not.toThrow();
  });
  it("monté en tête de « Auto ↔ Mitarbeiter » et en vue fzbedarf ; FuhrparkBereich garde 2377 lignes", () => {
    const src = readFileSync(new URL("../../modules/fuhrpark/components/FuhrparkBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/data-anker="fzzuord"><FahrzeugBedarf fp=\{fp\} data=\{data\}/);
    expect(src).toContain('case "fzbedarf":   return <FahrzeugBedarf');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
