// A4 · 24.12 — fix:aufgabe_wer_kann_1223 : un fait déjà ouvert, porté au serveur par les 15 profils, ne reste que chez qui peut y répondre.
import { describe, it, expect, vi, beforeEach } from "vitest";
const karte = vi.hoisted(() => ({ m: {} }));
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => karte.m[k] === "an", readFromKarte: () => karte.m }));
import { faktenFuer } from "../abweichungTitel.js";
import { WER_KANN } from "../werKann1224.js";
import { eigeneSicht } from "../../zwillingNeu/kern/teilweise.js";
import { ENTSCHEIDUNG_REGELN, regelVon, WER_KANN_SCHALTER } from "../../../lib/entscheidungen.js";
const F = [{ id: "kompass:rechnung_fehlt:a", regel: "rechnung_fehlt" }, { id: "netz:v:1", regel: "vorwarnung", daten: { quelle_regel: "rechnung_fehlt" } }, { id: "kompass:tuev:x", regel: "fahrzeug_tuev" }];
const ids = (p) => faktenFuer(p, F).map((f) => f.id);
beforeEach(() => { karte.m = { [WER_KANN_SCHALTER]: "an" }; });
describe("die gelesene Liste folgt dem Recht", () => {
  it("Schlüssel aus: dieselbe Liste, dasselbe Objekt", () => { karte.m = {}; expect(faktenFuer("fuhrpark", F)).toBe(F); });
  it("Schlüssel an: Fuhrpark und Unterkunft ohne, wer es kann mit", () => {
    for (const p of ["fuhrpark", "unterkunft", "kraftstoff", "fahrgemeinschaft"]) expect(ids(p), p).toEqual(["kompass:tuev:x"]);
    for (const p of WER_KANN.rechnung_fehlt.fuer) expect(ids(p), p).toHaveLength(3);
    expect(ids(["fuhrpark", "lnb"])).toHaveLength(3);   // ein Konto mit zwei Profilen
  });
  it("wer es nicht bekommt, liest dafür auch kein « nicht gelesen »", () => {
    expect(eigeneSicht("fuhrpark", [], null, { alleWochen: true }).ungelesen).toEqual([]);
    karte.m = {}; expect(eigeneSicht("fuhrpark", [], null, { alleWochen: true }).ungelesen).toEqual(["rechnung_fehlt"]);
  });
  it("dieselbe Liste wie die Regeln", () => {
    expect(regelVon("rechnung_fehlt").werKann).toEqual(WER_KANN.rechnung_fehlt.rechte); expect(regelVon("rechnung_fehlt").werKannFuer).toEqual(WER_KANN.rechnung_fehlt.fuer);
    expect(ENTSCHEIDUNG_REGELN.filter((r) => r.werKann).map((r) => r.regel).filter((r) => !WER_KANN[r])).toEqual([]);
  });
});
