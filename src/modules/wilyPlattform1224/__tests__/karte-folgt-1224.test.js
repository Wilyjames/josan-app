// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — BANC DE LA CARTE QUI GRANDIT (karteFolgt.js ; agent ASPECT).
//   ① la mesure : juste ce qu'il faut, jamais vers le haut, jamais plus loin que le bouton pressé ;
//   ② après un clic dans la DERNIÈRE entrée, elle grandit : la page descend, doucement ; mouvement réduit : d'un coup ;
//   ③ rien : sans clic, si elle rétrécit, si sa fin est déjà au-dessus du champ, si l'on clique ailleurs ou au milieu d'une longue réponse ;
//   ④ la main de la personne (molette, doigt, autre clic, touche) arrête tout ; en partant, il ne reste aucun écouteur.
//  Sans navigateur : une fenêtre et un fil de théâtre, en px. Vu dans la vraie app : le banc commun (scripts/planspiel-abnahme-1222/bank.mjs).
// ============================================================
import { describe, it, expect } from "vitest";
import { folgen, karteFolgt, zielVon } from "../karteFolgt.js";

/** Une fenêtre de 900 px, le champ collé à y=760 ; deux entrées ; la dernière va de `kopf` à `kopf + hoch` (document) et porte un bouton à 60 px de sa fin. */
function buehne({ kopf = 300, hoch = 400, oben = 0, ruhig = false, knopfVomEnde = 60 } = {}) {
  const Z = { oben, hoch, ruft: [], hoert: [], klicks: [], ro: null, uhren: new Map(), nr: 0 };
  const hoere = (l) => ({ addEventListener: (n, f) => { l.push([n, f]); }, removeEventListener: (n, f) => { l.splice(l.findIndex((x) => x[0] === n && x[1] === f), 1); } });
  const rect = (von, bis) => ({ top: von - Z.oben, bottom: bis - Z.oben, height: bis - von });
  const karte = { getBoundingClientRect: () => rect(kopf, kopf + Z.hoch), contains: (x) => x === knopf }, alt = { contains: (x) => x === frueher };
  const knopf = { von: kopf + hoch - knopfVomEnde, getBoundingClientRect() { return rect(this.von, this.von + 44); }, closest: () => knopf }, frueher = { getBoundingClientRect: () => rect(40, 84), closest: () => frueher }, text = { closest: () => null };
  const feld = { getBoundingClientRect: () => ({ top: 760 }) };
  const wurzel = { ...hoere(Z.klicks), querySelectorAll: () => [alt, karte], querySelector: () => feld };
  const fenster = {
    ...hoere(Z.hoert), document: { documentElement: {} }, getComputedStyle: () => ({ fontSize: "16px" }), matchMedia: () => ({ matches: ruhig }), get scrollY() { return Z.oben; },
    scrollTo: (x) => { Z.ruft.push(x); Z.oben = x.top; }, setTimeout: (f) => { Z.uhren.set(++Z.nr, f); return Z.nr; }, clearTimeout: (n) => Z.uhren.delete(n),
    ResizeObserver: class { constructor(f) { this.f = f; } observe(x) { this.x = x; Z.ro = this; } disconnect() { if (Z.ro === this) Z.ro = null; } },
  };
  const aus = folgen(wurzel, fenster);
  return {
    Z, aus, frueher, text,
    klick: (ziel = knopf) => Z.klicks.forEach(([, f]) => f({ target: ziel })),
    hand: (n) => { const l = Z.hoert.filter((x) => x[0] === n); l.forEach(([, f]) => f({})); return l.length; },
    waechst: (h) => { Z.hoch = h; if (Z.ro) Z.ro.f(); },
  };
}

describe("① la mesure", () => {
  it("juste ce qu'il faut : le bas de la carte, 28 px d'air, le haut du champ", () => {
    expect(zielVon({ unten: 900, feld: 760, oben: 200, anker: 800 })).toBe(200 + 900 + 28 - 760);
  });
  it("déjà au-dessus du champ : rien, et jamais vers le haut", () => {
    expect(zielVon({ unten: 700, feld: 760, oben: 200, anker: 800 })).toBe(null);
    expect(zielVon({ unten: 732, feld: 760, oben: 200, anker: 800 })).toBe(null);
    expect(zielVon({ unten: 2000, feld: 760, oben: 900, anker: 600 })).toBe(null);
  });
  it("jamais plus loin que ce qu'on vient de toucher : 88 px sous le haut de la fenêtre", () => {
    expect(zielVon({ unten: 3000, feld: 760, oben: 200, anker: 800 })).toBe(800 - 88);
  });
  it("la taille du texte de l'app compte (rem)", () => {
    expect(zielVon({ unten: 900, feld: 760, oben: 0, anker: 800, rem: 20 })).toBe(900 + 35 - 760);
  });
});

