// KOMM-DESIGN-2 08.11.2026 — PORTE de l'écran Team contre la PALETTE TEAM de le propriétaire
// (coord/uebergabe, maquettes/palette-team/img : dk-*.jpg à 1440 — rendu 1400×875 —, ph-*.jpg à 390×844).
// Les images remplacent team-app.html comme juge (ordre de le propriétaire via A, 08.11).
//
// L'app tourne en dev avec le seed `?dev=dispo&welt=komm` (les données des images). Pour chaque vue, l'écran
// Team (#komm-maquette.teamapp) est rendu À LA TAILLE de l'image (le banc le pose en plein cadre : les images
// montrent Team seul ; la barre latérale et la Kopfleiste sont la coque de l'app, inchangée), sauf `cockpit`,
// rendu tel quel dans l'app. Un pixel diffère si un canal s'écarte de plus de SEUIL (24 : le seuil de la palette).
// Seuils de la palette elle-même : < 6 % au bureau, < 11 % au téléphone.
// Sorties : <sortie>/<vue>.png (image | app | différences en rouge) + resultats.json. Code 0 = toutes les vues sous leur seuil.
// Usage : node scripts/maquette/team-palette-porte.mjs <maquettes/palette-team> <sortie> [--seuil 24] [--nur dk-chats,ph-chats]
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [dossier, sortie] = args;
const SEUIL = Number(opt("--seuil", 24));
const NUR = opt("--nur", "") ? opt("--nur", "").split(",") : null;
if (!dossier || !sortie) { console.error("usage : team-palette-porte.mjs <palette-team> <sortie>"); process.exit(2); }
fs.mkdirSync(sortie, { recursive: true });

// vue → [rubrique du rail (data-anker team.rail.*), ligne à ouvrir (data-anker team.zeile.*)]
export const VUES = {
  "dk-chats": ["chats", "team"], "dk-mitteilungen": ["bell", "team"], "dk-postfach": ["post", "team"], "dk-aufgaben": ["aufg", "team"],
  "dk-antraege": ["antr", "team"], "dk-anforderungen": ["outbox", "team"], "dk-einstellungen": ["set", "team"], "dk-profil": ["me", "team"],
  "dk-cockpit": ["chats", "team"],
  "ph-chats": ["chats", null], "ph-chat-offen": ["chats", "alle"], "ph-mitteilungen": ["bell", null], "ph-postfach": ["post", null],
  "ph-aufgaben": ["aufg", null], "ph-antraege": ["antr", null], "ph-anforderungen": ["outbox", null],
};
const SCHWELLE = (v) => (v.startsWith("dk-") ? 6 : 11);

const PORT = 5198, BASE = process.env.SONDE_BASIS || `http://127.0.0.1:${PORT}`;   // sondes-garde : le serveur vient du lanceur
const vite = process.env.SONDE_BASIS ? { kill() {} } : spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });   // sondes-garde : pas de vite enfant sous le lanceur
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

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
// L'image de référence, décodée par le navigateur (JPEG → PNG à sa taille exacte).
async function referenz(datei) {
  const p = await browser.newPage();
  const b64 = fs.readFileSync(datei).toString("base64");
  await p.setContent(`<body style="margin:0"><img id=i src="data:image/jpeg;base64,${b64}"></body>`);
  await p.waitForFunction(() => document.getElementById("i").complete);
  const [w, h] = await p.$eval("#i", (e) => [e.naturalWidth, e.naturalHeight]);
  await p.setViewportSize({ width: w, height: h });
  const png = PNG.sync.read(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } }));
  await p.close();
  return png;
}

// Le jour des images : jeudi 12.11.2026, 10:00 (Montag/Dienstag/Gestern s'y rapportent).
export const JOUR = "2026-11-12T10:00:00+01:00";
// KOMM-DESIGN-10 : le bloc du haut (rail, recherche, puces…) est masqué par défaut ; la palette le dessine. KOPF=auf (défaut) = la mesure
// BRUTE contre la palette ; KOPF=zu = l'écran tel qu'il s'ouvre (le dessin de le propriétaire change, la palette ne l'a pas).
const KOPF = process.env.KOPF === "zu" ? "zu" : "auf";
async function teamOeffnen(pa) {
  await pa.addInitScript((k) => { try { localStorage.setItem("komm.team.kopf", k); } catch { /* sans stockage : masqué */ } }, KOPF);
  await pa.clock.setFixedTime(new Date(JOUR));
  await pa.goto(BASE + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
  if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
  await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
  await pa.$eval('[data-view="showroom"]', (e) => e.click());
  await pa.waitForTimeout(600);
  for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } }
  await pa.waitForSelector("#komm-maquette.teamapp", { timeout: 30000 });
  await pa.waitForTimeout(1500);
}
const klick = async (pa, anker) => { const t = await pa.$(`[data-anker="${anker}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); return true; } return false; };

const ergebnis = {};
let schlecht = 0;
try {
  for (const [vue, [rubrik, zeile]] of Object.entries(VUES)) {
    if (NUR && !NUR.includes(vue)) continue;
    const datei = path.join(dossier, "img", vue + ".jpg");
    if (!fs.existsSync(datei)) continue;
    const ref = await referenz(datei);
    const tel = vue.startsWith("ph-");
    // KOMM-DESIGN-4 : les dk-*.jpg sont des écrans de 1440 px CSS réduits à 1400 (en-tête) — l'app est rendue à 1440 et réduite de même.
    const vw = tel ? 390 : 1440, vh = tel ? 844 : Math.round(ref.height * 1440 / ref.width);
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: ref.width / vw, timezoneId: "Europe/Berlin", locale: "de-DE" });
    const pa = await ctx.newPage();
    // KOMM-11 (le propriétaire 19:26Z) : au bureau Team s'ouvre en plein écran ; l'image cockpit dessine Team DANS la coque (barre latérale,
    // Kopfleiste) = l'état « Zurück » (menu rétabli). Elle est mesurée dans cet état ; les autres vues montrent Team seul.
    if (vue === "dk-cockpit") await pa.addInitScript(() => { try { sessionStorage.setItem("komm.team.vollbild", "aus"); } catch { /* sans stockage */ } });
    await teamOeffnen(pa);
    if (vue !== "dk-cockpit") {
      await pa.addStyleTag({ content: "#komm-maquette.teamapp{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;margin:0!important;z-index:2147483000!important}" });
      await pa.waitForTimeout(400);
    }
    if (zeile) await klick(pa, "team.zeile." + zeile);
    if (rubrik !== "chats") await klick(pa, "team.rail." + rubrik);
    await pa.waitForTimeout(1200);
    const app = PNG.sync.read(await pa.screenshot({ clip: { x: 0, y: 0, width: vw, height: vh } }));
    const r = ecart(ref, app);
    const pct = (100 * r.anders) / r.total;
    fs.writeFileSync(path.join(sortie, vue + ".png"), PNG.sync.write(r.bild));
    const ok = pct < SCHWELLE(vue);
    ergebnis[vue] = { pct: Number(pct.toFixed(2)), seuil: SCHWELLE(vue), ok };
    console.log(`${vue.padEnd(18)} ${pct.toFixed(2).padStart(6)} % (seuil ${SCHWELLE(vue)} %) ${ok ? "ok" : "ROUGE"}`);
    if (!ok) schlecht++;
    await ctx.close();
  }
} finally { await browser.close(); vite.kill(); }
fs.writeFileSync(path.join(sortie, "resultats.json"), JSON.stringify(ergebnis, null, 1));
process.exit(schlecht ? 1 : 0);
