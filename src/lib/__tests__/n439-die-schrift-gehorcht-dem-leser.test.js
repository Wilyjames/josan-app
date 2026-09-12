// ============================================================
//  n°439 — LA TAILLE ET LA POLICE OBÉISSENT À CELUI QUI LIT.
//
//  ORDRE DE WILFRID (12.09.2026) : « on doit pouvoir agrandir et baisser la
//  taille à volonté de la police, et changer également la police d'écriture,
//  à volonté. »
//
//  CE QUI EXISTAIT, ET POURQUOI CE N'ÉTAIT PAS CELA : un seul interrupteur
//  « normal / gross », rendu par `[data-fs=big] .content{zoom:1.15}`. Trois
//  défauts dans une seule règle :
//    ① DEUX conteneurs seulement. La barre latérale, l'en-tête, les fenêtres
//      modales, les toasts et les cloches gardaient leur taille : celui qui a
//      besoin de grandes lettres les obtenait au milieu de l'écran, et nulle
//      part où l'on décide (les menus, les boutons, les alertes) ;
//    ② un seul cran, ni plus petit, ni plus grand que 115 % ;
//    ③ `zoom` n'est pas une taille de police : il grossit les bordures, les
//      images et les espaces, et il décale ce que mesure une sonde d'écran.
//
//  CE QUE CE BANC GARDE : l'échelle `--fs-*` recalculée à la RACINE, donc
//  suivie par tout ce qui écrit `font-size:var(--fs-…)` ; la police par
//  `--jf` ; les deux persistés ; et l'ancien réglage « gross » repris sans
//  rien perdre. Il garde aussi ce qui ne doit PAS bouger : les documents
//  imprimés et les PDF, qui portent leurs tailles en dur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SCHRIFT_STUFEN, SCHRIFT_STANDARD, SCHRIFTEN, schriftVon,
  naechsteStufe, stufeVerschieben, fsVariablen, normUi, schriftAnwenden,
} from "../ui-schrift.js";
import { FS_SKALA, css } from "../../styles.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "..", "..", "legacy", "App.jsx"), "utf8");

/** Une fausse racine : la suite n'a pas de DOM, on rend ce que le vrai
 *  `documentElement.style` offre — `setProperty` et un `dataset`. */
function falscheWurzel() {
  const props = {};
  return { style: { setProperty: (n, v) => { props[n] = v; } }, dataset: {}, props };
}

describe("n°439 — la taille de la police", () => {
  it("① les crans vont du plus petit au très grand, et 100 % en fait partie", () => {
    expect(SCHRIFT_STUFEN[0], "on peut aussi RÉDUIRE").toBeLessThan(100);
    expect(SCHRIFT_STUFEN[SCHRIFT_STUFEN.length - 1], "et beaucoup agrandir").toBeGreaterThanOrEqual(180);
    expect(SCHRIFT_STUFEN).toContain(SCHRIFT_STANDARD);
    expect([...SCHRIFT_STUFEN].sort((a, b) => a - b), "les crans montent").toEqual(SCHRIFT_STUFEN);
    expect(new Set(SCHRIFT_STUFEN).size, "aucun cran en double").toBe(SCHRIFT_STUFEN.length);
  });

  it("② un cran plus haut, un cran plus bas, et rien au-delà des bornes", () => {
    expect(stufeVerschieben(100, 1)).toBeGreaterThan(100);
    expect(stufeVerschieben(100, -1)).toBeLessThan(100);
    const haut = SCHRIFT_STUFEN[SCHRIFT_STUFEN.length - 1];
    const bas = SCHRIFT_STUFEN[0];
    expect(stufeVerschieben(haut, 1), "au sommet, on reste au sommet").toBe(haut);
    expect(stufeVerschieben(bas, -1), "au plancher, on reste au plancher").toBe(bas);
    // Une valeur écrite à la main dans le magasin ne casse rien.
    expect(naechsteStufe(137)).toBe(140);
    expect(naechsteStufe("abc")).toBe(SCHRIFT_STANDARD);
    expect(naechsteStufe(null)).toBe(SCHRIFT_STANDARD);
    expect(naechsteStufe(10_000)).toBe(haut);
  });

  it("③ toute l'échelle suit, en pixels entiers, jamais en dessous du lisible", () => {
    const cent = fsVariablen(100);
    for (const [nom, px] of Object.entries(FS_SKALA)) expect(cent[nom], nom).toBe(`${px}px`);
    const grand = fsVariablen(200);
    for (const nom of Object.keys(FS_SKALA)) {
      expect(parseFloat(grand[nom]), `${nom} grandit`).toBeGreaterThan(parseFloat(cent[nom]));
      expect(grand[nom], "en pixels entiers").toMatch(/^\d+px$/);
    }
    const petit = fsVariablen(SCHRIFT_STUFEN[0]);
    for (const nom of Object.keys(FS_SKALA)) expect(parseFloat(petit[nom]), `${nom} reste lisible`).toBeGreaterThanOrEqual(7);
    // L'échelle garde son ORDRE : les titres restent plus grands que le corps.
    expect(parseFloat(grand["--fs-5xl"])).toBeGreaterThan(parseFloat(grand["--fs-md"]));
  });
});

