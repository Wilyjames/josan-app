// ============================================================
//  M12 HOTFIX 04.12 (ordre de la propriétaire : « tableaux très très mal formatés ») — le détail d'un projet, mesuré dans
//  Chromium, 390 et 1280, clair et sombre, avec et sans budget :
//   · LN-Modus : la case est SUR la ligne de son libellé (centres à ±4 px, case à gauche, écart ≤ 16 px), libellé
//     cliquable (le clic sur le texte coche), le champ « LN-Modus » a une largeur normale (≤ 320 px) ;
//   · en-tête : les tuiles des chiffres clés ont la même largeur et, par rangée, le même haut ; « Kein Budget gesetzt »
//     est DANS la tuile Budget ;
//   · Machbarkeit : liste, nombre et « + Funktion » ont la même hauteur ; au bureau le bouton est sur la ligne des champs
//     (même bas, ±2 px) ;
//   · aucun débordement horizontal de la page.
//  Scène : src/modules/projekte/__tests__/browser/projekt-detail-lnversand.(html|jsx) — données inventées, aucun réseau.
//   · LN-Versand (E-Mail), ses 5 onglets : une carte .sec dont le contenu ne touche aucun bord (marge intérieure ≥ 12 px),
//     onglets du design system (.pa2-reit), champ « Geltungsbereich » de largeur normale (≤ 340 px), chaque case sur la
//     ligne de son libellé, au plus 2 graisses dans le corps de la carte, aucun débordement.
//  Tables ln_mail_* : browser/lnVersandFixtur.json (adresses @example.com), posées par la scène ; jamais le réseau.
//  CAPTURES=<dossier> : écrit les captures (travail/M12/ du bus).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/projekt-detail-lnversand.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue();
    fremd.push(u.href); return r.abort();
  });
  return page;
}

async function messen(width, theme, budget) {
  const page = await seite(width);
  await page.goto(`${basis}${SEITE}?theme=${theme}${budget ? "" : "&budget=0"}`);
  await page.getByText("Projekt Muster").first().click({ timeout: 90000 });
  await page.waitForSelector("[data-anker='projekte.kennzahlen']", { timeout: 90000 });
  await page.waitForSelector(".pj-check", { timeout: 30000 });
  if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `projekt-format-${width}-${theme}${budget ? "" : "-ohne-budget"}.png`), fullPage: true });
  const m = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height, cy: b.top + b.height / 2 }; };
    const box = document.querySelector(".pj-check > input"), txt = document.querySelector(".pj-check > span");
    const feld = document.querySelector(".pj-ln-feld");
    const tiles = [...document.querySelectorAll("[data-anker='projekte.kennzahlen'] > .pj-mz")].map(r);
    const budgetTile = document.querySelector("[data-anker='projekte.kennzahlen'] > .pj-mz");
    const hinweis = budgetTile.querySelector(".pj-mz-hinweis");
    const reihe = document.querySelector(".mbk-funktionen > .mbk-funktion:last-of-type .kf-lt-akt");
    const felder = [...reihe.children].map(r);
    const plus = r(document.querySelector(".mbk-plus > button"));
    const kopf = document.querySelector("[data-anker='pm-projekt-archivieren']").closest("section");
    const bildzeichen = [...kopf.querySelectorAll(".sec-h button, .uk-fakten > span")].map((e) => e.textContent).filter((t) => /\p{Extended_Pictographic}/u.test(t));
    const bInp = document.querySelector(".pj-ln-buchst input"), bBtn = document.querySelector(".pj-ln-buchst button");
    const bLbl = document.querySelector(".pj-ln-buchst > .pj-ln-feld");
    const hilfe = document.querySelector(".pj-hilfe"), vorHilfe = hilfe && hilfe.previousElementSibling;
    return { bildzeichen, buchst: { inp: r(bInp), btn: r(bBtn), lblUpper: getComputedStyle(bLbl).textTransform, vorschlag: !!document.querySelector(".pj-ln-buchst p.tb-hinweis") },
      abstand: hilfe && vorHilfe ? r(hilfe).t - r(vorHilfe).b : null,
      box: r(box), txt: r(txt), feld: r(feld), tiles, hinweis: hinweis ? { r: r(hinweis), tile: r(budgetTile), text: hinweis.textContent } : null,
      felder, plus, scroll: document.documentElement.scrollWidth, vw: window.innerWidth };
  });
  // le libellé est cliquable : un clic sur le texte arrive à la case (la valeur, elle, vient du magasin)
  await page.evaluate(() => { window.__klick = 0; document.querySelector(".pj-check > input").addEventListener("click", () => { window.__klick += 1; }); });
  await page.locator(".pj-check > span").click();
  m.geklickt = (await page.evaluate(() => window.__klick)) === 1;
  await page.close();
  return m;
}

