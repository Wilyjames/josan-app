// A4 23.12 (COORD2) : le Mindestbestand se compare au LIBRE au Lager, partout le même compte (table, badge, Postfach, cloche, Vorschlag, Planspiel).
import { describe, it, expect } from "vitest";
import { artikelStand, lagerInventar, inventarRadar, materialVorschlaege } from "../logic.js";
import { artikelUnterMindest } from "../matBereiche.js";
import { materialPostfach } from "../materialPostfach.js";
import { bestandNiedrigNotifikationen } from "../../notifications/ereignisse.js";
import { lesenInnenMaterial } from "../../planspiel1215/lesen/innen/material.js";

const art = (id, bestand, mindest, x = {}) => ({ id, name: `Artikel ${id}`, einheit: "Stück", bestand, mindest, ...x });
const raus = (id, menge) => ({ id: `b-${id}`, artikelId: id, typ: "ausgabe", menge, baustelle: "Übungsbau", ts: "2026-12-01T08:00:00.000Z" });
const inventar = [art("draussen", 12, 6), art("genug", 12, 6), art("genau", 12, 6), art("wenig", 2, 6), art("ohne", 12, null), art("kaputt", 6, 6)];
const bewegungen = [raus("draussen", 8), raus("genug", 3), raus("genau", 6), raus("ohne", 12),
  raus("kaputt", 1), { id: "k2", artikelId: "kaputt", typ: "rueckgabe", menge: 1, baustelle: "Übungsbau", zustand: "defekt", ts: "2026-12-02T08:00:00.000Z" }];
const SOLL = ["draussen", "kaputt", "wenig"];
const mat = { inventar, bewegungen, rueckgaben: [] };

describe("Mindestbestand gegen das Freie, überall dieselben Artikel", () => {
  it("Tabelle, Radar, Abzeichen", () => {
    const z = lagerInventar(inventar, [], { bewegungen });
    expect(inventarRadar(z).map((a) => a.id).sort()).toEqual(SOLL);
    expect(artikelUnterMindest(inventar, bewegungen)).toBe(3);
    expect(artikelUnterMindest(inventar)).toBeNull();
    expect(artikelUnterMindest([])).toBe(0);
  });
  it("Material-Postfach", () => {
    const e = materialPostfach({ mat, heute: "2026-12-23" }).eintraege.filter((x) => x.art === "unter_mindest");
    expect(e.map((x) => x.id.slice(3)).sort()).toEqual(SOLL);
    expect(e.find((x) => x.id === "mb:draussen").stand).toBe("4 Stück von mindestens 6 (8 draußen)");
    expect(e.find((x) => x.id === "mb:kaputt").stand).toBe("5 Stück von mindestens 6 (1 defekt)");
    expect(e.find((x) => x.id === "mb:wenig").stand).toBe("2 Stück von mindestens 6");
  });
  it("Glocke und Bestellvorschlag", () => {
    expect(bestandNiedrigNotifikationen(inventar, (a) => artikelStand(a, bewegungen).imLager)).toHaveLength(3);
    expect(materialVorschlaege(inventar, bewegungen, [], { now: new Date("2026-12-23T10:00:00Z") }).filter((v) => v.typ === "nachbestellen").map((v) => v.artikelId).sort()).toEqual(SOLL);
  });
  it("Planspiel, Innenansicht des Lagers", () => {
    const lies = (u) => lesenInnenMaterial({ uebersicht: u, baustellen: [], mitarbeiter: [], signale: [] }, { profil: "chefin", rechte: ["material"], heute: "2026-12-23" }).objekte.filter((o) => o.art === "artikel");
    const o = lies(mat);
    expect(o.filter((x) => x.zustand === "niedrig").map((x) => x.id.slice(8)).sort()).toEqual(SOLL);
    expect(o.find((x) => x.id === "artikel:draussen").werte).toMatchObject({ bestand: 12, frei: 4, mindest: 6 });
    expect(lies({ inventar }).some((x) => x.zustand === "niedrig")).toBe(false);
    expect(lies({ inventar })[0].werte.frei).toBe("nicht gelesen");
  });
});
