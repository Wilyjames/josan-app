// ============================================================
//  M9 (01.12) — hint-rot-latent ④ `.rf-personal-urlaub` : le `span.hint.rot` de ZahlFeld (ZahlFeld.jsx:101) est-il VU ?
//  8a42010c30 (MOBIL-B P2-7, voulu) a passé Anspruch / Genommen / Übertrag de l'onglet Urlaub (UrlaubTab,
//  VerwaltungBereich.jsx:2096-2098) en ZahlFeld : l'épingle statique ④ de hint-rot-latent-chromium.test.js
//  (« AUCUNE .hint.rot atteignable, aucun ZahlFeld ») rougit, et elle RESTE telle quelle (avenant PAIE).
//  Ce banc MESURE, dans un vrai Chromium, avec la feuille entière de la maison (styles.js, qui porte la refonte et
//  personal.js:24), le VRAI ZahlFeld (rolldown) posé dans la chaîne exacte de l'onglet (garde statique en fin) :
//    div.jt-tor.rf-personal-root.rf-personal-urlaub (VB:3101) > section.sec (VB:1909) > div.sec-b (VB:1912)
//    > table.tbl.tbl-karten.vw-tbl (VB:2041) > tbody > tr > td.r[data-lbl] (VB:2096-2098) > input + span.hint.rot
//  amené en erreur par une vraie frappe illisible, à 390 et 1280 px, clair et sombre.
//  LE CONSTAT (AUS, hier) : l'erreur n'est PAS écrasée par personal.js:24 (qui ne vise que les `.hint` enfants directs de
//  `.sec-b`/`.kf-liste`) : display, visibility, opacité, couleur, fond, bordures et graisse sont ceux du témoin hors
//  racine (styles.js:5321-5322). MAIS le `td.r` hérite `white-space:nowrap` (styles.js:436) : le message ne se replie
//  pas, sort de la carte, et `.sec-b` (téléphone) / `.sec` (bureau), en overflow:hidden, en COUPENT une partie.
//  LE CORRECTIF (AN, ui:fuenf_maengel_1201) : urlaubZahlZelle() pose `white-space:normal` en ligne sur ces trois cellules :
//  l'erreur entière est dans la page. AUS : aucun attribut style, le rendu d'hier. Aucune valeur de paie touchée.
//  BANC_MESS=<fichier> : les mesures. DONNÉES INVENTÉES. Seul ZahlFeld est monté, sans magasin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { vorKarten } from "../../../__tests__/c4-gardes-1223/_kartenVorher1226.js";   // CSS-BUERO 26.12 : lange Listen gleiten am Telefon
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../../styles.js";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { urlaubZahlZelle } from "../../../modules/verwaltung/urlaubZahlZelle.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const zeile = (rel, n) => (lies(rel).split("\n")[n - 1] || "").trim();
const VB = "src/modules/verwaltung/components/VerwaltungBereich.jsx";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const rgb = (hex) => { const h = hex.replace("#", ""); return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`; };

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import ZahlFeld from "src/components/ZahlFeld.jsx";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { urlaubZahlZelle } from "src/modules/verwaltung/urlaubZahlZelle.js";
const zf = (probe) => h(ZahlFeld, { className: "inp cell w-menge", punktIstDezimal: true, nachkomma: 6, value: "12.5", onChange: () => {}, "data-probe": probe });
const td = (lbl, probe) => h("td", { className: "r", "data-lbl": lbl, style: urlaubZahlZelle() }, zf(probe));
const urlaub = () => h("div", { className: "jt-tor rf-personal-root rf-personal-urlaub", "data-anker": "urlaubverw" },
  h("section", { className: "sec" },
    h("div", { className: "sec-h" }, h("span", { className: "sec-n" }, "▣"), h("span", { className: "sec-t" }, "URLAUB-VERWALTUNG")),
    h("div", { className: "sec-b" },
      h("div", { className: "hint" }, "Wird beim Mitarbeiter angezeigt (Probe)."),
      h("table", { className: "tbl tbl-karten vw-tbl" },
        h("thead", null, h("tr", null, ...["Mitarbeiter", "Anspruch", "Genommen", "Übertrag", "Rest", "Übertrag verfällt", ""].map((t, i) => h("th", { key: i, className: i >= 1 && i <= 4 ? "r" : undefined }, t)))),
        h("tbody", null, h("tr", null,
          h("td", { className: "b", "data-lbl": "Mitarbeiter" }, "🏖 Mitarbeiter Probe"),
          td("Anspruch", "anspruch"), td("Genommen", "genommen"), td("Übertrag", "uebertrag"),
          h("td", { className: "r", "data-lbl": "Rest" }, "—"), h("td", { "data-lbl": "Übertrag verfällt" }, "—"),
          h("td", { className: "no-print" }, h("button", { className: "linkbtn" }, "✓ Speichern"))))))));
const zeuge = h("div", { className: "hors" }, h("div", { className: "hint rot", id: "ref-rot" }, "Zeuge"));
window.__zeigen = (an) => { schalterLeserSetzen(() => (an ? { "ui:fuenf_maengel_1201": "an" } : {}));
  createRoot(document.querySelector(".content")).render([h("div", { key: "z" }, zeuge), h("div", { key: "u" }, urlaub())]); };
`;
const PROBEN = ["anspruch", "genommen", "uebertrag"];
const KONTEXTE = [
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function messen(k, an) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"></div></main></div></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((x) => window.__zeigen(x), an);
  // la vraie frappe illisible, puis le blur (le message complet : « … — Wert unverändert »)
  for (const p of PROBEN) { const f = page.locator(`[data-probe="${p}"]`); await f.fill("abc"); await f.blur(); }
  await page.locator(".rf-personal-urlaub .zahl-feld-fehler").nth(PROBEN.length - 1).waitFor();
  // les entrées en fondu de la maison (opacité 0 → 1 des sections) : on mesure l'état posé, pas une image du fondu
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const m = await page.evaluate((proben) => {
    // la part de l'erreur réellement peinte : ses boîtes (une par ligne), rognées par chaque ancêtre overflow≠visible et par la fenêtre
    const anteil = (x) => {
      const kappen = []; for (let a = x.parentElement; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== "visible" || s.overflowY !== "visible") kappen.push(a.getBoundingClientRect()); }
      let voll = 0, sicht = 0;
      for (const r of x.getClientRects()) { let l = r.left, o = r.top, re = r.right, u = r.bottom; voll += r.width * r.height;
        for (const q of kappen) { l = Math.max(l, q.left); o = Math.max(o, q.top); re = Math.min(re, q.right); u = Math.min(u, q.bottom); }
        l = Math.max(l, 0); re = Math.min(re, document.documentElement.clientWidth);
        sicht += Math.max(0, re - l) * Math.max(0, u - o); }
      return voll ? Math.round((sicht / voll) * 1000) / 1000 : 0; };
    const kappe = (x) => { for (let a = x.parentElement; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== "visible") { const q = a.getBoundingClientRect(); return { el: a.tagName.toLowerCase() + "." + String(a.className).trim().split(/\s+/).join("."), l: Math.round(q.left), r: Math.round(q.right) }; } } return null; };
    const lesen = (x) => { const cs = getComputedStyle(x); const r = x.getBoundingClientRect();
      return { display: cs.display, visibility: cs.visibility, opacity: cs.opacity, ws: cs.whiteSpace, breite: Math.round(r.width), hoehe: Math.round(r.height),
        links: Math.round(r.left), rechts: Math.round(r.right), zeilen: x.getClientRects().length, sichtbar: x.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
        farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight, text: x.textContent,
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const pfad = (el) => { const p = []; for (let x = el; x && x !== document.body; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.className ? "." + String(x.className).trim().split(/\s+/).join(".") : "")); return p.join(" > "); };
    const rot = {};
    for (const p of proben) { const i = document.querySelector(`[data-probe="${p}"]`); const s = i.nextElementSibling;
      rot[p] = s && s.matches(".zahl-feld-fehler") ? { ...lesen(s), anteil: anteil(s), kappe: kappe(s), pfad: pfad(s), invalid: i.getAttribute("aria-invalid"), tdStil: i.closest("td").getAttribute("style") } : null; }
    return { ref: lesen(document.getElementById("ref-rot")), rot, seiteBreite: document.documentElement.scrollWidth };
  }, PROBEN);
  if (process.env.BANC_MESS) fs.appendFileSync(process.env.BANC_MESS, `${an ? "AN" : "AUS"} ${k.name} ${k.breite} ${JSON.stringify(m)}\n`);
  await ctx.close();
  return { ...m, fehler };
}
const MESSUNGEN = new Map();
const gemessen = (k, an) => { const s = `${k.name}|${an}`; if (!MESSUNGEN.has(s)) MESSUNGEN.set(s, messen(k, an)); return MESSUNGEN.get(s); };
const PFAD = /^div\.app-bg > div\.shell > main\.main > div\.content > div > div\.jt-tor\.rf-personal-root\.rf-personal-urlaub > section\.sec > div\.sec-b > table\.tbl\.tbl-karten\.vw-tbl > tbody > tr > td\.r > span\.hint\.rot\.zahl-feld-fehler$/;

