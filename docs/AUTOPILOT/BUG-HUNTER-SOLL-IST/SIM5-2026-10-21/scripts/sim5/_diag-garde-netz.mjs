// Diagnostic ponctuel : reproduit EXACTEMENT ce que anmelden.mjs#kontoAnmelden
// pose (gardeSetzen de netz.mjs, lesenOffen:true, basis=STAGING) PUIS joue le
// vrai geste de connexion (connecter() de porte.mjs), avec un journal VERBEUX
// de chaque requete jugee pertinente (methode, url, verdict, raison).
import { chromium } from "@playwright/test";
import { resoudreCheminChromium, STAGING, mondeDuCompte } from "./comptes.mjs";
import { gardeSetzen, darfDurch } from "../../../../../../scripts/v10/lauf4/ecran/netz.mjs";
import { connecter } from "./porte.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
    const journal = [];
    await context.route("**/*", async (route) => {
      const req = route.request();
      const url = req.url();
      const m = req.method();
      const d = darfDurch(m, url, { basis: STAGING, lesenOffen: true });
      journal.push({ methode: m, url: url.slice(0, 160), durch: d.durch, grund: d.grund });
      if (d.durch) { await route.continue(); return; }
      await route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    await page.goto(new URL("/", STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
    const resultat = await connecter(page, { konto: "p-rolle-kraftstoff", mail: "p-rolle-kraftstoff@josan-test.invalid", welt: mondeDuCompte("p-rolle-kraftstoff") });
    console.log("Résultat connecter():", JSON.stringify(resultat, null, 2));
    const pertinent = journal.filter((j) => /supabase\.co|\/auth\//.test(j.url));
    console.log(JSON.stringify(pertinent, null, 2));
    console.log(`Total requetes jugees: ${journal.length}, pertinentes: ${pertinent.length}, bloquees pertinentes: ${pertinent.filter((j) => !j.durch).length}`);
    await context.close();
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
