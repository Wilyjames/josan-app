// ============================================================
//  R3.5.1 · 28.10.2026 — RETEST B7 (Cockpit & Schreiben ohne Geste).
//  Deploy-Rundgang Staging 3.5 (Schreibungen gesperrt): 64 × PATCH
//  `state:kaskade_journal` beim Öffnen (master 28, chefin 27, einsatzleiter
//  15), eine je Ansichtswechsel — Folge einer offenen Kaskade, deren Reprise
//  OfflineLeiste beim Mount, bei jedem `aufAkteur` und beim Netz-Zurück
//  startete. Boot-Bank `--waechter --kaskade --rollen master` (ohne Fix):
//  17 PATCH beim Boot, 14 bei der ersten Ansicht.
//  Regel (wie alarmGlockenVormerken/alarmGlockenGeste):
//   ① Öffnen / Akteur / Netz → nur vormerken, 0 Läufe ;
//   ② erster ECHTER Geste (isTrusted) → genau 1 Lauf ; synthetisch → 0 ;
//   ③ weitere Auslöser + Gesten in derselben Sitzung → 0 (geparkt), auch
//     wenn der Lauf scheitert (Refus) ;
//   ④ Neuladen (Modul neu, sessionStorage bleibt) → 0 ;
//   ⑤ OfflineLeiste ruft die Reprise nicht mehr direkt (ohne Fix ROT).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";

const sitzung = new Map();
vi.stubGlobal("sessionStorage", { getItem: (k) => (sitzung.has(k) ? sitzung.get(k) : null), setItem: (k, v) => { sitzung.set(k, String(v)); }, removeItem: (k) => sitzung.delete(k) });

const echt = { isTrusted: true };
const laden = async () => { vi.resetModules(); return import("../kaskadeNachholen.js"); };

describe("R3.5.1 · Kaskaden-Reprise erst mit Geste, einmal je Sitzung", () => {
  beforeEach(() => { sitzung.clear(); });

  it("① vormerken (Öffnen, Akteur, Netz) startet nichts", async () => {
    const m = await laden(); const lauf = vi.fn(async () => []);
    m.kaskadenVormerken(lauf); m.kaskadenVormerken(lauf); m.kaskadenVormerken(lauf);
    await Promise.resolve();
    expect(lauf).toHaveBeenCalledTimes(0);
  });

  it("② der erste echte Geste startet genau einen Lauf ; ein synthetischer nicht", async () => {
    const m = await laden(); const lauf = vi.fn(async () => []);
    m.kaskadenVormerken(lauf);
    expect(m.kaskadenGeste({ isTrusted: false })).toBe(null);
    await m.kaskadenGeste(echt);
    expect(lauf).toHaveBeenCalledTimes(1);
  });

  it("③ ein Refus parkt : weitere Auslöser und Gesten in der Sitzung laufen nicht", async () => {
    const m = await laden(); const lauf = vi.fn(async () => { throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); });
    m.kaskadenVormerken(lauf);
    await m.kaskadenGeste(echt).catch(() => {});
    for (let i = 0; i < 20; i++) { m.kaskadenVormerken(lauf); m.kaskadenGeste(echt); }
    await Promise.resolve();
    expect(lauf).toHaveBeenCalledTimes(1);
  });

  it("④ Neuladen : die Sitzung bleibt geparkt", async () => {
    let m = await laden(); const lauf = vi.fn(async () => []);
    m.kaskadenVormerken(lauf); await m.kaskadenGeste(echt);
    m = await laden();
    expect(m.kaskadenVormerken(lauf)).toBe(false);
    expect(m.kaskadenGeste(echt)).toBe(null);
    expect(lauf).toHaveBeenCalledTimes(1);
  });

  it("⑤ OfflineLeiste startet die Reprise nicht mehr beim Öffnen", () => {
    const quelle = fs.readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
    // Ohne Fix : `kaskadenNachholen();` ruft `baustelleKaskadenWiederaufnehmen()` direkt im Mount-Effekt.
    const def = quelle.match(/const kaskadenNachholen = \(\) => ([^\n]*)/);
    expect(def && def[1]).toMatch(/kaskadenVormerken\(/);
    expect(def && def[1]).not.toMatch(/baustelleKaskadenWiederaufnehmen\(/);
    expect(quelle).toMatch(/addEventListener\("pointerdown", geste, true\)/);
  });

  // 28.10.2026 — v10.ladewache-echter-geste ⑦ : un nouvel écouteur global sur le pointeur
  // doit laisser le fond neutre (la Ladewache clique par un vrai geste).
  it("⑥ fond neutre : l'écouteur lit le geste, ne l'arrête pas et ne lance rien sans reprise en attente", async () => {
    const m = await laden(); const lauf = vi.fn(async () => []);
    const ev = (isTrusted) => ({ isTrusted, preventDefault: vi.fn(), stopPropagation: vi.fn(), stopImmediatePropagation: vi.fn() });
    const leer = ev(true); expect(m.kaskadenGeste(leer)).toBe(null);
    m.kaskadenVormerken(lauf);
    const skript = ev(false); expect(m.kaskadenGeste(skript)).toBe(null);
    const echtEv = ev(true); await m.kaskadenGeste(echtEv);
    for (const e of [leer, skript, echtEv]) { expect(e.preventDefault).not.toHaveBeenCalled(); expect(e.stopPropagation).not.toHaveBeenCalled(); expect(e.stopImmediatePropagation).not.toHaveBeenCalled(); }
    expect(lauf).toHaveBeenCalledTimes(1);
    const quelle = fs.readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
    expect(quelle).toMatch(/const geste = \(ev\) => \{ kaskadenGeste\(ev\); \};/);
    const kern = fs.readFileSync(new URL("../kaskadeNachholen.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
    expect(kern).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
  });
});
