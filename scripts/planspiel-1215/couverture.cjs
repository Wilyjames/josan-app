// Banc « rien ne manque » de la maquette : compte ce que la PAGE dessine contre listen.json (concept §0 et §13).
// Usage : servir docs/planspiel-1215/veroeffentlicht sur :8765, puis NODE_PATH=$(npm root -g) node scripts/planspiel-1215/couverture.cjs
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const L = require(path.join(__dirname, "../../docs/planspiel-1215/listen.json"));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto("http://localhost:8765/index.html"); await p.waitForTimeout(1000);
  const r = await p.evaluate(() => {
    const A = window.PlanspielAdapter, K = window.PlanspielKarte, q = (s) => document.querySelectorAll(s);
    const z = K.zuhause(A); const sum = (o) => Object.values(o).reduce((n, x) => n + x.length, 0);
    const bereich = [...q("[data-bereich] i")].reduce((n, i) => n + (+i.textContent || 0), 0);
    const box = [...q("#module .zps-zahlbox b")].slice(0, 3).reduce((n, x) => n + (+x.textContent || 0), 0);
    const T = A.rattachement().tabelle;
    return {
      glieder: new Set([...q('.pin[data-k^="g"]')].map((x) => x.dataset.k)).size,
      bedingungen: new Set(K.ABT.filter((a) => a.bed).map((a) => a.bed)).size,
      profile: new Set(K.ABT.map((a) => a.id)).size,
      funktionen: sum(z.fn), signale: sum(z.sig),
      ablaeufe: new Set([...q('[data-k^="abl."]')].map((x) => x.dataset.k)).size,
      quartiere: q(".quartier").length,
      regelkreis: q(".rk").length, organe: q(".organ").length, organeNichtVerbunden: q(".organ-nein").length,
      zuege: q(".zug").length, gare6Lohn: !!document.querySelector(".ring-grau"),
      sichten: q("[data-sicht]").length, zoom: q("[data-zoom]").length, montag: q(".kt-tick").length,
      lohnGrau: !!document.querySelector('.abt-grau[data-k="abt.lohn"]'),
      nichtGemessen: document.body.textContent.includes("nicht gemessen"),
      reducedMotion: [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((c) => c.cssText.includes("prefers-reduced-motion")); } catch { return false; } }),
      _rattachement: Object.values(T).flat().length,
    };
  });
  // les ticks du lundi matin ne sont visibles que dans la frise : les marques « noch nicht » sont dans MONTAG
  const soll = { glieder: 7, bedingungen: 8, profile: L.zaehler.profile.ist, funktionen: L.zaehler.funktionen.ist, signale: L.zaehler.signale.ist, ablaeufe: L.zaehler.ablaeufe.ist,
    quartiere: 10, regelkreis: 4, organe: 7, organeNichtVerbunden: 2, zuege: 9, gare6Lohn: true, sichten: 3, zoom: 4, montag: 6, lohnGrau: true, nichtGemessen: true, reducedMotion: true, _rattachement: L.zaehler.ablaeufe.ist };
  let rot = 0; const zeilen = [];
  for (const k of Object.keys(soll)) { const ok = r[k] === soll[k]; if (!ok) rot++; zeilen.push(`${ok ? "✓" : "✗"} ${k}: ${r[k]} (attendu ${soll[k]})`); }
  console.log(zeilen.join("\n")); fs.writeFileSync(path.join(__dirname, "../../docs/planspiel-1215/couverture.json"), JSON.stringify({ ist: r, soll }, null, 1) + "\n");
  await b.close(); process.exit(rot ? 1 : 0);
})();
