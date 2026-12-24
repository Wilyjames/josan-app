// ============================================================
//  C2-LANGSAM-C1 (F42, compte 2, 19.12.2026) — l'outil F17 (../c2-langsam-1219/_langsam.js) étendu aux écrans du compte 1.
//  Mêmes conditions que F17 : Fast 3G de Chrome DevTools (562,5 ms, 180 000 o/s), CPU ×4, téléphone 390 × 844 tactile,
//  cache coupé, tout https et tout hôte à point bloqués par CDP. Ce qui s'ajoute :
//   - l'écran est assemblé AVEC ses morceaux paresseux (ESM, code découpé comme Vite) : les `import()` deviennent de vraies
//     requêtes, comptées au premier affichage ET pendant les gestes ;
//   - « interactif » (TTI simplifié) : la fin de la dernière tâche longue (> 50 ms, PerformanceObserver « longtask »)
//     suivie de 2 s sans tâche longue, au plus tôt l'instant « angezeigt » ;
//   - la durée de chaque geste principal : du clic (ou de la saisie) à l'état attendu, deux images comprises ;
//   - les requêtes en double (même adresse demandée deux fois) et les appels de données en double (même nom, mêmes
//     arguments) relevés par les scènes dans window.__aufrufe.
//  Données INVENTÉES, aucun serveur réel : seul localhost:<port> répond.
// ============================================================
import http from "node:http";
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { FAST_3G, CPU_BREMSE, TELEFON } from "../c2-langsam-1219/_langsam.js";

