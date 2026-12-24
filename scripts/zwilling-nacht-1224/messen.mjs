// ZWILLING-SMART-3 · 24.12.2026 — T3 : ce que la répétition coûte, mesuré dans l'app montée (monde inventé du banc commun).
//  Temps du calcul (Worker), par jour, pour demain et les six jours suivants ; et les appels au serveur pendant le calcul.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/zwilling-nacht-1224/messen.mjs <fichier.json> [profil]
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "messen.json", drole = "einsatzleiter"] = process.argv.slice(2);
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:nacht_probe_1224", ...(process.env.AN || "").split(",").filter(Boolean)], ...(process.env.DIST ? { dist: process.env.DIST } : {}),
  zusatz: 'window.__zwMessen = (tag) => import("./modules/zwillingNacht/rechnen.js").then((m) => m.probeHolen({ tag })).then((r) => (r ? { ms: r.ms, wo: r.wo, tag: r.probe.tag, von: r.probe.von, zahl: r.probe.zahl, plaene: (r.probe.plaene || []).length } : null));' });
const s = await bank.sitzung({ drole, breite: 1440, hoehe: 900, planspiel: false });
await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/lage"); await s.ruhig(20000, 1500);
const tagIn = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(Date.now() + n * 86400000));
const out = { drole, tage: [] };
for (let n = 1; n <= 7; n += 1) {
  const vorher = s.rufe.length, t0 = Date.now();
  const r = await s.page.evaluate((tag) => window.__zwMessen(tag), tagIn(n));
  out.tage.push({ tag: tagIn(n), wand: Date.now() - t0, ...r, serverRufe: s.rufe.slice(vorher).map((x) => `${x[0]} ${x[1].split("/").pop()} ${x[2]} ms`) });
  fs.writeFileSync(aus, JSON.stringify(out, null, 1));
}
await s.zu(); await bank.zu(); process.exit(0);
