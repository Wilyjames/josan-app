// ============================================================
//  C2-LANGSAM (F17, compte 2, 19.12.2026) — l'outil du banc « connexion lente + une main ».
//  Chaque écran est assemblé SEUL (rolldown, minifié par oxc, servi gzip, comme dist/), puis chargé dans Chromium par
//  un petit serveur local (localhost, port libre) : la page, la feuille de style et le script sont trois requêtes
//  réelles, freinées par CDP (Network.emulateNetworkConditions, profil « Fast 3G » de Chrome DevTools : 562,5 ms
//  d'aller-retour, 180 000 o/s descendant, 84 375 o/s montant ; cache coupé) et le processeur ralenti ×4 (téléphone
//  moyen). Téléphone 390 × 844, tactile.
//  Mesures (ms, depuis le début de la navigation) : premier affichage (FCP) et « angezeigt » = l'écran a rendu son
//  contenu (le script de scène pose window.__angezeigt après deux images). Ko transférés.
//  Zone du pouce : une main, téléphone 390 × 844 — la moitié basse de l'écran et un peu plus (y ≥ 40 % de la hauteur).
//  Un élément fixe/collant y est s'il y est posé ; un élément du flux y est s'il peut y être amené en faisant défiler
//  (son centre est sous les 40 % du haut du DOCUMENT). Chaque cible (button, a[href], summary, [role=button], input,
//  [tabindex=0]) de la zone doit mesurer ≥ 2.75rem (44 CSS-px) en hauteur ET en largeur ; seule exception : le lien
//  dans une phrase (WCAG 2.5.8, « inline »).
//  Hors réseau : toute requête https ou vers un hôte à point est bloquée par CDP, et toute requête hors du serveur local comptée.
// ============================================================
import http from "node:http";
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { minifySync } from "rolldown/experimental";
import { einSkript } from "../mod-gemeinsam-1111/_chromium.js";

export const FAST_3G = Object.freeze({ offline: false, latency: 562.5, downloadThroughput: 180000, uploadThroughput: 84375 });
export const CPU_BREMSE = 4;
export const TELEFON = Object.freeze({ breite: 390, hoehe: 844 });
export const DAUMEN_AB = 0.4;        // la zone du pouce commence à 40 % de la hauteur de l'écran
export const ZIEL_REM = 2.75;        // 44 CSS-px

// I168 (19.12) : rolldown lit les fichiers en NATIF (le surveillant paie-garde.wache.mjs ne le voit pas). Toute cible résolue
// qui est un fichier de PAIE (règle PAIE_REGEL du surveillant, scripts/paie-garde.mjs) est remplacée par une souche, AVANT
// toute lecture : les noms d'export sont ceux relevés chez les importeurs (BUEHNE-KERN.md) ; les autres sont des « shims »
// (shimMissingExports, undefined). `paie` (tableau) reçoit le nom de chaque fichier coupé : preuve, jamais un contenu.
export const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const PAIE_SOUCHE = {
  "src/lib/lohnKontoProfile.js": 'export const kontoProfile = (d) => [String(d == null ? "" : d)]; export const istLohnRecht = () => false;',
  "src/lib/lohnEntscheide1111.js": 'export const lohnEntscheidAn = () => false; export const LOHN_ENTSCHEIDE_SCHALTER = ""; export const lohnEntscheideQuelle = () => {};',
  "src/modules/lohn/lohnGruppeQuelle.js": "export const lohnGruppeQuelleSetzen = () => {};",
  "src/styles/refonte/lohn.js": 'export const REFONTE_LOHN_CSS = "";',
  // V2 Lage (stundenKette → wocheMessenVoll) : semaine sans Einsatz ; noms relevés chez les importeurs (git grep, PAIE_AUSSCHLUSS)
  "src/lib/woche.js": "export const weekEinsaetze = () => []; export const allEinsaetze = () => [];",
};
export function paieHorsScene(paie = []) {
  return { name: "paie-hors-scene",
    async resolveId(src, von, extra) {
      if (!von || src.startsWith("\0")) return null;
      const r = await this.resolve(src, von, { ...extra, skipSelf: true });
      if (!r || r.external || !PAIE_REGEL.test(String(r.id).split("\\").join("/"))) return null;
      const name = path.relative(process.cwd(), String(r.id)).split("\\").join("/");
      paie.push(name);
      return { id: `\0paie:${name}`, moduleSideEffects: false };
    },
    load(id) { return id.startsWith("\0paie:") ? { code: PAIE_SOUCHE[id.slice(6)] || "export {};", moduleType: "js" } : null; } };
}

