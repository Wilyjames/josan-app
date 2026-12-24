// planspiel:bisher_orte_1224 — les endroits de l'ancienne ville s'ouvrent depuis la nouvelle (einstieg/bisher.js). Page : seite/bisherige.js.
// Sans navigateur : un document de poche qui ne connaît que les sélecteurs de bisher.js. Le vrai parcours : scripts/planspiel-direkt-1223/bisherige.mjs.
import { describe, expect, it, vi } from "vitest";
import { ORTE, bisherOeffnen, stelleVon } from "../bisher.js";

let uhr = 0; vi.spyOn(Date, "now").mockImplementation(() => uhr);
const gleich = (ms) => { uhr += ms; return Promise.resolve(); }, an = () => true;
const el = (o) => ({ textContent: "", firstElementChild: null, getClientRects: () => [1], scrollIntoView: vi.fn(), click: vi.fn(), className: "", getAttribute: () => null, dispatchEvent: vi.fn(), ...o });
/** { titel: [...], knoepfe: [...], orte: { g7: el } } ; l'ancienne ville n'existe qu'après le clic sur le bouton. */
function welt({ titel = [], knoepfe = [], orte = {}, knopf = true } = {}) {
  let alt = false; const f = { PL_BEREIT: false, KeyboardEvent: class { constructor(art, o) { Object.assign(this, { type: art }, o); } } };
  const k = el({ click: vi.fn(() => { alt = true; f.PL_BEREIT = true; }) });
  const tor = { querySelector: (s) => (s === ".ps1215" && alt ? el({}) : null),
    querySelectorAll: (s) => (!alt ? [] : s === "button" ? knoepfe : s.startsWith("[data-o=") ? [orte[s.slice(9, -2)]].filter(Boolean) : s.startsWith("[data-geste=") ? [] : titel) };
  f.document = { querySelector: (s) => (s === ".pfh" ? null : s === ".ps1215-tor" ? tor : knopf ? k : null) };
  return { f, k, tor };
}

