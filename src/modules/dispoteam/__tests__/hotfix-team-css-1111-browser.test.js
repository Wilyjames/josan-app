// ============================================================
//  11.11.2026 · HOTFIX TEAM CSS (ordre de le propriétaire : « hotfix css Team dispo (computer et tel) c est une catastrophe »).
//  Wagon M1.t-dispoteam, train express 30b. Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm,
//  Geschäftsführung ; aucun réseau hors 127.0.0.1). Mesuré sur la candidate 2a8b95bc09 AVANT la correction :
//   ① 1440×900, après « ← Zurück » : document 957 px pour 900 (Team gardait la hauteur du plein écran ; faute 6hw7) ;
//   ② la loupe, la cloche et la sortie du haut, sans fond (blanc sur blanc dès que la bande sombre n'est plus derrière ; point 2) ;
//   ③ Aufgaben / Anträge / Anforderung : liste dans 432 px, fil « Ganzes Team » sans rapport dans 1008 px (point 3) ;
//   ④ « + Vollbild » sans bord ni fond, collé au titre (point 4) ;
//   ⑤ Anfragen au téléphone : 2ᵉ ligne 433/314 px, rognée sans « … » (9yqi a, 8j8c C) ;
//   ⑥ Chats à 360 : aperçu d'anniversaire 82→383 px dans 360 (9yqi b) ;
//   ⑦ fil ouvert à 390 / 360 : la pastille du chevron mange le titre (8j8c D).
//  Le point 1 (« Für meine Abteilung übernehmen ») est le banc d'A.u-styles (src/styles/team.js) — pas ici.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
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

async function team(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click();
  await page.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 90000 });
  await page.evaluate(() => document.querySelector('[data-view="showroom"]').click());
  await page.waitForSelector("#komm-maquette #rail", { state: "attached", timeout: 90000 });
  await page.waitForTimeout(1500);
  return page;
}
const tab = async (page, t) => { await page.evaluate((x) => document.querySelector(`[data-anker="team.rail.${x}"]`).click(), t); await page.waitForTimeout(500); };
const kasten = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }; }, sel);

describe("HOTFIX Team CSS · bureau 1440×900", () => {
  it("①②③④ après « Zurück » : la page tient dans la fenêtre, boutons du haut sur fond sombre, liste pleine largeur, Vollbild = bouton", async () => {
    const page = await team(1440, 900);
    // ③ en plein écran
    for (const t of ["aufg", "antr", "outbox"]) {
      await tab(page, t);
      const l = await kasten(page, "#komm-maquette #left"), k = await kasten(page, "#komm-maquette");
      expect(l.w, `${t} (Vollbild) : la liste prend la largeur de Team`).toBeGreaterThanOrEqual(k.w * 0.95);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector("#komm-maquette #chat")).display), `${t} : pas de fil sans rapport`).toBe("none");
    }
    await tab(page, "chats");
    const c = await kasten(page, "#komm-maquette #chat");
    expect(c.w, "Chats garde son fil à côté").toBeGreaterThan(500);
    // ① sortie du plein écran
    await page.click('[data-anker="team.vollbild.zurueck"]');
    await page.waitForTimeout(400);
    const d = await page.evaluate(() => ({ sh: document.documentElement.scrollHeight, ih: innerHeight }));
    expect(d.sh, "après « Zurück », la page ne défile pas (hauteur de Team remesurée)").toBeLessThanOrEqual(d.ih + 1);
    const mk = await kasten(page, "#komm-maquette");
    expect(mk.b, "le bas de Team dans la fenêtre").toBeLessThanOrEqual(901);
    // ② les boutons du haut ont un fond opaque sombre
    const fonds = await page.evaluate(() => [...document.querySelectorAll(".mainbar :is(.mbt,.nbell)")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
      // le premier fond non transparent sous le bouton (le bouton lui-même, puis ses parents jusqu'à la barre)
      for (let x = e; x && x !== document.body; x = x.parentElement) { const f = getComputedStyle(x).backgroundColor; if (!/rgba\([^)]*,\s*0\)$/.test(f)) return f; if (x.classList.contains("mainbar")) break; }
      return "rgba(0, 0, 0, 0)"; }));
    expect(fonds.length).toBeGreaterThan(0);
    for (const f of fonds) {
      const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(f);
      expect(m, f).toBeTruthy();
      const a = m[4] === undefined ? 1 : Number(m[4]);
      expect(a, "fond des boutons du haut : opaque").toBeGreaterThanOrEqual(0.9);
      expect((Number(m[1]) + Number(m[2]) + Number(m[3])) / 3, "fond sombre (boutons ivoire)").toBeLessThan(80);
    }
    // ④ « + Vollbild » : un bord, et de l'air avant le titre
    const v = await page.evaluate(() => { const b = document.querySelector('[data-anker="team.vollbild.an"]'); const h = document.querySelector("#komm-maquette #left>.lh h1"); const cs = getComputedStyle(b);
      return { bord: parseFloat(cs.borderTopWidth), fond: cs.backgroundColor, luft: h.getBoundingClientRect().left - b.getBoundingClientRect().right }; });
    expect(v.bord, "« Vollbild » a un bord").toBeGreaterThanOrEqual(1);
    expect(v.fond).not.toBe("rgba(0, 0, 0, 0)");
    expect(v.luft, "air entre « Vollbild » et le titre").toBeGreaterThanOrEqual(8);
    // ③ hors plein écran aussi
    await tab(page, "aufg");
    const l2 = await kasten(page, "#komm-maquette #left"), k2 = await kasten(page, "#komm-maquette");
    expect(l2.w, "Aufgaben (hors Vollbild) : liste pleine largeur").toBeGreaterThanOrEqual(k2.w * 0.95);
    await page.context().close();
  }, 180000);
});

