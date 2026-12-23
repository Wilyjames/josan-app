// Z4 23.12.2026 — QUELLES RÈGLES CSS OBLIGENT À RECALCULER LE STYLE DE TOUTE LA PAGE quand UN élément entre dans l'écran ?
//  Une règle seule (toutes les autres « :nth/:first/:last/:has/+/~ » neutralisées), on ajoute un <div>, on mesure (processeur ×4) ; recherche par moitiés.
//  usage : KARTE=cles.tsv DIST=dist node scripts/app-start-1223/stil-schuld.mjs   (5 à 10 minutes ; rien d'autre sur la machine)
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const b = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, bauen: false }); const s = await b.sitzung({ breite: 360, hoehe: 780, planspiel: false }), p = s.page; await s.ruhig(); await p.waitForTimeout(3000);
const c = await s.ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const mess = () => p.evaluate(() => { const ziel = document.querySelector(".content"); const t = []; for (let i = 0; i < 6; i++) { const d = document.createElement("div"); d.textContent = "x"; ziel.appendChild(d); let t0 = performance.now(); getComputedStyle(document.querySelector("nav") || document.body).color; document.body.offsetHeight; t.push(Math.round(performance.now() - t0)); d.remove(); getComputedStyle(document.body).color; } return t; });

const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
await p.evaluate(() => { window.__R = []; const geh = (g) => { for (const r of g.cssRules) { if (r.selectorText && /:(nth|first|last|only|empty)|[~+]|:has\(/.test(r.selectorText)) window.__R.push([r, r.selectorText]); if (r.cssRules && r.cssRules.length) geh(r); } }; for (const s of document.styleSheets) { try { geh(s); } catch {} } window.__aus = (l) => { const a = new Set(l); window.__R.forEach(([r, t], i) => { const z = a.has(i) ? ".zzz-nie" : t; if (r.selectorText !== z) r.selectorText = z; }); }; });
const R = await p.evaluate(() => window.__R.map((x) => x[1])); const alle = R.map((_, i) => i);
const kost = async (aus) => { await p.evaluate((l) => window.__aus(l), aus); return med(await mess()); };
const nth = alle.filter((i) => /:(nth|first|last|only|empty)/.test(R[i])); console.log("règles :", R.length, "position :", nth.length);
console.log("rien retiré", await kost([]), "| sans les règles de position", await kost(nth), "| sans rien d'autre que elles", await kost(alle.filter((i) => !nth.includes(i))), "| sans toutes", await kost(alle));
// cherche les coupables : une règle seule (toutes les autres retirées) qui coûte > 40 ms
const schuld = []; const suche = async (l) => { const k = await kost(alle.filter((i) => !l.includes(i))); if (k < 40) return; if (l.length === 1) { schuld.push([l[0], k]); console.log(k + " ms  " + R[l[0]]); return; } const h = l.length >> 1; await suche(l.slice(0, h)); await suche(l.slice(h)); };
const T = Date.now(); await suche(alle); console.log("coupables", schuld.length, "en", Date.now() - T, "ms"); 
console.log("sans les coupables seuls :", await kost(schuld.map((x) => x[0]))); await b.zu(); process.exit(0);