describe("② après un clic, la dernière entrée grandit", () => {
  it("la page descend juste assez, doucement ; chaque pas du compte rendu suit", () => {
    const b = buehne(); b.klick(); b.waechst(400);
    expect(b.Z.ruft).toEqual([]);                                  // la première mesure de l'observateur ne bouge rien
    b.waechst(560); expect(b.Z.ruft).toEqual([{ top: 300 + 560 + 28 - 760, behavior: "smooth" }]);
    b.waechst(620); expect(b.Z.ruft.at(-1)).toEqual({ top: 300 + 620 + 28 - 760, behavior: "smooth" });
    expect(300 + b.Z.hoch - b.Z.oben).toBe(760 - 28);              // la fin est au-dessus du champ
  });
  it("les boutons s'effacent d'abord (elle rétrécit), puis le compte rendu arrive", () => {
    const b = buehne(); b.klick(); b.waechst(350); expect(b.Z.ruft).toEqual([]);
    b.waechst(600); expect(b.Z.ruft).toHaveLength(1);
  });
  it("mouvement réduit : au même endroit, d'un coup", () => {
    const b = buehne({ ruhig: true }); b.klick(); b.waechst(560);
    expect(b.Z.ruft).toEqual([{ top: 128, behavior: "instant" }]);
  });
  it("un bouton à moitié sous le champ, à la fin de la carte, compte aussi", () => {
    const b = buehne({ hoch: 480 }); b.klick(); b.waechst(640);    // la fin est à 780, vingt px sous le haut du champ
    expect(b.Z.ruft).toEqual([{ top: 300 + 640 + 28 - 760, behavior: "smooth" }]);
  });
  it("une très longue suite : la place du bouton reste sous l'entête", () => {
    const b = buehne(); b.klick(); b.waechst(3000);
    expect(b.Z.ruft).toEqual([{ top: 300 + 400 - 60 - 88, behavior: "smooth" }]);
  });
});

describe("③ rien ne bouge", () => {
  it("sans clic ; un clic dans une entrée plus ancienne ; un clic à côté d'un bouton", () => {
    for (const ziel of [null, "frueher", "text"]) {
      const b = buehne(); if (ziel) b.klick(b[ziel]);
      expect(b.Z.ro).toBe(null); b.waechst(900); expect(b.Z.ruft).toEqual([]);
    }
  });
  it("sa fin est encore au-dessus du champ", () => {
    const b = buehne({ hoch: 200 }); b.klick(); b.waechst(400); expect(b.Z.ruft).toEqual([]);
  });
  it("au milieu d'une longue réponse, la fin hors de l'écran : la personne lit plus haut", () => {
    const b = buehne({ hoch: 1600, knopfVomEnde: 1300 }); b.klick(); expect(b.Z.ro).toBe(null);
    b.waechst(1900); expect(b.Z.ruft).toEqual([]);
  });
  it("un navigateur sans ResizeObserver, un fil vide", () => {
    const w = { addEventListener: (n, f) => { w.f = f; }, removeEventListener: () => {}, querySelectorAll: () => [], querySelector: () => null };
    const fenster = { addEventListener: () => {}, removeEventListener: () => {}, clearTimeout: () => {} };
    folgen(w, fenster); expect(() => w.f({ target: { closest: () => ({}) } })).not.toThrow();
  });
});

describe("④ la main de la personne d'abord", () => {
  it("molette, doigt, autre appui, touche : la suite n'est plus suivie", () => {
    for (const h of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      const b = buehne(); b.klick(); expect(b.hand(h)).toBe(1); expect([b.Z.ro, b.Z.uhren.size]).toEqual([null, 0]);
      b.waechst(900); expect(b.Z.ruft).toEqual([]);
    }
  });
  it("un appui, puis son clic : l'appui arrête l'ancien, le clic reprend", () => {
    const b = buehne(); b.klick(); b.hand("pointerdown"); b.klick(); b.waechst(560); expect(b.Z.ruft).toHaveLength(1);
  });
  it("après le temps d'un envoi, c'est fini", () => {
    const b = buehne(); b.klick(); [...b.Z.uhren.values()].forEach((f) => f()); b.waechst(900); expect(b.Z.ruft).toEqual([]);
  });
  it("l'onglet quitté : aucun écouteur, aucune minuterie", () => {
    const b = buehne(); b.klick(); b.aus();
    expect([b.Z.hoert, b.Z.klicks, b.Z.uhren.size, b.Z.ro]).toEqual([[], [], 0, null]);
  });
  it("la ref : hors de la plateforme, ou rien : elle se tait", () => {
    expect(karteFolgt(null)).toBe(undefined);
    expect(karteFolgt({ closest: () => null })).toBe(undefined);
  });
});
