import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", K = '[data-geste="planspiel-reiter-planspiel"]';
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
for (const [drole, h, u] of JSON.parse(process.env.WAS)) { const s = await bank.sitzung({ drole, breite: 1440, planspiel: false, skala: 1 }), p = s.page;
  try { await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 90000, state: "attached" }); await s.ruhig(8000); await p.evaluate((k) => document.querySelector(k).click(), K);
  let f = null; for (let i = 0; i < 240 && !f; i++) { for (const x of p.frames()) if (/\/stadt/.test(x.url())) { try { if (await x.evaluate(() => window.FERTIG === 1)) f = x; } catch {} } await p.waitForTimeout(500); }
  await p.waitForTimeout(25000); f = p.frames().find((x) => /\/stadt/.test(x.url()));
  const r = await f.evaluate(([h, u]) => { const q = STAU.haus(h).u.find((x) => x.u === u); if (!q) return "keine Zeile"; act(`zahl:u:${h}:${q.kl}.${u}`); return JSON.stringify(q.l.slice(0, 12).map((x) => [x.id, x.n, x.g, ZUSATZ && ZUSATZ.loesen && ZUSATZ.loesen.i[x.nr ?? x.i]])); }, [h, u]); console.log(drole, h, u, r.slice(0, 1500));
  for (const w of [500, 2500, 6000, 9000]) { await p.waitForTimeout(w); console.log(`  +${w}`, await f.evaluate(() => [...document.querySelectorAll("#fenster [data-do]")].filter((b) => /^loes/.test(b.dataset.do)).map((b) => `${b.dataset.do}=${(b.title || b.innerText).trim()}`).join(" | ").slice(0, 900))); }
  await p.screenshot({ path: `${S}/knopf-${drole}-${u}.png` }); } catch (e) { console.log(drole, "FEHLER", e.message.slice(0, 300)); } await s.zu().catch(() => {}); }
await bank.zu(); process.exit(0);
