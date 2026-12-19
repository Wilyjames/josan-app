// ============================================================
//  18.12.2026 · ROUGES chunk — UN ONGLET OUVERT AVANT LA POSE CHARGE ENCORE SON ÉCRAN (chromium).
//  Prod 19:57:02Z : « error loading dynamically imported module: …/assets/PlanungsPanel-D-7LHyHO.js ».
//  Le banc rejoue LA CHAÎNE DE POSE TELLE QUE pose-cloud.sh L'ÉCRIT (branche staging, dans son ordre), sur un site
//  simulé servi comme le Worker (workers/assets-tor.js : repli SPA, /assets/* par la porte, clé ASSETS_OHNE_LUECKE) :
//   · build A en service ; un onglet chromium s'ouvre sur A (sa coquille, son sw.js étampé BUILD_ASSETS) ;
//   · build B (mêmes écrans, autres empreintes) ; chaque étape du script est jouée : `deploy-alte-assets` →
//     scripts/deploy-alte-assets.mjs#uebernehmen (la vraie fonction, sur le site simulé), `wrangler deploy` →
//     le site sert dist/ de B (et rien d'autre, comme wrangler) ;
//   · l'onglet A ouvre son écran à la demande : import() de /assets/PlanungsPanel-A… qui importe un chunk partagé.
//  Attendu : l'écran se charge (les anciens assets sont encore servis). Contrôle : la même pose SANS reprise →
//  le navigateur refuse le module (le défaut de prod). Fixture minimale, aucune donnée de personne, aucun réseau.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { uebernehmen } from "../../../scripts/deploy-alte-assets.mjs";
import { assetsTor } from "../../../workers/assets-tor.js";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

/** Un build minimal : coquille, sw.js étampé, un écran à la demande qui importe un chunk partagé. */
function build(dir, h) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
  const f = { geteilt: `/assets/geteilt-${h}.js`, panel: `/assets/PlanungsPanel-${h}.js`, index: `/assets/index-${h}.js` };
  fs.writeFileSync(path.join(dir, f.geteilt.slice(1)), `export const wort = "Wochenplan ${h}";\n`);
  fs.writeFileSync(path.join(dir, f.panel.slice(1)), `import { wort } from "./geteilt-${h}.js";\nexport default function PlanungsPanel() { return wort; }\n`);
  fs.writeFileSync(path.join(dir, f.index.slice(1)), `window.__panel = "${f.panel}"; window.__bereit = true;\n`);
  fs.writeFileSync(path.join(dir, "index.html"), `<!doctype html><html><head><meta charset="utf-8"><script type="module" src="${f.index}"></script></head><body>Josan</body></html>`);
  fs.writeFileSync(path.join(dir, "sw.js"), `const BUILD_ASSETS = ${JSON.stringify(Object.values(f))};\n`);
  return f;
}

/** Le site simulé : sert `wurzel.dir` comme Workers static assets + assets-tor (clé AN, comme wrangler*.jsonc). */
function site() {
  const wurzel = { dir: null };
  const typ = (p) => (p.endsWith(".js") ? "text/javascript" : p.endsWith(".json") ? "application/json" : "text/html; charset=utf-8");
  const srv = http.createServer((req, res) => {
    const pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const datei = path.join(wurzel.dir, pfad === "/" ? "index.html" : pfad.slice(1));
    let status = 200, body, ct;
    if (datei.startsWith(wurzel.dir) && fs.existsSync(datei) && fs.statSync(datei).isFile()) { body = fs.readFileSync(datei); ct = typ(datei); }
    else { body = fs.readFileSync(path.join(wurzel.dir, "index.html")); ct = "text/html; charset=utf-8"; }   // not_found_handling: single-page-application
    const r = assetsTor(pfad, new Response(body, { status, headers: { "content-type": ct } }), true);
    r.arrayBuffer().then((b) => { res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(b)); });
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok({ wurzel, basis: `http://127.0.0.1:${srv.address().port}`, zu: () => new Promise((z) => srv.close(z)) })));
}

/** Les étapes de publication de pose-cloud.sh (branche staging), dans l'ordre du fichier. */
function poseSchritte() {
  const sh = fs.readFileSync("scripts/pose/pose-cloud.sh", "utf8");
  const block = sh.slice(sh.indexOf('if [ "$MODE" = "staging" ]'), sh.indexOf("exit 0", sh.indexOf('if [ "$MODE" = "staging" ]')));
  return block.split("\n").map((l) => l.trim()).filter((l) => !l.startsWith("#"))
    .map((l) => (/^node scripts\/deploy-alte-assets\.mjs staging$/.test(l) ? "alte-assets" : /"\$\{WRANGLER\[@\]\}" deploy\b/.test(l) ? "wrangler" : null))
    .filter(Boolean);
}

let tmp, S, browser;
beforeAll(async () => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chunk-pose-")); S = await site(); browser = await chromium.launch(); }, 60000);
afterAll(async () => { await browser?.close(); await S?.zu(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

/** Pose B pendant qu'un onglet A est ouvert ; rend ce que l'onglet A obtient en ouvrant son écran. */
async function poseWaehrendOffen(schritte) {
  const A = path.join(tmp, "A"), B = path.join(tmp, "B");
  build(A, "Aaaa1111"); build(B, "Bbbb2222");
  S.wurzel.dir = A;
  const page = await browser.newPage();
  await page.goto(S.basis + "/"); await page.waitForFunction(() => window.__bereit === true);
  for (const s of schritte) {
    if (s === "alte-assets") await uebernehmen({ dist: B, basis: S.basis, holen: (u, o) => fetch(u, o) });
    if (s === "wrangler") S.wurzel.dir = B;   // wrangler publie dist/ — et rien d'autre
  }
  // le code de l'onglet en TEXTE : vitest réécrirait un import() écrit ici en fonction
  const r = await page.evaluate("(async () => { try { const m = await import(window.__panel); return { ok: true, text: m.default() }; } catch (e) { return { ok: false, text: String(e && e.message || e) }; } })()");
  await page.close();
  return r;
}

describe("chunk après une pose cloud : l'onglet ouvert avant charge encore son écran", () => {
  it("contrôle — une pose SANS reprise des anciens assets : le navigateur refuse le module (le défaut de prod)", async () => {
    const r = await poseWaehrendOffen(["wrangler"]);
    expect(r.ok).toBe(false);
    expect(r.text).toMatch(/dynamically imported module|module script/i);
  }, 60000);
  it("pose-cloud.sh tel quel : l'ancien écran se charge, avec son chunk partagé", async () => {
    const schritte = poseSchritte();
    expect(schritte).toContain("wrangler");
    const r = await poseWaehrendOffen(schritte);
    expect(r, `étapes lues dans pose-cloud.sh : ${schritte.join(" → ")}`).toEqual({ ok: true, text: "Wochenplan Aaaa1111" });
  }, 60000);
});
