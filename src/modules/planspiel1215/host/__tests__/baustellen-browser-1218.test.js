// ============================================================
//  BAUSTELLEN 1218 — le quartier des Baustellen dans Chromium (scène browser/planspiel.jsx ?bau=1, feuille de l'app, ville générée).
//   ① clé AUS : la ville d'aujourd'hui — aucun champ « baustellen », aucun quartier, aucune question « Baustellen », la légende d'hier ;
//   ② AN (Leitung) : une maison par Baustelle de la KW de la ville, l'étiquette « Baustellen · KW nn », la question « Baustellen »
//      (curseur de KW, liste complète, source datée), la KW d'avant redessine le quartier, une ligne ouvre la fiche (deux onglets,
//      état = signe + mot) et « Wer arbeitet hier » (les noms du plan : le bureau voit les noms, règle du Chef 18.12. 19:23) ;
//      de près, le nom de chaque Baustelle sur la carte, jamais deux noms l'un sur l'autre ; aucune adresse, aucun montant dans
//      la page ; aucune erreur de console ;
//   ③ AN (bureau sans projets) : « Projekt: nicht gelesen », aucun nom de projet ; les Mitarbeiter, eux, sont nommés ;
//   ④ 390 / 768 / 1280 / 1440 / 1920, clair et sombre : aucun défilement horizontal, les libellés de la barre tiennent.
//  RELEVES=<dossier> : écrit les captures (deviceScaleFactor 2). DONNÉES INVENTÉES (Baustellen, personnes, adresses : « (erfunden) »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { paieNamenVorab } from "../../../../__tests__/c2-vsk-1219/_paieHorsScene.js";   // I170c : les noms importés de la paie, relevés chez les appelants (la paie elle-même : bouchon de C, vite.config)
import { szeneWoche, szeneWocheText } from "./browser/_szeneWoche.js";   // 19.12 : les semaines déballées par la scène à la place de woche.js

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
// jamais une adresse du carnet ni un montant de paie ; les NOMS des Mitarbeiter, eux, sont pour le bureau (règle du Chef,
// 18.12. 19:23) — les 15 profils du Planspiel sont des profils du bureau (baustellen-1218.test.js ①)
const VERBOTEN = ["Musterweg", "12345", "Beispielplatz", "99.99", "Musterstadt"];
let server, browser, basis;
beforeAll(async () => {
  paieNamenVorab(WURZEL);   // SCÈNE SANS PAIE (19.12) : les noms importés de la paie, relevés chez les appelants, aucun fichier de paie ouvert
  server = await createServer({ plugins: [szeneWoche], root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); process.stderr.write(`${szeneWocheText()}\n`); });

const oeffnen = async ({ bau = true, breite = 1440, hoehe = 900, dark = false, p = "chefin" } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: RELEVES && (breite === 390 || breite === 1280) ? 2 : 1 });   // captures : échelle 2 à 390 et 1280 (demande de la coordination), 1 ailleurs
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${p}&an=1${bau ? "&bau=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(900);
  return { context, page, fehler };
};
const stand = (page) => page.evaluate(() => {
  const b = window.PL_APP.baustellen, w = b && b.wochen ? b.wochen.find((x) => x.montag === b.standard) : null;
  return { hat: Object.prototype.hasOwnProperty.call(window.PL_APP, "baustellen"), bau: window.PL.appBaustellen ? window.PL.appBaustellen() === undefined ? "undefined" : "da" : "fehlt",
    soll: w ? w.mit.length + (w.ohneName ? 1 : 0) + w.ohne.length : null, kw: w ? w.kw : null, wochen: b && b.wochen ? b.wochen.map((x) => [x.montag, x.kw, x.mit.length + (x.ohneName ? 1 : 0) + x.ohne.length]) : [],
    haeuser: document.querySelectorAll(".ps1215 .bau-viertel .o-bau").length, viertel: !!document.querySelector(".ps1215 .bau-viertel"),
    chip: [...document.querySelectorAll('.ps1215 .chips [data-o="bs.B"] text')].map((t) => t.textContent).join(" | "),
    frage: !!document.querySelector('.ps1215 .pl-fragen button[data-frage="baustellen"]'), legende: document.querySelectorAll(".ps1215 .pl-bau-leg").length };
});
const verboten = (page) => page.evaluate((V) => { const h = document.querySelector(".ps1215").innerHTML; return V.filter((v) => h.includes(v)); }, VERBOTEN);
const knips = async (page, name) => { if (!RELEVES) return; fs.mkdirSync(RELEVES, { recursive: true }); await page.screenshot({ path: path.join(RELEVES, `${name}.png`) }); };

