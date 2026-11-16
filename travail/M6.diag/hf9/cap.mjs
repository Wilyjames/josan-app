// usage : node cap.mjs <racine> <sortie.png> <largeur> <hell|dunkel> [cles,an,separees,par,virgule]
// Les clés passent par le VRAI lecteur (backendFlag._readFromFuerBank, importé dans la page de dev).
import { createRequire } from "node:module";
const [, , ROOT, OUT, W, THEME, KEYS = ""] = process.argv;
const req = createRequire(ROOT + "/package.json");
const { createServer } = await import(req.resolve("vite"));
const { chromium } = req("playwright");
const server = await createServer({ root: ROOT, configFile: ROOT + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
try {
  const w = +W;
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 900 : 1100 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
  if (THEME === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("LN-Management", { exact: false }).first().waitFor({ timeout: 120000 });
  if (KEYS) await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(Object.fromEntries(k.split(",").map((x) => [x, "an"]))); }, KEYS);
  await page.getByText("LN-Management", { exact: false }).first().click();
  await page.waitForSelector('[data-view="ln"]', { state: "attached", timeout: 120000 }); await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('[data-view="ln"]').click());
  await page.waitForSelector('[data-anker="ln.bereich-eingang"]', { timeout: 120000 }); await page.click('[data-anker="ln.bereich-eingang"]'); await page.waitForTimeout(800);
  await page.waitForSelector('[data-anker="ln-volet-ausgabe-rueckgabe"]', { state: "attached", timeout: 60000 });
  await page.evaluate(() => document.querySelector('[data-anker="ln-volet-ausgabe-rueckgabe"]').click());
  await page.waitForSelector('[data-anker="ln.zentrale"]', { timeout: 60000 });
  await page.waitForTimeout(1500);
  if (process.env.KLICK) { await page.click(process.env.KLICK); await page.waitForTimeout(500); }
  const el = await page.$('[data-anker="ln.ausgabe-rueckgabe"]');
  if (process.env.STYLES) console.log(await page.evaluate((sels) => sels.split(";").map((q) => { const e = document.querySelector(q); if (!e) return q + " : —"; const c = getComputedStyle(e); return q + " : bg=" + c.backgroundColor + " col=" + c.color + " fs=" + c.fontSize + " fw=" + c.fontWeight + " h=" + c.height + " pad=" + c.padding + " bd=" + c.border + " r=" + c.borderRadius + " disp=" + c.display + " m=" + c.margin + " flex=" + c.flex + " w=" + c.width + " pos=" + c.position + " gtc=" + c.gridTemplateColumns + " gc=" + c.gridColumn + " minw=" + c.minWidth; }).join("\n"), process.env.STYLES));
  if (process.env.CSS) await page.addStyleTag({ content: (await import("node:fs")).readFileSync(process.env.CSS, "utf8") });
  if (process.env.EVAL) console.log("EVAL", await page.evaluate(process.env.EVAL));
  await page.addStyleTag({ content: "[class*=toast],[class*=Toast],.notif-pop{display:none!important}" }); await page.evaluate(() => { for (const e of document.querySelectorAll("div")) if (/^NEUE BENACHRICHTIGUNG/i.test((e.innerText||"").trim()) && e.offsetHeight < 200) e.style.display = "none"; }); await page.evaluate(() => window.scrollTo(0, 0));
  const bx = el && await el.boundingBox(); await page.setViewportSize({ width: w, height: Math.ceil((bx ? bx.y + bx.height : 1100) + 40) }); await page.waitForTimeout(300); const el2 = await page.$('[data-anker="ln.ausgabe-rueckgabe"]'); await (el2 ? el2.screenshot({ path: OUT }) : page.screenshot({ path: OUT }));
  console.log("OK", OUT);
} finally { await browser.close(); await server.close(); }
