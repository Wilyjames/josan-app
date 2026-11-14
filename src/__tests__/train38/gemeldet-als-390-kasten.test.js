// ============================================================
//  TRAIN 38 · wagon 36 (ba-24, 13.11.2026) — « Gemeldet als » à 390 px.
//
//  EN PROD : Wochenplan › Kasten d'une Schicht, téléphone 390 px. Le select
//  « Funktion » sort de l'écran à gauche ; les champs « Name … » de la
//  colonne « Gemeldet als » débordent d'environ 26 px à droite (104→416 px).
//  Tous les profils qui planifient. Capture : travail/M2.nav37/arbzg/
//  arbzg-ein-390-einsatzleiter-nach-geste.png (bus).
//  Cause : sous 820 px, `.k2-teamwrap table{min-width:max-content}`
//  (styles.js) : la table à six colonnes est plus large que l'écran.
//  Correctif : src/styles/refonte/dispo.js ⑥ (≤ 420 px, grille de deux
//  colonnes, en-tête sur la même grille).
//
//  BANC : le CSS RÉEL de l'app (`css` de src/styles.js, refonte comprise)
//  et la structure RÉELLE du Kasten (App.jsx : .k2-teamwrap > table.k2-team,
//  six colonnes, NamensWahl), Chromium. ROUGE sur e40a89899d, VERT après.
//  DEUX ÉTATS (décision M1 13:36Z) : AUS = sans motif de refus ; EIN
//  josan.arbzg_tor = le motif ArbZG (.nwahl-refus) sous le champ. Les deux
//  doivent tenir dans 390 px ; le banc écrit les deux scrollWidth/clientWidth.
//  Seconde cause (EIN) : .nwahl-refus max-width:min(22rem,80vw) — styles.js,
//  1 ligne remplacée (jeton S1).
//  Joué par M2.nav37 seulement (règle navigateur).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";

const REFUS = "ArbZG: Speichern verweigert — Bank Person (Tag 6: tag_plafond, ruhe)";
const zeile = (name, refus) => `<tr>
<td><select class="k2-in"><option>150 SA</option><option>250 BE</option></select></td>
<td><span class="nwahl${refus ? " abgelehnt" : ""}"><span class="nwahl-feld"><input class="nwahl-in k2-in cell" placeholder="Name …" value="${name}"></span>${refus ? `<span class="nwahl-refus" role="status">${REFUS}</span>` : ""}</span><button class="edp-del" title="Diese Personenzeile löschen">🗑</button></td>
<td><span class="nwahl"><span class="nwahl-feld"><input class="nwahl-in k2-in cell" placeholder="Name …" value=""></span></span></td>
<td class="c"><input type="checkbox"></td><td class="c k2-auto"><label><input type="checkbox"></label></td><td class="c"><button class="edp-del">×</button></td>
</tr>`;
const SEITE = (ein) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
<body><div class="content"><div class="dispo-plan"><div class="k2-detail"><div class="bcard k2"><div class="k2-day">
<div class="k2-teamwrap"><table class="k2-team"><thead><tr><th>Funktion</th><th>Gemeldet als</th><th>Abgerechnet als</th><th class="c">🏠</th><th class="c">🚗</th><th class="c"></th></tr></thead>
<tbody>${zeile("Bank Person", ein)}${zeile("")}${zeile("")}${zeile("")}</tbody></table></div></div></div></div></div></div></body></html>`;

let browser;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(breite, hoehe, ein = true) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await page.setContent(SEITE(ein));
  const m = await page.evaluate(() => {
    const w = document.querySelector(".k2-teamwrap");
    const rw = w.getBoundingClientRect();
    const zeilen = [...document.querySelectorAll(".k2-team tbody tr")].map((tr) => {
      const gem = tr.children[1];
      const fn = tr.querySelector("select").getBoundingClientRect();
      const ins = [...gem.querySelectorAll("input")].map((i) => i.getBoundingClientRect());
      return { trScroll: tr.scrollWidth, trClient: tr.clientWidth, gemScroll: gem.scrollWidth, gemClient: gem.clientWidth,
        fnLinks: fn.left, fnRechts: fn.right, nameRechts: Math.max(...ins.map((r) => r.right)) };
    });
    return { wrapScroll: w.scrollWidth, wrapClient: w.clientWidth, links: rw.left, rechts: rw.right, zeilen };
  });
  await page.close();
  return m;
}

describe("Train 38 · Kasten, « Gemeldet als » tient dans l'écran au téléphone", () => {
  it("témoin bureau 1366×768 : la table tient dans son cadre", async () => {
    const m = await messen(1366, 768);
    expect(m.wrapScroll).toBeLessThanOrEqual(m.wrapClient + 1);
  }, 60000);

  for (const [etat, ein] of [["AUS", false], ["EIN josan.arbzg_tor", true]]) {
    it(`ROUGE avant / VERT après · 390×844 · ${etat} : aucune ligne « Gemeldet als » ne déborde, rien ne sort du cadre`, async () => {
      const m = await messen(390, 844, ein);
      console.info(`${etat} · cadre scrollWidth ${m.wrapScroll} / clientWidth ${m.wrapClient}`);
      expect(m.wrapScroll, `${etat} · cadre : scrollWidth ${m.wrapScroll} > clientWidth ${m.wrapClient}`).toBeLessThanOrEqual(m.wrapClient + 1);
      m.zeilen.forEach((z, i) => {
        expect(z.gemScroll, `${etat} · ligne ${i + 1} « Gemeldet als » : scrollWidth ${z.gemScroll} > clientWidth ${z.gemClient}`).toBeLessThanOrEqual(z.gemClient + 1);
        expect(z.trScroll, `${etat} · ligne ${i + 1} : scrollWidth ${z.trScroll} > clientWidth ${z.trClient}`).toBeLessThanOrEqual(z.trClient + 1);
        expect(z.fnLinks, `${etat} · ligne ${i + 1} : le select Funktion commence à ${Math.round(z.fnLinks)} px, le cadre à ${Math.round(m.links)} px`).toBeGreaterThanOrEqual(m.links - 1);
        expect(z.nameRechts, `${etat} · ligne ${i + 1} : « Name … » finit à ${Math.round(z.nameRechts)} px, le cadre à ${Math.round(m.rechts)} px`).toBeLessThanOrEqual(m.rechts + 1);
      });
    }, 60000);
  }
});
