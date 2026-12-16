#!/usr/bin/env node
// ============================================================
//  PLANSPIEL 1215 · KORREKTUR 16.12 — LA SONDE « AVANT / APRÈS » (audits 1 B2/B3, 3 D1/C3, 4 §3.1/6.1).
//  Ouvre l'app réelle (serveur vite de l'app donnée, ?dev=dispo, monde de démo, AUCUN réseau sortant : page.route coupe
//  tout hôte autre que 127.0.0.1), profil Geschäftsführung, clé concept:planspiel_1215 AN, onglet « Planspiel », et mesure :
//   · --texte : TOUT ce qui se lit dans la ville — texte DOM visible (innerText), texte SVG (textContent) et texte PEINT
//               sur un canvas (espion posé sur CanvasRenderingContext2D.fillText/strokeText AVANT l'app) — en ouvrant
//               chaque lieu (× 4 onglets), chaque élément, chaque ligne du catalogue et les cinq questions. Chaque texte est
//               passé aux motifs « développeur » (fichier, clé, identifiant, note de chantier) : la liste des trouvailles.
//   · --cpu   : le temps de script et de rendu (CDP Performance.getMetrics, TaskDuration) sur 10 s, CPU × 4, dans quatre
//               états : ville ouverte et immobile · onglet caché (document.hidden simulé) · ville quittée (autre onglet de
//               « Mein Zwilling ») · prefers-reduced-motion. Plus le nombre d'images demandées (requestAnimationFrame).
//   · --bild  : captures 390 et 1440, clair et sombre (dossier --aus).
//  Usage : node scripts/planspiel-1215/korrektur-messen.mjs [--texte] [--cpu] [--bild] [--groesse 390|1440] [--aus <dir>]
//  Écrit <aus>/messung-<groesse>.json. Aucune écriture : le pont des gestes est remplacé par un témoin qui refuse.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HIER, "../..");
const req = createRequire(path.join(APP, "package.json"));

// ---------------------------------------------------------------- pur (banc vitest)
// Ce qui ne doit jamais se lire à l'écran (audit 4 §3.1) : un fichier, une clé, un identifiant, une note de chantier.
export const DEV_MUSTER = Object.freeze([
  ["fichier", "\\b[\\w./-]+\\.(?:jsx?|mjs|cjs|sql|json|md)\\b"],
  ["ancre de code", "[A-Za-z0-9_]#[A-Za-z_]\\w*"],
  ["clé", "\\b[a-z][a-z0-9]*:[a-z][a-z0-9_]*_\\d{4}\\b|\\b(?:zwilling|concept|hotfix|netz|autopilot|smart|ketten|n3|tagesbericht|app):[a-z_*][\\w*.]*"],
  ["identifiant", "[a-zäöü][a-zäöü0-9]*(?:_[a-zäöü0-9]+)+|\\b[A-Z]{2,}(?:_[A-Z0-9]+)+\\b|\\b[a-z]+[A-Z][A-Za-z0-9]*\\b"],
  ["registre", "\\b(?:E-\\d{3,4}|Z-[A-Z]{3}-\\d{2}|RPC|Inventar)\\b"],
  ["note de dev", "Im Code|Konzept sagt|\\bDatei\\b|Schalter:|Mautschranke|hinter einem Schlüssel|ohne Tür|Draht S\\d+|\\bKorrektur(?:en)? ?\\d|in Arbeit|Noch nicht programmiert|noch nicht programmiert|Kap\\. ?\\d+|App\\.jsx|AssistentFrage|Migration|Manifest|\\bAgent [A-Z]\\b|Prüfstand"],
]);
/** Les trouvailles d'un texte : [[motif, extrait], …] (au plus 3 par motif). */
export function devFunde(text) {
  const s = String(text || ""), out = [];
  for (const [name, m] of DEV_MUSTER) {
    const re = new RegExp(m, "g"); let x, n = 0;
    while ((x = re.exec(s)) && n < 3) { n += 1; out.push([name, s.slice(Math.max(0, x.index - 30), x.index + x[0].length + 30).replace(/\s+/g, " ").trim()]); if (!x[0]) re.lastIndex += 1; }
  }
  return out;
}

