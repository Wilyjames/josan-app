// ============================================================
//  Notices d'utilisation Josan Cockpit — export PDF.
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

// Largeur de re-encodage. Les notices sont prises en 2400 px : 1100 suffit
// sur une page A4. Les captures de telephone font 1075 px de large mais
// 2250 de haut, elles passaient donc SOUS le seuil et partaient entieres :
// un document a 9 Mo. `JOSAN_PDF_BREITE` permet de les ramener a la taille
// reelle d'impression sans toucher aux seize notices.
const LARGE_MAX = +process.env.JOSAN_PDF_BREITE || 1100;
const QUALITE = +process.env.JOSAN_PDF_QUALITAET || 0.74;

const filtre = process.argv[2];
const pages = readdirSync(HTML).filter((f) => f.endsWith(".html") && (!filtre || f.startsWith(filtre)));

// Bandeaux de marge aux couleurs de la notice. Chrome ne peint pas le fond du
// corps dans les marges de @page : sans ces deux gabarits, chaque page portait
// un liseré blanc en haut et en bas. L'accent est lu sur la page elle-même.
//
// Les décalages ne sont pas décoratifs, ils sont mesurés. Chrome pose le
// gabarit d'en-tête 4,26 mm sous le bord du papier : le bas du bandeau tombe
// donc à « hauteur + marge + 4,26 mm ». Les valeurs ci-dessous placent ce bas
// exactement sur la ligne de marge (20 mm), là où commence le contenu, tout en
// faisant déborder le haut du bandeau hors de la feuille — sans quoi il reste
// soit un liseré blanc au bord, soit un recouvrement du haut de page.
// La marge négative remonte le bandeau sans déplacer le texte ; le pied utilise
// « position:relative » pour descendre SANS repousser le contenu vers le haut
// (une simple marge lui volait 7 mm par page).
const enTetePour = (fond) => `<div style="width:100%;height:21.8mm;margin:-6mm 0 0 0;
  background:${fond};-webkit-print-color-adjust:exact;print-color-adjust:exact"></div>`;
const piedPour = (acc, fond, titre) => `<div style="width:100%;height:22mm;position:relative;top:9.5mm;
  box-sizing:border-box;background:${fond};
  -webkit-print-color-adjust:exact;print-color-adjust:exact;
  font-family:Inter,sans-serif;font-size:7pt;color:${acc};padding:0 12mm;">
  <div style="border-top:1.2pt solid ${acc};padding-top:2.5mm;display:flex;justify-content:space-between;">
    <span style="font-weight:700;letter-spacing:.4pt">${titre}</span>
    <span class="pageNumber" style="font-weight:700"></span></div></div>`;

// --allow-file-access-from-files : sans ce drapeau, une image chargee en
// file:// « teinte » le canvas et le re-encodage JPEG echoue silencieusement.
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: "new",
  args: ["--allow-file-access-from-files"],
});
const verrouilles = [];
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
  }, LARGE_MAX, QUALITE, { timeout: 300000 });
  const { acc, fond, titre } = await p.evaluate(() => {
    const cs = getComputedStyle(document.body);
    // teinte réellement calculée (color-mix) : on la relit sur un témoin
    const t = document.createElement("div");
    t.style.cssText = "background:var(--acc-w);position:fixed;left:-9999px";
    document.body.appendChild(t);
    const fond = getComputedStyle(t).backgroundColor;
    t.remove();
    return {
      acc: cs.getPropertyValue("--acc").trim() || "#B0893C",
      fond: fond || "#ffffff",
      titre: (document.querySelector(".pied span") || {}).textContent || "Josan Cockpit",
    };
  });
  const nom = f.replace(/\.html$/, ".pdf");
  // Un PDF ouvert dans une visionneuse est verrouille par Windows. Sans ce
  // filet, un seul fichier ouvert interrompait l'export des quinze autres.
  try {
    await p.pdf({
      path: resolve(OUT, nom), format: "A4", printBackground: true,
      displayHeaderFooter: true, headerTemplate: enTetePour(fond),
      footerTemplate: piedPour(acc, fond, titre),
      margin: { top: "20mm", bottom: "18mm", left: "0mm", right: "0mm" },
    });
    console.log("  ·", nom);
  } catch (e) {
    verrouilles.push(nom);
    console.log("  ! ", nom, "—", e.code === "EBUSY" ? "fichier ouvert ailleurs" : e.message);
  }
  await p.close();
}
await browser.close();
console.log(`\n✓ ${pages.length - verrouilles.length} PDF sur ${pages.length} dans docs/handbuch/pdf`);
if (verrouilles.length) {
  console.log(`  Non reecrits (fermez-les puis relancez) : ${verrouilles.join(", ")}`);
}
