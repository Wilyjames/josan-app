// ============================================================
//  K7 · 25.12.2026 — perf:css_start_1225 : D'ABORD LES RÈGLES QUE LE CODE DÉJÀ CHARGÉ PEUT EMPLOYER, LE RESTE APRÈS LA PREMIÈRE IMAGE.
//  Interrupteur de BUILD `VITE_PERF_CSS_START_1225` (« an » seul), au-dessus de perf:css_datei_1223 et perf:ma_leicht_1223. AUS : aucun plugin, le build d'hier.
//
//  Mesuré : la feuille de l'app (2,6 Mo, 378 Ko gz) arrive avant la première image ; en 4G lente c'est près de 2 s de réseau.
//  La feuille en deux temps du 22.12. (css_kritisch_1221) tenait une liste RELEVÉE écran par écran : « Profil wählen » y manquait, et chaque règle neuve la périmait.
//  Ici aucune liste. À chaque build, une règle est gardée si CHAQUE classe et chaque id de son sélecteur peut sortir du code du démarrage : écrit tel quel, ou formé
//  (`kf-${x}`, "kf-" + x, `${x}-gross`). Ce code est tout ce qui peut dessiner tant que rien d'autre n'est chargé ; une règle écartée n'y touche donc aucun élément.
//  Ce qui se charge ensuite (`faul()`, les groupes tardifs de bueroTor.jsx) attend la feuille entière (lib/appStilLaden1223.js, mitVollemStil).
//  L'adresse de la feuille de départ est dans index.html (<meta name="app-stil-start">), pas dans un morceau : son contenu dépend de tous, et leurs noms sont gardés un an.
//  Fiche : docs/schalter/perf-css-start-1225.md. Banc : src/__tests__/start-css-start-1225/ ; dans l'app : scripts/css-messung-1223/start-feuille-1225.mjs.
// ============================================================
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { cssDateiAn } from "./css-datei-1223.mjs";

export const META = "app-stil-start";
/** Les modules dont le morceau (et tout ce qu'il importe) peut dessiner avant la feuille entière. */
export const WURZELN = Object.freeze(["/src/main.jsx", "/src/AuthGate.jsx", "/src/ma/MaSchlank.jsx", "/src/legacy/App.jsx", "/src/legacy/bueroTeile.gebaut.js", "/src/legacy/appDispo.gebaut.jsx", "/src/legacy/appMa.gebaut.jsx", "/src/legacy/maNach.gebaut.js"]);
/** 26.12.2026 (A5) : deux bandeaux de la coque du bureau, chargés par faul() dès la première image ; ils demandaient la feuille entière (372 Ko gz) devant la Lage. Leurs règles entrent dans la feuille de départ,
 *  et la marque START_STIL, écrite ici au build, les montre sans attendre l'entière (lib/appStilLaden1223.js, mitVollemStil). */
export const BANDEAUX = Object.freeze(["/src/modules/gemeinsam/ZentraleBand.jsx", "/src/modules/dispoteam/components/DispoTeamLeiste.jsx"]);
export const cssStartAn = (env = process.env) => !!env && env.VITE_PERF_CSS_START_1225 === "an" && env.VITE_PERF_MA_LEICHT_1223 === "an" && cssDateiAn(env);
const norm = (id) => String(id).split("?")[0].split("\\").join("/");