// ---------------------------------------------------------------- dans la page
const SPION = `(() => { const T = window.__PK = { canvas: new Set(), raf: 0 };
  for (const f of ["fillText", "strokeText"]) { const o = CanvasRenderingContext2D.prototype[f]; CanvasRenderingContext2D.prototype[f] = function (t) { try { if (T.canvas.size < 20000) T.canvas.add(String(t)); } catch (e) { /* espion */ } return o.apply(this, arguments); }; }
  const r0 = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => { T.raf += 1; return r0(cb); };
  // l'onglet caché, simulé (Chromium sans tête est toujours « visible ») : document.hidden / visibilityState pilotés
  let versteckt = false; T.verstecken = (v) => { versteckt = !!v; document.dispatchEvent(new Event("visibilitychange")); };
  Object.defineProperty(document, "hidden", { configurable: true, get: () => versteckt });
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (versteckt ? "hidden" : "visible") });
  const f0 = window.fetch; T.netz = []; window.fetch = function (i, o) { try { T.netz.push(String((o && o.method) || "GET") + " " + String(typeof i === "string" ? i : (i && i.url) || "").slice(0, 120)); } catch (e) { /* témoin */ } return f0.apply(this, arguments); };
})();`;

export async function oeffnen(browser, basis, { breite, hoehe, profil = "chefin", schema = "dark", reduziert = false }) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: schema, reducedMotion: reduziert ? "reduce" : "no-preference" });
  const fehler = [], raus = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 200)); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1") return r.continue(); raus.push(`${r.request().method()} ${u.origin}`); return r.abort(); });
  await page.addInitScript(SPION);
  await page.goto(`${basis}/?dev=dispo`, { timeout: 180000 });
  const knopf = page.getByRole("button", { name: new RegExp("^" + ({ chefin: "Geschäftsführung", einsatzleiter: "Einsatzleitung" }[profil])) }).first();
  await knopf.waitFor({ timeout: 180000 });
  await page.evaluate(async () => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "concept:planspiel_1215": "an" }); });
  await knopf.click();
  const nav = page.getByRole("button", { name: /^Mein digitaler Zwilling/ }).first(); await nav.waitFor({ timeout: 120000 }); await nav.click();
  await page.waitForSelector('[data-anker="mein-zwilling"], .tb-mz', { timeout: 120000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 });
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 120000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (breite !== 1440 || hoehe !== 900) { await page.setViewportSize({ width: breite, height: hoehe }); await page.evaluate(() => window.dispatchEvent(new Event("resize"))); await page.waitForTimeout(800); }
  await page.evaluate(() => { const A = window.PL_APP; if (A && A.einstellen) A.einstellen.ja = async () => ({ ok: false, satz: "nicht gespeichert" }); });
  return { page, fehler, raus };
}

async function texte(page) {
  return page.evaluate(async () => {
    const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), W = document.querySelector(".ps1215"), B = PL.blatt, bl = document.querySelector(".ps1215 .pl-blatt"), alle = new Set();
    const nimm = () => { alle.add(W.innerText); W.querySelectorAll("svg text, svg title").forEach((t) => alle.add(t.textContent)); };
    nimm();
    for (const o of PL.ORTE()) for (const r of ["was", "passiert", "stellen", "wenn"]) { B.oeffnen(o.id, r); await warte(15); if (r === "stellen") await warte(40); bl.querySelectorAll('[aria-expanded="false"]').forEach((k) => { try { k.click(); } catch (e) { /* zu */ } }); nimm(); }
    for (const id of PL.ids().filter((x) => !PL.ORT.has(x) && PL.info(x))) { PL_SEITE.oeffne(id); nimm(); }
    PL.kat().forEach((z, n) => { PL_SEITE.oeffneZeile(n); nimm(); });
    B.schliessen();
    for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { PL_SEITE.frage(f, true); await warte(40); let g = 0; while (g < 60) { const zu = document.querySelector('.ps1215 .pl-frage [aria-expanded="false"]'); if (!zu) break; zu.click(); g += 1; } nimm(); }
    PL_SEITE.frage(null);
    return { dom: [...alle], canvas: [...window.__PK.canvas] };
  });
}

async function cpu(page, cdp, name, ms = 10000) {
  const m = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const raf0 = await page.evaluate(() => window.__PK.raf); const a = await m(); await page.waitForTimeout(ms); const b = await m(); const raf1 = await page.evaluate(() => window.__PK.raf);
  return { zustand: name, cpuMs: Math.round((b.TaskDuration - a.TaskDuration) * 1000), scriptMs: Math.round((b.ScriptDuration - a.ScriptDuration) * 1000), bilder: raf1 - raf0, ueberMs: ms };
}

