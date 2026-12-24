// ============================================================
//  LE RESOLVEUR DE CASCADE, HORS LIGNE — outil partage des bancs de design.
//
//  POURQUOI IL EXISTE A PART. Le banc de la charte 4B
//  (charte4b.sweep-29-09.test.js) porte le meme calcul, ecrit dans son
//  propre fichier. C est une GARDE : on ne la touche pas pour lui prendre
//  son moteur, parce qu une garde qu on refactorise est une garde qu on
//  peut affaiblir sans le voir. Le moteur est donc RECRIT ici, pour les
//  bancs neufs, et les deux se calibrent l un comme l autre sur les trois
//  chiffres publies par le sweep du 29.09.
//
//  CE QU IL FAIT. Pour un element decrit par sa chaine d ancetres, a une
//  largeur et dans un theme donnes, il rend la valeur GAGNANTE de chaque
//  propriete CSS et le selecteur qui l a emportee. C est un calcul de
//  specificite et d ordre, pas un rendu : il ne sait pas la largeur d un
//  glyphe, il ne sait pas si un texte tient dans sa boite.
//
//  CE QU IL NE MODELISE PAS, ET POURQUOI CE N EST JAMAIS UN FAUX VERT.
//  Les combinateurs de FRERES (~ et +) sont ignores : une regle ignoree ne
//  peut que RATER une mise en forme, jamais en inventer une. Le banc peut
//  donc crier a tort ; il ne peut pas taire un defaut.
//
//  (Ce fichier n est pas un banc : vitest ne ramasse que *.test.js.)
// ============================================================
import postcss from "postcss";

