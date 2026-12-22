// ============================================================
//  C2-VITESSE P4 (22.12.2026) — perf:css_kritisch_1221 : LA FEUILLE DE L'APP EN DEUX TEMPS.
//  Interrupteur de BUILD `VITE_PERF_CSS_KRITISCH_1221` (« an » seul ; build-schalter.json ou l'environnement).
//  AUS (défaut) : ce module ne rend AUCUN plugin — le build d'hier, octet pour octet.
//
//  Mesuré (banc scripts/c2-vitesse/app.mjs, Chromium) : la feuille de l'app (styles.js → <style id="josan-app-stil">)
//  fait 2,44 Mo, 21 700 règles ; le premier écran d'un compte Büro en emploie ≈ 1 100. Au téléphone (CPU ×4), l'analyse
//  de la feuille et les recalculs de style sur 21 700 règles pèsent avant la Lage ; à froid, ses 353 Ko gz aussi.
//
//  AN : `src/styles.js`, pour tout importeur, devient un module virtuel : les MÊMES jetons (ré-exportés de
//  styles/tokens.js : mêmes objets) et `css` = la FEUILLE CRITIQUE, texte GÉNÉRÉ dans css-kritisch-1221.gen.json par
//  scripts/c2-vitesse/css-kritisch.mjs (règles des premiers écrans, dans l'ordre de la feuille, avec leurs @media).
//  `src/hooks/useAppStil.js` devient `src/hooks/useAppStilKritisch1221.js`, qui pose la feuille critique puis la
//  feuille ENTIÈRE (le vrai styles.js, morceau à part, import()) dans le MÊME <style>, après le premier écran.
//  Garde de fraîcheur : la liste porte l'empreinte des sources de la feuille (styles.js et ses imports statiques) ;
//  si elles ont changé depuis la génération, le plugin ne fait RIEN (build d'aujourd'hui) et le dit.
//  Fermeture de vite.config.js (garde K-GARDES-T6 R9) : aucun import calculé ici, process.env lu clé par clé.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const CSS_KRITISCH_SCHALTER = "VITE_PERF_CSS_KRITISCH_1221";
export const VIRTUELL = "\0josan-css-kritisch-1221";
/** Le suffixe par lequel la variante demande la feuille entière (le seul chemin qui mène encore au vrai styles.js). */
export const VOLL_SUFFIX = "?voll1221";

const RACINE = fileURLToPath(new URL("../../", import.meta.url)).split("\\").join("/").replace(/\/$/, "");
export const PFADE = Object.freeze({
  racine: RACINE,
  styles: RACINE + "/src/styles.js",
  tokens: RACINE + "/src/styles/tokens.js",
  hook: RACINE + "/src/hooks/useAppStil.js",
  hookKritisch: RACINE + "/src/hooks/useAppStilKritisch1221.js",
  gen: RACINE + "/scripts/lib/css-kritisch-1221.gen.json",
});

const norm = (id) => String(id).split("?")[0].split("\\").join("/");

/** `env` : un objet { VITE_PERF_CSS_KRITISCH_1221 } (bancs) ; absent : l'environnement du build. Seul « an » allume. */
export function cssKritischAn(env) {
  const v = env === undefined ? (typeof process !== "undefined" ? process.env.VITE_PERF_CSS_KRITISCH_1221 : undefined) : (env ? env.VITE_PERF_CSS_KRITISCH_1221 : undefined);
  return v === "an";
}

