// S1-FRAGEN · 23.12.2026 — où est la question après l'envoi, dans le temps (téléphone). KARTE, DIST, AN comme probe-dist.mjs.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [drole = "fuhrpark", ...fragen] = process.argv.slice(2);
const b = await bankStarten({ dist: process.env.DIST, bauen: false, karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean) });
const s = await b.sitzung({ drole, breite: +(process.env.B || 360), hoehe: 780, planspiel: false }); await s.geh("/assistent"); await s.ruhig(15000, 900);
for (const q of fragen) { const f = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await f.fill(q); await f.press("Enter"); const l = [];
  for (let i = 0; i < 14; i++) { await s.page.waitForTimeout(i < 6 ? 120 : 400); l.push(await s.page.evaluate((q) => { const a = [...document.querySelectorAll(".ja-antwort")].pop(), e = [...document.querySelectorAll("*")].filter((x) => !x.children.length && x.textContent.trim() === q).pop() || [...document.querySelectorAll("p,span,div")].filter((x) => x.textContent.trim() === q).pop(); return [e ? Math.round(e.getBoundingClientRect().top) : null, a ? Math.round(a.getBoundingClientRect().top) : null, a ? Math.round(a.getBoundingClientRect().height) : null].join("/"); }, q)); }
  console.log(q, "| Frage/Antwort oben/Höhe:", l.join("  ")); }
await s.zu(); await b.zu();
