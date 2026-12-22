// C2-VITESSE — la MÊME ville ? Ouvre le Planspiel (monde inventé d'ABNAHME) avec et sans la clé, écrit ce que l'écran montre
// (textes, lieux et leur place, éléments par genre, appels au serveur par nom, écritures) pour comparer.
//  node scripts/c2-vitesse-ps/gleich.mjs --karte <tsv> --dist d --json f [--an k] [--wechsel clé] [--laeufe 3] [--breiten 1440,390] [--bild préfixe]
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const l = (s) => String(s || "").split(",").filter(Boolean);
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: l(arg("an")), ohne: ["concept:v2_erstes_bild_1219"], dist: arg("dist") });
const aus = [], w = arg("wechsel"), laeufe = Number(arg("laeufe", 3)), b0 = l(arg("breiten", "1440,390")).map(Number);
const lies = (p) => p.evaluate(() => {
  const st = document.querySelector(".ps1215"), n = (t) => t.replace(/\s+/g, " ").replace(/\d{1,2}:\d{2}(?::\d{2})?/g, "UHR").trim(), svg = st.querySelector(".pl-svg"), texte = [], gang = document.createTreeWalker(st, NodeFilter.SHOW_TEXT);
  while (gang.nextNode()) { const t = n(gang.currentNode.data), e = gang.currentNode.parentElement; if (t && !/^(style|script)$/i.test(e.tagName)) texte.push(t); }
  return { texte: texte.sort(), titel: [...st.querySelectorAll("[aria-label]")].map((e) => n(e.getAttribute("aria-label"))).sort(),
    orte: [...svg.querySelectorAll("[data-o]")].map((e) => { const r = e.getBBox(), chip = /scale/.test(e.getAttribute("transform") || ""); return [e.dataset.o, chip ? "schild" : [r.x, r.y, r.width, r.height].map(Math.round).join(","), e.children.length].join(" "); }).sort(),
    haus: [...svg.querySelectorAll("path,rect,polygon,circle")].filter((e) => !e.closest("[data-o]")).length };
});
for (let i = -1; i < laeufe * (w ? 2 : 1); i++) for (const breite of i < 0 ? [b0[0]] : b0) {   // i = -1 : la première session du monde rattrape des appels, elle ne compte pas
  const an = w ? i % 2 !== 0 : null; if (w) await bank.kartePosen([...l(arg("an")), ...(an ? [w] : [])], ["concept:v2_erstes_bild_1219", ...(an ? [] : [w])]);
  const s = await bank.sitzung({ drole: arg("drole", "chefin"), breite, planspiel: false }); const p = s.page;
  await s.geh("/plan"); await s.ruhig(); await s.geh("/mein_zwilling"); await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }); await s.ruhig(8000, 1500);
  const r0 = s.rufe.length; await p.click('[data-geste="planspiel-reiter-planspiel"]'); await p.waitForFunction(() => window.PL_APP && window.PL_APP.lesen, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  let z = await lies(p), gleich = 0; for (let k = 0; k < 20 && gleich < 3; k++) { await p.waitForTimeout(700); const y = await lies(p); gleich = JSON.stringify(y) === JSON.stringify(z) ? gleich + 1 : 0; z = y; }   // l'écran posé : 3 fois le même
  if (i >= 0) aus.push({ breite, w: an === null ? "" : an ? "an" : "aus", stabil: gleich >= 3, ...z, rufe: s.rufe.slice(r0).map((x) => `${x[0]} ${x[1]}`).sort(), konsole: s.konsole.length });
  if (i >= 0 && arg("bild")) await p.screenshot({ path: `${arg("bild")}-${an ? "an" : "aus"}-${breite}-${i}.png` });
  await s.zu();
}
fs.writeFileSync(arg("json"), JSON.stringify(aus)); await bank.zu(); process.exit(0);
