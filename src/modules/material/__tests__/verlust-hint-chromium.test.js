// ============================================================
//  M9 (29.11.2026) — LE LIBELLÉ « Baustelle * (auch abgeschlossene und vergangene) » DE LA FEUILLE « Material als
//  verloren melden » (VerlustMelden.jsx, VerlustBlatt) NE FAIT PLUS DE PASTILLE ET NE SE COUPE PLUS, dans Chromium
//  (vrais composants, feuille de la maison + feuille du module). Copié du banc Kommentar de Kraftstoff.
//  Le conteneur est le VRAI : `.shell .main .content .mat-mod` (MaterialView → MaterialLage, App.jsx) et
//  `.shell … .mat-verf` (MaterialVerfolgung) — là où la refonte (styles/refonte/material.js:131) pose sur `.hint`
//  une bordure pointillée, un rayon et un padding. Chaque contexte est joué en clair ET en sombre.
//  Hier, le complément était une `.hint` (boîte de paragraphe avec fond et padding) posée en ligne dans le <label> :
//  sur téléphone, il faisait une pastille grise coupée en morceaux. Le banc ROUGIT si, au pouce (320×800, 390×844,
//  844×390, dans .shell), au bureau (1280) ou hors .shell (320, 390 : le libellé en majuscules) :
//   ① le complément se coupe : tous ses morceaux (getClientRects) doivent être sur UNE ligne,
//      ATTACHÉE à son libellé (la ligne où finit « Baustelle * », juste après lui). Dans .shell (la prod), c'est
//      exigé. Hors .shell, en MAJUSCULES, le complément (34 signes) est plus large que la place laissée à côté de
//      « BAUSTELLE * » même à 390 : là seulement, il part ENTIER sur la ligne juste en dessous, au bord du libellé,
//      sur UNE ligne (390) ; à 320 il est plus large que le libellé lui-même : il s'y replie au mot (2 lignes) au
//      lieu d'être rogné par la feuille, et le banc vérifie tout cela ;
//   ② il porte encore la pastille (fond, padding, bordure de la refonte), ou n'a pas la taille de son libellé ;
//   ③ il sort du libellé, ou la page défile en largeur.
//  ④ garde statique : la règle est bornée au complément du libellé et bat `.hint` et `[data-theme=dark] .hint`.
//  BANC_BILDER=<dossier> : une capture de la feuille par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLEN = lesenWennDa("src/modules/material/components/verlustHint.css");
const BILDER = process.env.BANC_BILDER || "";
// wo : le conteneur du module qui enveloppe la feuille en prod (mat-mod : MaterialLage ; mat-verf : MaterialVerfolgung)
const KONTEXTE = [
  { name: "pouce", breite: 320, hoehe: 800, shell: true, pouce: true, wo: "mat-mod" },
  { name: "pouce", breite: 390, hoehe: 844, shell: true, pouce: true, wo: "mat-mod" },
  { name: "pouce", breite: 844, hoehe: 390, shell: true, pouce: true, wo: "mat-mod" },
  { name: "bureau", breite: 1280, hoehe: 1000, shell: true, pouce: false, wo: "mat-mod" },
  { name: "pouce", breite: 320, hoehe: 800, shell: true, pouce: true, wo: "mat-verf" },
  { name: "pouce", breite: 390, hoehe: 844, shell: true, pouce: true, wo: "mat-verf" },
  // hors .shell, le libellé .lbl est en MAJUSCULES (plus large) ; la refonte (bornée à .shell) ne s'y applique pas
  { name: "seul", breite: 320, hoehe: 800, shell: false, pouce: false, wo: "mat-mod" },
  { name: "seul", breite: 390, hoehe: 844, shell: false, pouce: false, wo: "mat-mod" },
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

// L'assembleur du banc Kommentar (kraftstoff), avec les imports DYNAMIQUES laissés hors du paquet : le rendu de la
// feuille ne les appelle jamais. Seul le graphe statique, celui que Vite charge, est assemblé.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".mat-verlust-hint-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

/** Une page à elle (le pouce veut isMobile), réseau coupé, la maison + la feuille. */
async function seite(k, thema) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const koerper = k.shell
    ? `<div class="shell"><div class="main"><div class="content"><div class="${k.wo}"><div id="wurzel"></div></div></div></div></div>`
    : `<div class="${k.wo}"><div id="wurzel"></div></div>`;
  await page.setContent(`<!doctype html><html data-theme="${thema}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${FEUILLEN}</style></head><body>${koerper}</body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const SEL = '[data-anker="material-verlust-baustelle"]';

async function messen(k, thema) {
  const page = await seite(k, thema);
  await page.evaluate(() => window.__zeigen());
  await page.locator(SEL).waitFor();
  const m = await page.evaluate((s) => {
    const lab = document.querySelector(s).closest("label");   // le champ est DANS son libellé
    const sp = lab.querySelector(":scope > span");
    const r = (b) => ({ l: b.left, r: b.right, t: b.top, b: b.bottom });
    const cs = getComputedStyle(sp), cl = getComputedStyle(lab);
    return {
      doc: [document.documentElement.scrollWidth, window.innerWidth],
      kopf: (() => { const rg = document.createRange(); const out = [];   // le texte du libellé AVANT le complément (« Baustelle * »)
        for (const n of [...lab.childNodes]) { if (n === sp) break; if (n.nodeType === 3 && n.textContent.trim()) { rg.selectNodeContents(n); for (const x of rg.getClientRects()) if (x.width > 0) out.push(r(x)); } }
        return out; })(),
      text: sp.textContent, stuecke: [...sp.getClientRects()].filter((x) => x.width > 0).map(r), lab: r(lab.getBoundingClientRect()),
      hintergrund: cs.backgroundColor, rand: [cs.borderTopWidth, cs.borderTopStyle, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth], rund: cs.borderTopLeftRadius,
      imModul: !!lab.closest(".shell .mat-mod, .shell .mat-verf"), polster: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft], groesse: [cs.fontSize, cl.fontSize],
      // le TEXTE du complément (Range sur son nœud : un rectangle par ligne de texte)
      textStuecke: (() => { const rg = document.createRange(); rg.selectNodeContents(sp); return [...rg.getClientRects()].filter((x) => x.width > 0).map(r); })(),
      // sa largeur naturelle, sur une seule ligne (mesurée un instant en ligne et insécable, puis rendue)
      natur: (() => { const alt = [sp.style.display, sp.style.whiteSpace]; sp.style.display = "inline"; sp.style.whiteSpace = "nowrap";
        const rg = document.createRange(); rg.selectNodeContents(sp); const w = [...rg.getClientRects()].reduce((t, x) => t + x.width, 0);
        [sp.style.display, sp.style.whiteSpace] = alt; return w; })(),
    };
  }, SEL);
  if (BILDER) {   // l'écran, défilé jusqu'au libellé
    fs.mkdirSync(BILDER, { recursive: true });
    await page.locator(SEL).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(BILDER, `verlust-${k.wo}-${k.name}-${k.breite}x${k.hoehe}-${thema}.png`) });
  }
  const fehler = page.fehler.slice();
  await page.context().close();
  return { ...m, fehler };
}

describe("①②③ le complément du libellé Baustelle ne fait plus de pastille et ne se coupe plus", () => {
  for (const k of KONTEXTE) for (const thema of THEMEN) {
    it(`Verlust melden, ${k.wo} ${k.name} ${k.breite}×${k.hoehe} ${thema}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await messen(k, thema);
      const wo = `verlust ${k.wo} ${k.name} ${k.breite}×${k.hoehe} ${thema} « ${m.text} »`;
      expect(m.fehler).toEqual([]);
      expect(m.imModul, `${wo} : la feuille est dans le conteneur du module`).toBe(k.shell);
      // expect.soft : chaque défaut est nommé, même quand un autre a déjà rougi (le rouge sur la base les liste tous)
      expect(m.text).toBe("auch abgeschlossene und vergangene");
      const mitte = (x) => Math.round((x.t + x.b) / 2);
      const zeilen = [...new Set(m.textStuecke.map(mitte))].sort((x, y) => x - y);   // les LIGNES du texte du complément
      expect(m.kopf.length, `${wo} : le texte du libellé`).toBeGreaterThan(0);
      const letzte = m.kopf[m.kopf.length - 1];
      const passt = letzte.r + 12 + m.natur <= m.lab.r + 0.5;   // la place à côté de « Baustelle * », sur sa ligne ?
      const passtZeile = m.natur <= m.lab.r - m.lab.l + 0.5;     // la place sur une ligne entière du libellé ?
      // Dans le conteneur du module (.shell, là où la feuille vit en prod), la place est là : il DOIT être attaché.
      if (k.shell) expect.soft(passt, `${wo} : pas la place à côté de « Baustelle * » (${Math.round(m.natur)} px)`).toBe(true);
      if (passt) {
        // attaché à son libellé : UNE ligne, celle où finit « Baustelle * », juste après lui
        expect.soft(zeilen.length, `${wo} : le complément est coupé sur ${zeilen.length} lignes`).toBe(1);
        expect.soft(Math.abs(mitte(letzte) - zeilen[0]), `${wo} : le complément s'est détaché de « Baustelle * » (autre ligne)`).toBeLessThanOrEqual(2);
        expect.soft(m.textStuecke[0].l - letzte.r, `${wo} : le complément est loin de son libellé`).toBeLessThanOrEqual(12);
      } else {
        // Hors .shell seulement (libellé en MAJUSCULES, 34 signes) : la ligne du libellé est trop courte, physiquement.
        // Il part alors ENTIER sur la ligne JUSTE sous « BAUSTELLE * », au bord gauche du libellé ; il y tient sur
        // UNE ligne s'il le peut (390), et ne se replie qu'au mot, dans le libellé, s'il est plus large que lui (320).
        expect.soft(m.textStuecke[0].t - letzte.b, `${wo} : le complément n'est pas sur la ligne juste sous « Baustelle * »`).toBeGreaterThanOrEqual(-1);
        expect.soft(m.textStuecke[0].t - letzte.b, `${wo} : le complément n'est pas sur la ligne juste sous « Baustelle * »`).toBeLessThanOrEqual(4);
        expect.soft(Math.abs(m.textStuecke[0].l - m.lab.l), `${wo} : le complément ne part pas du bord du libellé`).toBeLessThanOrEqual(1);
        expect.soft(zeilen.length, `${wo} : le complément est coupé sur ${zeilen.length} lignes`).toBe(passtZeile ? 1 : 2);
      }
      expect.soft(m.hintergrund, `${wo} : la pastille`).toBe("rgba(0, 0, 0, 0)");
      expect.soft(m.polster, `${wo} : le padding de la pastille`).toEqual(["0px", "0px", "0px", "0px"]);
      expect.soft(m.rand, `${wo} : la bordure (refonte, pointillés)`).toEqual(["0px", "none", "0px", "0px", "0px"]);
      expect.soft(m.rund, `${wo} : le rayon de la pastille`).toBe("0px");
      expect.soft(m.groesse[0], `${wo} : la taille du libellé`).toBe(m.groesse[1]);
      for (const x of [...m.stuecke, ...m.textStuecke]) {
        expect.soft(x.r, `${wo} : sort du libellé`).toBeLessThanOrEqual(m.lab.r + 0.5);
        expect.soft(x.l, `${wo} : sort du libellé`).toBeGreaterThanOrEqual(m.lab.l - 0.5);
      }
      expect.soft(m.doc[0], `${wo} : défilement horizontal`).toBeLessThanOrEqual(m.doc[1]);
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
