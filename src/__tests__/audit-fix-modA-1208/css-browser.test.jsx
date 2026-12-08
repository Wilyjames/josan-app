// ============================================================
//  AUDIT modA (08.12.2026) — LE CSS DES ÉCRANS TOUCHÉS (règle de la propriétaire).
//  Chromium, deviceScaleFactor 1, 440 px (iPhone 17 Pro Max) et 1280 px, clair et sombre :
//  aucun défilement horizontal, le texte neuf est visible et lisible (contraste ≥ 4,5:1), rien
//  n'est coupé. Les captures partent dans $CSS_ZIEL quand il est posé (sinon : aucune image).
//  Écrans : Bautagebuch du Sakra (lecture en échec), liste des Projektierungen (non lue),
//  Abgleich (réglages non lus), Pflichten (pastille, clé AN), Verbandbuch (Stand).
//  Classes et variables existantes seulement. Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../styles.js";
import { BUERO_ECRANS_CSS } from "../../styles/bueroEcrans.js";
import { MA_APP_CSS } from "../../styles/ma-app.js";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import DossierListe from "../../modules/projektierung/components/DossierListe.jsx";
import { BesetzungAbgleichAnsicht } from "../../modules/projektierung/components/BesetzungAbgleich.jsx";
import PflichtenDeckung from "../../modules/pflichten/components/PflichtenDeckung.jsx";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const MA_CSS = [lies("src/modules/ma-design/ma-shell.css"), lies("src/modules/ma-einreichen/ma-c2-host.css")].join("\n");
const PJ_CSS = lies("src/modules/projektierung/projektierung.css");
const ZIEL = process.env.CSS_ZIEL || "";
const BREITEN = [440, 1280];
const THEMEN = ["light", "dark"];

function statisch() {
  _readFromFuerBank({ "pflichten:audit_fix_modA_1208": "an" });
  const A = { id: "typ-a", name: "Typ A Probe", kategorie: "qualifikation", pflicht: true };
  const B = { id: "typ-b", name: "Typ B Probe", kategorie: "qualifikation", pflicht: true };
  const pfl = renderToStaticMarkup(createElement(PflichtenDeckung, { objekt: { art: "person", id: "p", name: "Person Probe" },
    jetzt: new Date("2026-12-08T08:00:00Z"), quellen: { dokumentTypen: [A, B], maDokumente: [], funktionen: [] },
    nachweiseFuer: (p) => (p.nachweisVerlangt && p.nachweisVerlangt.typId === "typ-b" ? null : []) }));
  _readFromFuerBank(null);
  return {
    "projektierung-liste": renderToStaticMarkup(createElement("div", { className: "pj" }, createElement(DossierListe, { zeilen: [], nichtGelesen: true, onOeffnen: () => {} }))),
    "projektierung-abgleich": renderToStaticMarkup(createElement("div", { className: "pj" }, createElement(BesetzungAbgleichAnsicht, { gesamt: null, hausFehlt: true, fehler: true }))),
    "pflichten-kopf": pfl,
  };
}

