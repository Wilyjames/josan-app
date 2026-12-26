import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", K = '[data-geste="planspiel-reiter-planspiel"]', B = Number(process.env.BREITE || 1440);
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
for (const [drole, rufe] of JSON.parse(process.env.WAS)) { const s = await bank.sitzung({ drole, breite: B, planspiel: false, skala: 1 }), p = s.page; p.on("console", (m) => { if (/loes|dossier/i.test(m.text())) console.log("  K", m.text().slice(0, 300)); });
  try { await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 90000, state: "attached" }); await s.ruhig(8000); await p.evaluate((k) => document.querySelector(k).click(), K);
  const stadt = async () => { for (let i = 0; i < 400; i++) { for (const x of p.frames()) if (/\/stadt(\.html)?$/.test(new URL(x.url(), bank.APP).pathname)) { try { if (await x.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return x; } catch {} } await p.waitForTimeout(400); } };
  await stadt(); await s.ruhig(15000);
  for (const r of rufe) { const f = await stadt(); await f.evaluate((r) => { const F = document.getElementById("fenster"); if (F.open) F.close(); act(r); }, r); for (const w of [800, 1500, 1500, 3000, 6000]) { await p.waitForTimeout(w); console.log(drole, r, "+" + w, await f.evaluate(() => document.querySelector("#fenster").innerText.replace(/\s+/g, " ").slice(0, 700))); }
    await p.screenshot({ path: `${S}/fenster-${drole}-${r.replace(/\W+/g, "_")}-${B}.png` }); } } catch (e) { console.log(drole, "FEHLER", e.message.slice(0, 300)); } await s.zu().catch(() => {}); }
await bank.zu(); process.exit(0);
