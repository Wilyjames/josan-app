// Z3 26.12 (netz:nicht_warten_1226) — die Unfallmeldung liegt auf dem Gerät, bevor sie losgeht. Erfundene Daten.
import { describe, it, expect, vi, beforeEach } from "vitest";
const h = vi.hoisted(() => ({ an: "an" }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { sende: async () => {} } }));
vi.mock("../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, ohneWarten: async (x) => x }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" ? h.an : undefined) }));
import * as W from "../warteschlange.js"; import { arbeitsunfallRepository as R, _bancClientSetzen } from "../repository.js";
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const F = { id: "u-1", am: "2026-11-12T07:40", baustelle: "Musterbau", hergang: "Hand geklemmt", koerperteil: "linke Hand", zeuge: "", ersteHilfe: true, arbeitsunfaehig: false, fotoDatei: null };
const client = (rpc) => _bancClientSetzen({ auth: { getSession: async () => ({ data: { session: { user: { id: "A" } } } }) }, rpc }), kurz = () => new Promise((r) => setTimeout(r, 30));
beforeEach(() => { W._lagerSetzen(mem()); h.an = "an"; });
describe("Unfall : zuerst auf dem Gerät", () => {
  it("noch keine Antwort : schon gespeichert, und ein Nachholen schickt sie nicht zweimal ; mit der Antwort weg", async () => {
    let da; const rpc = vi.fn(() => new Promise((r) => { da = r; })); client(rpc); const lauf = R.meldenOderWarten(F); await kurz();
    expect(W.wartende("A")).toHaveLength(1); await R.nachholen(); expect(rpc).toHaveBeenCalledTimes(1);
    da({ data: { id: "u-1" }, error: null }); expect(await lauf).toEqual({ id: "u-1" }); expect(W.wartende("A")).toEqual([]);
  });
  it("Stille : nach 3 s sagt der Schirm « wartet », die späte Antwort räumt auf", async () => {
    let da; client(() => new Promise((r) => { da = r; })); expect(await R.meldenOderWarten(F)).toEqual({ wartet: true, id: "u-1", arbeitsunfaehig: false });
    expect(W.wartende("A")).toHaveLength(1); da({ data: { id: "u-1" }, error: null }); await kurz(); expect(W.wartende("A")).toEqual([]);
  });
  it("ein Nein am Schirm : der Fehler kommt, nichts bleibt liegen", async () => {
    client(async () => ({ data: null, error: { code: "22023", message: "Unfallzeit liegt in der Zukunft" } })); await expect(R.meldenOderWarten(F)).rejects.toThrow(/Zukunft/); expect(W.wartende("A")).toEqual([]);
  });
  it("mit Foto : schon vor dem Foto gespeichert, und wieder zurückzunehmen", async () => { client(async () => ({ data: null, error: null })); const zurueck = await R.vorlegen(F); expect(W.wartende("A")).toHaveLength(1); zurueck(); expect(W.wartende("A")).toEqual([]); });
  it("Schlüssel aus : vor der Antwort liegt nichts da", async () => { h.an = "aus"; client(async () => { expect(W.wartende("A")).toEqual([]); return { data: { id: "u-1" }, error: null }; }); expect(await R.meldenOderWarten(F)).toEqual({ id: "u-1" }); await R.vorlegen(F); expect(W.wartende("A")).toEqual([]); });
});
