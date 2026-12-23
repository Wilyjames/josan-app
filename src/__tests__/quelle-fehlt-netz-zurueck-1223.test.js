// 23.12.2026 — « Quelle fehlt » blieb ~15 s stehen, nachdem das Netz zurück war (MA-TELEFON n° 22).
// Das echte Ereignis « online » wird ausgelöst ; das Netz ist ein Double.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { leseFehlerMelden, leseFehlerFrei, leseFehlerLeserSetzen, leseFehlerRelesenSetzen, _leseFehlerVergessen } from "../lib/leseFehler.js";
import * as K from "../lib/lesefehlerKanal.js";
import { quelleFehltListe } from "../lib/kvEigen.js";
import { _readFromFuerBank } from "../data/backendFlag.js";

// Das Fenster muss da sein, BEVOR leseFehlerGnade.js seine Horcher setzt.
const fenster = new EventTarget(); vi.stubGlobal("window", fenster);
await import("../lib/leseFehlerGnade.js");

const weg = () => Object.assign(new Error("Failed to fetch"), { status: 0 });
const KEYS = ["state:plan", "state:conf"];
let netz, gelesen;
const sek = (s) => vi.advanceTimersByTimeAsync(s * 1000);
const online = () => fenster.dispatchEvent(new Event("online"));

beforeEach(() => {
  vi.useFakeTimers(); _leseFehlerVergessen(); netz = false; gelesen = [];
  leseFehlerLeserSetzen(async (k) => { gelesen.push(k); if (netz) leseFehlerFrei(k); else leseFehlerMelden(k, weg()); return null; });
});
afterEach(() => { _leseFehlerVergessen(); leseFehlerLeserSetzen(null); leseFehlerRelesenSetzen(null); _readFromFuerBank(null); vi.useRealTimers(); });

describe("Netz zurück : das Band geht mit", () => {
  it("was schon im Band steht, wird sofort neu gelesen, und der Schirm mit", async () => {
    const schirm = vi.fn(async () => {}); leseFehlerRelesenSetzen(schirm);
    for (const k of KEYS) leseFehlerMelden(k, weg());
    expect(quelleFehltListe()).toEqual(KEYS);
    netz = true; online(); await sek(0.05);
    expect(quelleFehltListe()).toEqual([]); expect(schirm).toHaveBeenCalledWith(KEYS);
  });
  it("das Netz trägt erst 2 s nach « online » : weg nach 4,5 s statt 15 s", async () => {
    online(); for (const k of KEYS) leseFehlerMelden(k, weg());
    await sek(2); expect(quelleFehltListe()).toEqual(KEYS);
    netz = true; await sek(2.6); expect(quelleFehltListe()).toEqual([]);
  });
  it("mit der Gnade (lesen:fehler_gnade) ebenso", async () => {
    _readFromFuerBank({ "lesen:fehler_gnade": "an" });
    leseFehlerMelden("state:plan", weg()); online(); await sek(0.05);
    expect(quelleFehltListe()).toEqual(["state:plan"]);
    netz = true; await sek(1.6); expect(quelleFehltListe()).toEqual([]);
  });
  it("eine echte Panne bleibt im Band, und die Runden enden", async () => {
    leseFehlerLeserSetzen(async (k) => { gelesen.push(k); leseFehlerMelden(k, { status: 503 }); return null; });
    leseFehlerMelden("state:plan", { status: 503 }); online(); await sek(3600);
    expect(quelleFehltListe()).toEqual(["state:plan"]);
    expect(gelesen.length).toBe(1 + 3 + 3);   // sofort, drei Runden, das alte Nachlesen
  });
  it("ohne « online » wie vorher : vor 15 s wird nichts gelesen", async () => {
    leseFehlerMelden("state:plan", weg()); await sek(14.9); expect(gelesen).toEqual([]);
  });
  it("nichts im Band : « online » liest nichts", async () => { online(); await sek(60); expect(gelesen).toEqual([]); });
  it("eine gefallene Abfrage kommt ebenso zurück ; eine gesunde wird nicht angefasst", async () => {
    _readFromFuerBank({ "fehler:lesefehler_kanal": "an" });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnReconnect: false } } }), ab = K.kanalAnschliessen(client), gesund = vi.fn(async () => 1);
    const zu = [new QueryObserver(client, { queryKey: ["ln", "a"], queryFn: async () => { if (!netz) throw weg(); return [1]; } }), new QueryObserver(client, { queryKey: ["material", "b"], queryFn: gesund })].map((o) => o.subscribe(() => {}));
    await sek(0.01); expect(quelleFehltListe()).toEqual(["lesefehler:Leistungsnachweise"]);
    online(); await sek(0.05); expect(quelleFehltListe()).toEqual(["lesefehler:Leistungsnachweise"]);
    netz = true; await sek(1.6); expect(quelleFehltListe()).toEqual([]); expect(gesund).toHaveBeenCalledTimes(1);
    zu.forEach((f) => f()); ab(); client.clear();
  });
});
