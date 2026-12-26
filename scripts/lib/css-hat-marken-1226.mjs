// ============================================================
//  K7 · 26.12.2026 — les `:has()` accrochés aux grands cadres de la page, écrits avec un attribut (build seulement).
//  Pourquoi : `body:has(.x) .y`, `.content:has(.x)>.y` … dès qu'UN élément entre dans la page, le navigateur refait le style de TOUT ce qui est
//  sous ce cadre. Compté par Chrome sur la Lage (390) : 2 959 éléments pour un seul ajout ; sans ces règles, 57.
//  Ici : `body:has(.maapp)` → `body[data-hat-…]`. L'attribut est posé par src/lib/hatMarken1226.js, avant que l'écran ne se dessine.
//  Même élément, MÊME PRIORITÉ (`:has()` prend celle de son argument : on la complète). La table src/lib/hatMarken1226.gen.js est écrite par
//  scripts/hat-marken-1226.mjs ; une règle qui n'y est pas reste un `:has()` : elle marche, elle est seulement lente.
//  Interrupteur de build VITE_PERF_HAT_MARKEN_1226. Banc : src/__tests__/hat-marken-1226/. Fiche : docs/schalter/perf-hat-marken-1226.md.
// ============================================================
import crypto from "node:crypto";
import { glatt } from "./css-has-eben.mjs";

export const hatMarkenAn = (env = process.env) => env?.VITE_PERF_HAT_MARKEN_1226 === "an";
/** Les cadres : toujours là, et tout l'écran dessous. */
export const RAHMEN = Object.freeze(["html", "body", ".app-bg", ".shell", ".main", ".content", ".maapp", ".macontent"]);
export const ELTERN = Object.freeze([">.pz[data-unten]"]);   // `:has(>.x)` sans rien d'autre : le bloc qui contient .x
const name = (r, arg) => "data-hat-" + crypto.createHash("sha256").update(r + arg).digest("hex").slice(0, 8);
const ENDE = /[\s>+~,"'`]/;
/** Le début du maillon qui finit en i. */
function anfang(s, i) { let t = 0, a = i; for (; a > 0; a--) { const c = s[a - 1]; if (c === ")" || c === "]") t++; else if (c === "(" || c === "[") { if (!t) break; t--; } else if (!t && ENDE.test(c)) break; } return a; }
/** Ce que l'élément porte devant la position i ; `:not(:has(` et `:is(:has(…),:has(` parlent du même élément : on remonte au maillon qui les contient. */
function verbund(s, i) {
  for (let a = anfang(s, i); ; ) {
    const v = s.slice(a, i); if (/[.#[\w]/.test(v.replace(/:[\w-]+(\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))?/g, "")) || /^:(?:root|is\(\.)/.test(v)) return v;
    let k = a, t = 0; if (k > 0 && s[k - 1] === ",") { for (k--; k > 0; k--) { const c = s[k - 1]; if (c === ")" || c === "]") t++; else if (c === "(" || c === "[") { if (!t) break; t--; } } }
    const m = k > 0 && s[k - 1] === "(" ? /:(?:not|is|where)$/.exec(s.slice(0, k - 1)) : null; if (!m) return v;
    i = k - 1 - m[0].length; a = anfang(s, i);
  }
}
/** Les cadres que nomme ce maillon, ou null : dans le doute, la règle reste. */
function rahmenVon(v) {
  if (/^:is\(\.content,\.macontent\)/.test(v)) return [".content", ".macontent"];
  let t = 0, oben = ""; for (const c of v) { if (c === "(" || c === "[") t++; if (!t) oben += c; if (c === ")" || c === "]") t--; }
  const m = /^(html|:root|body)(?![\w-])/.exec(oben); if (m) return [m[1] === ":root" ? "html" : m[1]];
  const k = oben.match(/\.[\w-]+/g) || []; const r = RAHMEN.filter((x) => x[0] === "." && k.includes(x)); return r.length === 1 ? r : null;
}
/** Tous les `:has()` d'un sélecteur (déjà lissé) qui tiennent à un cadre : [{ von, bis, rahmen, arg, name }]. */
export function hatStellen(s) {
  const aus = [];
  for (let i = 0; (i = s.indexOf(":has(", i)) >= 0; i += 5) {
    let t = 1, j = i + 5; for (; j < s.length && t; j++) t += s[j] === "(" ? 1 : s[j] === ")" ? -1 : 0; if (t) break;
    const arg = s.slice(i + 5, j - 1); if (arg.includes(":has(") || arg.includes("\uE000") || arg.includes("${")) continue;
    if (ELTERN.includes(arg)) { aus.push({ von: i, bis: j, rahmen: ["*"], arg, name: name("*", arg) }); continue; }
    const v = verbund(s, i), r = v ? rahmenVon(v) : null; if (r && lesbar(arg)) aus.push({ von: i, bis: j, rahmen: r, arg, name: name("", arg) });
  }
  return aus;
}
/** Seulement ce que le DOM dit lui-même (classe, id, attribut, place) : :focus, :hover, :checked, :placeholder-shown … restent au navigateur. */
export const lesbar = (arg) => (arg.replace(/\[[^\]]*\]/g, "").match(/:[\w-]+/g) || []).every((p) => /^:(?:is|where|not|only-child|first-child|last-child|nth-child|empty)$/.test(p));

let karte = null;
/** La table, telle que l'app la connaît : seules ses lignes sont traduites. */
export const tafelSetzen = (marken) => { karte = marken ? new Set(marken.map((m) => m.name)) : null; };
export const hatMarkenAktiv = () => !!karte;
/** Un prélude de règle → le même, avec les attributs. `gewicht` : celui de css-entfalten.mjs. */
export function hatMarken(kopf, gewicht) {
  if (!karte || !kopf.includes(":has(")) return kopf;
  const g = glatt(kopf), l = hatStellen(g).filter((x) => karte.has(x.name)); let neu = g;
  for (const x of l.reverse()) { const p = teile(x.arg).map((a) => gewicht(a.replace(/^[>+~]/, ""))); if (p.some((y) => !y)) continue;
    const [a, b, c] = p.reduce((m, y) => (y[0] - m[0] || y[1] - m[1] || y[2] - m[2]) > 0 ? y : m);
    const m = b > 0 ? `[${x.name}]` + ":not(.nie)".repeat(b - 1) : `:where([${x.name}])`;
    neu = neu.slice(0, x.von) + m + ":not(#nie)".repeat(a) + ":not(nie)".repeat(c) + neu.slice(x.bis); }
  return neu === g ? kopf : neu.replace(/=(\d[-\w]*)\]/g, '="$1"]');   // `glatt` enlève les guillemets ; un nom qui commence par un chiffre en a besoin
}
function teile(s) { const aus = []; let t = 0, c = ""; for (const x of s) { if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--; if (!t && x === ",") { aus.push(c); c = ""; } else c += x; } aus.push(c); return aus; }

/** index.html : le fond de l'écran de chargement (`:root:has(#boot0)`). L'attribut est écrit d'avance ; l'app l'enlève avec #boot0 (BOOT dans src/lib/hatMarken1226.js). */
export function startBildMarke(html) {
  const n = html.split(":root:has(#boot0)").length - 1, m = /<html(?=[\s>])/.exec(html); if (!n || !m) throw new Error("hat-marken-1226 : `:root:has(#boot0)` ou <html> introuvable dans index.html");
  return html.replace(m[0], "<html data-hat-boot0").replaceAll(":root:has(#boot0)", ":root:where([data-hat-boot0]):not(#nie)");
}
