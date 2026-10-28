// « Un appareil » : un profil Chromium persistant (hors dépôt), même localStorage
// pour tous les comptes qui s'y connectent l'un après l'autre.
// node geraet.mjs <profilDir> <form> <konto|-> '<code js avec p, warte, text, bild, anmelden>'
import { chromium } from "playwright";
import { BASIS, VIEWPORT, anmelden, text, bild, warte, maPlanKw45, markeLesen } from "./gemeinsam.mjs";
const [dir, form, konto, code] = process.argv.slice(2);
const ctx = await chromium.launchPersistentContext(dir, { viewport: VIEWPORT[form], colorScheme: "light", locale: "de-DE", timezoneId: "Europe/Berlin" });
const erlaubt = [new URL(BASIS).host, new URL(process.env.VITE_SUPABASE_URL_STAGING || "https://x.invalid").host];
await ctx.route("**/*", (r) => { const h = new URL(r.request().url()).host; return erlaubt.includes(h) ? r.continue() : r.abort(); });
const p = ctx.pages()[0] || await ctx.newPage();
await p.goto(BASIS, { waitUntil: "domcontentloaded", timeout: 90000 });
await warte(8000);
const F = Object.getPrototypeOf(async function () {}).constructor;
try {
  const r = await new F("p", "warte", "text", "bild", "anmelden", "konto", "maPlanKw45", "markeLesen", code)(p, warte, text, bild, (k) => anmelden(p, k), konto, maPlanKw45, markeLesen);
  if (r !== undefined) console.log(typeof r === "string" ? r : JSON.stringify(r, null, 1));
} catch (e) { console.log("FEHLER", String(e.message).split("\n")[0]); process.exitCode = 1; }
await ctx.close();
