// KOMM-DESIGN-9 08.11.2026 — T5 de l'inventaire KOMM : la palette Team mesurée À 1920 et EN SOMBRE (un banc, pas l'œil).
//
// ① 1920, clair : la palette n'a pas d'image à 1920. La colonne de gauche de Team (rail + liste, 460 px CSS) doit être À 1920
//    CE QU'ELLE EST À 1440 : brut (seuil 24) app-1920 contre app-1440 < 0,5 % ; son écart à l'image dk-* (même zone) est donné
//    pour mémoire. Toute la page : aucun défilement horizontal, la colonne du fil va jusqu'au bord (≥ 1880).
// ② Sombre (interrupteur « Hell / Dunkel » de l'app, data-theme=dark), à 390, 1440 et 1920, plus 1920 clair : il n'existe pas
//    d'image sombre de la palette, donc le juge est le CONTRASTE WCAG de chaque texte visible de Team contre son fond réel
//    (couleurs calculées, fonds composés en remontant les ancêtres) : ≥ 4,5:1, ≥ 3:1 pour le grand texte (≥ 24 px, ou ≥ 18,66 px gras).
//    Les textes désactivés (:disabled, aria-disabled) sont exclus, comme en WCAG ; un fond en image/dégradé est signalé, pas jugé. Un emoji seul est une image : exclu.
// Usage : node scripts/maquette/team-palette-1920-sombre.mjs <maquettes/palette-team> <sortie> [--nur dk-postfach,…]
// Code 0 = tout vert. Sorties : <sortie>/t5.json (détail), <sortie>/1920-<vue>.png (image | app | différences).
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
const NUR = opt("--nur", "") ? opt("--nur", "").split(",") : null;
// --modes sombre-390,sombre-1440,sombre-1920,clair-1920 (défaut : tous) ; --ohne-breit : sauter ①.
const MODES = opt("--modes", "") ? opt("--modes", "").split(",") : null;
const OHNE_BREIT = args.includes("--ohne-breit");
if (!dossier || !sortie) { console.error("usage : team-palette-1920-sombre.mjs <palette-team> <sortie>"); process.exit(2); }
fs.mkdirSync(sortie, { recursive: true });

// vue → [rubrique du rail, ligne à ouvrir] (comme team-palette-porte.mjs)
const VUES = {
  "dk-chats": ["chats", "team"], "dk-mitteilungen": ["bell", "team"], "dk-postfach": ["post", "team"], "dk-aufgaben": ["aufg", "team"],
  "dk-antraege": ["antr", "team"], "dk-anforderungen": ["outbox", "team"], "dk-einstellungen": ["set", "team"], "dk-profil": ["me", "team"],
};
const SEUIL = 24, JOUR = "2026-11-12T10:00:00+01:00";