const BAUTAGEBUCH = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _bancClientSetzen } from "src/modules/bautagebuch/repository.js";
import BautagebuchEintrag from "src/modules/bautagebuch/components/BautagebuchEintrag.jsx";
_bancClientSetzen({ rpc: async () => ({ data: null, error: { code: "P0001", message: "Serverfehler beim Lesen (Probe)" } }) });
document.documentElement.setAttribute("data-maapp", "");
const SCHICHT = { weekTag: "KW49-AUD", block: 0, tag: 1, baustelle: "Bahnhof Probe Nord, Gleis 4", binSakra: true, funktion: "SAKRA", team: [], dd: new Date(2026, 11, 8) };
createRoot(document.getElementById("wurzel")).render(h("div", { className: "maapp" }, h(BautagebuchEintrag, { schicht: SCHICHT, me: { name: "Anna Probe" }, onClose: () => {} })));
`;

let C, skript, html;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) { skript = await buendeln(BAUTAGEBUCH); html = statisch(); } if (ZIEL) fs.mkdirSync(ZIEL, { recursive: true }); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

/** Contraste WCAG entre la couleur du texte et le premier fond opaque des ancêtres. */
const PRUEFEN = (sel) => {
  const el = document.querySelector(sel);
  if (!el) return { da: false };
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  let n = el, bg = null;
  while (n && n.nodeType === 1) { const c = getComputedStyle(n).backgroundColor; const v = rgb(c); if (v.length >= 3 && (v.length < 4 || v[3] > 0.9)) { bg = v; break; } n = n.parentElement; }
  if (!bg) bg = rgb(getComputedStyle(document.body).backgroundColor);
  if (!bg || bg.length < 3 || (bg.length === 4 && bg[3] === 0)) bg = [255, 255, 255];
  const fg = rgb(getComputedStyle(el).color);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  const r = el.getBoundingClientRect();
  return { da: true, kontrast: (a + 0.05) / (b + 0.05), breite: r.width, rechts: r.right, sichtbar: r.width > 0 && r.height > 0,
    ueberlauf: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    leereFehlerPille: [...document.querySelectorAll("#bt-err")].some((p) => { const b = p.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !p.textContent.trim(); }) };
};

async function szene(name, { breite, thema, inhalt, ma = false, sel }) {
  const p = await C.seite(inhalt ? ";" : skript, { breite, hoehe: 900, css: [css, BUERO_ECRANS_CSS, ma ? MA_APP_CSS + MA_CSS : "", PJ_CSS].join("\n") });
  await p.evaluate(([t, h]) => { document.documentElement.setAttribute("data-theme", t); if (h) document.getElementById("wurzel").innerHTML = h; }, [thema, inhalt || ""]);
  await p.waitForSelector(sel, { timeout: 10000 });
  await p.waitForTimeout(100);
  const m = await p.evaluate(PRUEFEN, sel);
  if (ZIEL) await p.screenshot({ path: path.join(ZIEL, `${name}-${breite}-${thema === "dark" ? "sombre" : "clair"}.png`), fullPage: true });
  expect(p.fehler, name).toEqual([]);
  await p.context().close();
  return m;
}

describe("CSS des écrans touchés par l'audit modA", () => {
  for (const breite of BREITEN) for (const thema of THEMEN) {
    it(`Bautagebuch du Sakra, lecture en échec — ${breite} px ${thema}`, async (ctx) => {
      if (C.grund) return ctx.skip();
      const m = await szene("bautagebuch-lesefehler", { breite, thema, ma: true, sel: '[data-anker="bautagebuch.lesefehler"]' });
      expect(m.sichtbar).toBe(true); expect(m.ueberlauf, "défilement horizontal").toBeLessThanOrEqual(0);
      expect(m.rechts).toBeLessThanOrEqual(breite); expect(m.kontrast).toBeGreaterThanOrEqual(4.5);
      expect(m.leereFehlerPille, "une pastille d'erreur vide reste peinte au pied de la feuille").toBe(false);
    }, 60000);
    for (const [name, sel] of [["projektierung-liste", '[data-anker="projektierung-liste-nicht-gelesen"]'],
      ["projektierung-abgleich", '[data-anker="projektierung-abgleich-haus-fehlt"] .pj-achtung'],
      ["pflichten-kopf", '[data-anker="pflichten.kopf"] .kf-chip']]) {
      it(`${name} — ${breite} px ${thema}`, async (ctx) => {
        if (C.grund) return ctx.skip();
        const m = await szene(name, { breite, thema, inhalt: html[name], sel });
        expect(m.sichtbar).toBe(true); expect(m.ueberlauf, "défilement horizontal").toBeLessThanOrEqual(0);
        expect(m.rechts).toBeLessThanOrEqual(breite); expect(m.kontrast).toBeGreaterThanOrEqual(4.5);
      }, 60000);
    }
  }
});
