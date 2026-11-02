// ============================================================
//  R355 · 29.10.2026 — K3-FIX-BUERO (b) : DER STUNDENLOHN, DEN DAS FORMULAR
//  ZEIGT (Staging 3.5.5, R1 #19 ; Koordinator #20 6485533599).
//
//  Geschrieben wird der Grundlohn ab dem ersten offenen Lohnmonat
//  (`bueroKonditionAb`) ; gelesen hat das Formular nur den HEUTE gültigen
//  (`grundlohnAm(sd, id, heute)`). Ist Oktober geschlossen, gilt der Satz ab
//  dem 01.11. — am 29.10. war das Feld leer, der Toast sagte « gespeichert ».
//  Jetzt : der nächste künftige Satz mit « gilt ab », der Toast nennt das
//  Gültig-ab, erneutes Speichern legt keine zweite Version an. Der geschlossene
//  Monat bleibt unberührt. Fixtures erfunden. Browser-Bank mit Neuladen :
//  scripts/r355/buero-satz-neuladen.mjs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";

const ZU = (...m) => Object.fromEntries(m.map((x) => [x, { status: "geschlossen" }]));
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn" && k.mitarbeiterId === "o1");
const SD = { mitarbeiter: [{ id: "o1", name: "Olga Office", einsatzbereich: "buero" }] };

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: "Test", drole: "lohn" }); konditionenAnwenden([]); });
afterEach(() => { setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("K3-FIX-BUERO (b) : Anzeige des Stundenlohns", () => {
  it("Oktober geschlossen : gesetzt ab 01.11., das Formular zeigt am 29.10. den Satz mit « ab »", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-10");
    const r = await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "20", stundenTag: "8" }, ab: "2026-10-29", akteur: "Test", drole: "lohn" });
    expect(r.gueltigAb).toBe("2026-11-01");
    expect(grundloehne().map((k) => [k.wert, k.gueltigAb])).toEqual([[20, "2026-11-01"]]);
    expect(BP.bueroStundenlohnAnzeige(SD, "o1", "2026-10-29")).toEqual({ satz: 20, ab: "2026-11-01" });
  });
  it("heute gültig und keine spätere Version : der heutige Satz, ohne « ab »", async () => {
    await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "18" }, ab: "2026-10-01", akteur: "Test", drole: "lohn" });
    expect(BP.bueroStundenlohnAnzeige(SD, "o1", "2026-10-29")).toEqual({ satz: 18, ab: null });
  });
  it("heute gültig UND eine spätere : der nächste künftige", async () => {
    await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "18" }, ab: "2026-10-01", akteur: "Test", drole: "lohn" });
    await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "21" }, ab: "2026-12-01", akteur: "Test", drole: "lohn" });
    await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "19" }, ab: "2026-11-01", akteur: "Test", drole: "lohn" });
    expect(BP.bueroStundenlohnAnzeige(SD, "o1", "2026-10-29")).toEqual({ satz: 19, ab: "2026-11-01" });
  });
  it("kein Satz : 0, ohne « ab »", () => {
    expect(BP.bueroStundenlohnAnzeige(SD, "o1", "2026-10-29")).toEqual({ satz: 0, ab: null });
  });
  it("erneut speichern, gleicher Satz, gleiches Gültig-ab : keine zweite Version", async () => {
    MEM["state:monatsabschluss"] = ZU("2026-10");
    for (let i = 0; i < 2; i++) await BP.bueroKonditionenSetzen({ maId: "o1", k: { modus: "stunden", stundenlohn: "20" }, ab: "2026-10-29", akteur: "Test", drole: "lohn" });
    expect(grundloehne()).toHaveLength(1);
  });
});

describe("K3-FIX-BUERO (b) : der Schirm liest den Helfer und nennt das Gültig-ab", () => {
  const JSX = readFileSync(new URL("../../modules/lohn/components/BueroPersonal.jsx", import.meta.url), "utf8");
  it("Formular und Liste lesen bueroStundenlohnAnzeige, nicht grundlohnAm(heute)", () => {
    expect(JSX).not.toMatch(/grundlohnAm\(/);
    expect((JSX.match(/bueroStundenlohnAnzeige\(sd, m\.id, heute\)/g) || []).length).toBe(2);
  });
  it("Hinweis « gilt ab » am Feld, Gültig-ab in beiden Toasts", () => {
    expect(JSX).toMatch(/data-anker="lohn\.buero-personal\.satz-ab"/);
    expect(JSX).toMatch(/als Büro-Personal angelegt"\)\}\$\{giltAb\(r\.konditionen && r\.konditionen\.gueltigAb, heute\)\}/);
    expect(JSX).toMatch(/tt\("gespeichert"\)\}\$\{giltAb\(kr && kr\.gueltigAb, heute\)\}/);
  });
});
