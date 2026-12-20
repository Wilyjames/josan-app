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
    const bLbl = document.querySelector(".pj-ln-buchst > .pj-ln-feld > .lbl");
    const hilfe = document.querySelector(".pj-prognose"), vorHilfe = hilfe && hilfe.previousElementSibling;
    const zuKlein = [...document.querySelectorAll(".sec-act:has([data-anker='projekte.zurueck']) button, .mbk button, .pj-ln-buchst button, .pj-check")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44 - 0.5).map((e) => e.textContent.trim().slice(0, 30));
    const kz = document.querySelector("[data-anker='projekte.kennzahlen']"), balken = kz.parentElement.querySelector(":scope > .kf-liste.pj-abstand");
    const balkenIn = !balken || (r(balken).l >= r(kz).l - 1 && r(balken).r <= r(kz).r + 1);
    const akt = [...document.querySelectorAll(".sec-act:has([data-anker='projekte.zurueck']) button")].filter((e) => e.offsetParent).map((e) => ({ t: e.textContent.trim(), top: Math.round(e.getBoundingClientRect().top) }));
    const mbkB = document.querySelector("section.mbk .sec-b");
    const mbkFelder = [...mbkB.querySelectorAll(".mbk-anfrage input.inp, .mbk-anfrage .jw.inp, .mbk-anfrage .datum-feld.inp")].filter((e) => e.offsetParent).map((e) => Math.round(e.getBoundingClientRect().height));
    const mbkTexte = [...mbkB.querySelectorAll("*")].filter((e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const mbkGraisse = [...new Set(mbkTexte.map((e) => Math.round(Number(getComputedStyle(e).fontWeight) / 100) * 100))].sort();
    const kopfB = document.querySelector("[data-anker='projekte.kennzahlen']").closest(".sec-b");
    const kopfGraisse = [...new Set([...kopfB.querySelectorAll("*")].filter((e) => e.offsetParent && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => Math.round(Number(getComputedStyle(e).fontWeight) / 100) * 100))].sort();
    const mbkRahmen = getComputedStyle(document.querySelector(".mbk-anfrage")).borderTopWidth;
    const marge = document.querySelector("[data-anker='projekte.marge.nicht-messbar']");
    const hilfeFormen = [...document.querySelectorAll(".pj-prognose > :not(.kf-chip:not(.grau))")].map((e) => e.className);
    const lblGroesse = getComputedStyle(document.querySelector(".pj-kennzahlen .lbl")).fontSize;
    const lnZahl = document.querySelectorAll(".pj-ln-feld").length;
    const lnLabels = [...document.querySelectorAll(".pj-ln-feld > .lbl")].map((e) => getComputedStyle(e).fontSize);
    const lnHinweise = [...document.querySelectorAll(".pj-ln-form ~ p, .pj-ln-buchst p")].map((e) => e.className);
    return { kopfGraisse, balkenIn, lnZahl, akt, mbkFelder, mbkGraisse, mbkRahmen, marge: marge ? marge.className : null, hilfeFormen, lblGroesse, lnLabels, lnHinweise, zuKlein, bildzeichen, buchst: { inp: r(bInp), btn: r(bBtn), lblUpper: getComputedStyle(bLbl).textTransform, vorschlag: !!document.querySelector(".pj-ln-buchst p.pa2-hinweis") },
      abstand: hilfe && vorHilfe ? r(hilfe).t - r(vorHilfe).b : null,
      box: r(box), txt: r(txt), feld: r(feld), tiles, hinweis: hinweis ? { r: r(hinweis), tile: r(budgetTile), text: hinweis.textContent } : null,
      felder, plus, scroll: document.documentElement.scrollWidth, vw: window.innerWidth };
  });
  // le libellé est cliquable : un clic sur le texte arrive à la case (la valeur, elle, vient du magasin)
  await page.evaluate(() => { window.__klick = 0; document.querySelector(".pj-check > input").addEventListener("click", () => { window.__klick += 1; }); });
  await page.locator(".pj-check > span").click();
  m.geklickt = (await page.evaluate(() => window.__klick)) === 1;
  if (width < 560) {
    await page.locator(".pj-mehr-knopf").click();
    m.mehr = await page.evaluate(() => [...document.querySelectorAll(".pj-mehr-inhalt > button")].filter((e) => e.offsetParent).map((e) => e.textContent.trim()));
  }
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
      expect(m.zuKlein, "cibles < 44 px (en-tête, Machbarkeit, LN-Modus)").toEqual([]);
      // LN-Buchstabe : libellé en capitales, champ 44 px, bouton sur la ligne de base, « Vorschlag » en aide
      expect(m.buchst.lblUpper).toBe("uppercase");
      expect(m.buchst.inp.h, "champ LN-Buchstabe 44 px").toBeGreaterThanOrEqual(44);
      expect(Math.abs(m.buchst.inp.b - m.buchst.btn.b), "bouton sur la ligne de base du champ").toBeLessThanOrEqual(2);
      expect(m.buchst.vorschlag, "Vorschlag en pa2-hinweis").toBe(true);
      // en-tête (#4/#5) : les actions tiennent sur UNE ligne ; en 390 les secondaires passent dans « … »
      expect(new Set(m.akt.map((a) => a.top)).size, `actions sur une ligne : ${JSON.stringify(m.akt)}`).toBe(1);
      if (width < 560) {
        expect(m.akt.map((a) => a.t)).toEqual(["PDF", "…", "Alle Projekte"]);
        expect(m.mehr, "« … » ouvre Löschen et Archivieren").toEqual(["Löschen", "Archivieren"]);
      } else expect(m.akt.map((a) => a.t)).toEqual(["PDF", "Löschen", "Archivieren", "Alle Projekte"]);
      // Machbarkeit (#7/#8/#9) : champs à 44 px, 2 graisses au plus, pas de carte dans la carte
      for (const hh of m.mbkFelder) expect(hh, `champ Machbarkeit ${m.mbkFelder.join(",")}`).toBe(44);
      expect(m.mbkGraisse.length, `Machbarkeit : graisses ${m.mbkGraisse.join(",")}`).toBeLessThanOrEqual(2);
      expect(m.mbkRahmen, "Machbarkeit : pas de cadre intérieur").toBe("0px");
      expect(m.kopfGraisse.length, `en-tête du projet : graisses ${m.kopfGraisse.join(",")}`).toBeLessThanOrEqual(2);
      // aide (#6, #13) : une seule forme (pa2-hinweis) ; libellés LN = .lbl de la maison
      if (m.marge) expect(m.marge).toBe("pa2-hinweis");
      for (const k of m.hilfeFormen) expect(["pa2-hinweis"], `forme d'aide : ${k}`).toContain(k);
      expect(m.lnLabels.length, "chaque libellé LN porte .lbl").toBe(m.lnZahl);
      for (const g of m.lnLabels) expect(g, "libellé LN = taille .lbl").toBe(m.lblGroesse);
      for (const k of m.lnHinweise) expect(k, "aide LN-Modus").toBe("pa2-hinweis");
      expect(m.balkenIn, "barre du budget dans la carte (bornes des tuiles)").toBe(true);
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
      await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });   // clés de prod : par la bande du Ressort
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
          const nav = karte.querySelector("nav.lnv-reiter"), nb = r(nav);
          const reiterTops = [...nav.children].map((e) => Math.round(r(e).top));
          const an = r(nav.querySelector(".pa2-reit-an"));
          const aktivSichtbar = an.left >= nb.left - 0.5 && an.right <= nb.right + 0.5;
          const rand = sichtbar.filter((e) => !nav.contains(e) && e.matches("input,select,textarea,button,label,p,span,div.lnv-haupt"))
            .map((e) => r(e)).filter((b) => b.left < k.left + 12 - 0.5 || b.right > k.right - 12 + 0.5).length;
          const texte = sichtbar.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
          const graisse = [...new Set(texte.map((e) => Math.round(Number(getComputedStyle(e).fontWeight) / 100) * 100))].sort();
          const cases = [...koerper.querySelectorAll("label.lnv-check")].filter((l) => l.offsetParent).map((l) => {
            const i = r(l.querySelector("input")); const t = document.createRange(); t.selectNodeContents(l); const tr = t.getBoundingClientRect();
            return Math.abs((i.top + i.height / 2) - (tr.top + tr.height / 2)); });
          const titel = karte.querySelector(".sec-h .sec-t");
          const titelGleich = getComputedStyle(titel).textTransform === "uppercase" || titel.textContent === titel.textContent.toUpperCase();
          return { titelGleich, reiterDs: !!karte.querySelector("nav.pa2-reiter .pa2-reit.pa2-reit-an"), feld: r(karte.querySelector(".lnv-b > .lnv-feld")).width,
            klein: [...karte.querySelectorAll("button, label.lnv-check")].filter((e) => e.offsetParent && r(e).height < 44 - 0.5).map((e) => e.textContent.trim().slice(0, 30)),
            reiterTops, aktivSichtbar, navRand: nb.left < k.left + 12 - 0.5 || nb.right > k.right - 12 + 0.5,
            rand, graisse, cases, scroll: document.documentElement.scrollWidth, vw: window.innerWidth };
        });
        expect(m.reiterDs, `${reiter} : onglets du design system`).toBe(true);
        expect(m.titelGleich, `${reiter} : titre de carte en capitales`).toBe(true);
        expect(m.feld, `${reiter} : Geltungsbereich de largeur normale`).toBeLessThanOrEqual(width < 560 ? width : 340);
        expect(m.rand, `${reiter} : éléments qui touchent le bord de la carte`).toBe(0);
        expect(new Set(m.reiterTops).size, `${reiter} : onglets sur UNE ligne`).toBe(1);
        expect(m.aktivSichtbar, `${reiter} : onglet actif visible`).toBe(true);
        expect(m.navRand, `${reiter} : barre d'onglets dans la carte`).toBe(false);
        expect(m.klein, `${reiter} : cibles < 44 px`).toEqual([]);
        expect(m.graisse.length, `${reiter} : graisses ${m.graisse.join(",")}`).toBeLessThanOrEqual(2);
        for (const c of m.cases) expect(c, `${reiter} : case et libellé sur une ligne`).toBeLessThanOrEqual(4);
        expect(m.scroll, `${reiter} : débordement horizontal`).toBeLessThanOrEqual(m.vw);
      }
      await page.close();
      expect(fremd).toEqual([]);
    }, 240000);
  }
});

