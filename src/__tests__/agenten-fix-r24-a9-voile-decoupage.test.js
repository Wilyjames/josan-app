// ============================================================
//  04.09.2026 (correcteur R01+R23+R24+instrument, ronde 5) — R24 · A9 :
//  LE ROUGE « le voile #boot0 deborde a 360 px » ETAIT UN DEFAUT
//  D'INSTRUMENT, ET CE BANC LE REPRODUIT DANS LES DEUX SENS.
//
//  LE FAIT MESURE (SCHIRM-COULOIR-A-RONDE5-NAVI.json, sonde
//  a9-r24-boot-voile, 39/41) : deux NON, handy360_light et handy360_dark,
//  du meme motif — « L3 : rien ne deborde de la fenetre (fautifs :
//  [{"classe":"","left":-12,"right":55,"fenetre":360}]) ».
//
//  CE QUE C'EST. L'element sans classe est `#boot0 .b0bar span`, la lueur
//  de la barre de chargement. Son parent `.b0bar` fait 158 px et porte
//  `overflow:hidden` (index.html l.51) ; la lueur fait 42 % de 158 = 66 px
//  et l'animation `b0slide` la promene de translateX(-170%) a
//  translateX(430%) (index.html l.57). A 360 px la barre est centree a
//  gauche = (360-158)/2 = 101 : au premier temps de l'animation la lueur
//  est a 101 - 1,70x66 = -12, bord droit 55 — EXACTEMENT ce que la sonde a
//  lu. A 390 px la meme arithmetique donne +3, et c'est pourquoi le rouge
//  ne tombait qu'a 360 px : la signature d'une geometrie, pas d'un ecran
//  casse.
//
//  POURQUOI C'EST L'INSTRUMENT QUI AVAIT TORT. `getBoundingClientRect`
//  rend la boite THEORIQUE : elle ignore le decoupage d'un ancetre. La
//  lueur est entierement RABOTEE par l'overflow:hidden de `.b0bar` — elle
//  n'est jamais peinte hors de la fenetre, et rien de ce que l'oeil voit
//  ne deborde. La loi L3 se mesure sur ce qui est VU.
//
//  CE QUE CE BANC PROUVE. Il ne lit pas le code : il EXECUTE la mesure
//  reelle de la sonde (`MESURE_VOILE`, importee du fichier de la sonde,
//  evaluee telle quelle) sur un DOM feint dont la geometrie est celle que
//  la sonde a LUE a l'ecran. ① Le voile reel a 360 px ne rend plus aucun
//  fautif. ② Le meme voile a 390 px n'en rendait deja aucun (temoin). ③ Un
//  element REELLEMENT hors fenetre, sans ancetre decoupant, reste un
//  rouge — la reparation n'a pas rendu la loi aveugle. ④ Sur l'ancienne
//  mesure, la cellule 360 rendait bien le fautif du rapport : la cause est
//  nommee, pas supposee.
// ============================================================
import { describe, it, expect } from "vitest";
import { MESURE_VOILE } from "../../scripts/v10/schirm/proben/a9-r24-boot-voile.schirm.mjs";

/** Une boite, comme le navigateur la rend. */
const boite = (left, top, width, height) => ({
  left, top, width, height, right: left + width, bottom: top + height,
});

/**
 * Le voile #boot0 tel que la sonde le lit, a la largeur voulue.
 * La geometrie de la lueur est CALCULEE comme le fait le navigateur :
 * barre de 158 px centree, lueur a 42 %, decalee de `translatePct` du
 * premier temps de `b0slide` (-170 %).
 */
