// ============================================================
//  AUDIT gemeinsam 11.11.2026 — L'OUTIL DES BANCS DE COMPORTEMENT.
//  La maison n'a pas de DOM dans vitest : les VRAIS composants sont
//  assemblés (rolldown, celui de vite) avec une petite entrée, posés dans un
//  vrai Chromium (Playwright, comme hotfix4-signatur-pad-layout) et l'on y
//  joue les vrais gestes. Sans Chromium : le banc le dit et se tait.
// ============================================================
import { existsSync, mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumFassen, inTeilen } from "./_teile.js";

await chromiumFassen();

const PFAD = [process.env.CHROME_PATH].find((p) => p && existsSync(p));
// n°186 (M6 ojns, M8 21.11) : horloge du navigateur par variable d'environnement — BANC_UHR=2027-01-15T12:00:00+01:00
// fige Date/Date.now() de chaque page à cet instant (les minuteries tournent) ; sans la variable, l'heure réelle, comme avant.
const UHR = process.env.BANC_UHR ? new Date(process.env.BANC_UHR) : null;
if (UHR && Number.isNaN(UHR.getTime())) throw new Error(`BANC_UHR illisible : ${process.env.BANC_UHR}`);
export const bancUhr = () => UHR;

/** Assemble `quelle` (un module JS/JSX, chemins d'import depuis la racine du dépôt : "src/…") en un script autonome.
 *  LOT 3c (V2-RECETTE 18.12) : rolldown 1.1.5 laisse parfois des modules importés dynamiquement dans un morceau à part
 *  malgré `codeSplitting:false` (chaîne de src/lib/storage.js : durchfuehrung/kontrolle.js, data/broadcast.js…) et l'iife
 *  refuse alors l'assemblage. Repli, SEULEMENT dans ce cas : les `import("…")` littéraux qui visent ces modules-là sont
 *  rendus statiques (`Promise.resolve(espace de noms)`) le temps de l'assemblage — rien ne change dans le code de l'app,
 *  et une scène qui s'assemblait déjà reçoit exactement le même script. Même remède que _dynStatisch.js (rouges-1202),
 *  mais les cibles sont celles que rolldown a réellement laissées à part, pas une liste écrite à la main.
 *  Un assemblage impossible n'est JAMAIS silencieux : le script rendu lève l'erreur dans la page (chaque test qui s'en
 *  sert échoue, `window.__buendelFehler` la porte) et elle est écrite sur stderr. */
/** `horsScene` : des fichiers de l'app (fin de chemin) que la scène n'atteint que par un import() derrière une clé qu'elle ne pose pas. Dans le vrai build
 *  ils restent dans leur propre morceau ; ici tout tient en UN morceau, ils y entreraient avec leurs dépendances. Jamais silencieux : les charger lève. */
/** `umgebung` : ce que vaut `import.meta.env` dans la scène (texte JS), quand elle a besoin d'une adresse inventée. */
export async function buendeln(quelle, { horsScene = [], umgebung = null, einStueck = false } = {}) {
  try { return await zusammensetzen(quelle, horsScene, umgebung, einStueck ? einStueckSkript : einSkript); } catch (e) {
    const grund = String((e && e.message) || e).split("\n").filter(Boolean).slice(0, 3).join(" ");
    console.error(`[buendeln] Assemblage impossible : ${grund}`);
    return `window.__buendelFehler = ${JSON.stringify(grund)}; throw new Error(${JSON.stringify(`[buendeln] Assemblage impossible : ${grund}`)});`;
  }
}

