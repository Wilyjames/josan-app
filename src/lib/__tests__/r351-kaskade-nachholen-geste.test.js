// ============================================================
//  R3.5.1 · 28.10.2026 — RETEST B7 (Cockpit & Schreiben ohne Geste).
//  Deploy-Rundgang Staging 3.5 (Schreibungen gesperrt): 64 × PATCH
//  `state:kaskade_journal` beim Öffnen (master 28, chefin 27, einsatzleiter
//  15), eine je Ansichtswechsel — Folge einer offenen Kaskade, deren Reprise
//  OfflineLeiste beim Mount, bei jedem `aufAkteur` und beim Netz-Zurück
//  startete. Boot-Bank `--waechter --kaskade --rollen master` (ohne Fix):
//  17 PATCH beim Boot, 14 bei der ersten Ansicht.
//  Regel von damals (wie alarmGlockenVormerken/alarmGlockenGeste):
//   ① Öffnen / Akteur / Netz → nur vormerken, 0 Läufe ;
//   ② erster ECHTER Geste (isTrusted) → genau 1 Lauf ; synthetisch → 0 ;
//   ③ weitere Auslöser + Gesten in derselben Sitzung → 0 (geparkt) ;
//   ④ Neuladen (Modul neu, sessionStorage bleibt) → 0 ;
//   ⑤ OfflineLeiste ruft die Reprise nicht mehr direkt.
//
//  HOTFIX 06.11.2026 (incident staging, nuit du 05 au 06.11) — CE BANC EST
//  ADAPTÉ : LE PREMIER GESTE NE LANCE PLUS RIEN. Un premier clic n'est pas une
//  décision de reprendre une suppression : la reprise lancée par ce clic
//  renumérotait ist/anwesen et vidait conf du Kasten suivant sur une semaine
//  qui portait encore les Kästen (lib/baustelleCascade.js, « LA REPRISE NE
//  PART PLUS JAMAIS D'ELLE-MÊME »). `lib/kaskadeNachholen.js` reste, INERTE :
//  ①–④ mesurent désormais ZÉRO lancement dans tous les cas (② n'en attend
//  plus un) ; ⑤ et ⑥ épinglent qu'OfflineLeiste ne pose plus d'écouteur de
//  geste et ne fait plus que LIRE (`offeneKaskadenHinweise`).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";

const sitzung = new Map();
vi.stubGlobal("sessionStorage", { getItem: (k) => (sitzung.has(k) ? sitzung.get(k) : null), setItem: (k, v) => { sitzung.set(k, String(v)); }, removeItem: (k) => sitzung.delete(k) });

const echt = { isTrusted: true };
const laden = async () => { vi.resetModules(); return import("../kaskadeNachholen.js"); };

describe("R3.5.1 · Kaskaden-Reprise — seit dem Hotfix 06.11.2026 startet KEIN Geste sie mehr", () => {
  beforeEach(() => { sitzung.clear(); });

  it("① vormerken (Öffnen, Akteur, Netz) startet nichts", async () => {
    const m = await laden(); const lauf = vi.fn(async () => []);
    m.kaskadenVormerken(lauf); m.kaskadenVormerken(lauf); m.kaskadenVormerken(lauf);
    await Promise.resolve();
    expect(lauf).toHaveBeenCalledTimes(0);
  });

  it("② auch der erste ECHTE Geste startet keinen Lauf mehr ; ein synthetischer erst recht nicht", async () => {
    const m = await laden(); const lauf = vi.fn(async () => []);
    expect(m.kaskadenVormerken(lauf), "nichts wird vorgemerkt").toBe(false);
    expect(m.kaskadenGeste({ isTrusted: false })).toBe(null);
    expect(m.kaskadenGeste(echt), "der echte Geste rendert nichts").toBe(null);
    await Promise.resolve();
    expect(lauf).toHaveBeenCalledTimes(0);
  });

  it("③ zwanzig Auslöser und Gesten in derselben Sitzung : null Läufe", async () => {
    const m = await laden(); const lauf = vi.fn(async () => { throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); });
    for (let i = 0; i < 20; i++) { m.kaskadenVormerken(lauf); m.kaskadenGeste(echt); }
    await Promise.resolve();
    expect(lauf).toHaveBeenCalledTimes(0);
  });

  it("④ Neuladen : nichts läuft, und keine Sitzungsmarke wird mehr gesetzt", async () => {
    let m = await laden(); const lauf = vi.fn(async () => []);
    m.kaskadenVormerken(lauf); m.kaskadenGeste(echt);
    m = await laden();
    expect(m.kaskadenVormerken(lauf)).toBe(false);
    expect(m.kaskadenGeste(echt)).toBe(null);
    expect(lauf).toHaveBeenCalledTimes(0);
    expect(sitzung.has(m.KASKADE_NACHGEHOLT_KEY), "keine Marke : es gibt nichts mehr nachzuholen").toBe(false);
  });

  it("⑤ OfflineLeiste startet die Reprise weder beim Öffnen noch beim Geste — sie LIEST nur", () => {
    const quelle = fs.readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
    expect(quelle, "kein Vormerken mehr").not.toMatch(/kaskadenVormerken\(/);
    expect(quelle, "kein Geste-Horcher mehr").not.toMatch(/kaskadenGeste\(/);
    expect(quelle, "kein globales pointerdown/keydown mehr").not.toMatch(/addEventListener\("(pointerdown|keydown)"/);
    expect(quelle, "die Leiste lässt nur die Fakten nachlesen (23.12.2026, lib/loeschReste.js)").toMatch(/loeschResteKlaeren\(\)/);
  });

  // 28.10.2026 — v10.ladewache-echter-geste ⑦ : l'écouteur global d'alors ne
  // devait pas troubler le fond ; depuis le hotfix du 06.11, il n'y en a plus.
  it("⑥ fond neutre : le module ne touche à aucun événement et ne lance rien", async () => {
    const m = await laden(); const lauf = vi.fn(async () => []);
    const ev = (isTrusted) => ({ isTrusted, preventDefault: vi.fn(), stopPropagation: vi.fn(), stopImmediatePropagation: vi.fn() });
    const leer = ev(true); expect(m.kaskadenGeste(leer)).toBe(null);
    m.kaskadenVormerken(lauf);
    const skript = ev(false); expect(m.kaskadenGeste(skript)).toBe(null);
    const echtEv = ev(true); expect(m.kaskadenGeste(echtEv)).toBe(null);
    for (const e of [leer, skript, echtEv]) { expect(e.preventDefault).not.toHaveBeenCalled(); expect(e.stopPropagation).not.toHaveBeenCalled(); expect(e.stopImmediatePropagation).not.toHaveBeenCalled(); }
    expect(lauf).toHaveBeenCalledTimes(0);
    const quelle = fs.readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
    expect(quelle).not.toMatch(/const geste = \(ev\) =>/);
    const kern = fs.readFileSync(new URL("../kaskadeNachholen.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
    expect(kern).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
  });
});
