// ============================================================
//  C2-ROUGES-TETE (I164e, compte 2, 19.12.2026) — assembler une scène Chromium (iife, UN morceau, comme `buendeln` de
//  mod-gemeinsam-1111/_chromium.js) SANS lire la paie (décision C1 08:00Z, voie a). Le greffon `paieBouchon` passe AVANT
//  toute lecture (premier greffon, hook `load`) : un module dont le NOM (relatif au dépôt) répond à PAIE_NAME (règle
//  commune, docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs, importée) ou contient « lohn » (toute casse, comme le
//  pathspec ':!*Lohn*') devient un module vide ; `shimMissingExports` couvre les exports nommés attendus. Son contenu
//  n'est jamais lu. → { skript, bouchons: [chemins remplacés, triés] }. Méthode : besoins/I160e/banc/02, I164d
//  buendelnOhnePaie.js (PAQUETS-CHROMIUM.md, remède 1).
// ============================================================
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { einSkript } from "../mod-gemeinsam-1111/_chromium.js";
import { PAIE_NAME } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";

/** Nom d'un module relatif au dépôt (« / »), sans \0 ni ?query. */
export function modulName(id) {
  let s = String(id || "").replace(/\\/g, "/").replace(/^\0+/, "").replace(/\?.*$/, "").trim();
  const i = s.search(/(^|\/)(src|docs|scripts|node_modules)\//);
  if (i > 0) s = s.slice(s[i] === "/" ? i + 1 : i);
  return s;
}
/** Un nom de paie : PAIE_NAME, ou « lohn » dans le nom de fichier (toute casse). */
export const istPaie = (n) => PAIE_NAME.test(n) || /lohn/i.test(n.split("/").pop() || "") || /(^|\/)lohn\//i.test(n);

// Les noms qu'un module NON paie importe d'un module de paie (lus dans le code de l'IMPORTEUR, jamais dans la paie) :
// `import { a, b as c } from "…/lohnX.js"` → lohnX : {a, b}. Le bouchon les exporte comme valeurs inertes (appelables,
// rendent undefined ; vues comme objet : vides) — un appel au chargement (backendFlag.js → lohnEntscheideQuelle) ne
// plante pas. Un nom non vu est couvert par shimMissingExports (undefined).
const SPEC = /\bimport\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?\{([^}]*)\}\s*from\s*["']([^"']+)["']|\bexport\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g;
const stamm = (spec) => (String(spec).split("/").pop() || "").replace(/\.(m?js|jsx)$/, "");
const INERT = 'const __inert = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : k === "length" ? 0 : k === "then" ? undefined : __inert), apply: () => undefined, construct: () => ({}) });';
export const paieBouchon = (bouchons, namen = new Map()) => ({
  name: "paie-bouchon",
  transform(code, id) {
    const n = modulName(id);
    if (n.startsWith("node_modules/") || istPaie(n)) return null;
    for (const m of code.matchAll(SPEC)) {
      const liste = m[1] ?? m[3]; const spec = m[2] ?? m[4];
      if (!istPaie(`x/${stamm(spec)}.js`) && !/\/lohn\//i.test(spec)) continue;
      const set = namen.get(stamm(spec)) || new Set(); namen.set(stamm(spec), set);
      for (const t of liste.split(",")) { const x = t.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim(); if (/^[A-Za-z_$][\w$]*$/.test(x) && x !== "default") set.add(x); }
    }
    return null;
  },
  load(id) {
    const n = modulName(id);
    if (n.startsWith("node_modules/") || !istPaie(n)) return null;
    bouchons.add(n);
    const exp = [...(namen.get(stamm(n)) || [])].sort().map((x) => `export const ${x} = __inert;`).join("\n");
    return { code: `${INERT}\n${exp}\nexport default __inert;`, moduleType: "js" };
  },
});

export async function buendelnBouchon(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-bouchon-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  const bouchons = new Set(); const namen = new Map();
  try {
    const skript = await einSkript((zusatz) => rolldown({
      input: eingang, shimMissingExports: true, logLevel: "silent",
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [paieBouchon(bouchons, namen), { name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
    }));
    return { skript, bouchons: [...bouchons].sort() };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** La feuille de l'app (`css` de src/styles.js), assemblée AVEC bouchon : styles/refonte/lohn.js n'est jamais lu (sa part
 *  de feuille manque). Pour un banc dont l'aide importe src/styles.js côté node : vi.mock(…styles.js, async () => ({ css: await cssOhnePaie() })). */
export async function cssOhnePaie() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-bouchon-css-"));
  const eingang = path.join(dir, "eingang.js");
  writeFileSync(eingang, `export { css } from "${process.cwd().split("\\").join("/")}/src/styles.js";\n`);
  const bouchons = new Set(); const namen = new Map();
  try {
    const b = await rolldown({ input: eingang, shimMissingExports: true, logLevel: "silent", plugins: [paieBouchon(bouchons, namen)] });
    const code = (await b.generate({ format: "cjs", codeSplitting: false })).output[0].code;
    const module = { exports: {} };
    new Function("module", "exports", "require", code)(module, module.exports, () => { throw new Error("cssOhnePaie : require inattendu"); });
    return String(module.exports.css);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
