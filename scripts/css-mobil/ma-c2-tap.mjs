// ============================================================
//  08.11.2026 · B.c1-h · C.rel-css C2-1/2/3 — feuilles Einreichen (MA-C2) : cibles tactiles et libellés.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5179`, ?dev=ma&welt=palette) — jamais prod ni staging.
//  Rouges : x-klein (la croix Schließen de la feuille Menü ou Krankmeldung < 44×44, largeur ET hauteur) ;
//           kachel-umbruch (« Leistungsnachweis » rend sur plus d'une ligne = coupé) ; label-ab (le 1er champ date ≠ « Ab »,
//           le 2e ≠ « Bis (voraussichtlich) »). Mutant (--mutant) : une règle injectée ramène la croix à 34×34 → ROUGE.
//  Usage : node scripts/css-mobil/ma-c2-tap.mjs [url] [--mutant]
// ============================================================
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const BASIS = process.argv.find((a) => a.startsWith("http")) || "http://localhost:5179"; const MUT = process.argv.includes("--mutant");
const Z = 44; const G = [[320, 568], [360, 740], [390, 844], [414, 896], [768, 1024], [1280, 800], [1440, 900]];
const kreuz = () => { const x = document.querySelector(".ma-c2-hote .mx-sh-h .mx-x").getBoundingClientRect(); return [x.width, x.height]; };
const b = await chromium.launch(); let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); const R = [];
  await p.goto(BASIS + "/ma/heute?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1200);
  await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf")) x.remove(); });
  await p.click('[data-anker="ma-einreichen"]'); await p.waitForSelector(".ma-c2-hote .mx-qt"); await p.waitForTimeout(500);
  if (MUT) await p.addStyleTag({ content: ".maapp .ma-c2-hote .mx-sh-h .mx-x{width:34px!important;height:34px!important}" });
  const k1 = await p.evaluate(kreuz);
  const kachel = await p.evaluate(() => { const bb = [...document.querySelectorAll(".ma-c2-hote .mx-qt button b")].find((e) => e.textContent.trim() === "Leistungsnachweis"); return bb.getClientRects().length; });
  await p.locator(".ma-c2-hote .mx-qt button").filter({ hasText: "Krankmeldung" }).first().click(); await p.waitForSelector("#wf-von"); await p.waitForTimeout(500);
  const k2 = await p.evaluate(kreuz);
  const lab = await p.evaluate(() => ["wf-von", "wf-bis"].map((id) => document.getElementById(id).closest("label").querySelector("span").textContent.replace(/\*/g, "").trim()));
  for (const [n, k] of [["menü", k1], ["krank", k2]]) if (k[0] < Z - 0.01 || k[1] < Z - 0.01) R.push({ art: "x-klein", was: `${n} ${k[0]}×${k[1]}` });
  if (kachel !== 1) R.push({ art: "kachel-umbruch", was: `${kachel} lignes` });
  if (lab[0] !== "Ab" || lab[1] !== "Bis (voraussichtlich)") R.push({ art: "label-ab", was: lab.join(" | ") });
  rot += R.length;
  console.log(thema, w, `croix menü ${k1.join("×")} krank ${k2.join("×")} · Leistungsnachweis ${kachel} ligne · champs « ${lab.join(" » / « ")} »`, R.length ? JSON.stringify(R) : "");
  await ctx.close();
}
await b.close(); console.log(`ma-c2-tap${MUT ? " MUTANT" : ""} : ${rot} rouge(s)`); process.exit(rot ? 1 : 0);
