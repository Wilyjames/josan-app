// ============================================================
//  WORTLAUT 473 et 517, LOT H4 : import-vorschau › iv-r1 et iv-r2, recettes de COMPOSANT jouées dans la page servie.
//  Usage : node scripts/v10/abdeckung-455/lot-h4-komponente.mjs
//
//  Les deux recettes sont écrites en props (« Ouvrir import-vorschau avec fehler rempli, puis laedt, puis ergebnis
//  nul, puis ergebnis vide »). Le chemin de l'app ne produit jamais « ergebnis nul » hors du chargement (dispoLesen
//  rend toujours une liste de semaines), et « fehler » exige un classeur reconnu dont la lecture lève : le rapport H3
//  l'avait instruit (iv-r1 BLOCKED du 01.10). Décision H4 (456) : on ne les range ni sous 497 (seul le propriétaire laisse) ni
//  sous 500 (le staging ne les produit pas davantage). On monte le composant RÉEL, celui que l'app importe, dans la
//  page servie par Vite, sous les styles et la langue de l'app (tuile Administrator chargée), avec les props de la
//  recette, et on lit chaque état par ses ancres, comme à l'écran. Le verdict le dit dans sa lecture (« composant »).
// ============================================================
import { starten, profilWaehlen, warte, spielen } from "./lot-h-lib.mjs";

process.env.LOTH_LOS = process.env.LOTH_LOS || "Wortlaut 517 Lot H4";
const tally = {};
const { browser, page, fehler: konsole } = await starten();
try {
  await profilWaehlen(page, "Administrator");
  // Le composant et React, sous les MÊMES adresses que l'app (sinon deux React se croiseraient).
  const bereit = await page.evaluate(async () => {
    const main = await (await fetch("/src/main.jsx")).text();
    const dom = (main.match(/from\s+"([^"]*react-dom_client[^"]*)"/) || [])[1];
    const comp = await (await fetch("/src/modules/einsatzsteuerung/components/ImportVorschau.jsx")).text();
    const react = (comp.match(/from\s+"([^"]*\/deps\/react\.js[^"]*)"/) || [])[1];
    if (!dom || !react) return { ok: false, dom: !!dom, react: !!react };
    const Rm = await import(react); const R = Rm.createElement ? Rm : Rm.default;
    const Dm = await import(dom); const D = Dm.createRoot ? Dm : Dm.default;
    const IV = (await import("/src/modules/einsatzsteuerung/components/ImportVorschau.jsx")).default;
    const host = document.createElement("div");
    host.id = "loth4-iv"; host.className = "modal"; host.style.cssText = "position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--bg,#fff)";
    document.body.appendChild(host);
    const root = D.createRoot(host);
    window.__ivZeige = (props) => new Promise((res) => { root.render(R.createElement(IV, { key: JSON.stringify(props), von: "2026-10-05", bis: "2026-10-11", onBestaetigen() {}, onAbbrechen() {}, ...props })); setTimeout(res, 400); });
    return { ok: true };
  });
  const lesen = () => page.evaluate(() => {
    const h = document.getElementById("loth4-iv");
    const t = (a) => { const e = h.querySelector(`[data-anker="${a}"]`); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; };
    const b = h.querySelector('[data-anker="import-vorschau.fuss.bestaetigen"]');
    return { anker: [...new Set([...h.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")))].filter((a) => /^import-vorschau\.(fehler|laedt|ungelesen|leer|summe)$/.test(a)),
      fehler: t("import-vorschau.fehler"), laedt: t("import-vorschau.laedt"), ungelesen: t("import-vorschau.ungelesen"), leer: t("import-vorschau.leer"),
      warnung: t("import-vorschau.fuss.warnung"), bestaetigen: b ? { disabled: b.disabled, title: b.getAttribute("title") || "" } : null,
      sichtbar: (() => { const r = h.getBoundingClientRect(); return r.width > 0 && r.height > 0; })() };
  });
  const ZELLE = "enthalten keine einzige Zelle";
  const zustaende = {};
  if (bereit.ok) {
    await page.evaluate(() => window.__ivZeige({ fehler: "Blatt KW 41: Zeile 7 unlesbar (Lot H4 Probe)", ergebnis: null }));
    zustaende.fehler = await lesen();
    await page.evaluate(() => window.__ivZeige({ laedt: true, ergebnis: null }));
    zustaende.laedt = await lesen();
    await page.evaluate(() => window.__ivZeige({ ergebnis: null }));
    zustaende.ungelesen = await lesen();
    await page.evaluate(() => window.__ivZeige({ ergebnis: { wochen: [] } }));
    zustaende.leer = await lesen();
  }
  await spielen("import-vorschau", "iv-r1", "master", async () => {
    if (!bereit.ok) return { statut: "BLOCKED", lu: { bereit }, grund: "le composant ou React n a pas pu être chargé depuis la page servie" };
    const lu = { art: "composant réel monté dans la page servie (recette écrite en props)", zustaende: Object.fromEntries(Object.entries(zustaende).map(([k, v]) => [k, { anker: v.anker, sichtbar: v.sichtbar }])) };
    const allein = (z, a) => z.anker.length === 1 && z.anker[0] === a;
    const fehlt = [];
    if (!allein(zustaende.fehler, "import-vorschau.fehler")) fehlt.push("fehler n est pas seul");
    if (!allein(zustaende.laedt, "import-vorschau.laedt")) fehlt.push("laedt n est pas seul");
    if (!allein(zustaende.ungelesen, "import-vorschau.ungelesen")) fehlt.push("ungelesen n est pas seul");
    if (!allein(zustaende.leer, "import-vorschau.leer")) fehlt.push("leer n est pas seul");
    for (const k of ["fehler", "laedt", "ungelesen"]) if (JSON.stringify(zustaende[k]).includes(ZELLE)) fehlt.push(k + " prononce « " + ZELLE + " »");
    if (!Object.values(zustaende).every((z) => z.sichtbar)) fehlt.push("un état n est pas peint");
    return fehlt.length ? { statut: "FAIL", lu, grund: fehlt.join(" ; ") } : { statut: "PASS", lu };
  }, tally);
  await spielen("import-vorschau", "iv-r2", "master", async () => {
    if (!bereit.ok) return { statut: "BLOCKED", lu: { bereit }, grund: "le composant ou React n a pas pu être chargé depuis la page servie" };
    const lu = { art: "composant réel monté dans la page servie (recette écrite en props)",
      portes: Object.fromEntries(["fehler", "laedt", "ungelesen"].map((k) => [k, { bestaetigen: zustaende[k].bestaetigen, warnung: zustaende[k].warnung }])) };
    const schlecht = ["fehler", "laedt", "ungelesen"].filter((k) => { const z = zustaende[k]; return !z.bestaetigen || !z.bestaetigen.disabled || !z.warnung || z.bestaetigen.title !== z.warnung; });
    return schlecht.length ? { statut: "FAIL", lu, grund: "la porte n est pas fermée avec le MÊME motif que la ligne d avertissement dans : " + schlecht.join(", ") } : { statut: "PASS", lu };
  }, tally);
  if (konsole.length) console.log("console :", konsole.slice(0, 5));
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
