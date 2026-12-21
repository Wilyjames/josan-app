// ============================================================
//  08.11.2026 · B.c1-h · C.rel-css C2-1/2/3 — feuilles Einreichen (MA-C2) : cibles tactiles et libellés.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5179`, ?dev=ma&welt=palette) — jamais prod ni staging.
//  Rouges : x-klein (la croix Schließen de la feuille Menü ou Krankmeldung < 44×44, largeur ET hauteur) ;
//           kachel-spalten (tuiles Häufig : 4 colonnes dès 1024 px comme la palette, 2 dessous) ; kachel-schnitt (un mot des tuiles coupé
//           ailleurs qu'à un espace ou à la coupure douce &shy;) ; label (1er champ date ≠ « Krank von », 2e ≠ « Bis (voraussichtlich) »,
//           libellés de la palette). Mutants : --mutant (croix 34×34) ; --mutant-spalten (2 colonnes au bureau) ; --mutant-label (« Ab »).
//  Usage : node scripts/css-mobil/ma-c2-tap.mjs [url] [--mutant | --mutant-spalten | --mutant-label]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv.find((a) => a.startsWith("http")) || "http://localhost:5179"; const MUT = process.argv.includes("--mutant");
const Z = 44; const G = [[320, 568], [360, 740], [390, 844], [414, 896], [768, 1024], [1023, 768], [1024, 768], [1280, 800], [1440, 900]];
const MSP = process.argv.includes("--mutant-spalten"), MLAB = process.argv.includes("--mutant-label");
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
  if (MSP) await p.addStyleTag({ content: ".maapp .ma-c2-hote .mx-qt{grid-template-columns:repeat(2,minmax(0,1fr))!important}" });
  const kachel = await p.evaluate(() => {
    const qt = document.querySelector(".ma-c2-hote .mx-qt"), bs = [...qt.querySelectorAll("button b")];
    const spalten = new Set([...qt.querySelectorAll("button")].map((e) => Math.round(e.getBoundingClientRect().left))).size, schnitt = [];
    for (const bb of bs) { const t = bb.textContent, n = bb.firstChild; if (!n || n.nodeType !== 3) continue; const rg = document.createRange(), SH = "\u00AD", tops = [];
      for (let i = 0; i < t.length; i++) { rg.setStart(n, i); rg.setEnd(n, i + 1); const r = rg.getClientRects()[0]; tops.push(t[i] === SH || !r ? null : r.top); }
      // Chromium rend le trait d'union avec la lettre qui précède la coupure douce : la lettre qui SUIT une coupure douce prend le haut de sa voisine.
      for (let i = 1; i < t.length - 1; i++) if (t[i - 1] === SH && tops[i + 1] !== null && tops[i] !== null && tops[i] < tops[i + 1] - 2) tops[i] = tops[i + 1];
      let v = -1; for (let i = 0; i < t.length; i++) { if (tops[i] === null) continue;
        if (v >= 0 && tops[i] > tops[v] + 2) { const zwischen = t.slice(v + 1, i); if (!(t[v] === " " || t[i] === " " || zwischen.includes(SH))) schnitt.push(t.replace(/\u00AD/g, "|") + "@" + i); }
        v = i; } }
    const wort = bs.find((e) => e.textContent.replace(/\u00AD/g, "") === "Leistungsnachweis"); return { spalten, schnitt, wort: !!wort };
  });
  await p.locator(".ma-c2-hote .mx-qt button").filter({ hasText: "Krankmeldung" }).first().click(); await p.waitForSelector("#wf-von"); await p.waitForTimeout(500);
  const k2 = await p.evaluate(kreuz);
  if (MLAB) await p.evaluate(() => { const sp = document.getElementById("wf-von").closest("label").querySelector("span"); sp.firstChild.textContent = "Ab"; });
  const lab = await p.evaluate(() => ["wf-von", "wf-bis"].map((id) => document.getElementById(id).closest("label").querySelector("span").textContent.replace(/\*/g, "").trim()));
  for (const [n, k] of [["menü", k1], ["krank", k2]]) if (k[0] < Z - 0.01 || k[1] < Z - 0.01) R.push({ art: "x-klein", was: `${n} ${k[0]}×${k[1]}` });
  const soll = w >= 1024 ? 4 : 2;
  if (kachel.spalten !== soll) R.push({ art: "kachel-spalten", was: `${kachel.spalten} colonnes, attendu ${soll}` });
  if (!kachel.wort) R.push({ art: "kachel-fehlt", was: "Leistungsnachweis" });
  if (kachel.schnitt.length) R.push({ art: "kachel-schnitt", was: kachel.schnitt.join(" ; ") });
  if (lab[0] !== "Krank von" || lab[1] !== "Bis (voraussichtlich)") R.push({ art: "label", was: lab.join(" | ") });
  rot += R.length;
  console.log(thema, w, `croix menü ${k1.join("×")} krank ${k2.join("×")} · tuiles ${kachel.spalten} col. · champs « ${lab.join(" » / « ")} »`, R.length ? JSON.stringify(R) : "");
  await ctx.close();
}
await b.close(); console.log(`ma-c2-tap${MUT ? " MUTANT" : ""}${MSP ? " MUTANT-SPALTEN" : ""}${MLAB ? " MUTANT-LABEL" : ""} : ${rot} rouge(s)`); process.exit(rot ? 1 : 0);
