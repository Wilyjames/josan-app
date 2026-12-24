import fs from "node:fs"; import { bankStarten } from "./_bank3.mjs";
const [,, dist, karte, aus] = process.argv; const K = "netz:lese_bremse_1224";
const RE = { plan: /plan(:|%3A)|plan_woch|plan_meine|plan_fuer/, chat: /chat|msgs|brett/, personal: /stammdaten/, fuhrpark: /fuhrpark|fahrzeug/ };
const FAELLE = (process.env.FAELLE || "").split(",").map((x) => x.split("|"));   // profil|ort|quelle|code
const bank = await bankStarten({ karte, dist });
const les = (s) => s.page.evaluate(() => (document.querySelector("#root") || document.body).innerText.replace(/\s+/g, " ")).catch(() => "");
const zahlen = (t) => t.replace(/\b\d\d:\d\d(:\d\d)?\b/g, "").replace(/\d+/g, "#");
for (const [d, ort, quelle, code] of FAELLE) for (const an of [false, true]) { try {
  await bank.kartePosen(an ? [K] : [], an ? [] : [K]);
  const s = await bank.sitzung({ drole: d, breite: d === "mitarbeiter" ? 390 : 1440, planspiel: false }); await s.geh(ort); await s.ruhig(15000, 2500); const vorher = await les(s);
  let tot = true; s.stoerCode = Number(code); s.stoerung = (p, m, x) => tot && RE[quelle].test(x) && !/schreib|abgleich|melden|anhaengen/.test(p); s.alles = [];
  const t0 = Date.now(); await s.page.reload({ waitUntil: "commit" }); await s.page.waitForTimeout(5000); if (!s.page.url().includes(ort)) await s.geh(ort); let gesagt = null; const worte = new Set();
  while (Date.now() - t0 < 32000) { const t = await les(s); for (const m of t.matchAll(/[^.·|]{0,40}(nicht geladen|nicht gelesen|konnte gerade|Erneut laden|noch nicht laden|nicht erreichbar)[^.·|]{0,30}/gi)) { worte.add(m[0].trim().slice(0, 80)); gesagt ??= Date.now() - t0; } await s.page.waitForTimeout(700); }
  const w = s.alles.filter((x) => x.st === Number(code)), je = {}; for (const x of w) { const k = Math.floor((x.um - t0) / 1000); je[k] = (je[k] || 0) + 1; }
  await s.page.screenshot({ path: `${aus}/br-${d}-${an ? "an" : "aus"}.png` }); const waehrend = await les(s);
  tot = false; const t1 = Date.now(); let da = null; while (Date.now() - t1 < 42000) { const t = await les(s); if (zahlen(t).length >= zahlen(vorher).length * 0.97 && !/nicht geladen|konnte gerade|noch nicht laden/i.test(t.replace(vorher, ""))) { da = Date.now() - t1; break; } await s.page.waitForTimeout(400); }
  await s.page.waitForTimeout(1500); const nachher = await les(s); { const n = s.alles.filter((x) => x.um >= t1), g = {}; for (const x of n) { const k = x.st + " " + x.pfad; g[k] = g[k] || [0, Math.round((x.um - t1) / 1000)]; g[k][0]++; } console.log("   nach Rückkehr", n.length, JSON.stringify(g).slice(0, 900)); console.log("   Text", nachher.slice(-700)); await s.page.screenshot({ path: `${aus}/br-${d}-${an ? "an" : "aus"}-nach.png` }); }
  console.log(`${d} ${ort} ${quelle} ${code} ${an ? "AN " : "AUS"} : gefallen ${w.length}, max/s ${Math.max(0, ...Object.values(je))}, Sekunden ${JSON.stringify(je).slice(0, 170)} ; sagt es nach ${gesagt} ms ; wieder da ${da} ms ; Text vor/während/nach ${vorher.length}/${waehrend.length}/${nachher.length} ; ${[...worte].slice(0, 3).join(" ¦ ")} ; konsole ${s.konsole.filter((x) => !/Failed to load/.test(String(x.text || x))).length}`);
  await s.ctx.close(); } catch (e) { console.log("FEHLER", d, an, String(e.message).slice(0, 200)); } }
await bank.zu(); console.log("BREMSENDE"); process.exit(0);
