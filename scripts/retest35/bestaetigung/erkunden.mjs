// Erkundung : was sieht ein Konto nach der Anmeldung ?
import { browserStarten, kontext, anmelden, text, bild, warte } from "./gemeinsam.mjs";
const [konto, welt] = process.argv.slice(2);
const b = await browserStarten();
const ctx = await kontext(b, "desktop");
const p = await ctx.newPage();
const r = await anmelden(p, konto, welt || undefined);
console.log(JSON.stringify(r));
await warte(3000);
console.log((await text(p)).slice(0, 2500));
await bild(p, `erkunden-${konto}`);
await b.close();
