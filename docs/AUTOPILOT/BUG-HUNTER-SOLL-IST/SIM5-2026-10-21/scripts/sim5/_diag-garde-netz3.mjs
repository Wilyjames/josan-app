// Diagnostic (3) : capture aussi les requetes ECHOUEES (requestfailed), pas
// seulement les reponses recues, pour voir si la requete auth/v1/token part
// seulement et echoue, ou ne part jamais.
import { chromium } from "@playwright/test";
import { resoudreCheminChromium, STAGING, mondeDuCompte } from "./comptes.mjs";
import { gardeSetzen } from "../../../../../../scripts/v10/lauf4/ecran/netz.mjs";
import { connecter } from "./porte.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
    const tout = [];
    context.on("request", (r) => { if (/supabase\.co|\/auth\//.test(r.url())) tout.push({ t: "request", m: r.method(), u: r.url().slice(0, 140) }); });
    context.on("requestfailed", (r) => { if (/supabase\.co|\/auth\//.test(r.url())) tout.push({ t: "requestfailed", m: r.method(), u: r.url().slice(0, 140), err: r.failure() && r.failure().errorText }); });
    context.on("response", (r) => { if (/supabase\.co|\/auth\//.test(r.url())) tout.push({ t: "response", m: r.request().method(), u: r.url().slice(0, 140), status: r.status() }); });
    await gardeSetzen(context, () => {}, { basis: STAGING, lesenOffen: true });
    const page = await context.newPage();
    page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE ERR:", m.text().slice(0, 250)); });
    page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 300)));
    await page.goto(new URL("/", STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
    const resultat = await connecter(page, { konto: "p-rolle-kraftstoff", mail: "p-rolle-kraftstoff@josan-test.invalid", welt: mondeDuCompte("p-rolle-kraftstoff"), nachSekunden: 45 });
    console.log("Résultat connecter():", JSON.stringify({ lebt: resultat.lebt, zustand: resultat.zustand, grund: resultat.grund }, null, 2));
    console.log("Requetes/reponses pertinentes (dans l'ordre):");
    for (const e of tout) console.log(" ", JSON.stringify(e));
    console.log(`Total: ${tout.length}`);
    await context.close();
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
