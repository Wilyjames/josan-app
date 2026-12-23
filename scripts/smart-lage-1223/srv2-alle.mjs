// SRV2-SCHNELL — relève toutes les demandes de chaque écran (base inventée) ; rejouées ensuite par scripts/srv2-schnell/wieder17.mjs. KARTE=… BANK_TMP=… DIST=… node scripts/smart-lage-1223/srv2-alle.mjs <profil,…> <sortie.json>
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { MODUL_KARTE } from "../../src/lib/rechteModulKarte.js";
const [profile, aus] = process.argv.slice(2);
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: ["zwilling:nach_planspiel_1223", "josan:zwilling_eins_1223"] });
const alles = {};
for (const drole of profile.split(",")) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }); await s.ruhig(20000, 1500);
  const alt = s.rest.behandeln.bind(s.rest); let vue = "start"; const l = [];
  s.rest.behandeln = async (r) => { const v = vue, t = performance.now(), a = await alt(r); l.push({ vue: v, d: Math.round(performance.now() - t), m: r.method, url: r.url, body: r.body || null, accept: r.headers.accept, prefer: r.headers.prefer, s: a.status, n: String(a.body || "").length }); return a; };
  for (const v of ["start", ...Object.keys(MODUL_KARTE)]) { vue = v; try { if (v !== "start") await s.geh("/" + v); else { await s.page.reload(); } await s.page.waitForTimeout(700); await s.ruhig(9000, 900); } catch (e) { console.log(v, String(e).slice(0, 80)); } }
  alles[drole] = l; console.log(drole, l.length); await s.zu();
}
fs.writeFileSync(aus, JSON.stringify(alles)); await bank.zu(); process.exit(0);