// Règle M3 (04.12, 13:17Z) : la scène tourne sous la CARTE DES CLÉS DE PROD (ui:entete_modell_1123, ui:entete_alle_1123,
// ln:struktur_1203, ui:zentrale_kopf = an). Projekte n'a alors NI header.mod-kopf, NI anneau, NI tuiles de Bereiche :
// la bande du Ressort (ZentraleBand) porte les Bereiche. Vérifié sur la liste, le détail ouvert et LN-Versand.
describe("Clés de PROD : aucun entête de module ni anneau dans Projekte (390 / 1280)", () => {
  const verboten = "header.mod-kopf, .mod-kopf, .mod-kopf-ring, nav.mod-bereiche, .mod-bereiche";
  for (const width of [390, 1280]) {
    it(`${width} px · liste, détail, LN-Versand`, async () => {
      const page = await seite(width);
      await page.goto(`${basis}${SEITE}?theme=light`);
      await page.waitForSelector("section.zentrale", { timeout: 90000 });
      const zaehle = () => page.evaluate((sel) => ({ verboten: document.querySelectorAll(sel).length, band: document.querySelectorAll("section.zentrale .zentrale-glied").length }), verboten);
      const liste = await zaehle();
      await page.getByText("Projekt Muster").first().click({ timeout: 90000 });
      await page.waitForSelector("[data-anker='projekte.kennzahlen']", { timeout: 90000 });
      const detail = await zaehle();
      await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
      await page.waitForSelector(".lnv .lnv-liste", { timeout: 60000 });
      const lnv = await zaehle();
      await page.close();
      for (const [wo, m] of [["liste", liste], ["détail", detail], ["LN-Versand", lnv]]) {
        expect(m.verboten, `${wo} : header.mod-kopf / anneau / tuiles`).toBe(0);
        expect(m.band, `${wo} : la bande du Ressort porte les Bereiche`).toBeGreaterThanOrEqual(2);
      }
      expect(fremd).toEqual([]);
    }, 180000);
  }
});

