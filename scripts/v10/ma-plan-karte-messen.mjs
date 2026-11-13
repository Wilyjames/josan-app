// ma-v22-k4 Plan P2 · mesure des CARTES (ouvertes ET repliées) dans la vraie app MA, 15 tailles, 2 semaines.
// Compte démo : dorian-hellmann (coord/demo-schichten-dev). Contrôles par carte : le titre de la Baustelle
// mesure ≥ 60 px ; aucun descendant ne sort de la carte (pastille entière dedans) ; pas de défilement
// horizontal ; en bas de page, le dernier bouton n'est pas couvert par la barre du bas. Exit 1 au moindre défaut.
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5211;
const GROESSEN = [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=${process.env.MA_MID || "dorian-hellmann"}&welt=ma`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const messen = ({ vw, vh }) => {
  const de = document.documentElement; de.style.scrollBehavior = "auto";
  const karten = [...document.querySelectorAll(".mpl-haupt .mcard")];
  let titelSchmal = 0, draussen = 0;
  for (const c of karten) {
    const cr = c.getBoundingClientRect(), t = c.querySelector(".mc-t b");
    if (t && t.getBoundingClientRect().width < 60) titelSchmal++;
    for (const e of c.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.width && (q.right > cr.right + 1 || q.left < cr.left - 1)) { draussen++; break; } }
  }
  // Ende der Seite : der letzte Knopf muss erreichbar sein (Leiste unten)
  const sc = document.querySelector(".macontent") && [document.scrollingElement, document.querySelector(".maapp .scroll"), document.querySelector(".macontent")].find((x) => x && x.scrollHeight > x.clientHeight + 4);
  if (sc) sc.scrollTop = sc.scrollHeight; window.scrollTo(0, document.body.scrollHeight);
  const knoepfe = [...document.querySelectorAll(".mpl-haupt button, .mpl-haupt a")].filter((e) => e.getBoundingClientRect().width);
  const letzter = knoepfe[knoepfe.length - 1]; let verdeckt = 0;
  if (letzter) { const q = letzter.getBoundingClientRect(), top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    if (q.top > vh * 0.5 && q.top < vh && top && !(top === letzter || letzter.contains(top)) && !top.closest("[class*='nbell'],.toast,.wtoast,.jd-knopf")) { verdeckt = 1; window.__d = top.tagName + "." + top.className + " in " + ((top.closest("[class]") || {}).className || ""); } }
  return { da: karten.length > 0, karten: karten.length, titelSchmal, draussen, ueber: de.scrollWidth - de.clientWidth, verdeckt, d: window.__d || "" };
};

const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_MA); await p.waitForTimeout(2500);
  await p.locator(".maapp .tabbar button").filter({ hasText: /Plan/ }).first().dispatchEvent("click");
  await p.waitForTimeout(1200);
  for (const modus of ["zu", "auf"]) {
    if (modus === "auf") { await p.evaluate(() => document.querySelectorAll(".mc-auf-knopf[aria-expanded=false]").forEach((x) => x.click())); await p.waitForTimeout(400); }
    const res = { w, h, modus, ...(await p.evaluate(messen, { vw: w, vh: h })) }; out.push(res); console.log(JSON.stringify(res));
  }
  await p.close();
}
await b.close(); vite.kill();
const schlecht = out.filter((r) => !r.da || r.titelSchmal > 0 || r.draussen > 0 || r.ueber > 0 || r.verdeckt > 0);
console.log(JSON.stringify({ messungen: out.length, schlecht: schlecht.length }));
process.exit(schlecht.length ? 1 : 0);
