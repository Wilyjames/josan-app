// C4-ABNAHME-3 · 23.12.2026 — que lit la première ouverture d'un écran du Zwilling ?   node …/zwilling-rufe.mjs <dist> ; AN=<clés> ; NUR=lohn,qm ; ORT=/mein_zwilling
//  Compte d'abord les appels de l'app au repos (rien ouvert), puis ceux de l'ouverture : seul le deuxième nombre appartient à l'écran.
import { appStarten } from "./in-der-app.mjs";
const bank = await appStarten(process.argv[2], process.env.KARTE); if (process.env.AN) await bank.kartePosen(["planspiel:fassung_1223", "planspiel:fassung_direkt_1223", "planspiel:innen_modell_1222", ...process.env.AN.split(",")]);
const ORT = process.env.ORT || "/mein_zwilling", je = (R) => { const m = {}; for (const [a, b] of R) { const k = a + " " + String(b).replace("/rest/v1/", "").split("?")[0]; m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((x, y) => y[1] - x[1]); };
for (const d of (process.env.NUR || "lohn").split(",")) { const s = await bank.sitzung({ drole: d, breite: 360, hoehe: 780, planspiel: false }), p = s.page; await s.ruhig(20000, 1500); await p.waitForTimeout(12000); await s.ruhig(20000, 3000); const v = s.rufe.length; await p.waitForTimeout(20000); const r = s.rufe.length;
  const hin = async (o) => { await p.evaluate((x) => { history.pushState({ josanOrt: x }, "", x); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: x } })); }, o); await p.waitForTimeout(12000); await s.ruhig(20000, 3000); };
  await hin(ORT); const e = s.rufe.length; await hin("/lage"); const l = s.rufe.length; await hin(ORT); const z = s.rufe.length;
  console.log(`## ${d} ${ORT}: Start ${v} · 20 s nichts getan ${r - v} · erstes Öffnen ${e - r} · danach Lage ${l - e} · zweites Öffnen ${z - l}`); for (const [k, n] of je(s.rufe.slice(r, e))) console.log(`   ${n}× ${k}`); await s.zu(); }
await bank.zu(); process.exit(0);
