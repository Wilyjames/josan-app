// ============================================================
//  M9 · 04.12.2026 — HOTFIX SCHRIFT (propriétaire : « les écritures ici sont grossières, ça doit être comme sur le
//  Planungsassistant »). Dans Chromium, feuille ENTIÈRE de la maison (styles.js, refonte comprise), police Inter servie
//  par une route, montage réel (.app-bg > .shell > [aside au bureau] main.main > .content > .dispo-plan ; au pouce, le tiroir pa2-auf ouvert : le Planungsassistent et la
//  bannière « Unterkunft-Fälle » de PlanEdit, App.jsx:12201 / :11680), en 390 et 1280, clair et sombre. Le banc ROUGIT si :
//   ① la phrase « An diesem Tag lässt die Planungsregel … » du bloc « Frei geworden » (.pa2-frei .pa2-leer) n'a pas la
//      taille d'une puce du Planungsassistent (--t-klein, .pa2-chip), la graisse 400 de son texte (.pa2-was), la couleur
//      de ses notes (.pa2-hinweis) ;
//   ② une puce de la bannière (data-uk-faelle) n'a pas la taille et la graisse de .pa2-chip, porte des majuscules, ou
//      si « Antworten » / 💬 n'ont pas la couleur ET la graisse de LEUR puce ;
//   ③ un témoin change : un .pa2-leer HORS .pa2-frei, une puce d'une bannière sans la marque (les autres écrans restent) ;
//   ④ la date n'est pas écrite comme le Planungsassistent (« Mo., 30.11. »), ou App.jsx perd sa marque / sa date courte.
//  BANC_BILDER=<dossier> : une capture par contexte. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { tagKurz } from "../../lib/tagKurz.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const HOST = "http://banc-schrift.invalid";
const INTER = fs.readFileSync("public/fonts/inter.css", "utf8").replace(/url\('\/fonts\//g, `url('${HOST}/fonts/`);
const BILDER = process.env.BANC_BILDER || "";
const TAG = tagKurz("2026-11-30");
const szene = (telefon) => `<div class="app-bg"><div class="shell">${telefon ? "" : '<aside class="side no-print"></aside>'}<main class="main"><div class="content"><div class="dispo-plan">
<div class="geld-banner no-print reihe" data-uk-faelle="" id="banner"><b>Unterkunft-Fälle</b><span class="fns">17</span>
<span class="wchip red" id="w1">15× überfällig</span>
<span class="wchip red" id="w2">Bf P-Eins · ${TAG} (1)<em style="font-style:normal;margin-left:4px" id="em">💬1</em><button class="linkbtn" style="margin-left:4px" id="lb">Antworten</button></span>
<span class="wchip amber" id="w3">14× nicht beurteilbar</span></div>
<div class="geld-banner no-print reihe" id="banner2"><b>Planungsqualität</b><span class="wchip red" id="zw">3× ohne Sakra</span></div>
<section class="pa2${telefon ? " pa2-zeile" : ""}"><div class="pa2-koerper${telefon ? " pa2-auf" : ""}">
<p class="pa2-hinweis" id="hinweis">Die Planungsregeln wurden hier nicht gelesen.</p>
<div class="pa2-zeile"><span class="pa2-tag">${TAG}</span><span class="pa2-was" id="was">Bf P-Zwei · 100 SI</span></div>
<p class="pa2-leer" id="zleer">Der Ersatz ließ sich nicht berechnen.</p>
<section class="pa2-frei"><b>Frei geworden durch eine stornierte Schicht</b>
<div class="pa2-zeile"><span class="pa2-was"><b>P-Muster</b> · Bf P-Drei · ${TAG}</span><span class="pa2-leer" id="leer">An diesem Tag lässt die Planungsregel keinen offenen Posten für diese Person zu.</span></div>
<div class="pa2-zeile"><span class="pa2-was">P-Zwei</span><span class="pa2-akt"><button class="pa2-chip" id="chip">→ Bf P-Vier · 100 SI</button></span></div>
</section></div></section></div></div></main></div></div>`;
const KONTEXTE = [[390, false], [390, true], [1280, false], [1280, true]];
let c = null;
const M = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  if (!c.browser) return;
  for (const [breite, dunkel] of KONTEXTE) {
    const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 } });
    await ctx.route(/^https?:\/\//, (x) => x.abort());
    await ctx.route((u) => u.href.startsWith(HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2", body: fs.readFileSync("public" + new URL(x.request().url()).pathname) }));   // posée APRÈS : la dernière route gagne
    const p = await ctx.newPage();
    await p.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\nhtml,body{margin:0;font-family:var(--jf)}</style></head><body>${szene(breite < 640)}</body></html>`);
    await p.evaluate(async () => { await document.fonts.load("400 16px Inter"); await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await p.waitForTimeout(400);   // les fondus d'entrée de la maison (animations) finis avant la mesure et la capture
    M[`${breite}-${dunkel ? "dunkel" : "hell"}`] = await p.evaluate(() => Object.fromEntries(["hinweis", "was", "leer", "zleer", "chip", "w1", "w2", "w3", "em", "lb", "zw"].map((id) => {
      const s = getComputedStyle(document.getElementById(id));
      return [id, { gr: s.fontSize, gw: s.fontWeight, tt: s.textTransform, ls: s.letterSpacing, farbe: s.color, fond: s.backgroundColor, familie: s.fontFamily }];
    })));
    if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await p.screenshot({ path: path.join(BILDER, `schrift-${breite}-${dunkel ? "dunkel" : "hell"}.png`), fullPage: true }); }
    await ctx.close();
  }
}, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("hotfix Schrift (04.12) — comme le Planungsassistent", () => {
  it("Chromium disponible", () => { expect(c && c.browser, c && c.grund).toBeTruthy(); });
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`${k} ① la phrase du bloc « Frei geworden » est une note du Planungsassistent`, () => {
      const m = M[k];
      expect(m.leer.gr, "taille = .pa2-chip (--t-klein)").toBe(m.chip.gr);
      expect(m.leer.gw, "graisse = .pa2-was").toBe(m.was.gw);
      expect(m.leer.gw).toBe("400");
      expect(m.leer.farbe, "couleur = .pa2-hinweis (--tx-muted)").toBe(m.hinweis.farbe);
      expect(m.leer.familie).toBe(m.was.familie);
      expect(m.leer.fond).not.toBe(m.zleer.fond);   // fond adouci (le témoin garde le sien)
    });
    it(`${k} ② les puces de la bannière Unterkunft suivent .pa2-chip ; une couleur et une graisse par puce`, () => {
      const m = M[k];
      for (const w of ["w1", "w2", "w3"]) {
        expect(m[w].gr, w).toBe(m.chip.gr);
        expect(m[w].gw, w).toBe(m.chip.gw);
        expect(m[w].tt, w).toBe("none");
        expect(m[w].ls, w).toBe("normal");
      }
      for (const x of ["lb", "em"]) {
        expect(m[x].farbe, `${x} prend la couleur de sa puce`).toBe(m.w2.farbe);
        expect(m[x].gw, `${x} prend la graisse de sa puce`).toBe(m.w2.gw);
        expect(m[x].gr, x).toBe(m.w2.gr);
      }
    });
    it(`${k} ③ les témoins ne bougent pas : .pa2-leer hors .pa2-frei, puce d'une autre bannière`, () => {
      const m = M[k];
      expect(m.zleer.gr).toBe(m.was.gr);   // --fs-lg d'hier (= .pa2-was)
      expect(m.zleer.farbe).not.toBe(m.hinweis.farbe);
      expect(m.zw.gw).not.toBe("400");
    });
  }
  it("④ la date comme le Planungsassistent ; App.jsx porte la marque et la date courte (lignes constantes)", () => {
    expect(TAG).toBe(new Date("2026-11-30T12:00:00").toLocaleDateString("de", { weekday: "short", day: "2-digit", month: "2-digit" }));
    expect(TAG).toMatch(/^Mo\.?, 30\.11\.$/);
    expect(tagKurz("")).toBe("");
    expect(tagKurz("bald")).toBe("bald");
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain('titel={tt("Unterkunft-Fälle")} zahl={vorschlaege.length}><div className="geld-banner no-print reihe" data-uk-faelle="">');
    expect(app).toContain("{`${f.baustelle||\"\"} · ${tagKurz(f.datum)} (${(v.betroffene||[]).length})`}");
    const pp = fs.readFileSync("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx", "utf8");
    expect(pp).toContain('toLocaleDateString(sprache, { weekday: "short", day: "2-digit", month: "2-digit" })');
  });
});
