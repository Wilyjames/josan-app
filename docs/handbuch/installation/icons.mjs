// Icônes PWA Josan Cockpit à partir du logo couleur (bleu sur blanc).
// Rendu par Chrome à la taille exacte, fond blanc, logo centré.
//   any      : logo à 82 % de la largeur (iPhone, Windows, onglet)
//   maskable : logo à 64 % (Android découpe un cercle de rayon 40 %)
import puppeteer from "puppeteer-core";
import { readFileSync, writeFileSync } from "node:fs";

const S = "C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/419c90e4-f779-4499-9c93-5775ba6e7246/scratchpad/josan-install";
const SRC = "C:/Users/wilfr/Downloads/cropped-logo-91.png"; // 599x340, logo couleur officiel
const logo = "data:image/png;base64," + readFileSync(SRC).toString("base64");

const CIBLES = [
  { file: "icon-512.png", size: 512, ratio: 0.82 },
  { file: "icon-192.png", size: 192, ratio: 0.82 },
  { file: "icon-180.png", size: 180, ratio: 0.82 },
  { file: "icon-256.png", size: 256, ratio: 0.82 },           // pour le .ico du raccourci bureau
  { file: "icon-maskable-512.png", size: 512, ratio: 0.64 },  // zone sûre Android
];

const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" });
const page = await browser.newPage();
for (const c of CIBLES) {
  await page.setViewport({ width: c.size, height: c.size, deviceScaleFactor: 1 });
  const w = Math.round(c.size * c.ratio);
  await page.setContent(`<!doctype html><html><head><style>
    html,body{margin:0;width:${c.size}px;height:${c.size}px;background:#fff;overflow:hidden}
    body{display:flex;align-items:center;justify-content:center}
    img{width:${w}px;height:auto;image-rendering:auto}
  </style></head><body><img src="${logo}"></body></html>`, { waitUntil: "load" });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  const buf = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: c.size, height: c.size }, omitBackground: false });
  writeFileSync(S + "/" + c.file, buf);
  console.log(c.file, c.size + "x" + c.size, "logo", w + "px", buf.length, "o");
}
await browser.close().catch(() => {});

// .ico pour le raccourci bureau : conteneur ICO avec charge PNG 256x256 (Vista+)
const png = readFileSync(S + "/icon-256.png");
const hdr = Buffer.alloc(6); hdr.writeUInt16LE(0, 0); hdr.writeUInt16LE(1, 2); hdr.writeUInt16LE(1, 4);
const ent = Buffer.alloc(16); ent[0] = 0; ent[1] = 0; ent[2] = 0; ent[3] = 0; ent.writeUInt16LE(1, 4); ent.writeUInt16LE(32, 6); ent.writeUInt32LE(png.length, 8); ent.writeUInt32LE(22, 12);
writeFileSync(S + "/josan-cockpit.ico", Buffer.concat([hdr, ent, png]));
console.log("josan-cockpit.ico", 22 + png.length, "o");
setTimeout(() => process.exit(0), 2000).unref();