const DYN = /\bimport\(\s*(["'])([^"'`]+)\1\s*\)/g;
/** Greffon de banc : les `import("littéral")` dont la cible résolue est dans `ziele` deviennent statiques. */
export const dynStatischFuer = (ziele) => ({ name: "dyn-statisch-ziele", async transform(code, id) {
  if (id.includes("/node_modules/") || id.startsWith("\0") || !/\.(m?js|jsx)$/.test(id) || !code.includes("import(")) return null;
  const treffer = [...code.matchAll(DYN)];
  const gut = (await Promise.all(treffer.map(async (m) => { const r = await this.resolve(m[2], id); return r && ziele.has(r.id) ? m : null; }))).filter(Boolean);
  if (!gut.length) return null;
  const kopf = []; let n = code;
  gut.forEach((m, i) => { kopf.push(`import * as __dynStatisch${i} from ${m[1]}${m[2]}${m[1]};`); n = n.split(m[0]).join(`Promise.resolve(__dynStatisch${i})`); });
  return { code: kopf.join("") + n };
} });
/**
 * Un script iife d'UN seul morceau. `bauen(zusatzPlugins)` rend un build rolldown (appelé une fois, deux s'il le faut).
 * Si rolldown laisse des modules à part malgré codeSplitting:false, le build est refait avec `dynStatischFuer` sur
 * CES modules seulement. Pour les harnais de banc qui ont leur propre assemblage (mêmes options qu'avant).
 */
/** POSE M (19.12, ROUGES) — le pont de la vernetzung (src/lib/vernetzung/pont.js, LOT 56-59 de B) n'est chargé que par
 *  `import("./pont.js")` dans pontHoerer.js, et seulement sous la clé vernetzung:pont_1218 AN, qu'aucun banc ne pose.
 *  En UN morceau (codeSplitting:false), rolldown 1.1.5 inline ce import() et les import() de pontDomaenen/* (16 dépôts) :
 *  ces modules deviennent paresseux et entraînent storage.js ; la liste d'init eager de l'hôte appelle alors init_storage
 *  avant sa définition (« init_storage is not a function », window.__start jamais posé : a1-stamm-konten-404,
 *  kontoview-team-rollen-laedt-1207, b4-madokumente-personwechsel). Le vrai build (vite 8, morceaux séparés) n'est pas
 *  touché : ses 139 morceaux, pont compris, s'importent sans erreur dans l'app servie. Même remède que mz-1218-chromium et
 *  warum-1218-chromium (pont.js vide quand pontHoerer.js l'importe), posé ici pour tout banc qui passe par einSkript.
 *  Jamais silencieux : si une scène allumait la clé, pontInstallieren lève « pont hors scène ». */
export const pontHorsScene = {
  name: "pont-hors-scene",
  resolveId: (src, von) => (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || "").split("\\").join("/")) ? "\0pont-hors-scene" : null),
  load: (id) => (id === "\0pont-hors-scene" ? { code: 'export function pontInstallieren() { throw new Error("banc : pont hors scène (vernetzung:pont_1218)"); }', moduleType: "js" } : null),
};
/** MA-2 (24.12) — la ville préparée au repos (planspiel:vorbereiten_1224, AUS ; cf937642c0c) : la coque du Zwilling importe vorbereiten/anstoss.js,
 *  dont les import() mènent au moteur du Planspiel et à supabase.js. En UN morceau, supabase.js s'exécutait au chargement, sans adresse :
 *  « Cannot read properties of undefined », window.__zeigen jamais posé (planenSmart, quatre bancs). Même remède que pontHorsScene : la préparation
 *  reste hors scène. Jamais silencieux : clé allumée, elle lève. anstoss.js a ses propres bancs (vorbereiten.test.js) ; l'app n'est pas touchée. */
export const vorbereitenHorsScene = {
  name: "vorbereiten-hors-scene",
  load: (id) => (/planspielFassung\/vorbereiten\/anstoss\.js$/.test(id.split("\\").join("/")) ? { code: 'import { schalterAn } from "../../../data/backendFlag.js"; export function vorbereitenPlanen() { if (schalterAn("planspiel:vorbereiten_1224") === true) throw new Error("banc : ville préparée hors scène (planspiel:vorbereiten_1224)"); return () => {}; }', moduleType: "js" } : null),
};
/** POSE N (19.12, RACCORD) — un `.json` importé par l'app (src/lib/fix403.js → fix403-gardes.json, rouges-403, fusion 27) :
 *  en UN morceau, rolldown 1.1.5 range la liste d'init eager de l'importeur à la place du JSON, avant des modules paresseux
 *  encore non définis (« init_logic$18 is not a function », kraftstoff/logic.js ; window.__zeigen jamais posé). Le JSON est
 *  rendu ici comme un module JS ordinaire (`export default <contenu>`) : même valeur, ordre d'init correct. Banc seulement :
 *  le vrai build (vite, morceaux séparés) n'est pas touché. Constaté sur l'essai 2e526b7e7b (zugang-c1-1219 9/9 rouges,
 *  verts avec ce greffon). ROUGES a depuis retiré l'import JSON de fix403.js (b19a244ce1) : la cause n'est plus dans l'essai
 *  712e099b4b ; ce greffon garde tous les bancs qui passent par einSkript/buendeln si un autre .json revient dans un hôte.
 *  Banc : json-als-modul-1219.test.js. */
export const jsonAlsModul = {
  name: "json-als-modul",
  load: (id) => (/\.json$/.test(id) && !id.startsWith("\0") && !id.includes("/node_modules/") ? { code: `export default ${readFileSync(id, "utf8")};`, moduleType: "js" } : null),
};
/** I146b (compte 2, 19.12) — GARDE A61. Depuis A61, les écrans V2 montés par `kern/appFaul.js` lisent `faul` et `h` dans
 *  kern/appTor.js, et les droits `hatRecht` / `meineProfile` ; c'est l'app (FaulerBildschirm.jsx, rechte.js,
 *  fixProfileSicht1216.js) qui les dépose. Une scène qui ne les charge pas laisse la porte vide : l'écran rend null et le
 *  banc reste VERT À TORT (Tafel, Stammqualität, Pilot, Nachweis, zwilling-suite). Ce greffon instrumente appTor.js DANS
 *  le script assemblé seulement (l'app n'est pas touchée) : la première lecture vide de chacune de ces quatre clés écrit
 *  « [A61] porte vide : <clé> » en console.error et dans window.__a61Leer. chromiumOeffnen() le relève sur chaque page :
 *  la page reçoit l'erreur dans page.fehler, et ctx.close() / browser.close() échouent — le banc rougit sans rien
 *  changer à son texte. Une scène qui VEUT la porte vide (contre-épreuve) pose window.__a61LeerErlaubt = true avant.
 *  Remède dans la scène : import * as … from "src/components/FaulerBildschirm.jsx" (+ rechte.js, fixProfileSicht1216.js)
 *  et la porte remplie explicitement (appTorSetzen({ faul, h, hatRecht, meineProfile })). Banc : a61-garde-1219.test.js. */
export const A61_TEILE = Object.freeze(["faul", "h", "hatRecht", "meineProfile"]);
export const a61Wache = {
  name: "a61-wache",
  transform(code, id) {
    if (!/[\\/]src[\\/]modules[\\/]v2[\\/]kern[\\/]appTor\.js$/.test(id)) return null;
    const alt = "export const appTorTeil = (name) => (Object.prototype.hasOwnProperty.call(TOR, name) ? TOR[name] : null);";
    if (!code.includes(alt)) throw new Error("[a61-wache] appTor.js a changé : appTorTeil introuvable, garde à mettre à jour");
    return { code: code.replace(alt, `const __a61Gemeldet = new Set();
export const appTorTeil = (name) => {
  const da = Object.prototype.hasOwnProperty.call(TOR, name);
  if (!da && ${JSON.stringify(A61_TEILE)}.includes(name) && !__a61Gemeldet.has(name) && typeof window !== "undefined" && !window.__a61LeerErlaubt) {
    __a61Gemeldet.add(name); (window.__a61Leer = window.__a61Leer || []).push(name); try { console.error("[A61] porte vide : " + name); } catch { /* */ }
  }
  return da ? TOR[name] : null;
};`) };
  },
};
/** Une image importée par un module (ex. wilyTeam1224/imTeam.js) : une adresse vide ; hors de Vite, rolldown ne sait pas la charger. */
const bilderLeer = { name: "bilder-leer", load(id) { return /\.(?:webp|png|jpe?g|avif|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
  resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) };   // 25.12 : une feuille `?inline`, un worker `?url` : une adresse vide aussi, pour toutes les scènes
const HAUS_TEILE = [pontHorsScene, vorbereitenHorsScene, jsonAlsModul, bilderLeer, a61Wache];
/** Tout en UN script (iife) : seulement pour qui LIT l'ordre des inits dans le texte assemblé (c2-cycles). Jamais dans une page : 89 Mo. */
async function einStueckSkript(bauen) {
  try { return (await (await bauen(HAUS_TEILE)).generate({ format: "iife", codeSplitting: false })).output[0].code; } catch { /* morceaux à part : le repli */ }
  const probe = await (await bauen(HAUS_TEILE)).generate({ format: "esm", codeSplitting: false });
  const extra = new Set(probe.output.filter((o) => o.type === "chunk" && !o.isEntry).flatMap((o) => o.moduleIds || []));
  return (await (await bauen([...HAUS_TEILE, dynStatischFuer(extra)])).generate({ format: "iife", codeSplitting: false })).output[0].code;
}
/** 25.12 : le nom reste, le contenu a changé — des morceaux séparés comme dans l'app, livrés à la demande (_teile.js). */
export async function einSkript(bauen) { return inTeilen(await bauen([...HAUS_TEILE, { name: "teile", options: (o) => ({ ...o, experimental: { ...o.experimental, chunkOptimization: false } }) }])); }

async function zusammensetzen(quelle, horsScene = [], umgebung = null, fertigen = einSkript) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".mod-gemeinsam-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/(\bfrom |\bimport )"src\//g, (_, w) => `${w}"${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await fertigen((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', ...(umgebung ? { "import.meta.env": umgebung } : {}) } }, shimMissingExports: horsScene.length > 0,
      plugins: [...(horsScene.length ? [{ name: "hors-scene", load(id) { const z = horsScene.find((x) => id.split("\\").join("/").endsWith("/" + x.split("#")[0]));
        if (z && z.includes("#")) return { code: `export const ${z.split("#")[1]} = () => null;`, moduleType: "js" };   // « fichier#Composant » : importé statiquement, rendu null comme sous sa clé AUS (la scène ne pose pas la clé)
        return z ? { code: `throw new Error(${JSON.stringify(`banc : ${z} hors scène`)});`, moduleType: "js" } : null; } }] : []), { name: "css-leer", load(id) { return /\.(?:css|webp|png|jpe?g|gif|avif|svg)$/.test(id) || id.startsWith("\0leer:")   /* A5 24.12 : une image importée (wily-rund.webp) se charge dans Vite, pas ici : une adresse vide */ ? { code: "export default ''", moduleType: "js" } : null; },
        // Les imports d'actifs Vite (`?url`, `?raw`, `?worker`, ex. le worker de pdf.js, src/lib/pdfjsLaden.js) ne se
        // chargent pas hors de Vite (UNLOADABLE_DEPENDENCY) : ils rendent un module vide, comme dans le harnais a2-ma-0607.
        // Un tel import faisait déjà échouer l'assemblage : aucune scène qui s'assemblait ne change.
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** I146b — GARDE A61, côté Node : chaque page de ce navigateur est écoutée ; « [A61] porte vide : … » va dans page.fehler
 *  (quand la page en a un) et fait échouer ctx.close() et browser.close() avec la liste. Rien d'autre ne change. */
export function a61Bewachen(browser) {
  const leer = [];
  const hoer = (p) => p.on("console", (m) => { const t = m.text(); if (m.type() === "error" && t.startsWith("[A61] porte vide : ")) {
    leer.push(t); if (Array.isArray(p.fehler)) p.fehler.push(t); if (Array.isArray(p.__a61Fehler) && p.__a61Fehler !== p.fehler) p.__a61Fehler.push(t); } });
  const pruefe = (wo) => { if (leer.length) { const t = [...new Set(leer)].join(" ; "); leer.length = 0; throw new Error(`[A61] ${wo} : porte A61 vide dans la scène (écran monté vide, faux vert) — ${t}`); } };
  const ctxW = (ctx) => { ctx.on("page", hoer); const zu = ctx.close.bind(ctx); ctx.close = async (...a) => { await zu(...a); pruefe("ctx.close"); }; return ctx; };
  const nc = browser.newContext.bind(browser); browser.newContext = async (...a) => ctxW(await nc(...a));
  const np = browser.newPage.bind(browser); browser.newPage = async (...a) => { const p = await np(...a); hoer(p); return p; };
  const bz = browser.close.bind(browser); browser.close = async (...a) => { await bz(...a); pruefe("browser.close"); };
  browser.a61Leer = () => [...new Set(leer)];
  return browser;
}
/** Ouvre Chromium ; rend { browser, seite(skript, {breite, hoehe, css}) } ou { grund }. */
export async function chromiumOeffnen() {
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    a61Bewachen(browser);
    const seite = async (skript, { breite = 1280, hoehe = 900, css = "", touch = false } = {}) => {
      const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: touch });
      if (UHR) await ctx.clock.setFixedTime(UHR);
      await ctx.route(/^https?:\/\//, (r) => r.abort());
      const page = await ctx.newPage();
      const fehler = [];
      page.on("pageerror", (e) => fehler.push(String(e && e.message)));
      await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      page.fehler = fehler; page.__a61Fehler = fehler;
      return page;
    };
    return { browser, seite };
  } catch (e) { return { grund: String((e && e.message) || e).split("\n")[0] }; }
}
