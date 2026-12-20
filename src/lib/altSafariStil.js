// ============================================================
//  MOBIL-A (30.11.2026) — LES FEUILLES SUR LES VIEUX iPHONE.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//
//  La faute (diagnostic MOBIL, P1?-a) : le CSS de l'app vit surtout dans des chaînes JS (styles.js, styles/*.js,
//  modules/*Stil.js) posées dans des <style> ; ni Vite ni lightningcss ne les touchent (cssTarget : safari16.4).
//  Sur iOS 15 (iPhone 6s, 7, SE 1 — leur dernier système) :
//   · color-mix() (Safari ≥ 16.2) : 1 910 emplois — la déclaration tombe, le fond devient transparent, la couleur
//     du texte est héritée : du texte blanc sur un fond disparu ;
//   · overflow:clip (≥ 16) : 72 emplois — la déclaration tombe, le contenu déborde, la page défile en travers ;
//   · :has() (≥ 15.4) : 882 emplois — un sélecteur invalide fait tomber TOUTE sa liste ;
//   · @container (≥ 16) : 39 blocs ignorés.
//
//  Le choix (le plus sûr, mesuré) : un repli AU CHARGEMENT, et seulement là où il manque. Si le navigateur sait tout
//  cela (Chromium, Firefox, Safari ≥ 16.2), ce module pose quatre questions à CSS.supports et s'arrête : aucune
//  feuille n'est lue, aucune n'est touchée — le rendu des navigateurs récents est identique par construction.
//  Sinon, chaque feuille (<style> posée par l'app, <link> de la même origine) reçoit une JUMELLE juste après elle,
//  réécrite ; l'originale reste en place, éteinte par media="not all" (rien ne la modifie : appStilEinsetzen compare
//  son texte, React garde son nœud). La jumelle suit l'originale (texte changé → jumelle refaite ; originale retirée →
//  jumelle retirée).
//  Pourquoi pas au build : 709 des color-mix sont dans des .css que lightningcss minifie avec la cible safari16.4 —
//  il y retire les replis qu'il juge inutiles ; les 1 200 autres sont dans des gabarits JS à ${…} qu'aucun outil
//  n'extrait de façon fiable ; et presque tous mélangent des var(--…) qu'aucun outil ne peut calculer au build.
//
//  La réécriture (umbauen) :
//   · color-mix(in …, A p%, B q%) → la couleur calculée (srgb, alpha prémultiplié) quand A et B se lisent ; quand
//     une var(--…) se lit (à la racine, sinon sa valeur claire vue dans les feuilles), le mélange est calculé ; une
//     var dominante qui change selon l'endroit (thème sombre…) reste telle quelle et suit son thème ; illisible, la
//     plus lourde des deux reste — et pour un texte, une icône, un bord, jamais « transparent ». « Une couleur un peu
//     moins fine » ; jamais une déclaration perdue ;
//   · overflow(-x|-y):clip → hidden (le contenu ne déborde plus ; un collant à l'intérieur ne colle plus) ;
//   · une liste de sélecteurs dont un membre porte :has() perd CE membre seulement (le reste de la liste s'applique) ;
//   · @container (max-width:N) → @media (max-width:N) : vrai seulement quand c'est sûr (le conteneur n'est pas plus
//     large que l'écran) ; une requête à min-width est laissée (ignorée, comme aujourd'hui) ;
//   · light-dark(a, b) → a, quand light-dark n'est pas compris ; les blocs @supports gardent leur condition.
//  Bancs : src/__tests__/mobil-a/replis-statique.test.js (la réécriture, sur TOUTES les feuilles de l'app) et
//  src/__tests__/mobil-a/p1-alt-safari-chromium.test.js (Chromium récent : rien ne bouge ; Chromium forcé : lisible).
// ============================================================

