// LOTS-VILLE (25.12.2026) — Qui bloque la ville quand de nouvelles données arrivent ? Les longues tâches pendant l'échange, et les fonctions qui les remplissent (profil du processeur).
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/tausch-last.mjs --karte <CLES.tsv> --dist <d> [--breite 390] [--male 3] [--an zwilling:zeitfilm_1225] [--profil <datei.cpuprofile>]. 390 : processeur ralenti 4 fois. Base inventée. Seul sur la machine.
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, ...([0, 6].includes(new Date().getDay()) ? {} : { welt: weltFaelle({}) }) /* le week-end : la semaine ordinaire */, an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", ...arg("an", "zwilling:zeitfilm_1225").split(",").filter(Boolean)] }), warte = (ms) => new Promise((r) => setTimeout(r, ms));
for (const breite of arg("breite", "390").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
  let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 60; i++) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 40) throw e; await warte(150); } } };
  for (let i = 0; i < 90 && (await js(() => REST.wird)); i++) await warte(1000); await warte(5000);
  const cdp = await p.context().newCDPSession(p); if (breite < 700) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 1000 });
  await p.evaluate(() => { window.__t = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__t.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask" }); });
  for (let m = 1; m <= +arg("male", 3); m++) {
    await js(() => { window.__alt = 1; }); await p.evaluate(() => { window.__t = []; window.__ab = performance.now(); }); await cdp.send("Profiler.start"); await s.klingel("state:antraege");
    let ms = 0; const ab = Date.now(); while (Date.now() - ab < 60000) { await warte(500); if (!(await js(() => window.__alt === 1))) { ms = Date.now() - ab; break; } } await warte(3000);
    const { profile } = await cdp.send("Profiler.stop"), T = await p.evaluate(() => window.__t.map((x) => [x[0] - Math.round(window.__ab), x[1]])); if (arg("profil")) fs.writeFileSync(arg("profil").replace(/(\.\w+)$/, `-${breite}-${m}$1`), JSON.stringify(profile));
    /* longues tâches : quelles fonctions, en temps cumulé */
    const N = new Map(profile.nodes.map((n) => [n.id, n])), V = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => V.set(c, n.id))); let t = profile.startTime; const S = profile.samples.map((id, i) => { t += profile.timeDeltas[i]; return [t, id]; }), leer = (id) => /^\((idle|program|root)\)$/.test(N.get(id).callFrame.functionName) && !V.get(V.get(id));
    const B = []; let b = null; for (const [z, id] of S) { if (N.get(id).callFrame.functionName === "(idle)") { b = null; continue; } if (!b || z - b.bis > 8000) { b = { ab: z, bis: z, s: [] }; B.push(b); } b.bis = z; b.s.push(id); }
    console.log(`${breite} ${m}: échange après ${ms} ms · longues tâches ${T.length}, plus longue ${Math.max(0, ...T.map((x) => x[1]))} ms, > 200 ms : ${T.filter((x) => x[1] > 200).map((x) => x.join("+")).join("  ")}`);
    for (const q of B.sort((x, y) => y.bis - y.ab - x.bis + x.ab).slice(0, 5)) { const zu = new Map(); for (const id of q.s) { const da = new Set(); for (let x = id; x; x = V.get(x)) { const c = N.get(x).callFrame, k = `${c.functionName || "·"} ${c.url.split("/").pop().split("?")[0]}:${c.lineNumber + 1}`; if (!da.has(k)) { da.add(k); zu.set(k, (zu.get(k) || 0) + 1); } } } console.log(`   ${Math.round((q.bis - q.ab) / 1000)} ms : ` + [...zu].sort((x, y) => y[1] - x[1]).filter((x) => !/^\(root\)/.test(x[0])).slice(0, +arg("tiefe", 14)).map(([k, n]) => `${k} ${Math.round(n / q.s.length * 100)}%`).join(" · ")); }
  }
  await s.zu?.();
}
await bank.zu?.(); process.exit(0);
