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
    return {
      glieder: new Set([...q('.pin[data-k^="g"]')].map((x) => x.dataset.k)).size,
      bedingungen: new Set(K.ABT.filter((a) => a.bed).map((a) => a.bed)).size,
      profile: new Set(K.ABT.map((a) => a.id)).size,
      funktionen: sum(z.fn), signale: sum(z.sig),
      ablaeufe: new Set([...q("#ablaeufe [data-ablauf]")].map((x) => x.dataset.ablauf)).size,
      ketten: q("#ablaeufe .zps-chip[title]").length,
      module: bereich, katalog: box,
      schalter: /1\.019/.test(document.querySelector("#module h2").textContent) ? 1019 : 0,
      sichten: q("[data-sicht]").length, zoom: q("[data-zoom]").length,
      simulatoren: q("#undwenn [data-sim]").length, montag: q(".kt-tick").length,
      faehigkeiten: q("#faehigkeiten .zps-raster")[0].children.length,
      faehigkeit8Gestrichelt: !!q("#faehigkeiten .zps-raster")[0].children[7].hasAttribute("data-leer"),
      gesten: q("#faehigkeiten .zps-chips")[0].children.length, organe: q("#faehigkeiten .zps-raster")[1].children.length,
      anschluesse: q("#faehigkeiten .zps-raster")[2].children.length,
      lohnGrau: !!document.querySelector('.abt-grau[data-k="abt.lohn"]'),
      nichtGemessen: document.body.textContent.includes("nicht gemessen"), nochNicht: document.body.innerHTML.includes("noch nicht programmiert"),
      wirdKorrigiert: document.body.textContent.includes("wird korrigiert"),
      reducedMotion: [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((c) => c.cssText.includes("prefers-reduced-motion")); } catch { return false; } }),
    };
  });
  // les ticks du lundi matin ne sont visibles que dans la frise : les marques « noch nicht » sont dans MONTAG
  const soll = { glieder: 7, bedingungen: 8, profile: L.zaehler.profile.ist, funktionen: L.zaehler.funktionen.ist, signale: L.zaehler.signale.ist, ablaeufe: L.zaehler.ablaeufe.ist,
    ketten: L.zaehler.ketten.ist, module: L.zaehler.module.ist, katalog: L.zaehler.katalog.ist, schalter: L.zaehler.schalter.ist, sichten: 3, zoom: 4, simulatoren: 7, montag: 6,
    faehigkeiten: 12, faehigkeit8Gestrichelt: true, gesten: 6, organe: 7, anschluesse: 7, lohnGrau: true, nichtGemessen: true, nochNicht: true, wirdKorrigiert: true, reducedMotion: true };
  let rot = 0; const zeilen = [];
  for (const k of Object.keys(soll)) { const ok = r[k] === soll[k]; if (!ok) rot++; zeilen.push(`${ok ? "✓" : "✗"} ${k}: ${r[k]} (attendu ${soll[k]})`); }
  console.log(zeilen.join("\n")); fs.writeFileSync(path.join(__dirname, "../../docs/planspiel-1215/couverture.json"), JSON.stringify({ ist: r, soll }, null, 1) + "\n");
  await b.close(); process.exit(rot ? 1 : 0);
})();
