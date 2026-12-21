// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:11Z / 00:29Z, recette APRÈS-A) — la pilule « Ein Antrag von dir wartet noch auf
//  eine Antwort » (bande Josan en fin de page) flottait seule sous la 1re carte sur Plan, Material…, s'étirait au
//  bureau jusqu'au bord droit et passait sur la liste de Team près du FAB. Le suivi d'un Antrag vit dans Team > Für
//  dich > Gesendet : la pilule n'est plus sur aucun écran MA.
//  Monde démo de la recette (?dev=ma&mid=…) : enno-sandmark (réel, un Urlaub en attente) et sverre-morgental (vide, une
//  Krankmeldung en attente), les six onglets, 390 et 1440, clair et sombre : aucune phrase
//  « wartet noch auf eine Antwort » visible ; Team garde l'Antrag dans « Gesendet ».
//  Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-antrag-pille.mjs [url] [sortie.json] [--mutant]
//   --mutant : la phrase remise dans la bande (une pilule injectée dans .jd-band-ende) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-antrag-pille.json";
const TABS = ["heute", "plan", "stunden", "chat", "tank", "material"];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["enno-sandmark", "sverre-morgental"]) for (const w of [390, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.goto(BASIS + "/?dev=ma&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const f = { pille: [], fehler: [] };
  for (const t of TABS) {
    await p.locator(`[data-anker="ma-tab-${t}"]`).first().click(); await p.waitForTimeout(1200);
    if (MUTANT) await p.evaluate(() => { const e = document.querySelector(".jd-band-ende"); if (e) e.insertAdjacentHTML("afterbegin", '<span class="jd-zeile-text">Ein Antrag von dir wartet noch auf eine Antwort</span>'); });
    const da = await p.evaluate(() => [...document.querySelectorAll("body *")].some((e) => e.children.length === 0 && /wartet noch auf eine Antwort/.test(e.textContent) && e.getClientRects().length > 0));
    if (da) { f.pille.push(t); f.fehler.push(`pilule Antrag sur ${t}`); }
  }
  out.faelle[`${mid}-${w}-${thema}`] = f; rot += f.fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, a: out.faelle["enno-sandmark-390-hell"] })); process.exit(0);
