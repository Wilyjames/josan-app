// PARCOURS 029 — sonde persistante : une session Einsatzleiter reste ouverte ; chaque fichier
// <dir>/NNN.mjs déposé est exécuté (export default async (ctx) => …), sortie dans <dir>/NNN.out.
//   node src/__tests__/parcours-029-1111/sonde-dauer.mjs <dir> [--tel]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { viteStarten, anmelden } from "../../../scripts/r354/_harness.mjs";

const dir = path.resolve(process.argv[2]);
const tel = process.argv.includes("--tel");
const { db } = await weltBauen({});
const vite = await viteStarten();
const browser = await chromium.launch();
const konto = KONTEN.find((k) => k.drole === (process.env.DROLE || "einsatzleiter"));
const ctx0 = await anmelden(browser, db, vite.port, konto, KONTEN, tel ? { width: 390, height: 844 } : { width: 1366, height: 768 });
const konsole = [];
const haken = (p) => { p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") konsole.push(m.type() + ": " + m.text().slice(0, 300)); }); p.on("pageerror", (e) => konsole.push("PAGEERROR: " + String(e.message || e).slice(0, 400))); };
haken(ctx0.page);
await ctx0.page.waitForSelector("[data-view]", { timeout: 120000 }); await ctx0.ruhig();
const ctx = { ...ctx0, konsole, db, tel, browser, KONTEN, port: vite.port, haken, anmelden: (k, vp) => anmelden(browser, db, vite.port, k, KONTEN, vp) };
fs.writeFileSync(path.join(dir, "BEREIT"), "1");
const fertig = new Set();
for (;;) {
  const neu = fs.readdirSync(dir).filter((f) => /^\d+\.mjs$/.test(f) && !fertig.has(f)).sort();
  for (const f of neu) {
    fertig.add(f);
    const aus = []; const log = (...a) => aus.push(a.map((x) => typeof x === "string" ? x : JSON.stringify(x)).join(" "));
    try { const m = await import(path.join(dir, f) + "?t=" + Date.now()); await m.default({ ...ctx, log }); }
    catch (e) { aus.push("FEHLER " + String(e && e.stack || e).slice(0, 1500)); }
    fs.writeFileSync(path.join(dir, f.replace(".mjs", ".out")), aus.join("\n") + "\nENDE\n");
    if (fs.existsSync(path.join(dir, "STOP"))) { await browser.close(); vite.beenden(); process.exit(0); }
  }
  await new Promise((r) => setTimeout(r, 300));
}
