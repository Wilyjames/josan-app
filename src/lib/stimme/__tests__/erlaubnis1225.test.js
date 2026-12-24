import { describe, it, expect, afterEach } from "vitest";
import { dikatErlaubt, dikatErlauben } from "../../../modules/assistent/stimme.js";
import { erlaubt, erlauben } from "../erlaubnis1225.js";
const voll = () => ({ getItem: () => null, setItem: () => { throw new DOMException("full", "QuotaExceededError"); }, removeItem: () => {} });
const alt = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
afterEach(() => { if (alt) Object.defineProperty(globalThis, "sessionStorage", alt); else delete globalThis.sessionStorage; });
describe("Erlaubnis fürs Mikrofon", () => {
  it("voller Speicher : das Ja gilt trotzdem, ein Nein nimmt es zurück", () => {
    const s = voll(); expect(dikatErlaubt(s)).toBe(false);
    expect(dikatErlauben(s, true)).toBe(true); expect(dikatErlaubt(s)).toBe(true);
    expect(dikatErlaubt(voll())).toBe(false);
    dikatErlauben(s, false); expect(dikatErlaubt(s)).toBe(false);
  });
  it("ohne Speicher (privates Fenster) : die Sitzung merkt es sich, auch nach dem Neuladen", () => {
    const m = new Map(); Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) } });
    expect(erlaubt(null, "k")).not.toBe(true); erlauben(null, "k", true); expect(m.get("k")).toBe("ja"); expect(erlaubt(null, "k")).toBe(true);
    erlauben(null, "k", false); expect(m.has("k")).toBe(false); expect(erlaubt(null, "k")).not.toBe(true);
  });
});