async function main() {
  const argv = process.argv.slice(2), hat = (f) => argv.includes(f), wert = (f, d) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : d);
  const groessen = wert("--groesse", null) ? [wert("--groesse")] : ["390", "1440"], AUS = wert("--aus", fs.mkdtempSync(path.join(os.tmpdir(), "pk-")));
  fs.mkdirSync(AUS, { recursive: true });
  const { chromium } = req("playwright"); const { createServer } = await import(req.resolve("vite"));
  const server = await createServer({ root: APP, configFile: path.join(APP, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false, watch: { ignored: ["**/*"] } } });
  await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await chromium.launch();
  try {
    for (const g of groessen) {
      const [breite, hoehe] = g === "390" ? [390, 844] : [1440, 900]; const R = { groesse: g };
      if (hat("--texte")) {
        const { page, fehler, raus } = await oeffnen(browser, basis, { breite, hoehe });
        const t = await texte(page); const funde = {};
        for (const [quelle, l] of [["dom", t.dom], ["canvas", t.canvas]]) for (const s of l) for (const [m, x] of devFunde(s)) { const k = `${quelle} · ${m}`; funde[k] = funde[k] || new Set(); if (funde[k].size < 40) funde[k].add(x); }
        R.texte = { domTexte: t.dom.length, canvasTexte: t.canvas.length, funde: Object.fromEntries(Object.entries(funde).map(([k, v]) => [k, [...v]])), zahl: Object.fromEntries(Object.entries(funde).map(([k, v]) => [k, v.size])), fehler, raus };
        fs.writeFileSync(path.join(AUS, `texte-${g}.txt`), [...t.dom, "=== canvas ===", ...t.canvas].join("\n----\n"));
        await page.close();
      }
      if (hat("--cpu")) {
        R.cpu = [];
        { const { page, fehler, raus } = await oeffnen(browser, basis, { breite, hoehe }); const cdp = await page.context().newCDPSession(page); await cdp.send("Performance.enable"); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          R.cpu.push(await cpu(page, cdp, "ville juste ouverte (10 premières s)"));
          await page.waitForTimeout(4000);
          R.cpu.push(await cpu(page, cdp, "ville ouverte, immobile (après 14 s sans geste)"));
          await page.evaluate(() => window.__PK.verstecken(true)); await page.waitForTimeout(500); R.cpu.push(await cpu(page, cdp, "onglet caché")); await page.evaluate(() => window.__PK.verstecken(false)); await page.waitForTimeout(1500);
          R.cpu.push(await cpu(page, cdp, "ville de retour (onglet visible)"));
          const weg = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-geste^="planspiel-reiter"]')].find((x) => x.dataset.geste !== "planspiel-reiter-planspiel"); if (b) { b.click(); return b.dataset.geste; } return null; });
          await page.waitForTimeout(1500); R.cpu.push({ ...(await cpu(page, cdp, "ville quittée")), weg, laeuft: await page.evaluate(() => !!window.PL_LAEUFT) });
          R.cpuFehler = fehler; R.cpuRaus = raus; await page.close(); }
        { const { page } = await oeffnen(browser, basis, { breite, hoehe, reduziert: true }); const cdp = await page.context().newCDPSession(page); await cdp.send("Performance.enable"); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          await page.waitForTimeout(2000); R.cpu.push(await cpu(page, cdp, "prefers-reduced-motion")); await page.close(); }
      }
      if (hat("--bild")) {
        R.bilder = [];
        for (const schema of ["light", "dark"]) { const { page } = await oeffnen(browser, basis, { breite, hoehe, schema }); await page.waitForTimeout(1500); const f = `planspiel-${g}-${schema === "light" ? "hell" : "dunkel"}.png`; await page.screenshot({ path: path.join(AUS, f) }); R.bilder.push(f); await page.close(); }
      }
      fs.writeFileSync(path.join(AUS, `messung-${g}.json`), JSON.stringify(R, null, 1));
      console.log(JSON.stringify({ groesse: g, zahl: R.texte && R.texte.zahl, cpu: R.cpu }, null, 1));
    }
  } finally { await browser.close(); await server.close(); }
  console.log("aus:", AUS);
}
const direkt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direkt) main().catch((e) => { console.error(e); process.exit(2); });
