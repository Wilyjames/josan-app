// ============================================================
//  EXT-03 · 28.10.2026 — LE BALAYAGE « KEIN SCHREIBEN BEIM ÖFFNEN » DU QM.
//  LOCAL SEULEMENT : `npx vite --port 5199` puis
//    node scripts/ext03/qm-oeffnen-ohne-schreiben.mjs [vue,vue,…] [--url http://localhost:5199]
//  Ouvre ?demo=dispo, choisit le profil Qualitätsmanagement, puis chaque vue
//  par l'adresse de la maison ; compte toute écriture du stockage (le magasin
//  de démo ET la file du Verlauf `verlauf:offen`) pendant l'ouverture. Seules
//  les clés d'interface (`josan:navigation`, miroirs `spiegel:*`) sont admises.
//  Sortie 1 si une vue écrit.
// ============================================================
import { chromium } from "../lib/playwright-garde.mjs";

const arg = process.argv.slice(2);
const url = arg.includes("--url") ? arg[arg.indexOf("--url") + 1] : "http://localhost:5199";
const VUES = (arg.find((a) => !a.startsWith("--") && a !== url) ||
  "qmcockpit,abweichungen,auditmappe,dokumentation,projekte,dokumente,durchfuehrung,bestaetigungen,datencenter,berichte,verlauf").split(",");
const ERLAUBT = /^(josan:navigation|spiegel:|spiegelstand:|lswt-)/;

const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const p = await b.newPage();
await p.addInitScript(() => {
  window.__schreib = []; window.__mess = false;
  const set = Storage.prototype.setItem, rm = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (k, v) { if (window.__mess) window.__schreib.push(k); return set.call(this, k, v); };
  Storage.prototype.removeItem = function (k) { if (window.__mess) window.__schreib.push(k); return rm.call(this, k); };
});
await p.goto(url + "/?demo=dispo"); await p.waitForTimeout(5000);
await p.getByText("Qualitätsmanagement", { exact: false }).first().click(); await p.waitForTimeout(6000);
let rot = 0;
for (const v of VUES) {
  await p.evaluate(() => { window.__schreib = []; window.__mess = true; });
  await p.evaluate((v) => { history.pushState({ josanOrt: "/" + v }, "", "/" + v + "?demo=dispo");
    dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + v } })); }, v);
  await p.waitForTimeout(5000);
  const s = [...new Set(await p.evaluate(() => window.__schreib))].filter((k) => !ERLAUBT.test(k));
  await p.evaluate(() => { window.__mess = false; });
  if (s.length) rot++;
  console.log(`${s.length ? "ROT " : "ok  "} ${v}${s.length ? " → " + s.join(", ") : ""}`);
}
await b.close();
process.exit(rot ? 1 : 0);
