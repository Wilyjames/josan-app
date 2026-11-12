// ============================================================
//  12.11.2026 · M3.css-cibles — wagon W5b-cibles-modules : cibles < 44 px RÉELLES en tactile
//  (hasTouch → pointer:coarse) des écrans de module. Banc NAVIGATEUR (Chromium + vite, ?dev=dispo&welt=komm ; aucun
//  réseau hors 127.0.0.1).
//  VRAI TOUCHER : pour chaque cible, la portée de la zone qui la touche (elementFromPoint → elle ou un descendant),
//  mesurée par pas de 0,5 px sur ses deux axes, doit faire ≥ 44 px dans chaque sens (tolérance 1 px : sous-pixels,
//  bordure basse des onglets). Un carré centré n'a pas de sens au bout d'une bande qui défile et rogne à son bord.
//  Garde : à la souris (pointeur fin), la taille visible ne bouge pas.
//  Rouge sur la tête prod (coord/train-ecrans-5 @d191601795), vert avec les feuilles lageZiele, assistentZiele,
//  statistikZiele, stammZiele, fuhrparkZiele.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function schirm(profil, view, breite, touch = true) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 780 : 900 }, hasTouch: touch, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForTimeout(1800);
  return page;
}

const tasten = (page, ziele) => page.evaluate((ziele) => {
  // portée de la zone qui touche CETTE cible, mesurée sur son axe (pas de 0,5 px) : gauche + largeur + droite, haut + hauteur + bas
  const alle = ziele.join(","), fehl = []; let n = 0;
  const trifft = (el, x, y) => { if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t)); };
  const reich = (el, x0, y0, dx, dy) => { let d = 0; while (d < 30 && trifft(el, x0 + dx * (d + 0.5), y0 + dy * (d + 0.5))) d += 0.5; return d; };
  for (const el of document.querySelectorAll(alle)) {
    let hid = false; for (let a = el.parentElement; a; a = a.parentElement) { if (getComputedStyle(a).overflow !== "visible" && a.getBoundingClientRect().height < 1) { hid = true; break; } }
    if (hid || !el.getBoundingClientRect().width) continue;
    el.scrollIntoView({ block: "center", inline: "center" }); n++;
    const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const breit = reich(el, r.left, cy, -1, 0) + r.width + reich(el, r.right, cy, 1, 0);
    const hoch = reich(el, cx, r.top, 0, -1) + r.height + reich(el, cx, r.bottom, 0, 1);
    if (breit < 43 || hoch < 43) fehl.push((el.dataset.anker || el.className || el.tagName) + " « " + (el.textContent || "").trim().slice(0, 14) + " » boîte " + Math.round(r.width) + "x" + Math.round(r.height) + " zone " + Math.round(breit) + "x" + Math.round(hoch));
  }
  return { n, fehl };
}, ziele);

const FAELLE = [
  ["dispo", "lage", 820, ['[data-anker="start.heute.plan"]']],
  ["gf", "assistent", 820, [".ja-reiter>button", ".ja.ja-gross .ja-chip", ".ja.ja-gross .ja-btn", ".ja.ja-gross .jar-btn"]],
  ["gf", "assistent", 390, [".ja-reiter>button", ".ja.ja-gross .ja-chip", ".ja.ja-gross .ja-btn", ".ja.ja-gross .jar-btn"]],
  ["gf", "lohnmonat", 820, [".st-period .seg>button", ".st-period .st-nav>button"]],
  ["gf", "lohnmonat", 390, [".st-period .seg>button", ".st-period .st-nav>button"]],
  ["gf", "stamm", 820, [".stamm-kopf>.rowbtns>button", ".stamm-schirm .fiche-luecken>summary", ".stamm-schirm .tbl td>.edp-del"]],
  ["gf", "stamm", 390, [".stamm-kopf>.rowbtns>button"]],
  ["gf", "fzfahrten", 820, [".rf-fuhrpark-fahrten .seg2.wide>button"]],
  ["gf", "fzfahrten", 390, [".rf-fuhrpark-fahrten .seg2.wide>button"]],
];

describe("W5b-cibles-modules · tactile : zone de toucher ≥ 44 px", () => {
  for (const [profil, view, breite, ziele] of FAELLE) {
    it(`${profil} · ${view} · ${breite} px`, async () => {
      const page = await schirm(profil, view, breite);
      expect(await page.evaluate(() => matchMedia("(pointer:coarse)").matches), "pointeur tactile").toBe(true);
      const m = await tasten(page, ziele);
      expect(m.n, "cibles affichées").toBeGreaterThan(0);
      expect(m.fehl, "cibles dont la zone de 44 px ne répond pas").toEqual([]);
      await page.context().close();
    }, 240000);
  }
});

describe("W5b-cibles-modules · souris : la taille visible ne bouge pas", () => {
  it("assistent · 1440 px, pointeur fin : puces à 34 px, onglet « Heute » sans zone", async () => {
    const page = await schirm("gf", "assistent", 1440, false);
    const r = await page.evaluate(() => ({ fein: matchMedia("(pointer:fine)").matches,
      chip: [...document.querySelectorAll(".ja.ja-gross .ja-chip")].map((e) => Math.round(e.getBoundingClientRect().height)),
      zone: getComputedStyle(document.querySelector(".ja-reiter>button"), "::after").content }));
    expect(r.fein, "pointeur fin").toBe(true);
    expect(r.chip.length, "puces").toBeGreaterThan(0);
    expect([...new Set(r.chip)], "hauteur des puces à la souris (inchangée)").toEqual([34]);
    expect(["none", "normal"], "pas de zone ::after à la souris").toContain(r.zone);
    await page.context().close();
  }, 240000);
});
