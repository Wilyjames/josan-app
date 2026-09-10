// ============================================================
//  Vue d'impression — ce que Chrome dessine avec le CSS `print`, en A4.
//    node scripts/handbuch/druckblick.mjs <fichier.html> <prefixe> [y1,y2,…]
//
//  POURQUOI. Un PDF ne se relit pas facilement : sans poppler, aucune page
//  ne se rend en image, et l'on finit par livrer un document que personne
//  n'a regarde. Ce banc ouvre le HTML dans une fenetre A4, bascule le media
//  en `print`, et photographie la page aux hauteurs demandees. On voit donc
//  exactement les regles d'impression a l'oeuvre : hauteur maximale des
//  captures, coupures, bandeaux.
//
//  Ce n'est PAS le PDF lui-meme : la pagination reste l'affaire de Chrome
//  a l'export. Mais tout ce qui casse une page se voit ici en premier.
// ============================================================
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const CHROMES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
if (!CHROME) { console.error("Chrome introuvable, renseignez CHROME_PATH."); process.exit(1); }

const fichier = process.argv[2];
const prefixe = process.argv[3] || "druckblick";
const positions = (process.argv[4] || "0").split(",").map(Number);
if (!fichier) { console.error("Usage : node druckblick.mjs <fichier.html> <prefixe> [y1,y2]"); process.exit(1); }

const b = await puppeteer.launch({
  executablePath: CHROME, headless: "new",
  args: ["--allow-file-access-from-files"],
});
const p = await b.newPage();
// 794 x 1123 : une feuille A4 a 96 points par pouce.
await p.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.4 });
await p.goto(pathToFileURL(resolve(fichier)).href, { waitUntil: "networkidle0", timeout: 120000 });
await p.emulateMediaType("print");
await p.evaluate(async () => {
  document.querySelectorAll("img[loading]").forEach((i) => i.removeAttribute("loading"));
  await Promise.all([...document.images].filter((i) => !i.complete)
    .map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
});
for (const y of positions) {
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await new Promise((r) => setTimeout(r, 400));
  await p.screenshot({ path: prefixe + "-" + y + ".png" });
  console.log("  ·", prefixe + "-" + y + ".png");
}
console.log("hauteur totale :", await p.evaluate(() => document.body.scrollHeight));
await b.close();
