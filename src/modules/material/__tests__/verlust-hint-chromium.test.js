// ============================================================
//  M9 (29.11.2026) — LE LIBELLÉ « Baustelle * (auch abgeschlossene und vergangene) » DE LA FEUILLE « Material als
//  verloren melden » (VerlustMelden.jsx, VerlustBlatt) NE FAIT PLUS DE PASTILLE ET NE SE COUPE PLUS, dans Chromium
//  (vrais composants, feuille de la maison + feuille du module verlustHint.css, police Inter de public/fonts).
//  MONTAGE COMMUN (coordination, 29.11) : `.app-bg > .shell > aside.side.no-print + main.main > .content > …`
//  (legacy/App.jsx:3147 .app-bg, :5219 .shell, :5255 aside.side.no-print, :5499 main.main, :5620 .content), puis le VRAI
//  conteneur du module, l'un des TROIS chemins où VerlustMelden est monté en prod :
//   (a) Lage : .content > .mat-mod[data-mat-seg=lage] (App.jsx:15613, MaterialView) > MaterialLage (App.jsx:15765)
//       > .kf-lt.mat-lage (MaterialLage.jsx:112) > <VerlustMelden/> ;
//   (b) Verfolgung dans le module : .content > .mat-mod[data-mat-seg=verfolgung] (App.jsx:15613) > MaterialVerfolgung
//       eingebettet (App.jsx:15758) > .ln-mgmt.mat-verf (MaterialVerfolgung.jsx:839) > <VerlustMelden/> ;
//   (c) Verfolgung seule (vue « matverfolgung ») : .content > MatVerfolgungStandalone (App.jsx:5737, :15406)
//       > .ln-mgmt.mat-verf[data-qr-zentrale=ja] (MaterialVerfolgung.jsx:839) > <VerlustMelden/>.
//  VerlustMelden rend la feuille EN PLACE (VerlustMelden.jsx:37, et :154 par VerlustMaBuero ; pas de portail) : la
//  .modal-bg est un enfant direct du conteneur. Le banc la rend donc directement dans ce conteneur.
//  La police est celle de l'application : `@font-face` de public/fonts/inter.css (woff2 en data: URL) et
//  `html,body{font-family:var(--jf)}` comme index.html:43 ; on attend document.fonts.ready. Un TÉMOIN prouve qu'Inter
//  est appliquée au libellé (sans elle, Chromium rendrait en Times et le banc mesurerait une autre page).
//  Hier, le complément était une `.hint` (boîte de paragraphe avec fond et padding ; dans .shell .mat-mod / .mat-verf,
//  la refonte styles/refonte/material.js:131 y ajoute une bordure pointillée, un rayon et un padding) posée en ligne
//  dans le <label> : sur téléphone, il faisait une pastille coupée en morceaux. Le banc ROUGIT si, au pouce (300×700,
//  320×800, 390×844, 844×390), au bureau (1280), en clair ET en sombre, sur chacun des trois chemins :
//   ① le complément se coupe. Deux formes sont justes, et seulement elles :
//      — MÊME LIGNE : tout le texte du complément est sur UNE ligne, celle où finit « Baustelle * », juste après lui ;
//      — BLOC ENTIER DESSOUS : le complément est UNE boîte, qui commence au bord gauche du libellé, sous la dernière
//        ligne du texte « Baustelle * » (la ligne juste en dessous), et ne déborde pas du libellé ; il y tient sur une
//        ligne quand il le peut, et ne se replie qu'au mot, dans le libellé, s'il est plus large que lui.
//      En Inter, à 300 et 320, il passe en bloc dessous : c'est accepté. Aucune forme n'est imposée par contexte.
//   ② il porte encore la pastille (fond, padding, bordure, rayon), ou n'a pas la taille de son libellé ;
//   ③ il sort du libellé, la .modal ou la page défile en largeur.
//  ④ garde statique : la règle est bornée au complément du libellé et bat `.hint` et `[data-theme=dark] .hint`.
//  BANC_BILDER=<dossier> : une capture de la feuille par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLEN = lesenWennDa("src/modules/material/components/verlustHint.css");
// La police de l'application : public/fonts/inter.css, ses deux woff2 posés en data: URL (le réseau est coupé).
const woff2 = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join(process.cwd(), "public/fonts", f)).toString("base64")}`;
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\/([^']+)'\)/g, (_, f) => `url('${woff2(f)}')`);
// le témoin : la MÊME woff2 latin sous un autre nom (aucune police du système ne s'appelle ainsi)
const ZEUGE = `@font-face{font-family:'InterBanc';font-style:normal;font-weight:400 900;src:url('${woff2("inter-latin.woff2")}') format('woff2')}`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43
const BILDER = process.env.BANC_BILDER || "";

// Les trois chemins réels (voir l'en-tête) : ce qui est posé dans .content, et le conteneur où la feuille est rendue.
const WEGE = {
  lage: { html: '<div data-anker="material" class="mat-mod" data-mat-seg="lage"><div class="kf-lt mat-lage" id="wurzel"></div></div>', sel: ".shell .content > .mat-mod[data-mat-seg=lage] > .kf-lt.mat-lage > .modal-bg" },
  verfolgung: { html: '<div data-anker="material" class="mat-mod" data-mat-seg="verfolgung"><div data-anker="matverfolgung" class="ln-mgmt mat-verf" id="wurzel"></div></div>', sel: ".shell .content > .mat-mod[data-mat-seg=verfolgung] > .ln-mgmt.mat-verf > .modal-bg" },
  matverfolgung: { html: '<div data-anker="matverfolgung" class="ln-mgmt mat-verf" data-qr-zentrale="ja" id="wurzel"></div>', sel: ".shell .content > .ln-mgmt.mat-verf[data-qr-zentrale=ja] > .modal-bg" },
};
const SCHIRME = [
  { name: "pouce", breite: 300, hoehe: 700, pouce: true },
  { name: "pouce", breite: 320, hoehe: 800, pouce: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "pouce", breite: 844, hoehe: 390, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
];
const THEMEN = ["light", "dark"];

// La feuille seule (VerlustBlatt), avec des données INVENTÉES passées en `daten` : la requête reste éteinte.
const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { VerlustBlatt } from "src/modules/material/components/VerlustMelden.jsx";
window.__zeigen = () => {
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const daten = { inventar: [{ id: "art-probe", name: "Probe-Absperrgitter", einheit: "Stück", bestand: 4 }], bewegungen: [], verlusteNachtraeglich: [] };
  window.__root.render(createElement(QueryClientProvider, { client: new QueryClient() },
    createElement(VerlustBlatt, { weeks: [], akteur: { name: "Probe", drole: "material" }, daten, onClose: () => {} })));
};
`;