const PORT = 5197, BASE = process.env.SONDE_BASIS || `http://127.0.0.1:${PORT}`;   // sondes-garde : le serveur vient du lanceur
const vite = process.env.SONDE_BASIS ? { kill() {} } : spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });   // sondes-garde : pas de vite enfant sous le lanceur
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const browser = await chromium.launch();
async function referenz(datei) {
  const p = await browser.newPage();
  await p.setContent(`<body style="margin:0"><img id=i src="data:image/jpeg;base64,${fs.readFileSync(datei).toString("base64")}"></body>`);
  await p.waitForFunction(() => document.getElementById("i").complete);
  const [w, h] = await p.$eval("#i", (e) => [e.naturalWidth, e.naturalHeight]);
  await p.setViewportSize({ width: w, height: h });
  const png = PNG.sync.read(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } }));
  await p.close();
  return png;
}
function ecart(a, b, w, h) {
  const d = new PNG({ width: w * 3, height: h });
  let anders = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ia = (y * a.width + x) * 4, ib = (y * b.width + x) * 4;
    const diff = Math.max(Math.abs(a.data[ia] - b.data[ib]), Math.abs(a.data[ia + 1] - b.data[ib + 1]), Math.abs(a.data[ia + 2] - b.data[ib + 2]));
    const set = (xx, r, g, bl) => { const o = (y * w * 3 + xx) * 4; d.data[o] = r; d.data[o + 1] = g; d.data[o + 2] = bl; d.data[o + 3] = 255; };
    set(x, a.data[ia], a.data[ia + 1], a.data[ia + 2]);
    set(w + x, b.data[ib], b.data[ib + 1], b.data[ib + 2]);
    if (diff > SEUIL) { anders++; set(2 * w + x, 220, 0, 0); } else set(2 * w + x, 200, 200, 200);
  }
  return { pct: (100 * anders) / (w * h), bild: d };
}
async function teamOeffnen(pa, dunkel) {
  await pa.clock.setFixedTime(new Date(JOUR));
  await pa.goto(BASE + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
  if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
  const ist = () => pa.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark");
  if (dunkel !== (await ist())) {
    await pa.$eval('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]', (e) => e.click());
    await pa.waitForTimeout(300);
    if (dunkel !== (await ist())) throw new Error("interrupteur de thème sans effet");
  }
  await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
  await pa.$eval('[data-view="showroom"]', (e) => e.click());
  await pa.waitForTimeout(600);
  for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } }
  await pa.waitForSelector("#komm-maquette.teamapp", { timeout: 30000 });
  await pa.waitForTimeout(1200);
}
const klick = async (pa, anker) => { const t = await pa.$(`[data-anker="${anker}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } };

// Dans la page : chaque texte visible de Team → son contraste contre le fond composé.
const KONTRAST = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const ueber = (o, u) => [0, 1, 2].map((i) => o[i] * o[3] + u[i] * (1 - o[3])).concat(1);
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const fond = (el) => {
    const schichten = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage && s.backgroundImage !== "none") return null;   // image ou dégradé : pas de fond uni à juger
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) { schichten.push(c); if (c[3] >= 1) break; }
    }
    let b = [255, 255, 255, 1];
    for (let i = schichten.length - 1; i >= 0; i--) b = ueber(schichten[i], b);
    return b;
  };
  const wurzel = document.querySelector("#komm-maquette");
  const aus = [];
  const W = innerWidth, H = innerHeight;
  for (const el of wurzel.querySelectorAll("*")) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!text || /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/u.test(text)) continue;   // un emoji seul porte ses couleurs (image, pas texte)
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
    const s = getComputedStyle(el);
    if (s.visibility !== "visible" || s.display === "none") continue;
    if (el.closest(":disabled,[aria-disabled=true],[hidden]")) continue;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    if (op < 0.05) continue;
    const mitte = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.left + r.width / 2)), Math.min(H - 1, Math.max(0, r.top + r.height / 2)));
    if (mitte && !el.contains(mitte) && !mitte.contains(el)) continue;   // recouvert (menu, feuille)
    const b = fond(el);
    if (!b) { aus.push({ text: text.slice(0, 40), fond: "image", ok: true }); continue; }
    const c = rgba(s.color); c[3] *= op;
    const t = ueber(c, b);
    const L1 = lum(t), L2 = lum(b);
    const k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(s.fontSize), gross = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    const min = gross ? 3 : 4.5;
    const zone = el.closest(".rail") ? "rail" : el.closest(".left") ? "gauche" : "fil";
    aus.push({ zone, text: text.slice(0, 40), sel: el.className && typeof el.className === "string" ? el.className.slice(0, 40) : el.tagName, k: Number(k.toFixed(2)), min, ok: k >= min });
  }
  return aus;
};

const ergebnis = { breit: {}, kontrast: {} };
let schlecht = 0;
try {
  // ① 1920 clair : la colonne de gauche contre l'image ; pas de défilement horizontal.
  for (const [vue, [rubrik, zeile]] of Object.entries(VUES)) {
    if (OHNE_BREIT || (NUR && !NUR.includes(vue))) continue;
    const datei = path.join(dossier, "img", vue + ".jpg");
    if (!fs.existsSync(datei)) continue;
    const ref = await referenz(datei);
    const f = ref.width / 1440;
    const bilder = {};
    for (const breite of [1440, 1920]) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: Math.round(ref.height / f) }, deviceScaleFactor: f, timezoneId: "Europe/Berlin", locale: "de-DE" });
    const pa = await ctx.newPage();
    await teamOeffnen(pa, false);
    await pa.addStyleTag({ content: "#komm-maquette.teamapp{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;margin:0!important;z-index:2147483000!important}" });
    await pa.waitForTimeout(400);
    if (zeile) await klick(pa, "team.zeile." + zeile);
    if (rubrik !== "chats") await klick(pa, "team.rail." + rubrik);
    await pa.waitForTimeout(1200);
    const lage = await pa.evaluate(() => { const l = document.querySelector("#komm-maquette .left"), c = document.querySelector("#komm-maquette .chat"); const lb = l && l.getBoundingClientRect(), cb = c && c.getBoundingClientRect();
      return { links: lb ? Math.round(lb.right) : 0, chatRechts: cb ? Math.round(cb.right) : 0, quer: document.documentElement.scrollWidth > innerWidth }; });
    bilder[breite] = { app: PNG.sync.read(await pa.screenshot({ clip: { x: 0, y: 0, width: breite, height: Math.round(ref.height / f) } })), lage };
    await ctx.close();
    }
    const { lage } = bilder[1920];
    const w = Math.min(Math.round((lage.links + 14) * f), ref.width), h = ref.height;
    const gleich = ecart(bilder[1440].app, bilder[1920].app, w, h);
    const bild = ecart(ref, bilder[1920].app, w, h);
    fs.writeFileSync(path.join(sortie, "1920-" + vue + ".png"), PNG.sync.write(bild.bild));
    const ok = gleich.pct < 0.5 && !lage.quer && lage.chatRechts >= 1880;
    ergebnis.breit[vue] = { gegen1440: Number(gleich.pct.toFixed(2)), gegenBild: Number(bild.pct.toFixed(2)), quer: lage.quer, chatRechts: lage.chatRechts, ok };
    console.log(`1920 ${vue.padEnd(18)} gauche 1920↔1440 ${gleich.pct.toFixed(2).padStart(5)} % (< 0,5) · ↔ image ${bild.pct.toFixed(2)} %${lage.quer ? " DÉFILEMENT HORIZONTAL" : ""} chat→${lage.chatRechts} ${ok ? "ok" : "ROUGE"}`);
    if (!ok) schlecht++;
  }
  // ② contraste : sombre 390 / 1440 / 1920, clair 1920 (défaut) ; clair-390, clair-1440, clair-768, sombre-768 sur --modes.
  for (const [w, h, dunkel] of [[390, 844, true], [1440, 900, true], [1920, 1080, true], [1920, 1080, false], [390, 844, false], [1440, 900, false], [768, 1024, false], [768, 1024, true]]) {   // clair-390/1440 et 768 : seulement sur --modes
    const mode = `${dunkel ? "sombre" : "clair"}-${w}`;
    if (MODES ? !MODES.includes(mode) : !["sombre-390", "sombre-1440", "sombre-1920", "clair-1920"].includes(mode)) continue;
    for (const [vue, [rubrik, zeile]] of Object.entries(VUES)) {
      if (NUR && !NUR.includes(vue)) continue;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE" });
      const pa = await ctx.newPage();
      await teamOeffnen(pa, dunkel);
      if (w > 500 && zeile) await klick(pa, "team.zeile." + zeile);
      if (rubrik !== "chats") await klick(pa, "team.rail." + rubrik);
      await pa.waitForTimeout(1000);
      const liste = await pa.evaluate(KONTRAST);
      const fehler = liste.filter((x) => !x.ok);
      const cle = `${dunkel ? "sombre" : "clair"}-${w}-${vue}`;
      ergebnis.kontrast[cle] = { textes: liste.length, fehler };
      console.log(`${cle.padEnd(30)} ${String(liste.length).padStart(4)} textes, ${fehler.length} sous le seuil${fehler.length ? " : " + fehler.slice(0, 4).map((x) => `« ${x.text} » ${x.k}`).join(" ; ") : ""}`);
      if (fehler.length) schlecht++;
      await ctx.close();
    }
  }
} finally { await browser.close(); vite.kill(); }
fs.writeFileSync(path.join(sortie, "t5.json"), JSON.stringify(ergebnis, null, 1));
process.exit(schlecht ? 1 : 0);