// ------------------------------------------------------------------ WCAG
/** Luminance relative (WCAG 2.1) d une couleur ecrite en hexadecimal. */
export function luminanz(hex) {
  const brut = String(hex).trim().replace("#", "");
  const n = brut.length === 3 ? brut.split("").map((c) => c + c).join("") : brut;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const f = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
/** Rapport de contraste WCAG entre deux couleurs opaques. */
export function kontrast(a, b) {
  const [haut, bas] = [luminanz(a), luminanz(b)].sort((x, y) => y - x);
  return (haut + 0.05) / (bas + 0.05);
}
/** Une couleur ecrite en hexadecimal, seule, sans fonction ni mot-cle. */
export const HEX_SEUL = /^\s*(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\s*$/;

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
  for (const ch of String(val)) {
    if (ch === "(") prof++;
    if (ch === ")") prof--;
    if (/\s/.test(ch) && prof === 0) { if (cur) out.push(cur); cur = ""; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
/** Eclate les proprietes raccourcies : sans cela overflow:visible masque
 *  overflow-x et le banc conclurait de travers. */
function eclater(prop, val) {
  const p = String(prop).toLowerCase();
  if (!LONGUES[p]) return [[p, val]];
  const q = decouper(val);
  if (p === "overflow") return [["overflow-x", q[1] ?? q[0]], ["overflow-y", q[0]]];
  const quatre = q.length === 1 ? [q[0], q[0], q[0], q[0]]
    : q.length === 2 ? [q[0], q[1], q[0], q[1]]
      : q.length === 3 ? [q[0], q[1], q[2], q[1]]
        : q.slice(0, 4);
  return LONGUES[p].map((n, i) => [n, quatre[i]]);
}
/** Specificite (a,b,c) d un selecteur, au sens de la norme. */
export function spezifitaet(sel) {
  let a = 0, b = 0, c = 0;
  let s = String(sel).replace(/::[a-z-]+/g, () => { c++; return " "; });
  s = s.replace(/:not\(([^)]*)\)/g, (_, dedans) => {
    const [x, y, z] = spezifitaet(dedans); a += x; b += y; c += z; return " ";
  });
  s = s.replace(/\[[^\]]*\]/g, () => { b++; return " "; });
  s = s.replace(/:[a-z-]+(\([^)]*\))?/g, () => { b++; return " "; });
  s = s.replace(/#[\w-]+/g, () => { a++; return " "; });
  s = s.replace(/\.[\w-]+/g, () => { b++; return " "; });
  c += (s.match(/\b[a-zA-Z][\w-]*\b/g) || []).length;
  return [a, b, c];
}
const vergleichen = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];

// 24.12.2026 (Z5) · TEMPO — la feuille porte des dizaines de milliers de selecteurs, et chaque mesure les relisait tous a coups
// d expressions regulieres. Un meme texte de selecteur se decoupe UNE fois ; les conditions sont celles d avant, mot pour mot.
const einmal = (lesen) => { const m = new Map(); return (s) => { let x = m.get(s); if (x === undefined) { x = lesen(s); m.set(s, x); } return x; }; };
/** Ce qu un selecteur compose simple exige (null : vide, il ne touche rien). */
const forderung = einmal((part) => {
  let reste = String(part).trim();
  if (!reste) return null;
  const nots = [...reste.matchAll(/:not\(([^)]*)\)/g)].map((m) => m[1]);
  reste = reste.replace(/:not\([^)]*\)/g, "");
  const tag = reste.match(/^[a-zA-Z][\w-]*/);
  if (tag) reste = reste.slice(tag[0].length);
  if (reste.startsWith("*")) reste = reste.slice(1);
  // 01.10.2026 . LES ATTRIBUTS SORTENT AVANT TOUT LE RESTE, et ce n est pas
  // un rangement : la recherche des CLASSES lisait le point qui vit DANS la
  // valeur d un attribut. Toute ancre de cette maison en porte un, si bien
  // que `[data-anker="akte.audit-zeilen"] td` cherchait une classe nommee
  // « audit-zeilen », ne la trouvait pas, et declarait le selecteur sans
  // effet. Mesure du jour : la regle existait dans la feuille, l ecran la
  // rendait, et le resolveur repondait `null` . aucun banc de cascade ne
  // pouvait donc garder une regle visee par son ancre. `spezifitaet` les
  // retirait deja en premier, pour la meme raison ; seule la comparaison
  // avait ete oubliee.
  const attrs = [...reste.matchAll(/\[([\w-]+)(=)?"?([^\]"]*)"?\]/g)].map((m) => [m[1], m[2], m[3]]);
  reste = reste.replace(/\[[^\]]*\]/g, "");
  return { tag: tag ? tag[0].toLowerCase() : null, attrs, nots,
    klassen: [...reste.matchAll(/\.([\w-]+)/g)].map((m) => m[1]), etats: [...reste.matchAll(/:(?!:)([\w-]+)/g)].map((m) => m[1]) };
});
/** Un selecteur compose simple (sans combinateur) contre UN element. */
function trifftEinfach(part, el) {
  const f = forderung(part);
  if (!f) return false;
  if (f.tag !== null && f.tag !== el.tag) return false;
  for (const cl of f.klassen) if (!el.classes.includes(cl)) return false;
  for (const [nom, op, wert] of f.attrs) {
    const v = (el.attrs || {})[nom];
    if (v === undefined) return false;
    if (op === "=" && v !== wert) return false;
  }
  for (const ps of f.etats) if (!(el.etat || []).includes(ps)) return false;
  return f.nots.every((n) => !trifftEinfach(n, el));
}
const jetonsVon = einmal((sel) => (/[~+]/.test(sel) ? null : String(sel).split(/(\s*>\s*|\s+)/).map((x) => x.trim()).filter((x) => x !== "")));
/** Selecteur complet contre la pile [racine ... element]. */
function trifft(sel, pile) {
  const jetons = jetonsVon(sel);
  if (!jetons) return false;
  let idx = pile.length - 1, k = jetons.length - 1;
  if (!trifftEinfach(jetons[k], pile[idx])) return false;
  k--; idx--;
  while (k >= 0) {
    if (jetons[k] === ">") {
      k--;
      if (idx < 0 || !trifftEinfach(jetons[k], pile[idx])) return false;
      idx--; k--;
    } else {
      let trouve = false;
      while (idx >= 0) { if (trifftEinfach(jetons[k], pile[idx])) { trouve = true; idx--; break; } idx--; }
      if (!trouve) return false;
      k--;
    }
  }
  return true;
}
/** Le contexte d une mesure : largeur, theme, media, et les preferences. */
function medienOk(params, ctx) {
  const p = String(params).toLowerCase();
  if (/\bprint\b/.test(p) && ctx.media !== "print") return false;
  if (/\bscreen\b/.test(p) && ctx.media !== "screen") return false;
  if ([...p.matchAll(/max-width:\s*(\d+)px/g)].some((m) => ctx.breite > Number(m[1]))) return false;
  if ([...p.matchAll(/min-width:\s*(\d+)px/g)].some((m) => ctx.breite < Number(m[1]))) return false;
  if (/prefers-color-scheme:\s*dark/.test(p) && ctx.thema !== "dunkel") return false;
  if (/prefers-color-scheme:\s*light/.test(p) && ctx.thema === "dunkel") return false;
  // Les deux preferences se DEMANDENT, elles ne sont jamais supposees : un
  // banc qui les prend au hasard mesure un autre monde que celui qu il dit.
  if (/prefers-reduced-motion:\s*reduce/.test(p)) return ctx.bewegung === "reduziert";
  if (/prefers-reduced-motion:\s*no-preference/.test(p)) return ctx.bewegung !== "reduziert";
  if (/hover:\s*none|pointer:\s*coarse/.test(p)) return ctx.zeiger === "grob";
  return true;
}

/** Fabrique un resolveur sur une feuille donnee. Le parse coute : on le
 *  fait UNE fois par feuille, et chaque mesure ne reparcourt que l arbre. */
