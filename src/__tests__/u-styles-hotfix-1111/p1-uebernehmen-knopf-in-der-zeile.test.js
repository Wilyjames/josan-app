// HOTFIX TEAM CSS (ordre de le propriétaire, 11.11 : « hotfix css Team dispo (computer et tel) c'est une catastrophe ») — point 1.
// ============================================================
//  Team › Aufgaben : le bouton « Für meine Abteilung übernehmen » (KommRubriken.jsx:158,
//  `button.btn.sm.pri` frère direct de `button.row.au-prow` dans
//  `.list.km-rubrik > div[data-anker^="team.aufgabe."]`) n'avait AUCUNE règle de place :
//  collé au bord gauche de la colonne, sans marge, hors de l'alignement du texte.
//  Attendu : aligné sur le texte de la ligne (retrait de l'avatar), marges régulières,
//  jamais hors de la colonne — bureau et téléphone.
//
//  BANC : les VRAIES feuilles (css de styles.js, TEAM_CSS de src/styles/team.js, et les deux
//  feuilles du module telles que l'app les charge) dans Chromium, squelette relevé sur
//  l'écran local (?dev=dispo&welt=komm : #komm-maquette.teamapp > .shell > .app > aside#left.left >
//  .list.km-rubrik ; ligne à 8 px, texte à 92 px du bord de la colonne). Colonnes mesurées :
//  630 px (1900), 432 px (1440), 390 et 360 px (téléphone).
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";
import { TEAM_CSS } from "../../styles/team.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
const MODUL = ["kommRahmen.css", "kommRubriken.css"].map((f) => readFileSync("src/modules/dispoteam/komm/" + f, "utf8")).join("\n");
let browser = null;
let grund = "";

const zeile = (id, titel, knopf) => `<div data-anker="team.aufgabe.${id}"><button class="row au-prow"><span class="an-av"><span class="av sm">LB</span></span>`
  + `<span class="body"><span class="l"><span class="nm">${titel}</span><span class="tm">Morgen</span></span><span class="l"><span class="pv">für Abteilung Lohnbuchhaltung · von MA-1</span><span class="ast or">zugewiesen</span></span></span></button>`
  + (knopf ? `<button type="button" class="btn sm pri" data-anker="team.aufgabe.uebernehmen.${id}">Für meine Abteilung übernehmen</button>` : "") + `</div>`;
const seite = (breite) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}${TEAM_CSS}${MODUL}</style></head><body style="margin:0">`
  + `<div id="komm-maquette" class="teamapp"><div class="shell"><div class="app" data-view="list"><aside class="left" id="left" style="width:${breite}px;flex:0 0 ${breite}px">`
  + `<div class="lh"><h1>Aufgaben</h1></div><div class="list km-rubrik" data-anker="team.aufgaben">${zeile("a", "Stundenzettel KW 45 prüfen und Abweichungen melden", true)}${zeile("b", "TÜV-Termine planen", true)}${zeile("c", "Ohne Knopf", false)}</div>`
  + `</aside></div></div></div></body></html>`;

const GROESSEN = [
  { name: "1440", viewport: { width: 1440, height: 900 }, spalte: 432, mobil: false },
  { name: "820", viewport: { width: 820, height: 1180 }, spalte: 400, mobil: false },
  { name: "390", viewport: { width: 390, height: 844 }, spalte: 390, mobil: true },
  { name: "360", viewport: { width: 360, height: 740 }, spalte: 360, mobil: true },
];

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("hotfix Team CSS · point 1 : « Für meine Abteilung übernehmen » tient dans la ligne", () => {
  it("la règle vit dans src/styles/team.js, sur la ligne de .au-prow", () => {
    expect(TEAM_CSS).toMatch(/\.teamapp \.au-prow\+\.btn\{[^}]*margin:/);
  });
  for (const g of GROESSEN) {
    it(`${g.name} px : aligné sur le texte, dans la colonne, avec de l'air au-dessus et au-dessous`, async () => {
      if (!browser) { console.warn("[hotfix p1] kein Chromium — Banc übersprungen: " + grund); return; }
      const ctx = await browser.newContext({ viewport: g.viewport, deviceScaleFactor: 1, ...(g.mobil ? { isMobile: true, hasTouch: true } : {}) });
      await ctx.route(/^https?:\/\//, (r) => r.abort());
      const page = await ctx.newPage();
      await page.setContent(seite(g.spalte));
      const m = await page.evaluate(() => {
        const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), h: Math.round(b.height) }; };
        const sp = r(document.querySelector("#left"));
        return [...document.querySelectorAll('[data-anker^="team.aufgabe.uebernehmen."]')].map((k) => {
          const d = k.parentElement; const naechste = d.nextElementSibling;
          return { sp, knopf: r(k), text: r(d.querySelector(".body")), zeile: r(d.querySelector(".row")), naechste: naechste ? r(naechste.querySelector(".row")) : null };
        });
      });
      await ctx.close();
      expect(m).toHaveLength(2);
      for (const x of m) {
        expect(Math.abs(x.knopf.l - x.text.l)).toBeLessThanOrEqual(2);           // aligné sur le texte (retrait de l'avatar)
        expect(x.knopf.r).toBeLessThanOrEqual(x.sp.r - 8);                       // jamais hors de la colonne
        expect(x.knopf.t).toBeGreaterThanOrEqual(x.zeile.b);                     // sous la ligne, sans la chevaucher
        if (x.naechste) expect(x.naechste.t - x.knopf.b).toBeGreaterThanOrEqual(8); // de l'air avant la ligne suivante
        expect(x.knopf.h).toBeGreaterThanOrEqual(g.mobil ? 40 : 32);             // cible au pouce
      }
    }, 60000);
  }
});
