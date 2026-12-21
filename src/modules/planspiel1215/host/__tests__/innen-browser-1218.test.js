// ============================================================
//  INTÉRIEURS 1218 — le moteur dans Chromium (scène browser/planspiel.jsx ?innen=1, ville générée, vues de PLANSPIEL-2/3).
//   ① clé AUS : PL_APP.innen n'existe pas ; un clic sur une maison ou un bâtiment ouvre la fiche d'hier, aucune couche ;
//   ② AN, 1280 : un clic (clavier) sur une maison « bau.* » ouvre SON univers dans une couche qui couvre la ville : un dialogue,
//      le fil « Stadt › Baustellen › <nom> », le focus sur « Zurück », la semaine de la Baustelle avec les noms (bureau) ;
//      Échap rend la ville, le focus revient sur la maison, aucune fiche ouverte ; aucune erreur de console ;
//   ③ AN : le quartier des Baustellen (bs.B) ouvre l'aperçu de la KW ; une Baustelle de l'aperçu s'ouvre par-dessus (pile) ;
//      « Zurück » remonte d'un niveau ; « Stadt » rend la ville ;
//   ④ AN : un bâtiment (prof.chefin) : « Einstellen » ferme la couche et ouvre la fiche d'hier sur l'onglet Einstellen ;
//   ⑤ AN : un élément « kein Inneres » (prof.lohn) et un domaine AUS (?innenAus=baustelle) : la fiche d'hier, aucune couche ;
//   ⑥ AN, 390 / 768 / 1440 / 1920, clair et sombre : la couche couvre la ville, aucun défilement horizontal ;
//   ⑦ RELEVES=<dossier> : les captures (390, 768, 1280, 1440, 1920 ; clair et sombre) ;
//   ⑧ AN : une ligne de la liste « Baustellen » ouvre l'univers ; la fiche d'une Baustelle n'en recopie plus les personnes,
//      elle y mène (« Das Innere der Baustelle öffnen ») ; AUS : la liste ouvre la fiche, « Wer arbeitet hier » reste ;
//   ⑨ AN : zoomer au-delà du maximum sur une maison ouvre son univers ; AUS : la ville reste au maximum, rien ne s'ouvre.
//   ⑩ AN : une Baustelle connue par un projet actif seulement (« Südtor », bau.1c36798f) ouvre son univers ;
//   ⑪ les captures de cet univers (390, 768, 1440, 1920 ; clair et sombre) : RELEVES=<dossier>, sinon un dossier temporaire effacé (jamais sauté).
//  DONNÉES INVENTÉES (Baustellen, personnes : « (erfunden) »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { paieNamenVorab } from "../../../../__tests__/c2-vsk-1219/_paieHorsScene.js";   // I170c : les noms importés de la paie, relevés chez les appelants (la paie elle-même : bouchon de C, vite.config)
import { szeneWoche, szeneWocheText } from "./browser/_szeneWoche.js";   // 19.12 : les semaines déballées par la scène à la place de woche.js

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  paieNamenVorab(WURZEL);   // SCÈNE SANS PAIE (19.12) : les noms importés de la paie, relevés chez les appelants, aucun fichier de paie ouvert
  server = await createServer({ plugins: [szeneWoche], root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); process.stderr.write(`${szeneWocheText()}\n`); });

