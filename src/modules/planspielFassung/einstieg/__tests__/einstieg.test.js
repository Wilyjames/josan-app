// L'entrée du Planspiel dans la navigation et le cadre au téléphone (ligne 25) : clé AUS rien ne change.
import { describe, it, expect, vi, afterEach } from "vitest";

const karte = {};
vi.mock("../../../../lib/schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => karte[k] === "an" }));
const M = await import("../menue.js");
const T = await import("../telefon.js");
const { FASSUNG_DIREKT_SCHALTER: K } = await import("../../host/schalter.js");

afterEach(() => { delete karte[K]; });
const NAV = [["SMART", [["lage", "Lage", "i"]]], ["PLANUNG", [["plan", "Wochenplan", "i"]]]];

describe("entrée dans la navigation", () => {
  it("AUS : le même menu et la même navigation, pour tous", () => {
    const menu = ["lage", "plan"];
    for (const d of ["chefin", "master", "einsatzleiter"]) expect(M.fassungMenue(menu, d)).toBe(menu);
    expect(M.fassungNav(NAV, menu, "i")).toBe(NAV);
  });
  it("AN : chefin et master ont la vue, les autres non", () => {
    karte[K] = "an";
    const menu = ["lage", "plan"];
    for (const d of ["chefin", "master"]) expect(M.fassungMenue(menu, d)).toEqual([...menu, "planspielfassung"]);
    for (const d of ["einsatzleiter", "teamleiter", "lohn", "mitarbeiter", undefined]) expect(M.fassungMenue(menu, d)).toBe(menu);
    const nav = M.fassungNav(NAV, M.fassungMenue(menu, "chefin"), "i");
    expect(nav[0][1].map((x) => x[0])).toEqual(["lage", "planspielfassung"]);
    expect(nav[1]).toBe(NAV[1]);
    expect(NAV[0][1]).toHaveLength(1);
  });
});

// une fausse fenêtre : un historique et des écouteurs
function fenster() {
  const stapel = [{ josanOrt: "/mein_zwilling" }], hoerer = new Set();
  const history = {
    get state() { return stapel[stapel.length - 1]; },
    pushState: (s) => stapel.push(s),
    back: () => { stapel.pop(); hoerer.forEach((f) => f()); },
  };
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
  it("clavier : le cadre suit la partie visible, pas le zoom à deux doigts", () => {
    const h = {}, stil = new Map(), klassen = new Set();
    const v = { height: 800, offsetTop: 0, scale: 1, addEventListener: (a, f) => { h[a] = f; }, removeEventListener: (a) => { delete h[a]; } };
    const el = { style: { setProperty: (k, x) => stil.set(k, x) }, classList: { toggle: (k, an) => (an ? klassen.add(k) : klassen.delete(k)) } };
    const ab = T.fensterFolgen(el, { visualViewport: v, innerHeight: 800 });
    expect(stil.get("--psf-hoch")).toBe("50rem");
    v.height = 480; h.resize();
    expect(stil.get("--psf-hoch")).toBe("30rem");
    expect(klassen.has("psf-tastatur")).toBe(true);
    v.scale = 2; v.height = 200; h.resize();
    expect(stil.get("--psf-hoch")).toBe("30rem");
    ab();
    expect(Object.keys(h)).toHaveLength(0);
  });
  it("marges sûres sur les quatre côtés, aucune taille en px sauf 1px", () => {
    for (const s of ["top", "right", "bottom", "left"]) expect(T.CSS).toContain(`env(safe-area-inset-${s},0rem)`);
    expect(T.CSS).not.toMatch(/(^|[^0-9.])([2-9]|[1-9][0-9]+)px/);
  });
});
