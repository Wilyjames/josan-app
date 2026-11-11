// PARCOURS 029 (11.11.2026) — sonde locale : Einsatzleiter, Fuhrpark/Unterkunft/Fahrgemeinschaft/Projekte/Stammdaten.
// Monde de banc r33 (PGlite, toutes migrations, demoData INVENTÉES), vite local, réseau coupé hors 127.0.0.1.
//   node src/__tests__/parcours-029-1111/sonde.mjs <script-gestes.mjs> [--tel]
import { chromium } from "playwright";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { viteStarten, anmelden } from "../../../scripts/r354/_harness.mjs";
import path from "node:path";

const tel = process.argv.includes("--tel");
const gesteDatei = process.argv[2];
const { db } = await weltBauen({ log: (m) => console.error("[welt]", m) });
const vite = await viteStarten();
const browser = await chromium.launch();
const konto = KONTEN.find((k) => k.drole === (process.env.DROLE || "einsatzleiter"));
try {
  const { page, ruhig, fehler, fremd, ctx } = await anmelden(browser, db, vite.port, konto, KONTEN, tel ? { width: 390, height: 844 } : { width: 1366, height: 768 });
  const konsole = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") konsole.push(m.type() + ": " + m.text().slice(0, 300)); });
  page.on("pageerror", (e) => konsole.push("PAGEERROR: " + String(e.message || e).slice(0, 300)));
  await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
  const g = await import(path.resolve(gesteDatei));
  await g.default({ page, ruhig, fehler, fremd, konsole, db, ctx, tel });
} catch (e) { console.error("SONDE ABBRUCH", e); process.exitCode = 2; }
finally { await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {}); }
