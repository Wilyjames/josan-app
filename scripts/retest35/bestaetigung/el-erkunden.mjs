// Erkundung : le Wochenplan de l'Einsatzleiter. Session hors du dépôt (scratchpad).
import { existsSync } from "node:fs";
import { browserStarten, kontext, anmelden, text, bild, warte } from "./gemeinsam.mjs";
const STATE = process.env.RETEST_STATE_EL; // chemin hors dépôt
const schritte = process.argv.slice(2);
const b = await browserStarten();
const ctx = await kontext(b, "desktop", STATE && existsSync(STATE) ? STATE : undefined);
const p = await ctx.newPage();
await p.goto("https://josan-app-staging.josan-cockpit.workers.dev", { waitUntil: "domcontentloaded", timeout: 90000 });
await warte(6000);
if (!(await p.locator(".side, nav.side, aside.side").count())) { console.log(JSON.stringify(await anmelden(p, "p-rolle-einsatzleiter"))); await warte(2000); }
if (STATE) await ctx.storageState({ path: STATE });
for (const s of schritte) {
  const i = s.indexOf("="); const art = s.slice(0, i), arg = s.slice(i + 1);
  if (art === "klick") await p.getByText(arg, { exact: true }).first().click();
  else if (art === "klickt") await p.getByText(arg).first().click();
  else if (art === "sel") await p.locator(arg).first().click();
  else if (art === "text") console.log((await text(p)).slice(0, Number(arg || 4000)));
  else if (art === "bild") await bild(p, arg);
  else if (art === "js") { const F = Object.getPrototypeOf(async function () {}).constructor; const r = await new F("p", "warte", "text", "bild", s.slice(3))(p, warte, text, bild); if (r !== undefined) console.log(typeof r === "string" ? r : JSON.stringify(r)); }
  else if (art === "html") console.log((await p.locator(arg).first().innerHTML()).slice(0, 4000));
  await warte(1500);
}
await b.close();