export { FAST_3G, CPU_BREMSE, TELEFON };
const WURZEL = process.cwd().split("\\").join("/");
const DEFINE = { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' };

/** Assemble une scène en ESM découpé et minifié. `quelle` : code (imports « src/… ») ; ou `datei` : un fichier de scène existant.
 *  Rend { dateien: { "/app.js": code, "/<morceau>.js": code, … }, fehler }. */
export async function szeneBauenGeteilt({ quelle = null, datei = null, minify = true }) {
  // Une scène-fichier pose elle-même la feuille globale (styles.js) en <style> : comme dans l'app, où cette feuille est
  // déjà là, elle est servie ici en /stil.css et retirée du script de la scène (sinon le JS de l'écran la compterait).
  const szeneOhneCss = datei ? path.resolve(datei) : null;
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-langsam-c1-"));
  const eingang = datei ? path.resolve(datei) : path.join(dir, "eingang.jsx");
  if (!datei) fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${WURZEL}/src/`).replace(/import\("src\//g, `import("${WURZEL}/src/`));
  try {
    const b = await rolldown({
      input: { app: eingang },
      transform: { jsx: "react-jsx", define: DEFINE },
      plugins: [{ name: "langsam-c1-szene-ohne-css",
        transform(code, id) { return id === szeneOhneCss ? code.replace(/^import \{ css \} from "[./]+\/styles\.js";$/m, 'const css = "";') : null; } },
      { name: "langsam-c1-leer",
        resolveId(id) { return /\?(url|raw|worker|inline)(&|$)/.test(id) ? "\0leer:" + id : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const out = await b.generate({ format: "esm", minify, entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" });
    const dateien = {}, inhalt = {}, imp = {};
    for (const o of out.output) if (o.type === "chunk") { dateien["/" + o.fileName] = o.code; imp[o.fileName] = o.imports || [];
      inhalt["/" + o.fileName] = Object.entries(o.modules).map(([k, v]) => [k.replace(WURZEL + "/", ""), Math.round(v.renderedLength / 1024)]).sort((a, b) => b[1] - a[1]).slice(0, 4); }
    // Comme Vite en production : les morceaux importés STATIQUEMENT par l'entrée (fermeture transitive) sont annoncés en
    // <link rel="modulepreload"> et partent ensemble, sans cascade d'allers-retours.
    const vorladen = []; const zu = ["app.js"];
    while (zu.length) { for (const d of imp[zu.shift()] || []) if (!vorladen.includes("/" + d)) { vorladen.push("/" + d); zu.push(d); } }
    return { dateien, inhalt, vorladen, fehler: false };
  } catch (e) {
    return { dateien: {}, fehler: String((e && e.message) || e).split("\n")[0] };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** Serveur local : « / » (page), « /stil.css », chaque morceau JS ; gzip ; chaque requête notée (adresse, octets). */
export async function serverStartenGeteilt({ css, dateien, vorladen = [] }) {
  const links = vorladen.map((d) => `<link rel="modulepreload" href="${d}">`).join("");
  const seite = `<!doctype html><html lang="de" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/stil.css">${links}</head><body><div id="wurzel"></div><div id="root"></div><script type="module" src="/app.js"></script></body></html>`;
  // « /warm » : la même page SANS le script de l'écran (l'app est déjà ouverte, la feuille globale est là) — comme F17.
  const alle = { "/": ["text/html; charset=utf-8", seite], "/warm": ["text/html; charset=utf-8", seite.replace('<script type="module" src="/app.js"></script>', "").replace(links, "")], "/stil.css": ["text/css; charset=utf-8", css],
    ...Object.fromEntries(Object.entries(dateien).map(([k, v]) => [k, ["text/javascript; charset=utf-8", v]])) };
  const gz = Object.fromEntries(Object.entries(alle).map(([k, [t, v]]) => [k, [t, zlib.gzipSync(Buffer.from(v, "utf8"), { level: 9 })]]));
  const log = [];
  const s = http.createServer((q, a) => { const p = q.url.split("?")[0]; const d = gz[p]; log.push(p);
    if (!d) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { "content-type": d[0], "content-encoding": "gzip", "cache-control": "no-store", "content-length": d[1].length }); a.end(d[1]); });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const url = `http://localhost:${s.address().port}`;
  const js_ko = Math.round(Object.entries(gz).filter(([k]) => k.endsWith(".js")).reduce((n, [, v]) => n + v[1].length, 0) / 102.4) / 10;
  return { url, log, vorladen, js_ko_gesamt: js_ko, groesse: Object.fromEntries(Object.entries(gz).map(([k, v]) => [k, v[1].length])), zu: () => new Promise((r) => s.close(r)) };
}

// Posé avant tout script : tâches longues, instant d'affichage (premier élément `ziel` présent + deux images).
const VORLAUF = `(() => { window.__lange = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lange.push([e.startTime, e.startTime + e.duration]); })
  .observe({ type: "longtask", buffered: true }); } catch (e) {}
  window.__aufrufe = [];
  const ziel = new URLSearchParams(location.search).get("__ziel");
  if (ziel) { const pruefen = () => { if (window.__angezeigt == null && document.querySelector(ziel)) { window.__angezeigt = -1;
      requestAnimationFrame(() => requestAnimationFrame(() => { window.__angezeigt = performance.now(); })); return true; } return false; };
    const mo = new MutationObserver(() => { if (pruefen()) mo.disconnect(); });
    mo.observe(document, { childList: true, subtree: true, attributes: true }); } })();`;

/** Charge la scène froide (cache coupé) sous Fast 3G + CPU ×4. `ziel` : sélecteur de « l'écran est affiché ».
 *  Rend { page, ctx, cdp, mass, bremsen(), loesen() }. */
export async function langsamLadenC1(browser, url, { ziel, suche = "", warm = false, vorladen = [] }) {
  const ctx = await browser.newContext({ viewport: { width: TELEFON.breite, height: TELEFON.hoehe }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: "block" });
  await ctx.addInitScript({ content: VORLAUF });
  const page = await ctx.newPage();
  const fremd = [], fehler = [], anfragen = [];
  page.on("request", (q) => { const u = q.url(); if (/^https?:/.test(u)) { if (!u.startsWith(url)) fremd.push(u); else anfragen.push(u.slice(url.length).split("?")[0] || "/"); } });
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource: net::ERR_BLOCKED/.test(m.text())) fehler.push("console: " + m.text().slice(0, 160)); });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setBlockedURLs", { urls: ["https://*", "http://*.*/*"] });
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const bremsen = async () => { await cdp.send("Network.emulateNetworkConditions", FAST_3G); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_BREMSE }); };
  const loesen = async () => { await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); };
  const sp = new URLSearchParams(suche); sp.set("__ziel", ziel);
  let start = 0;
  if (warm) {
    // app ouverte : page et feuille globale chargées SANS frein, puis le frein, puis le script de l'écran (seul le code de
    // l'écran passe par le réseau lent) — même définition que F17.
    await page.goto(`${url}/warm?${sp}`, { waitUntil: "load", timeout: 180000 });
    await bremsen();
    start = await page.evaluate((vl) => { const t = performance.now(); window.__start = t;
      for (const d of vl) { const l = document.createElement("link"); l.rel = "modulepreload"; l.href = d; document.head.appendChild(l); }
      const sk = document.createElement("script"); sk.type = "module"; sk.src = "/app.js"; document.body.appendChild(sk); return t; }, vorladen);
  } else {
    await bremsen();
    await page.goto(`${url}/?${sp}`, { waitUntil: "commit", timeout: 180000 });
  }
  // interactif : 2 s sans tâche longue (au plus 30 s d'attente)
  const mass = await page.evaluate(async () => {
    const t0 = performance.now();
    for (;;) { const l = window.__lange; const fin = l.length ? Math.max(...l.map((x) => x[1])) : 0; const jetzt = performance.now();
      if (jetzt - Math.max(fin, window.__angezeigt) >= 2000 || jetzt - t0 > 30000) break; await new Promise((r) => setTimeout(r, 200)); }
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    const fin = window.__lange.length ? Math.max(...window.__lange.map((x) => x[1])) : 0;
    const S = window.__start || 0;
    const res = performance.getEntriesByType("resource").filter((e) => e.startTime >= S); const nav = performance.getEntriesByType("navigation")[0];
    const js = res.filter((e) => /\.js$/.test(new URL(e.name).pathname));
    const lang = window.__lange.filter((x) => x[0] >= S);
    return { fcp_ms: fcp && !S ? Math.round(fcp.startTime) : null, angezeigt_ms: Math.round(window.__angezeigt - S), interaktiv_ms: Math.round(Math.max(window.__angezeigt, fin) - S),
      lange_aufgaben: lang.length, lange_ms: Math.round(lang.reduce((s, x) => s + (x[1] - x[0]), 0)),
      js_ko: Math.round(js.reduce((s, e) => s + (e.transferSize || 0), 0) / 102.4) / 10, js_dateien: js.length,
      js_groesste: js.map((e) => [new URL(e.name).pathname, Math.round((e.transferSize || 0) / 102.4) / 10]).sort((a, b) => b[1] - a[1]).slice(0, 8),
      ko_gesamt: Math.round((res.reduce((s, e) => s + (e.transferSize || 0), 0) + ((!S && nav && nav.transferSize) || 0)) / 102.4) / 10 };
  });
  page.fehler = fehler; page.fremd = fremd; page.anfragen = anfragen;
  return { page, ctx, cdp, mass, bremsen, loesen };
}

/** Mesure un geste sous frein : `tun(page)` (clic, saisie…) puis `fertig` (fonction de page) vraie, deux images comprises.
 *  Rend { ms, js_ko } (JS chargé pendant le geste). */
export async function gesteMessen(page, { vorher = null, tun, fertig, arg = null, timeout = 120000 }) {
  if (vorher) await vorher(page);
  const t0 = await page.evaluate(() => { window.__gesteStart = performance.now(); window.__gesteRes = performance.getEntriesByType("resource").length; return window.__gesteStart; });
  await tun(page);
  await page.waitForFunction(fertig, arg, { timeout, polling: "raf" });
  return page.evaluate((t0) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const neu = performance.getEntriesByType("resource").slice(window.__gesteRes).filter((e) => /\.js$/.test(new URL(e.name).pathname));
    r({ ms: Math.round(performance.now() - t0), js_ko: Math.round(neu.reduce((s, e) => s + (e.transferSize || 0), 0) / 102.4) / 10, js_dateien: neu.length,
      js_groesste: neu.map((e) => [new URL(e.name).pathname, Math.round((e.transferSize || 0) / 102.4) / 10]).sort((a, b) => b[1] - a[1]).slice(0, 5) });
  }))), t0);
}

/** Requêtes en double (adresses demandées plus d'une fois) et appels de données en double (window.__aufrufe). */
export async function doppelte(page) {
  const zaehl = (l) => Object.entries(l.reduce((m, x) => { m[x] = (m[x] || 0) + 1; return m; }, {})).filter(([, n]) => n > 1).map(([k, n]) => `${k} ×${n}`);
  const aufrufe = await page.evaluate(() => (window.__aufrufe || []).slice());
  return { anfragen: zaehl(page.anfragen), daten: zaehl(aufrufe) };
}

/** Le relevé d'un appel de données dans une scène (à coller dans le code de scène). */
export const AUFRUF_HELFER = `const __auf = (name, a) => { try { window.__aufrufe.push(name + " " + JSON.stringify(a ?? null)); } catch (e) { window.__aufrufe.push(name); } };`;