/** Rein : quels noms (classe, id) ce code peut-il former ? Dans le doute : oui. */
export function namenPruefer(code) {
  const wort = new Set(code.match(/[A-Za-z_][\w-]*/g)), vorn = new Set(), hinten = new Set();
  for (const re of [/([A-Za-z_][\w-]*)\$\{/g, /([A-Za-z_][\w-]*)["'`]\s*(?:\+|\.concat\()/g]) for (const m of code.matchAll(re)) if (m[1].length > 1) vorn.add(m[1]);
  for (const re of [/\}(-?[\w-]*[A-Za-z][\w-]*)/g, /\+\s*["'`](-?[\w-]*[A-Za-z][\w-]*)/g]) for (const m of code.matchAll(re)) if (/^[-_]/.test(m[1])) hinten.add(m[1]);
  const gemerkt = new Map();
  return (name) => {
    if (gemerkt.has(name)) return gemerkt.get(name);
    let r = wort.has(name); for (let i = 1; i < name.length && !r; i++) r = vorn.has(name.slice(0, i)) || (/[-_]/.test(name[i]) && hinten.has(name.slice(i)));
    gemerkt.set(name, r); return r;
  };
}
/** Rein : les noms qu'un sélecteur EXIGE. Ce qui est entre les parenthèses de :not, :is, :where, :has… n'exige rien ; les attributs non plus. */
export function verlangt(selektor) {
  let s = selektor.replace(/\\./g, "_").replace(/"[^"]*"|'[^']*'/g, ""), vor; do { vor = s; s = s.replace(/\([^()]*\)/g, ""); } while (s !== vor);
  return [...s.replace(/\[[^\]]*\]/g, "").matchAll(/[.#](-?[A-Za-z_][\w-]*)/g)].map((m) => m[1]);
}
/** Rein : la feuille de départ, dans l'ordre de l'entière, avec ses @media ; @font-face, @keyframes, @property : tous. */
export function startFeuille(css, code) {
  const postcss = createRequire(import.meta.url)("postcss"), kann = namenPruefer(code), wurzel = postcss.parse(css); let alle = 0, bleibt = 0;
  wurzel.walkRules((r) => {
    for (let p = r.parent; p && p.type !== "root"; p = p.parent) if (p.type === "rule" || /keyframes$/i.test(p.name || "")) return;   // une règle dans une règle suit sa mère
    alle += 1; if (r.selectors.some((s) => /\\/.test(s) || verlangt(s).every(kann))) bleibt += 1; else r.remove();
  });
  wurzel.walkAtRules((a) => { if (a.nodes && !a.nodes.length && !/^layer$/i.test(a.name)) a.remove(); });
  return { css: wurzel.toString(), alle, bleibt };
}
/** Rein : le code des morceaux du démarrage. Une racine absente arrête le build : la feuille serait trop courte. */
export function startCode(bundle, wurzeln = WURZELN) {
  const chunks = Object.values(bundle).filter((c) => c.type === "chunk"), name = new Map(chunks.map((c) => [c.fileName, c])), da = new Set(), weg = [];
  for (const w of wurzeln) { const c = chunks.find((k) => (k.moduleIds || Object.keys(k.modules || {})).some((id) => norm(id).endsWith(w))); if (!c) throw new Error("css-start-1225 : le morceau de " + w + " est introuvable"); weg.push(c.fileName); }
  while (weg.length) { const f = weg.pop(), c = name.get(f); if (da.has(f) || !c) continue; da.add(f); weg.push(...(c.imports || [])); }
  return [...da].sort().map((f) => name.get(f).code).join("\n");
}
const einmal = (code, alt, neu, wo) => { if (code.split(alt).length !== 2) throw new Error(`css-start-1225 : « ${alt} » n'est pas une seule fois dans ${wo}`); return code.replace(alt, () => neu); };
/** Rein : ce qui se charge après le démarrage attend la feuille entière. */
export const UMSCHREIBEN = Object.freeze({
  "/src/components/FaulerBildschirm.jsx": (c) => `import { mitVollemStil as __voll } from "../lib/appStilLaden1223.js"; ` + einmal(c, "unterwegs = ladeMitNachladen(lade,", "unterwegs = __voll(() => ladeMitNachladen(lade,", "FaulerBildschirm.jsx").replace("import(/* @vite-ignore */ u) })", "import(/* @vite-ignore */ u) }))"),
  "/src/legacy/bueroTor.jsx": (c) => `import { mitVollemStil as __voll } from "../lib/appStilLaden1223.js"; ` + einmal(c, "unterwegs[g] = LADER[g]()", 'unterwegs[g] = (g === "spaet" || g === "beide" ? __voll(LADER[g], true) : LADER[g]())', "bueroTor.jsx"),
});

/** Vite, au build seulement. Se range AVANT ma-vorrat.mjs : la feuille entre dans la réserve hors ligne. */
export function cssStartPlugin({ env = process.env, wurzel = process.cwd() } = {}) {
  if (!cssStartAn(env)) return [];
  const W = norm(wurzel).replace(/\/$/, ""); let fertig = null;
  const rechnen = (bundle) => {
    if (fertig) return fertig;
    const ganz = Object.values(bundle).find((a) => a.type === "asset" && /^assets\/app-stil-[^/]+\.css$/.test(a.fileName)); if (!ganz) throw new Error("css-start-1225 : la feuille de l'app est introuvable");
    const r = startFeuille(String(ganz.source), startCode(bundle, [...WURZELN, ...BANDEAUX])); return (fertig = { ...r, datei: `assets/app-stil-start-${crypto.createHash("sha256").update(r.css).digest("base64url").slice(0, 8)}.css` });
  };
  return [{
    name: "k7-css-start-1225", apply: "build", enforce: "pre",
    buildStart() { fertig = null; },
    transform(code, id) { const p = norm(id), f = p.startsWith(W + "/") && UMSCHREIBEN[p.slice(W.length)]; return f ? { code: f(code), map: null } : null; },
    transformIndexHtml: { order: "post", handler(html, ctx) { return ctx && ctx.bundle ? [{ tag: "meta", attrs: { name: META, content: "/" + rechnen(ctx.bundle).datei }, injectTo: "head" }] : undefined; } },
    generateBundle(_o, bundle) { const r = rechnen(bundle); if (!bundle[r.datei]) this.emitFile({ type: "asset", fileName: r.datei, source: r.css }); },
  }, {
    name: "a5-css-start-bandeaux", apply: "build", enforce: "post",   // après start-kern, qui veut la source telle quelle
    transform(code, id) { const p = norm(id); return p.startsWith(W + "/") && BANDEAUX.includes(p.slice(W.length)) ? { code: code + "\nexport const START_STIL = true;\n", map: null } : null; },
  }];
}
