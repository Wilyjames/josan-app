// SRV2 (24.12.2026) — un compte qui n'a encore rien de gardé : quand la ville est-elle prête d'avance, et l'ouverture en souffre-t-elle ? App montée, base inventée.
//   BANK_TMP=<d> node scripts/srv2-schnell/josan-voraus.mjs --karte <CLES.tsv> [--an cles] [--mal 3] [--cpu 1] [--dist d]
//  « Lage » : le dernier changement du texte de l'accueil dans les 9 premières secondes ; « Sperren » : les moments où l'écran est bloqué plus de 50 ms, jusqu'à 20 s ; « bereit » : la lecture est rangée.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bank = await bankStarten({ karte: arg("karte"), an: (arg("an", "") || "").split(",").filter(Boolean), dist: arg("dist") });
const s = await bank.sitzung({ drole: arg("profil", "chefin"), planspiel: false, fremdRest: async ({ url }) => { await warte(60); return /\/notifications\?.*zurueck_grund/.test(decodeURIComponent(url)) ? { status: 200, body: "[]" } : null; } }), p = s.page;
if (Number(arg("cpu", 1)) > 1) await (await s.ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: Number(arg("cpu")) });
await p.addInitScript(() => { window.__l = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ["longtask"] }); window.__t = []; let a = null; setInterval(() => { const t = (document.querySelector("main") || document.body || {}).innerText || ""; if (t !== a) { a = t; window.__t.push(Math.round(performance.now())); } }, 100); });
for (let i = 0; i < Number(arg("mal", 3)); i++) {
  await bank.db.query("delete from public.planspiel_fassung"); await bank.db.query("delete from public.zwilling_neu_berechnet").catch(() => {}); const n0 = s.rufe.length; await p.goto(bank.APP + "/", { waitUntil: "domcontentloaded" }); const t0 = Date.now(); let bereit = null;
  while (Date.now() - t0 < 45000 && !bereit) { await warte(250); if (Number((await bank.db.query("select count(*) n from public.planspiel_fassung")).rows[0].n) >= 3) bereit = Date.now() - t0; } if (Date.now() - t0 < 20500) await warte(20500 - (Date.now() - t0));
  const [l, t] = await p.evaluate(() => [window.__l, window.__t]), in20 = l.filter(([a]) => a < 20000);
  console.log(JSON.stringify({ lauf: i + 1, bereit, lage: t.filter((x) => x < 9000).at(-1), sperren: in20.length, sperreSumme: in20.reduce((a, [, d]) => a + d, 0), laengste: Math.max(0, ...in20.map(([, d]) => d)), nach5s: in20.filter(([a]) => a > 5000).reduce((a, [, d]) => a + d, 0), rufe: s.rufe.length - n0 }));
}
await bank.zu(); process.exit(0);
