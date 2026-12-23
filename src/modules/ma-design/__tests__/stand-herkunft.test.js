// « Mein digitaler Zwilling » fermé sans geste : retour à l'écran d'où l'on vient ; un geste choisi, ou ouvert depuis Heute : on ne revient pas. Fenêtre simulée.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { blattWeg, herkunftDurch, herkunftGeste, herkunftMerken, herkunftVergessen, herkunftZurueck, standHalten, standWieder, zielGezeigt, zielMerken } from "../standHerkunft.js";

function fenster(pfad) {
  const e = [{ pfad, state: null }]; let i = 0; const hoerer = {};
  const w = { scrollY: 0, location: { get pathname() { return e[i].pfad; } }, setTimeout, clearTimeout, setInterval, clearInterval, scrollTo: ({ top }) => { w.scrollY = top; },
    addEventListener: (n, f) => { (hoerer[n] ||= new Set()).add(f); }, removeEventListener: (n, f) => hoerer[n] && hoerer[n].delete(f),
    history: { get state() { return e[i].state; }, replaceState: (s) => { e[i].state = s; }, back: () => setTimeout(() => { if (i) i -= 1; [...(hoerer.popstate || [])].forEach((f) => f()); }, 5) },
    zu: (p, state = null) => { e.length = i + 1; e.push({ pfad: p, state }); i += 1; }, tiefe: () => i };
  return w;
}
beforeEach(() => { vi.useFakeTimers(); herkunftVergessen(); }); afterEach(() => vi.useRealTimers());

describe("standHerkunft", () => {
  it("depuis Plan, fermé par le Retour : Plan, même hauteur, sans l'entrée du menu en trop", () => {
    const w = fenster("/ma/plan"); w.scrollY = 300; w.zu("/ma/plan", { maB3VueId: "menu" }); herkunftMerken(w); w.zu("/ma/heute"); w.scrollY = 0;
    expect(herkunftZurueck(w)).toBe(true); vi.advanceTimersByTime(1000); expect(w.location.pathname).toBe("/ma/plan"); expect(w.tiefe()).toBe(0); expect(w.scrollY).toBe(300);
  });
  it("fermé par la touche Échap : la feuille rend d'abord sa propre entrée", () => {
    const w = fenster("/ma/chat"); herkunftMerken(w); w.zu("/ma/heute"); w.zu("/ma/heute", { maB3VueId: "blatt" });
    herkunftZurueck(w); w.history.back(); vi.advanceTimersByTime(1000); expect(w.location.pathname).toBe("/ma/chat"); expect(w.tiefe()).toBe(0);
  });
  it("un geste choisi, ou ouvert depuis Heute : pas de retour", () => {
    const w = fenster("/ma/plan"); herkunftMerken(w); w.zu("/ma/heute"); herkunftVergessen(); expect(herkunftZurueck(w)).toBe(false); vi.advanceTimersByTime(1000); expect(w.location.pathname).toBe("/ma/heute");
  });
  it("après un geste, le Retour passe Heute et ramène à l'écran d'origine ; resté sur Heute, il ne saute rien", () => {
    const w = fenster("/ma/plan"); herkunftMerken(w); w.zu("/ma/heute"); w.zu("/ma/heute", { maB3VueId: "blatt" }); herkunftGeste(w); w.history.back(); vi.advanceTimersByTime(20);
    w.zu("/ma/profil"); w.history.back(); vi.advanceTimersByTime(20); expect(w.location.pathname).toBe("/ma/heute");
    expect(herkunftDurch("heute", w)).toBe(false); expect(herkunftDurch("profil", w)).toBe(true); vi.advanceTimersByTime(1000); expect(w.location.pathname).toBe("/ma/plan");
  });
  it("deux entrées à rendre (la page et la petite feuille) : on n'agit qu'après la seconde", () => {
    const w = fenster("/ma/heute"), tun = vi.fn(); w.zu("/ma/heute", { maB3VueId: "blatt" }); w.zu("/ma/heute", { maB3VueId: "blatt", znBlatt: "zn1" });
    blattWeg(tun, w); w.history.back(); vi.advanceTimersByTime(10); expect(tun).not.toHaveBeenCalled(); w.history.back(); vi.advanceTimersByTime(10); expect(tun).toHaveBeenCalledTimes(1); vi.advanceTimersByTime(1000); expect(tun).toHaveBeenCalledTimes(1);
  });
  it("une Schicht demandée ne se rouvre pas au retour sur le Plan ; une nouvelle demande, si", () => {
    const z = { block: 0, tag: 2, t: 1 }; expect(zielGezeigt(z)).toBe(false); zielMerken(z); expect([zielGezeigt(z), zielGezeigt({ ...z }), zielGezeigt(null)]).toEqual([true, false, false]);
  });
  it("le mois de Stunden n'est repris qu'au retour, pas à une ouverture ordinaire", () => {
    vi.advanceTimersByTime(60000); standHalten("m", "2026-11"); expect(standWieder("m", "2026-12")).toBe("2026-12");
    const w = fenster("/ma/stunden"); herkunftMerken(w); w.zu("/ma/heute"); herkunftZurueck(w); vi.advanceTimersByTime(20); expect(standWieder("m", "2026-12")).toBe("2026-11");
    vi.advanceTimersByTime(4000); expect(standWieder("m", "2026-12")).toBe("2026-12");
  });
});