// L'assembleur de mod-gemeinsam-1111/_chromium.js (buendeln), avec les imports DYNAMIQUES laissés hors du paquet comme
// dans kraftstoff/__tests__/b1b5-wahl-zeilen-chromium : le rendu de la feuille ne les appelle jamais. Seul le graphe
// statique, celui que Vite charge, est assemblé.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".mat-verlust-hint-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

/** Une page à elle (le pouce veut isMobile), réseau coupé, Inter, la maison + la feuille, le montage commun. */
async function seite(k, weg, thema) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const koerper = `<div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${WEGE[weg].html}</div></main></div></div>`;
  await page.setContent(`<!doctype html><html data-theme="${thema}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${ZEUGE}\n${css}\n${SCHRIFT}\n${FEUILLEN}</style></head><body>${koerper}</body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const SEL = '[data-anker="material-verlust-baustelle"]';

async function messen(k, weg, thema) {
  const page = await seite(k, weg, thema);
  await page.evaluate(() => window.__zeigen());
  await page.locator(SEL).waitFor();
  await page.evaluate(async () => { await document.fonts.load("400 10px Inter"); await document.fonts.load("400 10px InterBanc"); await document.fonts.ready; });
  const m = await page.evaluate(({ s, pfad }) => {
    const lab = document.querySelector(s).closest("label");   // le champ est DANS son libellé
    const sp = lab.querySelector(":scope > span");
    const r = (b) => ({ l: b.left, r: b.right, t: b.top, b: b.bottom });
    const cs = getComputedStyle(sp), cl = getComputedStyle(lab);
    const mo = lab.closest(".modal");
    // le témoin Inter : la largeur d'un même texte dans la police CALCULÉE du libellé, dans la woff2 seule (InterBanc)
    // et en serif ; Inter est appliquée si la première égale la deuxième et diffère de la troisième.
    const breite = (fam) => { const p = document.createElement("span"); p.textContent = "Baustelle auch abgeschlossene und vergangene";
      p.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:${cl.fontSize};font-weight:${cl.fontWeight};letter-spacing:${cl.letterSpacing};text-transform:${cl.textTransform};font-family:${fam}`;
      lab.appendChild(p); const w = p.getBoundingClientRect().width; p.remove(); return w; };
    const inLz = [...document.fonts].filter((f) => f.family.replace(/["']/g, "") === "Inter" && f.status === "loaded").length;
    return {
      doc: [document.documentElement.scrollWidth, window.innerWidth],
      modal: mo ? [mo.scrollWidth, mo.clientWidth] : null,
      kopf: (() => { const rg = document.createRange(); const out = [];   // le texte du libellé AVANT le complément (« Baustelle * »)
        for (const n of [...lab.childNodes]) { if (n === sp) break; if (n.nodeType === 3 && n.textContent.trim()) { rg.selectNodeContents(n); for (const x of rg.getClientRects()) if (x.width > 0) out.push(r(x)); } }
        return out; })(),
      text: sp.textContent, stuecke: [...sp.getClientRects()].filter((x) => x.width > 0).map(r), lab: r(lab.getBoundingClientRect()),
      labInnen: (() => { const b = lab.getBoundingClientRect(); return [b.left + parseFloat(cl.paddingLeft) + parseFloat(cl.borderLeftWidth), b.right - parseFloat(cl.paddingRight) - parseFloat(cl.borderRightWidth)]; })(),
      hintergrund: cs.backgroundColor, rand: [cs.borderTopWidth, cs.borderTopStyle, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth], rund: cs.borderTopLeftRadius,
      pfad: !!lab.closest(pfad), polster: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft], groesse: [cs.fontSize, cl.fontSize],
      montage: !!document.querySelector("body > .app-bg > .shell > aside.side.no-print + main.main > .content"),
      schale: { side: document.querySelector(".shell > aside.side").getBoundingClientRect().right, main: document.querySelector(".shell > .main").getBoundingClientRect().toJSON() },
      schrift: { familie: cl.fontFamily, geladen: inLz, check: document.fonts.check(`${cl.fontSize} Inter`),
        lab: breite(cl.fontFamily), banc: breite("'InterBanc'"), serif: breite("serif") },
      // le TEXTE du complément (Range sur son nœud : un rectangle par ligne de texte)
      textStuecke: (() => { const rg = document.createRange(); rg.selectNodeContents(sp); return [...rg.getClientRects()].filter((x) => x.width > 0).map(r); })(),
      // sa largeur naturelle, sur une seule ligne (mesurée un instant en ligne et insécable, puis rendue)
      natur: (() => { const alt = [sp.style.display, sp.style.whiteSpace]; sp.style.display = "inline"; sp.style.whiteSpace = "nowrap";
        const rg = document.createRange(); rg.selectNodeContents(sp); const w = [...rg.getClientRects()].reduce((t, x) => t + x.width, 0);
        [sp.style.display, sp.style.whiteSpace] = alt; return w; })(),
    };
  }, { s: SEL, pfad: WEGE[weg].sel });
  if (BILDER) {   // l'écran, défilé jusqu'au libellé
    fs.mkdirSync(BILDER, { recursive: true });
    await page.locator(SEL).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(BILDER, `verlust-${weg}-${k.name}-${k.breite}x${k.hoehe}-${thema}.png`) });
  }
  const fehler = page.fehler.slice();
  await page.context().close();
  return { ...m, fehler };
}