/** Assemble une scène (module source, imports « src/… ») en un script minifié. Comme dans l'app (morceaux paresseux de
 *  Vite), les `import()` DYNAMIQUES restent hors du paquet : ils ne se chargent qu'au geste, jamais au premier affichage
 *  (même règle que le banc v2/ansicht/__tests__/ecrans-172-1217-chromium.test.js). Rend { skript, roh_ko, fehler }. */
export async function szeneBauen(quelle, paie = []) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-langsam-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const roh = await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      shimMissingExports: true,
      plugins: [paieHorsScene(paie), ...zusatz, { name: "langsam-leer",
        resolveId(id, _von, extra) { if (/\?(url|raw|worker|inline)(&|$)/.test(id)) return "\0leer:" + id; return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
    const m = minifySync("szene.js", roh, { compress: true, mangle: true });
    return { skript: m.code || roh, fehler: false };
  } catch (e) {
    return { skript: "", fehler: String((e && e.message) || e).split("\n")[0] };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** Le serveur local : « / » (page), « /stil.css », « /app.js », gzip. Rend { url, zu() }. */
export async function serverStarten({ css, skript }) {
  const seite = `<!doctype html><html lang="de" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/stil.css"></head><body><div id="wurzel"></div><script src="/app.js"></script></body></html>`;
  // « /warm » : la même page SANS le script de l'écran (la feuille globale d'abord, comme l'app qui tourne déjà).
  const warmSeite = seite.replace('<script src="/app.js"></script>', "");
  const dateien = { "/": ["text/html; charset=utf-8", seite], "/warm": ["text/html; charset=utf-8", warmSeite], "/stil.css": ["text/css; charset=utf-8", css], "/app.js": ["text/javascript; charset=utf-8", skript] };
  const gz = Object.fromEntries(Object.entries(dateien).map(([k, [t, v]]) => [k, [t, zlib.gzipSync(Buffer.from(v, "utf8"), { level: 9 })]]));
  const s = http.createServer((q, a) => { const d = gz[q.url.split("?")[0]]; if (!d) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { "content-type": d[0], "content-encoding": "gzip", "cache-control": "no-store", "content-length": d[1].length }); a.end(d[1]); });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  // « localhost » (sans point) : la page le joint ; tout hôte avec un point, et tout https, est bloqué (langsamLaden).
  const url = `http://localhost:${s.address().port}`;
  return { url, groesse: Object.fromEntries(Object.entries(gz).map(([k, v]) => [k, v[1].length])), zu: () => new Promise((r) => s.close(r)) };
}

/** Charge l'écran sous Fast 3G + CPU ×4 au téléphone. Rend { page, ctx, mass } ; mass en ms et Ko.
 *  `warm` = false : cache froid, la feuille globale ET le code de l'écran passent par le réseau lent (premier lancement).
 *  `warm` = true  : app déjà ouverte — la page et la feuille globale se chargent SANS frein, puis le frein se pose et le
 *  script de l'écran est inséré ; le temps court de l'insertion à l'affichage (seul le code de l'écran passe par le réseau
 *  lent). */
export async function langsamLaden(browser, url, { warten = "#wurzel *", warm = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: TELEFON.breite, height: TELEFON.hoehe }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: "block" });
  const fremd = [];
  const page = await ctx.newPage();
  page.on("request", (q) => { const u = q.url(); if (/^https?:/.test(u) && !u.startsWith(url)) fremd.push(u); });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  // Hors réseau SANS interception Playwright (ctx.route couperait le cache HTTP, donc la mesure « app ouverte ») :
  // CDP bloque tout https et tout hôte à point (127.0.0.1 compris) ; seul « localhost:port » passe.
  await cdp.send("Network.setBlockedURLs", { urls: ["https://*", "http://*.*/*"] });
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  let start = 0;
  if (warm) {
    await page.goto(`${url}/warm`, { waitUntil: "load", timeout: 120000 });
    await cdp.send("Network.emulateNetworkConditions", FAST_3G);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_BREMSE });
    start = await page.evaluate(() => { const t = performance.now(); const sk = document.createElement("script"); sk.src = "/app.js"; document.body.appendChild(sk); return t; });
  } else {
    await cdp.send("Network.emulateNetworkConditions", FAST_3G);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_BREMSE });
    await page.goto(`${url}/`, { waitUntil: "commit", timeout: 120000 });
  }
  await page.waitForFunction(() => typeof window.__angezeigt === "number" || !!window.__buendelFehler, null, { timeout: 120000, polling: 50 });
  await page.waitForSelector(warten, { timeout: 30000 });
  const mass = await page.evaluate(({ start, warm }) => {
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    const res = performance.getEntriesByType("resource").filter((e) => !warm || e.startTime >= start); const nav = performance.getEntriesByType("navigation")[0];
    const ko = (res.reduce((s, e) => s + (e.transferSize || 0), 0) + ((!warm && nav && nav.transferSize) || 0)) / 1024;
    return { angezeigt_ms: Math.round(window.__angezeigt - start), fcp_ms: fcp && !warm ? Math.round(fcp.startTime) : null, ko: Math.round(ko * 10) / 10, buendelFehler: window.__buendelFehler || null };
  }, { start, warm });
  // Le frein tombe pour les mesures de géométrie (elles ne dépendent pas du réseau).
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  page.fehler = fehler; page.fremd = fremd;
  return { page, ctx, mass };
}

