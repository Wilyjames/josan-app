// Garde un Chromium ouvert (port CDP local) avec un contexte par rôle,
// pour piloter le retest pas à pas avec `schritt.mjs`. Sessions en mémoire seulement.
import { chromium } from "playwright";
import { kontext, anmelden, warte } from "./gemeinsam.mjs";
const rollen = process.argv.slice(2); // ex. el:p-rolle-einsatzleiter:desktop ma:p-rolle-mitarbeiter:telefon
const b = await chromium.launch({ args: ["--remote-debugging-port=9333"] });
for (const r of rollen) {
  const [kurz, konto, form] = r.split(":");
  const ctx = await kontext(b, form || "desktop");
  const p = await ctx.newPage();
  console.log(kurz, JSON.stringify(await anmelden(p, konto)));
  await p.evaluate((k) => { window.name = k; }, kurz);
}
console.log("BEREIT");
setInterval(() => {}, 1 << 30);
