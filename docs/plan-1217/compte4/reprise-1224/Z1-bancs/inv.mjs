// Inventar: node inv.mjs <dist> <karte> <aus.json> ; jede Seite, jeder Reiter/Aufklapper oben ; sichtbare Texte mit Ort und Größe.
import fs from "node:fs"; const { bankStarten } = await import(process.env.W + "/scripts/planspiel-abnahme-1222/bank.mjs");
const [, , dist, karte, aus] = process.argv; const b = await bankStarten({ karte, dist }); const E = {}; fs.mkdirSync(aus, { recursive: true });
const sehen = (p) => p.evaluate(() => { const R = []; const main = document.querySelector("#root"); const W = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n; const sicht = (e) => e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: false }) : true;
 while ((n = W.nextNode())) { const t = n.nodeValue.replace(/\s+/g, " ").trim(); if (!t) continue; const e = n.parentElement; if (e.closest("style,script")) continue; if (!sicht(e)) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const h = e.closest("h1,h2,h3,h4,button,a,summary,th,[role=tab],[role=heading]"); R.push([h ? h.tagName.toLowerCase() : "", t, Math.round(r.left + scrollX), Math.round(r.top)]); } return R; });
const ORTE = (process.env.ORTE || "/zwilling_regler,/tagesberichte_team").split(",");
for (const drole of (process.env.ROLLEN || "chefin,master").split(",")) for (const breite of [1440, 390]) { const s = await b.sitzung({ drole, breite, planspiel: false }), p = s.page;
 for (const ort of ORTE) { const name = drole + breite + ort.replace(/\W+/g, "-"); await s.geh(ort); await p.waitForTimeout(6000); await s.ruhig(15000, 1500);
  const nimm = async (k) => { E[name + "|" + k] = await sehen(p); await p.screenshot({ path: `${aus}/${name}-${k.replace(/[^\wäöüÄÖÜß]+/g, "_").slice(0, 40)}.jpg`, type: "jpeg", quality: 60, fullPage: true }); };
  // hohe Seite: Rollbehälter strecken, damit alles gemalt ist
  await nimm("start"); const H = await p.evaluate(() => { let m = document.documentElement.scrollHeight; document.querySelectorAll("*").forEach((e) => { if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)) m = Math.max(m, e.scrollHeight + 200); }); return Math.min(m, 12000); });
  await p.setViewportSize({ width: breite, height: H }); await p.waitForTimeout(2500); await s.ruhig(8000, 1000); await nimm("ganz"); console.log(name, "hoch", H, E[name + "|ganz"].length, s.konsole.slice(0, 2)); await p.setViewportSize({ width: breite, height: breite > 1000 ? 900 : 844 });
  const T = await p.evaluate(() => [...document.querySelectorAll("#root [role=tab], #root [aria-pressed], #root .pill")].filter((e) => e.checkVisibility() && !e.closest("nav")).map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean)); E[name + "|reiter"] = T; console.log("  ", JSON.stringify(T)); }
 await s.zu(); }
fs.writeFileSync(aus + "/i.json", JSON.stringify(E)); await b.zu(); process.exit(0);
