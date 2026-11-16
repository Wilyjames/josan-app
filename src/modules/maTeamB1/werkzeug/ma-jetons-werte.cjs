#!/usr/bin/env node
// Team MA (B1) — les VALEURS des jetons MA (palette ma-app-tokens.js + jetons de la maison qu'elle cite),
// lues dans le navigateur sous .maapp, en clair et en sombre ([data-theme=dark] sur <html>).
// Sert à farben-zu-jetons.cjs --ma-werte : une couleur Team proche d'un jeton MA prend ce jeton.
// Usage (serveur vite sur 5173) : node src/modules/maTeamB1/werkzeug/ma-jetons-werte.cjs <sortie.json> [port]
const fs = require("fs");
const { chromium } = require("playwright");
const [, , ziel, port = "5173"] = process.argv;
const src = fs.readFileSync(require("path").resolve(__dirname, "../../../styles/ma-app-tokens.js"), "utf8");
const eigen = [...src.matchAll(/^\s*(--[a-z][\w-]*):/gm)].map((m) => m[1]).filter((n) => n !== "--mx-r");
const zitiert = (src.match(/NICHT neu erklärt[\s\S]*?=====/) || [""])[0].match(/--[a-z][\w-]*(\(-fl\))?/g)
  .flatMap((n) => n.endsWith("(-fl)") ? [n.slice(0, -5), n.slice(0, -5) + "-fl"] : [n]).filter((n) => !["--jf", "--sh-1", "--sh-2", "--fw-text", "--fw-stark"].includes(n));
const NAMEN = [...new Set([...zitiert, ...eigen])];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const base = `http://localhost:${port}`;
  await p.goto(`${base}/__leer__`).catch(() => {});
  await p.setContent("<!doctype html><html><head><meta charset=utf-8></head><body><div class=maapp id=r></div><canvas id=c width=1 height=1></canvas></body></html>");
  await p.addScriptTag({ type: "module", content: `import {css} from "${base}/src/styles.js";const s=document.createElement("style");s.textContent=css;document.head.appendChild(s);window.__ok=1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 30000 });
  const lesen = () => p.evaluate((namen) => {
    const r = document.getElementById("r"), x = document.getElementById("c").getContext("2d", { willReadFrequently: true });
    const o = {};
    for (const n of namen) {
      r.style.color = `var(${n})`; const c = getComputedStyle(r).color; r.style.color = "";
      x.clearRect(0, 0, 1, 1); x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data; o[n] = [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)];
    }
    return o;
  }, NAMEN);
  const hell = await lesen();
  await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const dunkel = await lesen();
  await b.close();
  fs.writeFileSync(ziel, JSON.stringify(Object.fromEntries(NAMEN.map((n) => [n, { hell: hell[n], dunkel: dunkel[n] }])), null, 1) + "\n");
  console.log("OK " + NAMEN.length + " jetons MA");
})().catch((e) => { console.error(e.message); process.exit(1); });
