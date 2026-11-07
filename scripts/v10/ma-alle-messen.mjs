// RESPONSIVE du canal « Alle Mitarbeiter » côté MA (AlleMitarbeiterKanal.jsx,
// monté dans l'onglet Team, App.jsx L21430). Le canal n'apparaît que pour un
// compte MEMBRE du serveur : la démo locale n'en a pas. Ce banc monte donc le
// MÊME balisage (classes réelles) sous la feuille RÉELLE (styles.js), avec des
// messages longs allemands, dans `.maapp > .chatwrap`, aux 15 tailles de
// ma-groessen.mjs, et mesure : défilement horizontal, éléments hors écran,
// champ de saisie et bouton « Senden » atteignables et dans la fenêtre.
// Limite dite : ce n'est PAS le composant monté avec le vrai serveur.
// Usage : node scripts/v10/ma-alle-messen.mjs (code 0 = 0 défaut)
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const { css } = await import(ROOT + "src/styles.js");
const lang = "Donnerstagnachmittag Unterkunftsadministration Gleisbauarbeiten Hauptstraße Nordring-Abschnitt Lärmschutzwand Bauüberwachungsgesellschaft";
const bub = (me, i) => `<div class="bub${me ? " me" : ""}" data-anker="alle-nachricht"><div class="bub-t">${lang} ${i}</div><div class="bub-m">Timon Neuber · Dispo ${me ? '<button class="linkbtn del">zurückziehen</button>' : ""}</div></div>`;
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>
<div class="maapp"><div class="macontent"><div class="chatwrap">
 <div class="alle-kanal" data-anker="alle-mitarbeiter"><div class="alle-kopf"><b>Alle Mitarbeiter</b><span class="fns">12 Mitglieder · ${lang}</span></div>
  <div class="bubbles">${[1, 2, 3, 4].map((i) => bub(i % 2, i)).join("")}</div>
  <div class="chat-input"><textarea class="inp chat-ta" rows="2" placeholder="Nachricht an alle Mitarbeiter …"></textarea><button class="btn-prim sendbtn">Senden</button></div>
 </div></div></div></div></body></html>`;
const datei = join(tmpdir(), "ma-alle-messen.html");
writeFileSync(datei, html);

const GROESSEN = [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(pathToFileURL(datei).href); await p.waitForTimeout(300);
  out.push({ w, h, ...(await p.evaluate(({ vw, vh }) => {
    const de = document.documentElement;
    const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth) return true; } return false; };
    const raus = [...document.querySelectorAll(".alle-kanal *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1) && !imScroll(e); }).length;
    const ziel = (sel) => { const e = document.querySelector(sel); e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); const t = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), vw - 1), Math.min(Math.max(r.top + r.height / 2, 0), vh - 1)); return !!t && (t === e || e.contains(t)); };
    return { ueber: de.scrollWidth - de.clientWidth, raus, eingabe: ziel(".chat-ta"), senden: ziel(".sendbtn") };
  }, { vw: w, vh: h })) });
  await p.close();
}
await b.close();
const schlecht = out.filter((r) => r.ueber > 0 || r.raus > 0 || !r.eingabe || !r.senden);
console.log(JSON.stringify({ groessen: GROESSEN.length, schlecht: schlecht.length }));
for (const s of schlecht) console.log(JSON.stringify(s));
process.exit(schlecht.length ? 1 : 0);
