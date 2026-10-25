// Diagnostic ponctuel (2) : meme geste que _diag-garde-netz.mjs, avec un
// delai de soumission etendu (90s) et le relevé des STATUTS HTTP reels des
// requetes auth/supabase, pour voir si la maison se pose plus tard qu'avant,
// ou si l'authentification elle-meme echoue sans que la garde en soit la cause.
import { chromium } from "@playwright/test";
import { resoudreCheminChromium, STAGING, mondeDuCompte } from "./comptes.mjs";
import { gardeSetzen } from "../../../../../../scripts/v10/lauf4/ecran/netz.mjs";
import { connecter } from "./porte.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
    const resps = [];
    context.on("response", (r) => {
      if (/supabase\.co|\/auth\//.test(r.url())) resps.push(`${r.status()} ${r.request().method()} ${r.url().slice(0, 120)}`);
    });
    await gardeSetzen(context, () => {}, { basis: STAGING, lesenOffen: true });
    const page = await context.newPage();
    page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE ERR:", m.text().slice(0, 200)); });
    page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 300)));
    await page.goto(new URL("/", STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
    const resultat = await connecter(page, { konto: "p-rolle-kraftstoff", mail: "p-rolle-kraftstoff@josan-test.invalid", welt: mondeDuCompte("p-rolle-kraftstoff"), nachSekunden: 90 });
    console.log("Résultat connecter() (90s):", JSON.stringify(resultat, null, 2));
    console.log("Réponses réseau pertinentes:", JSON.stringify(resps, null, 2));
    await context.close();
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