describe("ouvrir un endroit de l'ancienne ville", () => {
  it("clé éteinte, endroit inconnu ou bouton absent : la nouvelle ville reste, et la page apprend pourquoi", () => {
    const { f, k } = welt(); expect(bisherOeffnen("pilot", f, { an: () => false })).toBe("ziel_ungueltig");
    for (const x of ["gibt_es_nicht", "constructor", "", null]) expect(bisherOeffnen(x, f, { an })).toBe("ziel_ungueltig");
    expect(bisherOeffnen("pilot", welt({ knopf: false }).f, { an })).toBe("ziel_ungueltig"); expect(k.click).not.toHaveBeenCalled();
  });
  it("un titre : l'ancienne ville s'ouvre et l'amène en haut de l'écran", async () => {
    const t = el({ textContent: " Rundgang  der Prüfungen " }), { f, k } = welt({ titel: [t] });
    expect(bisherOeffnen("pruefungen", f, { an, warten: gleich })).toBe(""); expect(await bisherOeffnen.lauf).toBe("");
    expect(k.click).toHaveBeenCalledTimes(1); expect(t.scrollIntoView).toHaveBeenCalled();
  });
  it("un lieu de la carte et un bouton sont touchés, comme par la personne", async () => {
    const g = el({}), q = el({ textContent: "Quartiere" }), { f } = welt({ orte: { g7: g }, knoepfe: [q] });
    bisherOeffnen("kennzahlen", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(g.dispatchEvent.mock.calls[0][0].key).toBe("Enter");
    bisherOeffnen("quartiere", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(q.click).toHaveBeenCalled();
  });
  it("la ville sait entrer elle-même dans un bâtiment : c'est sa porte qui sert", async () => {
    const g = el({}), { f } = welt({ orte: { "org.stimme": g } }); let mal = 0; f.PL_SEITE = { innen: vi.fn(() => ++mal > 2) };   // deux fois « pas encore »
    bisherOeffnen("josan", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(f.PL_SEITE.innen).toHaveBeenLastCalledWith("org.stimme"); expect(mal).toBe(3); expect(g.dispatchEvent).not.toHaveBeenCalled();
  });
  it("dans le bâtiment, le bouton de l'outil est pressé ; sans lui, le bâtiment reste ouvert", async () => {
    const w = el({ textContent: "Und wenn? ausprobieren", click: vi.fn(() => { w.getClientRects = () => []; }) }), { f } = welt({ orte: { "org.sim": el({}) }, knoepfe: [w] }); f.PL_SEITE = { innen: vi.fn(() => true) };
    bisherOeffnen("vergleich", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(w.click).toHaveBeenCalledTimes(1);
    const o = welt({ orte: { "org.sim": el({}) } }).f; o.PL_SEITE = { innen: vi.fn(() => true) }; bisherOeffnen("vergleich", o, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe("");
  });
  it("le lieu se redessine et rend le bouton : il est pressé de nouveau, puis plus jamais ; un bouton qui ne part pas n'enferme personne", async () => {
    let weg = 0; const w = el({ textContent: "Ergebnis und Nutzen ansehen", getClientRects: () => (weg > 0 && weg-- ? [] : w.click.mock.calls.length < 3 ? [1] : []), click: vi.fn(() => { weg = 2; }) }), { f } = welt({ orte: { "org.gedaechtnis": el({}) }, knoepfe: [w] });
    f.PL_SEITE = { innen: vi.fn(() => true) }; bisherOeffnen("ergebnis", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(w.click).toHaveBeenCalledTimes(3);
    const fest = el({ textContent: "Ergebnis und Nutzen ansehen" }), o = welt({ orte: { "org.gedaechtnis": el({}) }, knoepfe: [fest] }).f; o.PL_SEITE = { innen: vi.fn(() => true) }; bisherOeffnen("ergebnis", o, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe("");
  });
  it("la ville se redessine et renvoie à la carte : le bâtiment s'ouvre de nouveau ; un titre poussé plus bas revient en haut", async () => {
    let drin = false, blick = 0; const { f, tor } = welt({ orte: { "org.stimme": el({}) } }), q0 = tor.querySelector; tor.querySelector = (s) => (s === "[data-innen]" ? (++blick === 4 && (drin = false), drin || null) : q0(s));
    f.PL_SEITE = { innen: vi.fn(() => (drin = true)) }; bisherOeffnen("josan", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(f.PL_SEITE.innen).toHaveBeenCalledTimes(2); expect(drin).toBe(true);
    let oben = 900, mal = 0; const t = el({ textContent: "Verdikte dieser Woche", getBoundingClientRect: () => { if (++mal === 5) oben += 5700; return { top: oben }; }, scrollIntoView: vi.fn(() => { oben = 80; }) }), o = welt({ titel: [t] }).f;
    bisherOeffnen("verdikte", o, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(oben).toBe(80); expect(t.scrollIntoView).toHaveBeenCalledTimes(2);
  });
  it("la personne touche l'écran : plus rien ne bouge sans elle", async () => {
    const hoert = {}; let oben = 0; const t = el({ textContent: "Verdikte dieser Woche", getBoundingClientRect: () => ({ top: (oben += 50) }) }), { f } = welt({ titel: [t] }); f.document.addEventListener = (n, h) => { hoert[n] = h; }; f.document.removeEventListener = (n) => { delete hoert[n]; };
    let n = 0; bisherOeffnen("verdikte", f, { an, warten: (ms) => { if (t.scrollIntoView.mock.calls.length === 2 && !n++) hoert.pointerdown(); return gleich(ms); } }); expect(await bisherOeffnen.lauf).toBe(""); expect(t.scrollIntoView).toHaveBeenCalledTimes(2); expect(hoert).toEqual({});
  });
  it("une pièce restée ouverte se ferme d'abord : retour à la carte par son bouton", async () => {
    const orte = {}, g = el({}), z = el({ textContent: "← Zurück", click: vi.fn(() => { orte.g7 = g; z.getClientRects = () => []; }) }), { f } = welt({ orte, knoepfe: [z] });
    bisherOeffnen("kennzahlen", f, { an, warten: gleich }); expect(await bisherOeffnen.lauf).toBe(""); expect(z.click).toHaveBeenCalledTimes(1); expect(g.dispatchEvent).toHaveBeenCalled();
  });
  it("ce qui n'est pas visible n'est pas pris ; chaque endroit de la page est connu ici", () => {
    const { tor, k } = welt({ titel: [el({ textContent: "Pilot der V2", getClientRects: () => [] })] }); k.click();
    expect(stelleVon(ORTE.pilot, tor)).toBe(null); expect(Object.keys(ORTE).sort()).toEqual(["abwaegen", "ergebnis", "josan", "kennzahlen", "liste", "motor", "pilot", "pruefungen", "quartiere", "stadt", "steuerpult", "tausch", "verdikte", "vergleich"]);
  });
});