const oeffnen = async ({ innen = true, breite = 1280, hoehe = 900, dark = false, query = "p=chefin&an=1&bau=1&design=1", skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}${innen ? "&innen=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};
// un clic au clavier sur un élément de la ville (le même chemin que la souris : K.an("klick"))
const klick = async (page, id) => { await page.focus(`.ps1215 .o[data-o="${id}"]`); await page.keyboard.press("Enter"); };
const ersteBau = (page) => page.evaluate(() => [...document.querySelectorAll(".ps1215 .o[data-o^='bau.']")].map((e) => e.dataset.o).find((id) => id !== "bau.ohne-name"));
// la couche est là et son niveau est lu : la vue est montée, ou l'état dit autre chose que « Wird gelesen … »
const geladen = (page) => page.waitForFunction(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); }, null, { timeout: 20000 });
const zustand = (page) => page.evaluate(() => {
  const pl = document.querySelector(".ps1215 .pl"), s = document.querySelector(".ps1215 .pl-innen .pli");
  const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, o: r.top, w: r.width, h: r.height }; };
  return {
    schicht: !!s, dialog: s ? s.getAttribute("role") : null, dataInnen: pl.hasAttribute("data-innen"),
    pfad: s ? [...s.querySelectorAll(".pi-pfad .pi-krumel, .pli-pfad li")].map((e) => e.textContent.trim()) : [],
    h1: s && s.querySelector("h1") ? s.querySelector("h1").childNodes[0].textContent.trim() : null,
    text: s ? s.textContent : "", fokus: document.activeElement ? (document.activeElement.dataset.o || document.activeElement.textContent.trim().slice(0, 30)) : null,
    seite: !document.querySelector(".ps1215 .pl-seite").hidden,
    reiter: (document.querySelector(".ps1215 .pl-reiter button[aria-selected='true']") || {}).dataset?.reiter || null,
    boxPl: b(pl), boxSchicht: b(s), scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    rumpfX: s ? s.querySelector(".pli-rumpf").scrollWidth - s.querySelector(".pli-rumpf").clientWidth : null,
  };
});

