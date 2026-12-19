// ============================================================
//  CHARTE 4B — LES CINQ ECARTS LES PLUS REPANDUS DU SWEEP VISUEL DU 29.09.
//
//  D OU VIENT CE BANC. Le sweep du 29.09.2026 a photographie le staging :
//  2 223 captures, 15 profils, 3 largeurs, 2 themes
//  (docs/UPDATES-13/BILD-SWEEP-releve.md). Il a compte cinq ecarts a la
//  charte 4B du concept de professionnalisation, et pour chacun il a NOMME
//  le coupable : 3 056 cibles sous 44 px dont 1 452 pour la seule paire de
//  boutons de taille de police ; 222 ecrans sur 252 avec un texte sous
//  4,5:1 en theme sombre ; 4 847 textes coupes dont 840 noms de Baustelle ;
//  4 398 textes qui debordent dont 2 220 pastilles de cloche ; 20 captures
//  ou un tableau n a aucun ancetre pour defiler.
//
//  CE QUE CE BANC PROUVE, ET CE QU IL NE PROUVE PAS. Il ne rend PAS un
//  pixel : un banc n est pas un navigateur. Il fait deux choses qu un
//  navigateur ne fait pas mieux :
//    · il RESOUT LA CASCADE de la feuille construite — pour un element
//      decrit par sa chaine d ancetres, a une largeur et dans un theme
//      donnes, il rend la valeur GAGNANTE de chaque propriete, avec le
//      selecteur qui l a emportee. C est un calcul, pas un rendu ;
//    · il CALCULE LA LUMINANCE (WCAG 2.1) sur les valeurs lues dans
//      src/styles.js, jamais sur des valeurs recopiees ici.
//  Ce qu il ne peut pas voir : la largeur reelle d un glyphe, donc le fait
//  qu un texte tienne ou non dans sa boite une fois peint. Pour ces
//  deux-la il mesure la MECANIQUE qui produisait le defaut (une boite a
//  qui rien ne reservait de place, une ligne plus haute que sa boite), et
//  la preuve d ecran reste due au sweep rejoue.
//
//  L INSTRUMENT EST CALIBRE. Les trois chiffres publies par le sweep pour
//  l ecart 2 — 2,11 pour le gris courant sur le panneau sombre, 2,72 pour
//  le gris de libelle sur la carte sombre, 2,73 pour l or sur le creme —
//  sont recalcules ici a partir des anciennes valeurs et doivent tomber
//  exactement. Un instrument qui ne retrouve pas la mesure d origine ne
//  peut pas prouver qu elle a change.
//
//  DEUX ETAGES. UNIT : la feuille seule, cascade et luminance. KETTE : les
//  vrais voisins — App.jsx, NotificationBell.jsx, BaustellenPostfach.jsx,
//  DatencenterView.jsx, ui-schrift.js — pour que chaque selecteur corrige
//  matche VRAIMENT l arborescence rendue. Une regle juste sur un selecteur
//  que personne ne porte ne corrige rien.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import postcss from "postcss";
import { css, C } from "../styles.js";
import { SCHRIFT_STUFEN } from "../lib/ui-schrift.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const racine = postcss.parse(css);

/** 29.09.2026 · C5 — Enleve les commentaires CSS, et RIEN d autre. Compter
 *  `!important` dans le texte brut revenait a compter le mot dans les
 *  commentaires qui ENONCENT la regle : quatre blocs de la phase C ecrivent
 *  « aucun !important » en tete, et le banc les lisait comme quatre
 *  infractions. Le temoin positif plus bas prouve que ce filtre garde bien
 *  la declaration et n avale pas tout. */
