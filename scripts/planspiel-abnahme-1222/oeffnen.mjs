// oeffnen.mjs — ouvre la ville plusieurs fois, deux sessions ensemble, et note les heures des gares 2 à 5 : la même semaine doit donner les mêmes chiffres.
//  node scripts/planspiel-abnahme-1222/oeffnen.mjs --karte <tsv> --dist <dir> [--an clé,…] [--runden 2]
import { bankStarten } from "./bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: (arg("an") || "").split(",").filter(Boolean), bauen: false });
const les = (p) => p.evaluate(() => { const g = {}; for (const e of document.querySelectorAll(".ps1215 [data-o]")) { const t = (e.textContent || "").replace(/\s+/g, " "), m = t.match(/(\d+(?:,\d+)?) Std/); if (/^g[2-5]$/.test(e.dataset.o) && m) g[e.dataset.o] = m[1]; } return JSON.stringify(g); });
// base neuve : à la première ouverture l'app retire elle-même les confirmations de la personne malade (state:conf2) ; le banc n'a pas de temps réel, une session ouverte en même temps ne l'apprendrait pas
if (!process.argv.includes("--kalt")) { const v = await b.sitzung({ breite: 1440 }); await v.page.waitForTimeout(9000); await v.zu(); }
const gesehen = {};
for (let r = 0; r < Number(arg("runden", 2)); r++) await Promise.all([1440, 390].map(async (breite) => { const s = await b.sitzung({ breite }); const a = await les(s.page); await s.page.waitForTimeout(9000); const z = await les(s.page); console.log(`Runde ${r} · ${breite} · ${a} · nach 9 s ${a === z ? "gleich" : z}`); for (const [k, v] of Object.entries(JSON.parse(z))) (gesehen[k] ||= new Set()).add(v); await s.zu(); }));
const rot = Object.entries(gesehen).filter(([, v]) => v.size > 1); console.log(rot.length ? "ROUGE : " + rot.map(([k, v]) => `${k} = ${[...v].join(" / ")}`).join(" ; ") : "OK : mêmes chiffres à chaque ouverture"); process.exit(rot.length ? 1 : 0);
