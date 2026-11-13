// ma-v22-k4 Plan : l'état « une Schicht à confirmer » (bandeau SOMBRE) dans la vraie app, 15 tailles.
// Il faut la démo coord/demo-schichten-dev (compte dorian-hellmann) : la semaine suivante a une Schicht offene.
// Le banc avance d'une semaine (flèche › de la navigation) jusqu'à ce que le bandeau porte `bestaetigen` ou
// `geaendert`, puis mesure : pas de défilement horizontal, le bandeau et ses boutons dans la fenêtre et
// atteignables (centre = l'élément), l'ordre en-tête → bandeau → liste (sous 1100 px). Exit 1 au moindre défaut.
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5198;
const GROESSEN = [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=${process.env.MA_MID || "dorian-hellmann"}&welt=ma`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const messen = ({ vw, vh }) => {
  const de = document.documentElement; de.style.scrollBehavior = "auto";
  const a = document.querySelector(".mwk-aktion");
  if (!a) return { da: false };
  const z = a.querySelector(".mwk-zeichen");
  const sombre = !!z && /bestaetigen|geaendert/.test(z.className);
  let verdeckt = 0, abgeschnitten = 0;
  for (const e of a.querySelectorAll("button")) {
    e.scrollIntoView({ block: "center", behavior: "instant" });
    const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
    if (cy < 0 || cy > vh - 1 || cx < 0 || cx > vw - 1) { abgeschnitten++; continue; }
    const top = document.elementFromPoint(cx, cy);
    if (top && !(top === e || e.contains(top)) && !top.closest("[class*='nbell-ruf'],.toast,.jd-knopf")) verdeckt++;
  }
  const r = a.getBoundingClientRect(); const kopf = document.querySelector(".ma-week"), liste = document.querySelector(".mdays");
  const gridZwei = vw >= 1100;   // ab 1100 px bleibt die Zwei-Spalten-Grid von maPlanFein : keine Reihenfolgeregel
  const ordnung = gridZwei || (kopf.compareDocumentPosition(a) & 4 && !!liste && getComputedStyle(a).order === "1" && getComputedStyle(kopf).order === "0");
  const hoeher = gridZwei || (kopf.getBoundingClientRect().top < r.top && r.top < liste.getBoundingClientRect().top + de.scrollTop + 1e6);
  // Mutantentest (C.rel-cets 1luu) : die Regel des dunklen Bandes zeigt sich im Browser. --navy ist ein VERLAUF : backgroundImage lesen.
  // Fehlt der Zustand im Demo-Konto, wird er künstlich gesetzt (Klasse « bestaetigen ») — nur um die Regel zu messen.
  if (z && !sombre) z.classList.add("bestaetigen");
  const fond = vw >= 1100 || (!!z && getComputedStyle(a).backgroundImage !== "none" && /gradient/.test(getComputedStyle(a).backgroundImage));
  return { da: true, sombre, fond, ueber: de.scrollWidth - de.clientWidth, rechts: r.right > vw + 1 || r.left < -1, verdeckt, abgeschnitten, ordnung: !!ordnung, hoeher: !!hoeher };
};

const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_MA, { waitUntil: "load" });
  await p.waitForSelector(".maapp", { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.locator(".maapp .tabbar button").filter({ hasText: /Plan/ }).first().dispatchEvent("click");
  await p.waitForTimeout(1200);
  for (let i = 0; i < 4; i++) {
    const s = await p.evaluate(() => { const z = document.querySelector(".mwk-aktion .mwk-zeichen"); return z ? z.className : ""; });
    if (/bestaetigen|geaendert/.test(s)) break;
    await p.locator(".maapp .wp button").last().dispatchEvent("click"); await p.waitForTimeout(1200);
  }
  const res = { w, h, ...(await p.evaluate(messen, { vw: w, vh: h })) };
  out.push(res); console.log(JSON.stringify(res));
  await p.close();
}
await b.close(); vite.kill();
const schlecht = out.filter((r) => !r.da || !r.fond || r.ueber > 0 || r.rechts || r.verdeckt > 0 || r.abgeschnitten > 0 || !r.ordnung);
console.log(JSON.stringify({ groessen: GROESSEN.length, schlecht: schlecht.length }));
process.exit(schlecht.length ? 1 : 0);