/** Ce que le navigateur sait. Sans CSS.supports (Node, jsdom) : null — on ne fait rien. */
export function merkmale(win = typeof window !== "undefined" ? window : null) {
  const css = win && win.CSS;
  if (!css || typeof css.supports !== "function") return null;
  const kann = (...a) => { try { return !!css.supports(...a); } catch { return false; } };
  return {
    colorMix: kann("color", "color-mix(in srgb, red 50%, blue)"),
    clip: kann("overflow-x", "clip"),
    has: kann("selector(:has(a))"),
    container: kann("container-type", "inline-size"),
    lightDark: kann("color", "light-dark(red, blue)"),
  };
}
/** Faut-il réécrire ? (light-dark seul ne suffit pas : 9 emplois, des teintes, pas de contenu perdu.) */
export const brauchtUmbau = (m) => !!m && (!m.colorMix || !m.clip || !m.has || !m.container);

// ---------- petite lecture du CSS ----------
/** Index de la parenthèse fermante qui répond à l'ouvrante en `i` (chaînes sautées), ou -1. */
function schliessend(s, i) {
  let t = 0;
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (c === '"' || c === "'") { const e = s.indexOf(c, k + 1); if (e < 0) return -1; k = e; continue; }
    if (c === "(") t++;
    else if (c === ")") { t--; if (t === 0) return k; }
  }
  return -1;
}
/** Coupe `s` sur `sep` au niveau 0 (hors parenthèses, crochets, chaînes). */
function teilen(s, sep) {
  const out = []; let t = 0, a = 0;
  for (let k = 0; k < s.length; k++) {
    const c = s[k];
    if (c === '"' || c === "'") { const e = s.indexOf(c, k + 1); if (e < 0) break; k = e; continue; }
    if (c === "(" || c === "[") t++;
    else if (c === ")" || c === "]") t--;
    else if (t === 0 && (sep === " " ? /\s/.test(c) : c === sep)) { out.push(s.slice(a, k)); a = k + 1; }
  }
  out.push(s.slice(a));
  return sep === " " ? out.filter((x) => x !== "") : out;
}
/** Les commentaires partent (chaînes respectées). */
function ohneKommentare(s) {
  if (s.indexOf("/*") < 0) return s;
  let out = "", a = 0;
  for (let k = 0; k < s.length; k++) {
    const c = s[k];
    if (c === '"' || c === "'") { const e = s.indexOf(c, k + 1); if (e < 0) break; k = e; continue; }
    if (c === "/" && s[k + 1] === "*") { const e = s.indexOf("*/", k + 2); out += s.slice(a, k); k = e < 0 ? s.length : e + 1; a = k + 1; }
  }
  return out + s.slice(a);
}