// Revue M3 int15 #23 : une erreur de chargement = boîte d'aide de la maison, texte métier, code technique en title seulement.
describe("LN-Versand : erreur de chargement (390 / 1280, clair / sombre)", () => {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    it(`${width} px · ${theme}`, async () => {
      const page = await seite(width);
      await page.goto(`${basis}${SEITE}?theme=${theme}&fehler=1`);
      await page.waitForSelector("section.zentrale", { timeout: 90000 });
      await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
      await page.waitForSelector(".lnv .lnv-meldung", { timeout: 60000 });
      if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `ln-versand-fehler-${width}-${theme}.png`), fullPage: true });
      const m = await page.evaluate(() => {
        const b = document.querySelector(".lnv .lnv-meldung");
        return { text: b.textContent, title: b.getAttribute("title") || "", rot: getComputedStyle(b).color, rahmen: getComputedStyle(b).borderTopWidth };
      });
      await page.close();
      expect(m.text).toContain("Einstellungen konnten nicht geladen werden.");
      expect(m.text).not.toMatch(/PGRST|\(\w+\d+\)/);
      expect(m.title).toContain("PGRST301");
      expect(m.rahmen, "une boîte, pas du texte nu").toBe("1px");
      expect(fremd).toEqual([]);
    }, 180000);
  }
});

