// dualSchreiben() — ROLLBACK 24.07 : le miroir vers les tables est COUPÉ par
// défaut (« tout revient centraliser comme avant le demenagement »). Le KV est
// de nouveau l'unique magasin ; réactivation volontaire par v2:write_to=tables.
import { describe, it, expect, afterEach } from "vitest";
import { dualSchreiben, setDemo } from "../storage.js";

afterEach(() => {
  setDemo(false);
  delete globalThis.localStorage;
  delete globalThis.window;
});

describe("dualSchreiben (miroir tables COUPÉ par défaut — rollback 24.07)", () => {
  it("hors mode équipe (pas de window.storage) → false", () => {
    expect(dualSchreiben()).toBe(false);
  });
  it("mode équipe SANS drapeau → false : plus de miroir, tout reste dans le KV", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    expect(dualSchreiben()).toBe(false);
  });
  it("réactivation volontaire v2:write_to=tables → true", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: (k) => (k === "v2:write_to" ? "tables" : null), setItem: () => {} };
    expect(dualSchreiben()).toBe(true);
  });
  it("ancienne valeur v2:write_to=kv → false (rien ne se réactive par accident)", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: (k) => (k === "v2:write_to" ? "kv" : null), setItem: () => {} };
    expect(dualSchreiben()).toBe(false);
  });
  it("mode démo → false, même avec le drapeau", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: () => "tables", setItem: () => {} };
    setDemo(true);
    expect(dualSchreiben()).toBe(false);
  });
});
