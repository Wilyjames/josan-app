// ============================================================
//  REVUE diagnose-demo (11.11.2026) · R4 — complément du commit 2 de
//  l'audit (81bcb9a5ba). Le filtre du miroir `diag:errors` écarte les
//  entrées qui ne sont pas des objets ; une entrée-objet dont le `message`
//  ou la `quelle` est lui-même un OBJET passait, et l'écran Diagnose le
//  rend tel quel en enfant React (`{e.message}`, `{e.quelle || e.kategorie}`)
//  → « Objects are not valid as a React child » : écran blanc.
//  Les entrées saines restent identiques (le banc de l'audit le garde).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ladeDiagnose, getFehler, clearFehler, DIAG_KEY } from "../../modules/diagnose/errorLog.js";
import { setDemo } from "../../lib/storage.js";

const platte = new Map();
const echtLS = globalThis.localStorage;
beforeEach(() => {
  platte.clear();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (k) => (platte.has(k) ? platte.get(k) : null),
    setItem: (k, v) => { platte.set(k, String(v)); },
    removeItem: (k) => { platte.delete(k); },
  } });
  setDemo(false);
  clearFehler();
});
afterEach(() => {
  setDemo(true);
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: echtLS });
});

describe("R4 · un champ-objet du miroir ne blanchit pas la Diagnose", () => {
  it("message/quelle/kategorie objets → textes ; la ligne du journal se rend", () => {
    const gut = { id: "e1", ts: "2026-11-10T08:00:00.000Z", typ: "fehler", kategorie: "js", message: "boom", quelle: "x.js:1:1", stack: "" };
    platte.set(DIAG_KEY, JSON.stringify([{ id: "e2", typ: "fehler", kategorie: { a: 1 }, message: { code: 7 }, quelle: ["q"] }, gut]));
    ladeDiagnose();
    const j = getFehler();
    expect(j[1]).toEqual(gut);
    for (const e of j) {
      expect(typeof e.message).toBe("string");
      expect(typeof e.quelle).toBe("string");
      expect(typeof e.kategorie).toBe("string");
      expect(() => renderToStaticMarkup(h("div", null, e.message, " ", e.quelle || e.kategorie))).not.toThrow();
    }
  });
});
