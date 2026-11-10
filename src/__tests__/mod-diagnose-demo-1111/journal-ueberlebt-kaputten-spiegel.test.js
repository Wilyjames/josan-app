// ============================================================
//  AUDIT diagnose-demo (11.11.2026) — LE JOURNAL D'ERREURS TIENT DEBOUT.
//
//  ① Le miroir `diag:errors` du localStorage est relu tel quel au
//     démarrage. Une entrée abîmée (`null`, un texte, un tableau) passait
//     dans le journal, et l'écran Diagnose levait sur `e.typ` : l'écran
//     qu'on ouvre pour voir les pannes devenait blanc à son tour.
//  ② Une promesse rejetée avec un OBJET NU (sans `message`) s'écrivait
//     « [object Object] » — une ligne de journal qui ne dit rien.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { ladeDiagnose, getFehler, clearFehler, installFehlerCapture, DIAG_KEY } from "../../modules/diagnose/errorLog.js";
import { fehlerZusammenfassung, hatSpeicherWarnung } from "../../modules/diagnose/logic.js";
import { syncFehlerAusJournal } from "../../modules/diagnose/sammler.js";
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

describe("① un miroir abîmé ne casse ni le journal ni ses lecteurs", () => {
  it("les entrées qui ne sont pas des objets sont écartées, les bonnes restent", () => {
    const gut = { id: "e1", ts: "2026-11-10T08:00:00.000Z", typ: "fehler", kategorie: "js", message: "boom", quelle: "x.js:1:1", stack: "" };
    platte.set(DIAG_KEY, JSON.stringify([null, "kaputt", 7, [1], gut]));
    ladeDiagnose();
    const journal = getFehler();
    expect(journal).toEqual([gut]);
    // les trois lectures que fait l'écran sur chaque entrée
    expect(() => journal.filter((e) => e.typ === "fehler")).not.toThrow();
    expect(fehlerZusammenfassung(journal).fehler).toBe(1);
    expect(hatSpeicherWarnung(journal)).toBe(false);
    expect(syncFehlerAusJournal(journal)).toEqual([]);
  });
});

describe("② une promesse rejetée avec un objet nu laisse une ligne lisible", () => {
  const fenster = () => {
    const h = {};
    return { h, addEventListener: (n, f) => { h[n] = f; }, removeEventListener: (n) => { delete h[n]; } };
  };
  it("les champs courts connus sont dits (status, code)", () => {
    const w = fenster(); const ab = installFehlerCapture(w);
    try {
      w.h.unhandledrejection({ reason: { status: 503, code: "PGRST000", body: { name: "geheim" } } });
      const m = getFehler()[0].message;
      expect(m).toBe("code=PGRST000, status=503");
      expect(m).not.toContain("[object Object]");
      expect(m).not.toContain("geheim");
    } finally { ab(); }
  });
  it("sans champ connu : les noms des champs, jamais leurs valeurs", () => {
    const w = fenster(); const ab = installFehlerCapture(w);
    try {
      w.h.unhandledrejection({ reason: { antwort: { text: "privat" }, versuch: 3 } });
      expect(getFehler()[0].message).toBe("Objekt (antwort, versuch)");
    } finally { ab(); }
  });
  it("une Error et un texte se lisent comme avant", () => {
    const w = fenster(); const ab = installFehlerCapture(w);
    try {
      w.h.unhandledrejection({ reason: new Error("Netz weg") });
      expect(getFehler()[0].message).toBe("Netz weg");
      w.h.unhandledrejection({ reason: "einfach Text" });
      expect(getFehler()[0].message).toBe("einfach Text");
      w.h.unhandledrejection({ reason: null });
      expect(getFehler()[0].message).toBe("Unbehandelte Promise-Ablehnung");
    } finally { ab(); }
  });
});
