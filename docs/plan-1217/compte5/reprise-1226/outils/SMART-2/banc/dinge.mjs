import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env, K = '[data-geste="planspiel-reiter-planspiel"]';
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: KARTE, ...(process.env.DIST ? { dist: process.env.DIST, bauen: false } : {}), welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "wochenplan:zwei_orte_1224", "zwilling:loest_alles_1224"] });
const aus = {};
for (const drole of (process.env.PROFILE || "chefin,einsatzleiter").split(",")) { const s = await bank.sitzung({ drole, breite: 1440, planspiel: false, ...(process.env.TAGE_ZURUECK ? { uhr: new Date() } : {}) }), p = s.page;
  try { await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000, state: "attached" }); await s.ruhig(8000); await p.evaluate((k) => document.querySelector(k).click(), K);
    let r = null; const bis = Date.now() + 200000; while (!r && Date.now() < bis) { for (const f of p.frames()) if (/\/stadt(\.html)?$/.test(new URL(f.url(), bank.APP).pathname)) try { r = await f.evaluate(() => { if (!(window.FERTIG === 1 && window.frameElement.className === "")) return null; const m = window.parent.PSBUEHNE.meta(window); if (m.quelle !== "direkt" || (m.ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || ""))) return null;
      const l = {}, z = {}; for (const [d, o] of Object.entries(OBJ)) { const q = STAU.von(d); if (!q) continue; z[q.u] = (z[q.u] || 0) + 1; if (["person", "absage", "doppelt", "anders", "sakra", "termin", "offen", "spaet", "abwesend"].includes(q.u)) (l[q.u] ||= []).push([d, o.a, o.n, o.g, ((typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.loesen) || { i: {} }).i[d], (((typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.loesen) || { p: {} }).p || {})[d]]); }
      return { z, l, E0: Object.keys(window).filter((k) => /^[A-Z]{1,6}$/.test(k)) }; }); if (r) break; } catch { /* wechselt */ } await p.waitForTimeout(1500); }
    aus[drole] = r; console.log(drole, JSON.stringify(r && r.z)); } catch (e) { console.log("ABBRUCH", String(e).slice(0, 300)); } await s.zu().catch(() => {}); }
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(OUT + "/dinge.json", JSON.stringify(aus)); await bank.zu(); process.exit(0);
