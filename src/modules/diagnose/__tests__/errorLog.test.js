// Tests du journal d'erreurs (CORRECTION 3) : ring buffer, capture
// window.onerror + unhandledrejection, seed démo (1 warning mémoire + 2 fehler).
import { describe, it, expect, beforeEach } from "vitest";
import {
  pushFehler, getFehler, clearFehler, installFehlerCapture, seedeDemoDiagnose, DIAG_MAX,
} from "../errorLog.js";

// Fenêtre factice : mémorise les écouteurs pour les déclencher à la main.
function fakeWindow() {
  const listeners = {};
  return {
    addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); },
    removeEventListener: (t, fn) => { listeners[t] = (listeners[t] || []).filter((f) => f !== fn); },
    emit: (t, ev) => (listeners[t] || []).forEach((f) => f(ev)),
  };
}

beforeEach(() => { clearFehler(); });

describe("ring buffer", () => {
  it("ajoute en tête (le plus récent d'abord)", () => {
    pushFehler({ message: "A" });
    pushFehler({ message: "B" });
    const l = getFehler();
    expect(l[0].message).toBe("B");
    expect(l[1].message).toBe("A");
  });
  it("normalise typ inconnu → fehler", () => {
    const e = pushFehler({ typ: "bizarr", message: "x" });
    expect(e.typ).toBe("fehler");
  });
  it("borne à DIAG_MAX", () => {
    for (let i = 0; i < DIAG_MAX + 20; i++) pushFehler({ message: "e" + i });
    expect(getFehler().length).toBe(DIAG_MAX);
  });
  it("clearFehler vide le journal", () => {
    pushFehler({ message: "x" });
    clearFehler();
    expect(getFehler()).toEqual([]);
  });
});

describe("capture globale", () => {
  it("window error → entrée js", () => {
    const w = fakeWindow();
    const off = installFehlerCapture(w);
    w.emit("error", { message: "Boom", filename: "a.js", lineno: 10, colno: 2 });
    const l = getFehler();
    expect(l[0].kategorie).toBe("js");
    expect(l[0].message).toBe("Boom");
    expect(l[0].quelle).toBe("a.js:10:2");
    off();
  });
  it("unhandledrejection → entrée promise", () => {
    const w = fakeWindow();
    const off = installFehlerCapture(w);
    w.emit("unhandledrejection", { reason: new Error("Netz weg") });
    const l = getFehler();
    expect(l[0].kategorie).toBe("promise");
    expect(l[0].message).toBe("Netz weg");
    off();
  });
  it("idempotent : deux installs ne doublent pas les entrées", () => {
    const w = fakeWindow();
    const off = installFehlerCapture(w);
    // 2e install alors que déjà installé → ignoré (retourne un noop)
    const noop = installFehlerCapture(w);
    w.emit("error", { message: "Solo" });
    expect(getFehler().length).toBe(1);
    noop(); off();
  });
});

describe("seed démo", () => {
  it("seede 1 warning mémoire + 2 Fehler", () => {
    const l = seedeDemoDiagnose();
    expect(l.length).toBe(3);
    expect(l.filter((e) => e.typ === "warnung").length).toBe(1);
    expect(l.filter((e) => e.typ === "fehler").length).toBe(2);
    expect(l.some((e) => e.kategorie === "speicher")).toBe(true);
  });
});
