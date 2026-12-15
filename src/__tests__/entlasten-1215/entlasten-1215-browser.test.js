// ============================================================
//  REPRISE · U (15.12.2026) — hotfix:entlasten_1215 dans Chromium : l'app réelle (vite dev, harnais ?dev=dispo et
//  ?dev=ma), sous la carte de prod (fixtures/carte-prod-zpkey-plus5.json) + les clés du train. Seul écart du monde
//  factice : `rechte:menue_erst_nach_tabelle` retirée (pas de table role_permissions ; sans cela le menu reste vide).
//  Horloge : mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1. Prénom inventé : « Maren (erfunden) ».
//   ① AUS : aucun pli, aucun salut neuf ;
//   ② AN, Lage (Geschäftsführung) 390 / 1440 / 2560 : « Guten Tag, Maren » en tête, la Kette avant le premier pli,
//      chaque bloc replié garde sa ligne (titre + « Mehr anzeigen »), l'écran plus court qu'AUS ;
//   ③ AN, Wochenplan (Einsatzleitung) : les panneaux repliés avec leur ligne, la grille toujours là ;
//   ④ déplier / replier au clavier (Entrée, puis « Weniger ») ; aria-expanded suit ;
//   ⑤ défilement : la page défile vraiment (scrollHeight > clientHeight, scrollY change à la molette), aucun
//      débordement horizontal (scrollWidth = innerWidth), à 390, 1440 et 2560, clé AUS et AN ;
//   ⑥ Mitarbeiter (390) : « Guten Tag, Linus » sur la petite ligne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const KARTE = JSON.parse(fs.readFileSync(path.join(HIER, "fixtures/carte-prod-zpkey-plus5.json"), "utf8"));
for (const k of ["hotfix:machbarkeit_paar_1215", "hotfix:lesbar_1215", "hotfix:regler_messung_1215"]) KARTE[k] = "an";
delete KARTE["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...KARTE, ...(an ? { "hotfix:entlasten_1215": "an" } : {}) });
const kartePlugin = { name: "karte-banc-entlasten", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  if (id.endsWith("/src/lib/demoData.js")) return code.replace('name:"Proprietaire"}', 'name:"Maren (erfunden)"}');
  return null; } };
const HOEHE = { 390: 844, 1440: 900, 2560: 1080 };
let server, browser, basis;
const fremd = [];
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [kartePlugin] });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen({ profil = "Geschäftsführung", view = "lage", breite = 1440, an = true, ma = false }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript((k) => { window.__KARTE__ = k; }, karteFuer(an));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  if (ma) {
    await page.goto(basis + "/?dev=ma&mid=linus-tannreich&welt=ma", { timeout: 180000 });
    await page.waitForSelector("[data-anker=ma-kopf]", { timeout: 180000 });
    await page.waitForTimeout(4000);
    return { ctx, page };
  }
  await page.goto(basis + "/?dev=dispo", { timeout: 180000 });
  await page.getByText(profil, { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 180000 });
  await page.waitForTimeout(2500);
  // la semence du monde factice tourne sous l'acteur « Demo-Saat » : on attend qu'elle rende la main, on pose le prénom
  // inventé, puis l'écran est rouvert — deux fois, la semence pouvant reprendre la main entre-temps
  // (chaînes : vitest réécrirait un import() écrit dans la fonction)
  const zuerst = view === "lage" ? "konto" : "lage";
  for (let runde = 0; runde < 2; runde += 1) {
    await page.waitForFunction('import("/src/lib/verlauf.js").then((m) => { const a = m.verlaufAkteur(); return !!a && !!a.name && a.name !== "Demo-Saat"; })', null, { timeout: 15000, polling: 500 }).catch(() => {});
    await page.evaluate('import("/src/lib/verlauf.js").then((m) => { const a = m.verlaufAkteur() || {}; if (!a.name || a.name === "Demo-Saat") m.setVerlaufAkteur({ ...a, name: "Maren (erfunden)" }); })');
    for (const v of [zuerst, view]) {
      await page.evaluate((x) => { const b = document.querySelector(`.side [data-view="${x}"]`); if (b) b.click(); window.scrollTo(0, 0); }, v);
      await page.waitForTimeout(v === view ? 5000 : 1200);
    }
  }
  return { ctx, page };
}
const mass = (page) => page.evaluate(() => ({ sh: document.scrollingElement.scrollHeight, ch: document.scrollingElement.clientHeight, sw: document.scrollingElement.scrollWidth, iw: innerWidth }));
async function scrollt(page) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const vp = page.viewportSize();
  await page.mouse.move(Math.round(vp.width * 0.65), Math.round(vp.height * 0.6));   // sur le contenu, pas sur le menu (qui défile seul)
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(500);
  const y = await page.evaluate(() => scrollY);
  await page.evaluate(() => window.scrollTo(0, 0));
  return y;
}

