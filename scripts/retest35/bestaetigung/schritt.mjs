// Un pas sur le Chromium du halter : node schritt.mjs <rolle> '<code js avec p, warte, text, bild, ctx>'
import { chromium } from "playwright";
import { text, bild, warte } from "./gemeinsam.mjs";
const [rolle, code] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9333");
let p = null, ctx = null;
for (const c of b.contexts()) for (const pg of c.pages()) if ((await pg.evaluate(() => window.name).catch(() => "")) === rolle) { p = pg; ctx = c; }
if (!p) { console.log("keine Seite für", rolle); process.exit(2); }
const F = Object.getPrototypeOf(async function () {}).constructor;
try { const r = await new F("p", "warte", "text", "bild", "ctx", code)(p, warte, text, bild, ctx); if (r !== undefined) console.log(typeof r === "string" ? r : JSON.stringify(r, null, 1)); }
catch (e) { console.log("FEHLER", String(e.message).split("\n")[0]); process.exitCode = 1; }
process.exit();
