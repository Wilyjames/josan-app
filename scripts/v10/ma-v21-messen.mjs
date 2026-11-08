// ma-v19-angleich 2d : mesure du débordement horizontal à 430 et à 360 px.
// Banc de MAQUETTE : il monte, dans un `.maapp`, les classes réelles des onze
// endroits qui coupaient par « … » (et leurs voisines : pied du hero, champ,
// pastille du Schwarzes Brett) avec des textes longs allemands, sous la
// feuille réelle (QUALITAET_CSS). Il ne mesure PAS les écrans réels : un écran
// monté avec de vraies données reste à mesurer au navigateur.
// Usage : node scripts/v10/ma-v21-messen.mjs   (code 0 = 0 débordement)
import { chromium } from "playwright";
import { writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const H = join(tmpdir(), "ma-v21-messen.html");
const { QUALITAET_CSS } = await import(ROOT + "src/styles/qualitaet.js"); const { MA_V21_CSS } = await import(ROOT + "src/styles/maV21.js");
const { MA_LANGE_TEXTE_SEL } = await import(ROOT + "src/lib/maLangeTexte.js");
// Le module réel, sans ses import/export : la page de mesure est un fichier local.
const QUELLE = `const MA_V21_CSS = ${JSON.stringify(MA_V21_CSS)};\n` + readFileSync(ROOT + "src/lib/maLangeTexte.js", "utf8")
  .replace(/^import .*$/m, "").replace(/^export /gm, "");
const lang = "Hauptstraße Nordring Gleis 3 Abschnitt Süd Weiche 12 Lärmschutzwand Bauabschnitt Donnerstagnachmittag";
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${QUALITAET_CSS}</style></head><body>
<div class="maapp" style="width:100%"><div class="macontent">
 <section class="sx-ma"><div class="sx-ort"><b>${lang}</b><span class="sx-ort-k">${lang}</span></div>
  <span class="sx-held-fuss"><span class="sx-pille sx-pille-gelb">Noch nicht bestätigt</span><span class="sx-link">Im Plan ansehen Donnerstagnachmittag Unterkunftsadministration</span></span>
  <summary class="sx-mehr-knopf" style="display:flex"><span class="sx-mehr-wer">${lang}</span></summary></section>
 <div class="mcard"><div class="mc-r"><span class="mc-k">${lang}</span></div></div>
 <div class="ma-an-head">📌 Schwarzes Brett Aushänge Donnerstagnachmittag Bestätigung<span class="wchip red">3 neu</span></div>
 <label class="mam-feld"><input class="mam-inp" type="text" value="${lang}"></label>
 <div class="warn-zeile-t">${lang}</div><div class="ma-blick-ort">${lang}</div><div class="ma-name">${lang}</div>
</div></div></body></html>`;
writeFileSync(H, html);
const b = await chromium.launch(); const out = [];
for (const w of [430, 360]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  await p.goto(pathToFileURL(H).href);
  await p.addScriptTag({ content: QUELLE });
  await p.waitForTimeout(400);
  const r = await p.evaluate((sel) => {
    const de = document.documentElement;
    const xs = [...document.querySelectorAll(sel)];
    return { seiteBreit: de.scrollWidth, fenster: de.clientWidth, ueber: de.scrollWidth - de.clientWidth,
      xsAnzahl: xs.length, xsOhneClass: xs.filter((e) => !e.classList.contains("xs")).length,
      ellipsis: xs.filter((e) => getComputedStyle(e).textOverflow.includes("ellipsis")).length,
      scrollbar: xs.filter((e) => e.classList.contains("ovf")).length };
  }, MA_LANGE_TEXTE_SEL);
  out.push({ w, ...r }); await p.close();
}
await b.close(); console.log(JSON.stringify(out));
const schlecht = out.filter((r) => r.ueber > 0 || r.ellipsis > 0 || r.xsOhneClass > 0);
if (schlecht.length) { console.error("DÉBORDEMENT", JSON.stringify(schlecht)); process.exit(1); }