describe("n°439 — la police d'écriture", () => {
  it("④ plusieurs polices, toutes prises sur la machine (l'app marche hors ligne)", () => {
    expect(SCHRIFTEN.length, "un vrai choix, pas un interrupteur").toBeGreaterThanOrEqual(4);
    for (const s of SCHRIFTEN) {
      expect(s.id && s.label && s.stack, s.id).toBeTruthy();
      expect(s.stack, `${s.id} ne va chercher aucune fonte au dehors`).not.toMatch(/url\(|https?:|@import/);
      expect(s.stack, `${s.id} finit par une famille générique`).toMatch(/(sans-serif|serif|monospace)\s*$/);
    }
    expect(new Set(SCHRIFTEN.map((s) => s.id)).size).toBe(SCHRIFTEN.length);
    expect(schriftVon("erfunden").id, "un id inconnu retombe sur la première").toBe(SCHRIFTEN[0].id);
  });
});

describe("n°439 — ce qui est posé sur le document, et ce qui est gardé", () => {
  it("⑤ la racine reçoit l'échelle ET la police", () => {
    const r = falscheWurzel();
    const rendu = schriftAnwenden(r, { fsProzent: 140, schrift: "serif" });
    expect(rendu.fsProzent).toBe(140);
    expect(r.props["--fs-md"]).toBe(fsVariablen(140)["--fs-md"]);
    expect(r.props["--jf"], "la police choisie").toBe(schriftVon("serif").stack);
    expect(r.dataset.fsProzent).toBe("140");
    expect(r.dataset.schrift).toBe("serif");
    expect(schriftAnwenden(null, {}), "sans racine, rien ne casse").toBeNull();
  });

  it("⑥ l'ancien réglage « gross » est repris, et les défauts tiennent", () => {
    expect(normUi({ fs: "gross" }).fsProzent, "un cran au-dessus, comme avant").toBeGreaterThan(100);
    expect(normUi({}).fsProzent).toBe(SCHRIFT_STANDARD);
    expect(normUi({}).schrift).toBe(SCHRIFTEN[0].id);
    expect(normUi(null).theme).toBe("hell");
    expect(normUi({ theme: "dunkel", lang: "fr" })).toMatchObject({ theme: "dunkel", lang: "fr" });
  });

  it("⑦ l'app pose bien le réglage, et l'écran l'offre dans les deux sens", () => {
    expect(APP, "la racine reçoit le réglage").toContain("schriftAnwenden(r,u)");
    expect(APP, "le magasin est normalisé au chargement").toContain("normUi(await sGet(\"app:ui\",null))");
    expect(APP, "on peut réduire").toContain("stufeVerschieben(ui.fsProzent,-1)");
    expect(APP, "on peut agrandir").toContain("stufeVerschieben(ui.fsProzent,1)");
    expect(APP, "et choisir la police").toContain("setUi({...ui,schrift:e.target.value})");
    // Un bouton qui ne peut plus rien faire le DIT (n°… « un refus exige son motif »).
    expect(APP).toMatch(/disabled=\{\(ui\.fsProzent\|\|100\)<=SCHRIFT_STUFEN\[0\]\}/);
  });

  it("⑧ le vieux zoom est parti : il ne grossissait que le milieu de l'écran", () => {
    expect(css, "plus de zoom sur deux conteneurs").not.toMatch(/\[data-fs=big\][^{]*\{zoom/);
    // …et l'échelle vit toujours à la racine, c'est elle que l'on recalcule.
    expect(css).toMatch(/:root\{[^}]*--fs-md:\d+px/);
  });

  it("⑨ ce qui part chez un client ne bouge pas : les PDF gardent leurs tailles", () => {
    const pdf = readFileSync(join(ICI, "..", "export", "pdf.js"), "utf8");
    expect(pdf, "le moteur PDF n'écoute pas le réglage d'écran").not.toContain("ui-schrift");
    expect(pdf, "il écrit ses tailles lui-même").toMatch(/setFontSize\(\s*\d/);
  });
});
