// ============================================================
//  WORTLAUT 495 · LA PLANCHE DE COMPARAISON, UNE PAR ONGLET.
//
//    node scripts/handbuch/ma-495-planche.mjs
//
//  Pour chaque onglet du Mitarbeiter : avant a gauche, apres a droite, le
//  theme clair en haut, le sombre en bas, assemblee avec pngjs (la seule
//  bibliotheque d image du depot), reduite de moitie par moyenne de quatre
//  pixels pour que la planche reste legere. Sortie :
//  docs/AUTOPILOT/MA-495/PLANCHE-<onglet>.png
// ============================================================
import { PNG } from "pngjs";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/AUTOPILOT/MA-495");
const ONGLETS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];
const GUT = 24;

const lies = (p) => PNG.sync.read(readFileSync(p));
/** Reduit de moitie, par moyenne des quatre pixels. */
function halb(img) {
  const w = Math.floor(img.width / 2), h = Math.floor(img.height / 2);
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    for (let c = 0; c < 4; c++) {
      let s = 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += img.data[((2 * y + dy) * img.width + (2 * x + dx)) * 4 + c];
      out.data[(y * w + x) * 4 + c] = Math.round(s / 4);
    }
  }
  return out;
}
function pose(ziel, img, x0, y0) {
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
    const zi = ((y0 + y) * ziel.width + (x0 + x)) * 4, qi = (y * img.width + x) * 4;
    for (let c = 0; c < 4; c++) ziel.data[zi + c] = img.data[qi + c];
  }
}

for (const t of ONGLETS) {
  const pfade = [["vorher", "light"], ["nachher", "light"], ["vorher", "dark"], ["nachher", "dark"]].map(([ph, th]) => resolve(OUT, ph, `${t}-${th}.png`));
  if (!pfade.every(existsSync)) { console.log("manque", t); continue; }
  const [vl, nl, vd, nd] = pfade.map((p) => halb(lies(p)));
  const w = Math.max(vl.width, vd.width), h = Math.max(vl.height, vd.height);
  const planche = new PNG({ width: 2 * w + 3 * GUT, height: 2 * h + 3 * GUT });
  planche.data.fill(255);
  pose(planche, vl, GUT, GUT);
  pose(planche, nl, 2 * GUT + w, GUT);
  pose(planche, vd, GUT, 2 * GUT + h);
  pose(planche, nd, 2 * GUT + w, 2 * GUT + h);
  const ziel = resolve(OUT, `PLANCHE-${t}.png`);
  writeFileSync(ziel, PNG.sync.write(planche));
  console.log("ecrit", ziel, `${planche.width}x${planche.height}`);
}