describe("HOTFIX 04.12 · le détail d'un projet est aligné (390 / 1280, clair / sombre)", () => {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) for (const budget of [true, false]) {
    it(`${width} px · ${theme} · ${budget ? "avec" : "sans"} budget`, async () => {
      const m = await messen(width, theme, budget);
      // LN-Modus
      expect(Math.abs(m.box.cy - m.txt.cy), "case et libellé sur une ligne").toBeLessThanOrEqual(4);
      expect(m.box.r).toBeLessThanOrEqual(m.txt.l);
      expect(m.txt.l - m.box.r, "écart case → libellé").toBeLessThanOrEqual(16);
      expect(m.geklickt, "le clic sur le libellé atteint la case").toBe(true);
      expect(m.feld.w, "champ LN-Modus de largeur normale").toBeLessThanOrEqual(320);
      // en-tête : tuiles égales, même haut par rangée
      expect(m.tiles.length).toBe(6);
      const w0 = m.tiles[0].w;
      for (const t of m.tiles) expect(Math.abs(t.w - w0), "tuiles de même largeur").toBeLessThanOrEqual(1);
      const reihen = new Map();
      for (const t of m.tiles) { const k = [...reihen.keys()].find((y) => Math.abs(y - t.t) < 30) ?? t.t; reihen.set(k, [...(reihen.get(k) || []), t]); }
      for (const ts of reihen.values()) for (const t of ts) expect(Math.abs(t.t - ts[0].t), "même haut dans la rangée").toBeLessThanOrEqual(1);
      if (!budget) {
        expect(m.hinweis && m.hinweis.text).toBe("Kein Budget gesetzt");
        const { r, tile } = m.hinweis;
        expect(r.l >= tile.l && r.r <= tile.r && r.t >= tile.t && r.b <= tile.b, "la note est dans la tuile Budget").toBe(true);
      } else expect(m.hinweis).toBeNull();
      // Machbarkeit : même hauteur ; au bureau, le bouton sur la ligne des champs
      for (const f of m.felder) expect(Math.abs(f.h - m.plus.h), "même hauteur champ / bouton").toBeLessThanOrEqual(2);
      if (width >= 1024) for (const f of m.felder) expect(Math.abs(f.b - m.plus.b), "bouton sur la ligne des champs").toBeLessThanOrEqual(2);
      // en-tête : icônes au trait, aucun emoji (règle 10)
      expect(m.bildzeichen, "emoji dans l'en-tête").toEqual([]);
      // LN-Buchstabe : libellé en capitales, champ 44 px, bouton sur la ligne de base, « Vorschlag » en aide
      expect(m.buchst.lblUpper).toBe("uppercase");
      expect(m.buchst.inp.h, "champ LN-Buchstabe 44 px").toBeGreaterThanOrEqual(44);
      expect(Math.abs(m.buchst.inp.b - m.buchst.btn.b), "bouton sur la ligne de base du champ").toBeLessThanOrEqual(2);
      expect(m.buchst.vorschlag, "Vorschlag en tb-hinweis").toBe(true);
      // la ligne de marge est détachée de ce qui la précède
      expect(m.abstand, "espace avant la ligne de marge").toBeGreaterThanOrEqual(8);
      // aucun débordement
      expect(m.scroll, "débordement horizontal").toBeLessThanOrEqual(m.vw);
      expect(fremd).toEqual([]);
    }, 180000);
  }
});

const REITER = ["Absender", "Empfänger", "Standardnachricht", "Zeitplan", "Verlauf"];
describe("HOTFIX 04.12 · LN-Versand (E-Mail) : une carte de la maison, 5 onglets (390 / 1280, clair / sombre)", () => {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    it(`${width} px · ${theme}`, async () => {
      const page = await seite(width);
      await page.goto(`${basis}${SEITE}?theme=${theme}`);
      await page.getByText("LN-Versand (E-Mail)").first().click({ timeout: 90000 });
      await page.waitForSelector(".lnv .lnv-liste", { timeout: 60000 });
      for (const reiter of REITER) {
        await page.locator(".lnv .pa2-reit").filter({ hasText: reiter }).first().click();
        await page.waitForTimeout(250);
        if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `ln-versand-${reiter.toLowerCase().replace("ä", "ae")}-${width}-${theme}.png`), fullPage: true });
        const m = await page.evaluate(() => {
          const r = (e) => e.getBoundingClientRect();
          const karte = document.querySelector("section.sec.lnv"), koerper = karte.querySelector(".sec-b");
          const k = r(karte);
          const sichtbar = [...koerper.querySelectorAll("*")].filter((e) => e.offsetParent && r(e).width > 0 && e.tagName !== "STYLE");
          const rand = sichtbar.filter((e) => e.matches("input,select,textarea,button,label,p,span,div.lnv-haupt"))
            .map((e) => r(e)).filter((b) => b.left < k.left + 12 - 0.5 || b.right > k.right - 12 + 0.5).length;
          const texte = sichtbar.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
          const graisse = [...new Set(texte.map((e) => Math.round(Number(getComputedStyle(e).fontWeight) / 100) * 100))].sort();
          const cases = [...koerper.querySelectorAll("label.lnv-check")].filter((l) => l.offsetParent).map((l) => {
            const i = r(l.querySelector("input")); const t = document.createRange(); t.selectNodeContents(l); const tr = t.getBoundingClientRect();
            return Math.abs((i.top + i.height / 2) - (tr.top + tr.height / 2)); });
          return { reiterDs: !!karte.querySelector("nav.pa2-reiter .pa2-reit.pa2-reit-an"), feld: r(karte.querySelector(".lnv-b > .lnv-feld")).width,
            rand, graisse, cases, scroll: document.documentElement.scrollWidth, vw: window.innerWidth };
        });
        expect(m.reiterDs, `${reiter} : onglets du design system`).toBe(true);
        expect(m.feld, `${reiter} : Geltungsbereich de largeur normale`).toBeLessThanOrEqual(width < 560 ? width : 340);
        expect(m.rand, `${reiter} : éléments qui touchent le bord de la carte`).toBe(0);
        expect(m.graisse.length, `${reiter} : graisses ${m.graisse.join(",")}`).toBeLessThanOrEqual(2);
        for (const c of m.cases) expect(c, `${reiter} : case et libellé sur une ligne`).toBeLessThanOrEqual(4);
        expect(m.scroll, `${reiter} : débordement horizontal`).toBeLessThanOrEqual(m.vw);
      }
      await page.close();
      expect(fremd).toEqual([]);
    }, 240000);
  }
});
