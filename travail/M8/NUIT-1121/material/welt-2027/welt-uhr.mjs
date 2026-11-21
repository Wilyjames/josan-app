// MESURE LOCALE — le monde des bancs navigateur (welt.mjs) à une horloge de navigateur posée. PGlite + build + Chromium, rien d'autre.
import path from "node:path"; import fs from "node:fs";
const ROOT = process.cwd();
const { starten, warten } = await import(path.join(ROOT, "src/__tests__/parcours-084-1111/harnisch.mjs"));
const { KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const OUT = process.argv[2]; const UHR = process.argv[3] || ""; const DROLE = "master";
const h = await starten({ viewport: { width: 1440, height: 900 }, drole: DROLE });
if (UHR) await h.ctx.clock.install({ time: new Date(UHR) }), await h.ctx.clock.resume();
const konto = KONTEN.find((k) => k.drole === DROLE);
const page = await h.ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
await page.goto(h.APP, { waitUntil: "domcontentloaded" });
const ziel = await page.waitForSelector("input[type=email], nav, aside", { timeout: 120000 });
if (await ziel.evaluate((e) => e.tagName === "INPUT")) {
  const reiter = page.getByRole("button", { name: "Disposition", exact: true }); if (await reiter.count()) await reiter.first().click();
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
}
try { await page.waitForSelector(".side button", { timeout: 45000, state: "attached" }); } catch (e) {
  const t = await page.evaluate(() => ({ jetzt: new Date().toISOString(), text: document.body.innerText.replace(/\s+/g, " ").slice(0, 600) }));
  fs.writeFileSync(OUT, JSON.stringify({ uhr: UHR, haengt: t, fehler, auth: h.antworten.filter((a) => /auth|token|profiles/.test(a.url)).slice(-8), letzte: h.antworten.slice(-6) }, null, 1)); await h.schliessen(); process.exit(0); }
await warten(6000);
const menue = await page.evaluate(() => [...document.querySelectorAll(".side button")].map((x) => x.innerText.trim().split("\n")[0]));
const klick = async (name) => page.evaluate((n) => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === n); if (b) b.click(); return !!b; }, name);
const bild = async (name) => { await warten(4000); await page.screenshot({ path: path.join(path.dirname(OUT), `welt-${UHR ? UHR.slice(0, 10) : "reel"}-${name}.jpg`), type: "jpeg", quality: 60 });
  return page.evaluate(() => ({ jetzt: new Date().toISOString(), kopf: (document.querySelector("main, .main, #root").innerText || "").replace(/\s+/g, " ").slice(0, 700) })); };
const out = { uhr: UHR || "reel", menue, start: await bild("start") };
for (const m of ["Disposition", "Wochenplan", "Tagesplan", "Team"]) if (await klick(m)) out[m] = await bild(m);
out.plan = [...new Set(h.antworten.filter((a) => /plan|week|woche/i.test(a.url)).map((a) => a.status + " " + a.url.slice(0, 140)))].slice(0, 40);
out.fehler = fehler; out.nicht200 = [...new Set(h.antworten.filter((a) => a.status >= 400).map((a) => a.status + " " + a.url.slice(0, 120)))].slice(0, 20);
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
await h.schliessen();
