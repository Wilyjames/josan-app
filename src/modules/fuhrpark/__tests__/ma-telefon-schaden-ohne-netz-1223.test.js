// MA-TELEFON 23.12 — « Schaden / Unfall melden » ohne Netz geht nicht verloren.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { _schadenWartenBanc, schadenMeldenOderWarten, schadenNachholen, schadenWartende, schadenVerwerfen } from "../schadenWarten.js";

const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const netz = async () => { throw new TypeError("Failed to fetch"); };
const M = { fahrzeugId: "f1", maId: "m1", maName: "Enno Erfunden", art: "schaden", beschreibung: "Kratzer", zeitpunkt: "2026-12-23T08:00:00.000Z", fotoId: "foto1", clientRequestId: "ruf-1", kennzeichen: "XX-UE 100" };
let lager;
beforeEach(() => { lager = speicher(); });
afterEach(() => _schadenWartenBanc(null));

describe("Schadenmeldung ohne Netz", () => {
  it("wartet auf dem Telefon und kommt genau einmal an — mit Uhrzeit, Foto und demselben Ruf", async () => {
    _schadenWartenBanc({ lager, uid: "u1", melden: netz });
    expect(await schadenMeldenOderWarten(M)).toEqual({ wartet: true });
    expect(await schadenWartende()).toHaveLength(1);
    expect(await schadenNachholen()).toBe(0); expect(await schadenWartende()).toHaveLength(1);
    const an = []; _schadenWartenBanc({ lager, uid: "u1", melden: async (a) => { an.push(a); return { id: "e1" }; } });
    expect(await schadenNachholen()).toBe(1); expect(await schadenNachholen()).toBe(0);
    const tuer = { ...M }; delete tuer.kennzeichen; expect(an).toEqual([tuer]);
    expect(await schadenWartende()).toEqual([]); expect(lager.length).toBe(0);
  });
  it("mit Netz : die Antwort der Tür, nichts bleibt liegen", async () => {
    _schadenWartenBanc({ lager, uid: "u1", melden: async () => ({ id: "e2" }) });
    expect(await schadenMeldenOderWarten(M)).toEqual({ id: "e2" }); expect(lager.length).toBe(0);
  });
  it("ein Nein des Servers steigt sofort auf ; beim Nachsenden bleibt es sichtbar, bis man es entfernt", async () => {
    const nein = async () => { throw Object.assign(new Error("Mehr als 7 Tage her"), { code: "22023", status: 400 }); };
    _schadenWartenBanc({ lager, uid: "u1", melden: nein }); await expect(schadenMeldenOderWarten(M)).rejects.toThrow("7 Tage"); expect(lager.length).toBe(0);
    _schadenWartenBanc({ lager, uid: "u1", melden: netz }); await schadenMeldenOderWarten(M);
    _schadenWartenBanc({ lager, uid: "u1", melden: nein }); await schadenNachholen();
    expect((await schadenWartende())[0].fehler).toBe("Mehr als 7 Tage her");
    await schadenVerwerfen("ruf-1"); expect(await schadenWartende()).toEqual([]);
  });
  it("ein anderes Konto auf demselben Telefon sieht und sendet nichts", async () => {
    _schadenWartenBanc({ lager, uid: "u1", melden: netz }); await schadenMeldenOderWarten(M);
    const an = []; _schadenWartenBanc({ lager, uid: "u2", melden: async (a) => { an.push(a); } });
    expect(await schadenWartende()).toEqual([]); expect(await schadenNachholen()).toBe(0); expect(an).toEqual([]);
  });
  it("kann das Telefon nichts behalten, bleibt der Fehler auf dem Schirm", async () => {
    _schadenWartenBanc({ lager: { ...speicher(), setItem: () => { throw new Error("voll"); } }, uid: "u1", melden: netz });
    await expect(schadenMeldenOderWarten(M)).rejects.toThrow("Failed to fetch");
  });
  it("das Datum steht nicht mehr doppelt : die Klassen der Palette", () => {
    expect(readFileSync(new URL("../components/SchadenMelden.jsx", import.meta.url), "utf8")).toContain('feldKlasse="inp mx-q-datum mx-q-zeit"');
    // réunion 23.12 : l'Unfall garde la classe d'A2-TERRAIN (mx-c2-dat, celle des autres feuilles « Einreichen ») ; une seule date lisible, vu par RECETTE à 360 et 1440.
    expect(readFileSync(new URL("../../arbeitsunfall/components/ArbeitsunfallMelden.jsx", import.meta.url), "utf8")).toContain('<DatumZeitFeld feldKlasse="mx-c2-dat" id="au-am"');
    expect(readFileSync(new URL("../../zeitMeldung/ZeitMeldung.jsx", import.meta.url), "utf8")).toContain('<DatumFeld className="mx-q-datum"');
  });
});
