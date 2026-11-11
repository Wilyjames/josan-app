// ============================================================================
//  LOT F 11.11.2026 « Lesen schnell » ② — der Client (src/supabase.js,
//  window.storage.dateiMeta) : die neue Tür app_state_datei_meta_kopf ; ein
//  Server ohne sie (PGRST202 / 42883 / 404) → die alte, und nie wieder ein
//  Versuch ; jeder andere Fehler kommt wie bisher beim Aufrufer an.
// ============================================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const F = vi.hoisted(() => { if (typeof globalThis.window === "undefined") globalThis.window = globalThis; return { aufrufe: [], antwort: null }; });   // supabase.js pose window.storage
vi.mock("@supabase/supabase-js", () => {
  const still = () => ({ data: { session: null, subscription: { unsubscribe() {} } }, error: null });
  const auth = new Proxy({}, { get: (_, n) => (n === "onAuthStateChange" ? () => still() : async () => still()) });
  return { createClient: () => ({ auth, rpc: async (name, args) => { F.aufrufe.push(name); return F.antwort(name, args); },
    channel: () => ({ on() { return this; }, subscribe() { return this; }, unsubscribe() {} }), removeChannel() {}, from: () => { throw new Error("kein REST im Banc"); } }) };
});

const ZEILE = [{ key: "file:a", name: "a.pdf", typ: "application/pdf", groesse: 12, sha256: "x" }];
const fehlt = { data: null, error: { code: "PGRST202", message: "Could not find the function public.app_state_datei_meta_kopf" }, status: 404 };
let speicher;
beforeEach(async () => {
  speicher = (await import("../../supabase.js")).supabaseSpeicher;
  delete speicher._dateiMetaAlt;
  F.aufrufe.length = 0;
});

describe("lot-f ② Client — window.storage.dateiMeta", () => {
  it("Server mit der neuen Tür : EIN Aufruf, die neue", async () => {
    F.antwort = () => ({ data: ZEILE, error: null, status: 200 });
    expect(await speicher.dateiMeta(["file:a"])).toEqual(ZEILE);
    expect(await speicher.dateiMeta(["file:a"])).toEqual(ZEILE);
    expect(F.aufrufe).toEqual(["app_state_datei_meta_kopf", "app_state_datei_meta_kopf"]);
  });
  it("Server ohne die neue Tür : die alte antwortet, danach nur noch die alte", async () => {
    F.antwort = (name) => (name === "app_state_datei_meta_kopf" ? fehlt : { data: ZEILE, error: null, status: 200 });
    expect(await speicher.dateiMeta(["file:a"])).toEqual(ZEILE);
    expect(await speicher.dateiMeta(["file:a"])).toEqual(ZEILE);
    expect(F.aufrufe).toEqual(["app_state_datei_meta_kopf", "app_state_datei_meta", "app_state_datei_meta"]);
  });
  it("42883 zählt wie PGRST202 ; fehlen BEIDE Türen, hebt der Aufruf wie bisher (sDateiMeta fällt auf die gebündelte Lesung)", async () => {
    F.antwort = (name) => (name === "app_state_datei_meta_kopf" ? { data: null, error: { code: "42883", message: "function does not exist" }, status: 400 } : fehlt);
    await expect(speicher.dateiMeta(["file:a"])).rejects.toBeTruthy();
    expect(F.aufrufe).toEqual(["app_state_datei_meta_kopf", "app_state_datei_meta"]);
  });
  it("ein anderer Fehler (5xx, Zeitüberschreitung) hebt sofort — kein zweiter Versuch, die neue Tür bleibt gewählt", async () => {
    F.antwort = () => ({ data: null, error: { code: "57014", message: "statement timeout" }, status: 500 });
    await expect(speicher.dateiMeta(["file:a"])).rejects.toBeTruthy();
    F.antwort = () => ({ data: ZEILE, error: null, status: 200 });
    expect(await speicher.dateiMeta(["file:a"])).toEqual(ZEILE);
    expect(F.aufrufe).toEqual(["app_state_datei_meta_kopf", "app_state_datei_meta_kopf"]);
  });
});
