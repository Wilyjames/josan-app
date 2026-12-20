// HF-IOS 30.11.2026 — « certain utilisateur de iphone ont des probleme avec les tankanfrage et le material anfrage … l app
// doit corriger toutes les version de iphone et de safari ». Le module de compatibilité (src/lib/kompat.js) : chaque API
// absente d'un vieux Safari est RETIRÉE ici, puis le repli est vérifié. Rouge sur la base (le module n'existe pas).
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  kompatInstallieren, kompatRandomUUID, kompatHasOwn, kompatAt, kompatStringAt, kompatStructuredClone,
  kompatRequestIdleCallback, uuidAusBytes,
} from "../../lib/kompat.js";

const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function ohne(ziel, name, fn) {
  const d = Object.getOwnPropertyDescriptor(ziel, name);
  delete ziel[name];
  try { return fn(); } finally { if (d) Object.defineProperty(ziel, name, d); else delete ziel[name]; }
}

afterEach(() => { vi.useRealTimers(); });

describe("crypto.randomUUID (iOS < 15.4)", () => {
  it("posé sur un crypto SANS randomUUID, par getRandomValues appelé sur crypto (sinon « Illegal invocation » sous Safari)", () => {
    let dieses = null;
    const crypto = { getRandomValues(b) { dieses = this; for (let i = 0; i < b.length; i++) b[i] = (i * 37 + 11) & 0xff; return b; } };
    const ziel = { crypto };
    expect(kompatInstallieren(ziel)).toContain("crypto.randomUUID");
    const ref = globalThis.crypto;
    const id = ohne(globalThis, "crypto", () => { Object.defineProperty(globalThis, "crypto", { value: crypto, configurable: true }); try { return ziel.crypto.randomUUID(); } finally { delete globalThis.crypto; } });
    expect(globalThis.crypto).toBe(ref);
    expect(id).toMatch(UUID4);
    expect(dieses).toBe(crypto);
    expect(Object.keys(crypto)).not.toContain("randomUUID");   // non énumérable
  });
  it("sans crypto du tout : un repli qui rend quand même un UUID v4", () => {
    const ziel = {};
    kompatInstallieren(ziel);
    expect(typeof ziel.crypto.randomUUID).toBe("function");
    const ids = new Set(Array.from({ length: 200 }, () => ziel.crypto.randomUUID()));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(id).toMatch(UUID4);
    expect(ziel.crypto.getRandomValues).toBeUndefined();   // jamais un faux getRandomValues
  });
  it("un randomUUID natif n'est jamais remplacé", () => {
    const natif = () => "natif";
    const ziel = { crypto: { randomUUID: natif, getRandomValues: () => {} } };
    expect(kompatInstallieren(ziel)).not.toContain("crypto.randomUUID");
    expect(ziel.crypto.randomUUID).toBe(natif);
  });
  it("bits de version et de variante", () => {
    expect(uuidAusBytes(new Uint8Array(16).fill(0xff))).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
    expect(uuidAusBytes(new Uint8Array(16))).toBe("00000000-0000-4000-8000-000000000000");
    expect(kompatRandomUUID()).toMatch(UUID4);
  });
});

describe("Object.hasOwn (iOS < 15.4) — roles.js (bereichDef) et kollisionsText.js le demandent à chaque écriture / refus", () => {
  it("retiré puis reposé : clefs propres seulement, null jette", () => {
    ohne(Object, "hasOwn", () => {
      expect(Object.hasOwn).toBeUndefined();
      expect(kompatInstallieren({})).toContain("Object.hasOwn");
      const o = Object.create({ geerbt: 1 }); o.eigen = 2;
      expect(Object.hasOwn(o, "eigen")).toBe(true);
      expect(Object.hasOwn(o, "geerbt")).toBe(false);
      expect(Object.hasOwn({}, "constructor")).toBe(false);
      expect(Object.hasOwn("abc", "length")).toBe(true);
      expect(() => Object.hasOwn(null, "x")).toThrow(TypeError);
      expect(Object.keys(Object)).not.toContain("hasOwn");
    });
    expect(typeof Object.hasOwn).toBe("function");
    expect(kompatHasOwn({ a: 1 }, "a")).toBe(true);
  });
});

describe("Array/String.prototype.at (iOS < 15.4)", () => {
  it("retirés puis reposés, non énumérables, même résultat que l'original", () => {
    const natA = Array.prototype.at, natS = String.prototype.at;
    const faelle = [0, 1, -1, -3, 3, 10, -10, NaN, "1", "-2", 1.7, -1.7, Infinity, -Infinity, undefined];
    const arr = [10, 20, 30];
    const erwartet = faelle.map((i) => natA.call(arr, i));
    const erwartetS = faelle.map((i) => natS.call("abc", i));
    ohne(Array.prototype, "at", () => ohne(String.prototype, "at", () => {
      expect([].at).toBeUndefined();
      const g = kompatInstallieren({});
      expect(g).toContain("Array.prototype.at"); expect(g).toContain("String.prototype.at");
      expect(faelle.map((i) => arr.at(i))).toEqual(erwartet);
      expect(faelle.map((i) => "abc".at(i))).toEqual(erwartetS);
      const keys = []; for (const k in arr) keys.push(k);
      expect(keys).toEqual(["0", "1", "2"]);   // un for…in ne voit pas `at`
    }));
    expect(Array.prototype.at).toBe(natA);
    expect(kompatAt.call({ length: 2, 0: "a", 1: "b" }, -1)).toBe("b");
    expect(kompatStringAt.call("xyz", -1)).toBe("z");
  });
});

