// ============================================================
//  25.12.2026 (LOTS-RESTES) — LES MORCEAUX DES BANCS. Depuis le 24.12, presque tout écran atteint presque toute l'app par ses import() ; en UN
//  script cela faisait 89 Mo par banc : « Target crashed », « Worker exited », des rouges qui ne disaient rien de l'écran.
//  Ici le banc fait comme le vrai build : des morceaux séparés, sur le disque. Le script rendu est l'entrée seule ;
//  la page prend un morceau quand elle l'ouvre, jamais avant. Même ordre d'exécution et mêmes modules partagés que dans l'app.
//  Les bancs n'en voient rien : setContent et addScriptTag n'ont fini que lorsque l'entrée a tourné, comme un script ordinaire.
// ============================================================
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const HEIM = path.join(process.cwd(), "node_modules", ".banc-teile"), HOST = "https://banc-teile.test/", ADRESSE = /^https:\/\/banc-teile\.test\//;
const MARKE = "/*banc-teile*/";
const lebt = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return !!e && e.code === "EPERM"; } };
const EIGENE = new Set();
process.on("exit", () => { for (const d of EIGENE) rmSync(d, { recursive: true, force: true }); });

/** Un dossier à ce banc ; ceux d'un banc mort (tué en route) sont rendus. */
function ordner() {
  mkdirSync(HEIM, { recursive: true });
  for (const n of readdirSync(HEIM)) if (!lebt(Number(n.split("-")[0]))) rmSync(path.join(HEIM, n), { recursive: true, force: true });
  const d = mkdtempSync(path.join(HEIM, `${process.pid}-`)); EIGENE.add(d); return d;
}

/** Écrit le build (rolldown) en morceaux ; rend l'entrée : un module, lisible et modifiable par le banc comme le script d'hier ; ses morceaux viennent par la route. Une scène d'un seul morceau reste un script ordinaire. Une erreur de l'entrée reste une erreur de la page (pageerror). */
export async function inTeilen(build) {
  const dir = ordner(), aus = await build.write({ dir, format: "esm" }), ein = aus.output.find((o) => o.type === "chunk" && o.isEntry);
  if (aus.output.length === 1) { rmSync(dir, { recursive: true, force: true }); EIGENE.delete(dir); return (await build.generate({ format: "iife", codeSplitting: false })).output[0].code; }   // une petite scène sans morceau : le script d'hier, à l'octet
  const gebiete = new Set(aus.output.flatMap((o) => (o.type === "chunk" ? o.code.match(/^\s*\/\/#region .*$/gm) || [] : [])).map((z) => z.trim()));   // les bancs « aucun module de paie » lisent les régions du bundler sur ce texte
  const heim = `${HOST}${path.basename(dir)}/`, code = ein.code.replace(/(\bfrom |\bimport |\bimport\()"\.\//g, (_, w) => `${w}"${heim}`);
  return `${MARKE}\n${code}\n${[...gebiete].join("\n")}\n`;
}

/** https : une page servie en https refuserait un morceau en http. */
const liefern = (route) => {
  const rel = decodeURIComponent(new URL(route.request().url()).pathname), f = path.join(HEIM, rel);
  if (!f.startsWith(HEIM + path.sep) || !existsSync(f)) return route.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" }, body: "" });
  return route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "content-type": "text/javascript; charset=utf-8" }, body: readFileSync(f, "utf8") });
};
/** Les bancs ferment le réseau par route(…, abort) ; la dernière route posée gagne : la nôtre est reposée après chacune. */
async function routeHalten(ziel) {
  const setzen = ziel.route.bind(ziel), weg = ziel.unroute.bind(ziel);
  ziel.route = async (...a) => { await setzen(...a); await weg(ADRESSE, liefern); await setzen(ADRESSE, liefern); };
  await setzen(ADRESSE, liefern);
}
async function seiteFassen(page) {
  if (page.__bancTeile) return page; page.__bancTeile = true;
  const route = page.route.bind(page), weg = page.unroute.bind(page);
  page.route = async (...a) => { await route(...a); await weg(ADRESSE, liefern); await route(ADRESSE, liefern); };
  leise(page);
  const laufen = (code) => page.evaluate(async (c) => { const u = URL.createObjectURL(new Blob([c], { type: "text/javascript" })); try { await (0, eval)(`import(${JSON.stringify(u)})`); } catch (e) { reportError(e); } finally { URL.revokeObjectURL(u); } }, code);
  const inhalt = page.setContent.bind(page), marke = page.addScriptTag.bind(page), TEIL = /<script>((?:(?!<\/script>)[\s\S])*?\/\*banc-teile\*\/[\s\S]*?)<\/script>/g;
  const spielen = async (text) => { const i = text.indexOf(MARKE); if (i > 0) await marke({ content: text.slice(0, i) }); await laufen(text.slice(i)); };   // ce que le banc écrit devant (window.__param = …) tourne d'abord, comme hier
  page.setContent = async (html, ...r) => { const codes = [], x = await inhalt(String(html).replace(TEIL, (_, c) => { codes.push(c); return ""; }), ...r); for (const c of codes) await spielen(c); return x; };
  page.addScriptTag = async (o = {}) => (String(o.content || "").includes(MARKE) ? void (await spielen(o.content)) : marke(o));
  return page;
}
/** Un morceau n'est pas une requête de l'écran : les bancs qui comptent le réseau ne le voient pas. */
function leise(ziel) {
  const an = ziel.on.bind(ziel), eigen = (x) => ADRESSE.test(typeof x.url === "function" ? x.url() : "");
  ziel.on = (art, f) => { an(art, ["request", "requestfailed", "requestfinished", "response"].includes(art) ? (x) => { if (!eigen(x)) f(x); } : f); return ziel; };
}
async function kontextFassen(ctx) {
  if (ctx.__bancTeile) return ctx; ctx.__bancTeile = true; leise(ctx); await routeHalten(ctx);
  const neu = ctx.newPage.bind(ctx); ctx.newPage = async (...a) => seiteFassen(await neu(...a)); return ctx;
}
/** Tout Chromium ouvert dans ce banc sait livrer les morceaux, qu'il vienne de chromiumOeffnen() ou d'un launch() du banc lui-même. */
export async function chromiumFassen() {
  let chromium; try { ({ chromium } = await import("playwright")); } catch { return; }   // sans Playwright : le banc le dit lui-même
  if (chromium.__bancTeile) return; chromium.__bancTeile = true;
  const auf = chromium.launch.bind(chromium);
  chromium.launch = async (...a) => {
    const browser = await auf(...a), ctxNeu = browser.newContext.bind(browser), seiteNeu = browser.newPage.bind(browser);
    browser.newContext = async (...b) => kontextFassen(await ctxNeu(...b));
    browser.newPage = async (...b) => { const page = await seiteNeu(...b); await routeHalten(page.context()); page.context().__bancTeile = true; return seiteFassen(page); };
    return browser;
  };
}
