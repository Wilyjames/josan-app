// ============================================================
//  Z4 · 23.12.2026 — perf:css_datei_1223 : LA FEUILLE DE L'APP EN UN VRAI FICHIER.
//  Interrupteur de BUILD `VITE_PERF_CSS_DATEI_1223` (« an » seul). AUS (défaut) : aucun plugin, le build d'hier.
//
//  Mesuré (360, CPU ×4) : la feuille (2,5 Mo, 18 000 règles) voyage dans une chaîne JS et se pose pendant le premier dessin : 320 ms d'un seul
//  tenant, plus 70 ms pour en tirer la partie téléphone. Le même texte servi comme fichier se lit pendant que le reste de l'app arrive.
//
//  AN : ① le texte de `css` (styles.js, passé par les mêmes plugins) est calculé AU BUILD et sort en `assets/app-stil-<empreinte>.css` ;
//  ② `styles.js`, pour tout importeur, devient les mêmes jetons (styles/tokens.js) et `css` = "" ; ③ `hooks/useAppStil.js` devient
//  `hooks/useAppStilDatei1223.js` ; ④ chaque `import("…/legacy/App.jsx")` attend aussi le fichier (lib/appStilLaden1223.js) : jamais d'écran nu.
//  Hors ligne : le fichier entre dans la réserve du Service Worker comme les autres (/assets/), et dans la liste du Mitarbeiter (ma-vorrat.mjs).
//  Fiche : docs/schalter/perf-css-datei-1223.md. Banc : src/__tests__/start-css-datei-1223/.
// ============================================================
import crypto from "node:crypto";
import path from "node:path";
import { PFADE, cssKritischAn } from "./css-kritisch-1221.mjs"; import { cssEntfalten, cssEntfaltenAn } from "./css-entfalten.mjs";

export const VIRTUELL = "\0josan-css-datei-1223", TEXT = "\0josan-css-text-1223", NAME = "app-stil";
const HOOK_NEU = PFADE.racine + "/src/hooks/useAppStilDatei1223.js", LADEN = PFADE.racine + "/src/lib/appStilLaden1223.js";
/** Les fichiers qui chargent l'app à la demande. */
export const LADER = Object.freeze(["/src/AuthGate.jsx", "/src/main.jsx", "/src/ma/MaSchlank.jsx", "/src/modules/assistent/alltag1224.js"]);
const norm = (id) => String(id).split("?")[0].split("\\").join("/");
/** Seul « an » allume ; la feuille en deux temps (css_kritisch_1221) et celle-ci s'excluent : la première garde la main. */
export const cssDateiAn = (env = process.env) => !!env && env.VITE_PERF_CSS_DATEI_1223 === "an" && !cssKritischAn(env);

/** Rein : les jetons que styles.js ré-exporte, et la feuille vide. */
export function virtuellCode(namen) {
  const l = namen.filter((n) => n !== "css" && n !== "default").sort();
  for (const n of l) if (!/^[A-Za-z_$][\w$]*$/.test(n)) throw new Error("css-datei-1223 : jeton illisible « " + n + " »");
  return `export { ${l.join(", ")} } from ${JSON.stringify(PFADE.tokens)};\nexport const css = "";\n`;
}
/** Rein : chaque chargement de l'app attend aussi la feuille. */
export function laderUmschreiben(code, von) {
  const re = /import\(\s*"(?:\.{1,2}\/)+legacy\/App\.jsx"\s*\)/g, n = (code.match(re) || []).length;
  if (!n) throw new Error("css-datei-1223 : le chargement d'App.jsx est introuvable dans " + von);
  const r = path.posix.relative(path.posix.dirname(PFADE.racine + von), LADEN);
  return `import { mitAppStil as __mitAppStil } from ${JSON.stringify(r.startsWith(".") ? r : "./" + r)}; ` + code.replace(re, (t) => `__mitAppStil(${t})`);
}

/** Le texte exact que `css` vaudrait dans l'app : styles.js construit à part, avec les plugins de texte du build. */
export async function appStilText(plugins = []) {
  const { build } = await import("vite");
  const r = await build({ configFile: false, envFile: false, logLevel: "error", publicDir: false, root: PFADE.racine, plugins,
    build: { write: false, minify: false, target: "node20", ssr: PFADE.styles, rollupOptions: { output: { format: "es", codeSplitting: false } } } });
  const code = (Array.isArray(r) ? r[0] : r).output.find((x) => x.type === "chunk" && x.isEntry).code;
  const m = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
  if (typeof m.css !== "string" || m.css.length < 100000) throw new Error("css-datei-1223 : feuille vide ou trop courte");
  return { css: m.css, namen: Object.keys(m) };
}

/** Vite, au build seulement. `textPlugins` : les plugins qui réécrivent le CSS des gabarits (commentaires, sélecteurs). */
export function cssDateiPlugin({ env = process.env, textPlugins = () => [], text = appStilText } = {}) {
  if (!cssDateiAn(env)) return [];
  let fertig = null; const holen = () => fertig || (fertig = Promise.resolve(text(textPlugins())).then((r) => (cssEntfaltenAn(env) ? { ...r, css: cssEntfalten(r.css).css } : r)));   // 24.12 : les règles dont le sélecteur vient d'un `${…}` ne sont entières qu'ici
  const kandidat = /(?:^|\/)(?:styles(?:\.js)?|useAppStil(?:\.js)?)$/;
  return [{
    name: "z4-css-datei-1223", apply: "build", enforce: "pre",
    async resolveId(quelle, von, opts) {
      if (quelle === "virtual:app-stil-url") return TEXT;
      if (!von || von === VIRTUELL || !kandidat.test(quelle)) return null;
      const r = await this.resolve(quelle, von, { ...opts, skipSelf: true }); if (!r || r.external) return null;
      const id = norm(r.id); if (id === PFADE.styles) return norm(von) === PFADE.styles ? null : VIRTUELL;
      return id === PFADE.hook ? HOOK_NEU : null;
    },
    async load(id) {
      if (id === VIRTUELL) return virtuellCode((await holen()).namen);
      if (id !== TEXT) return null;
      const { css } = await holen(), datei = `assets/${NAME}-${crypto.createHash("sha256").update(css).digest("base64url").slice(0, 8)}.css`;
      this.emitFile({ type: "asset", fileName: datei, source: css });
      return `export default ${JSON.stringify("/" + datei)};\n`;
    },
    transform(code, id) {
      const p = norm(id), s = p.startsWith(PFADE.racine + "/") ? p.slice(PFADE.racine.length) : "";
      return LADER.includes(s) ? { code: laderUmschreiben(code, s), map: null } : null;
    },
  }];
}
