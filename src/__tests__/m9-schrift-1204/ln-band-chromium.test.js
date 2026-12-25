// ============================================================
//  M9 · 04.12.2026 — LA BANDE SOMBRE DU MODULE LN (cahier M3 DESIGN-PROJEKTE-LN-1204 : « tout harmonieux, premium,
//  raffiné »). Dans Chromium, feuille ENTIÈRE de la maison, police Inter servie par une route, le balisage EXACT de
//  ZentraleBand.jsx (garde ④ : section.zentrale[data-anker=zentrale.<id>] > nav.zentrale-glieder > button.zentrale-glied
//  > ic + texte + .seg-badge), dans .app-bg > .shell > main.main > .content ; 390 et 1280, clair et sombre.
//  Le banc ROUGIT si :
//   ① l'onglet ouvert de la bande LN est encore la pilule pleine (fond = --nacht-gold) ;
//   ② un compteur n'est pas un petit badge : taille --t-mikro, même hauteur et même taille partout (ouvert ou non),
//      dans SA colonne (à droite du texte, centré verticalement dans l'onglet) ;
//   ③ la page déborde en largeur, ou la bande d'un AUTRE module n'a pas la même forme (D, M3 14:12Z : une seule forme partout) ;
//   ④ ZentraleBand.jsx ne rend plus ce balisage (classes et data-anker).
//   ⑤ (mode SANS bande : LnStrukturKopf RÉEL, ModulKopf + ModulBereiche dans .ln-mgmt.rf-ln[data-anker=ln]) un titre
//      d'onglet inactif sous le contraste AA (4,5:1) contre le fond de SON onglet, en clair ET en sombre ; les cinq
//      onglets sur deux lignes en 1280 ; l'onglet ouvert encore la pilule moutarde pleine ; compteurs de tailles
//      différentes.
//  BANC_BILDER=<dossier> : une capture par contexte. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnStrukturKopf from "../../modules/ln/components/LnStrukturKopf.jsx";

