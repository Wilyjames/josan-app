// ============================================================
//  11.11.2026 · MOD-PWA 3 — LA NOUVELLE VERSION NE RECHARGE PAS DERRIÈRE
//  L'APPAREIL PHOTO. Une nouvelle version attend ; le Mitarbeiter ouvre la
//  prise de photo (champ `type=file`) et y reste plus de RUHE_MS (45 s) sans
//  toucher la PAGE : la garde le comptait « libre », la page se rechargeait
//  derrière l'appareil, la photo et le formulaire étaient perdus. Le choix
//  de fichier ouvert retient maintenant le rechargement ; au retour
//  (change / cancel / fenêtre / toucher) l'horloge des 45 s repart.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { nachDerEingabe, FREI_TAKT_MS } from "../../lib/updateOhneKlick.js";
import fs from "node:fs";

function fenster() {
  const h = new Map(), dh = new Map();
  const optionen = [];
  const w = { optionen, hoerer: (ev) => h.get(ev) || [], addEventListener: (ev, fn, o) => { optionen.push(o); (h.get(ev) || h.set(ev, []).get(ev)).push(fn); },
    document: { visibilityState: "visible", addEventListener: (ev, fn) => { (dh.get(ev) || dh.set(ev, []).get(ev)).push(fn); } } };
  w.feuern = (type, target = {}) => { for (const fn of h.get(type) || []) fn({ type, target }); };
  w.sicht = (zustand) => { w.document.visibilityState = zustand; for (const fn of dh.get("visibilitychange") || []) fn({ type: "visibilitychange" }); };
  return w;
}
const DATEI = { tagName: "INPUT", type: "file" };
const KNOPF = { tagName: "BUTTON" };
const leer = { activeElement: null };

let mod, w;
beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
  vi.resetModules();
  mod = await import("../../modules/pwa/neue-version.js");
  w = fenster();
  mod.aktivitaetBewachen(w);
});
afterEach(() => vi.useRealTimers());

/** Le chemin de main.jsx : l'annonce arrive, le rechargement attend la garde. */
const wartenderUpdate = () => { const neuladen = vi.fn(); nachDerEingabe(() => mod.saisieLaeuftIrgendwo(leer), neuladen); return neuladen; };
const oeffneKamera = () => { w.feuern("pointerdown", KNOPF); w.feuern("click", KNOPF); w.feuern("click", DATEI); w.sicht("hidden"); };

describe("MOD-PWA 3 · la prise de photo retient le rechargement", () => {
  it("témoin : sans photo, la page se recharge à la première accalmie (45 s)", () => {
    const neuladen = wartenderUpdate();
    w.feuern("pointerdown", KNOPF);
    vi.advanceTimersByTime(mod.RUHE_MS - FREI_TAKT_MS);
    expect(neuladen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2 * FREI_TAKT_MS);
    expect(neuladen).toHaveBeenCalledTimes(1);
  });
  it("3 minutes dans l'appareil photo : rien ne se recharge ; la photo revient, 45 s de répit, puis l'update part", () => {
    const neuladen = wartenderUpdate();
    oeffneKamera();
    expect(mod.dateiWahlLaeuft()).toBe(true);
    vi.advanceTimersByTime(180_000);
    expect(neuladen).not.toHaveBeenCalled();
    w.sicht("visible"); w.feuern("change", DATEI);
    expect(mod.dateiWahlLaeuft()).toBe(false);
    vi.advanceTimersByTime(mod.RUHE_MS - FREI_TAKT_MS);
    expect(neuladen, "le formulaire a 45 s pour recevoir et envoyer la photo").not.toHaveBeenCalled();
    vi.advanceTimersByTime(2 * FREI_TAKT_MS);
    expect(neuladen).toHaveBeenCalledTimes(1);
  });
  for (const [nom, retour] of [
    ["annulation (cancel)", () => w.feuern("cancel", DATEI)],
    ["retour dans la fenêtre (focus)", () => w.feuern("focus", w)],
    ["retour à l'écran (visibilitychange)", () => w.sicht("visible")],
    ["prochain toucher de la page", () => w.feuern("pointerdown", KNOPF)],
  ]) {
    it("la retenue se lève par : " + nom + " — elle ne gèle jamais la mise à jour", () => {
      const neuladen = wartenderUpdate();
      oeffneKamera();
      vi.advanceTimersByTime(120_000);
      expect(neuladen).not.toHaveBeenCalled();
      retour();
      expect(mod.dateiWahlLaeuft()).toBe(false);
      vi.advanceTimersByTime(mod.RUHE_MS + FREI_TAKT_MS);
      expect(neuladen).toHaveBeenCalledTimes(1);
    });
  }
  it("un clic ordinaire, un `change` de liste ou le focus d'un champ n'ouvrent ni ne ferment rien", () => {
    w.feuern("click", KNOPF);
    w.feuern("click", { tagName: "INPUT", type: "text" });
    expect(mod.dateiWahlLaeuft()).toBe(false);
    w.feuern("click", DATEI);
    w.feuern("change", { tagName: "SELECT" });
    w.feuern("focus", { tagName: "INPUT", type: "text" });
    expect(mod.dateiWahlLaeuft()).toBe(true);
    mod.aktivitaetVergessen();
    expect(mod.dateiWahlLaeuft()).toBe(false);
    expect(mod.saisieLaeuftIrgendwo(leer)).toBe(false);
  });
  it("fond neutre (banc v10 ⑦) : la garde LIT les événements, elle n'en arrête aucun et ne lève sur aucune cible", () => {
    const stoppe = vi.fn();
    for (const type of ["pointerdown", "keydown", "touchstart", "wheel", "click", "change", "cancel", "focus"])
      for (const target of [DATEI, KNOPF, null, undefined, w, { tagName: undefined, type: 7 }])
        for (const fn of w.hoerer(type)) expect(() => fn({ type, target, preventDefault: stoppe, stopPropagation: stoppe, stopImmediatePropagation: stoppe })).not.toThrow();
    expect(stoppe).not.toHaveBeenCalled();
    expect(w.optionen.every((o) => o && o.passive === true && o.capture === true)).toBe(true);
    expect(fs.readFileSync(new URL("../../modules/pwa/neue-version.js", import.meta.url), "utf8")).not.toMatch(/preventDefault|stopPropagation|stopImmediatePropagation/);
  });
});
