// MA-TELEFON 23.12 — « Schaden / Unfall melden » ohne Netz geht nicht verloren.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schadenWarten } from "../schadenWarten.js";

const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const netz = async () => { throw new TypeError("Failed to fetch"); };
const M = { fahrzeugId: "f1", maId: "m1", maName: "Enno Erfunden", art: "schaden", beschreibung: "Kratzer", zeitpunkt: "2026-12-23T08:00:00.000Z", fotoId: "foto1", clientRequestId: "ruf-1", kennzeichen: "XX-UE 100" };
let lager;
beforeEach(() => { lager = speicher(); });
afterEach(() => schadenWarten._banc(null));

describe("Schadenmeldung ohne Netz", () => {
  it("wartet auf dem Telefon und kommt genau einmal an — mit Uhrzeit, Foto und demselben Ruf", async () => {
    schadenWarten._banc({ lager, uid: "u1", senden: netz });
    expect(await schadenWarten.sendenOderWarten(M)).toEqual({ wartet: true });
    expect(await schadenWarten.wartende()).toHaveLength(1);
    expect(await schadenWarten.nachholen()).toBe(0); expect(await schadenWarten.wartende()).toHaveLength(1);
    const an = []; schadenWarten._banc({ lager, uid: "u1", senden: async (a) => { an.push(a); return { id: "e1" }; } });
    expect(await schadenWarten.nachholen()).toBe(1); expect(await schadenWarten.nachholen()).toBe(0);
    expect(an).toEqual([M]);
    expect(await schadenWarten.wartende()).toEqual([]); expect(lager.length).toBe(0);
  });
  it("mit Netz : die Antwort der Tür, nichts bleibt liegen", async () => {
    schadenWarten._banc({ lager, uid: "u1", senden: async () => ({ id: "e2" }) });
    expect(await schadenWarten.sendenOderWarten(M)).toEqual({ id: "e2" }); expect(lager.length).toBe(0);
  });
  it("ein Nein des Servers steigt sofort auf ; beim Nachsenden bleibt es sichtbar, bis man es entfernt", async () => {
    const nein = async () => { throw Object.assign(new Error("Mehr als 7 Tage her"), { code: "22023", status: 400 }); };
    schadenWarten._banc({ lager, uid: "u1", senden: nein }); await expect(schadenWarten.sendenOderWarten(M)).rejects.toThrow("7 Tage"); expect(lager.length).toBe(0);
    schadenWarten._banc({ lager, uid: "u1", senden: netz }); await schadenWarten.sendenOderWarten(M);
    schadenWarten._banc({ lager, uid: "u1", senden: nein }); await schadenWarten.nachholen();
    expect((await schadenWarten.wartende())[0].fehler).toBe("Mehr als 7 Tage her");
    await schadenWarten.verwerfen("ruf-1"); expect(await schadenWarten.wartende()).toEqual([]);
  });
  it("ein anderes Konto auf demselben Telefon sieht und sendet nichts", async () => {
    schadenWarten._banc({ lager, uid: "u1", senden: netz }); await schadenWarten.sendenOderWarten(M);
    const an = []; schadenWarten._banc({ lager, uid: "u2", senden: async (a) => { an.push(a); } });
    expect(await schadenWarten.wartende()).toEqual([]); expect(await schadenWarten.nachholen()).toBe(0); expect(an).toEqual([]);
  });
  it("kann das Telefon nichts behalten, bleibt der Fehler auf dem Schirm", async () => {
    schadenWarten._banc({ lager: { ...speicher(), setItem: () => { throw new Error("voll"); } }, uid: "u1", senden: netz });
    await expect(schadenWarten.sendenOderWarten(M)).rejects.toThrow("Failed to fetch");
  });
  it("das Datum steht nicht mehr doppelt : die Klassen der Palette", () => {
    expect(readFileSync(new URL("../components/SchadenMelden.jsx", import.meta.url), "utf8")).toContain('feldKlasse="inp mx-q-datum mx-q-zeit"');
    // réunion 23.12 : l'Unfall garde la classe d'A2-TERRAIN (mx-c2-dat, celle des autres feuilles « Einreichen ») ; une seule date lisible, vu par RECETTE à 360 et 1440.
    expect(readFileSync(new URL("../../arbeitsunfall/components/ArbeitsunfallMelden.jsx", import.meta.url), "utf8")).toContain('<DatumZeitFeld feldKlasse="mx-c2-dat" id="au-am"');
    expect(readFileSync(new URL("../../zeitMeldung/ZeitMeldung.jsx", import.meta.url), "utf8")).toContain('<DatumFeld className="mx-q-datum"');
  });
});