/** Les cibles de la zone du pouce plus petites que 2.75rem. Rend une liste lisible (vide = conforme) et le compte. */
export async function daumenPruefen(page, { wurzel = "body" } = {}) {
  return page.evaluate(({ wurzel, ab, zielRem }) => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const min = zielRem * rem - 0.5;
    const H = window.innerHeight; const grenze = H * ab;
    const z = document.querySelector(wurzel); if (!z) return { fehler: [`zone absente : ${wurzel}`], geprueft: 0, ausserhalb: 0 };
    const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest("[aria-hidden=true],[inert]"); };
    const fest = (el) => { for (let n = el; n && n !== document.body; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === "fixed" || p === "sticky") return true; } return false; };
    const imSatz = (el) => el.tagName === "A" && el.parentElement && /^(P|SPAN|LI|SMALL|EM|B|STRONG|LABEL|TD)$/.test(el.parentElement.tagName)
      && (el.parentElement.textContent || "").trim().length > (el.textContent || "").trim().length + 8;
    const name = (el) => { const k = (el.getAttribute("data-anker") || el.className || "").toString().split(" ")[0]; return `${el.tagName.toLowerCase()}${k ? "." + k : ""} « ${((el.getAttribute("aria-label") || el.innerText || el.value || "").trim().replace(/\s+/g, " ")).slice(0, 36)} »`; };
    const fehler = []; let geprueft = 0, ausserhalb = 0;
    const ziele = z.querySelectorAll('button,a[href],summary,[role=button],input:not([type=hidden]),[tabindex="0"]');
    for (const el of ziele) {
      if (!sichtbar(el) || imSatz(el)) continue;
      const r = el.getBoundingClientRect();
      const mitte = (r.top + r.bottom) / 2 + (fest(el) ? 0 : window.scrollY);
      if (mitte < grenze) { ausserhalb++; continue; }
      geprueft++;
      if (r.height < min || r.width < min) fehler.push(`${name(el)} : ${(r.width / rem).toFixed(2)} × ${(r.height / rem).toFixed(2)} rem`);
    }
    return { fehler, geprueft, ausserhalb };
  }, { wurzel, ab: DAUMEN_AB, zielRem: ZIEL_REM });
}

/** Ligne de rapport. */
export const zeile = (name, kalt, warm, d) => `${name.padEnd(18)} froid ${String(kalt.angezeigt_ms).padStart(5)} ms (${String(kalt.ko).padStart(6)} Ko) · app ouverte ${String(warm.angezeigt_ms).padStart(5)} ms (${String(warm.ko).padStart(6)} Ko) · pouce ${d.geprueft - d.fehler.length}/${d.geprueft} ≥ 2.75rem`;

/** Le pied commun d'une scène : rendre, puis noter l'instant d'affichage après deux images. */
export const ANZEIGE_FUSS = `
const __w = document.getElementById("wurzel");
createRoot(__w).render(__szene());
requestAnimationFrame(() => requestAnimationFrame(() => { window.__angezeigt = performance.now(); }));
`;
