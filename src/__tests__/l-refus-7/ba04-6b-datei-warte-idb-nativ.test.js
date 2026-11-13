// ============================================================
//  L-REFUS-7 · ba04-6 (réserve de A.chef-lib, 12.11.2026) — la file des
//  fichiers hors ligne ne repose plus sur idb-keyval, qui n'est PAS dans
//  package.json (dépendance de passage de tesseract.js).
//   N1  files.js n'importe plus idb-keyval ; la porte native existe ;
//   N2  la porte native : set / get / keys / del sur une IndexedDB (doublure
//       qui joue le protocole requête → onsuccess, transaction → oncomplete) ;
//   N3  sans IndexedDB : null (files.js dit alors « Kein Netz … »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lib = (f) => fileURLToPath(new URL(`../../lib/${f}`, import.meta.url));

function fakeIdb() {
  const dbs = new Map();
  const req = (fn) => { const r = {}; queueMicrotask(() => { try { r.result = fn(); r.onsuccess && r.onsuccess(); } catch (e) { r.error = e; r.onerror && r.onerror(); } }); return r; };
  return {
    open(name) {
      const r = {};
      queueMicrotask(() => {
        let neu = false; if (!dbs.has(name)) { dbs.set(name, new Map()); neu = true; }
        const stores = dbs.get(name);
        const db = {
          objectStoreNames: { contains: (s) => stores.has(s) },
          createObjectStore: (s) => { stores.set(s, new Map()); },
          transaction(s) {
            const m = stores.get(s); if (!m) throw new Error(`store ${s} absent`);
            const tx = {};
            tx.objectStore = () => ({
              get: (k) => req(() => (m.has(k) ? structuredClone(m.get(k)) : undefined)),
              put: (v, k) => req(() => { m.set(k, structuredClone(v)); return k; }),
              delete: (k) => req(() => { m.delete(k); }),
              getAllKeys: () => req(() => [...m.keys()]),
            });
            setTimeout(() => tx.oncomplete && tx.oncomplete(), 0);
            return tx;
          },
        };
        r.result = db; if (neu && r.onupgradeneeded) r.onupgradeneeded(); r.onsuccess && r.onsuccess();
      });
      return r;
    },
  };
}

describe("N1 · plus de dépendance non déclarée", () => {
  it("files.js n'importe plus idb-keyval", () => {
    expect(readFileSync(lib("files.js"), "utf8")).not.toMatch(/["']idb-keyval["']/);
  });
  it("la porte native existe", () => {
    expect(existsSync(lib("dateiWarteIdb.js"))).toBe(true);
  });
});

describe("N2 · la porte native", () => {
  it("set / get / keys / del", async () => {
    const { dateiWarteIdb } = await import("../../lib/dateiWarteIdb.js");
    const l = dateiWarteIdb(fakeIdb());
    await l.set("f1", { wert: { name: "a.pdf" }, am: "x" });
    await l.set(2, { wert: { name: "b.jpg" } });
    expect(await l.get("f1")).toEqual({ wert: { name: "a.pdf" }, am: "x" });
    expect((await l.keys()).sort()).toEqual(["2", "f1"]);
    await l.del("f1");
    expect(await l.get("f1")).toBeUndefined();
    expect(await l.keys()).toEqual(["2"]);
  });
});

describe("N3 · sans IndexedDB", () => {
  it("null", async () => {
    const { dateiWarteIdb } = await import("../../lib/dateiWarteIdb.js");
    expect(dateiWarteIdb(null)).toBeNull();
    expect(dateiWarteIdb({})).toBeNull();
  });
});
