// ============================================================
//  W2-k · 01-B1 c — WAS NUR « HEUTE » BRAUCHT, WARTET, BIS DER MA STEHT.
//
//  Die Bank, die K1-PRÜFER-H in seinem GRÜN als fehlend vermerkt hat
//  (Koordinator 6531623638: « dazu eine kleine Bank für die
//  Startverzögerung `wennMaSteht` … sie blockiert aber nicht »).
//  Nachgetragen beim Merge-Delta auf den Train-Kopf `e3a055abb`.
//
//  Der Gegenstand ist eine VERZÖGERUNG, und an einer Verzögerung kann
//  dreierlei schiefgehen: sie kommt nie (der Start bleibt stehen), sie
//  kommt doppelt (die vier Chunks laden zweimal), oder sie kommt zu früh
//  und teilt doch wieder Leitung und CPU mit dem Boot. Die Fälle unten
//  sind nach diesen drei Gefahren geschnitten, nicht nach den Zeilen.
//
//  Ohne MutationObserver oder ohne Fenster wird NICHT gewartet: dann ruft
//  die Funktion sofort: eine Verzögerung, die ihre Wache nicht bauen kann,
//  darf den Start nicht verschlucken.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { wennMaSteht } from "../maStartPlan.js";

// Ein Fenster-Double: nur das, was die Funktion anfasst. `anstossen()` spielt
// die DOM-Änderung, auf die der echte MutationObserver reagieren würde.
function fenster({ reiter = false, boot = false, mitBeobachter = true } = {}) {
  const horcher = [];
  const doc = {
    body: {}, documentElement: {},
    querySelector: (s) => {
      if (s === '[data-anker="ma-tabbar"]') return reiter ? {} : null;
      if (s === ".boot") return boot ? {} : null;
      return null;
    },
  };
  const win = { document: doc };
  if (mitBeobachter) {
    win.MutationObserver = class {
      constructor(cb) { this.cb = cb; horcher.push(this); }
      observe() { this.aktiv = true; }
      disconnect() { this.aktiv = false; }
    };
  }
  return {
    win,
    stehenLassen: (opt) => { if ("reiter" in opt) reiter = opt.reiter; if ("boot" in opt) boot = opt.boot; },
    anstossen: () => horcher.forEach((h) => h.aktiv && h.cb([])),
    horcherAktiv: () => horcher.filter((h) => h.aktiv).length,
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("wennMaSteht · die Startverzögerung (01-B1 c)", () => {
  it("① steht der MA schon, läuft es sofort und es wird nicht gewartet", () => {
    const f = fenster({ reiter: true });
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: f.win })).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(f.horcherAktiv(), "keine Wache, wenn nichts zu erwarten ist").toBe(0);
  });

  it("② ohne Fenster oder ohne MutationObserver wird NICHT verschluckt, sondern sofort gerufen", () => {
    for (const win of [null, fenster({ mitBeobachter: false }).win]) {
      const fn = vi.fn();
      expect(wennMaSteht(fn, { win })).toBe(false);
      expect(fn).toHaveBeenCalledTimes(1);
    }
  });

  it("③ steht er noch nicht, wartet es — und ruft genau einmal, sobald er steht", () => {
    const f = fenster();
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: f.win })).toBe(true);
    expect(fn, "vor dem Stehen nichts").not.toHaveBeenCalled();
    f.stehenLassen({ reiter: true });
    f.anstossen();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    // Weitere DOM-Änderungen dürfen die vier Chunks nicht zweimal laden.
    f.anstossen();
    vi.advanceTimersByTime(60000);
    expect(fn, "genau einmal, auch nach weiteren Änderungen und nach der Frist").toHaveBeenCalledTimes(1);
    expect(f.horcherAktiv(), "die Wache ist danach abgemeldet").toBe(0);
  });

  it("④ ein Boot-Schirm hält es zurück, auch wenn die Reiter schon da sind", () => {
    const f = fenster({ reiter: true, boot: true });
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: f.win })).toBe(true);
    f.anstossen();
    vi.advanceTimersByTime(1);
    expect(fn, "solange .boot steht, teilt nichts die Leitung mit dem Boot").not.toHaveBeenCalled();
    f.stehenLassen({ boot: false });
    f.anstossen();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("⑤ die Frist rettet den Start: steht er nie, läuft es spätestens doch — einmal", () => {
    const f = fenster();
    const fn = vi.fn();
    expect(wennMaSteht(fn, { win: f.win, spaetestens: 30000 })).toBe(true);
    vi.advanceTimersByTime(29999);
    expect(fn, "nicht vor der Frist").not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    // Die Frist ruft nicht selbst, sie gibt frei: `los()` legt `fn` auf
    // setTimeout(…, 0), damit der Aufruf nicht im Horcher oder in der Uhr
    // hängt. Ein Tick mehr, und das ist kein Umweg, sondern der Grund,
    // warum ein Fehler in `fn` die Wache nicht mitnimmt.
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    f.stehenLassen({ reiter: true });
    f.anstossen();
    vi.advanceTimersByTime(1000);
    expect(fn, "nach der Frist nicht noch einmal").toHaveBeenCalledTimes(1);
  });
});
