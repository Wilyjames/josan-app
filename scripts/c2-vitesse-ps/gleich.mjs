// C2-VITESSE — la MÊME ville ? Ouvre le Planspiel (monde inventé d'ABNAHME) avec et sans la clé, écrit ce que l'écran montre
// (textes, lieux et leur place, éléments par genre, appels au serveur par nom, écritures) pour comparer.
//  node scripts/c2-vitesse-ps/gleich.mjs --karte <tsv> --dist d --json f [--an k] [--breiten 1440,390]
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const l = (s) => String(s || "").split(",").filter(Boolean);
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: l(arg("an")), ohne: ["concept:v2_erstes_bild_1219"], dist: arg("dist") });
const aus = {};
for (const drole of l(arg("rollen", "chefin"))) for (const breite of [0, ...l(arg("breiten", "1440,390")).map(Number)]) {   // 0 : la première session du monde rattrape des appels, elle ne compte pas
  const s = await bank.sitzung({ drole, breite: breite || 1440, planspiel: false }); const p = s.page;
  await s.geh("/plan"); await s.ruhig(); await s.geh("/mein_zwilling"); await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }); await s.ruhig(8000, 1500);
  const r0 = s.rufe.length; await p.click('[data-geste="planspiel-reiter-planspiel"]'); await p.waitForFunction(() => window.PL_APP && window.PL_APP.lesen, null, { timeout: 60000 }); await s.ruhig(20000, 1500); await p.waitForTimeout(1500);
  if (breite) aus[`${drole}-${breite}`] = await p.evaluate(() => {
    const w = document.querySelector(".ps1215"), n = (t) => t.replace(/\s+/g, " ").trim(), zahl = {}; for (const e of w.querySelectorAll("*")) { const k = e.tagName.toLowerCase(); zahl[k] = (zahl[k] || 0) + 1; }
    const svg = w.querySelector(".pl-svg"), inv = svg.getScreenCTM().inverse();
    return { text: n(w.innerText).split(/(?<=[.·:!?]) /), titel: [...w.querySelectorAll("title,[aria-label]")].map((e) => n(e.getAttribute("aria-label") || e.textContent)).sort(),
      orte: [...svg.querySelectorAll("[data-o]")].map((e) => { const r = e.getBoundingClientRect(), a = new DOMPoint(r.left, r.top).matrixTransform(inv); return [e.dataset.o, Math.round(a.x / 4), Math.round(a.y / 4), e.children.length].join(" "); }).sort(), zahl };
  }), Object.assign(aus[`${drole}-${breite}`], { rufe: s.rufe.slice(r0).map((x) => `${x[0]} ${x[1]}`).sort(), konsole: s.konsole.length });
  if (breite && arg("bild")) await p.screenshot({ path: `${arg("bild")}-${drole}-${breite}.png` });
  await s.zu();
}
fs.writeFileSync(arg("json"), JSON.stringify(aus)); await bank.zu(); process.exit(0);