// ---- l'empreinte des sources de la feuille : styles.js et la fermeture de ses imports relatifs (lecture du disque) ----
const IMPORT = /(?:^|[\s;])(?:import|export)\s[^;]*?\sfrom\s*["']([^"']+)["']|(?:^|[\s;])import\s*["']([^"']+)["']/g;
function aufloesen(von, spec) {
  if (!spec.startsWith("./") && !spec.startsWith("../")) return null;
  const basis = von.slice(0, von.lastIndexOf("/") + 1);
  const teile = []; for (const t of (basis + spec).split("/")) { if (t === "..") teile.pop(); else if (t !== ".") teile.push(t); }
  const p = teile.join("/");
  for (const k of [p, p + ".js", p + ".jsx", p + ".mjs", p + "/index.js"]) { try { if (fs.statSync(k).isFile()) return k; } catch { /* suivant */ } }
  return null;
}
/** Les fichiers de la fermeture statique de styles.js (chemins relatifs à la racine, triés). */
export function quellenDateien(start = PFADE.styles) {
  const da = new Set(); const offen = [start];
  while (offen.length) {
    const f = offen.pop(); if (da.has(f)) continue; da.add(f);
    let text = ""; try { text = fs.readFileSync(f, "utf8"); } catch { continue; }
    for (const m of text.matchAll(IMPORT)) { const z = aufloesen(f, m[1] || m[2]); if (z && /\.(m?jsx?)$/.test(z) && !da.has(z)) offen.push(z); }
  }
  return [...da].map((f) => f.slice(RACINE.length + 1)).sort();
}
export function quellenHash(dateien = quellenDateien()) {
  const h = crypto.createHash("md5");
  for (const d of dateien) { h.update(d + "\0"); h.update(fs.readFileSync(RACINE + "/" + d)); h.update("\0"); }
  return h.digest("hex");
}

/** La liste générée. Absente ou illisible : null (le plugin ne fait rien). */
export function genLesen(pfad = PFADE.gen) {
  try {
    const j = JSON.parse(fs.readFileSync(pfad, "utf8"));
    if (!j || typeof j.css !== "string" || !j.css.length || !Array.isArray(j.jetons) || typeof j.hash !== "string") return null;
    return j;
  } catch { return null; }
}

/** Le code du module virtuel : les jetons de tokens.js (mêmes objets) et la feuille critique. */
export function virtuellCode(gen) {
  const namen = [...gen.jetons].sort();
  for (const n of namen) if (!/^[A-Za-z_$][\w$]*$/.test(n) || n === "css") throw new Error("css-kritisch-1221 : jeton illisible « " + n + " »");
  return `export { ${namen.join(", ")} } from ${JSON.stringify(PFADE.tokens)};\n`
    + `// perf:css_kritisch_1221 — la feuille critique (scripts/lib/css-kritisch-1221.gen.json) ; la feuille entière : useAppStilKritisch1221.js\n`
    + `export const css = ${JSON.stringify(gen.css)};\n`;
}

/** Vite (build seulement). AUS, liste absente ou périmée : [] — aucun plugin, le build d'aujourd'hui. */
export function cssKritischPlugin(env, { gen = undefined, hash = undefined, melden = (t) => console.warn(t) } = {}) {
  if (!cssKritischAn(env)) return [];
  const g = gen === undefined ? genLesen() : gen;
  if (!g) { melden("[perf:css_kritisch_1221] liste absente ou illisible : feuille entière (comme AUS)"); return []; }
  const jetzt = hash === undefined ? quellenHash() : hash;
  if (g.hash !== jetzt) { melden("[perf:css_kritisch_1221] la feuille a changé depuis la liste (node scripts/c2-vitesse/css-kritisch.mjs --erneuern) : feuille entière (comme AUS)"); return []; }
  const STYLES = PFADE.styles, HOOK = PFADE.hook, HOOK_K = PFADE.hookKritisch;
  const kandidat = /(?:^|\/)(?:styles(?:\.js)?|useAppStil(?:\.js)?)(?:\?.*)?$/;
  const code = virtuellCode(g);
  return [{
    name: "c2-vitesse-css-kritisch-1221",
    apply: "build",
    enforce: "pre",
    async resolveId(source, importer, opts) {
      if (!importer || importer === VIRTUELL || !kandidat.test(source)) return null;
      const imp = norm(importer);
      const r = await this.resolve(source.split("?")[0], importer, { ...opts, skipSelf: true });
      if (!r || r.external) return null;
      const id = norm(r.id);
      if (id === STYLES) {
        if (source.endsWith(VOLL_SUFFIX) && imp === HOOK_K) return STYLES + VOLL_SUFFIX;   // la feuille entière, à la demande : un id à part, hors du groupe « stil » (chunk-plan.mjs, STIL ancré sur « .js$ ») → son propre morceau
        if (imp === STYLES) return null;
        return VIRTUELL;
      }
      if (id === HOOK && imp !== HOOK_K) return HOOK_K;
      return null;
    },
    load(id) { return id === VIRTUELL ? code : null; },
  }];
}