describe("BAUSTELLEN 1218 · le quartier des Baustellen, Chromium", () => {
  it("① clé AUS : la ville d'aujourd'hui", async () => {
    const { context, page, fehler } = await oeffnen({ bau: false });
    const s = await stand(page);
    expect(s).toMatchObject({ hat: false, bau: "undefined", haeuser: 0, viertel: false, frage: false, legende: 0 });
    expect(s.chip).not.toMatch(/Baustellen · KW/);
    expect(await page.evaluate(() => [...document.querySelectorAll(".ps1215 .pl-fragen button")].map((b) => b.dataset.frage))).toEqual(["ueberblick", "laeuft", "platz", "wenn", "stellen"]);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  it("② AN, Leitung : quartier, étiquette, curseur de KW, liste complète, fiche", async () => {
    const { context, page, fehler } = await oeffnen({});
    const s = await stand(page);
    expect(s.hat).toBe(true);
    expect(s.wochen.length).toBe(4);
    expect(s.kw).toMatch(/^KW \d+$/);
    expect(s.haeuser).toBe(s.soll);
    expect(s.haeuser).toBe(23);   // 20 avec Schichten + 3 sans (Ostbrücke : autre KW ; Südtor : projet ; Altstadt : carnet)
    expect(s.chip.startsWith(`Baustellen · ${s.kw}`)).toBe(true);
    expect(s.frage).toBe(true);
    // vue d'ensemble : pas de noms ; de près (le quartier à l'écran) : des noms, jamais l'un sur l'autre
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".ps1215 .bau-namen")).display)).toBe("none");
    await page.evaluate(() => { const z = window.PL.karte.haus(window.PL_APP.baustellen.wochen.find((w) => w.montag === window.PL_APP.baustellen.standard).mit[0].id); window.PL.karte.fliegen({ x: z.x, y: z.y - 40, k: 1.7 }, 0); });
    await page.waitForTimeout(500);
    const N = await page.evaluate(() => [...document.querySelectorAll(".ps1215 .bau-namen .bau-name")].filter((g) => g.style.display !== "none").map((g) => { const r = g.getBoundingClientRect(); return { t: g.textContent, l: r.left, r: r.right, o: r.top, u: r.bottom }; }));
    expect(N.length).toBeGreaterThan(3);
    expect(N.map((n) => n.t)).toContain("Nordring 12 (erfunden)");
    for (let i = 0; i < N.length; i += 1) for (let j = i + 1; j < N.length; j += 1) { const a = N[i], b = N[j]; expect(Math.min(a.r, b.r) - Math.max(a.l, b.l) <= 1 || Math.min(a.u, b.u) - Math.max(a.o, b.o) <= 1, `${a.t} / ${b.t}`).toBe(true); }
    // un nom ne passe jamais sur une étiquette visible de la ville (l'étiquette « Baustellen · KW » du quartier comprise)
    const C = await page.evaluate(() => [...document.querySelectorAll(".ps1215 .chips g.chip")].filter((g) => g.style.display !== "none").map((g) => { const r = g.getBoundingClientRect(); return { t: g.dataset.o, l: r.left, r: r.right, o: r.top, u: r.bottom }; }).filter((b) => b.r - b.l > 0 && b.u - b.o > 0));
    expect(C.some((c) => c.t === "bs.B")).toBe(true);
    for (const a of N) for (const b of C) expect(Math.min(a.r, b.r) - Math.max(a.l, b.l) <= 1 || Math.min(a.u, b.u) - Math.max(a.o, b.o) <= 1, `${a.t} / ${b.t}`).toBe(true);
    await knips(page, "bau-1440-hell-nah");
    await page.evaluate(() => window.PL.karte.anfang(0));
    await page.waitForTimeout(300);
    // la liste complète
    await page.click('.ps1215 .pl-fragen button[data-frage="baustellen"]');
    await page.waitForTimeout(400);
    const L = await page.evaluate(() => ({ kw: document.querySelector(".ps1215 .pl-bau-kw-t b").textContent, unter: document.querySelector(".ps1215 .pl-bau-kw-t small").textContent,
      n: document.querySelectorAll(".ps1215 .pl-frage .pl-bau-z").length, namen: [...document.querySelectorAll(".ps1215 .pl-frage .pl-bau-n b")].map((b) => b.textContent),
      st: [...document.querySelectorAll(".ps1215 .pl-frage .pl-bau-st")].map((e) => e.textContent), q: document.querySelector(".ps1215 .pl-frage .pl-bau-q").textContent }));
    expect(L.kw).toBe(s.kw);
    expect(L.unter).toMatch(/^\d\d\.\d\d\.–\d\d\.\d\d\. · diese Woche$/);
    expect(L.n).toBe(23);
    expect(L.namen).toEqual(expect.arrayContaining(["Nordring 12 (erfunden)", "Westhafen (erfunden)", "Ostbrücke (erfunden)", "Südtor (erfunden)", "Altstadt (erfunden)"]));
    for (const t of L.st) expect(t).toMatch(/^(✓|!|–)\S*\s?\S/);   // chaque état : son signe et son mot
    expect(L.q).toMatch(/Wochenplan/); expect(L.q).toMatch(/Adressbuch/); expect(L.q).toMatch(/gelesen am \d\d\.\d\d\. \d\d:\d\d/);
    await knips(page, "bau-1440-hell-liste");
    // la KW d'avant : le quartier suit
    await page.click('.ps1215 .pl-frage .pl-bau-kw button[data-bauwoche]:not([disabled])');
    await page.waitForTimeout(400);
    const v = await stand(page), vorKw = await page.evaluate(() => document.querySelector(".ps1215 .pl-bau-kw-t b").textContent);
    const vor = v.wochen[v.wochen.findIndex((w) => w[1] === s.kw) - 1];
    expect(vorKw).toBe(vor[1]);
    expect(v.haeuser).toBe(vor[2]);
    expect(v.chip.startsWith(`Baustellen · ${vor[1]}`)).toBe(true);
    // une ligne → la fiche de la Baustelle
    await page.click('.ps1215 .pl-frage .pl-bau-z[data-bau]');
    await page.waitForTimeout(500);
    const B = await page.evaluate(() => ({ fam: document.querySelector(".ps1215 .pl-blatt .pl-fam").textContent, reiter: [...document.querySelectorAll(".ps1215 .pl-blatt .pl-reiter button")].map((b) => b.textContent), pille: document.querySelector(".ps1215 .pl-blatt .pl-pille") ? document.querySelector(".ps1215 .pl-blatt .pl-pille").textContent : "" }));
    expect(B.fam).toBe("Baustelle");
    expect(B.reiter).toEqual(["Was ist das?", "Was passiert hier?"]);
    expect(B.pille).toMatch(/^(✓|!|–) \S/);
    // qui travaille sur cette Baustelle dans la KW : les noms du plan (bureau), avec jours, Schichten, Std. et l'état
    const P = await page.evaluate(() => ({ kopf: [...document.querySelectorAll(".ps1215 .pl-blatt .pl-h4")].map((h) => h.textContent).find((t) => /^Wer arbeitet hier/.test(t)) || "",
      leute: [...document.querySelectorAll(".ps1215 .pl-blatt .pl-bau-ma")].map((z) => ({ name: z.querySelector("b").textContent, unter: z.querySelector("small").textContent, st: z.querySelector(".pl-bau-st").textContent })) }));
    expect(P.kopf).toMatch(/^Wer arbeitet hier · KW \d+ · \d+$/);
    expect(P.leute.map((l) => l.name)).toEqual(expect.arrayContaining(["Person A (erfunden)", "Person B (erfunden)"]));
    for (const l of P.leute) { expect(l.unter).toMatch(/\d+ Schichte?n? · [\d,]+ Std\./); expect(l.st).toMatch(/^(✓bestätigt|!\d+ Schichte?n? offen)$/); }
    if (RELEVES) { await page.evaluate(() => { const l = document.querySelector(".ps1215 .pl-bau-leute"); if (l) l.scrollIntoView({ block: "center" }); }); await page.waitForTimeout(200); await knips(page, "bau-1440-hell-leute"); }
    await page.click('.ps1215 .pl-blatt .pl-reiter button[data-reiter="passiert"]');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.querySelectorAll(".ps1215 .pl-blatt .pl-bau-z[data-bauwoche]").length)).toBe(4);
    expect(await verboten(page)).toEqual([]);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  it("③ AN, bureau sans projets : « Projekt: nicht gelesen », aucun nom de projet", async () => {
    const { context, page, fehler } = await oeffnen({ p: "einsatzleiter" });
    await page.click('.ps1215 .pl-fragen button[data-frage="baustellen"]');
    await page.waitForTimeout(400);
    const h = await page.evaluate(() => document.querySelector(".ps1215 .pl-frage").textContent);
    expect(h).toMatch(/Projekt: nicht gelesen/);
    expect(h).not.toMatch(/Projekt Nord/);
    expect(h).toMatch(/\d+ Mitarbeiter eingeplant/);   // un profil du bureau voit aussi qui travaille (les noms sur la fiche)
    expect(h).toMatch(/Namen der Mitarbeiter aus dem Wochenplan \(für das Büro\)/);
    expect(await page.evaluate(() => document.querySelector(".ps1215").innerHTML.includes("Projekt Nord"))).toBe(false);
    expect(await verboten(page)).toEqual([]);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  for (const [breite, hoehe] of [[390, 844], [768, 1024], [1280, 800], [1440, 900], [1920, 1080]]) {
    it(`④ ${breite} : clair et sombre, aucun défilement horizontal, la barre des questions tient`, async () => {
      for (const dark of [false, true]) {
        const { context, page, fehler } = await oeffnen({ breite, hoehe, dark });
        const ton = dark ? "dunkel" : "hell";
        if (breite === 390 || breite === 1280) await knips(page, `bau-${breite}-${ton}-uebersicht`);
        await page.click('.ps1215 .pl-fragen button[data-frage="baustellen"]');
        await page.waitForTimeout(400);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        const leiste = await page.evaluate(() => [...document.querySelectorAll(".ps1215 .pl-fragen button")].map((b) => { const k = b.querySelector(".kurz"), sicht = k && getComputedStyle(k).display !== "none" ? k : b.querySelector(".lang") || b; return [b.clientWidth, Math.ceil(sicht.getBoundingClientRect().width)]; }));
        for (const [w, t] of leiste) expect(t).toBeLessThanOrEqual(w + 1);
        await knips(page, `bau-${breite}-${ton}-liste`);
        if (breite === 390 || breite === 1280) {
          if (breite === 1280) { await page.evaluate(() => { const z = window.PL.karte.haus(window.PL_APP.baustellen.wochen.find((w) => w.montag === window.PL_APP.baustellen.standard).mit[0].id); window.PL.karte.fliegen({ x: z.x, y: z.y - 40, k: 1.7 }, 0); }); await page.waitForTimeout(500); await knips(page, `bau-${breite}-${ton}-nah`); }
          await page.click('.ps1215 .pl-frage .pl-bau-z[data-bau]');
          await page.waitForTimeout(500);
          await knips(page, `bau-${breite}-${ton}-blatt`);
        }
        expect(await verboten(page)).toEqual([]);
        expect(fehler).toEqual([]);
        await context.close();
      }
    }, 600000);
  }
});