describe("structuredClone (iOS < 15.4) — planung.js (_a2Klon) l'appelait sans garde", () => {
  it("retiré puis reposé : même copie que l'original sur un corpus", () => {
    const natif = globalThis.structuredClone;
    const a = { n: 1, s: "x", d: new Date("2026-11-30T10:00:00Z"), arr: Object.assign([1, { b: 2 }], { 3: 4 }), m: new Map([["k", { v: 1 }]]), set: new Set([1, "2"]),
      re: /a+/gi, u: undefined, nul: null, neg0: -0, big: 10n, buf: new Uint8Array([1, 2, 3]) };
    a.selbst = a;
    ohne(globalThis, "structuredClone", () => {
      expect(globalThis.structuredClone).toBeUndefined();
      expect(kompatInstallieren(globalThis)).toContain("structuredClone");
      const k = globalThis.structuredClone(a);
      const r = natif(a);
      expect(k).not.toBe(a);
      expect(k.selbst).toBe(k);
      expect(k.d).toBeInstanceOf(Date); expect(k.d.getTime()).toBe(r.d.getTime());
      expect(k.m.get("k")).toEqual(r.m.get("k")); expect(k.m.get("k")).not.toBe(a.m.get("k"));
      expect([...k.set]).toEqual([...r.set]);
      expect(k.re.source).toBe("a+"); expect(k.re.flags).toBe("gi");
      expect(1 in k.arr).toBe(true); expect(2 in k.arr).toBe(false); expect(k.arr[1]).not.toBe(a.arr[1]);
      expect("u" in k).toBe(true); expect(Object.is(k.neg0, -0)).toBe(true); expect(k.big).toBe(10n);
      expect([...k.buf]).toEqual([1, 2, 3]); expect(k.buf.buffer).not.toBe(a.buf.buffer);
      const ohneSelbst = { ...a }; delete ohneSelbst.selbst;
      expect(JSON.stringify(globalThis.structuredClone(ohneSelbst), (key, v) => (typeof v === "bigint" ? String(v) : v)))
        .toBe(JSON.stringify(natif(ohneSelbst), (key, v) => (typeof v === "bigint" ? String(v) : v)));
      // une fonction jette, comme l'original : les appelants « try { structuredClone } catch { JSON } » gardent leur repli
      let fehler = null; try { globalThis.structuredClone({ f() {} }); } catch (e) { fehler = e; }
      expect(fehler && fehler.name).toBe("DataCloneError");
    });
    expect(globalThis.structuredClone).toBe(natif);
    expect(() => kompatStructuredClone()).toThrow(TypeError);
  });
});

describe("requestIdleCallback / cancelIdleCallback (absents de Safari)", () => {
  it("repli setTimeout, marqué kompat ; annulable", () => {
    vi.useFakeTimers();
    const ziel = {};
    expect(kompatInstallieren(ziel)).toEqual(expect.arrayContaining(["requestIdleCallback", "cancelIdleCallback"]));
    expect(ziel.requestIdleCallback.kompat).toBe(true);
    const cb = vi.fn();
    ziel.requestIdleCallback(cb, { timeout: 4000 });
    const weg = vi.fn();
    const id = ziel.requestIdleCallback(weg);
    ziel.cancelIdleCallback(id);
    vi.advanceTimersByTime(5);
    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb.mock.calls[0][0].didTimeout).toBe(false);
    expect(typeof cb.mock.calls[0][0].timeRemaining()).toBe("number");
    expect(weg).not.toHaveBeenCalled();
    expect(kompatRequestIdleCallback.kompat).toBe(true);
  });
  it("lib/imLeerlauf.js garde son repli d'hier (300 ms) quand le requestIdleCallback est celui de kompat", async () => {
    vi.useFakeTimers();
    const { imLeerlauf } = await import("../../lib/imLeerlauf.js");
    const vorher = Object.getOwnPropertyDescriptor(globalThis, "window");
    const fenster = { requestIdleCallback: kompatRequestIdleCallback, cancelIdleCallback: () => {} };
    Object.defineProperty(globalThis, "window", { value: fenster, configurable: true, writable: true });
    try {
      const fn = vi.fn();
      imLeerlauf(fn, 1500);
      vi.advanceTimersByTime(299); expect(fn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1); expect(fn).toHaveBeenCalledTimes(1);
    } finally { if (vorher) Object.defineProperty(globalThis, "window", vorher); else delete globalThis.window; }
  });
});
