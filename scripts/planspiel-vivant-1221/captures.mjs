// ============================================================
//  PLANSPIEL VIVANT 21.12 — preuve visuelle et mesure : la ville (planspiel.gen.js) démarrée dans Chromium « comme dans
//  l'app » (window.PL_APP posé), 390 et 1280. Séquence de 4 images (0 · 0,5 · 1 · 1,5 s) et mesure sur 4 s :
//   · décor : nombre de repeintures des lumières des voies par seconde (cx qui change) — attendu ≈ 20/s ;
//   · fluidité : images rAF de plus de 50 ms (saccades) ;
//   · prefers-reduced-motion : 0 repeinture (ville figée, lisible).
//  Dossiers de la séquence : DÉMONSTRATION de capture (PL.appLeben remplacé dans la page seulement, jamais dans l'app).
//  Usage : node scripts/planspiel-vivant-1221/captures.mjs [<planspiel.gen.js>] [<dossier des images>]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen, buendeln } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";

const GEN = process.argv[2] || "src/modules/planspiel1215/host/planspiel.gen.js";
const AUS = process.argv[3] || "docs/captures/planspiel-vivant-1221";
const BUEHNE = `
import { planspielStarten, PS_CSS } from ${JSON.stringify(GEN)};
window.__start = () => {
  const s = document.createElement("style"); s.textContent = PS_CSS; document.head.appendChild(s);
  const h = document.createElement("div"); h.className = "ps1215"; h.style.height = "100vh"; document.getElementById("platz").appendChild(h);
  planspielStarten(h, { profil: "chefin", leitung: true });
  window.dispatchEvent(new Event("resize"));
};
window.__dossiers = () => {   // démonstration de capture : trois dossiers « lus » entre des profils de la ville, autopilot allumé
  const PL = window.PL, prof = [...PL.ORT.keys()].filter((k) => k.startsWith("prof.")).map((k) => k.slice(5));
  if (prof.length < 3) return 0;
  const z = (i, zustand) => ({ key: "demo" + i, nr: 2, seit: null, id: "prof." + prof[i], name: "Ablauf " + (i + 1), von: prof[i], nach: prof[(i + 2) % prof.length], zustand, text: zustand, ort: "prof." + prof[i] });
  const L = { gelesen: true, zuege: [z(0, "ok"), z(1, "zb"), z(2, "eng")], autopilot: true };
  PL.appLeben = () => L; PL.karte.zuege(L.zuege); PL.karte.wecken(); return prof.length;
};
window.__messen = (ms) => new Promise((fertig) => {
  const lichter = [...document.querySelectorAll(".ps1215 .lichter circle")].slice(0, 12);
  let dekor = 0, bilder = 0, saccaden = 0, max = 0, alt = lichter.map((c) => c.getAttribute("cx")), t0 = performance.now(), tl = t0;
  const f = (t) => { const d = t - tl; tl = t; bilder++; if (d > 50) saccaden++; if (d > max) max = d;
    const neu = lichter.map((c) => c.getAttribute("cx")); if (neu.some((v, i) => v !== alt[i])) dekor++; alt = neu;
    if (t - t0 < ms) requestAnimationFrame(f); else fertig({ sek: (t - t0) / 1000, dekorJeSek: +(dekor / ((t - t0) / 1000)).toFixed(1), bilderJeSek: +(bilder / ((t - t0) / 1000)).toFixed(1), saccaden, maxBildMs: Math.round(max), lichter: lichter.length,
      pastillen: document.querySelectorAll(".ps1215 .fx-ding").length, hand: document.querySelectorAll(".ps1215 .fx-hand").length, kreis: (document.querySelector(".ps1215 .kreis-licht") || { style: {} }).style.display !== "none", still: document.querySelector(".ps1215 .pl-svg").classList.contains("still") }); };
  requestAnimationFrame(f);
});
`;

const c = await chromiumOeffnen(); if (!c.browser) { console.error("Chromium absent :", c.grund); process.exit(1); }
const skript = await buendeln(BUEHNE);
fs.mkdirSync(AUS, { recursive: true });
const bericht = {};
for (const [breite, hoehe] of [[390, 844], [1280, 900]]) for (const ruhig of [false, true]) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: 1, reducedMotion: ruhig ? "reduce" : "no-preference" });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#06141D}#platz{height:100vh}</style></head><body><div id="platz"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(() => window.__start());
  await page.waitForFunction(() => document.querySelector(".ps1215 .pl-svg") && document.querySelectorAll(".ps1215 .lichter circle").length > 0, null, { timeout: 60000 });
  await page.waitForTimeout(3000);
  const profile = await page.evaluate(() => window.__dossiers());
  await page.waitForTimeout(15000);   // au-delà des 12 s d'avant : la ville doit vivre encore
  const name = `${breite}${ruhig ? "-reduced" : ""}`;
  if (!ruhig) for (let i = 0; i < 4; i++) { await page.screenshot({ path: path.join(AUS, `${name}-${i}.png`) }); await page.waitForTimeout(500); }
  else await page.screenshot({ path: path.join(AUS, `${name}.png`) });
  bericht[name] = { profile, ...(await page.evaluate((ms) => window.__messen(ms), 4000)), fehler };
  await ctx.close();
}
await c.browser.close();
fs.writeFileSync(path.join(AUS, "mesure.json"), JSON.stringify({ gen: GEN, bericht }, null, 1) + "\n");
console.log(JSON.stringify(bericht, null, 1));
