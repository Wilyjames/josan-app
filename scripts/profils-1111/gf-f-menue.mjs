// PROFILS 1111 · M2.p-gf-f · liste le menu (data-view = libellé) d'un rôle.  node scripts/profils-1111/gf-f-menue.mjs --rolle chefin|master
import { starten } from "./gf-f-lib.mjs";
const i = process.argv.indexOf("--rolle"); const rolle = i < 0 ? "chefin" : process.argv[i + 1];
const h = await starten(); const c = await h.kontext(1440); const p = await c.newPage(); await h.anmelden(p, rolle);
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view") + "=" + e.innerText.trim().replace(/\s+/g, " ").slice(0, 30)))));
await h.schluss(); process.exit(0);
