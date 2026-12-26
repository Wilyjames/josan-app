// K7 · 26.12.2026 — die gemeinsame Tür (data/leseTuer1226.js) : gefallen ohne Kopie ist ein Fehler, keine leere Liste.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { ABFRAGEN, LESE_TUER, leseTuerEinsetzen, schluesselDerAbfrage } from "../data/leseTuer1226.js";
import { schalterLeserSetzen } from "../lib/schalterKarte.js";
import { leseFehlerFrei, leseFehlerMelden, leseAblehnungSetzen } from "../lib/leseFehler.js";
import { ECHTZEIT_KARTE } from "../lib/echtzeitKarte.js";

const K = "state:unterkunft", QK = ["unterkunft"];
let client, ab, an;
beforeEach(() => { an = true; schalterLeserSetzen(() => ({ [LESE_TUER]: an ? "an" : "aus" })); client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } }); ab = leseTuerEinsetzen(client); });
afterEach(() => { ab(); client.clear(); leseFehlerFrei(K); leseAblehnungSetzen(K, null); schalterLeserSetzen(null); });
const lies = (queryKey = QK, wert = []) => client.fetchQuery({ queryKey, queryFn: async () => wert });

describe("die Tür", () => {
  it("wirft, wenn der Schlüssel gefallen ist und das Gerät keine Kopie kennt", async () => { leseFehlerMelden(K, new Error("408"), false); await expect(lies()).rejects.toThrow("Konnte nicht geladen werden."); });
  it("lässt durch : gelesen und leer, Kopie da, Rechte-Nein, anderer Schlüssel, Abfrage ohne Zeile", async () => {
    expect(await lies()).toEqual([]);
    leseFehlerMelden(K, new Error("408"), true); expect(await lies(QK, [{ id: 1 }])).toEqual([{ id: 1 }]); leseFehlerFrei(K);
    leseAblehnungSetzen(K, () => {}); expect(await lies()).toEqual([]); leseAblehnungSetzen(K, null);
    leseFehlerMelden(K, new Error("408"), false); expect(await lies(["projekte"])).toEqual([]); expect(await lies(["unterkunft", "regeln"], { a: 1 })).toEqual({ a: 1 });
  });
  it("Schalter AUS : wie vorher", async () => { an = false; leseFehlerMelden(K, new Error("408"), false); expect(await lies()).toEqual([]); });
});

describe("am Schirm", () => {
  it("sagt « nicht gelesen », und kommt von selbst zurück, sobald der Schlüssel wieder gelesen ist", async () => {
    leseFehlerMelden(K, new Error("408"), false);
    const o = new QueryObserver(client, { queryKey: QK, retry: 2, retryDelay: 60000, queryFn: async () => [] }), stand = [];   // was useQuery einem Schirm gibt
    const weg = o.subscribe((r) => stand.push(r.isError ? "nicht gelesen" : r.data ? `leer (${r.data.length})` : "lädt")), bis = (t) => expect.poll(() => stand.at(-1)).toBe(t);
    await bis("nicht gelesen"); expect(stand).not.toContain("leer (0)");
    leseFehlerFrei(K); await bis("leer (0)"); weg();
  });
});

describe("die Liste", () => {
  it("jeder Schlüssel ist im Code bekannt und wird von dieser Abfrage gelesen (Echtzeit-Karte)", () => {
    const falsch = Object.entries(ABFRAGEN).filter(([n, k]) => { const z = ECHTZEIT_KARTE[k], teile = n.replace(/\*$/, "").split("/"); return !z || !z.some((qk) => qk.every((t, i) => teile[i] === t)); }).map(([n, k]) => `${n} ← ${k}`);
    expect(falsch).toEqual([]);
  });
  it("genau, oder mit Stern", () => {
    expect(schluesselDerAbfrage(["abschluss", "2026-12"])).toBe("state:monatsabschluss"); expect(schluesselDerAbfrage(["kraftstoff", "uebersicht", 7])).toBe("state:fuelreq");
    expect(schluesselDerAbfrage(["projekte", "bereich"])).toBe(null); expect(schluesselDerAbfrage(["abschlussx"])).toBe(null);
  });
});
