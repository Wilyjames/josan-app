// 08.11.2026 · B.css-mobile (LAUF 4) · banc navigateur de telefonZiel.js : les gestes de la couche refonte
// font >= 44 px sur telephone. App reelle en dev local (?demo=dispo, Administrator), 360x640 et 844x390 tactiles.
// Usage : node scripts/css-mobil/bureau-ziel-44.mjs <url-dev-local> <sortie.json>   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const G = [[360, 640], [844, 390]];
const VUES = ["lage", "berichte", "unterkunft", "fahrgemeinschaft", "material", "cockpit", "todosall", "ziele", "stamm", "speicher", "fzereignis", "dokumente", "diagnose", "lohnauto", "bilanz", "datencenter", "auditmappe", "verlauf", "statkosten", "kosten"];
const SEL = ".zentrale-glied, main .linkbtn:not(.warn-gross>.linkbtn), main .btn-ghost, main .btn-dark, main .btn-prim, main .mod-bereich, main .mod-kopf-aktionen>button, main .jw-knopf, main input.inp, main select";
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })).newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(800);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(2500);
  for (const v of VUES) {
    await p.evaluate((v) => { const x = document.querySelector(`.side-nav [data-view="${v}"]`); x && x.click(); }, v); await p.waitForTimeout(1100);
    const R = await p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => !e.disabled && !e.closest(".side-nav,.mobbar,[class*=rf-komm],[class*=dt-tab],.dispoteam") && !(e.type === "checkbox" || e.type === "radio" || e.type === "hidden")).map((e) => [e, e.getBoundingClientRect()])
      .filter(([e, r]) => r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden" && r.height < 43.5)
      .map(([e, r]) => `${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")} ${Math.round(r.height)}px`), SEL);
    out.push({ w, h, v, R }); rot += R.length;
  }
  await p.context().close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, out }, null, 1));
console.log(`bureau-ziel-44 : ${G.length} tailles x ${VUES.length} vues, ${rot} rouge(s)`);
for (const e of out) if (e.R.length) console.log(`${e.w}x${e.h} ${e.v} ${e.R.length} : ${[...new Set(e.R)].slice(0, 4).join(" | ")}`);
process.exit(rot ? 1 : 0);
