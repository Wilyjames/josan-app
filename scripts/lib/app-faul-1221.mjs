// ============================================================
//  C2-VITESSE P5 (22.12.2026) — perf:app_faul_1221 : TROIS ÉCRANS D'App.jsx À LA DEMANDE (interrupteur de BUILD).
//  `VITE_PERF_APP_FAUL_1221` (« an » seul ; build-schalter.json ou l'environnement). AUS (défaut) : AUCUN plugin —
//  App.jsx et le build d'hier, octet pour octet.
//
//  AN, au build seulement : dans src/legacy/App.jsx, trois imports STATIQUES d'écrans qu'App ne rend que sur leur
//  propre vue deviennent `faul(() => import(…))` (le même filet que les 80 autres écrans à la demande d'App :
//  components/FaulerBildschirm.jsx) — la ligne est remplacée par UNE ligne, rien d'autre ne bouge :
//   · GlobalSearch      — rendu seulement `{sucheOpen&&<GlobalSearch …/>}` ;
//   · Stammdaten        — rendu seulement `{view==="stamm"&&<Stammdaten …/>}` ;
//   · UnbestaetigtBoard — rendu seulement `{view==="unbest"&&…<UnbestaetigtBoard …/>}`.
//  Le build s'arrête si une ligne d'import n'est pas trouvée EXACTEMENT une fois, ou si le nom sert à autre chose
//  qu'un élément JSX (<Nom …/>) : jamais une réécriture à l'aveugle.
//  Hors ligne : leurs fichiers rejoignent la liste du préchargement au repos (lib/faulVorladen.js, écrite par
//  scripts/lib/faul-karte.mjs), comme les autres écrans à la demande.
//  Fermeture de vite.config.js (garde R9) : aucun import calculé ici, process.env lu clé par clé.
// ============================================================
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import { zieleAus, faulUrlsAus } from "./faul-karte.mjs";

export const APP_FAUL_SCHALTER = "VITE_PERF_APP_FAUL_1221";
const RACINE = fileURLToPath(new URL("../../", import.meta.url)).split("\\").join("/").replace(/\/$/, "");
export const APP = RACINE + "/src/legacy/App.jsx";
const FAUL_VORLADEN = RACINE + "/src/lib/faulVorladen.js";

export const ZIELE = Object.freeze([
  Object.freeze({ name: "GlobalSearch", pfad: "components/GlobalSearch.jsx",
    alt: 'import GlobalSearch from "../components/GlobalSearch.jsx";',
    neu: 'const GlobalSearch=faul(()=>import("../components/GlobalSearch.jsx"));' }),
  Object.freeze({ name: "Stammdaten", pfad: "modules/stammdaten/StammdatenSchirm.jsx",
    alt: 'import { Stammdaten } from "../modules/stammdaten/StammdatenSchirm.jsx";',
    neu: 'const Stammdaten=faul(()=>import("../modules/stammdaten/StammdatenSchirm.jsx").then((m)=>({default:m.Stammdaten})));' }),
  Object.freeze({ name: "UnbestaetigtBoard", pfad: "modules/bestaetigung/components/UnbestaetigtBoard.jsx",
    alt: 'import UnbestaetigtBoard from "../modules/bestaetigung/components/UnbestaetigtBoard.jsx";',
    neu: 'const UnbestaetigtBoard=faul(()=>import("../modules/bestaetigung/components/UnbestaetigtBoard.jsx"));' }),
]);

/** `env` : un objet (bancs) ; absent : l'environnement du build. Seul « an » allume. */
export function appFaulAn(env) {
  const v = env === undefined ? (typeof process !== "undefined" ? process.env.VITE_PERF_APP_FAUL_1221 : undefined) : (env ? env.VITE_PERF_APP_FAUL_1221 : undefined);
  return v === "an";
}

const zahl = (text, teil) => text.split(teil).length - 1;

/** Les emplois d'un nom dans le code (AST : commentaires et chaînes ne comptent pas), hors déclarations d'import.
 *  `export { Nom }` (App.jsx ré-exporte Stammdaten ; aucun module ne l'importe d'App) reste un composant : compté à part. */
export function emplois(code, name) {
  const ast = parse(code, { sourceType: "unambiguous", plugins: ["jsx"], errorRecovery: true });
  let js = 0, jsx = 0, export_ = 0;
  const SKIP = new Set(["loc", "start", "end", "extra", "leadingComments", "trailingComments", "innerComments"]);
  const lauf = (n, eltern, inImport) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { for (const x of n) lauf(x, eltern, inImport); return; }
    if (n.type === "ImportDeclaration") inImport = true;
    if (n.type === "Identifier" && n.name === name && !inImport) { if (eltern && eltern.type === "ExportSpecifier") export_++; else js++; }
    if (n.type === "JSXIdentifier" && n.name === name) jsx++;
    for (const k of Object.keys(n)) if (!SKIP.has(k)) { const v = n[k]; if (v && typeof v === "object") lauf(v, n, inImport); }
  };
  lauf(ast.program, null, false);
  return { js, jsx, export: export_ };
}

/** La réécriture d'App.jsx (pure). Lève si une cible n'est pas exactement là, ou si un nom sert hors JSX. */
export function appUmschreiben(code, ziele = ZIELE) {
  if (!/(?:^|[\s;])import \{ faul \} from "\.\.\/components\/FaulerBildschirm\.jsx";/.test(code)) throw new Error("perf:app_faul_1221 : App.jsx n'importe plus faul de FaulerBildschirm.jsx");
  let aus = code;
  for (const z of ziele) {
    if (zahl(aus, z.alt) !== 1) throw new Error(`perf:app_faul_1221 : import de ${z.name} trouvé ${zahl(aus, z.alt)} fois (1 attendu)`);
    const { js, jsx } = emplois(aus, z.name);
    if (js !== 0 || jsx === 0) throw new Error(`perf:app_faul_1221 : ${z.name} sert hors d'un élément JSX (${js} fois) ou n'est pas rendu`);
    aus = aus.replace(z.alt, z.neu);
  }
  return aus;
}

/** Vite (build seulement). AUS : [] — aucun plugin. */
export function appFaulPlugin(env) {
  if (!appFaulAn(env)) return [];
  return [{
    name: "c2-vitesse-app-faul-1221",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (String(id).split("?")[0].split("\\").join("/") !== APP) return null;
      try { return { code: appUmschreiben(code), map: null }; } catch (e) { this.error(e.message); }
    },
    // Hors ligne : les fichiers des trois écrans rejoignent la liste du préchargement au repos, APRÈS faul-karte.
    generateBundle: { order: "post", handler(opts, bundle) {
      const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
      const alt = faulUrlsAus(chunks, zieleAus(fs.readFileSync(FAUL_VORLADEN, "utf8")), "/");
      const dazu = faulUrlsAus(chunks, ZIELE.map((z) => z.pfad), "/");
      if (alt.fehlt.length || dazu.fehlt.length) this.error("perf:app_faul_1221 : écran sans chunk : " + [...alt.fehlt, ...dazu.fehlt].join(", "));
      const vorher = JSON.stringify(JSON.stringify(alt.urls));
      const nachher = JSON.stringify(JSON.stringify([...new Set([...alt.urls, ...dazu.urls])]));
      const traeger = chunks.filter((c) => c.code.includes(vorher));
      if (traeger.length !== 1) this.error(`perf:app_faul_1221 : liste du préchargement trouvée dans ${traeger.length} chunk(s), 1 attendu`);
      traeger[0].code = traeger[0].code.replace(vorher, nachher);
    } },
  }];
}