// Revue train16 R3 : le sombre AUTOMATIQUE du système (prefers-color-scheme, sans data-theme) colore les puces comme data-theme=dark.
describe("LN-Versand : puces en sombre automatique du système", () => {
  it("1280 px · prefers-color-scheme: dark, sans data-theme", async () => {
    const farben = async (theme) => {
      const page = await seite(1280);
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto(`${basis}${SEITE}?theme=${theme}`);
      await page.waitForSelector("section.zentrale", { timeout: 90000 });
      await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
      await page.waitForSelector(".lnv .lnv-liste .lnv-ok", { timeout: 60000 });
      const f = await page.evaluate(() => ({ ohneThema: !document.documentElement.hasAttribute("data-theme"), ok: getComputedStyle(document.querySelector(".lnv .lnv-ok")).color }));
      await page.close();
      return f;
    };
    const system = await farben("system"), dunkel = await farben("dark");
    expect(system.ohneThema).toBe(true);
    expect(system.ok, "puce « OK » en sombre système = en data-theme=dark").toBe(dunkel.ok);
    expect(fremd).toEqual([]);
  }, 180000);
});

// Revue M10-C2 (V-C2-1, V-C2-2, V-C2-6) : LN-Versand pour UN projet (ligne d'envoi, aperçu réel), en clair, sombre et
// « système sombre + app claire » ; contraste AA de tout texte, 2 graisses par carte, un seul aperçu, raison visible.
const AA = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const [r, g, b] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (e) => { for (let x = e; x; x = x.parentElement) { const a = getComputedStyle(x).backgroundColor.match(/[\d.]+/g).map(Number); if (a.length < 4 || a[3] > 0.5) return getComputedStyle(x).backgroundColor; } return "rgb(255,255,255)"; };
  const karte = document.querySelector("section.sec.lnv");
  const texte = [...karte.querySelectorAll("*")].filter((e) => e.offsetParent && e.tagName !== "STYLE" && !e.closest(":disabled") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const schwach = texte.map((e) => { const a = lum(getComputedStyle(e).color), b = lum(grund(e)); return [e.textContent.trim().slice(0, 30), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)]; }).filter(([, k]) => k < 4.5).map(([t, k]) => `${t} (${k.toFixed(1)})`);
  const graisse = [...new Set([...karte.querySelector(".sec-b").querySelectorAll("*")].filter((e) => texte.includes(e)).map((e) => Math.round(Number(getComputedStyle(e).fontWeight) / 100) * 100))];
  return { schwach, graisse };
};
describe("LN-Versand pour un projet : aperçu unique, envoi, contraste (390 / 1280 × clair, sombre, système sombre)", () => {
  for (const width of [390, 1280]) for (const [modus, theme, os] of [["clair", "light", "light"], ["sombre", "dark", "dark"], ["os-sombre", "light", "dark"]]) {
    it(`${width} px · ${modus}`, async () => {
      const page = await seite(width);
      await page.emulateMedia({ colorScheme: os });
      await page.goto(`${basis}${SEITE}?theme=${theme}`);
      await page.waitForSelector("section.zentrale", { timeout: 90000 });
      await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
      await page.waitForSelector(".lnv .lnv-liste", { timeout: 60000 });
      await page.locator(".lnv-b > .lnv-feld .jw-knopf").click();
      await page.locator("[role=option]").filter({ hasText: "Projekt Muster" }).first().click();
      const fehler = [];
      // Standardnachricht : l'aperçu réel REMPLACE l'aperçu d'exemple
      await page.locator(".lnv .pa2-reit").filter({ hasText: "Standardnachricht" }).first().click();
      await page.getByRole("button", { name: "Vorschau mit echtem LN" }).click();
      await page.waitForSelector(".lnv-vorschau[data-echt]", { timeout: 30000 });
      const vor = await page.evaluate(() => [...document.querySelectorAll(".lnv .lnv-vorschau")].filter((e) => e.offsetParent).length);
      if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `ln-versand-projekt-vorschau-${width}-${modus}.png`), fullPage: true });
      const a1 = await page.evaluate(AA);
      // Verlauf : la raison d'un bouton désactivé se lit ; l'erreur d'envoi est une boîte ; placeholder entier
      await page.locator(".lnv .pa2-reit").filter({ hasText: "Verlauf" }).first().click();
      await page.waitForTimeout(250);
      const v0 = await page.evaluate(() => {
        const knopf = [...document.querySelectorAll(".lnv button")].find((b) => b.textContent.trim() === "Erneut senden");
        const feld = document.querySelector(".lnv input[placeholder='Grund für erneutes Senden']");
        const cs = getComputedStyle(feld), ctx = document.createElement("canvas").getContext("2d"); ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const platz = feld.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const nav = document.querySelector(".lnv nav.lnv-reiter");
        return { aus: knopf.disabled, grundSichtbar: [...document.querySelectorAll(".lnv p.pa2-hinweis")].some((p) => p.offsetParent && /mindestens 3 Zeichen/.test(p.textContent)),
          placeholderGanz: ctx.measureText(feld.placeholder).width <= platz + 1, mehr: nav.dataset.mehr || "", ueberlauf: nav.scrollWidth > nav.clientWidth };
      });
      await page.locator(".lnv input[placeholder='Grund für erneutes Senden']").fill("Empfänger korrigiert");
      await page.getByRole("button", { name: "Erneut senden" }).click();
      await page.waitForSelector(".lnv .lnv-meldung", { timeout: 30000 });
      if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `ln-versand-projekt-verlauf-${width}-${modus}.png`), fullPage: true });
      const a2 = await page.evaluate(AA);
      await page.close();
      expect(vor, "un seul aperçu").toBe(1);
      expect(v0.aus, "« Erneut senden » désactivé sans raison").toBe(true);
      expect(v0.grundSichtbar, "la raison se lit sous le champ").toBe(true);
      expect(v0.placeholderGanz, "placeholder entier").toBe(true);
      if (v0.ueberlauf) expect(["links", "beide"], `onglets cachés signalés (${v0.mehr})`).toContain(v0.mehr);
      for (const a of [a1, a2]) {
        expect(a.schwach, `${modus} : contraste < 4,5`).toEqual(fehler);
        expect(a.graisse.length, `${modus} : graisses ${a.graisse.join(",")}`).toBeLessThanOrEqual(2);
      }
      expect(fremd).toEqual([]);
    }, 240000);
  }
});

