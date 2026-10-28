// Erkundung : le Plan du MA (onglet « Plan »), semaine courante et suivante.
import { browserStarten, kontext, anmelden, text, bild, warte } from "./gemeinsam.mjs";
const b = await browserStarten();
const ctx = await kontext(b, "desktop");
const p = await ctx.newPage();
console.log(JSON.stringify(await anmelden(p, "p-rolle-mitarbeiter")));
await warte(2500);
const spaeter = p.getByText("Später einrichten — direkt zur App");
if (await spaeter.count()) await spaeter.first().click();
await p.getByText("Plan", { exact: true }).first().click();
await warte(3000);
for (let i = 0; i < 4; i++) {
  const t = await text(p);
  const kw = (t.match(/KW \d+[^\n]*/) || [""])[0], ein = (t.match(/\d+ Einsätze[^\n]*/) || [""])[0];
  console.log("==", kw, "|", ein, "| anker", await p.locator('[data-anker="bestaetigung.zeile"]').count());
  if (!/^0 Einsätze/.test(ein)) console.log(t.split("Notfall")[0].split("Freie Tage")[1]?.slice(0, 1500));
  await p.getByText("›", { exact: true }).first().click(); await warte(2500);
}
console.log("ANKER", await p.locator('[data-anker="bestaetigung.zeile"]').count(), await p.locator('[data-anker="bestaetigung.uhrzeit-geaendert"]').count());
await bild(p, "erkunden-ma-plan");
await b.close();