describe("hotfix:entlasten_1215 · Chromium · app réelle sous la carte de prod", () => {
  const hoeheAus = {};
  it("① + ⑤ AUS : aucun pli ni salut neuf ; la Lage défile, aucun débordement horizontal (390 / 1440 / 2560)", async () => {
    for (const breite of [390, 1440, 2560]) {
      const { ctx, page } = await oeffnen({ breite, an: false });
      expect(await page.locator("[data-anker='entlasten.falte']").count()).toBe(0);
      expect(await page.locator("[data-anker='entlasten.gruss']").count()).toBe(0);
      const m = await mass(page);
      hoeheAus[breite] = m.sh;
      expect(m.sw, `${breite} sw`).toBe(m.iw);
      expect(m.sh).toBeGreaterThan(m.ch);
      expect(await scrollt(page), `${breite} défile`).toBeGreaterThan(100);
      await ctx.close();
    }
  }, 900000);

  it("② + ⑤ AN, Lage : « Guten Tag, Maren » en tête, Kette avant le premier pli, chaque pli garde sa ligne ; défile ; plus court", async () => {
    for (const breite of [390, 1440, 2560]) {
      const { ctx, page } = await oeffnen({ breite });
      const gruss = page.locator("[data-anker='entlasten.gruss.text']");
      expect(await gruss.count()).toBe(1);
      expect((await gruss.textContent()).trim()).toBe("Guten Tag, Maren");
      expect(await page.locator("[data-anker='entlasten.gruss.datum']").textContent()).toBe("Dienstag, 15. Dezember · KW 51");
      const y = await page.evaluate(() => {
        const top = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : null; };
        return { gruss: top("[data-anker='entlasten.gruss']"), kette: top("[data-anker='zwilling.leitstand.kette']"), falte: top("[data-anker='entlasten.falte']") };
      });
      expect(y.gruss).toBeLessThan(y.falte);
      if (y.kette != null) expect(y.kette).toBeLessThan(y.falte);
      const falten = await page.$$eval("[data-anker='entlasten.falte']:not([data-leer])", (fs) => fs.map((f) => {
        const k = f.querySelector(":scope > .ef-kopf"); if (!k) return { klein: f.hasAttribute("data-klein") };
        const r = k.getBoundingClientRect();
        return { id: f.dataset.falte, offen: k.getAttribute("aria-expanded") === "true", titel: (k.querySelector(".ef-titel") || {}).textContent || "", tun: (k.querySelector(".ef-tun") || {}).textContent || "", sichtbar: r.height > 10 && r.width > 100 };
      }));
      const zu = falten.filter((f) => f.id && !f.offen);
      expect(zu.length, `${breite} : des blocs repliés`).toBeGreaterThanOrEqual(6);
      for (const f of zu) { expect(f.sichtbar, f.id).toBe(true); expect(f.titel.length, f.id).toBeGreaterThan(2); expect(f.tun, f.id).toBe("Mehr anzeigen"); }
      expect(zu.map((f) => f.id)).toContain("leitstand.detail");
      const m = await mass(page);
      expect(m.sw, `${breite} sw`).toBe(m.iw);
      expect(m.sh).toBeGreaterThan(m.ch);
      expect(await scrollt(page), `${breite} défile`).toBeGreaterThan(100);
      if (hoeheAus[breite]) expect(m.sh, `${breite} plus court`).toBeLessThan(hoeheAus[breite] * 0.6);
      await ctx.close();
    }
  }, 900000);

  it("④ déplier / replier au clavier ; aria-expanded suit ; le contenu revient tel quel", async () => {
    const { ctx, page } = await oeffnen({ breite: 1440 });
    const f = page.locator("[data-falte='leitstand.detail']");
    const knopf = f.locator(":scope > .ef-kopf");
    expect(await knopf.getAttribute("aria-expanded")).toBe("false");
    expect(await f.locator(":scope > .ef-koerper").isHidden()).toBe(true);
    await knopf.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
    expect(await knopf.getAttribute("aria-expanded")).toBe("true");
    expect(await f.locator(":scope > .ef-koerper").isVisible()).toBe(true);
    expect(await f.locator(":scope > .ef-unten > button").textContent()).toMatch(/Weniger/);
    await f.locator(":scope > .ef-unten > button").focus(); await page.keyboard.press("Space"); await page.waitForTimeout(300);
    expect(await knopf.getAttribute("aria-expanded")).toBe("false");
    expect(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("ef-kopf"))).toBe(true);
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem("v2:entlasten_1215:falten")))).toEqual({ "leitstand.detail": false });
    await ctx.close();
  }, 600000);

  it("③ + ⑤ AN, Wochenplan (Einsatzleitung) : panneaux repliés avec leur ligne, la grille là ; défile ; aucun débordement", async () => {
    for (const breite of [390, 1440, 2560]) {
      const { ctx, page } = await oeffnen({ profil: "Einsatzleitung", view: "plan", breite });
      const zu = await page.$$eval("[data-anker='entlasten.falte'] > .ef-kopf[aria-expanded='false']", (ks) => ks.map((k) => ({ id: k.parentElement.dataset.falte, tun: k.querySelector(".ef-tun").textContent, h: k.getBoundingClientRect().height })));
      expect(zu.length, `${breite}`).toBeGreaterThanOrEqual(4);
      for (const f of zu) { expect(f.tun).toBe("Mehr anzeigen"); expect(f.h).toBeGreaterThan(10); }
      expect(await page.locator(".wm").count(), `${breite} : la grille`).toBeGreaterThan(0);
      const m = await mass(page);
      expect(m.sw, `${breite} sw`).toBe(m.iw);
      expect(await scrollt(page), `${breite} défile`).toBeGreaterThan(100);
      await ctx.close();
    }
  }, 900000);

  it("⑥ Mitarbeiter (390) : « Guten Tag, Linus » sur la petite ligne ; aucune requête hors 127.0.0.1", async () => {
    const { ctx, page } = await oeffnen({ ma: true, breite: 390 });
    expect(await page.locator("[data-anker='ma-kopf-datum']").first().textContent()).toMatch(/^Guten Tag, Linus · /);
    const m = await mass(page);
    expect(m.sw).toBe(m.iw);
    await ctx.close();
    expect(fremd).toEqual([]);
  }, 600000);
});
