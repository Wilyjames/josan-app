import { describe, it, expect, afterEach } from "vitest";
import { schichtSegment, tagSegment } from "../lesen/zeit.js";
import { planLesen } from "../lesen/planLesen.js";
import { personenLesen } from "../lesen/personenLesen.js";
import { personalPruefen } from "../motor.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { personalLage, teilenPruefen, V2_PERSONAL_SCHALTER } from "../index.js";

describe("R-B · temps de Berlin (mêmes instants en UTC et à Berlin)", () => {
  it("lundi 14.12.2026 22:00 → mardi 6:00 = 8 Std., instants absolus fixes", () => {
    const s = schichtSegment("2026-12-14", "22:00", "06:00");
    expect(s.bis - s.von).toBe(480);
    expect(new Date(s.von * 60000).toISOString()).toBe("2026-12-14T21:00:00.000Z");
  });
  it("heure d'été (29.03.2026) : 22–6 dure 7 Std. ; heure d'hiver (25.10.2026) : 9 Std.", () => {
    const e = schichtSegment("2026-03-28", "22:00", "06:00"); expect(e.bis - e.von).toBe(7 * 60);
    const h = schichtSegment("2026-10-24", "22:00", "06:00"); expect(h.bis - h.von).toBe(9 * 60);
    expect(tagSegment("2026-10-25").bis - tagSegment("2026-10-25").von).toBe(25 * 60);
  });
  it("heure illisible : la journée de Berlin, signalée", () => {
    expect(schichtSegment("2026-12-14", "", "").zeitGelesen).toBe(false);
  });
});

describe("R-B · lecteur du plan", () => {
  const schicht = { engagementId: "KW51|0|0", baustelle: "A", datum: "2026-12-14", von: "22:00", bis: "06:00",
    personen: [{ maId: "m1", name: "P1", funktion: "150 SA", zweitfunktion: "250 BAE" }, { maId: "", name: "P2", funktion: "100 SI" }], offenePosten: ["100 SI"] };
  it("sans Sollbesetzung : le besoin vient du plan (postes tenus + ouverts) et le dit", () => {
    const r = planLesen([schicht]);
    expect(r.bedarfe[0].posten).toEqual([{ funktion: "150", anzahl: 1, pflicht: true }, { funktion: "250", anzahl: 1, pflicht: true }, { funktion: "100", anzahl: 2, pflicht: true }]);
    expect(r.hinweise.map((h) => h.code)).toContain("BEDARF_AUS_PLAN");
    expect(r.zuteilungen.map((z) => [z.ressourceId, z.rolle, !!z.zweitfunktion])).toEqual([["m1", "150", false], ["m1", "250", true], ["name:p2", "100", false]]);
  });
  it("avec Sollbesetzung : le Soll fait foi ; le moteur voit le SI ouvert", () => {
    const r = planLesen([{ ...schicht, soll: [{ funktion: "150 SA", anzahl: 1 }, { funktion: "250 BAE", anzahl: 1 }, { funktion: "100 SI", anzahl: 2 }] }]);
    const res = personalPruefen({ ...r, ressourcen: [], quellen: {} });
    expect(res.summe.postenGesamt).toBe(4);
  });
});

describe("R-B · lecteur du personnel (juges de la maison injectés)", () => {
  it("absence : seule l'existence passe ; le motif rendu par le juge n'est jamais recopié", () => {
    const richter = {
      abwesenheitAm: (q, ma, iso) => (ma.id === "m1" && iso === "2026-12-14" ? { typ: "krank", grund: "privat" } : null),
      schulungAm: () => null,
      qualifikationFuer: (q, n, c, d) => (c === "100" ? (d.getDate() === 15 ? "abgelaufen" : "ja") : "fehlt"),
    };
    const r = personenLesen({ mitarbeiter: [{ id: "m1", name: "P1" }], qualis: [], antraege: [{}], schulungen: [], verf: { m1: { "2026-12-14": "ja", "2026-12-15": "nein" } },
      tage: ["2026-12-14", "2026-12-15", "2026-12-16"], funktionen: ["100"], richter });
    const e = r.ressourcen[0].eigenschaften;
    expect(JSON.stringify(r)).not.toMatch(/krank|privat/);
    expect(e.sperren).toEqual([tagSegment("2026-12-14")].map((s) => ({ von: s.von, bis: s.bis })));
    expect(e.nein).toHaveLength(1);
    expect(e.unsicher).toHaveLength(1);   // le 16 : rien déclaré
    expect(e.funktionen["100"].abgelaufen).toHaveLength(1);
    expect(e.funktionen["100"].gueltig).toHaveLength(2);
    expect(r.quellen).toEqual({ Stammdaten: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen", Schulungen: "gelesen", "Verfügbarkeit": "gelesen" });
  });
  it("registre non lu : « nicht gelesen », funktionen null (candidat à confirmer)", () => {
    const r = personenLesen({ mitarbeiter: [{ id: "m1", name: "P1" }], tage: ["2026-12-14"], funktionen: ["100"] });
    expect(r.ressourcen[0].eigenschaften.funktionen).toBeNull();
    expect(r.quellen.Qualifikationen).toBe("nicht gelesen");
  });
});

describe("R-B · clé concept:v2_personal_1216 (AUS par défaut)", () => {
  afterEach(() => schalterLeserSetzen(null));
  const e = { bedarfe: [{ engagementId: "A", segment: { von: 0, bis: 480 }, posten: [{ funktion: "SI", anzahl: 1, pflicht: true }] }], ressourcen: [] };
  it("sans carte, ou toute autre valeur que « an » : rien n'est calculé", () => {
    expect(personalLage(e)).toBeNull();
    schalterLeserSetzen(() => ({ [V2_PERSONAL_SCHALTER]: "aus" }));
    expect(personalLage(e)).toBeNull();
    expect(teilenPruefen(e, {})).toBeNull();
  });
  it("« an » : le moteur répond", () => {
    schalterLeserSetzen(() => ({ [V2_PERSONAL_SCHALTER]: "an" }));
    expect(personalLage(e).verdikte[0].zustand).toBe("nicht_moeglich");
  });
});
