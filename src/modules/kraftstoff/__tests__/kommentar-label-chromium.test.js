// ============================================================
//  M3 t42p/lv59 (29.11.2026) — LE LIBELLÉ « Kommentar * (mind. 10 Zeichen …) » DES DIALOGUES « Beleg ablehnen » ET
//  « Teilannahme », et « Begründung * (mind. 10 Zeichen) » du dépôt stellvertretend, NE SE COUPE PLUS, dans Chromium (vrais composants, feuille de la maison + feuilles du module).
//  Hier, le complément était une `.hint` (boîte de paragraphe avec fond et padding) posée en ligne dans le <label> :
//  à 320 px, il se coupait en deux morceaux de pastille. Le banc ROUGIT si, au pouce (320×800, 390×844, 844×390,
//  dans .shell), au bureau (1280) ou hors .shell (320, 390 : le libellé en majuscules, là où il se coupait) :
//   ① le complément se coupe : tous ses morceaux (getClientRects, un par nœud de texte) doivent être sur UNE ligne,
//      ATTACHÉE à son libellé (la ligne où finit « Kommentar * », juste après lui) ;
//   ② il porte encore la pastille (fond, padding) ou le cadre pointillé de la refonte .rf-kraft, ou n'a pas la taille de
//      son libellé. Les contextes .shell montent le dialogue dans le VRAI conteneur du module, .shell … .rf-kraft, en
//      clair et en sombre ; un témoin vérifie que la refonte y pose bien son cadre ;
//   ③ il sort du libellé, ou la page défile en largeur.
//  Le compteur de signes d'Ablehnen est aussi poussé à trois chiffres (150 signes tapés).
//  ④ garde statique : la règle est bornée au complément du libellé et bat `.hint` et `[data-theme=dark] .hint`.
//  BANC_BILDER=<dossier> : une capture du dialogue par contexte.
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
const FEUILLEN = lesenWennDa("src/modules/kraftstoff/components/belegWahl.css") + "\n" + lesenWennDa("src/modules/kraftstoff/components/belegKommentar.css");
const BILDER = process.env.BANC_BILDER || "";
const KONTEXTE = [
  { name: "pouce", breite: 320, hoehe: 800, shell: true, pouce: true },
  { name: "pouce", breite: 390, hoehe: 844, shell: true, pouce: true },
  { name: "pouce", breite: 844, hoehe: 390, shell: true, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, shell: true, pouce: false },
  { name: "pouce-sombre", breite: 320, hoehe: 800, shell: true, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, shell: true, pouce: false, dunkel: true },
  // hors .shell, le libellé .lbl est en MAJUSCULES (plus large) : c'est là qu'il se coupait (capture de M3, 320 px)
  { name: "seul", breite: 320, hoehe: 800, shell: false, pouce: false },
  { name: "seul", breite: 390, hoehe: 844, shell: false, pouce: false },
];

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { BelegAblehnenDialog } from "src/modules/kraftstoff/components/BelegAblehnen.jsx";
import { BelegTeilannahmeDialog } from "src/modules/kraftstoff/components/BelegTeilannahme.jsx";
import { BelegStellvertretendDialog } from "src/modules/kraftstoff/components/BelegStellvertretend.jsx";
window.__zeigen = (welcher) => {
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const a = { name: "Probe" };
  const beleg = { id: "b", status: "eingereicht", belegBetrag: 30, dateien: ["d1", "d2", "d3"] };
  if (welcher === "stellvertretend") {
    const tx = { id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" };
    window.__root.render(createElement(BelegStellvertretendDialog, { a: { id: "an-a", maId: "ma-a", name: "Probe Fahrer", status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z", transaktion: tx, beleg: { id: "b-a", transaktionId: "tx-a", status: "fehlt" } } }));
    return;
  }
  window.__root.render(createElement(welcher === "ablehnen" ? BelegAblehnenDialog : BelegTeilannahmeDialog, { a, beleg }));
};
`;

// L'assembleur de mod-gemeinsam-1111, avec les imports DYNAMIQUES laissés hors du paquet. Les gestes les font à
// l'appel (supabase.js, belegAblehnen.js:139, belegTeilannahme.js:189) et leur graphe ferait d'autres morceaux.
// Le rendu des dialogues ne les appelle jamais. Seul le graphe statique de l'écran, celui que Vite charge, est assemblé.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".b1b5-wahl-"));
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

/** Une page à elle (le pouce veut isMobile, que l'outil commun ne pose pas), réseau coupé, la maison + la feuille. */
async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const koerper = k.shell
    // le VRAI conteneur du module (M3, NO-GO 3c74cc3414) : en prod, Kraftstoff est rendu dans .shell … .rf-kraft (legacy/App.jsx:15039),
    // où la refonte pose `.shell .rf-kraft .hint{border:1px dashed …}` (styles/refonte/material.js:131)
    ? `<div class="shell"><div class="main"><div class="content"><div class="rf-kraft"><div id="wurzel"></div><span class="hint" id="zeuge-hint">Zeuge</span></div><label id="zeuge"><input type="radio" name="zeuge"> Zeuge</label></div></div></div>`
    : `<div id="wurzel"></div>`;
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${FEUILLEN}</style></head><body>${koerper}</body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

async function messen(welcher, k) {
  const page = await seite(k);
  await page.evaluate((x) => window.__zeigen(x), welcher);
  const sel = welcher === "ablehnen" ? "#kba-kommentar" : welcher === "teilannahme" ? "#kbt-kommentar" : '[data-feld="begruendung"]';
  await page.locator(sel).waitFor();
  if (welcher === "ablehnen") await page.locator(sel).fill("x".repeat(150));
  const m = await page.evaluate((s) => {
    const feld = document.querySelector(s);
    const lab = feld.id ? document.querySelector(`label[for="${feld.id}"]`) : feld.closest("label");   // Stellvertretend : le champ est DANS son libellé
    const sp = lab.querySelector(":scope > span");
    const r = (b) => ({ l: b.left, r: b.right, t: b.top, b: b.bottom });
    const cs = getComputedStyle(sp), cl = getComputedStyle(lab);
    return {
      doc: [document.documentElement.scrollWidth, window.innerWidth],
      kopf: (() => { const rg = document.createRange(); const out = [];   // le texte du libellé AVANT le complément (« Kommentar * »)
        for (const n of [...lab.childNodes]) { if (n === sp) break; if (n.nodeType === 3 && n.textContent.trim()) { rg.selectNodeContents(n); for (const x of rg.getClientRects()) if (x.width > 0) out.push(r(x)); } }
        return out; })(),
      text: sp.textContent, stuecke: [...sp.getClientRects()].filter((x) => x.width > 0).map(r), lab: r(lab.getBoundingClientRect()),
      rand: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth, cs.borderTopStyle],
      zeugeRand: (() => { const z = document.getElementById("zeuge-hint"); return z ? [getComputedStyle(z).borderTopWidth, getComputedStyle(z).borderTopStyle] : null; })(),
      hintergrund: cs.backgroundColor, polster: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft], groesse: [cs.fontSize, cl.fontSize],
    };
  }, sel);
  if (BILDER) {   // l'écran, défilé jusqu'au libellé (la boîte .modal dépasse la hauteur de l'écran)
    fs.mkdirSync(BILDER, { recursive: true });
    await page.locator(sel).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(BILDER, `${welcher}-${k.name}-${k.breite}x${k.hoehe}.png`) });
  }
  const fehler = page.fehler.slice();
  await page.context().close();
  return { ...m, fehler };
}

describe("①②③ le complément du libellé Kommentar ne se coupe plus", () => {
  for (const welcher of ["ablehnen", "teilannahme", "stellvertretend"]) {
    for (const k of KONTEXTE) {
      it(`${welcher}, ${k.name} ${k.breite}×${k.hoehe}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await messen(welcher, k);
        const wo = `${welcher} ${k.name} ${k.breite}×${k.hoehe} « ${m.text} »`;
        expect(m.fehler).toEqual([]);
        if (welcher === "ablehnen") expect(m.text).toBe("(freiwillig)");   // 24.12.2026 : plus de compteur, le commentaire est facultatif
        const zeilen = new Set(m.stuecke.map((x) => Math.round((x.t + x.b) / 2)));   // un rectangle par nœud de texte : on compte les LIGNES
        expect(zeilen.size, `${wo} : le complément est coupé sur ${zeilen.size} lignes`).toBe(1);
        // attaché à son libellé : il est sur la ligne où finit « Kommentar * », juste après lui
        expect(m.kopf.length, `${wo} : le texte du libellé`).toBeGreaterThan(0);
        const letzte = m.kopf[m.kopf.length - 1];
        expect(Math.abs((letzte.t + letzte.b) / 2 - [...zeilen][0]), `${wo} : le complément s'est détaché de « Kommentar * » (autre ligne)`).toBeLessThanOrEqual(2);
        expect(m.stuecke[0].l - letzte.r, `${wo} : le complément est loin de son libellé`).toBeLessThanOrEqual(12);
        expect(m.hintergrund, `${wo} : la pastille`).toBe("rgba(0, 0, 0, 0)");
        // le cadre pointillé de la refonte .rf-kraft : le témoin (une .hint nue dans .rf-kraft) le porte, le complément non
        if (k.shell) expect(m.zeugeRand, "témoin : la refonte .shell .rf-kraft .hint pose bien un cadre pointillé").toEqual(k.pouce && k.breite <= 640 ? ["0px", "none"] : ["1px", "dashed"]);   // 25.12.2026, ordre du Chef : au téléphone une note est un texte calme, sans cadre ni fond (telefonBuero1225.js)
        expect(m.rand, `${wo} : le cadre pointillé de .rf-kraft`).toEqual(["0px", "0px", "0px", "0px", "none"]);
        expect(m.polster, `${wo} : le padding de la pastille`).toEqual(["0px", "0px", "0px", "0px"]);
        expect(m.groesse[0], `${wo} : la taille du libellé`).toBe(m.groesse[1]);
        for (const x of m.stuecke) {
          expect(x.r, `${wo} : sort du libellé`).toBeLessThanOrEqual(m.lab.r + 0.5);
          expect(x.l, `${wo} : sort du libellé`).toBeGreaterThanOrEqual(m.lab.l - 0.5);
        }
        expect(m.doc[0], `${wo} : défilement horizontal`).toBeLessThanOrEqual(m.doc[1]);
      }, 60000);
    }
  }
});

