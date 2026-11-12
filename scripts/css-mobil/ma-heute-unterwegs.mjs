// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:35Z, AUDIT DE PARITÉ, bloquant) — Heute palette ne montait plus UnterwegsLeiste,
//  la SEULE à lancer la file hors ligne (unterwegs-sync : au montage, à l'événement `online`, « Jetzt übertragen »).
//  Une signature prise sans réseau ne repartait plus. La sonde, sur le vrai Heute (monde palette, MA-13 et MA-2) :
//   · sans geste en file : la bande se tait (rien à l'écran, les images palette ne bougent pas), MAIS le module de
//     synchro est chargé et un écouteur `online` qui relance la synchro est posé ;
//   · un geste « ausstehend » sur l'appareil : la carte « Unterwegs » (habit palette) le montre, la synchro est
//     partie au montage (résultat, ou le geste rejugé : « Erneut prüfen », le document du semis n'étant pas sur le serveur), « Jetzt übertragen » est là ; dans la page, rien de coupé.
//  390 et 1440, clair et sombre. Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-heute-unterwegs.mjs [url] [sortie.json] [--mutant]
//   --mutant : le module de synchro bloqué et la bande cachée (Heute d'avant la correction) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-heute-unterwegs.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["ma-13", "ma-2"]) for (const geste of [false, true]) for (const w of [390, 1440]) for (const thema of ["hell", "dunkel"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage();
  let syncGeladen = false; p.on("requestfinished", (r) => { if (/unterwegs-sync\.js/.test(r.url())) syncGeladen = true; });
  if (MUTANT) await p.route(/unterwegs-sync\.js/, (r) => r.abort());
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.evaluate(async (g) => { const { kontoAktuell } = await import("/src/lib/storage.js");
    if (!g) { localStorage.removeItem("unterwegs:gesten"); return; }
    localStorage.setItem("unterwegs:gesten", JSON.stringify({ v: 1, gesten: [{ ereignisId: "uw-sonde-1", konto: kontoAktuell() || null, status: "ausstehend",
      art: "unterschreiben", gesteAm: "2026-11-09T06:10:00.000Z", dokumentId: "d-sonde-1", betreff: "Leistungsnachweis KW 45" }] })); }, geste);
  await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForSelector('[data-anker="ma-heute"]', { timeout: 30000 }); await p.waitForTimeout(2500);
  if (MUTANT) await p.addStyleTag({ content: '.maapp [data-anker="ln-unterwegs"]{display:none!important}' });
  const cdp = await ctx.newCDPSession(p);
  const { result: win } = await cdp.send("Runtime.evaluate", { expression: "window" });
  const { listeners } = await cdp.send("DOMDebugger.getEventListeners", { objectId: win.objectId });
  let onlineSync = false;
  await cdp.send("Debugger.enable");   // l'écouteur `online` de la bande : son corps (les deux lignes) relance `uebertragen()`
  for (const l of listeners.filter((x) => x.type === "online")) {
    const { scriptSource } = await cdp.send("Debugger.getScriptSource", { scriptId: l.scriptId });
    if (/uebertragen\(\)/.test(scriptSource.split("\n").slice(l.lineNumber, l.lineNumber + 2).join("\n").slice(l.columnNumber))) onlineSync = true;
  }
  const r = await p.evaluate(() => {
    const k = document.querySelector('[data-anker="ln-unterwegs"]'); const sicht = !!k && k.getClientRects().length > 0 && getComputedStyle(k).display !== "none";
    if (!sicht) return { karte: false };
    const q = k.getBoundingClientRect(); const seite = document.querySelector('[data-anker="ma-heute"]').getBoundingClientRect();
    return { karte: true, palette: k.classList.contains("mx-card") && k.classList.contains("mx-q-uw"),
      geste: !!k.querySelector('[data-anker="ln-unterwegs-geste"]'), knopf: !!k.querySelector('[data-anker="ln-unterwegs-uebertragen"]'),
      gelaufen: !!k.querySelector('[data-anker="ln-unterwegs-ergebnis"],[data-anker="ln-unterwegs-fehler"],[data-anker="ln-unterwegs-wartet"],[data-anker="ln-unterwegs-geste"]:not([data-status="ausstehend"])'),
      drin: q.left >= seite.left - 0.5 && q.right <= seite.right + 0.5, gekappt: k.scrollWidth > k.clientWidth + 1 };
  });
  const fehler = [];
  if (!syncGeladen) fehler.push("module de synchro non chargé");
  if (!onlineSync) fehler.push("aucun écouteur online qui relance la synchro");
  if (!geste && r.karte) fehler.push("bande visible sans geste (image palette changée)");
  if (geste) { if (!r.karte) fehler.push("geste en file invisible"); else {
    if (!r.palette) fehler.push("bande sans habit palette"); if (!r.geste) fehler.push("geste absent de la bande");
    if (!r.knopf) fehler.push("« Jetzt übertragen » absent"); if (!r.gelaufen) fehler.push("synchro pas partie au montage");
    if (!r.drin || r.gekappt) fehler.push("bande hors page ou coupée"); } }
  out.faelle[`${mid}-${geste ? "geste" : "leer"}-${w}-${thema}`] = { syncGeladen, onlineSync, ...r, fehler }; rot += fehler.length;
  if (geste && w === 390 && !MUTANT && pos[2]) await p.locator('[data-anker="ln-unterwegs"]').screenshot({ path: `${pos[2]}-${mid}-${thema}.png` }).catch(() => null);
  await ctx.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, a: out.faelle["ma-13-geste-390-hell"], b: out.faelle["ma-2-leer-1440-dunkel"] })); process.exit(0);
