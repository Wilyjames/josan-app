// ============================================================
//  11.11.2026 · REV-PWA 2 — décision D1 de l'audit, TRANCHÉE (délégation du
//  10.11, prudence : ne pas perdre la saisie). Une nouvelle version attend ;
//  le Mitarbeiter tape « 5,5 Std. Nacharbeit » dans un champ, puis touche
//  ailleurs (le focus quitte le champ, le texte reste à l'écran) et lit le
//  plan sans toucher pendant 45 s. Avant : la garde le comptait « libre », la
//  page se rechargeait, le texte tapé était perdu. Après : un champ tapé à la
//  main et encore rempli retient la mise à jour jusqu'à ENTWURF_MS (10 min)
//  après la dernière frappe ; vidé, démonté ou trop ancien, il ne retient plus.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { nachDerEingabe, FREI_TAKT_MS } from "../../lib/updateOhneKlick.js";

function fenster() {
  const h = new Map();
  const w = { addEventListener: (ev, fn) => { (h.get(ev) || h.set(ev, []).get(ev)).push(fn); }, document: { addEventListener: () => {} } };
  w.feuern = (type, target, extra = {}) => { for (const fn of h.get(type) || []) fn({ type, target, ...extra }); };
  return w;
}
const leer = { activeElement: null };
let mod, w;
beforeEach(async () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
  vi.resetModules(); mod = await import("../../modules/pwa/neue-version.js");
  w = fenster(); mod.aktivitaetBewachen(w);
});
afterEach(() => vi.useRealTimers());

const wartet = () => { const n = vi.fn(); nachDerEingabe(() => mod.saisieLaeuftIrgendwo(leer), n); return n; };
const tippen = (el, text) => { w.feuern("pointerdown", el); el.value = text; w.feuern("input", el); };

describe("REV-PWA 2 · le texte tapé puis quitté n'est pas perdu", () => {
  it("champ quitté encore rempli : pas de rechargement après 45 s ni après 9 min ; il part après 10 min", () => {
    const champ = { tagName: "TEXTAREA", value: "", isConnected: true };
    const n = wartet();
    tippen(champ, "5,5 Std. Nacharbeit 🚧");
    w.feuern("pointerdown", { tagName: "DIV" });            // le focus part ailleurs
    vi.advanceTimersByTime(mod.RUHE_MS + 2 * FREI_TAKT_MS);
    expect(n, "le texte tapé est encore à l'écran").not.toHaveBeenCalled();
    vi.advanceTimersByTime(9 * 60_000 - mod.RUHE_MS);
    expect(n).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60_000 + 2 * FREI_TAKT_MS);
    expect(n, "jamais gelé : la mise à jour finit par passer").toHaveBeenCalledTimes(1);
  });
  for (const [nom, fin] of [
    ["envoyé puis vidé", (c) => { c.value = ""; }],
    ["formulaire fermé (champ démonté)", (c) => { c.isConnected = false; }],
  ]) {
    it(nom + " : la mise à jour part à la première accalmie", () => {
      const champ = { tagName: "INPUT", type: "text", value: "", isConnected: true };
      const n = wartet();
      tippen(champ, "Gleis 3");
      fin(champ);
      vi.advanceTimersByTime(mod.RUHE_MS + 2 * FREI_TAKT_MS);
      expect(n).toHaveBeenCalledTimes(1);
    });
  }
  it("un événement de script (isTrusted false), une liste, une case : rien n'est retenu", () => {
    const n = wartet();
    w.feuern("input", { tagName: "INPUT", type: "text", value: "auto", isConnected: true }, { isTrusted: false });
    w.feuern("input", { tagName: "SELECT", value: "KW 46", isConnected: true });
    w.feuern("input", { tagName: "INPUT", type: "checkbox", value: "on", isConnected: true });
    w.feuern("input", null);
    expect(mod.entwurfLiegt()).toBe(false);
    vi.advanceTimersByTime(FREI_TAKT_MS + 1);
    expect(n).toHaveBeenCalledTimes(1);
  });
});
