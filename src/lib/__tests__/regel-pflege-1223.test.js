// MA-2 · 23.12.2026 : eine fremde Rechnung steht nur bei dem, der an der Baustelle oder an der Rechnung arbeiten kann.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { pflegt } from "../regelPflege.js";
import { ansichtenVon } from "../roles.js";
import { entscheidungenFuer } from "../entscheidungen.js";
import { verteilungStandSetzen } from "../../modules/zwillingRegler/stand.js";
import { REGEL_ANKER } from "../../modules/zwillingRegler/anker.js";
import { zustandNurServer } from "../../modules/zwillingZustand/zustand.js";

const auf = (p) => new Set(ansichtenVon(p));
const JA = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "verwaltung", "lnb", "projektmanager"];
const NEIN = ["kraftstoff", "material", "fuhrpark", "lohn", "unterkunft", "fahrgemeinschaft"];
const fakt = (regel, i = 1) => ({ id: `${regel}:${i}`, regel, schwere: "gelb", inhaber: ["master"], daten: { text: "Musterstadt Gbf", baustelle: "Musterstadt Gbf", ziel: "plan", anzahl: 1 } });
const liste = (p, vertreten = []) => zustandNurServer(p, auf(p), { fakten: [fakt("rechnung_fehlt"), fakt("unterkunft_fehlt")], ich: [p], vertreten }).map((e) => e.regel);

beforeEach(() => verteilungStandSetzen(null));
afterEach(() => verteilungStandSetzen(null));

describe("Rechnung fehlt: wer sie sieht", () => {
  it.each(JA)("%s behält die Zeile", (p) => { expect(pflegt("rechnung_fehlt", p)).toBe(true); expect(liste(p)).toContain("rechnung_fehlt"); });
  it.each(NEIN)("%s bekommt sie nicht, alles andere bleibt", (p) => { expect(liste(p)).toEqual(["unterkunft_fehlt"]); });
  it("wer heute die LN-Bearbeitung vertritt, sieht sie", () => {
    expect(liste("material", ["lnb"])).toContain("rechnung_fehlt"); expect(liste("material", ["kraftstoff"])).not.toContain("rechnung_fehlt");
  });
  it("wen der Katalog nennt, der sieht sie", () => {
    verteilungStandSetzen({ zeilen: [{ id: REGEL_ANKER.rechnung_fehlt.id, v: ["material"] }] });
    expect(pflegt("rechnung_fehlt", "material")).toBe(true); expect(pflegt("rechnung_fehlt", "kraftstoff")).toBe(false);
  });
  it("eine andere Regel bleibt, wie sie war", () => { for (const p of [...JA, ...NEIN]) expect(pflegt("nachweis_laeuft_ab", p)).toBe(true); });
  it("die Vorwarnung folgt der Sache, vor der sie warnt", () => {
    const vor = { ...fakt("frist_droht"), daten: { quelle_regel: "rechnung_fehlt", quelle_id: "x" } }, tuev = { ...fakt("frist_droht"), daten: { quelle_regel: "fahrzeug_tuev_laeuft_ab", quelle_id: "y" } };
    expect(pflegt(vor, "kraftstoff")).toBe(false); expect(pflegt(vor, "lnb")).toBe(true); expect(pflegt(tuev, "kraftstoff")).toBe(true);
  });
  it("dieselbe Antwort, wenn der Browser selbst rechnet", () => {
    const welt = { jetzt: "2026-12-23T10:00:00Z" }; for (const p of NEIN) expect(entscheidungenFuer(p, welt).some((e) => e.regel === "rechnung_fehlt")).toBe(false);
  });
});