/** Ce qui vaut sous AUS comme sous AN : l'erreur est rendue, pas écrasée (personal.js:24 ne la vise pas). */
function nichtUeberschrieben(m, k, p) {
  expect(m.fehler).toEqual([]);
  expect(m.ref.farbe, "témoin : couleur").toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
  expect(m.ref.fond, "témoin : fond").toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
  const x = m.rot[p];
  expect(x, "ZahlFeld rend son erreur après une frappe illisible").toBeTruthy();
  expect(x.invalid).toBe("true");
  expect(x.text).toMatch(/Keine gültige Zahl/);
  expect(x.pfad, "la chaîne de l'onglet Urlaub").toMatch(PFAD);
  expect(x.display).not.toBe("none");
  expect(x.visibility).toBe("visible");
  expect(x.opacity).toBe("1");
  expect(x.sichtbar, "checkVisibility").toBe(true);
  expect(x.breite).toBeGreaterThan(20);
  expect(x.hoehe).toBeGreaterThan(8);
  for (const q of ["farbe", "fond", "rand", "gras"]) expect(x[q], `${p} : ${q} = la .hint.rot témoin (pas écrasée par personal.js:24)`).toEqual(m.ref[q]);
  return x;
}

describe("④ complément — AUS (hier) : l'erreur n'est pas écrasée, mais td.r (white-space:nowrap, styles.js:436) la laisse couper", () => {
  for (const k of KONTEXTE) {
    for (const p of PROBEN) {
      it(`AUS ${p} ${k.name} ${k.breite} : pas d'attribut style sur la cellule ; affichée, couleurs du témoin ; nowrap`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k, false);
        const x = nichtUeberschrieben(m, k, p);
        expect(x.tdStil, "AUS : la cellule d'hier, sans attribut style").toBeNull();
        expect(x.ws, "hier : le message hérite nowrap du td.r").toBe("nowrap");
        expect(x.zeilen, "hier : une seule ligne").toBe(1);
      }, 90000);
    }
    it(`AUS ${k.name} ${k.breite} : hier, au moins une erreur est COUPÉE par l'overflow:hidden de la section (part peinte < 1)`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await gemessen(k, false);
      const coupees = PROBEN.filter((p) => m.rot[p].anteil < 0.999);
      expect(coupees.length, `parts peintes : ${PROBEN.map((p) => `${p}=${m.rot[p].anteil}`).join(", ")}`).toBeGreaterThan(0);
      for (const p of coupees) { const x = m.rot[p]; expect(x.links < x.kappe.l || x.rechts > x.kappe.r, `${p} : ${x.links}→${x.rechts} déborde la boîte qui rogne (${JSON.stringify(x.kappe)})`).toBe(true); }
    }, 90000);
  }
});

