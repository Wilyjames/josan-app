// ============================================================
//  BA-05 TERRAIN (12.11.2026, M1.ba-05) — GESTE 3 : le Teamleiter voit quel
//  véhicule son équipe tient, et les échéances (TÜV, permis + Kontrolle).
//  Lecture pure, aucune écriture. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { teamFahrzeugLage, teamFahrzeugZaehler } from "../teamFahrzeuge.js";

const NOW = new Date("2026-11-12T10:00:00Z");
const fahrzeuge = [
  { id: "F1", kennzeichen: "B-JS-1", name: "Caddy", mitarbeiterId: "M1", tuevBis: "2026-11-15" },   // dans 3 jours → rouge
  { id: "F2", kennzeichen: "B-JS-2", name: "Crafter", mitarbeiterId: "M2", tuevBis: "2028-01-01" },
];
const fuehrerscheine = {
  M1: { nummer: "P-1", klasse: "B", gueltigBis: "2031-01-01", geprueftAm: "2026-10-01T08:00:00Z", geprueftVon: "P-Bank-Fuhrpark" },
  M2: { nummer: "P-2", klasse: "B", gueltigBis: "2026-12-01" },   // < 60 jours → orange
};
const team = [{ id: "M2", name: "P-Bank-Bea" }, { id: "M1", name: "P-Bank-Ali" }, { id: "M3", name: "P-Bank-Cem" }];

describe("BA-05 terrain · geste 3 — Team-Fahrzeuge", () => {
  const z = teamFahrzeugLage({ fahrzeuge, protokolle: [], fuehrerscheine, team, now: NOW });
  it("une ligne par homme, la pire échéance d'abord", () => {
    expect(z.map((r) => r.maId)).toEqual(["M1", "M3", "M2"]);
  });
  it("le véhicule, son TÜV et le permis avec sa dernière Kontrolle", () => {
    const ali = z[0];
    expect(ali.fahrzeug).toEqual({ id: "F1", kennzeichen: "B-JS-1", name: "Caddy" });
    expect(ali.tuev.stufe).toBe("dringend");
    expect(ali.fuehrerschein.status).toBe("gueltig");
    expect(ali.kontrolle).toEqual({ am: "2026-10-01", wer: "P-Bank-Fuhrpark" });
    const bea = z.find((r) => r.maId === "M2");
    expect(bea.fuehrerschein.status).toBe("laeuft_ab");
    expect(bea.farbe).toBe("orange");
    expect(bea.kontrolle).toBeNull();
  });
  it("sans voiture et sans permis : la ligne le dit, rien n'est inventé", () => {
    const cem = z.find((r) => r.maId === "M3");
    expect(cem.fahrzeug).toBeNull();
    expect(cem.tuev).toBeNull();
    expect(cem.fuehrerschein.status).toBe("fehlt");
  });
  it("le compteur du haut", () => {
    expect(teamFahrzeugZaehler(z)).toEqual({ rot: 2, orange: 1, gruen: 0, grau: 0 });
  });
});

describe("BA-05 terrain · geste 3 — l'écran TeamFahrzeuge se peint", () => {
  it("une ligne par homme, le rouge compté en tête", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { createElement } = await import("react");
    const { default: TeamFahrzeuge } = await import("../components/TeamFahrzeuge.jsx");
    const html = renderToStaticMarkup(createElement(TeamFahrzeuge, { fp: { fahrzeuge, protokolle: [], fuehrerscheine }, team, now: NOW }));
    expect(html).toContain('data-anker="team-fahrzeuge"');
    expect((html.match(/<tr data-id=/g) || []).length).toBe(3);
    expect(html).toContain("B-JS-1 · Caddy");
    expect(html).toContain("kein Firmenwagen");
    expect(html).toContain("noch nicht kontrolliert");
    expect(html).toMatch(/team-fahrzeuge-rot">2 /);
  });
});