// M10-C2 V-C2-6 (mesuré par M11 au train 17 : en-tête 650/700, Machbarkeit 700) — les cartes de M12 :
// en-tête du projet, Machbarkeit (avant et après « prüfen »), LN-Modus. Au plus 2 graisses dans le corps ;
// le titre .sec-t reste à 700 et ne compte pas (décision M3).
const GRAISSES = () => {
  const karten = [...document.querySelectorAll("section.sec")].filter((s) => s.getBoundingClientRect().height > 0
    && (s.querySelector("[data-anker='projekte.kennzahlen']") || s.matches(".mbk") || s.querySelector(".pj-ln-feld")));
  return karten.map((k) => {
    const g = new Set();
    for (const e of k.querySelectorAll("*")) {
      if (e.closest(".sec-t") || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      g.add(getComputedStyle(e).fontWeight);
    }
    return { titel: ((k.querySelector(".sec-t") || {}).textContent || "").trim(), graisses: [...g].sort() };
  });
};
describe("V-C2-6 · au plus 2 graisses par carte de M12 (390 / 1280, clair / sombre)", () => {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    it(`${width} px · ${theme}`, async () => {
      const page = await seite(width);
      const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
      await page.goto(`${basis}${SEITE}?theme=${theme}`);
      await page.getByText("Projekt Muster").first().click({ timeout: 90000 });
      await page.waitForSelector("[data-anker='projekte.kennzahlen']", { timeout: 90000 });
      const vorher = await page.evaluate(GRAISSES);
      await page.locator("section.mbk button", { hasText: "prüfen" }).first().click();
      await page.waitForTimeout(1500);
      const nachher = await page.evaluate(GRAISSES);
      await page.close();
      expect(fehler).toEqual([]);
      expect(vorher.length, "en-tête, Machbarkeit et LN-Modus mesurés").toBe(3);
      const zuviel = [...vorher, ...nachher].filter((k) => k.graisses.length > 2).map((k) => k.titel + " : " + k.graisses.join("/"));
      expect(zuviel, "cartes à plus de 2 graisses").toEqual([]);
      expect(fremd).toEqual([]);
    }, 240000);
  }
});

