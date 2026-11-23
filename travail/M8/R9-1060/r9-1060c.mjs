// R9 n°1060 (M8.h2) : node r9-1060.mjs <arbre 007d46ec30> <sortie.json> <carte-prod-g7a-plus5.json>
import fs from "node:fs"; import crypto from "node:crypto";
const [W, OUT, CARTE] = process.argv.slice(2);
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res = { carteCles: Object.keys(prod).length, prealables: {}, cles: {} };
const ERLAUBT = /^(josan:navigation|spiegel:|spiegelstand:|lswt-|app:modulnav:|josan:ui)/;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
async function seite(w, h, profil, karte, view) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const fehler = [], extern = [], warn = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140)));
  page.on("console", (m) => { if (m.type() === "warning" && /FG|fahrgemeinschaft|unlesbar/i.test(m.text())) warn.push(m.text().slice(0, 140)); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); extern.push(u.pathname); return r.abort(); });
  await page.addInitScript(() => { window.__schreib = []; window.__mess = false; const set = Storage.prototype.setItem, rm = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { if (window.__mess) window.__schreib.push(k); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (window.__mess) window.__schreib.push(k); return rm.call(this, k); }; });
  await page.goto(basis + "/?demo=dispo"); await page.waitForTimeout(6000);
  await page.evaluate(async (karte) => { (await import("/src/data/backendFlag.js"))._readFromFuerBank(karte); }, karte);
  if (profil) { await page.getByText(profil, { exact: true }).first().click(); await page.waitForTimeout(5000); }
  if (view) { await page.evaluate((v) => { history.pushState({ josanOrt: "/" + v }, "", "/" + v + "?demo=dispo"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + v } })); }, view); await page.waitForTimeout(4000); }
  return { ctx, page, fehler, extern, warn };
}
const memSnap = (page) => page.evaluate(async () => { const S = await import("/src/lib/storage.js"); return JSON.stringify(Object.keys(S.MEM).sort().map((k) => [k, S.MEM[k]])); });
const memDiff = (a, b) => { const A = new Map(JSON.parse(a)), B = new Map(JSON.parse(b)); return [...new Set([...A.keys(), ...B.keys()])].filter((k) => JSON.stringify(A.get(k)) !== JSON.stringify(B.get(k))); };
const lsW = async (page) => [...new Set(await page.evaluate(() => window.__schreib))].filter((k) => !ERLAUBT.test(k));
const modi = (k) => [["AUS", prod], ["AN", { ...prod, [k]: "an" }]];
const GR = [[2560, 1080], [390, 844]];
for (const k of ["ln:anmahnen_bestaetigen_1122", "rechte:matrix_sicher_1122", "planung:schreiben_eine_in_flug_1122", "fahrgemeinschaft:keine_schreibung_ohne_lesung_1122", "ics:alt_uid_bereinigung_1122"]) res.prealables[k] = prod[k] === undefined ? "absente (AUS)" : prod[k];

{ const K = "ln:anmahnen_bestaetigen_1122"; const out = {};
  const { ctx, page } = await seite(390, 844, "LN-Management", { ...prod, [K]: "an" }, "ln");
  const val = () => page.evaluate(async () => { const S = await import("/src/lib/storage.js"); return JSON.stringify(S.MEM["state:aufgabenerinnerung"] ?? null); });
  const v0 = await val(); const m0 = await memSnap(page);
  await page.waitForTimeout(2500); out.ohneKlick = memDiff(m0, await memSnap(page));
  const m1 = await memSnap(page); const v2 = await val(); out.vor = v2.slice(0, 300);
  await page.locator("button.btn-dark", { hasText: "Fehlende anmahnen" }).first().click(); await page.waitForTimeout(1500);
  out.nachKlickVorAntwort = memDiff(m1, await memSnap(page));
  await page.getByRole("button", { name: "Abbrechen" }).first().click(); await page.waitForTimeout(1500);
  out.nachAbbrechen = memDiff(m1, await memSnap(page)); out.wertNachAbbrechen = { vorher: v2.slice(0, 200), nachher: (await val()).slice(0, 200) };
  console.log(JSON.stringify(out)); await ctx.close(); }
await browser.close(); await server.close(); process.exit(0);