// ---------- les couleurs ----------
const NAMEN = { transparent: [0, 0, 0, 0], white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
/** Lecture sans navigateur : #rgb(a), #rrggbb(aa), rgb()/rgba() en nombres, trois noms. */
export function farbeLesen(s) {
  const t = String(s || "").trim().toLowerCase();
  if (NAMEN[t]) return NAMEN[t].slice();
  let m = /^#([0-9a-f]{3,8})$/.exec(t);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  m = /^rgba?\(([^)]*)\)$/.exec(t);
  if (m) {
    const z = m[1].split(/[\s,/]+/).filter(Boolean);
    if (z.length < 3) return null;
    const v = z.slice(0, 3).map((x) => (x.endsWith("%") ? parseFloat(x) * 2.55 : parseFloat(x)));
    const a = z[3] === undefined ? 1 : z[3].endsWith("%") ? parseFloat(z[3]) / 100 : parseFloat(z[3]);
    return v.some((x) => Number.isNaN(x)) || Number.isNaN(a) ? null : [...v, a];
  }
  return null;
}
const rund = (x) => Math.round(x * 1000) / 1000;
const alsText = ([r, g, b, a]) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${rund(Math.max(0, Math.min(1, a)))})`;
/** Mélange srgb à alpha prémultiplié (la règle de color-mix). */
function mischen(c1, w1, c2, w2, faktor) {
  const A = c1[3] * w1 + c2[3] * w2;
  if (A <= 0) return [0, 0, 0, 0];
  const k = (i) => (c1[i] * c1[3] * w1 + c2[i] * c2[3] * w2) / A;
  return [k(0), k(1), k(2), A * faktor];
}

/** « A 30% » → { farbe: "A", anteil: 30 } ; l'ordre des deux est libre ; un anteil var(--…) passe par `varWert`. */
function farbeUndAnteil(teil, varWert) {
  const z = teilen(teil.trim(), " ");
  if (z.length === 1) return { farbe: z[0], anteil: null };
  const istProzent = (x) => /^-?[\d.]+%$/.test(x);
  let pi = z.findIndex(istProzent);
  let anteil = pi >= 0 ? parseFloat(z[pi]) : null;
  if (pi < 0) {
    pi = z.length - 1;
    const v = /^var\(\s*(--[\w-]+)\s*(?:,([^)]*))?\)$/i.exec(z[pi]);
    const w = v ? (varWert(v[1]) || v[2] || "").trim() : "";
    anteil = istProzent(w) ? parseFloat(w) : 50;
  }
  return { farbe: z.filter((_, i) => i !== pi).join(" "), anteil };
}

const istVar = (t) => /^var\(/i.test(String(t).trim());
function mischeEins(innen, hilfe) {
  const teile = teilen(innen, ",");
  if (teile.length < 3) return (teile[1] || "transparent").trim();
  const a = farbeUndAnteil(teile[1], hilfe.varWert), b = farbeUndAnteil(teile[2], hilfe.varWert);
  let p1 = a.anteil, p2 = b.anteil;
  if (p1 === null && p2 === null) { p1 = 50; p2 = 50; } else if (p1 === null) p1 = 100 - p2; else if (p2 === null) p2 = 100 - p1;
  const summe = p1 + p2;
  if (!(summe > 0)) return "transparent";
  const w1 = p1 / summe, w2 = p2 / summe, faktor = Math.min(1, summe / 100);
  const c1 = hilfe.farbe(a.farbe), c2 = hilfe.farbe(b.farbe);
  if (c1 && c2) return alsText(mischen(c1, w1, c2, w2, faktor));
  // une var dominante qui change selon l'endroit (thème sombre, zone de nuit…) reste telle quelle : elle suit son thème
  const dom = w1 >= w2 ? a : b;
  if (istVar(dom.farbe) && hilfe.gestreut(dom.farbe)) return dom.farbe;
  const r1 = c1 || hilfe.aufloesen(a.farbe), r2 = c2 || hilfe.aufloesen(b.farbe);
  if (r1 && r2) return alsText(mischen(r1, w1, r2, w2, faktor));
  if (!r1 && !r2) return dom.farbe;
  const [u, wu, l] = r1 ? [b, w2, r1] : [a, w1, r2];
  if (wu >= 0.5) return u.farbe;
  // l'autre côté est transparent et c'est une couleur de texte, d'icône ou de bord : la var entière (plus marquée,
  // jamais invisible) ; pour un fond, la teinte légère part
  if (l[3] === 0 && hilfe.textig) return u.farbe;
  return alsText([l[0], l[1], l[2], l[3] * faktor]);
}

/** Remplace chaque color-mix(…) (imbriqués compris) dans `s`. */
export function colorMixErsetzen(s, hilfe) {
  const klein = s.toLowerCase();
  if (klein.indexOf("color-mix(") < 0) return s;
  let out = "", i = 0;
  for (;;) {
    const j = klein.indexOf("color-mix(", i);
    if (j < 0) { out += s.slice(i); break; }
    const e = schliessend(s, j + 9);
    if (e < 0) { out += s.slice(i); break; }
    const innen = colorMixErsetzen(s.slice(j + 10, e), hilfe);
    out += s.slice(i, j) + mischeEins(innen, hilfe);
    i = e + 1;
  }
  return out;
}
/** light-dark(a, b) → a. */
function lightDarkErsetzen(s) {
  const klein = s.toLowerCase();
  if (klein.indexOf("light-dark(") < 0) return s;
  let out = "", i = 0;
  for (;;) {
    const j = klein.indexOf("light-dark(", i);
    if (j < 0) { out += s.slice(i); break; }
    const e = schliessend(s, j + 10);
    if (e < 0) { out += s.slice(i); break; }
    out += s.slice(i, j) + lightDarkErsetzen(teilen(s.slice(j + 11, e), ",")[0].trim());
    i = e + 1;
  }
  return out;
}

// ---------- les règles ----------
const HAS = /:has\(/i;
/** La liste de sélecteurs sans ses membres à :has() ; null si rien ne reste (la règle tombe de toute façon). */
export function hasAbtrennen(prelude) {
  if (!HAS.test(prelude)) return prelude;
  const liste = teilen(prelude, ",");
  const bleibt = liste.filter((x) => !HAS.test(x));
  if (bleibt.length === liste.length) return prelude;
  return bleibt.length ? bleibt.map((x) => x.trim()).join(",") : null;
}
/** @container … (max-width:N) → @media (max-width:N) ; sinon null (bloc laissé de côté, comme le fait le navigateur). */
export function containerAlsMedia(prelude) {
  const p = prelude.replace(/^@container\s*/i, "").trim();
  const bed = p.slice(p.indexOf("("));
  if (p.indexOf("(") < 0) return null;
  if (/\bor\b|\bnot\b|min-|>|height|style\(/i.test(bed)) return null;
  const teile = bed.split(/\s+and\s+/i);
  const media = [];
  for (const t of teile) {
    let m = /^\(\s*max-width\s*:\s*([\d.]+)px\s*\)$/i.exec(t.trim());
    if (m) { media.push(`(max-width:${m[1]}px)`); continue; }
    m = /^\(\s*width\s*(<=?)\s*([\d.]+)px\s*\)$/i.exec(t.trim());
    if (m) { media.push(`(max-width:${m[1] === "<" ? rund(parseFloat(m[2]) - 0.02) : m[2]}px)`); continue; }
    return null;
  }
  return media.length ? "@media " + media.join(" and ") : null;
}

const CLIP = /(?:^|[^-\w])overflow(?:-[xy])?\s*:[^;}]*\bclip\b/i;
const WURZEL_SEL = /(^|[\s>+~])(html|body)(\[[^\]]*\]|:[\w-]+)*\s*$/i;
/** Les sélecteurs qui visent html ou body, et les autres : [wurzel, rest] ; null s'il n'y en a aucun. */
function wurzelTeilen(sel) {
  const liste = teilen(sel, ",").map((x) => x.trim());
  const w = liste.filter((x) => WURZEL_SEL.test(x));
  if (!w.length) return null;
  return [w.join(","), liste.filter((x) => !WURZEL_SEL.test(x)).join(",")];
}
const GRUPPEN = /^@(media|supports|layer|document|-moz-document|scope|starting-style)\b/i;
const WERTBLOECKE = /^@(-webkit-|-moz-)?(keyframes|font-face|page|property|counter-style|font-feature-values|viewport)\b/i;

/**
 * Réécrit une feuille pour un navigateur qui ne sait pas tout (`m` : merkmale()).
 * `hilfe` : { farbe(text) → [r,g,b,a]|null (couleur écrite), varWert(--nom) → texte|null (valeur à la racine),
 *   register : Map des variables déjà vues (partagé d'une feuille à l'autre) }.
 */
export function umbauen(css, m, hilfe = {}) {
  if (!m || !css) return css;
  // les variables vues dans les feuilles déjà lues : { licht : première valeur hors thème sombre, alle : les valeurs }
  const register = hilfe.register || new Map();
  const farbe = hilfe.farbe || farbeLesen;
  const varWert = hilfe.varWert || (() => null);
  const VAR = /^var\(\s*(--[\w-]+)\s*(?:,(.*))?\)$/i;
  const aufloesen = (text, tiefe = 0) => {
    const t = String(text).trim();
    const f = farbe(t);
    if (f || tiefe > 5) return f;
    const v = VAR.exec(t);
    if (!v) return null;
    const e = register.get(v[1]);
    const w = varWert(v[1]) || (e && e.licht) || (v[2] || "").trim();
    return w ? aufloesen(w, tiefe + 1) : null;
  };
  const gestreut = (text) => { const v = VAR.exec(String(text).trim()); const e = v && register.get(v[1]); return !!e && e.alle.size > 1; };
  const h = { farbe, varWert, aufloesen: hilfe.aufloesen || aufloesen, gestreut, textig: false };
  const merken = (sel, innen) => {
    if (innen.indexOf("--") < 0) return;
    const dunkel = /dark|dunkel|\bnacht\b/i.test(sel);
    for (const d of teilen(innen, ";")) {
      const k = d.indexOf(":"); if (k < 0) continue;
      const n = d.slice(0, k).trim(); if (!/^--[\w-]+$/.test(n)) continue;
      const w = d.slice(k + 1).trim(); let e = register.get(n);
      if (!e) { e = { licht: undefined, alle: new Set() }; register.set(n, e); }
      e.alle.add(w); if (!dunkel && e.licht === undefined) e.licht = w;
    }
  };
  const TEXTIG = /^(color|fill|stroke|caret-color|-webkit-text-fill-color|-webkit-text-stroke-color|text-decoration-color|column-rule-color|outline(-color)?|border(-[a-z-]+)?)$/;
  const werte = (s, clipLassen = false) => {
    let t = s;
    if (!m.colorMix && /color-mix\(/i.test(t)) {
      t = teilen(t, ";").map((d) => {
        if (!/color-mix\(/i.test(d)) return d;
        const k = d.indexOf(":");
        return colorMixErsetzen(d, { ...h, textig: k > 0 && TEXTIG.test(d.slice(0, k).trim().toLowerCase()) });
      }).join(";");
    }
    if (!m.clip && !clipLassen) t = t.replace(/(^|[^-\w])(overflow(?:-[xy])?\s*:\s*)clip\b/gi, "$1$2hidden").replace(/(^|[^-\w])(overflow\s*:\s*\w+\s+)clip\b/gi, "$1$2hidden");
    if (m.lightDark === false && !m.colorMix) t = lightDarkErsetzen(t);
    return t;
  };
  const block = (s) => {
    let out = "", i = 0, a = 0, t = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '"' || c === "'") { const e = s.indexOf(c, i + 1); i = e < 0 ? s.length : e + 1; continue; }
      if (c === "(" || c === "[") { t++; i++; continue; }
      if (c === ")" || c === "]") { t--; i++; continue; }
      if (t > 0) { i++; continue; }
      if (c === ";") { const st = s.slice(a, i + 1); out += /^\s*@/.test(st) ? st : werte(st); i++; a = i; continue; }
      if (c === "}") { out += werte(s.slice(a, i + 1)); i++; a = i; continue; }   // accolade orpheline : rendue telle quelle
      if (c === "{") {
        // la fin du bloc
        let tiefe = 1, k = i + 1;
        while (k < s.length && tiefe > 0) {
          const d = s[k];
          if (d === '"' || d === "'") { const e = s.indexOf(d, k + 1); k = e < 0 ? s.length : e + 1; continue; }
          if (d === "{") tiefe++; else if (d === "}") tiefe--;
          k++;
        }
        const vorne = s.slice(a, i), innen = s.slice(i + 1, tiefe === 0 ? k - 1 : k);
        const p = vorne.trim();
        if (/^@container\b/i.test(p)) {
          if (m.container) out += vorne + "{" + block(innen) + "}";
          else { const q = containerAlsMedia(p); if (q) out += q + "{" + block(innen) + "}"; }
        } else if (GRUPPEN.test(p)) out += vorne + "{" + block(innen) + "}";
        else if (WERTBLOECKE.test(p) || p.startsWith("@")) out += vorne + "{" + werte(innen) + "}";
        else {
          const sel = m.has ? vorne : hasAbtrennen(vorne);
          if (sel !== null) {
            const wurzel = !m.clip && CLIP.test(innen) ? wurzelTeilen(sel) : null;
            if (wurzel) {
              // html / body : leur clip reste (ignoré). html porte déjà overflow-x:hidden (le viewport ne défile pas en
              // travers) ; un hidden sur body en ferait un conteneur de défilement et décollerait la barre latérale
              // (styles.js, note au-dessus de body{overflow-x:clip}).
              out += wurzel[0] + "{" + werte(innen, true) + "}";
              if (wurzel[1]) out += wurzel[1] + "{" + werte(innen) + "}";
            } else {
              const neu = innen.indexOf("{") >= 0 ? block(innen) : werte(innen);
              merken(sel, neu);
              out += sel + "{" + neu + "}";
            }
          }
        }
        i = k; a = k; continue;
      }
      i++;
    }
    return out + werte(s.slice(a));
  };
  return block(ohneKommentare(css));
}

/** Ce que la réécriture cherche : une feuille sans rien de cela n'a pas de jumelle. */
export function pruefMuster(m) {
  const t = [];
  if (!m.colorMix) t.push("color-mix\\(");
  if (!m.clip) t.push("(?:^|[^-\\w])overflow(?:-[xy])?\\s*:[^;}]*\\bclip\\b");
  if (!m.has) t.push(":has\\(");
  if (!m.container) t.push("@container");
  if (m.lightDark === false && !m.colorMix) t.push("light-dark\\(");
  return t.length ? new RegExp(t.join("|"), "i") : null;
}

/** Les url(…) relatives d'une feuille chargée par <link> restent juste une fois posées dans une <style>. */
export function urlsAbsolut(css, basis) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (g, q, u) => {
    if (/^(data:|blob:|[a-z]+:\/\/|\/|#)/i.test(u.trim())) return g;
    try { return `url(${q}${new URL(u.trim(), basis).href}${q})`; } catch { return g; }
  });
}

// ---------- la pose dans la page ----------
const MARKE = "data-alt-safari";
let STAND = null;

/** Pose le repli dans `doc` si le navigateur en a besoin. Rend true s'il est posé. */
export function installieren(win = typeof window !== "undefined" ? window : null) {
  const m = merkmale(win);
  if (!brauchtUmbau(m) || STAND) return false;
  const doc = win.document;
  const muster = pruefMuster(m);
  const zwilling = new WeakMap(), ursprung = new WeakMap(), merk = new Map();
  let probe = null;
  const farbe = (text) => {
    const direkt = farbeLesen(text);
    if (direkt) return direkt;
    if (/var\(|currentcolor|inherit|initial|unset/i.test(text)) return null;
    try {
      if (!probe) { probe = doc.createElement("i"); probe.setAttribute(MARKE, ""); probe.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden"; }
      if (!probe.isConnected && doc.documentElement) doc.documentElement.appendChild(probe);
      probe.style.color = "";
      probe.style.color = text;
      if (!probe.style.color) return null;
      return farbeLesen(win.getComputedStyle(probe).color);
    } catch { return null; }
  };
  const varWert = (name) => { try { return win.getComputedStyle(doc.documentElement).getPropertyValue(name).trim() || null; } catch { return null; } };
  // un seul registre des variables pour toutes les feuilles, dans leur ordre de pose
  const hilfe = { farbe, varWert, register: new Map() };
  const umbau = (text) => { let r = merk.get(text); if (r === undefined) { r = umbauen(text, m, hilfe); merk.set(text, r); } return r; };

  const anhaengen = (el, text) => {
    let zw = zwilling.get(el);
    if (!zw) { zw = doc.createElement("style"); zw.setAttribute(MARKE, ""); zwilling.set(el, zw); }
    if (zw.textContent !== text) zw.textContent = text;
    if (!ursprung.has(el)) ursprung.set(el, el.getAttribute("media"));
    const media = ursprung.get(el);
    if (media) zw.setAttribute("media", media); else zw.removeAttribute("media");
    if (el.parentNode && el.nextSibling !== zw) el.parentNode.insertBefore(zw, el.nextSibling);
    if (el.getAttribute("media") !== "not all") el.setAttribute("media", "not all");
  };
  const loesen = (el) => {
    const zw = zwilling.get(el);
    if (zw) zw.remove();
    zwilling.delete(el);
    if (ursprung.has(el)) { const md = ursprung.get(el); if (md) el.setAttribute("media", md); else el.removeAttribute("media"); ursprung.delete(el); }
  };
  const stil = (el) => {
    if (!el.isConnected || el.hasAttribute(MARKE)) return;
    const text = el.textContent || "";
    if (!muster.test(text)) { if (zwilling.has(el)) loesen(el); return; }
    anhaengen(el, umbau(text));
  };
  const link = (el) => {
    if (!el.isConnected || el.hasAttribute(MARKE) || zwilling.has(el) || !/\bstylesheet\b/i.test(el.rel || "") || !el.href) return;
    let u; try { u = new URL(el.href, win.location.href); } catch { return; }
    if (u.origin !== win.location.origin || typeof win.fetch !== "function") return;
    zwilling.set(el, null);
    win.fetch(u.href, { credentials: "same-origin" }).then((r) => (r.ok ? r.text() : "")).catch(() => "").then((text) => {
      if (!text || !el.isConnected || !muster.test(text)) { zwilling.delete(el); return; }
      zwilling.delete(el);
      try { anhaengen(el, urlsAbsolut(umbau(text), u.href)); } catch { /* l'originale reste allumée */ }
    });
  };
  const sehen = (n) => {
    if (!n || n.nodeType !== 1) return;
    if (n.tagName === "STYLE") stil(n);
    else if (n.tagName === "LINK") link(n);
    else if (n.getElementsByTagName) { for (const e of [...n.getElementsByTagName("style")]) stil(e); for (const e of [...n.getElementsByTagName("link")]) link(e); }
  };
  const weg = (n) => {
    if (!n || n.nodeType !== 1 || n.hasAttribute(MARKE)) return;
    const liste = n.tagName === "STYLE" || n.tagName === "LINK" ? [n] : n.getElementsByTagName ? [...n.getElementsByTagName("style"), ...n.getElementsByTagName("link")] : [];
    for (const e of liste) if (!e.isConnected && zwilling.get(e)) { zwilling.get(e).remove(); zwilling.delete(e); }
  };
  const beob = new win.MutationObserver((liste) => {
    for (const r of liste) {
      try {   // une feuille illisible ne coûte que sa jumelle : l'originale reste allumée, les suivantes sont traitées
        if (r.type === "characterData") { const p = r.target.parentNode; if (p && p.tagName === "STYLE") stil(p); continue; }
        if (r.target && r.target.tagName === "STYLE") { stil(r.target); continue; }
        for (const n of r.addedNodes) sehen(n);
        for (const n of r.removedNodes) weg(n);
      } catch { /* rien : la feuille d'origine reste telle quelle */ }
    }
  });
  beob.observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
  try { sehen(doc.documentElement); } catch { /* idem : les feuilles déjà posées gardent leur rendu */ }
  STAND = { m, beob };
  return true;
}

/** Pour les bancs : l'état posé (null sur un navigateur récent). */
export const altSafariStand = () => STAND;

// Jamais d'exception au démarrage : ce module est importé en tête de main.jsx (juste après kompat.js) ; une erreur ici
// empêcherait l'app de démarrer. Sans repli, le navigateur garde ses feuilles telles quelles (l'état d'avant MOBIL-A).
try { installieren(); } catch { /* repli absent : l'app démarre quand même */ }
