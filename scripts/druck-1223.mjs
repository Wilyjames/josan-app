// Impression A4 de chaque écran qui a un bouton « Drucken » (monde inventé) : node scripts/druck-1223.mjs <sortie> <profil> <vue,vue…>
import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs"; import fs from "node:fs"; import path from "node:path";
const [aus, drole, vues] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean), ...(process.env.DIST ? { dist: process.env.DIST, bauen: false } : {}) });
const s = await bank.sitzung({ drole, breite: 1440, hoehe: 900, planspiel: false, dunkel: false });
for (const v of vues.split(",")) {
  await s.geh("/" + v); await s.ruhig(15000, 900);
  const kn = await s.page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => /drucken|pdf/i.test(b.textContent)).map((b) => b.textContent.trim()));
  if (process.env.CSS) await s.page.addStyleTag({ content: (await import(path.resolve("src/styles/druck1223.js"))).DRUCK_CSS });   // essai sans rebâtir
  await s.page.emulateMedia({ media: "print" }); await s.page.pdf({ path: path.join(aus, `${drole}-${v.replace(/\W/g, "_")}.pdf`), format: "A4", preferCSSPageSize: true, printBackground: false });
  await s.page.emulateMedia({ media: "screen" }); console.log(v, JSON.stringify(kn));
}
await s.zu(); await bank.zu();