describe("④ garde statique", () => {
  it("la règle est bornée au complément du libellé, bat .hint et [data-theme=dark] .hint ; styles.js n'est pas touché", () => {
    const feuille = lies("src/modules/kraftstoff/components/belegKommentar.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const sel = [...feuille.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((x) => x[1].trim());
    expect(sel).toEqual(["label.lbl > span.hint.kf-lbl-zusatz"]);   // 0,3,2 > 0,1,0 (.hint) et 0,2,0 ([data-theme=dark] .hint)
    expect(css).toContain("[data-theme=dark] .hint{");
    expect(lies("src/styles.js")).not.toMatch(/kf-lbl-zusatz/);
    for (const [rel, wort] of [["src/modules/kraftstoff/components/BelegAblehnen.jsx", "Kommentar"], ["src/modules/kraftstoff/components/BelegTeilannahme.jsx", "Kommentar"], ["src/modules/kraftstoff/components/BelegStellvertretend.jsx", "Begründung"]]) {
      const src = lies(rel);
      expect(src, rel).toContain('import "./belegKommentar.css";');
      expect(src.match(new RegExp(`\\{tt\\("${wort}"\\)\\} ${wort === "Kommentar" ? "" : "\\* "}<span className="hint kf-lbl-zusatz">`, "g")) || [], rel).toHaveLength(1);
      expect(src, `${rel} : plus aucune .hint nue dans un libellé`).not.toMatch(/<span className="hint">/);
    }
  });
});
