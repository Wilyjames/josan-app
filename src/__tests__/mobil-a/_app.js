// ============================================================
//  MOBIL-A (30.11.2026) — l'outil commun des bancs Chromium de ce lot.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  Les bancs jugent l'app VRAIE (serveur vite de ce dépôt, monde de démonstration `?demo=…`, aucune donnée réelle),
//  au doigt (isMobile + hasTouch), aux largeurs de téléphone du diagnostic (320, 360, 375, 390, 412).
//  Tout appel hors 127.0.0.1 est coupé et compté. Le serveur ne surveille aucun fichier (pas de watcher :
//  la machine des bancs en manque, ENOSPC relevé au diagnostic).
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const TELEFONE = { se320: [320, 568], and360: [360, 800], se375: [375, 667], ip14: [390, 844], and412: [412, 915] };

/** Démarre vite + Chromium ; rend { basis, browser, fremd, zu() }. */
export async function starten() {
  const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false, watch: null }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await chromium.launch({ args: ["--disable-dev-shm-usage", "--disable-gpu"] });
  const fremd = [];
  const zu = async () => { if (browser) await browser.close(); if (server) await server.close(); };
  return { basis, browser, fremd, zu };
}

/** Une page au doigt à la taille donnée. */
export async function seite(app, [w, h]) {
  const ctx = await app.browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.route(/.*/, (r) => {
    let u; try { u = new URL(r.request().url()); } catch { return r.abort(); }
    if (u.hostname === "127.0.0.1" || /^(data|blob):/.test(u.protocol)) return r.continue();
    app.fremd.push(u.href); return r.abort();
  });
  const p = await ctx.newPage();
  p.fehler = [];
  p.on("pageerror", (e) => p.fehler.push(String((e && e.message) || e).slice(0, 200)));
  return p;
}

export async function bereit(p) {
  await p.waitForFunction(() => !/Wird geladen|Lädt …|Lädt\.\.\./.test(document.body.innerText.slice(0, 4000)), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(700);
}

/** L'app du Mitarbeiter (démo, personne inventée de demoData). */
export async function maOeffnen(app, p) {
  await p.goto(app.basis + "/?demo=ma&mid=enno-sandmark", { waitUntil: "load", timeout: 300000 });
  await p.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 300000 });
  await bereit(p);
}
export async function maTab(p, id) {
  await p.evaluate((a) => { const e = document.querySelector(`[data-anker="${a}"]`); if (e) e.click(); }, id);
  await bereit(p);
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
}

/** Le bureau, dans un rôle de la démo (`?demo=dispo`). */
export async function rolleOeffnen(app, p, rolle) {
  await p.goto(app.basis + "/?demo=dispo", { waitUntil: "load", timeout: 300000 });
  await p.getByText(rolle, { exact: true }).first().click({ timeout: 300000 });
  await p.waitForSelector(".side [data-view]", { state: "attached", timeout: 300000 });
  await bereit(p);
}
export async function sicht(p, v) {
  await p.evaluate((v) => { const b = document.querySelector(`.mobbar [data-view="${v}"]`) || document.querySelector(`.side [data-view="${v}"]`) || document.querySelector(`[data-view="${v}"]`); if (b) b.click(); }, v);
  await bereit(p);
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
}

/** Change la taille sans recharger (les mêmes données, une autre largeur). */
export async function groesse(p, [w, h]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400); }

/**
 * La zone qu'un doigt touche vraiment : le plus grand disque centré sur l'élément (diamètre ≤ `seite` px) dont chaque
 * point visé rend l'élément lui-même (pseudo-éléments compris) — un coin de carré qui mord sur le bouton voisin ne
 * compte pas, le doigt est rond. Rend { seite, rect, an } : le diamètre, la taille visible, et où ça s'arrête.
 * À évaluer dans la page.
 */
export const TREFFER = (el, seite = 44) => {
  el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const meins = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); };
  let halb = 0, an = null;
  for (let d = 1; d <= seite / 2; d++) {
    const q = d - 0.5, w = q * Math.SQRT1_2;   // le disque du doigt : 8 directions, rayon d
    const pts = [[cx - w, cy - w], [cx + w, cy - w], [cx - w, cy + w], [cx + w, cy + w], [cx, cy - q], [cx, cy + q], [cx - q, cy], [cx + q, cy]];
    const f = pts.find(([x, y]) => !meins(x, y));
    if (f) { const h = document.elementFromPoint(f[0], f[1]); an = `${Math.round(f[0] - cx)},${Math.round(f[1] - cy)} → ${h ? h.tagName.toLowerCase() + "." + String(h.className).split(" ")[0] : "dehors"}`; break; }
    halb = d;
  }
  return { seite: halb * 2, rect: [Math.round(r.width), Math.round(r.height)], an };
};
