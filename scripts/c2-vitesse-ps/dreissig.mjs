// C2-VITESSE — AU-11.4 (audit du Chef, 22.12 §11) : l'ouverture utile, 95e centile sur ≥ 30 ouvertures par configuration.
//  « erst »  : une session neuve (cache vide), connexion, Mein Zwilling, puis le clic sur « Planspiel » ;
//  « zurück » : dans la même session, retour sur « Mein Zwilling » 1,5 s puis « Planspiel » de nouveau.
//  karte = la ville peinte · nutzbar = les données lues et dessinées (PL_APP.lesen neuf, puis deux images) · ruhig = dernier long calcul (> 50 ms).
//  node scripts/c2-vitesse-ps/dreissig.mjs --karte <tsv> --dist d --an k,k --breite 390 --laeufe 30 [--rtt 80] [--cpu 1] [--drole chefin] --json f
import fs from "node:fs";
import os from "node:os";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const l = (s) => String(s || "").split(",").filter(Boolean);
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: l(arg("an")), ohne: ["concept:v2_erstes_bild_1219", ...l(arg("ohne"))], dist: arg("dist") });
const breite = Number(arg("breite", 390)), N = Number(arg("laeufe", 30)), rtt = Number(arg("rtt", 80)), cpu = Number(arg("cpu", 1)), aus = { erst: [], zurueck: [] };
const KNOPF = '[data-geste="planspiel-reiter-planspiel"]';
const messen = async (p, s) => {
  const r0 = s.rufe.length;
  await p.evaluate((k) => { const q = window.__q = { t0: 0, m: {}, lt: [], alt: window.PL_APP && window.PL_APP.lesen }; q.po = new PerformanceObserver((e) => { for (const x of e.getEntries()) q.lt.push(x.startTime + x.duration - q.t0); }); q.po.observe({ entryTypes: ["longtask"] });
    const takt = () => { const t = performance.now() - q.t0, m = q.m; if (m.karte == null && document.querySelectorAll(".ps1215 .pl-svg [data-o]").length > 20) m.karte = t; if (q.fertig === 1) { m.nutzbar = t; q.fertig = 2; } if (!q.fertig && window.PL_APP && window.PL_APP.lesen && window.PL_APP.lesen !== q.alt) q.fertig = 1; if (q.fertig !== 2) requestAnimationFrame(takt); };
    document.querySelector(k).addEventListener("pointerdown", () => { q.t0 = performance.now(); q.lt.length = 0; takt(); }, { capture: true, once: true }); }, KNOPF);
  await p.click(KNOPF); await p.waitForFunction(() => window.__q.m.nutzbar != null, null, { timeout: 90000 }); await s.ruhig(8000, 700);
  const z = await p.evaluate(() => { window.__q.po.disconnect(); return { ...window.__q.m, ruhig: Math.max(0, ...window.__q.lt) }; });
  return { ...Object.fromEntries(Object.entries(z).map(([k, v]) => [k, Math.round(v)])), rufe: s.rufe.length - r0 };
};
for (let i = -1; i < N; i++) {   // -1 : la première session du monde rattrape des écritures, elle ne compte pas
  const s = await bank.sitzung({ drole: arg("drole", "chefin"), breite, planspiel: false }), p = s.page;
  try {
    await s.geh("/mein_zwilling"); await p.waitForSelector(KNOPF, { timeout: 30000 }); await s.ruhig(8000, 800); await p.waitForTimeout(1200);
    await p.route(/bank\.supabase\.co/, async (r) => { await new Promise((ok) => setTimeout(ok, rtt)); await r.fallback(); }); if (cpu > 1) await (await s.ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: cpu });
    const a = await messen(p, s); await p.click('[data-geste="planspiel-reiter-zwilling"]'); await p.waitForTimeout(1500); const b = await messen(p, s);
    if (i >= 0) { aus.erst.push(a); aus.zurueck.push(b); }
  } catch (e) { if (i >= 0) { aus.erst.push({ fehler: String(e.message).slice(0, 80) }); } }
  await s.zu();
}
const q = (v, x) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil(x * s.length) - 1)] : null; };
const bild = (L) => { const g = L.filter((x) => !x.fehler); return { n: g.length, fehler: L.length - g.length, ...Object.fromEntries(["karte", "nutzbar", "ruhig"].map((k) => [k, { p50: q(g.map((x) => x[k]), 0.5), p95: q(g.map((x) => x[k]), 0.95), max: q(g.map((x) => x[k]), 1) }])), rufe: q(g.map((x) => x.rufe), 0.5) }; };
const z = { breite, rtt, cpu, maschine: `${os.cpus().length}× ${os.cpus()[0].model}`, an: l(arg("an")).includes("perf:planspiel_schnell_1222"), erst: bild(aus.erst), zurueck: bild(aus.zurueck) };
console.log(JSON.stringify(z)); if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ ...z, roh: aus })); await bank.zu(); process.exit(0);
