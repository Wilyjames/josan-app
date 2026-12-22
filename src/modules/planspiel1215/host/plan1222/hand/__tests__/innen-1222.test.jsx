import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { innenObjekte, montagVon } from "../ausInnen.js";
import { handFuer } from "../gesten.js";
import HandInnen from "../HandInnen.jsx";

const platz = (name, funktion) => ({ funktion, perDay: Array.from({ length: 7 }, () => ({ funktion, gemeldet: name })) });
const F = { weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Probe"), days: Array(7).fill({}), pers: [platz("Anton Beispiel", "SiPo"), platz("", "HIB")] }] }], stammdaten: { mitarbeiter: [{ id: "m1", name: "Anton Beispiel" }] } };
const o = (id, mehr = {}) => innenObjekte({ id, zustand: "offen", name: "X", ...mehr }, { kw: "2026-W52", fenster: F });

describe("hand — l'objet d'un bâtiment → l'objet de la main", () => {
  it("la semaine du bâtiment → son lundi", () => { expect(montagVon("2026-W52")).toBe("2026-12-21"); expect(montagVon("2026-W01")).toBe("2025-12-29"); expect(montagVon("KW 52")).toBe(""); });
  it("une Schicht : une ligne par place, occupée ou libre ; les deux formes d'id", () => {
    for (const id of ["schicht:0-3", "schicht:2026-12-21:0-3"]) {
      const l = o(id); expect(l.map((x) => x.name)).toEqual(["Anton Beispiel", "Freier Platz"]);
      expect(l[0].objekt).toMatchObject({ typ: "schicht", weekTag: "21.12-27.12.26", block: 0, tag: 3, pi: 0, person: "Anton Beispiel" });
      expect(handFuer(l[0].objekt).map((g) => g.name)).toContain("Ersatz einsetzen"); expect(handFuer(l[1].objekt).map((g) => g.name)).toContain("Person einplanen");
    }
    expect(o("schicht:2026-01-05:0-3")).toEqual([]); expect(o("schicht:9-3")).toEqual([]);
    const tot = { ...F, weeks: [{ ...F.weeks[0], blocks: [{ ...F.weeks[0].blocks[0], days: Array(7).fill({ status: "Storniert" }) }] }] }; expect(innenObjekte({ id: "schicht:0-3" }, { kw: "2026-W52", fenster: tot })).toEqual([]);
  });
  it("personne, maison, Antrag ouvert, LN ; ce que l'app ne connaît pas : rien", () => {
    expect(o("mitarbeiter:m1")[0].objekt).toEqual({ typ: "person", id: "m1", name: "Anton Beispiel" }); expect(o("mitarbeiter:m9")).toEqual([]);
    expect(o("haus:u1")[0].objekt.typ).toBe("unterkunft"); expect(o("antrag:a1")).toHaveLength(1); expect(o("antrag:a1", { zustand: "ok" })).toEqual([]); expect(o("antrag:abwesend:2")).toEqual([]);
    expect(handFuer(o("ln:2026-12-21:0-3")[0].objekt).map((g) => g.name)).toEqual(["LN anfordern"]); expect(o("ln:2026-12-21:0-3", { zustand: "ok" })).toEqual([]);
    expect(o("fahrzeug:AB-CD 12")).toEqual([]); expect(o("fahrzeug:f1", { hand: { typ: "fahrzeug", id: "f1" } })).toHaveLength(1); expect(o("raum", { raum: true })).toEqual([]);
  });
  it("clé AUS ou fenêtre absente : rien ; AN : les places", () => {
    const x = { F: { id: "schicht:0-3", zustand: "offen" }, kw: "2026-W52", porten: {} };
    expect(renderToStaticMarkup(h(HandInnen, { ...x, an: () => false, fenster: () => F }))).toBe(""); expect(renderToStaticMarkup(h(HandInnen, { ...x, an: () => true, fenster: () => null }))).toBe("");
    expect(renderToStaticMarkup(h(HandInnen, { ...x, an: () => true, fenster: () => F }))).toContain("Freier Platz");
  });
});
