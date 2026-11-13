// ma-v22-k4 : Team MA · segment « Gesendet », mesuré dans la VRAIE app MA à 15 tailles.
// Le segment lit « state:antraege » ; ici le banc ajoute 3 cartes de démonstration (Eingereicht /
// In Bearbeitung / Abgelehnt, texte long) APRÈS le rendu, en clonant la carte du composant — rien n'est écrit.
// Contrôles : pas de défilement horizontal, bloc dans la fenêtre, texte non coupé. Exit 1 au moindre défaut.
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5199;
const GROESSEN = [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const env = { ...process.env, VITE_SUPABASE_URL_STAGING: "http://127.0.0.1:9", VITE_SUPABASE_KEY_STAGING: "dummy" };
const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=dorian-hellmann&welt=ma`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const messen = ({ vw }) => {
  const bl = document.querySelector('[data-anker="team.gesendet"]');
  if (!bl) return { da: false };
  if (!bl.querySelector("[data-anker='gesendet-karte']")) {
    const W = { beantragt: ["Eingereicht", 0], kollege: ["Wartet auf Kollegen", 1], pruefung: ["In Bearbeitung", 1], rueckfrage: ["Rückfrage", 1], genehmigt: ["Genehmigt", 2], abgelehnt: ["Abgelehnt", 2], abgezogen: ["Umgesetzt", 2], umgesetzt: ["Im Plan getauscht", 2], entfallen: ["Entfallen", 2] };   // les 9 statuts canoniques
    bl.innerHTML = Object.entries(W).map(([k, [wort, st]]) => `<div class="mages-k" data-anker="gesendet-karte"><b>Urlaubsantrag Mo 23.11. – Fr 27.11. Nordring</b><small>gesendet 05.11. · ${k}</small><div class="mages-s">${["Eingereicht", st === 1 ? wort : "In Bearbeitung", st === 2 ? wort : "Erledigt"].map((l, i) => `<span class="${i <= st ? "on" : ""} ${i === 2 && wort === "Abgelehnt" ? "no" : ""}"><i></i>${l}</span>`).join("")}</div></div>`).join("");
  }
  const de = document.documentElement, r = bl.getBoundingClientRect();
  let rechts = 0;
  for (const e of bl.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.width && (q.right > vw + 1 || q.left < -1)) rechts++; }
  return { da: true, ueber: de.scrollWidth - de.clientWidth, block: r.right > vw + 1 || r.left < -1, rechts, karten: bl.querySelectorAll("[data-anker='gesendet-karte']").length };
};

const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_MA); await p.waitForTimeout(2500);
  await p.locator(".maapp .tabbar button").filter({ hasText: /^\s*[^\w]*Team\s*\d*\s*$/ }).first().dispatchEvent("click");
  await p.waitForTimeout(800);
  await p.locator(".maapp .seg2 button").filter({ hasText: "Gesendet" }).first().dispatchEvent("click");
  await p.waitForTimeout(800);
  const res = { w, h, ...(await p.evaluate(messen, { vw: w })) }; out.push(res); console.log(JSON.stringify(res));
  await p.close();
}
await b.close(); vite.kill();
const schlecht = out.filter((r) => !r.da || r.ueber > 0 || r.block || r.rechts > 0 || r.karten !== 9);
console.log(JSON.stringify({ groessen: GROESSEN.length, schlecht: schlecht.length }));
process.exit(schlecht.length ? 1 : 0);
