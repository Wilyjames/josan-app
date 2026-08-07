// ============================================================
//  JOSAN Cockpit Academy — export PDF.
//    node scripts/handbuch/pdf.mjs            (tout)
//    node scripts/handbuch/pdf.mjs mitarbeiter
//  Nécessite Chrome installé et puppeteer-core :
//    npm i -D puppeteer-core
// ============================================================
import puppeteer from "puppeteer-core";
import { readdirSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const HTML = resolve(ICI, "../../docs/handbuch");
const OUT = resolve(HTML, "pdf");
mkdirSync(OUT, { recursive: true });

const CHROMES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
if (!CHROME) { console.error("Chrome introuvable — renseignez CHROME_PATH."); process.exit(1); }

const filtre = process.argv[2];
const pages = readdirSync(HTML).filter((f) => f.endsWith(".html") && (!filtre || f.startsWith(filtre)));

const pied = `<div style="width:100%;font-family:Inter,sans-serif;font-size:7pt;color:#9AA0A8;
  padding:0 12mm;display:flex;justify-content:space-between;">
  <span>JOSAN Cockpit Academy</span><span class="pageNumber"></span></div>`;

// --allow-file-access-from-files : sans ce drapeau, une image chargee en
// file:// « teinte » le canvas et le re-encodage JPEG echoue silencieusement.
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: "new",
  args: ["--allow-file-access-from-files"],
});
for (const f of pages) {
  const p = await browser.newPage();
  await p.goto(pathToFileURL(resolve(HTML, f)).href, { waitUntil: "networkidle0", timeout: 120000 });
  await p.evaluate(async () => {
    // charger toutes les images avant l'impression (loading="lazy")
    document.querySelectorAll("img[loading]").forEach((i) => i.removeAttribute("loading"));
    await Promise.all([...document.images].filter((i) => !i.complete)
      .map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
    if (document.fonts) await document.fonts.ready;
  }, { timeout: 180000 });

  // Les captures sont prises en 1,5× pour l'écran ; à l'impression, 1100 px de
  // large suffisent largement sur une page A4. Sans ce ré-encodage, un guide
  // pesait 18 Mo — impossible à envoyer par courriel.
  await p.evaluate(async (LARGE, Q) => {
    const cv = document.createElement("canvas");
    const cx = cv.getContext("2d");
    for (const img of [...document.images]) {
      if (!img.naturalWidth || img.naturalWidth <= LARGE) continue;
      const r = LARGE / img.naturalWidth;
      cv.width = LARGE; cv.height = Math.round(img.naturalHeight * r);
      cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0, cv.width, cv.height);
      img.src = cv.toDataURL("image/jpeg", Q);
    }
    await Promise.all([...document.images].filter((i) => !i.complete)
      .map((i) => new Promise((r2) => { i.onload = i.onerror = r2; })));
  }, 1100, 0.74, { timeout: 300000 });
  const nom = f.replace(/\.html$/, ".pdf");
  await p.pdf({
    path: resolve(OUT, nom), format: "A4", printBackground: true,
    displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: pied,
    margin: { top: "14mm", bottom: "16mm", left: "12mm", right: "12mm" },
  });
  await p.close();
  console.log("  ·", nom);
}
await browser.close();
console.log(`\n✓ ${pages.length} PDF dans docs/handbuch/pdf`);
