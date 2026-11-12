// KOMM-DESIGN 08.11.2026 — PORTE de l'écran Team (exigée par A / le propriétaire) : l'app, nourrie en dev avec
// EXACTEMENT les données de démo de team-app.html (?dev=dispo&welt=komm), doit rendre la maquette à
// moins de 1 % de pixels différents, à 1440×900 et à 390×844.
//
// Zone comparée : l'écran Team lui-même — l'iframe `.k-team` de 10-Team.html côté maquette, le conteneur
// `#komm-maquette` côté app (même largeur, hauteur commune). La barre latérale, la Kopfleiste et la bande
// sont la coque de prod, « intactes » d'après la maquette elle-même (design.css, en-tête).
// Un pixel diffère si un canal s'écarte de plus de SEUIL (anticrénelage des polices).
// Sorties : <sortie>/porte-<w>.png (maquette | app | différences en rouge), et le pourcentage.
// Usage : node scripts/maquette/team-porte.mjs <maquettes/kommunikation> <sortie> [--seuil 32]
// Code 0 = les deux tailles sous 1 %.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PNG } from "pngjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const [dossier, sortie] = process.argv.slice(2);
const SEUIL = Number((process.argv.find((a, i, l) => l[i - 1] === "--seuil")) || 32);
if (!dossier || !sortie) { console.error("usage : team-porte.mjs <maquettes/kommunikation> <sortie>"); process.exit(2); }
fs.mkdirSync(sortie, { recursive: true });
const PORT = 5198, BASE = process.env.SONDE_BASIS || `http://127.0.0.1:${PORT}`;   // sondes-garde : le serveur vient du lanceur
const vite = process.env.SONDE_BASIS ? { kill() {} } : spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });   // sondes-garde : pas de vite enfant sous le lanceur
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const lire = (buf) => PNG.sync.read(buf);
function ecart(a, b) {
  const w = Math.min(a.width, b.width), h = Math.min(a.height, b.height);
  const d = new PNG({ width: w * 3, height: h });
  let anders = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ia = (y * a.width + x) * 4, ib = (y * b.width + x) * 4;
    const diff = Math.max(Math.abs(a.data[ia] - b.data[ib]), Math.abs(a.data[ia + 1] - b.data[ib + 1]), Math.abs(a.data[ia + 2] - b.data[ib + 2]));
    const set = (xx, r, g, bl) => { const o = (y * w * 3 + xx) * 4; d.data[o] = r; d.data[o + 1] = g; d.data[o + 2] = bl; d.data[o + 3] = 255; };
    set(x, a.data[ia], a.data[ia + 1], a.data[ia + 2]);
    set(w + x, b.data[ib], b.data[ib + 1], b.data[ib + 2]);
    const grau = Math.round((a.data[ia] + a.data[ia + 1] + a.data[ia + 2]) / 3 * 0.35 + 160);
    if (diff > SEUIL) { anders++; set(2 * w + x, 220, 0, 0); } else set(2 * w + x, grau, grau, grau);
  }
  return { anders, total: w * h, bild: d };
}

const browser = await chromium.launch();
let schlecht = 0;
try {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const pm = await browser.newPage({ viewport: { width: w, height: h } });
    await pm.goto(pathToFileURL(path.resolve(dossier, "p/10-Team.html")).href);
    await pm.waitForTimeout(1500);
    const fr = await pm.$eval("iframe.k-team", (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    const pa = await browser.newPage({ viewport: { width: w, height: h } });
    await pa.goto(BASE + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
    await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
    if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
    await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
    await pa.$eval('[data-view="showroom"]', (e) => e.click());
    await pa.waitForTimeout(600);
    for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } }
    await pa.waitForSelector("#komm-maquette", { timeout: 30000 });
    await pa.waitForTimeout(2500);
    const kr = await pa.$eval("#komm-maquette", (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    const hh = Math.floor(Math.min(fr.h, kr.h, h - fr.y, h - kr.y)), ww = Math.floor(Math.min(fr.w, kr.w));
    const m = lire(await pm.screenshot({ clip: { x: fr.x, y: fr.y, width: ww, height: hh } }));
    const a = lire(await pa.screenshot({ clip: { x: kr.x, y: kr.y, width: ww, height: hh } }));
    const r = ecart(m, a);
    const pct = (100 * r.anders) / r.total;
    fs.writeFileSync(path.join(sortie, `porte-${w}.png`), PNG.sync.write(r.bild));
    console.log(`${w}×${h} : ${pct.toFixed(2)} % de pixels différents (${r.anders}/${r.total}, zone ${ww}×${hh}, seuil ${SEUIL})`);
    if (pct >= 1) schlecht++;
    await pm.close(); await pa.close();
  }
} finally { await browser.close(); vite.kill(); }
process.exit(schlecht ? 1 : 0);