function voileFeint({ fenetre, translatePct = -170, lueurHorsCadre = false }) {
  // Aucun arrondi ici : le navigateur travaille en sous-pixels et n'arrondit
  // qu'a la lecture. C'est ce qui fait -11,81 -> -12 et 54,55 -> 55.
  const barreW = 158, barreLeft = (fenetre - barreW) / 2;
  const lueurW = barreW * 0.42;
  const lueurLeft = barreLeft + (translatePct / 100) * lueurW;

  const noeud = (className, rect, style, extra = {}) => ({
    className, innerText: extra.innerText || "",
    parentElement: null,
    _style: { overflow: "visible", color: "rgb(154,166,181)", backgroundColor: "rgba(0,0,0,0)",
      animationName: "none", animationDuration: "0s", ...style },
    getBoundingClientRect: () => rect,
    ...extra,
  });

  const boot = noeud("", boite(0, 0, fenetre, 800), { backgroundColor: "rgb(12,24,38)" });
  const b0c = noeud("b0c", boite(12, 100, fenetre - 24, 400), {});
  const logo = noeud("b0logo", boite(barreLeft, 120, 158, 92), { backgroundColor: "rgb(255,255,255)" });
  const mark = noeud("b0mark", boite(barreLeft, 230, 158, 44), {});
  const markB = noeud("", boite(barreLeft, 230, 158, 28),
    { color: "rgb(239,230,206)" }, { innerText: "JOSAN" });
  const markI = noeud("", boite(barreLeft, 262, 158, 14),
    { color: "rgb(194,154,75)" }, { innerText: "COCKPIT" });
  // .b0bar DECOUPE (overflow:hidden, index.html l.51)
  const bar = noeud("b0bar", boite(barreLeft, 300, barreW, 3),
    { overflow: "hidden", backgroundColor: "rgba(194,154,75,0.16)" });
  const lueur = noeud("", boite(lueurLeft, 300, lueurW, 3),
    { animationName: "b0slide", animationDuration: "1.25s" });
  const sub = noeud("b0sub", boite(barreLeft, 320, 158, 14),
    { color: "rgb(154,166,181)" }, { innerText: "wird geladen" });
  // Un temoin qui deborde POUR DE VRAI : aucun ancetre ne le decoupe.
  const fuite = lueurHorsCadre
    ? noeud("b0fuite", boite(-40, 360, 60, 20), {}) : null;

  const enfants = [b0c, logo, mark, markB, markI, bar, lueur, sub, ...(fuite ? [fuite] : [])];
  b0c.parentElement = boot;
  for (const n of [logo, mark, bar, sub, ...(fuite ? [fuite] : [])]) n.parentElement = b0c;
  markB.parentElement = mark; markI.parentElement = mark;
  lueur.parentElement = bar;

  const table = {
    ".b0bar span": lueur, ".b0mark b": markB, ".b0mark i": markI, ".b0sub": sub,
  };
  boot.querySelectorAll = (sel) => (sel === "*" ? enfants : []);
  boot.querySelector = (sel) => table[sel] || null;

  const doc = {
    querySelector: (sel) => (sel === "#boot0" ? boot : null),
    scrollingElement: { scrollWidth: fenetre, clientWidth: fenetre },
    documentElement: { scrollWidth: fenetre, clientWidth: fenetre },
  };
  return { doc, fenetre,
    lueurLu: { left: Math.round(lueurLeft), right: Math.round(lueurLeft + lueurW) } };
}

/** Joue la mesure REELLE de la sonde sur le DOM feint. */
function mesurer(voile) {
  const fn = new Function("document", "window", "getComputedStyle",
    `return ${MESURE_VOILE};`);
  return fn(voile.doc, { innerWidth: voile.fenetre },
    (el) => el._style);
}

describe("R24 · A9 — le voile #boot0 et la loi L3 (rien ne deborde de la fenetre)", () => {
  it("la geometrie feinte REPRODUIT au pixel le fautif du rapport : lueur a left=-12, right=55, fenetre 360", () => {
    const v = voileFeint({ fenetre: 360 });
    expect(v.lueurLu).toEqual({ left: -12, right: 55 });
  });

  it("① a 360 px, la lueur rabotee par l'overflow:hidden de .b0bar ne compte plus comme un debordement", () => {
    const m = mesurer(voileFeint({ fenetre: 360 }));
    expect(m.voile).toBe(true);
    expect(m.L3_deborde).toEqual([]);
  });

  it("② a 390 px — la cellule qui etait deja VERTE au rapport — rien ne deborde non plus", () => {
    const m = mesurer(voileFeint({ fenetre: 390 }));
    expect(m.L3_deborde).toEqual([]);
  });

  it("③ un element REELLEMENT hors fenetre, sans ancetre decoupant, reste un rouge", () => {
    const m = mesurer(voileFeint({ fenetre: 360, lueurHorsCadre: true }));
    expect(m.L3_deborde.map((f) => f.classe)).toEqual(["b0fuite"]);
    expect(m.L3_deborde[0].left).toBe(-40);
  });

  it("④ le reste de la mesure est intact : L1, barre animee, aucune cible du pouce, marque lisible", () => {
    const m = mesurer(voileFeint({ fenetre: 360 }));
    expect(m.L1).toBe(true);
    expect(m.barre.animation).toBe("b0slide");
    expect(m.barre.largeur_pct).toBe(42);
    expect(m.cibles_interactives).toBe(0);
    expect(m.marque.texte).toBe("JOSAN");
    expect(m.marque.kontrast).toBeGreaterThanOrEqual(4.5);
    expect(m.sous_marque.kontrast).toBeGreaterThanOrEqual(4.5);
    expect(m.sous_titre.kontrast).toBeGreaterThanOrEqual(4.5);
  });

  it("⑤ le decoupage n'efface pas la trace : un element PARTIELLEMENT rabote qui deborde encore est rendu avec sa boite brute", () => {
    // une barre decoupante qui laisse depasser la lueur hors de la fenetre
    const v = voileFeint({ fenetre: 360 });
    const bar = v.doc.querySelector("#boot0").querySelectorAll("*").find((n) => n.className === "b0bar");
    const lueur = v.doc.querySelector("#boot0").querySelector(".b0bar span");
    bar.getBoundingClientRect = () => boite(300, 300, 400, 3);   // deborde a droite
    lueur.getBoundingClientRect = () => boite(320, 300, 400, 3); // depasse la fenetre
    const m = mesurer(v);
    expect(m.L3_deborde.length).toBe(2);
    const l = m.L3_deborde.find((f) => f.classe === "");
    expect(l.right).toBe(700);
    expect(l.boite_brute).toEqual({ left: 320, right: 720 });
  });
});
