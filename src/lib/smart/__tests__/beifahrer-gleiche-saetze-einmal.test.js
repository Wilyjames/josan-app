// ============================================================
//  27.10.2026 — « Rückgabe überfällig » TROIS FOIS DANS LA BANDE.
//
//  Mesuré sur staging (Material-QR, téléphone) : trois phrases identiques
//  « Material-Rückgabe ist überfällig · BE-EL2 Probekasten 2026-10-07 ».
//  Trois articles sur le même chantier, dont `objektLesen` ne gardait que
//  le chantier. La bande dit désormais chaque phrase visible UNE fois, avec
//  son nombre, et « Später » reporte tous les membres.
// ============================================================
import { describe, it, expect } from "vitest";
import { beifahrerFuer, gleicheZusammen } from "../beifahrer.js";
import { spaeter, aufschuebeLesen } from "../aufschub.js";

const B = "BE-EL2 Probekasten 2026-10-07";
const STAGING = {
  materialRueckgabeUeberfaellig: [
    { id: `vt2609-art-verbrauch|${B}`, name: "VT2609 Verbrauchsmaterial", baustelle: B, frist: "2026-10-07" },
    { id: `vt2609-art-absperr|${B}`, name: "VT2609 Absperrmaterial", baustelle: B, frist: "2026-10-07" },
    { id: `vt2609-art-koffer|${B}`, name: "VT2609 Werkzeugkoffer", baustelle: B, frist: "2026-10-07" },
  ],
};
const OPT = { jetzt: "2026-10-27T08:00:00Z", erlaubt: ["matverfolgung", "lage"] };
const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

describe("le cas mesuré : trois articles, un chantier", () => {
  it("UNE phrase, qui compte ses trois objets", () => {
    const r = beifahrerFuer("master", "matverfolgung", STAGING, OPT);
    const rueck = r.saetze.filter((s) => s.regel === "material_rueckgabe_ueberfaellig");
    expect(rueck).toHaveLength(1);
    expect(rueck[0].anzahl).toBe(3);
    expect(rueck[0].gleiche.map((g) => g.id)).toHaveLength(3);
    expect(r.weitere).toBe(0);
  });
  it("chaque phrase visible de la bande est unique", () => {
    const r = beifahrerFuer("master", "matverfolgung", STAGING, OPT);
    const sicht = r.saetze.map((s) => [s.regel, s.text, s.namen.join(" · ")].join("|"));
    expect(new Set(sicht).size).toBe(sicht.length);
  });
  it("« Später » reporte les trois : le lendemain matin, plus de phrase", () => {
    const sp = speicher();
    const r = beifahrerFuer("master", "matverfolgung", STAGING, OPT);
    spaeter(sp, { aufgabe: r.saetze[0], jetzt: OPT.jetzt, wer: "Test" });
    const liste = aufschuebeLesen(sp);
    expect(liste.map((e) => e.id).sort()).toEqual(r.saetze[0].gleiche.map((g) => g.id).sort());
    const danach = beifahrerFuer("master", "matverfolgung", STAGING, { ...OPT, aufschuebe: liste });
    expect(danach.saetze.filter((s) => s.regel === "material_rueckgabe_ueberfaellig")).toHaveLength(0);
  });
});

describe("rien d'autre ne change", () => {
  it("des phrases qui diffèrent d'un mot restent à part, sans `gleiche`", () => {
    const a = { id: "1", regel: "r", text: "T", namen: ["X"], anzahl: null };
    const b = { id: "2", regel: "r", text: "T", namen: ["Y"], anzahl: null };
    const c = { id: "3", regel: "q", text: "T", namen: ["X"], anzahl: null };
    const aus = gleicheZusammen([a, b, c]);
    expect(aus).toHaveLength(3);
    expect(aus.every((s) => !s.gleiche && s.anzahl === null)).toBe(true);
  });
  it("les nombres déjà portés s'additionnent", () => {
    const aus = gleicheZusammen([
      { id: "1", regel: "r", text: "T", namen: ["X"], anzahl: 4 },
      { id: "2", regel: "r", text: "T", namen: ["X"], anzahl: null },
    ]);
    expect(aus).toHaveLength(1);
    expect(aus[0].anzahl).toBe(5);
  });
  it("un report simple reste un report simple", () => {
    const sp = speicher();
    spaeter(sp, { aufgabe: { id: "x:1", stand: null, anzahl: null, schwere: "orange" }, jetzt: OPT.jetzt });
    expect(aufschuebeLesen(sp).map((e) => e.id)).toEqual(["x:1"]);
  });
});