describe("④ complément — AN (ui:fuenf_maengel_1201) : la cellule se replie, l'erreur ENTIÈRE est peinte", () => {
  for (const k of KONTEXTE) {
    for (const p of PROBEN) {
      it(`AN ${p} ${k.name} ${k.breite} : white-space normal, part peinte = 1, couleurs du témoin, aucun débord de page`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k, true);
        const x = nichtUeberschrieben(m, k, p);
        expect(x.tdStil, "AN : le repli en ligne, propre à la cellule").toBe("white-space: normal;");
        expect(x.ws).toBe("normal");
        expect(x.anteil, `${p} : toute l'erreur est dans la page (${JSON.stringify(x.kappe)}, ${x.links}→${x.rechts})`).toBeGreaterThanOrEqual(0.999);
        expect(m.seiteBreite, "aucun débord horizontal de la page").toBeLessThanOrEqual(k.breite);
      }, 90000);
    }
  }
});

describe("la clé et la garde : le balisage reproduit est celui de l'onglet Urlaub, la cellule y lit urlaubZahlZelle()", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("urlaubZahlZelle : undefined sans lecteur, carte vide, ou toute valeur autre que « an » ; { whiteSpace: normal } sous « an »", () => {
    schalterLeserSetzen(null); expect(urlaubZahlZelle()).toBeUndefined();
    for (const v of [undefined, "", "aus", "ein", "AN", true, 1]) { schalterLeserSetzen(() => ({ "ui:fuenf_maengel_1201": v })); expect(urlaubZahlZelle(), String(v)).toBeUndefined(); }
    schalterLeserSetzen(() => ({ "ui:fuenf_maengel_1201": "an" })); expect(urlaubZahlZelle()).toEqual({ whiteSpace: "normal" });
  });
  it("VerwaltungBereich.jsx : racine, section, sec-b, table, les trois ZahlFeld dans un td.r qui porte style={urlaubZahlZelle()}", () => {
    const L = (z, s) => expect(zeile(VB, z), `${VB}:${z}`).toContain(s);
    L(3101, '<div className="jt-tor rf-personal-root rf-personal-urlaub" data-anker="urlaubverw"><UrlaubTab ');
    L(1909, '<section className="sec">'); L(1912, '<div className="sec-b">'); expect(vorKarten(zeile(VB, 2041))).toContain('<table className="tbl tbl-karten vw-tbl">');
    for (const [z, lbl, k, min] of [[2096, "Anspruch", "anspruch", true], [2097, "Genommen", "genommen", true], [2098, "Übertrag", "uebertrag", false]])   // M9 (01.12) : sur train62, ef-2 (urlaub:nicht_negativ_1201) pose min= sur Anspruch et Genommen (hier : sans min)
      L(z, `<td className="r" data-lbl={tt("${lbl}")} style={urlaubZahlZelle()}><ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} ${min ? `min={urlaubMinNull((entwurf.basis || {}).${k})} ` : ""}value={entwurf.${k}}`);   // M9 (01.12) : idem (hier : … nachkomma={6} value=…)
    expect(lies(VB).match(/style=\{urlaubZahlZelle\(\)\}/g)).toHaveLength(3);
    expect(lies(VB)).toContain('import { urlaubZahlZelle } from "../urlaubZahlZelle.js";');
    expect(zeile("src/components/ZahlFeld.jsx", 101)).toBe('{fehler && <span className="hint rot zahl-feld-fehler" role="alert">{tt(fehler)}</span>}');
    expect(zeile("src/styles.js", 436), "la cause : td.r hérite nowrap").toBe("td.r,th.r{white-space:nowrap}");
  });
});
