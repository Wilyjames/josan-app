// Train Kraftstoff — connexion initiale via la garde du jeu REEL
// (garde-reseau.mjs + porte.mjs#connecter, le chemin qui a reussi dans le
// diagnostic de cette passe), car kontoAnmelden/netz.mjs (le chemin par
// defaut de comptes.mjs#ouvrirCompte pour un etat absent) a echoue a
// plusieurs reprises ce jour avec la signature DEJA CONNUE de BLANC-S1bis-002
// (« Keine Verbindung zum Server », kein_netz, APRES un POST auth/v1/token a
// 200, sans bandeau) -- contre-verifiee ici independamment, sur un AUTRE
// compte (p-rolle-kraftstoff) qu'einsatzleiter, le meme jour.
// Une fois l'etat ecrit, comptes.mjs#ouvrirCompte le relit directement et
// n'a plus besoin de repasser par kontoAnmelden.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resoudreCheminChromium, STAGING, SIM5_STATE_DIR, mondeDuCompte } from "./comptes.mjs";
import { statePfad, stateSchreiben, originVon } from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { gardeJeuPoser, supabaseHosts } from "./garde-reseau.mjs";
import { connecter } from "./porte.mjs";

async function essai(n) {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
    const hotes = supabaseHosts();
    const abandons = [];
    const garde = await gardeJeuPoser(context, { hotes, compte: "p-rolle-kraftstoff", melde: (n2) => abandons.push(n2), geste: () => ({ id: "login" }) });
    if (!garde) throw new Error("garde reseau non posee");
    const page = await context.newPage();
    await page.goto(new URL("/", STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
    const r = await connecter(page, { konto: "p-rolle-kraftstoff", mail: "p-rolle-kraftstoff@josan-test.invalid", welt: mondeDuCompte("p-rolle-kraftstoff"), nachSekunden: 45 });
    console.log(`  essai ${n} : ${JSON.stringify({ lebt: r.lebt, zustand: r.zustand, grund: r.grund })}`);
    if (r.lebt) {
      const state = await context.storageState();
      const res = stateSchreiben(statePfad(SIM5_STATE_DIR, "p-rolle-kraftstoff"), state, originVon(STAGING));
      console.log(`  etat ecrit : ${JSON.stringify(res)}`);
    }
    if (abandons.length) console.log(`  abandons garde: ${abandons.length}`);
    await context.close();
    return r.lebt;
  } finally {
    await browser.close().catch(() => {});
  }
}

async function main() {
  for (let n = 1; n <= 3; n++) {
    const ok = await essai(n);
    if (ok) { console.log("CONNEXION REUSSIE, etat sauve."); process.exit(0); }
  }
  console.error("ECHEC apres 3 essais.");
  process.exit(1);
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
