// A6 · 23.12.2026 — Lohn-Grundlage : avant l'export, l'écran dit qui n'est pas freigegeben ; la CSV le porte, le DATEV non. Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { freigabeStand, grundlageFrage } from "../grundlageFreigabe.js";
const MK = "2026-12", SD = { mitarbeiter: [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bertil Muster" }, { id: "m3", name: "Cleo Probe" }] };
const ROWS = { a: { nom: "Anna Beispiel", brutto: 100 }, b: { nom: "Bertil Muster", brutto: 200 }, c: { nom: "Cleo Probe", brutto: 300 } };
const F = (id, brutto) => ({ [`${MK}|${id}`]: { status: "freigegeben", brutto } });
describe("Lohn-Grundlage und Freigabe", () => {
  it("nennt Zahl und Namen ; ein seit der Freigabe geändertes Brutto zählt als nicht freigegeben", () => {
    const st = freigabeStand(ROWS, MK, SD, { ...F("m1", 100), ...F("m2", 150) });
    expect(st.offen).toEqual(["Bertil Muster", "Cleo Probe"]); expect(Object.values(ROWS).map(st.wort)).toEqual(["ja", "nein", "nein"]);
    expect(grundlageFrage(st, "T")).toMatchObject({ text: "2 Personen sind noch nicht freigegeben. Sie stehen trotzdem in der Datei.", details: "2 / 3 — Bertil Muster, Cleo Probe" });
  });
  it("alle freigegeben : keine Frage", () => expect(grundlageFrage(freigabeStand(ROWS, MK, SD, { ...F("m1", 100), ...F("m2", 200), ...F("m3", 300) }), "T")).toBe(null));
  it("nicht lesbar ist nicht « nein »", () => {
    const st = freigabeStand(ROWS, MK, SD, null); expect(st.wort(ROWS.a)).toBe("unbekannt"); expect(grundlageFrage(st, "T").text).toContain("konnten nicht gelesen werden");
  });
  it("App : beide Türen fragen, nur die CSV trägt die Spalte", () => {
    const s = readFileSync("src/legacy/App.jsx", "utf8"); expect((s.match(/await grundlageFragen\(/g) || []).length).toBe(2); expect(s).toContain("vm,fg.wort(v)].join"); expect(s).toContain("const out=datevGrundlageCsv(einheit.res,sd,{vermerk:vm});");
  });
});