describe("①②③ le complément du libellé Baustelle ne fait plus de pastille et ne se coupe plus", () => {
  for (const weg of Object.keys(WEGE)) for (const k of SCHIRME) for (const thema of THEMEN) {
    it(`Verlust melden, ${weg} ${k.name} ${k.breite}×${k.hoehe} ${thema}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await messen(k, weg, thema);
      const wo = `verlust ${weg} ${k.name} ${k.breite}×${k.hoehe} ${thema} « ${m.text} »`;
      expect(m.fehler).toEqual([]);
      expect(m.montage, `${wo} : le montage commun .app-bg > .shell > aside.side.no-print + main.main > .content`).toBe(true);
      expect(m.pfad, `${wo} : la feuille est dans le vrai conteneur (${WEGE[weg].sel})`).toBe(true);
      // témoin Inter : la police calculée du libellé commence par Inter, la woff2 de public/fonts est chargée, et le
      // libellé mesure EXACTEMENT comme la woff2 seule, et autrement qu'en serif
      expect(m.schrift.familie, `${wo} : la police du libellé`).toMatch(/^"?Inter"?,/);
      expect(m.schrift.geladen, `${wo} : la woff2 Inter de public/fonts est chargée`).toBeGreaterThan(0);
      expect(m.schrift.check, `${wo} : document.fonts.check(Inter)`).toBe(true);
      expect(Math.abs(m.schrift.lab - m.schrift.banc), `${wo} : témoin, le libellé est rendu en Inter (${m.schrift.lab} / ${m.schrift.banc})`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(m.schrift.lab - m.schrift.serif), `${wo} : témoin, le libellé n'est pas rendu en serif`).toBeGreaterThan(2);
      if (!k.pouce) {   // témoin du montage : au bureau, .main est À CÔTÉ de la barre latérale, pas dans sa colonne
        expect(m.schale.main.left, `${wo} : .main à droite de l'aside`).toBeGreaterThanOrEqual(m.schale.side - 0.5);
        expect(m.schale.main.width, `${wo} : .main n'est pas dans la colonne de la barre`).toBeGreaterThan(k.breite / 2);
      }
      // expect.soft : chaque défaut est nommé, même quand un autre a déjà rougi (le rouge sur la base les liste tous)
      expect(m.text).toBe("auch abgeschlossene und vergangene");
      const mitte = (x) => Math.round((x.t + x.b) / 2);
      const zeilen = [...new Set(m.textStuecke.map(mitte))].sort((x, y) => x - y);   // les LIGNES du texte du complément
      expect(m.kopf.length, `${wo} : le texte du libellé`).toBeGreaterThan(0);
      const letzte = m.kopf[m.kopf.length - 1];   // la dernière ligne du texte « Baustelle * »
      const innenBreite = m.labInnen[1] - m.labInnen[0];
      // ① MÊME LIGNE : une ligne, celle où finit « Baustelle * », juste après lui
      const gleicheZeile = zeilen.length === 1 && Math.abs(mitte(letzte) - zeilen[0]) <= 2 && m.textStuecke[0].l - letzte.r >= -0.5 && m.textStuecke[0].l - letzte.r <= 12;
      // ① BLOC ENTIER DESSOUS : une boîte, au bord gauche du libellé, sous la dernière ligne de « Baustelle * » (la
      //    ligne juste en dessous), toutes ses lignes partant de ce bord ; une ligne s'il y tient, sinon repliée au mot
      const block = m.stuecke.length === 1 ? m.stuecke[0] : null;
      const blockDarunter = !!block
        && Math.abs(block.l - m.labInnen[0]) <= 1
        && block.t >= letzte.b - 1 && block.t - letzte.b <= 4
        && m.textStuecke.every((x) => x.t >= letzte.b - 1 && Math.abs(x.l - m.labInnen[0]) <= 1)
        && block.r <= m.labInnen[1] + 0.5
        && zeilen.length >= 1 && (zeilen.length === 1 || m.natur > innenBreite + 0.5);   // repliée seulement s'il est plus large que le libellé
      const form = gleicheZeile ? "même ligne" : blockDarunter ? "bloc entier dessous" : "COUPÉ";
      expect.soft(form, `${wo} : ① le complément doit être sur la ligne de « Baustelle * » ou en bloc entier dessous (${zeilen.length} ligne(s), morceaux ${JSON.stringify(m.textStuecke.map((x) => [Math.round(x.l), Math.round(x.t)]))}, fin du libellé ${JSON.stringify([Math.round(letzte.r), Math.round(letzte.b)])})`).not.toBe("COUPÉ");
      expect.soft(m.hintergrund, `${wo} : ② la pastille`).toBe("rgba(0, 0, 0, 0)");
      expect.soft(m.polster, `${wo} : ② le padding de la pastille`).toEqual(["0px", "0px", "0px", "0px"]);
      expect.soft(m.rand, `${wo} : ② la bordure (refonte, pointillés)`).toEqual(["0px", "none", "0px", "0px", "0px"]);
      expect.soft(m.rund, `${wo} : ② le rayon de la pastille`).toBe("0px");
      expect.soft(m.groesse[0], `${wo} : ② la taille du libellé`).toBe(m.groesse[1]);
      for (const x of [...m.stuecke, ...m.textStuecke]) {
        expect.soft(x.r, `${wo} : ③ sort du libellé`).toBeLessThanOrEqual(m.labInnen[1] + 0.5);
        expect.soft(x.l, `${wo} : ③ sort du libellé`).toBeGreaterThanOrEqual(m.labInnen[0] - 0.5);
      }
      expect.soft(m.modal && m.modal[0], `${wo} : ③ la .modal défile en largeur`).toBeLessThanOrEqual(m.modal && m.modal[1]);
      expect.soft(m.doc[0], `${wo} : ③ défilement horizontal`).toBeLessThanOrEqual(m.doc[1]);
    }, 60000);
  }
});

