// ============================================================
//  08.11.2026 · B.c1-h · charte premium (A l34o, B 15:25Z) — ERREUR D'UN CHAMP dans les formulaires Einreichen (MA-C2), clair ET sombre, 390 et 1440.
//  App réelle, serveur de dev LOCAL (`npx vite --port 5179`). Rouges :
//   feld-fehlt     « Senden » sans date ne pose pas aria-invalid sur #wf-von (ni message #wferr) ;
//   feld-farbe     l'anneau du champ refusé (l'enveloppe de la date) n'est pas --st-gefahr ;
//   feld-bleibt    retaper le champ ne retire pas l'erreur ;
//   bis-fehlt      « Bis » avant « Ab/Krank von » ne pose pas aria-invalid sur #wf-bis ;
//   global-falsch  un refus sans champ pose un aria-invalid (non couvert ici : le refus global est celui du serveur).
//  Mutant (--mutant) : une règle injectée retire l'anneau d'erreur → ROUGE.
//  Usage : node scripts/css-mobil/ma-c2-zustaende.mjs [url] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv.find((a) => a.startsWith("http")) || "http://localhost:5179"; const MUT = process.argv.includes("--mutant");
const b = await chromium.launch(); let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const w of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); const R = [];
  await p.goto(BASIS + "/ma/heute?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(1500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(900);
  await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf")) x.remove(); });
  await p.click('[data-anker="ma-einreichen"]'); await p.waitForSelector(".ma-c2-hote .mx-qt");
  await p.locator(".ma-c2-hote .mx-qt button").filter({ hasText: "Krankmeldung" }).first().click(); await p.waitForSelector("#wf-von"); await p.waitForTimeout(400);
  if (MUT) await p.addStyleTag({ content: '.maapp .ma-c2-hote [aria-invalid],.maapp .ma-c2-hote .mx-c2-dat{box-shadow:none!important}' });
  const ring = () => p.evaluate(() => { const t = document.createElement("i"); t.style.color = "var(--st-gefahr)"; document.querySelector(".maapp").appendChild(t); const g = getComputedStyle(t).color; t.remove();
    const von = document.getElementById("wf-von"), bis = document.getElementById("wf-bis"), w = von.closest(".mx-c2-dat");
    return { von: von.getAttribute("aria-invalid"), bis: bis.getAttribute("aria-invalid"), ring: getComputedStyle(w).boxShadow, g, msg: !document.getElementById("wferr").hidden }; });
  await p.click('button[type=submit][form=wform]'); await p.waitForTimeout(400);
  const a = await ring();
  if (a.von !== "true" || !a.msg) R.push({ art: "feld-fehlt", was: JSON.stringify({ von: a.von, msg: a.msg }) });
  else if (!a.ring.startsWith(a.g)) R.push({ art: "feld-farbe", was: a.ring + " ≠ " + a.g });
  if (a.bis === "true") R.push({ art: "global-falsch", was: "bis marqué à tort" });
  await p.fill("#wf-von", "2026-11-12"); await p.waitForTimeout(200);
  if ((await ring()).von === "true") R.push({ art: "feld-bleibt", was: "aria-invalid reste" });
  await p.fill("#wf-bis", "2026-11-10"); await p.click('button[type=submit][form=wform]'); await p.waitForTimeout(400);
  const c = await ring(); if (c.bis !== "true") R.push({ art: "bis-fehlt", was: String(c.bis) });
  rot += R.length;
  console.log(thema, w, `Senden vide : von=${a.von} msg=${a.msg} anneau=${a.ring.slice(0, 34)} · retapé : ${(await ring()).von} · bis<von : bis=${c.bis}`, R.length ? JSON.stringify(R) : "");
  await ctx.close();
}
await b.close(); console.log(`ma-c2-zustaende${MUT ? " MUTANT" : ""} : ${rot} rouge(s)`); process.exit(rot ? 1 : 0);
