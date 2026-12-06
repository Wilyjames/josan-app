// ============================================================
//  06.12.2026 · M10-P (mission 21, point 8) — la vérification du worker
//  survit au bfcache (clé pwa:update_pruefung_bfcache_1206).
//  On exécute les VRAIES lignes de main.jsx (de `const pruefen = ` à la
//  fermeture de l'écouteur `pagehide`) contre une page simulée : minuteurs
//  du banc, fenêtre et document = EventTarget, `reg.update` compté.
//  Scénario : la page entre au bfcache (pagehide persisted), en revient
//  (pageshow persisted, puis visibilitychange visible), puis 2 minutes passent.
//  Sur la base 4673161e5a (main.jsx l.137-140, { once: true }) : AUCUNE
//  vérification après la restauration — c'est le défaut.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { pagehideWache, PWA_BFCACHE_SCHALTER } from "../bfcachePruefung.js";

const zeilen = fs.readFileSync("src/main.jsx", "utf8").split("\n");
const von = zeilen.findIndex((l) => /^\s*const pruefen = /.test(l));
const hide = zeilen.findIndex((l, i) => i > von && /addEventListener\("pagehide"/.test(l));
const bis = zeilen.findIndex((l, i) => i > hide && /^\s*\},.*\);\s*$/.test(l));
const block = zeilen.slice(von, bis + 1).join("\n");

function seite(an) {
  const fenster = new EventTarget();
  fenster.setInterval = (f, ms) => setInterval(f, ms);
  fenster.clearInterval = (t) => clearInterval(t);
  const dokument = new EventTarget();
  dokument.visibilityState = "visible";
  const update = vi.fn(() => Promise.resolve());
  const schalterAn = vi.fn((k) => an && k === PWA_BFCACHE_SCHALTER);
  new Function("navigator", "reg", "window", "document", "console", "pagehideWache", "schalterAn", "PWA_BFCACHE_SCHALTER", block)(
    { onLine: true }, { update }, fenster, dokument, { warn: vi.fn() }, pagehideWache, schalterAn, PWA_BFCACHE_SCHALTER);
  const ereignis = (ziel, typ, persisted) => { const e = new Event(typ); if (persisted !== undefined) Object.defineProperty(e, "persisted", { value: persisted }); ziel.dispatchEvent(e); };
  return { fenster, dokument, update, ereignis };
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("M10-P · point 8 — pagehide / bfcache et la vérification du worker (vraies lignes de main.jsx)", () => {
  it("les lignes de main.jsx sont trouvées (pruefen → pagehide)", () => {
    expect(von).toBeGreaterThan(0);
    expect(hide).toBeGreaterThan(von);
    expect(bis).toBeGreaterThan(hide);
    expect(block).toContain("window.setInterval(pruefen, 60_000)");
  });

  it("témoin : la page vit, la vérification part au chargement puis chaque minute", () => {
    const s = seite(false);
    expect(s.update).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(120_000);
    expect(s.update).toHaveBeenCalledTimes(3);
  });

  it("AUS = hier : après un aller-retour au bfcache, plus aucune vérification (le défaut, gardé tel quel)", () => {
    const s = seite(false);
    s.ereignis(s.fenster, "pagehide", true);
    s.ereignis(s.fenster, "pageshow", true);
    s.ereignis(s.dokument, "visibilitychange");
    vi.advanceTimersByTime(120_000);
    expect(s.update).toHaveBeenCalledTimes(1);
  });

  it("AN : restaurée du bfcache, la page vérifie tout de suite, au premier plan, puis chaque minute", () => {
    const s = seite(true);
    expect(s.update).toHaveBeenCalledTimes(1);
    s.ereignis(s.fenster, "pagehide", true);
    s.ereignis(s.fenster, "pageshow", true);
    expect(s.update).toHaveBeenCalledTimes(2);
    s.ereignis(s.dokument, "visibilitychange");
    expect(s.update).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(120_000);
    expect(s.update).toHaveBeenCalledTimes(5);
  });

  it("AN : deux allers-retours au bfcache, la vérification tient toujours", () => {
    const s = seite(true);
    for (let i = 0; i < 2; i++) { s.ereignis(s.fenster, "pagehide", true); s.ereignis(s.fenster, "pageshow", true); }
    expect(s.update).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(60_000);
    expect(s.update).toHaveBeenCalledTimes(4);
  });

  it("AN : une vraie fermeture (pagehide non persisted) coupe tout, comme hier", () => {
    const s = seite(true);
    s.ereignis(s.fenster, "pagehide", false);
    s.ereignis(s.dokument, "visibilitychange");
    vi.advanceTimersByTime(120_000);
    expect(s.update).toHaveBeenCalledTimes(1);
  });

  it("la garde seule : AUS rend { once: true } et ne pose aucun écouteur ; AN ne garde que persisted === true", () => {
    const f = new EventTarget(); const add = vi.spyOn(f, "addEventListener");
    const aus = pagehideWache({ fenster: f, pruefen: () => {}, an: false });
    expect(aus.optionen).toEqual({ once: true });
    expect(aus.behalten({ persisted: true })).toBe(false);
    expect(add).not.toHaveBeenCalled();
    expect(pagehideWache().optionen).toEqual({ once: true });
    const an = pagehideWache({ fenster: f, pruefen: () => {}, an: true });
    expect(an.optionen).toBeUndefined();
    expect(an.behalten({ persisted: true })).toBe(true);
    expect(an.behalten({ persisted: false })).toBe(false);
    expect(an.behalten(undefined)).toBe(false);
  });
});