describe("INTÉRIEURS 1218 · Chromium", () => {
  it("① clé AUS : aucun moteur ; un clic ouvre la fiche d'hier", async () => {
    const { context, page, fehler } = await oeffnen({ innen: false });
    try {
      expect(await page.evaluate(() => "innen" in window.PL_APP)).toBe(false);
      const id = await ersteBau(page);
      await klick(page, id); await page.waitForTimeout(400);
      let z = await zustand(page);
      expect(z.schicht).toBe(false); expect(z.dataInnen).toBe(false); expect(z.seite).toBe(true);
      await page.keyboard.press("Escape"); await page.waitForTimeout(200);
      await klick(page, "prof.chefin"); await page.waitForTimeout(400);
      z = await zustand(page);
      expect(z.schicht).toBe(false); expect(z.seite).toBe(true);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("② AN, 1280 : la maison d'une Baustelle ouvre son univers ; Échap rend la ville", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      const id = await ersteBau(page);
      const name = await page.evaluate((i) => window.PL.info(i).name, id);
      await klick(page, id); await geladen(page); await page.waitForTimeout(300);
      const z = await zustand(page);
      expect(z.schicht).toBe(true); expect(z.dialog).toBe("dialog"); expect(z.dataInnen).toBe(true);
      expect(z.pfad).toEqual(["Stadt", "Baustellen", name]);
      expect(z.h1).toBe(name);
      expect(z.fokus).toMatch(/Zurück/);
      expect(z.boxSchicht).toEqual(z.boxPl);
      expect(z.text).toMatch(/Schichten/);
      expect(z.text).toMatch(/Person [ABC] \(erfunden\)/);   // règle des noms : le bureau voit les noms
      expect(z.text).not.toMatch(/Musterweg|Geheimweg|99[.,]99/);   // ni adresse de personne, ni taux
      expect(z.seite).toBe(false);
      await page.keyboard.press("Escape"); await page.waitForTimeout(300);
      const n = await zustand(page);
      expect(n.schicht).toBe(false); expect(n.dataInnen).toBe(false); expect(n.seite).toBe(false);
      expect(n.fokus).toBe(id);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("③ AN : l'aperçu des Baustellen de la KW, une Baustelle par-dessus, Zurück, Stadt", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      // clé Baustellen AN : le bâtiment bs.B est remplacé par l'étiquette du quartier (« Baustellen · KW nn ») — un clic de souris
      // (la ville bouge encore quelques instants : un toucher à l'endroit de l'étiquette, comme un doigt — elle doit être au-dessus)
      const p = await page.evaluate(() => { const r = document.querySelector('.ps1215 .o.chip[data-o="bs.B"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      expect(await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.closest(".o") ? e.closest(".o").dataset.o : null; }, [p.x, p.y])).toBe("bs.B");
      await page.mouse.click(p.x, p.y); await geladen(page); await page.waitForTimeout(300);
      let z = await zustand(page);
      expect(z.schicht).toBe(true);
      expect(z.pfad[0]).toBe("Stadt");
      expect(z.h1).toBe("Baustellen");
      expect(z.text).not.toMatch(/Einstellen/);   // la fiche du quartier n'a pas d'onglet Einstellen
      const knopf = page.locator('.ps1215 .pli .pi-link[data-art="baustelle"]', { hasText: "Nordring 12 (erfunden)" }).first();
      // la liste des objets est repliée (<details>) : on l'ouvre comme un utilisateur, de la section extérieure à l'intérieure
      const zu = await knopf.evaluate((b) => { let n = 0; for (let d = b.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) if (!d.open) n += 1; return n; });
      const drin = page.locator('.pi-link[data-art="baustelle"]', { hasText: "Nordring 12 (erfunden)" });   // relatif : cherché DANS la section
      for (let i = 0; i < zu; i += 1) await page.locator(".ps1215 .pli details:not([open])", { has: drin }).first().locator("summary").first().click();
      await knopf.click(); await page.waitForFunction(() => document.querySelector(".ps1215 .pli h1") && /Nordring 12/.test(document.querySelector(".ps1215 .pli h1").textContent), null, { timeout: 20000 });
      z = await zustand(page);
      expect(z.pfad.slice(-2)).toEqual(["Baustellen", "Nordring 12 (erfunden)"]);
      await page.locator(".ps1215 .pli .pi-leiste .pi-knopf", { hasText: "Zurück" }).click();
      await page.waitForFunction(() => /Baustellen/.test((document.querySelector(".ps1215 .pli h1") || {}).textContent || ""), null, { timeout: 20000 });
      z = await zustand(page);
      expect(z.h1).toBe("Baustellen");
      await page.locator(".ps1215 .pli .pi-krumel", { hasText: "Stadt" }).click(); await page.waitForTimeout(300);
      z = await zustand(page);
      expect(z.schicht).toBe(false); expect(z.dataInnen).toBe(false);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("④ AN : « Einstellen » ouvre la fiche d'hier sur l'onglet Einstellen", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      await klick(page, "prof.chefin"); await geladen(page); await page.waitForTimeout(300);
      const z = await zustand(page);
      expect(z.schicht).toBe(true);
      // la vue spéciale du profil (PLANSPIEL-3) : ses Abläufe et ses échanges, jamais la paie
      expect(z.text).toMatch(/Meine Abläufe/); expect(z.text).toMatch(/Austausch/);
      expect(z.text).not.toMatch(/Stundenlohn|IBAN|99[.,]99/);
      await page.locator(".ps1215 .pli .pli-einst", { hasText: "Einstellen" }).click(); await page.waitForTimeout(400);
      const n = await zustand(page);
      expect(n.schicht).toBe(false); expect(n.seite).toBe(true); expect(n.reiter).toBe("stellen");
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("⑤ AN : « kein Inneres » et un domaine AUS gardent la fiche d'hier", async () => {
    let { context, page, fehler } = await oeffnen();
    try {
      expect(await page.evaluate(() => window.PL_APP.innen.was("prof.lohn"))).toMatchObject({ art: "kein" });
      await klick(page, "prof.lohn"); await page.waitForTimeout(400);
      const z = await zustand(page);
      expect(z.schicht).toBe(false); expect(z.seite).toBe(true);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
    ({ context, page, fehler } = await oeffnen({ query: "p=chefin&an=1&bau=1&design=1&innenAus=baustelle" }));
    try {
      const id = await ersteBau(page);
      await klick(page, id); await page.waitForTimeout(400);
      const z = await zustand(page);
      expect(z.schicht).toBe(false); expect(z.seite).toBe(true);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("⑥ AN, 390 / 768 / 1440 / 1920, clair et sombre : la couche couvre la ville, rien ne déborde", async () => {
    for (const [breite, hoehe] of [[390, 844], [768, 1024], [1440, 900], [1920, 1080]]) for (const dark of [false, true]) {
      const { context, page, fehler } = await oeffnen({ breite, hoehe, dark });
      try {
        await klick(page, await ersteBau(page)); await geladen(page); await page.waitForTimeout(300);
        const z = await zustand(page);
        expect([breite, dark, z.schicht]).toEqual([breite, dark, true]);
        expect([breite, dark, z.boxSchicht]).toEqual([breite, dark, z.boxPl]);
        expect([breite, dark, z.scrollX, z.rumpfX]).toEqual([breite, dark, 0, 0]);
        expect([breite, dark, fehler]).toEqual([breite, dark, []]);
      } finally { await context.close(); }
    }
  }, 900000);

  it("⑧ la liste « Baustellen » et la fiche d'une Baustelle mènent à l'univers (AUS : la fiche et « Wer arbeitet hier »)", async () => {
    for (const innen of [true, false]) {
      const { context, page, fehler } = await oeffnen({ innen });
      try {
        await page.evaluate(() => window.PL_SEITE.frage("baustellen", true)); await page.waitForTimeout(300);
        const reihe = page.locator(".ps1215 [data-bau]", { hasText: "Nordring 12 (erfunden)" }).first();
        await reihe.click(); await page.waitForTimeout(innen ? 0 : 400);
        if (innen) { await geladen(page); const z = await zustand(page); expect([innen, z.schicht, z.h1]).toEqual([innen, true, "Nordring 12 (erfunden)"]); await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
        else { const z = await zustand(page); expect([innen, z.schicht, z.seite]).toEqual([innen, false, true]); }
        // la fiche, ouverte comme le fait la recherche (« Alles finden ») : AN, un bouton vers l'univers ; AUS, les personnes
        const id = await ersteBau(page);
        await page.evaluate((i) => window.PL_SEITE.oeffne(i, "was"), id); await page.waitForTimeout(400);
        const blatt = await page.evaluate(() => document.querySelector(".ps1215 .pl-blatt").textContent);   // (innerText suit text-transform)
        if (innen) {
          expect(blatt).toMatch(/Das Innere der Baustelle öffnen/); expect(blatt).not.toMatch(/Person [ABC] \(erfunden\)/);
          await page.locator(".ps1215 [data-bauinnen]").click(); await geladen(page);
          expect((await zustand(page)).schicht).toBe(true);
        } else { expect(blatt).toMatch(/Wer arbeitet hier · KW/); expect(blatt).not.toMatch(/Das Innere/); }
        expect([innen, fehler]).toEqual([innen, []]);
      } finally { await context.close(); }
    }
  }, 600000);

  it("⑩ une Baustelle connue par un projet seulement (« Südtor », bau.1c36798f, relevé innen-abdeckung de PLANSPIEL-3) ouvre son univers", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      expect(await page.evaluate(() => { const w = window.PL_APP.innen.was("bau.1c36798f"); return w ? w.art : null; })).toBe("innen");
      expect(await page.evaluate(() => window.PL_SEITE.innen("bau.1c36798f"))).toBe(true);
      await geladen(page); await page.waitForTimeout(300);
      const z = await zustand(page);
      expect(z.h1).toBe("Südtor (erfunden)");
      expect(z.pfad).toEqual(["Stadt", "Baustellen", "Südtor (erfunden)"]);
      await page.keyboard.press("Escape"); await page.waitForTimeout(300);
      expect((await zustand(page)).schicht).toBe(false);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("⑨ zoomer au-delà du maximum sur une maison ouvre son univers (AUS : rien ne s'ouvre)", async () => {
    for (const innen of [true, false]) {
      const { context, page, fehler } = await oeffnen({ innen });
      try {
        const id = await ersteBau(page);
        const mitte = async () => page.evaluate((i) => { const r = document.querySelector(`.ps1215 .o[data-o="${i}"]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, id);
        for (let n = 0; n < 40 && !(await page.evaluate(() => !!document.querySelector(".ps1215 .pl-innen"))); n += 1) {
          const p = await mitte(); await page.mouse.move(p.x, p.y); await page.mouse.wheel(0, -240); await page.waitForTimeout(60);
        }
        await page.waitForTimeout(600);
        const z = await zustand(page);
        expect([innen, z.schicht]).toEqual([innen, innen]);
        if (innen) expect(z.h1).toBe(await page.evaluate((i) => window.PL.info(i).name, id));
        expect([innen, fehler]).toEqual([innen, []]);
      } finally { await context.close(); }
    }
  }, 600000);

  // 19.12 (COORD : un « skipped » compte rouge) : ⑦ tourne TOUJOURS ; sans RELEVES, les captures vont dans un dossier temporaire
  // effacé à la fin — le test vérifie alors que chaque intérieur s'ouvre, que chaque capture est écrite, et qu'aucune erreur n'arrive
  it("⑦ captures (RELEVES, sinon un dossier temporaire)", async () => {
    const ziel = RELEVES || fs.mkdtempSync(path.join(os.tmpdir(), "innen-1218-"));
    fs.mkdirSync(ziel, { recursive: true });
    const bilder = [];
    try {
    for (const [breite, hoehe, skala] of [[390, 844, 2], [768, 1024, 1], [1280, 900, 2], [1440, 900, 1], [1920, 1080, 1]]) for (const dark of [false, true]) {
      const { context, page, fehler } = await oeffnen({ breite, hoehe, dark, skala });
      try {
        for (const [was, id] of [["baustelle", await ersteBau(page)], ["profil", "prof.chefin"]]) {
          await klick(page, id); await geladen(page); await page.waitForTimeout(500);
          expect((await zustand(page)).schicht, `${was} ${breite}`).toBe(true);
          const datei = path.join(ziel, `innen-${was}-${breite}-${dark ? "dunkel" : "hell"}.png`);
          await page.screenshot({ path: datei }); bilder.push(datei);
          await page.keyboard.press("Escape"); await page.waitForTimeout(200);
        }
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
    for (const b of bilder) expect(fs.statSync(b).size, b).toBeGreaterThan(1000);
    } finally { if (!RELEVES) fs.rmSync(ziel, { recursive: true, force: true }); }
  }, 900000);

  // 19.12 (COORD : un « skipped » compte rouge) : ⑪ tourne TOUJOURS, comme ⑦ ; sans RELEVES, dossier temporaire effacé à la fin
  it("⑪ captures de « Südtor » (bau.1c36798f ; RELEVES, sinon un dossier temporaire)", async () => {
    const ziel = RELEVES || fs.mkdtempSync(path.join(os.tmpdir(), "innen-suedtor-"));
    fs.mkdirSync(ziel, { recursive: true });
    const bilder = [];
    try {
    for (const [breite, hoehe, skala] of [[390, 844, 2], [768, 1024, 2], [1440, 900, 2], [1920, 1080, 2]]) for (const dark of [false, true]) {
      const { context, page, fehler } = await oeffnen({ breite, hoehe, dark, skala });
      try {
        expect(await page.evaluate(() => window.PL_SEITE.innen("bau.1c36798f"))).toBe(true);
        await geladen(page); await page.waitForTimeout(500);
        const z = await zustand(page);
        expect(z.h1).toBe("Südtor (erfunden)"); expect(z.scrollX).toBeLessThanOrEqual(0);
        const datei = path.join(ziel, `innen-suedtor-${breite}-${dark ? "dunkel" : "hell"}.png`);
        await page.screenshot({ path: datei }); bilder.push(datei);
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
    expect(bilder.length).toBe(8);
    for (const b of bilder) expect(fs.statSync(b).size, b).toBeGreaterThan(1000);
    } finally { if (!RELEVES) fs.rmSync(ziel, { recursive: true, force: true }); }
  }, 900000);
});