describe("HOTFIX Team CSS · téléphone", () => {
  for (const [w, h] of [[390, 844], [360, 740]]) {
    it(`⑤⑥⑦ ${w}×${h} : Anfragen avec « … », anniversaire dans l'écran, titre du fil lisible`, async () => {
      const page = await team(w, h);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), "pas de défilement en travers").toBeLessThanOrEqual(w);
      // ⑥
      const g = await kasten(page, "#clist .km-geb-pv");
      if (g) expect(g.r, "aperçu d'anniversaire dans l'écran").toBeLessThanOrEqual(w);
      // ⑦
      await page.evaluate(() => document.querySelector('#clist button.row[data-anker^="team.zeile."]').click());
      await page.waitForSelector("#chead .who", { timeout: 20000 });
      await page.waitForTimeout(300);
      // le chevron et sa pastille : la pastille ne prend plus de place dans l'en-tête du fil
      await page.evaluate(() => { const k = document.querySelector('#chead [data-anker^="team.kopf.umschalten."]'); if (k && k.getAttribute("aria-expanded") === "true") k.click(); });
      await page.waitForTimeout(300);
      const zahl = await page.evaluate(() => { const z = document.querySelector("#chead .km-kopfzahl"); return z ? z.getBoundingClientRect().width : 0; });
      expect(zahl, "pas de pastille de non-lus dans l'en-tête du fil").toBe(0);
      const k = await kasten(page, '#chead [data-anker^="team.kopf.umschalten."]');
      if (k) expect(k.w, "le chevron redevient un rond").toBeLessThanOrEqual(44);
      await page.evaluate(() => { const k = document.querySelector('#chead [data-anker^="team.kopf.umschalten."]'); if (k && k.getAttribute("aria-expanded") === "false") k.click(); });
      await page.evaluate(() => { const b = document.querySelector('#chead [data-anker$=".zurueck"], #chead .ib'); if (b) b.click(); });
      await page.waitForTimeout(300);
      // ⑤
      await tab(page, "anfr");
      const z = await page.evaluate(() => [...document.querySelectorAll(".km-anf-row .pv")].map((e) => { const t = e.querySelector(".km-anf-txt"); return { pv: e.scrollWidth - e.clientWidth, txt: !!t, ell: t ? getComputedStyle(t).textOverflow : "" }; }));
      expect(z.length).toBeGreaterThan(0);
      for (const r of z) { expect(r.pv, "la 2ᵉ ligne ne déborde pas").toBeLessThanOrEqual(1); expect(r.txt).toBe(true); expect(r.ell).toBe("ellipsis"); }
      await page.context().close();
    }, 180000);
  }
});