describe("④ garde statique", () => {
  it("la règle est bornée au complément du libellé, bat .hint, [data-theme=dark] .hint et la refonte ; styles.js n'est pas touché", () => {
    const feuille = lies("src/modules/material/components/verlustHint.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const sel = [...feuille.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((x) => x[1].trim());
    expect(sel).toEqual(["label.lbl > span.hint.mat-lbl-zusatz"]);   // 0,3,2 > 0,1,0 (.hint), 0,2,0 ([data-theme=dark] .hint), 0,3,0 (.shell .mat-mod .hint)
    expect(feuille).toMatch(/border:0;/);   // la refonte pose une bordure pointillée sur .hint dans .shell .mat-mod / .mat-verf
    expect(css).toContain(".shell .mat-mod .hint,.shell .mat-verf .hint,");
    expect(css).toContain("[data-theme=dark] .hint{");
    expect(lies("src/styles.js")).not.toMatch(/mat-lbl-zusatz/);
    const rel = "src/modules/material/components/VerlustMelden.jsx";
    const src = lies(rel);
    expect(src, rel).toContain('import "./verlustHint.css";');
    expect(src.match(/\{tt\("Baustelle"\)\} \* <span className="hint mat-lbl-zusatz">\{tt\("auch abgeschlossene und vergangene"\)\}<\/span>/g) || [], rel).toHaveLength(1);
    expect(src, `${rel} : plus aucune .hint nue dans un libellé`).not.toMatch(/<label className="lbl">[^<]*<span className="hint">/);
  });
});