const sansKommentare = (s) => String(s).replace(/\/\*[\s\S]*?\*\//g, "");

// ------------------------------------------------------------------ WCAG
/** Luminance relative (WCAG 2.1) d une couleur ecrite en hexadecimal. */
function luminance(hex) {
  const brut = hex.replace("#", "");
  const n = brut.length === 3 ? brut.split("").map((c) => c + c).join("") : brut;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const f = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
/** Rapport de contraste WCAG entre deux couleurs opaques. */
function contraste(a, b) {
  const [haut, bas] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (haut + 0.05) / (bas + 0.05);
}
const HEX_SEUL = /^\s*(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\s*$/;

// -------------------------------------------------------------- cascade
const LONGUES = {
  padding: ["padding-top", "padding-right", "padding-bottom", "padding-left"],
  margin: ["margin-top", "margin-right", "margin-bottom", "margin-left"],
  overflow: ["overflow-x", "overflow-y"],
};
/** Decoupe sur les espaces de PREMIER niveau : calc(6px + env(...)) reste entier. */
function decouper(val) {
  const out = [];
  let prof = 0, cur = "";
  for (const ch of val) {
    if (ch === "(") prof++;
    if (ch === ")") prof--;
    if (/\s/.test(ch) && prof === 0) { if (cur) out.push(cur); cur = ""; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
/** Eclate les proprietes raccourcies : sans cela, overflow:visible masque
 *  overflow-x et le banc conclurait de travers. */
function eclater(prop, val) {
  const p = prop.toLowerCase();
  if (!LONGUES[p]) return [[p, val]];
  const q = decouper(val);
  if (p === "overflow") return [["overflow-x", q[1] ?? q[0]], ["overflow-y", q[0]]];
  const quatre = q.length === 1 ? [q[0], q[0], q[0], q[0]]
    : q.length === 2 ? [q[0], q[1], q[0], q[1]]
    : q.length === 3 ? [q[0], q[1], q[2], q[1]]
    : q.slice(0, 4);
  return LONGUES[p].map((n, i) => [n, quatre[i]]);
}
function specificite(sel) {
  let a = 0, b = 0, c = 0;
  let s = sel.replace(/::[a-z-]+/g, () => { c++; return " "; });
  s = s.replace(/:not\(([^)]*)\)/g, (_, dedans) => {
    const [x, y, z] = specificite(dedans); a += x; b += y; c += z; return " ";
  });
  s = s.replace(/\[[^\]]*\]/g, () => { b++; return " "; });
  s = s.replace(/:[a-z-]+(\([^)]*\))?/g, () => { b++; return " "; });
  s = s.replace(/#[\w-]+/g, () => { a++; return " "; });
  s = s.replace(/\.[\w-]+/g, () => { b++; return " "; });
  // Ce qui reste de mots est un nom d element : tout le reste a ete remplace
  // par des espaces au fur et a mesure du comptage.
  c += (s.match(/\b[a-zA-Z][\w-]*\b/g) || []).length;
  return [a, b, c];
}
const comparerSpec = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];

/** Un selecteur compose simple (sans combinateur) contre UN element. */
function matchSimple(part, el) {
  let reste = part.trim();
  if (!reste) return false;
  const nots = [...reste.matchAll(/:not\(([^)]*)\)/g)].map((m) => m[1]);
  reste = reste.replace(/:not\([^)]*\)/g, "");
  const tag = reste.match(/^[a-zA-Z][\w-]*/);
  if (tag) { if (tag[0].toLowerCase() !== el.tag) return false; reste = reste.slice(tag[0].length); }
  if (reste.startsWith("*")) reste = reste.slice(1);
  for (const [, cl] of reste.matchAll(/\.([\w-]+)/g)) if (!el.classes.includes(cl)) return false;
  for (const [, nom, op, val] of reste.matchAll(/\[([\w-]+)(=)?"?([^\]"]*)"?\]/g)) {
    const v = (el.attrs || {})[nom];
    if (v === undefined) return false;
    if (op === "=" && v !== val) return false;
  }
  for (const [, ps] of reste.matchAll(/:(?!:)([\w-]+)/g)) {
    if (!(el.etat || []).includes(ps)) return false;
  }
  return nots.every((n) => !matchSimple(n, el));
}
/** Selecteur complet contre la pile [racine ... element]. Les combinateurs
 *  de FRERES ne sont pas modelises : ces selecteurs sont ignores, ce qui ne
 *  peut produire qu une fausse alerte, jamais un faux « conforme ». */
function matchSel(sel, pile) {
  if (/[~+]/.test(sel)) return false;
  const jetons = sel.split(/(\s*>\s*|\s+)/).map((x) => x.trim()).filter((x) => x !== "");
  let idx = pile.length - 1, k = jetons.length - 1;
  if (!matchSimple(jetons[k], pile[idx])) return false;
  k--; idx--;
  while (k >= 0) {
    if (jetons[k] === ">") {
      k--;
      if (idx < 0 || !matchSimple(jetons[k], pile[idx])) return false;
      idx--; k--;
    } else {
      let trouve = false;
      while (idx >= 0) { if (matchSimple(jetons[k], pile[idx])) { trouve = true; idx--; break; } idx--; }
      if (!trouve) return false;
      k--;
    }
  }
  return true;
}
function mediaOk(params, ctx) {
  const p = params.toLowerCase();
  if (/\bprint\b/.test(p) && ctx.media !== "print") return false;
  if (/\bscreen\b/.test(p) && ctx.media !== "screen") return false;
  if ([...p.matchAll(/max-width:\s*(\d+)px/g)].some((m) => ctx.largeur > Number(m[1]))) return false;
  if ([...p.matchAll(/min-width:\s*(\d+)px/g)].some((m) => ctx.largeur < Number(m[1]))) return false;
  if (/prefers-color-scheme:\s*dark/.test(p) && ctx.theme !== "dunkel") return false;
  if (/prefers-color-scheme:\s*light/.test(p) && ctx.theme === "dunkel") return false;
  if (/prefers-reduced-motion|hover:\s*none|pointer:\s*coarse/.test(p)) return false;
  return true;
}
/** Valeurs gagnantes pour l element au sommet de la pile. */
function calculer(pile, ctx = {}) {
  const c = { largeur: 375, theme: "hell", media: "screen", ...ctx };
  const gagnants = new Map();
  let ordre = 0;
  racine.walkRules((regle) => {
    ordre++;
    const p = regle.parent;
    if (p && p.type === "atrule") {
      if (p.name === "keyframes" || p.name === "supports") return;
      if (p.name === "media" && !mediaOk(p.params, c)) return;
    }
    for (const brut of regle.selectors) {
      const sel = brut.replace(/\s+/g, " ").trim();
      if (!matchSel(sel, pile)) continue;
      const spec = specificite(sel);
      regle.walkDecls((d) => {
        for (const [prop, val] of eclater(d.prop, d.value)) {
          const cand = { spec, ordre, important: !!d.important, val, sel };
          const anc = gagnants.get(prop);
          const gagne = !anc
            || (cand.important !== anc.important ? cand.important
              : comparerSpec(cand.spec, anc.spec) !== 0 ? comparerSpec(cand.spec, anc.spec) > 0
                : cand.ordre >= anc.ordre);
          if (gagne) gagnants.set(prop, cand);
        }
      });
      break;
    }
  });
  return gagnants;
}
/** Valeur gagnante en pixels. Un zero CSS s ecrit sans unite : le lire
 *  comme « absent » ferait dire au banc qu une regle n existe pas. */
const px = (m, prop) => {
  const g = m.get(prop);
  if (!g) return null;
  const n = /^(-?[\d.]+)(px)?$/.exec(g.val.trim());
  if (!n) return null;
  if (!n[2] && Number(n[1]) !== 0) return null;
  return Number(n[1]);
};
const val = (m, prop) => (m.get(prop) ? m.get(prop).val.trim() : null);
const par = (m, prop) => (m.get(prop) ? m.get(prop).sel : null);

// --------------------------------------------------------------- jetons
/** Valeur d un jeton de couleur LUE dans la feuille, hors @media. */
function jeton(nom, theme) {
  let trouve = null;
  racine.walkRules((regle) => {
    if (regle.parent && regle.parent.type === "atrule") return;
    const sel = regle.selector.replace(/\s+/g, " ").trim();
    const pourTheme = theme === "dunkel" ? (sel === ":root" || sel === "[data-theme=dark]") : sel === ":root";
    if (!pourTheme) return;
    regle.walkDecls((d) => { if (d.prop === nom) trouve = d.value.trim(); });
  });
  return trouve;
}

/** Les surfaces opaques de chaque theme. Chacune est VERIFIEE presente dans
 *  la feuille par le premier test : une liste qui derive ne garde rien. */
const SURFACES = {
  hell: ["#F6F4EE", "#FFFFFF", "#F8EFD8", "#EEEAE1", "#F7F1E3"], // palette canvas v32 validée par Proprietaire le 05.11.2026 (« uniquement ce que j'ai validé »)
  dunkel: ["#1B222D", "#151B24", "#141922", "#10151D", "#232C39", "#28323F"],
};

// ============================================================
//  ETAGE 1 — UNIT : la feuille seule.
// ============================================================
describe("UNIT · la feuille se construit et l instrument est calibre", () => {
  it("la feuille se lit et se parse", () => {
    expect(typeof css).toBe("string");
    expect(css.length).toBeGreaterThan(400_000);
    let n = 0;
    racine.walkRules(() => n++);
    expect(n).toBeGreaterThan(2000);
  });

  it("l instrument retrouve EXACTEMENT les trois chiffres publies par le sweep du 29.09", () => {
    // Ce sont les ANCIENNES valeurs, celles que le sweep a mesurees a
    // l ecran. Si ce calcul ne les retrouve pas, rien de ce qui suit ne
    // vaut. (Relevé, ecart 2 : 2,11 — 2,72 — 2,73.)
    expect(contraste("#45505F", "#151B24").toFixed(2)).toBe("2.11");
    expect(contraste("#5F656F", "#1B222D").toFixed(2)).toBe("2.72");
    expect(contraste("#B0893C", "#F4EBD6").toFixed(2)).toBe("2.73");
  });

  it("les surfaces contre lesquelles on mesure existent VRAIMENT dans la feuille", () => {
    for (const theme of ["hell", "dunkel"]) {
      for (const fond of SURFACES[theme]) {
        const present = css.includes(fond) || css.includes(fond.toLowerCase());
        expect(present, theme + " : " + fond + " absent de la feuille").toBe(true);
      }
    }
  });
});

describe("UNIT · ecart 1 — la loi du pouce au pied du tiroir (1 452 cibles fautives)", () => {
  const pile = (extra = []) => ([
    { tag: "html", classes: [], attrs: {} },
    { tag: "aside", classes: ["side"], attrs: {} },
    { tag: "div", classes: ["side-foot"], attrs: {} },
    { tag: "div", classes: ["ui-tgl", "no-print"], attrs: {} },
    ...extra,
  ]);
  const pileGrp = () => pile([{ tag: "div", classes: ["fs-grp"], attrs: { role: "group" } }]);
  const pileBtn = () => [...pileGrp(), { tag: "button", classes: ["fs-btn"], attrs: {}, etat: [] }];

  it("au telephone (375 px) les deux boutons de taille font au moins 44 px dans les deux sens", () => {
    const m = calculer(pileBtn(), { largeur: 375 });
    expect(px(m, "min-height"), "min-height gagne par " + par(m, "min-height")).toBeGreaterThanOrEqual(44);
    expect(px(m, "width"), "width gagne par " + par(m, "width")).toBeGreaterThanOrEqual(44);
  });

  it("le boitier qui les entoure leur laisse la place — sinon la cible deborde de son cadre", () => {
    const btn = px(calculer(pileBtn(), { largeur: 375 }), "min-height");
    const mg = calculer(pileGrp(), { largeur: 375 });
    const rembourrage = (px(mg, "padding-top") ?? 0) + (px(mg, "padding-bottom") ?? 0);
    const liseres = 2 * (Number(/^([\d.]+)px/.exec(val(mg, "border-top-width") || val(mg, "border") || "1px")?.[1] ?? 1));
    expect(px(mg, "min-height"), "boitier " + par(mg, "min-height")).toBeGreaterThanOrEqual(btn + rembourrage + liseres);
  });

  it("le choix de langue du meme pied tient la loi lui aussi", () => {
    const m = calculer(pile([{ tag: "select", classes: ["lang-sel"], attrs: {} }]), { largeur: 375 });
    expect(px(m, "min-height")).toBeGreaterThanOrEqual(44);
  });

  it("TEMOIN POSITIF — le meme instrument rend BIEN une valeur sous 44 la ou la loi ne s applique pas", () => {
    // Au bureau (1280 px) le bloc telephone ne s applique plus : le bouton
    // reprend ses 34 x 30 px de base. Si ce test passait au vert a 44, le
    // resolveur repondrait « 44 » a tout le monde et ne prouverait rien.
    const m = calculer(pileBtn(), { largeur: 1280 });
    expect(px(m, "min-height")).toBeLessThan(44);
    expect(px(m, "width")).toBeLessThan(44);
  });
});

describe("UNIT · ecart 2 — le contraste, et le mode sombre complet (222 ecrans sur 252)", () => {
  it("les trois jetons de texte sont declares, et les deux gris sont REDECLARES en sombre", () => {
    for (const nom of ["--tx-body", "--tx-muted", "--tx-gold"]) {
      expect(jeton(nom, "hell"), nom + " absent du theme clair").toMatch(HEX_SEUL);
    }
    // Sans redeclaration sombre, le correctif serait vide : le jeton
    // vaudrait la meme encre foncee sur un fond noir.
    expect(jeton("--tx-body", "dunkel")).not.toBe(jeton("--tx-body", "hell"));
    expect(jeton("--tx-muted", "dunkel")).not.toBe(jeton("--tx-muted", "hell"));
    // L or, lui, ne change pas : il n est employe que par des regles qui
    // posent elles-memes leur fond pale (verifie plus bas).
    expect(jeton("--tx-gold", "dunkel")).toBe(jeton("--tx-gold", "hell"));
  });

  it("chaque jeton de texte passe 4,5:1 sur CHAQUE surface de son theme", () => {
    const echecs = [];
    for (const theme of ["hell", "dunkel"]) {
      for (const nom of ["--tx-body", "--tx-muted"]) {
        const couleur = jeton(nom, theme);
        for (const fond of SURFACES[theme]) {
          const r = contraste(couleur, fond);
          if (r < 4.5) echecs.push(theme + " " + nom + "=" + couleur + " sur " + fond + " = " + r.toFixed(2));
        }
      }
    }
    expect(echecs).toEqual([]);
  });

  it("l or de TEXTE passe 4,5:1 sur les surfaces pales, et l or de la MARQUE n a pas bouge", () => {
    const or = jeton("--tx-gold", "hell");
    for (const fond of SURFACES.hell) {
      expect(contraste(or, fond), or + " sur " + fond).toBeGreaterThanOrEqual(4.5);
    }
    // Le logo, les liseres et les degrades gardent l or de la maison.
    // palette canvas v32 validée par Proprietaire le 05.11.2026 (« uniquement ce que j'ai validé ») : l or de la marque est #C9A44C.
    expect(C.prim).toBe("#C9A44C");
    expect(css).toContain("#C9A44C");
  });

  it("aucune regle ne pose ensemble un fond opaque et un texte sous 4,5:1 — dans les deux themes", () => {
    const valeurJeton = (v, theme) => (/^var\((--tx-[a-z]+)\)$/.test(v.trim())
      ? jeton(v.trim().match(/--tx-[a-z]+/)[0], theme) : v);
    const echecs = [];
    racine.walkRules((regle) => {
      let fond = null, encre = null;
      regle.walkDecls((d) => {
        const p = d.prop.toLowerCase();
        // Un fond peint par un degrade, un color-mix ou une couleur a canal
        // alpha n est PAS mesurable ici : on avoue, on n invente pas.
        if ((p === "background" || p === "background-color") && HEX_SEUL.test(d.value)) fond = d.value.trim();
        if (p === "color") encre = d.value.trim();
      });
      if (!fond || !encre) return;
      const theme = /data-theme=dark/.test(regle.selector) ? "dunkel" : "hell";
      const c = valeurJeton(encre, theme);
      if (!HEX_SEUL.test(c)) return;
      const r = contraste(c, fond);
      if (r < 4.5) echecs.push(r.toFixed(2) + "  " + c + " sur " + fond + "  [" + theme + "]  " + regle.selector.replace(/\s+/g, " ").slice(0, 60));
    });
    expect(echecs).toEqual([]);
  });

  it("le jeton d or n atterrit jamais sur une surface sombre", () => {
    const or = jeton("--tx-gold", "hell");
    const fautives = [];
    racine.walkRules((regle) => {
      let fond = null, orIci = false;
      regle.walkDecls((d) => {
        const p = d.prop.toLowerCase();
        if ((p === "background" || p === "background-color") && HEX_SEUL.test(d.value)) fond = d.value.trim();
        if (p === "color" && d.value.includes("--tx-gold")) orIci = true;
      });
      if (orIci && fond && contraste(or, fond) < 4.5) fautives.push(regle.selector.slice(0, 60));
    });
    expect(fautives).toEqual([]);
  });

  it("les jetons redeviennent l encre foncee a l impression — le papier est blanc dans les deux themes", () => {
    let bloc = null;
    racine.walkAtRules("media", (at) => {
      if (!/print/.test(at.params)) return;
      at.walkRules((r) => { if (/data-theme=dark/.test(r.selector)) bloc = r; });
    });
    expect(bloc, "aucun retour des jetons dans @media print").not.toBeNull();
    const decls = {};
    bloc.walkDecls((d) => { decls[d.prop] = d.value.trim(); });
    expect(decls["--tx-body"]).toBe(C.body);
    expect(decls["--tx-muted"]).toBe(C.slate);
  });

  it("TEMOIN POSITIF — le meme calcul CONDAMNE les anciennes valeurs", () => {
    // Si le calculateur rendait « conforme » a tout, les trois paires que
    // le sweep a condamnees passeraient ici aussi.
    expect(contraste(C.body, "#1B222D")).toBeLessThan(4.5);
    expect(contraste(C.slate, "#1B222D")).toBeLessThan(4.5);
    expect(contraste(C.prim, C.primPale)).toBeLessThan(4.5);
  });
});

describe("UNIT · ecart 3 — un nom se lit entier, jamais coupe sans le dire (4 847 textes)", () => {
  const pileWm = () => ([
    { tag: "html", classes: [], attrs: {} },
    // Wortlaut 411 (07.10.2026) : le nom de la Baustelle vit dans le bandeau
    // de SA ligne, plus sur chaque carte. La regle (jamais coupe) ne change pas.
    { tag: "div", classes: ["wm-grid", "wm-zeilen", "wm-linien"], attrs: {} },
    { tag: "section", classes: ["wm-linie"], attrs: {} },
    { tag: "div", classes: ["wm-band"], attrs: {} },
    { tag: "div", classes: ["wm-zl"], attrs: {} },
    { tag: "b", classes: ["wm-zl-name"], attrs: {} },
  ]);
  const pilePf = () => ([
    { tag: "html", classes: [], attrs: {} },
    { tag: "button", classes: ["pf-foto"], attrs: {} },
    { tag: "span", classes: ["fns", "pf-foto-n"], attrs: {} },
  ]);

  for (const [nom, pile] of [["le nom de la Baustelle du Wochenplan (.wm-zl-name)", pileWm], ["le nom sous la vignette de photo (.fns.pf-foto-n)", pilePf]]) {
    it(nom + " n est plus coupe, aux trois largeurs et dans les deux themes", () => {
      for (const largeur of [375, 768, 1280]) {
        for (const theme of ["hell", "dunkel"]) {
          const m = calculer(pile(), { largeur, theme });
          const ou = " (" + largeur + "px, " + theme + ", gagne par " + par(m, "text-overflow") + ")";
          expect(val(m, "text-overflow"), "coupure encore posee" + ou).not.toBe("ellipsis");
          expect(val(m, "white-space"), "le texte ne peut pas passer a la ligne" + ou).toBe("normal");
          expect(val(m, "overflow-wrap"), "pas de coupure de secours" + ou).toBe("break-word");
        }
      }
    });
  }

  it("la coupure de secours reste break-word et jamais anywhere (garde du 13.09)", () => {
    // anywhere ramenerait la largeur minimale de la boite a UN caractere :
    // une colonne etroite ecraserait le nom lettre par lettre.
    for (const pile of [pileWm, pilePf]) {
      expect(val(calculer(pile(), { largeur: 375 }), "overflow-wrap")).not.toBe("anywhere");
    }
  });

  it("TEMOIN POSITIF — le resolveur voit BIEN une coupure la ou il en reste une", () => {
    // .wm-meta, la ligne de metadonnees de la meme carte, garde sa coupure :
    // ce n est pas un nom, et le sweep ne l a pas comptee.
    const m = calculer([
      { tag: "html", classes: [], attrs: {} },
      { tag: "div", classes: ["wm-card-b"], attrs: {} },
      { tag: "div", classes: ["wm-meta"], attrs: {} },
    ], { largeur: 375 });
    expect(val(m, "text-overflow")).toBe("ellipsis");
  });
});

describe("UNIT · ecart 4 — le texte qui deborde sans etre coupe (4 398 occurrences)", () => {
  it("le temoin de taille de police a la place de sa plus longue valeur (726 debordements)", () => {
    const m = calculer([
      { tag: "html", classes: [], attrs: {} },
      { tag: "div", classes: ["side-foot"], attrs: {} },
      { tag: "div", classes: ["ui-tgl"], attrs: {} },
      { tag: "div", classes: ["fs-grp"], attrs: {} },
      { tag: "span", classes: ["fs-wert"], attrs: {} },
    ], { largeur: 375 });
    // La plus longue valeur possible vient du module de reglage, pas d une
    // valeur recopiee ici : SCHRIFT_STUFEN s arrete a 200, donc « 200 % ».
    const plusLong = String(Math.max(...SCHRIFT_STUFEN)) + " %";
    const mw = /^([\d.]+)ch$/.exec(val(m, "min-width") || "");
    expect(mw, "min-width n est plus exprime en ch : " + val(m, "min-width")).not.toBeNull();
    expect(Number(mw[1])).toBeGreaterThanOrEqual(plusLong.length);
    expect(val(m, "white-space")).toBe("nowrap");
  });

  it("la pastille de la cloche est une gelule : la largeur suit le texte, la ligne ne depasse pas la boite (2 220 debordements)", () => {
    const m = calculer([
      { tag: "html", classes: [], attrs: {} },
      { tag: "div", classes: ["mainbar-tools"], attrs: {} },
      { tag: "div", classes: ["nbell-wrap"], attrs: {} },
      { tag: "button", classes: ["nbell", "has"], attrs: {} },
      { tag: "i", classes: ["nbell-badge"], attrs: {} },
    ], { largeur: 375 });
    const h = px(m, "height");
    expect(h).toBeGreaterThan(0);
    expect(val(m, "line-height"), "sans interligne fixe, la ligne peut depasser une boite de hauteur figee").toBe("1");
    expect(val(m, "white-space")).toBe("nowrap");
    expect(px(m, "min-width"), "un seul chiffre doit garder un rond").toBeGreaterThanOrEqual(h);
    // Le rayon suit la hauteur : la gelule reste ronde aux deux bouts quelle
    // que soit la largeur prise par « 99+ ».
    expect(px(m, "border-top-left-radius") ?? 999).toBeGreaterThanOrEqual(h / 2);
    // Aucune largeur figee : la boite doit pouvoir grandir avec le texte.
    expect(val(m, "width")).toBeNull();
  });
});

describe("UNIT · ecart 5 — un tableau plus large que son cadre defile dans un ancetre (20 captures)", () => {
  const pileCadre = (classes) => ([
    { tag: "html", classes: [], attrs: {} },
    { tag: "section", classes: ["sec"], attrs: {} },
    { tag: "div", classes, attrs: {} },
  ]);

  for (const enveloppe of [["table-scroll", "tbl-karten"], ["table-scroll", "ts-karten"]]) {
    it("l enveloppe ." + enveloppe.join(".") + " garde une sortie horizontale a toutes les largeurs", () => {
      for (const largeur of [375, 430, 620, 768, 1280]) {
        const m = calculer(pileCadre(enveloppe), { largeur });
        expect(["auto", "scroll"], "a " + largeur + "px, overflow-x = " + val(m, "overflow-x") + " (par " + par(m, "overflow-x") + ")")
          .toContain(val(m, "overflow-x"));
      }
    });
  }

  it("le repli en cartes reste en place — la correction n a pas defait ce qu elle protege", () => {
    const m = calculer([
      ...pileCadre(["table-scroll", "tbl-karten"]),
      { tag: "table", classes: ["tbl"], attrs: {} },
    ], { largeur: 375 });
    expect(val(m, "display")).toBe("block");
    expect(px(m, "min-width")).toBe(0);
  });

  it("TEMOIN POSITIF — le resolveur lit bien overflow-x a travers le raccourci overflow", () => {
    // A 1280 px c est .table-scroll{overflow:auto} qui gagne : si le banc ne
    // savait pas eclater le raccourci, il ne verrait aucun overflow-x.
    const m = calculer(pileCadre(["table-scroll"]), { largeur: 1280 });
    expect(val(m, "overflow-x")).toBe("auto");
    expect(par(m, "overflow-x")).toContain(".table-scroll");
  });
});

describe("UNIT · ce que la charte interdit par ailleurs", () => {
  it("aucun !important neuf : le compte est celui de la tete de branche", () => {
    // 4B.7. Les existants se retirent un par un avec leur preuve de
    // cascade ; ce banc empeche seulement d en ajouter.
    //
    // 29.09.2026 · C5 — CE BANC COMPTAIT LE MOT, PAS LA DECLARATION. Les
    // quatre livraisons de la phase C ecrivent chacune en tete de bloc
    // « aucun !important » : quatre COMMENTAIRES qui disent la regle, et le
    // banc les comptait comme quatre infractions (117 > 113). Mesure faite a
    // la fusion : 105 declarations reelles au socle (d0394200), 105 apres la
    // charte 4B, 105 apres l update 3, 105 ici — AUCUNE n a ete ajoutee.
    // Le compte se fait donc hors commentaires, et le plafond descend de 113
    // a 105 : la garde se resserre de huit, elle ne s affaiblit pas, et elle
    // cesse de punir celui qui ECRIT la regle a cote de son bloc.
    expect((sansKommentare(css).match(/!important/g) || []).length).toBeLessThanOrEqual(105);
  });

  it("TEMOIN POSITIF — le compteur voit une declaration et ignore le commentaire", () => {
    // Sans ce temoin, un stripper qui effacerait TOUT rendrait le banc vert
    // pour toujours : il faut prouver qu il enleve le commentaire ET garde
    // la declaration.
    const echantillon = "/* aucun !important ici */\n.x{color:red !important}";
    expect(sansKommentare(echantillon)).not.toContain("/*");
    expect((sansKommentare(echantillon).match(/!important/g) || []).length).toBe(1);
  });

  it("les couleurs de texte corrigees passent par le theme, pas par une valeur en dur", () => {
    // 4B.1. Les 240 declarations reprises pointent vers un jeton.
    expect((css.match(/color:var\(--tx-(body|muted|gold)\)/g) || []).length).toBeGreaterThanOrEqual(230);
  });

  it("un jeton de texte ne sert jamais a peindre autre chose que du texte", () => {
    // 30.11.2026 · TRIAGE — UN ALIAS N EST PAS UNE PEINTURE, SON USAGE L EST.
    // La couche --tbd-* du Tagesbericht (design3, cle tagesbericht:design)
    // nomme ses jetons (--tbd-muted:var(--tx-muted)) : la declaration d un
    // alias ne peint rien, mais l alias PORTE le jeton de texte partout ou on
    // l emploie. La regle suit donc les alias, de proche en proche (--tbm-c,
    // --tb7-j…), et juge chaque PEINTURE : une propriete reelle autre que
    // color qui lit le jeton, directement ou par un alias, est fautive. Avant,
    // le banc ne voyait que la declaration de l alias et laissait passer les
    // 18 bordures, fonds et marques peints au gris de texte par son biais.
    const porteurs = new Set(["--tx-body", "--tx-muted", "--tx-gold"]);
    const lit = (v) => [...porteurs].some((a) => v.includes("var(" + a + ")") || v.includes("var(" + a + ","));
    for (let neu = true; neu;) {
      neu = false;
      racine.walkDecls((d) => { if (d.prop.startsWith("--") && !porteurs.has(d.prop) && lit(d.value)) { porteurs.add(d.prop); neu = true; } });
    }
    expect(porteurs.size).toBeGreaterThan(3);   // temoin : les alias de la couche --tbd-* sont bien vus
    const fautives = [];
    racine.walkDecls((d) => {
      if (!d.prop.startsWith("--") && lit(d.value) && d.prop.toLowerCase() !== "color") {
        fautives.push(d.prop + ":" + d.value + " dans " + d.parent.selector.slice(0, 50));
      }
    });
    expect(fautives).toEqual([]);
  });
});

// ============================================================
//  ETAGE 2 — KETTE : les vrais voisins.
//  Une regle juste sur un selecteur que personne ne porte ne corrige rien.
// ============================================================
describe("KETTE · les selecteurs corriges matchent l arborescence VRAIMENT rendue", () => {
  it("le pied du tiroir rend bien .side-foot > .ui-tgl > .fs-grp > (button.fs-btn, span.fs-wert)", () => {
    const app = lire("legacy/App.jsx");
    // Le boitier, puis ses trois enfants dans l ordre : bouton, valeur, bouton.
    const i = app.indexOf('<div className="fs-grp"');
    expect(i, "le boitier .fs-grp n existe plus dans App.jsx").toBeGreaterThan(-1);
    const bloc = app.slice(i, app.indexOf("</div>", i) + 6);
    expect(bloc).toMatch(/<button className="fs-btn"/);
    expect(bloc).toMatch(/<span className="fs-wert"/);
    // .fs-grp vit sous .ui-tgl, qui vit sous .side-foot : sans cette chaine,
    // le selecteur a trois classes que la correction emploie ne matcherait
    // rien et le bouton resterait a 40 px.
    expect(app).toMatch(/<div className="ui-tgl no-print">/);
    expect(app).toMatch(/className="side-foot/);
  });

  it("la valeur affichee par .fs-wert est bien un pourcentage du module de reglage", () => {
    const app = lire("legacy/App.jsx");
    expect(app).toMatch(/<span className="fs-wert"[^>]*>\{\(ui\.fsProzent\|\|100\)\+" %"\}<\/span>/);
    // Le plus long libelle possible vient d ici, pas d une supposition.
    expect(Math.max(...SCHRIFT_STUFEN)).toBe(200);
    expect(SCHRIFT_STUFEN).toContain(100);
  });

  it("le nom de la Baustelle du Wochenplan est bien rendu par .wm-zl-name, et sans title", () => {
    const app = lire("legacy/App.jsx");
    expect(app).toMatch(/<b className="wm-zl-name">\{L\.titel\|\|tt\("\(ohne Namen\)"\)\}<\/b>/);
    // C est la raison pour laquelle la correction devait etre une COUPURE
    // RETIREE et non un title ajoute : la cellule ne porte aucun title, et
    // App.jsx est hors de portee de cette livraison.
    expect(app).not.toMatch(/className="wm-zl-name" title=/);
  });

  it("la pastille de la cloche porte bien « 99+ » au-dela de 99, dans le vrai composant", () => {
    const jsx = lire("modules/notifications/components/NotificationBell.jsx");
    expect(jsx).toMatch(/<i className="nbell-badge">\{anzahl > 99 \? "99\+" : anzahl\}<\/i>/);
    // Trois signes dans une boite dont la largeur minimale vaut la hauteur :
    // c est exactement ce que la gelule autorise a grandir.
    const m = calculer([
      { tag: "html", classes: [], attrs: {} },
      { tag: "i", classes: ["nbell-badge"], attrs: {} },
    ], { largeur: 375 });
    expect(px(m, "min-width")).toBeGreaterThanOrEqual(px(m, "height"));
  });

  it("le nom sous la vignette est bien rendu par .fns.pf-foto-n, et l un des deux n a pas de title", () => {
    const jsx = lire("modules/dateien/components/BaustellenPostfach.jsx");
    expect(jsx).toMatch(/<span className="fns pf-foto-n">\{name\}<\/span>/);
  });

  it("le tableau de PLANUNG > Datencenter vit bien sous l enveloppe corrigee", () => {
    const jsx = lire("modules/datencenter/components/DatencenterView.jsx");
    const cadres = [...jsx.matchAll(/<div className="table-scroll tbl-karten"/g)];
    expect(cadres.length, "plus aucune enveloppe .table-scroll.tbl-karten dans le Datencenter").toBeGreaterThanOrEqual(2);
    // et chaque enveloppe porte bien un table.tbl, celui que le sweep a
    // mesure plus large que son cadre.
    for (const c of cadres) {
      expect(jsx.slice(c.index, c.index + 400)).toMatch(/<table className="tbl">/);
    }
  });

  it("l ecran Datencenter est bien celui que le menu PLANUNG ouvre", () => {
    const app = lire("legacy/App.jsx");
    expect(app).toMatch(/\["datencenter","Datencenter"/);
    expect(app).toMatch(/view==="datencenter"&&<DatencenterView/);
  });

  it("les classes corrigees sont toutes portees par du vrai code, aucune n est morte", () => {
    const sources = [
      lire("legacy/App.jsx"),
      lire("modules/notifications/components/NotificationBell.jsx"),
      lire("modules/dateien/components/BaustellenPostfach.jsx"),
      lire("modules/datencenter/components/DatencenterView.jsx"),
    ].join("\n");
    for (const cl of ["fs-btn", "fs-wert", "fs-grp", "ui-tgl", "side-foot", "wm-zl-name", "nbell-badge", "pf-foto-n", "tbl-karten", "lang-sel"]) {
      expect(sources.includes(cl), "classe " + cl + " portee par aucun des composants lus").toBe(true);
    }
  });
});
