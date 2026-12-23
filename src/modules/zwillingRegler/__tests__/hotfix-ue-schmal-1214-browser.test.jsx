// ============================================================
//  ULTRA · HOTFIX (14.12.2026, capture de la propriétaire, téléphone) — Regler › Übersicht « Wer trägt, wer vertritt » :
//  à 390 de large, chaque ligne est écrasée dans deux colonnes étroites (« Ad… », « Stufe 1: 111 » une lettre par ligne).
//  Cause : reglerPremium/stil.js:166 posait la grille à 5 colonnes des lignes à Titulare (:has(.zrr-tit)) SANS condition de
//  largeur ; plus spécifique que la grille étroite (@container zpl max-width:760px), elle l'écrasait.
//  Vrai navigateur (Chromium), le VRAI CSS (ReglerHuelle → REGLER_CSS, Titulare → ZRR_CSS).
//   ① 350 et 300 de contenu (téléphones) : le nom du profil entier, « Zeilen und Stufen » sur toute la largeur, en 2 lignes au plus
//   ② 1100 de contenu : la grille large d'hier (5 colonnes, aucun nom coupé) — inchangée
//  Lancer : TZ=UTC npx vitest run <ce fichier>  (exclu des passes ordinaires par « *-browser.test.* »). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright"; import { existsSync } from "node:fs";
import { ReglerHuelle } from "../reglerPremium/ZielePremium.jsx";
import { Titulare } from "../conceptReste/ReglerReste.jsx";

const NAMEN = [["Administrator", ["Wera Beispiel (erfunden)", "Olaf Muster (erfunden)"]], ["Geschäftsführung", ["Ohne Namen"]]];
const seite = () => {
  const liste = NAMEN.map(([profil, n]) => ({ profil, titulare: n.map((name) => ({ name, abwesend: false })), vertretung: null }));
  const zeile = ([profil]) => h("li", { key: profil, className: "zr-ue-zeile" },
    h("span", { className: "zr-ue-profil" }, h("b", null, profil)),
    h("span", null, h("span", { className: "zr-schmal-label" }, "Getragen von "), h(Titulare, { profil, liste })),
    h("span", { className: "zr-ue-vertretung" }, h("span", { className: "zpl-leise" }, h("span", { className: "zr-schmal-label" }, "Vertretung: "), "—")),
    h("span", null, h("span", { className: "zr-schmal-label" }, "Fristen "), h("b", null, "0")),
    h("span", { className: "zr-ue-zeilen" }, h("span", null, h("span", null, "Stufe 1: 111 · Stufe 2: 106"), h("b", null, "217 Zeilen"))));
  return renderToStaticMarkup(h(ReglerHuelle, { anker: "t" }, h("ul", { className: "zpl-tabelle" },
    h("li", { className: "zr-ue-kopf", "data-kopf": "" }, ...["Profil", "Getragen von", "Vertretung", "Fristen", "Zeilen und Stufen"].map((t) => h("span", { key: t }, t))),
    ...NAMEN.map(zeile))));
};

let browser;
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));   // 23.12 : le Chromium de la machine d'abord
beforeAll(async () => { browser = await chromium.launch(PFAD ? { executablePath: PFAD } : {}); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(breite) {
  const p = await browser.newPage({ viewport: { width: breite + 40, height: 900 } });
  await p.setContent(`<!doctype html><html><body style="margin:20px;font-family:sans-serif"><div style="width:${breite}px">${seite()}</div></body></html>`);
  const r = await p.evaluate(() => [...document.querySelectorAll(".zr-ue-zeile")].map((z) => {
    const zb = z.getBoundingClientRect();
    const b = z.querySelector(".zr-ue-profil b");
    const st = z.querySelector(".zr-ue-zeilen>span>span");
    const lh = parseFloat(getComputedStyle(st).lineHeight) || parseFloat(getComputedStyle(st).fontSize) * 1.3;
    return { profil: b.textContent, gekappt: b.scrollWidth > b.clientWidth + 1,
      zeilenAnteil: z.querySelector(".zr-ue-zeilen").getBoundingClientRect().width / zb.width,
      stufenZeilen: Math.round(st.getBoundingClientRect().height / lh),
      spalten: getComputedStyle(z).gridTemplateColumns.split(" ").length,
      ueber: [...z.querySelectorAll(".zrr-tit>span")].some((s) => s.getBoundingClientRect().right > zb.right + 1) };
  }));
  await p.close();
  return r;
}

describe("HOTFIX · Regler › Übersicht « Wer trägt, wer vertritt » au téléphone", () => {
  for (const breite of [350, 300]) {
    it(`${breite} de contenu : profil entier, « Zeilen und Stufen » pleine largeur, 2 lignes au plus, rien ne déborde`, async () => {
      const r = await messen(breite);
      expect(r.length).toBe(2);
      for (const x of r) {
        expect(x.gekappt, x.profil).toBe(false);
        expect(x.zeilenAnteil, x.profil).toBeGreaterThan(0.8);
        expect(x.stufenZeilen, x.profil).toBeLessThanOrEqual(2);
        expect(x.spalten, x.profil).toBeLessThanOrEqual(2);
        expect(x.ueber, x.profil).toBe(false);
      }
    });
  }
  it("1100 de contenu : la grille large d'hier (5 colonnes), aucun profil coupé", async () => {
    const r = await messen(1100);
    for (const x of r) { expect(x.spalten).toBe(5); expect(x.gekappt, x.profil).toBe(false); expect(x.ueber).toBe(false); }
  });
});
