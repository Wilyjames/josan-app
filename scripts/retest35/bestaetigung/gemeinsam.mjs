// RETEST 3.5 · Kreislauf 4 « Bestätigung » — outils communs.
// Staging seulement ; le mot de passe ne passe que par la porte de la maison
// (anmeldenVt2609ImFenster → geheimnisLesen → JOSAN_V10_KAMPAGNE_PASSWORT).
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

export const BASIS = "https://josan-app-staging.josan-cockpit.workers.dev";
export const BELEG = "docs/AUTOPILOT/RETEST35/bestaetigung";
export const VIEWPORT = { desktop: { width: 1280, height: 860 }, telefon: { width: 390, height: 844 } };

if (/pw:/i.test(String(process.env.DEBUG || "")) || process.env.PWDEBUG) throw new Error("journaux Playwright actifs : refus");

export async function browserStarten() { return chromium.launch(); }

export async function kontext(browser, form = "desktop", storageState) {
  const ctx = await browser.newContext({ viewport: VIEWPORT[form], colorScheme: "light", locale: "de-DE", timezoneId: "Europe/Berlin", storageState });
  ctx.on("page", () => {});
  // garde : rien hors du staging et de la base Supabase du staging
  const erlaubt = [new URL(BASIS).host, new URL(process.env.VITE_SUPABASE_URL_STAGING || "https://x.invalid").host];
  await ctx.route("**/*", (r) => { const h = new URL(r.request().url()).host; return erlaubt.includes(h) ? r.continue() : r.abort(); });
  return ctx;
}

export async function anmelden(page, konto, welt) {
  await page.goto(BASIS, { waitUntil: "domcontentloaded", timeout: 90000 });
  const r = await anmeldenVt2609ImFenster(page, { karte: { konto: `${konto}@josan-test.invalid`, kurz: konto }, sekunden: 45, welt });
  return { lebt: r.lebt, zustand: r.zustand, grund: r.grund };
}

export async function text(page) { return (await page.evaluate(() => document.body.innerText)).replace(/[ \t]+/g, " "); }
export async function bild(page, name) { await page.screenshot({ path: `${BELEG}/${name}.png`, fullPage: false }); return `${BELEG}/${name}.png`; }
export const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// La carte RETEST35 du Plan du Mitarbeiter (semaine KW 45) et sa marque.
export const KARTE_XPATH = "xpath=ancestor::*[.//*[@data-anker='bestaetigung.zeile']][1]";
export async function maPlanKw45(p) {
  await p.getByText("Plan", { exact: true }).first().click(); await warte(3000);
  for (let i = 0; i < 4; i++) { if (/KW 45/.test(await text(p))) break; await p.getByText("›", { exact: true }).last().click(); await warte(2500); }
  const karte = p.getByText("RETEST35 Bestätigung", { exact: true }).first().locator(KARTE_XPATH);
  await karte.scrollIntoViewIfNeeded();
  return karte;
}
export async function markeLesen(karte) {
  const m = karte.locator('[data-anker="bestaetigung.uhrzeit-geaendert"]');
  const n = await m.count();
  return { marke: n > 0, markeText: n ? (await m.first().innerText()).replace(/\s+/g, " ") : "", status: (await karte.locator(".bst-pill").first().innerText().catch(() => "")).replace(/\s+/g, " ") };
}
