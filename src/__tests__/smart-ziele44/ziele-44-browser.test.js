// ============================================================
//  12.11.2026 · M2.smart-f1 — CIBLES ≥ 44 px DE LA LAGE ET DU JOSAN ASSISTANT, SOUS smart.ziele_44.
//  Banc NAVIGATEUR repris de M3 (css-cibles-2-1111/modul-ziele-browser, W5c @5605cc3ba9 : ses trois cas
//  Lage/Assistent et son cas souris), mesure et harnais au caractère près.
//  À LANCER PAR chef-preuves SEULEMENT, sous le lanceur-piège, par vitest, env -u VITE_SUPABASE_* (règle M2 08:11Z).
//  L'interrupteur : l'app de banc (?dev=dispo) ne lit pas app_config ; le banc pose le lecteur des
//  interrupteurs SMART dans la page (même module que l'app, servi par vite) et appelle la pose de la feuille.
//  ① AUS : aucune feuille posée (id smart-ziele-44 absent), le cas de la Lage reste sous 44 px ;
//  ② EIN, tactile : zone ≥ 44 px pour chaque cible ; ③ EIN, souris : taille visible inchangée.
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

// Le code part en CHAÎNE : écrit comme fonction, vitest réécrivait son import()
// en __vite_ssr_dynamic_import__, nom que le navigateur ne connaît pas
// (RENDU chef-preuves …pgwa, 10:56Z). Une chaîne n'est pas transformée.
const EINSCHALTEN = `(async () => {
  const s = await import("/src/modules/smart/schalter.js");
  s.setSmartSchalterLeser(() => ({ "smart.ziele_44": "ein" }));
  const z = await import("/src/modules/smart/zieleStil.js");
  z.zieleStilEinsetzen();
  return !!document.getElementById(z.SMART_ZIELE_STIL_ID);
})()`;
const einschalten = (page) => page.evaluate(EINSCHALTEN);

const FAELLE = [
  ["dispo", "lage", 820, ['[data-anker="start.heute.plan"]']],
  ["gf", "assistent", 820, [".ja-reiter>button", ".ja.ja-gross .ja-chip", ".ja.ja-gross .ja-btn", ".ja.ja-gross .jar-btn"]],
  ["gf", "assistent", 390, [".ja-reiter>button", ".ja.ja-gross .ja-chip", ".ja.ja-gross .ja-btn", ".ja.ja-gross .jar-btn"]],
];

describe("SMART ziele_44 · AUS : rien n'est posé", () => {
  it("dispo · lage · 820 px : pas de feuille, la cible reste sous 44 px", async () => {
    const page = await schirm("dispo", "lage", 820);
    expect(await page.evaluate(() => !!document.getElementById("smart-ziele-44")), "feuille absente").toBe(false);
    const m = await tasten(page, ['[data-anker="start.heute.plan"]']);
    expect(m.n, "cibles affichées").toBeGreaterThan(0);
    expect(m.fehl.length, "AUS = la cible d'aujourd'hui (32 px)").toBeGreaterThan(0);
    await page.context().close();
  }, 240000);
});

describe("SMART ziele_44 · EIN, tactile : zone de toucher ≥ 44 px", () => {
  for (const [profil, view, breite, ziele] of FAELLE) {
    it(`${profil} · ${view} · ${breite} px`, async () => {
      const page = await schirm(profil, view, breite);
      expect(await page.evaluate(() => matchMedia("(pointer:coarse)").matches), "pointeur tactile").toBe(true);
      expect(await einschalten(page), "feuille posée").toBe(true);
      const m = await tasten(page, ziele);
      expect(m.n, "cibles affichées").toBeGreaterThan(0);
      expect(m.fehl, "cibles dont la zone de 44 px ne répond pas").toEqual([]);
      await page.context().close();
    }, 240000);
  }
});

describe("SMART ziele_44 · EIN, souris : la taille visible ne bouge pas", () => {
  it("assistent · 1440 px, pointeur fin : puces à 34 px, onglet « Heute » sans zone", async () => {
    const page = await schirm("gf", "assistent", 1440, false);
    expect(await einschalten(page), "feuille posée").toBe(true);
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
