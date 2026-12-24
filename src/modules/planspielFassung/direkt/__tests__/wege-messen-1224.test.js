// JUMEAU-1 · 24.12.2026 (N8) : la ville mesure elle-même les distances qui manquent, par la porte du Wochenplan.
import { describe, it, expect, beforeEach } from "vitest";
import { wegeMessenAnstossen, wegeMessenAn, _wegeMessenLeer, WEGE_MESSEN_SCHALTER, WEGE_PAUSE_MS } from "../wegeMessen1224.js";
import { profileVonSeite } from "../ich.js";

const an = (k) => k === WEGE_MESSEN_SCHALTER, aus = () => false;
const welt = () => {
  const rufe = [];
  const porte = {
    darf: (profile) => profile.includes("chefin"),
    stammdaten: async () => ({ baustellenAdr: { "Übung Nord": "Musterweg 1, 12345 Musterstadt" }, mitarbeiter: [{ id: "m1", start: "Beispielallee 2, 54321 Beispielhausen" }, { id: "m2" }] }),
    wochen: async () => [{ monday: "2026-12-21" }],
    einsaetze: () => [{ baustelle: "Übung Nord", maId: "m1" }, { baustelle: "Übung Nord", maId: "m2" }, { baustelle: "Ohne Adresse", maId: "m1" }],
    personenDer: (name, { einsaetze, mitarbeiter }) => { const da = new Set(einsaetze.filter((e) => e.baustelle === name).map((e) => e.maId)), l = mitarbeiter.filter((m) => da.has(m.id)); return { mit: l.filter((m) => m.start), ohne: l.filter((m) => !m.start).length }; },
    adresse: (buch, name) => buch[name] || "",
    werkzeug: async () => ({ name: "T" }),
    messen: async (o) => { rufe.push(o); return { gemessen: 1, geschaetzt: 0, unbekannt: 0, offen: 0 }; },
  };
  return { porte, rufe };
};

describe("planspielFassung · direkt · wegeMessen1224", () => {
  beforeEach(() => _wegeMessenLeer());

  it("clé éteinte : rien n'est demandé, rien ne part", async () => {
    const { porte, rufe } = welt();
    expect(wegeMessenAn(aus)).toBe(false);
    expect(wegeMessenAnstossen({ profile: ["chefin"], an: aus, porte })).toBe(null);
    expect(rufe).toEqual([]);
  });

  it("clé allumée : chaque Baustelle planifiée qui a une adresse est mesurée pour les personnes qui ont une adresse de départ", async () => {
    const { porte, rufe } = welt();
    const b = await wegeMessenAnstossen({ profile: ["chefin"], an, porte });
    expect(b).toEqual({ orte: 1, gemessen: 1, geschaetzt: 0, unbekannt: 0, offen: 0 });
    expect(rufe).toHaveLength(1);
    expect(rufe[0].adresse).toBe("Musterweg 1, 12345 Musterstadt");
    expect(rufe[0].personen.map((p) => p.id)).toEqual(["m1"]);
  });

  it("sans le droit d'écrire le Wochenplan : rien n'est mesuré", async () => {
    const { porte, rufe } = welt();
    expect(await wegeMessenAnstossen({ profile: ["qm"], an, porte })).toEqual({ grund: "recht" });
    expect(rufe).toEqual([]);
  });

  it("un seul passage à la fois, et le suivant attend", async () => {
    const { porte, rufe } = welt();
    const a = wegeMessenAnstossen({ profile: ["chefin"], an, porte }), b = wegeMessenAnstossen({ profile: ["chefin"], an, porte });
    expect(b).toBe(a); await a;
    expect(wegeMessenAnstossen({ profile: ["chefin"], an, porte })).toBe(null);
    expect(wegeMessenAnstossen({ profile: ["chefin"], an, porte, jetzt: Date.now() + WEGE_PAUSE_MS + 1000 })).not.toBe(null);
    expect(rufe.length).toBeGreaterThanOrEqual(1);
  });

  it("une porte qui tombe ne lève jamais", async () => {
    const { porte } = welt();
    expect(await wegeMessenAnstossen({ profile: ["chefin"], an, porte: { ...porte, stammdaten: async () => { throw new Error("x"); } } })).toEqual({ grund: "fehler" });
  });

  it("la page ne connaît que son code : les profils de l'app qu'elle montre", () => {
    expect(profileVonSeite("gf")).toEqual(["chefin"]);
    expect(profileVonSeite("el")).toEqual(["einsatzleiter"]);
    expect(profileVonSeite("xx")).toEqual([]);
  });
});
