// usage : node cap.mjs <racine> <sortie> <largeur> <theme hell|dunkel> <rubrique|""> [attrs,séparés,par,virgule]
import { createRequire } from "node:module";
const [, , ROOT, OUT, W, THEME, RUB, ATTRS = ""] = process.argv;
const req = createRequire(ROOT + "/package.json");
const { createServer } = await import(req.resolve("vite"));
const { chromium } = req("playwright");
const server = await createServer({ root: ROOT, configFile: ROOT + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
try {
  const w = +W;
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 820 : 950 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
  if (THEME === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('.side [data-view="showroom"]').click());
  await page.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  if (ATTRS) await page.evaluate((a) => { const r = document.querySelector("#komm-maquette"); for (const x of a.split(",")) r.setAttribute(x, ""); }, ATTRS);
  const rail = await page.evaluate(() => [...document.querySelectorAll("#rail .rb, [data-anker^='team.rubrik'], #rail button")].map((b) => (b.getAttribute("data-anker") || "") + "|" + b.textContent.trim().slice(0, 30)));
  console.log("RAIL", JSON.stringify(rail));
  if (RUB) {
    const ok = await page.evaluate((t) => { const b = [...document.querySelectorAll("#rail .rb, #rail button")].find((x) => x.textContent.trim().startsWith(t)); if (b) { b.click(); return true; } return false; }, RUB);
    console.log("RUB", RUB, ok);
    await page.waitForTimeout(1500);
  }
  if (process.env.DUMP) { const d = await page.evaluate(([SEL, process_N]) => { const sk = (e, t = 0) => t > 9 ? "" : "  ".repeat(t) + e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : "") + (e.getAttribute("data-anker") ? "[" + e.getAttribute("data-anker") + "]" : "") + "\n" + [...e.children].slice(0, +(process_N)).map((c) => sk(c, t + 1)).join(""); return sk(document.querySelector(SEL)); }, [process.env.DUMP, process.env.N || "4"]); (await import("node:fs")).writeFileSync(OUT + ".dom.txt", d); }
  if (process.env.STYLES) { const s = await page.evaluate((sels) => sels.split(";").map((q) => { const e = document.querySelector(q); if (!e) return q + " : —"; const c = getComputedStyle(e); return q + " : style=" + (e.getAttribute("style") || "") + " bg=" + c.backgroundColor + " col=" + c.color + " fs=" + c.fontSize + " fw=" + c.fontWeight + " w=" + c.width + " h=" + c.height + " pad=" + c.padding; }).join("\n"), process.env.STYLES); console.log(s); }
  await page.screenshot({ path: OUT });
} finally { await browser.close(); await server.close(); }
