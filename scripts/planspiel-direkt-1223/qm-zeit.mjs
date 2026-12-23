// Combien de temps la réponse du Quality Manager met à arriver, et quel Teil la retient (K11, 23.12.2026). Monde inventé, app montée, rien n'est écrit.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/qm-zeit.mjs --karte <CLES.tsv> [--dist d] [--mal 3] [--faelle "1440:1,360:4"] [--netz ms] [--profil qm] [--kalt : jede Öffnung ohne die letzte Lesung] [--ruhe ms : attendre avant de toucher Planspiel, la ville se prépare déjà]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { stadtFinden } from "../planspiel-direkt-abnahme-1223/stadt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, warte = (ms) => new Promise((r) => setTimeout(r, ms)), mitte = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:fassung_alle_profile_1223"], dist: arg("dist") });
for (const [breite, cpu] of arg("faelle", "1440:1,360:4").split(",").map((x) => x.split(":").map(Number))) {
  const l = [];
  for (let n = 0; n < +arg("mal", 3); n++) {
    if (process.argv.includes("--kalt")) await bank.db.query("delete from public.planspiel_fassung");   // sonst zeigt die zweite Öffnung die letzte Lesung
    const s = await bank.sitzung({ drole: arg("profil", "qm"), breite, planspiel: false, skala: 1 }), p = s.page; await p.setViewportSize({ width: breite, height: breite < 700 ? 780 : 900 });
    const c = await p.context().newCDPSession(p); if (+arg("netz", 0)) await p.context().route("https://bank.supabase.co/**", async (r) => { await warte(+arg("netz", 0)); await r.fallback(); });
    await s.geh("/mein_zwilling"); const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 90000 }); if (+arg("ruhe", 0)) await s.ruhig(+arg("ruhe", 0)); if (cpu > 1) await c.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    const t0 = Date.now(), z = {}; await p.click(K);
    while (Date.now() - t0 < 120000 && !z.ganz) {
      const f = await stadtFinden(p, 30000); if (!f) break; z.stadt ??= Date.now() - t0;
      const x = await f.evaluate(() => [!!(REST.qm && REST.qm.t), !!REST.wird, REST.qm && REST.qm.n]).catch(() => null); if (x && x[0]) { z.qm ??= Date.now() - t0; z.n ??= x[2]; } if (x && x[0] && !x[1]) { z.ganz = Date.now() - t0; z.nEnde = x[2]; } await warte(100);
    }
    // la ville se calcule dans un Worker : ses mesures « psf: » y sont ; l'heure commune (timeOrigin) les ramène au toucher
    const teile = []; for (const w of [p, ...p.workers()]) teile.push(...await w.evaluate((t0) => performance.getEntriesByType("measure").filter((m) => m.name.startsWith("psf:")).map((m) => [m.name.slice(4), Math.round(performance.timeOrigin + m.startTime - t0), Math.round(m.duration), Math.round((m.detail || {}).stau || 0)]), t0).catch(() => []));
    l.push(z); console.log(`${breite} CPU×${cpu} #${n + 1}`, JSON.stringify(z)); if (!n) for (const t of teile.sort((a, b) => a[1] + a[2] - b[1] - b[2])) console.log(`   ${t[0].padEnd(18)} von ${String(t[1]).padStart(6)} bis ${String(t[1] + t[2]).padStart(6)}  Dauer ${String(t[2]).padStart(5)}  Stau ${t[3]}`);
    await s.zu();
  }
  console.log(`== ${breite} CPU×${cpu} · Stadt ${mitte(l.map((x) => x.stadt))} ms · Antwort ${mitte(l.map((x) => x.qm))} ms · ganz ${mitte(l.map((x) => x.ganz))} ms`);
}
await bank.zu(); process.exit(0);
