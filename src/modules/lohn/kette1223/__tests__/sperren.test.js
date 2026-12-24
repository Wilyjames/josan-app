// RECETTE 23.12.2026 : die Kette nannte fünf Personen « gesperrt, weil Dokumente fehlen » ; der Bildschirm Lohn-Monat nannte zwei andere. Sie urteilte vor der Antwort des Servers.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../../../../supabase.js", () => ({ supabase: { from: () => ({}), rpc: async () => ({ data: null, error: { message: "aus" } }) } }));
import { readFileSync } from "node:fs";
import { lohnSperrenImMonat, nurUngeprueft } from "../../lohnSperren1223.js";
import { medizinAbwarten, medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../../../verwaltung/medizinUrteil.js";

const heute = new Date(), tag = heute.toISOString().slice(0, 10);
const sd = { mitarbeiter: [{ id: "m1", name: "Muster 1" }, { id: "m2", name: "Muster 2" }, { id: "m3", name: "Muster 3" }] };
const verwaltung = { maDokumente: [], dokumentTypen: [{ id: "t1", name: "Untersuchung", kategorie: "medizinisch", pflicht: true, aktiv: true }] };
const zeile = (id, name) => ({ maId: id, name, eins: [{ funktion: "SIPO", date: heute, datum: tag }], einsaetze: [{ funktion: "SIPO", date: heute, datum: tag }] });
const res = { rows: [zeile("m1", "Muster 1"), zeile("m2", "Muster 2")] };
const urteil = () => lohnSperrenImMonat({ verwaltung, sd, res, jetzt: heute });
afterEach(() => medizinZuruecksetzen());

describe("wer im Monat gesperrt ist", () => {
  it("vor der Antwort : nicht geprüft ; danach nur wer es wirklich ist", async () => {
    let los; const warten = new Promise((r) => { los = r; });
    medizinProfilSetzen("lohn"); medizinRpcSetzen(async (fragen) => { await warten; return fragen.map((f) => (f.maId === "m2" ? { planbar: false, gruende: [{ motiv: "fehlt", funktionen: [] }] } : { planbar: true, gruende: [] })); });
    const vorher = urteil(); expect([...vorher.keys()]).toEqual(["m1", "m2"]); expect([...vorher.values()].every(nurUngeprueft)).toBe(true);
    const w = medizinAbwarten(); los(); await w;
    const nachher = urteil(); expect([...nachher.keys()]).toEqual(["m2"]); expect(nurUngeprueft(nachher.get("m2"))).toBe(false);
  });
  it("wer keine Zeile im Monat hat, steht nicht da ; ohne Verwaltung niemand", () => { medizinProfilSetzen("lohn"); medizinRpcSetzen(async () => null); expect(urteil().has("m3")).toBe(false); expect(lohnSperrenImMonat({ verwaltung: null, sd, res }).size).toBe(0); });
  it("ein Urteil : der Bildschirm und die Kette rufen dieselbe Funktion, die Kette wartet vorher", () => {
    const l = (p) => readFileSync(new URL(p, import.meta.url), "utf8"), bild = l("../../components/LohnBereich.jsx"), kette = l("../lesen.js");
    for (const t of [bild, kette]) { expect(t).toContain("lohnSperrenImMonat({"); expect(t).not.toContain("maPlanbarFuerEinsaetze("); }
    expect(kette).toContain("medizinAbwarten()");
  });
});