const HOST = "http://banc-schrift.invalid";
const INTER = fs.readFileSync("public/fonts/inter.css", "utf8").replace(/url\('\/fonts\//g, `url('${HOST}/fonts/`);
const BILDER = process.env.BANC_BILDER || "";
const IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>';
const glied = (id, view, label, unter, { an = false, zahl = 0 } = {}) => `<button type="button" class="zentrale-glied${an ? " an" : ""}"${an ? ' aria-current="page"' : ""} title="${unter}" data-anker="zentrale.${id}.${view}">`
  + `<span class="zentrale-glied-ic" aria-hidden="true">${IC}</span><span class="zentrale-glied-text"><b class="zentrale-glied-t">${label}</b><span class="zentrale-glied-u">${unter}</span></span>`
  + (zahl > 0 ? `<span class="seg-badge" aria-label="${zahl} offen" title="${zahl} offen">${zahl}</span>` : "") + "</button>";
const band = (id, titel, glieder) => `<section class="zentrale no-print" data-anker="zentrale.${id}" aria-label="${titel}"><div class="zentrale-kopf"><span class="zentrale-ic" aria-hidden="true">${IC}</span>`
  + `<div class="zentrale-text"><span class="zentrale-ueber">Ressort · ${glieder.length} Module</span><h2 class="zentrale-titel">${titel}</h2><p class="zentrale-satz">Leistungsnachweise prüfen, abrechnen, ablegen.</p></div></div>`
  + `<nav class="zentrale-glieder" aria-label="Module des Ressorts">${glieder.join("")}</nav></section>`;
const LN = band("leistungsnachweise", "Leistungsnachweise", [
  glied("leistungsnachweise", "pruefen", "Zu prüfen", "Eingegangene Leistungsnachweise annehmen oder ablehnen.", { zahl: 3 }),
  glied("leistungsnachweise", "fehlend", "Fehlend", "Baustellen, für die noch ein Leistungsnachweis fehlt.", { an: true, zahl: 9 }),
  glied("leistungsnachweise", "abrechnung", "Abrechnung", "RE setzen, Rechnungen, Tankbelege.", { zahl: 8 }),
  glied("leistungsnachweise", "woche", "Woche", "Präsenz, Vorbereitung, Ausgabe ↔ Rückgabe."),
  glied("leistungsnachweise", "archiv", "Archiv", "Postfach, Dateien, Verlauf, Qualität, Entscheidungen."),
]);
const ZEUGE = band("personal", "Personal", [glied("personal", "stamm", "Stammdaten", "Mitarbeiter und Qualifikationen.", { an: true, zahl: 2 }), glied("personal", "urlaub", "Urlaub", "Anträge und Konten.")]);
const KOPF = renderToStaticMarkup(createElement(LnStrukturKopf, { wocheTag: "30.11–06.12.26", zahlen: { pruefen: 18, fehlend: 5, abrechnung: 20 }, seg: "fehlend", onWahl: () => {} }));
// Carte des clés de PROD (règle M3 13:17Z) : ui:entete_alle_1123 / ui:entete_modell_1123 / ln:struktur_1203 /
// ui:zentrale_kopf = an → les zones LN vivent dans la BANDE (scène « band », la seule capturée). Le mode sans bande
// (ModulKopf + ModulBereiche, inexistant en prod) n'est que MESURÉ, dans une page à part, jamais photographié.
const szene = (telefon, teil) => `<div class="app-bg"><div class="shell">${telefon ? "" : '<aside class="side no-print"></aside>'}<main class="main"><div class="content">`
  + (teil === "band" ? `${LN}<div style="height:16px"></div>${ZEUGE}` : `<div class="ln-mgmt rf-ln" data-anker="ln">${KOPF}<div class="card">…</div></div>`)
  + `<span id="mikro" style="font-size:var(--t-mikro)"></span></div></main></div></div>`;
const KONTEXTE = [[390, false], [390, true], [1280, false], [1280, true]];
let c = null;
const M = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  if (!c.browser) return;
  for (const [breite, dunkel] of KONTEXTE) {
    const ctx = await c.browser.newContext({ viewport: { width: breite, height: 760 } });
    await ctx.route(/^https?:\/\//, (x) => x.abort());
    await ctx.route((u) => u.href.startsWith(HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2", body: fs.readFileSync("public" + new URL(x.request().url()).pathname) }));   // posée APRÈS : la dernière route gagne
    const p = await ctx.newPage();
    const laden = async (teil) => {
    await p.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\nhtml,body{margin:0;font-family:var(--jf)}</style></head><body>${szene(breite < 640, teil)}</body></html>`);
    await p.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await p.waitForTimeout(400);
    return p.evaluate(() => {
      const gold = getComputedStyle(document.documentElement).getPropertyValue("--nacht-gold").trim();
      const probe = document.createElement("span"); probe.style.color = gold; document.body.appendChild(probe);
      const goldRgb = getComputedStyle(probe).color; probe.style.color = "var(--rf-gold)"; const rfGold = getComputedStyle(probe).color; probe.remove();
      const lesen = (sel) => [...document.querySelectorAll(sel)].map((b) => {
        const r = b.getBoundingClientRect(), s = getComputedStyle(b), badge = b.querySelector(".seg-badge"), text = b.querySelector(".zentrale-glied-text");
        let e = b, hinten = "rgba(0, 0, 0, 0)";
        while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(hinten)) { hinten = getComputedStyle(e).backgroundColor; e = e.parentElement; }
        const br = badge && badge.getBoundingClientRect(), bs = badge && getComputedStyle(badge), tr = text.getBoundingClientRect();
        return { an: b.classList.contains("an"), fond: s.backgroundColor, hinten, tfarbe: getComputedStyle(b.querySelector(".zentrale-glied-t")).color, oben: r.top, unten: r.bottom, links: r.left, rechts: r.right,
          badge: badge ? { gr: bs.fontSize, gw: bs.fontWeight, h: br.height, links: br.left, rechts: br.right, mitte: (br.top + br.bottom) / 2, textRechts: tr.right, gliedMitte: (r.top + r.bottom) / 2 } : null };
      });
      return { goldRgb, rfGold, mikro: getComputedStyle(document.getElementById("mikro") || document.body).fontSize,
        ln: lesen('[data-anker="zentrale.leistungsnachweise"] .zentrale-glied'), zeuge: lesen('[data-anker="zentrale.personal"] .zentrale-glied'),
        breite: document.documentElement.scrollWidth, fenster: window.innerWidth,
        mb: [...document.querySelectorAll('.ln-mgmt[data-anker="ln"] .mod-bereich')].map((b) => {
          const t = b.querySelector(".ln-card-t"), z = b.querySelector(".mod-bereich-zahl"), r = b.getBoundingClientRect();
          // le fond réel de l'onglet : on remonte jusqu'au premier fond opaque (l'onglet, sinon la bande)
          let e = b, fond = "rgba(0, 0, 0, 0)";
          while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(fond)) { fond = getComputedStyle(e).backgroundColor; e = e.parentElement; }
          return { an: b.classList.contains("an"), text: getComputedStyle(t).color, fond, oben: Math.round(r.top), zahl: z ? { gr: getComputedStyle(z).fontSize, h: z.getBoundingClientRect().height } : null };
        }) };
    });
    };
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    const kopf = await laden("kopf");
    M[k] = { ...(await laden("band")), mb: kopf.mb };
    if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await p.screenshot({ path: path.join(BILDER, `ln-band-${breite}-${dunkel ? "dunkel" : "hell"}.png`), fullPage: true }); }
    await ctx.close();
  }
}, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("bande sombre du Ressort (04.12) — onglets du design, compteur en petit badge", () => {
  it("Chromium disponible", () => { expect(c && c.browser, c && c.grund).toBeTruthy(); });
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`${k} ① l'onglet ouvert n'est plus la pilule pleine`, () => {
      const m = M[k];
      const an = m.ln.find((g) => g.an);
      expect(an.fond).not.toBe(m.goldRgb); expect(an.fond).not.toBe(m.rfGold);
      expect(an.fond, "l'onglet ouvert reste distinct (marqué)").not.toBe(m.ln.find((g) => !g.an).fond);
    });
    it(`${k} ② trois compteurs, même badge partout, dans leur colonne, centrés`, () => {
      const m = M[k];
      const b = m.ln.filter((g) => g.badge).map((g) => g.badge);
      expect(b).toHaveLength(3);
      for (const x of b) {
        expect(x.gr, "taille --t-mikro").toBe(m.mikro);
        expect(x.gw).toBe(b[0].gw);
        expect(Math.abs(x.h - b[0].h)).toBeLessThanOrEqual(0.5);
        expect(x.links, "à droite du texte, pas collé dessous").toBeGreaterThanOrEqual(x.textRechts - 0.5);
        expect(Math.abs(x.mitte - x.gliedMitte), "centré verticalement").toBeLessThanOrEqual(1.5);
      }
    });
    it(`${k} ③ pas de débordement de page ; la bande Personal (témoin) garde son onglet plein`, () => {
      const m = M[k];
      expect(m.breite).toBeLessThanOrEqual(m.fenster);
      // (D, M3 14:12Z) une seule forme dans toute l'app : la bande Personal a AUSSI l'actif discret.
      const z = m.zeuge.find((g) => g.an).fond;
      expect(z, "plus de pilule moutarde pleine").not.toBe(m.goldRgb); expect(z).not.toBe(m.rfGold);
      expect(z).toBe(m.ln.find((g) => g.an).fond);
    });
  }
  const rgb = (c) => { const m = String(c).match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const kontrast = (vorne, hinten) => { const h = rgb(hinten), v0 = rgb(vorne); const v = { r: v0.r * v0.a + h.r * (1 - v0.a), g: v0.g * v0.a + h.g * (1 - v0.a), b: v0.b * v0.a + h.b * (1 - v0.a) };
    const a = lum(v), b = lum(h); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`${k} ⑤ onglets LN sans bande : inactifs AA, actif discret, compteurs égaux${breite >= 1280 ? ", une ligne" : ""}`, () => {
      const mb = M[k].mb;
      expect(mb).toHaveLength(6);   // 25.12.2026 : « Ausgabe · Rückgabe » de nouveau une entrée
      for (const g of mb) expect(kontrast(g.text, g.fond), `contraste ${g.text} / ${g.fond}`).toBeGreaterThanOrEqual(4.5);
      const z = mb.filter((g) => g.zahl).map((g) => g.zahl);
      expect(z).toHaveLength(3);
      for (const x of z) { expect(x.gr).toBe(z[0].gr); expect(Math.abs(x.h - z[0].h)).toBeLessThanOrEqual(0.5); }
      if (breite >= 1280) {
        expect(new Set(mb.map((g) => g.oben)).size, "les six onglets sur une ligne").toBe(1);
        expect(mb.find((g) => g.an).fond, "plus la pilule moutarde pleine").not.toBe("rgb(201, 164, 76)");
      }
    });
  }
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`${k} ⑥ bande LN (prod) : titres AA sur leur fond${breite >= 1280 ? ", cinq onglets sur une ligne" : ""}`, () => {
      const ln = M[k].ln;
      for (const g of ln) expect(kontrast(g.tfarbe, g.hinten), `contraste ${g.tfarbe} / ${g.hinten}`).toBeGreaterThanOrEqual(4.5);
      if (breite >= 1280) expect(new Set(ln.map((g) => Math.round(g.oben))).size).toBe(1);
    });
  }
  it("④ ZentraleBand.jsx rend ce balisage", () => {
    const s = fs.readFileSync("src/modules/gemeinsam/ZentraleBand.jsx", "utf8");
    for (const t of ['<section className="zentrale no-print" ref={ueberlauf} data-anker={`zentrale.${z.id}`}', '<nav className="zentrale-glieder"',
      'className={"zentrale-glied" + (g.an ? " an" : "")}', '<span className="zentrale-glied-ic" aria-hidden="true">', '<b className="zentrale-glied-t">',
      '<span className="zentrale-glied-u">', '{g.zahl > 0 && <span className="seg-badge"']) expect(s, t).toContain(t);
    expect(fs.readFileSync("src/modules/ln/lnStruktur.js", "utf8")).toMatch(/titel: "Fehlend"/);
  });
});