let fertige = [];   // les dernieres grandes feuilles deja lues : un banc demande la meme avant et apres, a chaque largeur
export function resolveur(css) {
  if (typeof css !== "string" || css.length < 100000) return neuerResolveur(css);
  const da = fertige.find((x) => x.css === css); if (da) return da.r;
  const r = neuerResolveur(css); fertige = [{ css, r }, ...fertige].slice(0, 4); return r;
}
function neuerResolveur(css) {
  const wurzel = postcss.parse(css);
  // Les regles dans l ordre de la feuille, une fois, avec leur rang : `ordre` compte TOUTES les regles, comme avant. L arbre ne change
  // plus apres le parse ; `wurzel` reste rendu pour etre LU.
  let liste = null;
  const alleRegeln = () => {
    if (liste) return liste;
    liste = []; let ordre = 0;
    wurzel.walkRules((regle) => {
      ordre++;
      const p = regle.parent;
      if (p && p.type === "atrule" && (p.name === "keyframes" || p.name === "supports")) return;
      const decls = []; regle.walkDecls((d) => { for (const [prop, wert] of eclater(d.prop, d.value)) decls.push({ prop, wert, wichtig: !!d.important }); });
      liste.push({ ordre, media: p && p.type === "atrule" && p.name === "media" ? p.params : null, sels: regle.selectors.map((s) => s.replace(/\s+/g, " ").trim()), decls });
    });
    return liste;
  };

  /** Valeurs gagnantes pour l element au sommet de la pile. */
  function rechnen(pile, ctx = {}) {
    const c = { breite: 375, thema: "hell", media: "screen", bewegung: "normal", zeiger: "fein", ...ctx };
    const gewinner = new Map();
    const passt = einmal((params) => medienOk(params, c));
    for (const { ordre, media, sels, decls } of alleRegeln()) {
      if (media !== null && !passt(media)) continue;
      const sel = sels.find((x) => trifft(x, pile));
      if (sel === undefined) continue;
      const spec = spezifitaet(sel);
      for (const { prop, wert, wichtig } of decls) {
        const kand = { spec, ordre, wichtig, wert, sel };
        const alt = gewinner.get(prop);
        const gewinnt = !alt
          || (kand.wichtig !== alt.wichtig ? kand.wichtig
            : vergleichen(kand.spec, alt.spec) !== 0 ? vergleichen(kand.spec, alt.spec) > 0
              : kand.ordre >= alt.ordre);
        if (gewinnt) gewinner.set(prop, kand);
      }
    }
    return gewinner;
  }

  /** Valeur d un jeton (--x) declare a la racine, hors @media. En sombre,
   *  [data-theme=dark] vient APRES :root et l emporte. */
  function jeton(nom, thema = "hell") {
    let trouve = null;
    wurzel.walkRules((regle) => {
      if (regle.parent && regle.parent.type === "atrule") return;
      const sel = regle.selector.replace(/\s+/g, " ").trim();
      const fuerThema = thema === "dunkel"
        ? (sel === ":root" || sel === "[data-theme=dark]")
        : sel === ":root";
      if (!fuerThema) return;
      regle.walkDecls((d) => { if (d.prop === nom) trouve = d.value.trim(); });
    });
    return trouve;
  }

  /** La valeur gagnante, resolue si c est un var(--x) simple. */
  function wert(m, prop, thema = "hell") {
    const g = m.get(prop);
    if (!g) return null;
    const v = g.wert.trim();
    const ref = /^var\((--[\w-]+)\)$/.exec(v);
    return ref ? jeton(ref[1], thema) : v;
  }

  /** La valeur gagnante en pixels. Un zero CSS s ecrit sans unite : le lire
   *  comme « absent » ferait dire au banc qu une regle n existe pas. */
  function px(m, prop, thema = "hell") {
    const v = wert(m, prop, thema);
    if (v === null) return null;
    const n = /^(-?[\d.]+)(px)?$/.exec(String(v).trim());
    if (!n) return null;
    if (!n[2] && Number(n[1]) !== 0) return null;
    return Number(n[1]);
  }

  /** Le selecteur qui a gagne cette propriete. */
  const durch = (m, prop) => (m.get(prop) ? m.get(prop).sel : null);

  /** Chaque regle de la feuille, selecteur par selecteur, avec son contexte
   *  @media. Sert aux controles qui lisent la feuille ENTIERE. */
  function regeln() {
    const out = [];
    wurzel.walkRules((r) => {
      const p = r.parent;
      const at = p && p.type === "atrule" ? { name: p.name, params: p.params } : null;
      if (at && (at.name === "keyframes" || at.name === "supports")) return;
      out.push({ selektoren: r.selectors, at, decls: r.nodes.filter((n) => n.type === "decl") });
    });
    return out;
  }

  return { wurzel, rechnen, jeton, wert, px, durch, regeln };
}

/** Enleve les commentaires CSS, et RIEN d autre. Compter un mot dans le
 *  texte brut revient a compter les commentaires qui ENONCENT la regle. */
const nackt = (s) => String(s).replace(/\/\*[\s\S]*?\*\//g, "");
let grosse = [];   // les dernieres grandes feuilles nettoyees : la feuille de l app se demande des centaines de fois
export const ohneKommentare = (s) => {
  if (typeof s !== "string" || s.length < 100000) return nackt(s);
  const da = grosse.find((x) => x.s === s); if (da) return da.n;
  const n = nackt(s); grosse = [{ s, n }, ...grosse].slice(0, 3); return n;
};
