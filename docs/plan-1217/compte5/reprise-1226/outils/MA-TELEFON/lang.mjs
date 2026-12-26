// node lang.mjs <dist> <breite> <rolle> <vue> [d] : page très longue, tranches de 1400 px en bandes de cinq + relevé après chargement complet
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const [dist, B, rolle, v, D] = process.argv.slice(2), S = "__SCRATCH__/", arbre = S + "josan";
const { bankStarten } = await import(pathToFileURL(path.resolve(arbre, "scripts/planspiel-abnahme-1222/bank.mjs"))); const bank = await bankStarten({ karte: S + "banc/karte.tsv", dist: S + dist });
const s = await bank.sitzung({ drole: rolle, breite: +B, planspiel: false, skala: 1, uhr: new Date("2026-12-24T09:15:00Z") }), q = s.page; await q.waitForTimeout(4500); await s.geh("/" + v); await q.setViewportSize({ width: +B, height: 1400 });
for (let i = 0; i < 9; i++) { await q.evaluate(() => scrollTo(0, document.scrollingElement.scrollHeight)); await q.waitForTimeout(800); }
const src = fs.readFileSync(S + "schirm.mjs", "utf8"), MESS = src.slice(src.indexOf("const MESS = ") + 13, src.indexOf("for (const v of V.split")).trim().replace(/;$/, "").replace(/slice\(0, 14\)/, "slice(0, 30)"); console.log(JSON.stringify(await q.evaluate(`(${MESS})()`), null, 1));
if (D) await q.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await q.addStyleTag({ content: ".shell>header,.topbar,.m-top,.bottombar,.mnav,[class*=toast]{visibility:hidden!important}" });
const h = await q.evaluate(() => document.scrollingElement.scrollHeight); let n = 0; for (let y = 0; y < h; y += 1400) { await q.evaluate((y) => scrollTo(0, y), y); await q.waitForTimeout(250); await q.screenshot({ path: `${S}schirm/L${String(n++).padStart(2, "0")}.png` }); } console.log("HOEHE", h, n); await s.zu(); await bank.zu(); process.exit(0);
