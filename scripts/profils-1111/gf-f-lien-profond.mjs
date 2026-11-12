// ============================================================
//  PROFILS 1111 · M2.p-gf-f · SONDE : lien profond et rechargement.
//  Ouvre un écran par le menu, puis RECHARGE (F5) ; et ouvre l'adresse directement dans un onglet neuf déjà connecté.
//  Suit l'adresse (location.pathname) toutes les 100 ms et note chaque pushState / replaceState.
//    node scripts/profils-1111/gf-f-lien-profond.mjs [--rolle master] [--taille 1440] [--views koord,assistent,lohnmonat]
// ============================================================
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "master"); const taille = Number(arg("taille", "1440")); const views = arg("views", "koord,assistent,lohnmonat").split(",");
const h = await starten(); const c = await h.kontext(taille);
await c.addInitScript(() => { const spur = (window.__spur = []); const t0 = performance.now();
  for (const f of ["pushState", "replaceState"]) { const o = history[f].bind(history); history[f] = (s, t, u) => { spur.push(`${Math.round(performance.now() - t0)}ms ${f} ${u}`); return o(s, t, u); }; }
  let letzt = ""; setInterval(() => { if (location.pathname !== letzt) { letzt = location.pathname; spur.push(`${Math.round(performance.now() - t0)}ms ort ${letzt}`); } }, 100); });
const page = await c.newPage(); await h.anmelden(page, rolle);
const aktiv = () => page.evaluate(() => { const a = document.querySelector("nav.side-nav [data-view].active, nav.side-nav [data-view][aria-current]"); return `${location.pathname} aktiv=${a ? a.getAttribute("data-view") : "-"}`; });
for (const v of views) {
  await h.menue(page, v); await warten(1500); const vor = await aktiv();
  await page.reload({ waitUntil: "load" }); await warten(6000);
  console.log(`F5    ${v}: avant ${vor} → après ${await aktiv()}\n   ${(await page.evaluate(() => window.__spur.slice(0, 12))).join("\n   ")}`);
  const p2 = await c.newPage(); await p2.goto(h.APP + v, { waitUntil: "load" }); await warten(6000);
  console.log(`LIEN  ${v}: ${await p2.evaluate(() => { const a = document.querySelector("nav.side-nav [data-view].active, nav.side-nav [data-view][aria-current]"); return `${location.pathname} aktiv=${a ? a.getAttribute("data-view") : "-"}`; })}\n   ${(await p2.evaluate(() => window.__spur.slice(0, 12))).join("\n   ")}`);
  await p2.close();
}
await h.schluss(); process.exit(0);