// 04.12 (décision de la propriétaire) : le LN-Management (lnb) VOIT Projekte pour atteindre LN-Versand — lecture seule.
describe("lnb : Projekte en lecture, LN-Versand atteint (390 / 1280)", () => {
  for (const width of [390, 1280]) {
    it(`${width} px`, async () => {
      const page = await seite(width);
      await page.goto(`${basis}${SEITE}?theme=light&rolle=lnb&nachtraege=1`);
      await page.waitForSelector("section.zentrale", { timeout: 90000 });
      const schreib = /Neues Projekt|Löschen|Archivieren|Nachtrag frei erfassen|Als Nachtrag erfassen|zur Prüfung|Genehmigt|Abgelehnt|Variante speichern|importieren|zuordnen|Speichern/;
      const knoepfe = () => page.evaluate(() => [...document.querySelectorAll(".kf-lt button")].filter((e) => e.offsetParent && !e.disabled).map((e) => e.textContent.trim()));
      const liste = await knoepfe();
      await page.getByText("Projekt Muster").first().click({ timeout: 90000 });
      await page.waitForSelector("[data-anker='projekte.kennzahlen']", { timeout: 90000 });
      const detail = await knoepfe();
      const felder = await page.evaluate(() => [...document.querySelectorAll(".kf-lt input, .kf-lt textarea, .kf-lt .jw-knopf")]
        .filter((e) => e.offsetParent && !e.disabled && !e.readOnly && !e.closest("section.mbk") && !e.closest(".kf-suche, [role=search]") && !/durchsuchen|suchen/i.test(e.placeholder || ""))
        .map((e) => (e.closest("label")?.textContent || e.className).trim().slice(0, 30)));
      await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
      await page.waitForSelector("section.lnv .lnv-liste", { timeout: 60000 });
      await page.close();
      expect(liste.filter((t) => schreib.test(t)), "liste : aucun geste d'écriture").toEqual([]);
      expect(detail.filter((t) => schreib.test(t)), "détail : aucun geste d'écriture").toEqual([]);
      expect(felder, "détail : aucun champ ouvert hors de la simulation Machbarkeit").toEqual([]);
      expect(fremd).toEqual([]);
    }, 180000);
  }
});
