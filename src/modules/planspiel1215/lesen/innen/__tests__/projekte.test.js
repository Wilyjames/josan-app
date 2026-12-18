// PLANSPIEL-3 · 18.12.2026 — banc de l'intérieur Projekte / Aufträge (lesen/innen/projekte.js).
import { describe, it, expect } from "vitest";
import { lesenInnenProjekte, INNEN_SCHLUESSEL, INNEN_PROJEKTE_SCHALTER } from "../projekte.js";
import { NICHT_GELESEN } from "../_innen.js";
import { VERTRAG, quellePur, daten, wocheKw51 } from "./_domaenen-hilfe.js";

const Q = {
  projekte: [
    { id: "p1", titel: "Gleisbau Nord", kunde: "DB InfraGO", pnr: "P-1", anrs: ["A-100"], zeitraum: { von: "2026-10-01", bis: "2026-12-31" }, budget: 250000, preise: { SiPo: 41.5 } },
    { id: "p2", titel: "Brücke West", kunde: "Stadtwerke", anrs: ["A-200"], zeitraum: { von: "2027-03-01", bis: "2027-06-30" } },
    { id: "p3", titel: "Ohne A-Nummer", kunde: "X", anrs: [], zeitraum: { von: "2026-12-01" } },
  ],
  nachtraege: [
    { id: "n1", projektId: "p1", nr: "N-001", typ: "stunden", status: "eingereicht", betrag: 1234.5, betreff: "Mehrstunden wegen Regen" },
    { id: "n2", projektId: "p1", nr: "N-002", typ: "frei", status: "abgerechnet", updatedAt: "2026-11-02T10:00:00Z" },
  ],
  weeks: wocheKw51(),
  baustellen: [{ id: "bs1", name: "BS Nord" }],
  signale: [{ code: "lv_alarm", objektId: "projekt:p1" }],
};
const O = { heute: "2026-12-18", rechte: ["projekte"] };

describe("Projekte / Aufträge", () => {
  it("contrat, clé ; KW 51 : p1 (4 Schichten A-100) et p3 ; p2 hors KW ; Nachtrag eingereicht", () => {
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_projekte_1218");
    expect(INNEN_PROJEKTE_SCHALTER).toBe(INNEN_SCHLUESSEL);
    const r = lesenInnenProjekte(Q, { ...O, profil: "projektmanager" });
    for (const k of VERTRAG) expect(r).toHaveProperty(k);
    expect(r.objekte.map((o) => o.id)).toEqual(["nachtrag:n1", "projekt:p1", "projekt:p3"]);
    const p1 = r.objekte.find((o) => o.id === "projekt:p1");
    expect(p1.werte).toEqual({ kunde: "DB InfraGO", pnr: "P-1", von: "2026-10-01", bis: "2026-12-31", schichtenInKw: 4, nachtraegeOffen: 1 });
    expect(r.links).toEqual(expect.arrayContaining([{ von: "projekt:p1", nach: "baustelle:bs1", art: "baustelle" }, { von: "projekt:p1", nach: "kasten:2", art: "schicht_in_kw" },
      { von: "nachtrag:n1", nach: "projekt:p1", art: "zu_projekt" }]));
    expect(r.objekte[0]).toMatchObject({ titel: "Stunden über Soll", zustandText: "eingereicht", werte: { nr: "N-001" } });
    const ab = Object.fromEntries(r.ablaeufe.map((a) => [a.ablaufId, a.laufend]));
    expect(ab).toMatchObject({ projekte_ablauf_nachtrag_entscheiden: 1, projekte_ablauf_projekt_aufsetzen: 1 });
    expect(r.signale[0].anzahl).toBe(1);
  });
  it("KW 45 : le Nachtrag abgerechnet ce jour-là ; p2 en KW 10/2027", () => {
    expect(lesenInnenProjekte(Q, { ...O, heute: "2026-11-02", profil: "chefin" }).objekte.map((o) => o.id)).toContain("nachtrag:n2");
    expect(lesenInnenProjekte(Q, { ...O, heute: "2027-03-03", profil: "chefin" }).objekte.map((o) => o.id)).toContain("projekt:p2");
  });
  it("sans écran : verweigert", () => {
    expect(lesenInnenProjekte(Q, { ...O, profil: "kraftstoff", rechte: ["plan"] })).toEqual({ domaene: "projekte", verweigert: true });
  });
  it("jamais : budget, prix, montant, texte libre", () => {
    const s = daten(lesenInnenProjekte(Q, { ...O, profil: "chefin" }));
    expect(s).not.toMatch(/250000|41\.5|1234|betrag|budget|preis|Regen|betreff/i);
  });
  it("sources absentes : « nicht gelesen »", () => {
    const r = lesenInnenProjekte({}, { ...O, profil: "chefin" });
    expect(r.objekte).toEqual([]);
    expect(r.ablaeufe.every((a) => a.laufend === NICHT_GELESEN)).toBe(true);
  });
  it("source pure", () => quellePur("projekte.js"));
});
