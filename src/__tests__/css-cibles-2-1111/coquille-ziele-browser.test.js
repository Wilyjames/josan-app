// ============================================================
//  12.11.2026 · M3.css-cibles — wagon W5-cibles ① ② : cibles tactiles ≥ 44 px de la coquille
//  (menu latéral, pied du menu, tête, navigation de semaine ‹ KW ›). Banc NAVIGATEUR (Chromium + vite, ?dev=dispo&welt=komm ; aucun réseau hors 127.0.0.1).
//  VRAI TOUCHER : pour chaque cible visible, les 8 points du bord d'un carré de 44 × 44 px centré sur elle
//  (à 0,5 px dedans) doivent toucher la cible (document.elementFromPoint → elle ou un descendant), ou la zone d'une
//  AUTRE cible de la liste (l'écart de 2 px entre deux entrées de menu est partagé) — jamais le vide ni un élément étranger.
//  Une zone ::after rognée par un parent overflow:hidden échoue ici : la taille seule ne suffit pas.
//  Rouge sur la tête prod (coord/train-ecrans-5 @a6d314d568), vert avec src/modules/navigation/zielZonen.css.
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

async function schirm(profil, view, breite, hoehe = 900) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForTimeout(1500);
  return page;
}

const ZIELE = {
  "menu : entrées": '.side [data-anker^="menue-eintrag-"]',
  "menu : entrées groupées": ".side .side-grp-items>button",
  "menu : têtes de groupe": ".side .side-grp-h",
  "tête : outils": ".mainbar-tools>.mbt",
  "semaine : ‹ ›": ".wp>button",
  "semaine : KW": ".wp>.jw>.jw-knopf",
  "menu : recherche": '.side [data-anker="menue-suche"]',
  "menu : tutorial": '.side [data-anker="menue-tutorial"]',
  "menu : « Nach Nutzung ordnen »": '.side [data-anker="menue-ordnung-schalter"]',
  "pied : Hell/Dunkel": ".side-foot .ui-tgl .ui-ic",
  "pied : Schrift ±": ".side-foot .fs-grp .fs-btn",
  "pied : police": ".side-foot .jw .jw-knopf",
  "pied : Profil wechseln / Abmelden": ".side-foot .side-out",
  "tête : Team": '[data-anker="dispoteam.kopf"]',
  "tête : recherche": '[data-anker="schale-suche-oeffnen"]',
  "tête : cloche": '[data-anker="schale-glocke-knopf"]',
  "tête : tutorial": '[data-anker="tutorial.anstoss"]',
};

// Pour chaque groupe : combien de cibles visibles, et lesquelles ratent un des 8 points du carré de 44 px.
const tasten = (page) => page.evaluate((ziele) => {
  const vh = innerHeight, vw = innerWidth, out = {}; const alle = Object.values(ziele).join(",");
  for (const [name, sel] of Object.entries(ziele)) {
    const L = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      // un groupe de menu REPLIÉ (hauteur 0, overflow:hidden) cache ses entrées : ce ne sont pas des cibles (faux positif de la sonde)
      for (let a = e.parentElement; a; a = a.parentElement) { if (getComputedStyle(a).overflow !== "visible" && a.getBoundingClientRect().height < 1) return false; }
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && r.bottom > 0 && r.top < vh * 3 && r.right > 0 && r.left < vw; });
    const fehl = [];
    for (const e of L) {
      e.scrollIntoView({ block: "center" });   // au milieu de sa liste qui défile : le bord du défilement n'est pas la cible
      const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const hw = Math.max(r.width, 44) / 2 - 0.5, hh = Math.max(r.height, 44) / 2 - 0.5;
      const punkte = [[-hw, -hh], [0, -hh], [hw, -hh], [hw, 0], [hw, hh], [0, hh], [-hw, hh], [-hw, 0]];
      // seuls les points HORS de la boîte de la cible comptent (la zone ajoutée) : dans sa boîte, un coin arrondi
      // (border-radius) ne touche pas, et c'est le dessin de la maison, pas la zone
      const miss = punkte.filter(([dx, dy]) => { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= vw || y >= vh) return false;
        if (Math.abs(dx) < r.width / 2 && Math.abs(dy) < r.height / 2) return false;
        const t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) return false;
        // l'écart entre deux cibles empilées (menu : 2 px) est partagé : le point peut tomber sur la zone de la voisine
        const nachbar = t && t.closest && t.closest(alle); return !(nachbar && nachbar !== e); });
      if (miss.length) fehl.push((e.dataset.anker || e.className.split(" ")[0]) + " " + Math.round(r.width) + "x" + Math.round(r.height) + " rate " + miss.length + "/8");
    }
    out[name] = { n: L.length, fehl };
  }
  return out;
}, ZIELE);

const FAELLE = [
  ["admin", "lage", 1440], ["gf", "lage", 1280], ["dispo", "lage", 1180], ["buero", "lage", 1920],
  ["dispo", "lage", 820], ["admin", "lage", 768],
  ["admin", "plan", 1440], ["dispo", "plan", 1180], ["gf", "plan", 820],
];

describe("W5-cibles · coquille : zone de toucher ≥ 44 px", () => {
  for (const [profil, view, breite] of FAELLE) {
    it(`${profil} · ${breite} px : menu, pied et tête touchent sur tout le carré de 44 px`, async () => {
      const page = await schirm(profil, view, breite);
      const m = await tasten(page);
      const total = Object.values(m).reduce((s, g) => s + g.n, 0);
      expect(total, "des cibles de la coquille sont visibles (≤ 820 px : menu replié, la tête seule)").toBeGreaterThanOrEqual(3);
      const fehl = Object.entries(m).flatMap(([k, g]) => g.fehl.map((f) => k + " · " + f));
      expect(fehl, "cibles dont la zone de 44 px ne répond pas").toEqual([]);
      await page.context().close();
    }, 240000);
  }
});

describe("W5-cibles · coquille : les zones ne volent pas le voisin", () => {
  it("admin · 1440 px : aucun point d'une entrée de menu (haut, centre, bas à 1 px) ne touche une AUTRE entrée", async () => {
    const page = await schirm("admin", "lage", 1440);
    const fehl = await page.evaluate(() => [...document.querySelectorAll('.side [data-anker^="menue-eintrag-"]')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top > 0 && r.bottom < innerHeight; })
      .flatMap((e) => { const r = e.getBoundingClientRect(); const x = r.left + r.width / 2;
        return [r.top + 1, r.top + r.height / 2, r.bottom - 1].filter((y) => { const t = document.elementFromPoint(x, y); const andere = t && t.closest && t.closest('[data-anker^="menue-eintrag-"]'); return !!andere && andere !== e; })
          .map((y) => e.dataset.anker + " @" + Math.round(y)); }));
    expect(fehl, "points d'une entrée qui touchent une autre entrée").toEqual([]);
    await page.context().close();
  }, 240000);
});
