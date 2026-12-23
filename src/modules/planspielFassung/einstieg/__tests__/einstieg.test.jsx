// Une seule entrée (planspiel:fassung_1223) quand le cadre en direct est là, et le cadre au téléphone. AUS : rien.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

vi.mock("../host.js", () => ({ HOST: () => null }));
const { FassungKnopf } = await import("../../../planspiel1215/host/fassungKnopf1223.jsx");
const D = await import("../Direkt.jsx");
const T = await import("../telefon.js");

describe("une seule entrée", () => {
  it("AN, Leitung : « Bisherige Ansicht » à la place du bouton de h95 ; sinon rien", () => {
    const html = r(h(FassungKnopf, { profil: "chefin", an: () => true }));
    expect(html).toContain('data-geste="planspiel-fassung-bisher"');
    expect(html).toContain("Bisherige Ansicht");
    expect(html).not.toContain("planspiel-fassung-oeffnen");
    expect(FassungKnopf({ profil: "chefin", an: () => false })).toBe(null);
    expect(FassungKnopf({ profil: "einsatzleiter", an: () => true })).toBe(null);
  });
  it("le clic sur l'onglet ouvre le cadre ; libéré par « Bisherige Ansicht », il passe", () => {
    let hoerer = null; const tor = { addEventListener: (a, f, c) => { expect(c).toBe(true); hoerer = f; }, removeEventListener: () => { hoerer = null; } };
    const frei = { current: false }, auf = vi.fn();
    const ab = D.reiterNehmen(tor, frei, auf);
    const ereignis = (treffer) => ({ target: { closest: (s) => (treffer && s === D.REITER ? {} : null) }, preventDefault: vi.fn(), stopPropagation: vi.fn() });
    const anderer = ereignis(false); hoerer(anderer); expect(anderer.stopPropagation).not.toHaveBeenCalled();
    const e = ereignis(true); hoerer(e); expect(e.stopPropagation).toHaveBeenCalled(); expect(auf).toHaveBeenCalledTimes(1);
    frei.current = true; const e2 = ereignis(true); hoerer(e2); expect(e2.stopPropagation).not.toHaveBeenCalled(); expect(auf).toHaveBeenCalledTimes(1);
    ab(); expect(hoerer).toBe(null);
  });
});

// une fausse fenêtre : un historique et des écouteurs
function fenster() {
  const stapel = [{ josanOrt: "/mein_zwilling" }], hoerer = new Set();
  const history = { get state() { return stapel[stapel.length - 1]; }, pushState: (s) => stapel.push(s), back: () => { stapel.pop(); hoerer.forEach((f) => f()); } };
  return { history, stapel, hoerer, addEventListener: (_, f) => hoerer.add(f), removeEventListener: (_, f) => hoerer.delete(f) };
}

describe("cadre au téléphone", () => {
  it("retour : le geste ferme le cadre et laisse l'écran d'en dessous ; le bouton retire son entrée", () => {
    const w = fenster(), zu = vi.fn();
    let v = T.verlaufBinden(zu, w);
    expect(w.stapel).toHaveLength(2);
    w.history.back();
    expect(zu).toHaveBeenCalledTimes(1);
    expect(w.stapel).toHaveLength(1);
    v.loesen();
    v = T.verlaufBinden(zu, w);
    T.verlaufBinden(zu, w).loesen();   // monté deux fois : une seule entrée
    expect(w.stapel).toHaveLength(2);
    v.schliessen();
    expect(zu).toHaveBeenCalledTimes(2);
    expect(w.stapel).toHaveLength(1);
    v.loesen();
    expect(w.hoerer.size).toBe(0);
  });
  it("le cadre chargé plus tard est habillé dès qu'il arrive", () => {
    let el = null, melden = null; const mit = vi.fn(() => () => {});
    class Beobachter { constructor(f) { melden = f; } observe() {} disconnect() { melden = null; } }
    const ab = T.beiRahmen(mit, { querySelector: () => el, body: {} }, Beobachter);
    expect(mit).not.toHaveBeenCalled();
    el = {}; melden(); expect(mit).toHaveBeenCalledWith(el);
    ab();
  });
  it("clavier : le cadre suit la partie visible, pas le zoom à deux doigts", () => {
    const hoerer = {}, stil = new Map(), klassen = new Set();
    const v = { height: 800, offsetTop: 0, scale: 1, addEventListener: (a, f) => { hoerer[a] = f; }, removeEventListener: (a) => { delete hoerer[a]; } };
    const el = { style: { setProperty: (k, x) => stil.set(k, x) }, classList: { toggle: (k, an) => (an ? klassen.add(k) : klassen.delete(k)) } };
    const ab = T.fensterFolgen(el, { visualViewport: v, innerHeight: 800 });
    expect(stil.get("--psf-hoch")).toBe("50rem");
    v.height = 480; hoerer.resize();
    expect(stil.get("--psf-hoch")).toBe("30rem");
    expect(klassen.has("psf-tastatur")).toBe(true);
    v.scale = 2; v.height = 200; hoerer.resize();
    expect(stil.get("--psf-hoch")).toBe("30rem");
    ab();
    expect(Object.keys(hoerer)).toHaveLength(0);
  });
  it("marges sûres sur les quatre côtés, aucune taille en px sauf 1px", () => {
    for (const s of ["top", "right", "bottom", "left"]) expect(T.CSS).toContain(`env(safe-area-inset-${s},0rem)`);
    expect(T.CSS).not.toMatch(/(^|[^0-9.])([2-9]|[1-9][0-9]+)px/);
  });
});
