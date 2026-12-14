// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUT N° 4 (clé zwilling:concept_reste_1213).
//   Regler › Übersicht, 1440 px : la colonne « Getragen von » reçoit des NOMS (Titulare) dans la grille d'hier faite pour
//   un nombre de Konten (70 px) — « Ohne Namen » coupé en « Ohne Nar », la pastille posée sur la colonne Vertretung.
//   Vrai navigateur (Chromium), le VRAI CSS : celui du Regler premium (REGLER_CSS, via ReglerHuelle) et celui de Titulare.
//   ① corrigé : chaque nom tient dans sa pastille, la pastille reste dans sa colonne, à 1100 et 1600 px de contenu ;
//      un nom très long finit en « … » sans déborder ;
//   ② témoin : la même page SANS la règle ajoutée reproduit le défaut (pastille coupée, posée sur la colonne suivante).
//   Lancer : TZ=UTC npx vitest run <ce fichier>  (exclu des passes ordinaires par « *-browser.test.* »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { ReglerHuelle } from "../reglerPremium/ZielePremium.jsx";
import { Titulare } from "../conceptReste/ReglerReste.jsx";

const REGEL = "@container zpl (min-width:761px){.zpl-tabelle:has(.zrr-tit)>:is(.zr-ue-kopf,.zr-ue-zeile){grid-template-columns:minmax(0,1.2fr) minmax(0,1.4fr) minmax(0,1fr) 56px minmax(0,1.5fr)}}";
// La grille des lignes à Titulare posée par reglerPremium/stil.js (8935d1fc92), texte exact.
const STIL = ".zpl-tabelle:has(.zrr-tit)>:is(.zr-ue-kopf,.zr-ue-zeile){grid-template-columns:minmax(0,1.2fr) minmax(0,1.5fr) minmax(0,1fr) 70px minmax(0,1.5fr)}";
const NAMEN = [["chefin", ["Ohne Namen"]], ["einsatzleiter", ["Ohne Namen", "Mira Feldkamp"]], ["lohn", ["Maximiliane Wolkenstein-Überlingen"]]];
const seite = () => {
  const liste = NAMEN.map(([profil, n]) => ({ profil, titulare: n.map((name) => ({ name, abwesend: false })), vertretung: null }));
  const zeile = ([profil]) => h("li", { key: profil, className: "zr-ue-zeile" },
    h("span", { className: "zr-ue-profil" }, h("b", null, profil)),
    h("span", null, h("span", { className: "zr-schmal-label" }, "Getragen von "), h(Titulare, { profil, liste })),
    h("span", { className: "zr-ue-vertretung" }, h("span", { className: "zpl-leise" }, h("span", { className: "zr-schmal-label" }, "Vertretung: "), "—")),
    h("span", null, h("b", null, "0")),
    h("span", { className: "zr-ue-zeilen" }, h("span", null, "Stufe 1: 111 · Stufe 2: 106", h("b", null, "217 Zeilen"))));
  return renderToStaticMarkup(h(ReglerHuelle, { anker: "t" }, h("ul", { className: "zpl-tabelle" },
    h("li", { className: "zr-ue-kopf", "data-kopf": "" }, ...["Profil", "Getragen von", "Vertretung", "Fristen", "Zeilen und Stufen"].map((t) => h("span", { key: t }, t))),
    ...NAMEN.map(zeile))));
};

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(html, breite) {
  const p = await browser.newPage({ viewport: { width: breite + 40, height: 800 } });
  await p.setContent(`<!doctype html><html><body style="margin:20px;font-family:sans-serif"><div style="width:${breite}px">${html}</div></body></html>`);
  const r = await p.evaluate(() => [...document.querySelectorAll(".zr-ue-zeile")].map((z) => {
    const v = z.children[2].getBoundingClientRect();
    return [...z.querySelectorAll(".zrr-tit>span")].map((s) => {
      const b = s.getBoundingClientRect();
      return { name: s.textContent, gekappt: s.scrollWidth > s.clientWidth + 1, ueber: b.right > v.left + 1 };
    });
  }).flat());
  await p.close();
  return r;
}

describe("④ Regler › Übersicht : la colonne « Getragen von »", () => {
  it("la règle est bien dans le CSS de Titulare", () => {
    expect(seite()).toContain(REGEL);
  });
  for (const breite of [1100, 1600]) {
    it(`${breite} px : aucun nom court coupé, aucune pastille sur la colonne Vertretung`, async () => {
      const r = await messen(seite(), breite);
      expect(r.length).toBe(4);
      for (const x of r) expect(x.ueber, x.name).toBe(false);
      for (const x of r.filter((y) => y.name.length < 20)) expect(x.gekappt, x.name).toBe(false);
    });
  }
  // Pourquoi le témoin retire DEUX règles : depuis 8935d1fc92, reglerPremium/stil.js porte sa propre grille pour ces lignes
  // (STIL, colonne « Getragen von » en minmax(0,1.5fr)) ; elle suffit seule, si bien que retirer REGEL seule ne reproduisait
  // plus le défaut (mesuré de 780 à 1600 px, noms de 10 à 26 caractères). Le défaut de la capture revient quand les DEUX
  // manquent ; et chacune, seule, le corrige (deux témoins symétriques ci-dessous).
  it("témoin : sans la règle, le défaut de la capture revient (« Ohne Namen » coupé et posé sur Vertretung)", async () => {
    const html = seite();
    expect(html, "la règle de stil.js est citée par son texte exact").toContain(STIL);
    const r = await messen(html.replaceAll(REGEL, "").replaceAll(STIL, ""), 1100);
    const ohne = r.find((x) => x.name === "Ohne Namen");
    expect(ohne.gekappt || ohne.ueber).toBe(true);
  });
  for (const [weg, bleibt] of [["STIL", "REGEL"], ["REGEL", "STIL"]]) {
    it(`témoin symétrique : ${bleibt} seule suffit (sans ${weg}, aucun nom court coupé, aucune pastille sur Vertretung)`, async () => {
      const r = await messen(seite().replaceAll(weg === "STIL" ? STIL : REGEL, ""), 1100);
      expect(r.length).toBe(4);
      for (const x of r) expect(x.ueber, x.name).toBe(false);
      for (const x of r.filter((y) => y.name.length < 20)) expect(x.gekappt, x.name).toBe(false);
    });
  }
});
