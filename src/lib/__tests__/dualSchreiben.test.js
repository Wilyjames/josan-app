// dualSchreiben() — bascule 24.07 : Doppelschreiben (miroir tables best-effort)
// actif par défaut en mode ÉQUIPE, jamais en démo, coupé par v2:write_to=kv.
import { describe, it, expect, afterEach } from "vitest";
import { dualSchreiben, setDemo } from "../storage.js";

afterEach(() => {
  setDemo(false);
  delete globalThis.localStorage;
  delete globalThis.window;
});

describe("dualSchreiben (Doppelschreiben par défaut)", () => {
  it("hors mode équipe (pas de window.storage) → false", () => {
    expect(dualSchreiben()).toBe(false);
  });
  it("mode équipe → true (défaut de la bascule)", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    expect(dualSchreiben()).toBe(true);
  });
  it("kill-switch localStorage v2:write_to=kv → false", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    globalThis.localStorage = { getItem: (k) => (k === "v2:write_to" ? "kv" : null), setItem: () => {} };
    expect(dualSchreiben()).toBe(false);
  });
  it("mode démo → false, même en mode équipe", () => {
    globalThis.window = { storage: { get: () => {}, set: () => {} } };
    setDemo(true);
    expect(dualSchreiben()).toBe(false);
  });
});
