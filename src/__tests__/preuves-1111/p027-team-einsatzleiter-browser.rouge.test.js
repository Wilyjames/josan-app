// RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, ordre de M2 23:21Z) : le hotfix Team 32l (prod 34e8932e3e, ordre de
//   Wilfrid) replie la barre de rubriques à chaque ouverture de Team au bureau et sur tablette. Le banc clique d'abord le
//   chevron team.kopf.umschalten (seulement s'il est replié) avant de toucher une rubrique (P027-2) ou la recherche (P027-5).
//   Aucune assertion retirée ni changée : même nombre d’assertions avant et après (21). Seul ajout : la fonction barreDepliee.
// ROUGE VOULU : cinq fautes du Team (Kommunikation) de l'Einsatzleitung au navigateur — à verdir par les corrections dans
//   src/modules/dispoteam/komm/KommTeam.jsx (P027-1 Retour, P027-3 hors ligne, P027-4 Dringend, P027-5 libellé de recherche, P027-6 Schwarzes Brett),
//   src/modules/dispoteam/gruppe.js (P027-4), src/modules/unterkunft/repository.js + src/modules/fahrgemeinschaft/repository.js
//   + src/lib/audit/nichtkonformitaeten.js (P027-2). Rapport : docs/PARCOURS-1111/027.md.
// ============================================================
//  PARCOURS 027 (11.11.2026) · Einsatzleiter · Team, Chat, Mitteilungen, cloche.
//  L'app RÉELLE (vite, harnais `?dev=dispo` puis « Einsatzleitung » à la Profilwahl : compte de recette, monde démo local),
//  Chromium, AUCUN réseau hors 127.0.0.1. Chaque `it` rejoue le geste d'un utilisateur et juge ce qu'il VOIT :
//   P027-1  Téléphone : fil ouvert → Retour (geste Android / bouton du navigateur) → on reste dans Team, le fil se ferme.
//   P027-2  Meldungen : aucun texte d'avis ne montre une date ISO (« 2026-11-09 ») ni une clé brute (« — unterkunft, »).
//   P027-3  Hors ligne, fil ouvert : l'en-tête (←) et la saisie restent dans la fenêtre ; au retour en ligne, pas de bande vide.
//   P027-4  « Dringend » choisi dans « Ganzes Team » (et dans un groupe, si le bouton y est proposé) → la bulle est marquée dringend.
//   P027-5  Recherche d'un mot d'un message ancien : la liste ne promet pas « Nachrichten gefunden » si elle ne cherche pas dedans.
//   P027-6  « Schwarzes Brett » (ligne de la liste) → les Aushänge s'ouvrent (lire, publier) ; pas la file « Anfragen ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--no-sandbox", "--disable-dev-shm-usage"] });
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
/** Connexion « Einsatzleitung », puis Kommunikation › Team (le premier écran du groupe). */
async function team({ breite = 390, hoehe = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe } });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  const page = await ctx.newPage();
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForFunction(() => /Kommunikation/.test(document.body.innerText), null, { timeout: 60000 });
  if (breite < 720) { await page.click("text=☰"); await warte(400); }
  await page.getByText("Kommunikation", { exact: true }).first().click();
  await page.waitForSelector("[data-anker='team.zeile.team']", { timeout: 60000 });
  return { ctx, page };
}
const fadenAuf = async (page, anker) => { await page.click(`[data-anker='team.zeile.${anker}']`); await page.waitForSelector("textarea", { timeout: 30000 }); await warte(500); };
const senden = async (page, text) => { const ta = page.locator("textarea").first(); await ta.fill(text); await ta.press("Enter"); await warte(1200); };
const letzteBlase = (page) => page.evaluate(() => { const m = [...document.querySelectorAll(".m")].pop(); return m ? { klasse: m.querySelector(".bub").className, text: m.innerText.replace(/\n/g, " ") } : null; });

// Déplie la barre de rubriques si elle est repliée (hotfix Team 32l). Sans effet si elle est déjà ouverte.
const barreDepliee = async (page) => {
  const kn = page.locator('#left>.lh [data-anker^="team.kopf.umschalten."]').first();
  if (await kn.count() && (await kn.getAttribute("aria-expanded")) === "false") { await kn.click(); await page.waitForTimeout(400); }
};

describe("PARCOURS 027 · Team de l'Einsatzleitung", () => {
  it("P027-1 · Téléphone : Retour dans un fil ouvert → on reste dans Team (/showroom), le fil se ferme, la liste revient", async () => {
    const { ctx, page } = await team();
    await fadenAuf(page, "dm:thierry@josan.app");
    await page.goBack();
    await warte(1000);
    // Obtenu avant correction : l'adresse repasse à l'écran d'AVANT (/lage), Team est quitté, le fil perdu.
    expect(new URL(page.url()).pathname, "Retour depuis un fil : Team reste ouvert").toBe("/showroom");
    expect(await page.locator("textarea").count(), "le fil est fermé par Retour").toBe(0);
    expect(await page.locator("[data-anker='team.zeile.dm:thierry@josan.app']").count(), "la liste des Chats est revenue").toBeGreaterThan(0);
    await ctx.close();
  }, 240000);

  it("P027-2 · Meldungen : aucune date ISO ni clé brute dans les textes des avis (Unterkunft, Fahrgemeinschaft, QM)", async () => {
    const { ctx, page } = await team({ breite: 1366, hoehe: 768 });
    await barreDepliee(page);
    await page.locator("button.rb").filter({ hasText: "Meldungen" }).first().click();
    await page.waitForSelector("[data-anker^='team.bell.'].row", { timeout: 30000 });
    const texte = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='team.bell.'].row")].map((e) => e.innerText.replace(/\n/g, " · ")));
    expect(texte.length, "le monde démo sème des avis").toBeGreaterThan(5);
    const iso = texte.filter((t) => /\b\d{4}-\d{2}-\d{2}\b/.test(t));
    const roh = texte.filter((t) => /— (unterkunft|fahrt|offen),/.test(t));
    // Obtenu : « Kaiserslautern Hbf am 2026-11-09 », « 2 Mitarbeiter geplant, 2026-11-02 → 2026-11-22. »,
    //          « Dorian Hellmann — unterkunft, 116,00 €, ab 2026-11-09 », « … · Fabian Nack · 2026-11-04 ».
    expect(iso, "dates au format allemand (TT.MM.JJJJ)").toEqual([]);
    expect(roh, "la décision se lit « Unterkunft » / « Fahrt », pas la clé interne").toEqual([]);
    await ctx.close();
  }, 240000);

  it("P027-3 · Hors ligne, fil ouvert (téléphone) : ← et la saisie restent visibles ; en ligne de nouveau, pas de bande vide en bas", async () => {
    const { ctx, page } = await team();
    await fadenAuf(page, "dm:annie@josan.app");
    await ctx.setOffline(true);
    await page.waitForFunction(() => /Kein Netz/.test(document.body.innerText), null, { timeout: 15000 });
    await warte(1000);
    const off = await page.evaluate(() => {
      const t = document.querySelector("textarea").getBoundingClientRect();
      const z = document.querySelector("button.ib.back[aria-label='Zurück']").getBoundingClientRect();
      const leiste = document.querySelector(".off-leiste"); const l = leiste ? leiste.getBoundingClientRect().bottom : 0;
      return { saisieUnten: t.bottom, zurueckOben: z.top, leisteUnten: l, h: window.innerHeight };
    });
    // Obtenu : la boîte de Team garde la hauteur mesurée AVANT le bandeau (844 px sous un bandeau de 107) :
    // la saisie à 896–942 (hors fenêtre), ou, la page défilée, l'en-tête à −54 (sous le bandeau).
    expect(off.saisieUnten, "la saisie reste dans la fenêtre hors ligne").toBeLessThanOrEqual(off.h);
    expect(off.zurueckOben, "← reste visible, sous le bandeau « Kein Netz »").toBeGreaterThanOrEqual(off.leisteUnten - 1);
    await ctx.setOffline(false);
    await page.waitForFunction(() => !document.querySelector(".off-leiste"), null, { timeout: 15000 });
    await warte(800);
    const on = await page.evaluate(() => ({ unten: document.querySelector(".teamapp").getBoundingClientRect().bottom, h: window.innerHeight }));
    // Obtenu : la boîte garde 737 px → une bande vide de 107 px sous la saisie.
    expect(on.h - on.unten, "en ligne de nouveau : Team remplit la fenêtre").toBeLessThan(20);
    await ctx.close();
  }, 240000);

  it("P027-3b · Hors ligne au bureau (1366×768) : la saisie reste entière dans la fenêtre", async () => {
    const { ctx, page } = await team({ breite: 1366, hoehe: 768 });
    await fadenAuf(page, "dm:annie@josan.app");
    await ctx.setOffline(true);
    await page.waitForFunction(() => /Kein Netz/.test(document.body.innerText), null, { timeout: 15000 });
    await warte(1000);
    const r = await page.evaluate(() => ({ unten: document.querySelector("textarea").getBoundingClientRect().bottom, h: window.innerHeight }));
    // Obtenu : 786 > 768 (le bandeau de 31 px pousse la boîte, jamais remesurée).
    expect(r.unten, "la saisie entière dans la fenêtre").toBeLessThanOrEqual(r.h);
    await ctx.setOffline(false);
    await ctx.close();
  }, 240000);

  it("P027-4 · « Dringend » dans « Ganzes Team » : la bulle envoyée est marquée dringend (comme dans un fil direct)", async () => {
    const { ctx, page } = await team({ breite: 1366, hoehe: 768 });
    // Témoin : dans un fil direct, le même geste marque la bulle (« bub urgent », étiquette « Dringend »).
    await fadenAuf(page, "dm:annie@josan.app");
    await page.locator("button.urgb").click();
    await senden(page, "P027 Zeuge direkt");
    expect((await letzteBlase(page)).klasse, "témoin : fil direct").toContain("urgent");
    await fadenAuf(page, "team");
    const knopf = page.locator("button.urgb");
    expect(await knopf.count(), "Dringend est proposé dans Ganzes Team").toBe(1);
    await knopf.click();
    expect(await knopf.getAttribute("aria-pressed")).toBe("true");
    await senden(page, "P027 Gleis 3 gesperrt");
    const b = await letzteBlase(page);
    expect(b.text).toContain("P027 Gleis 3 gesperrt");
    // Obtenu : « bub  » sans « urgent » — la marque est jetée par onSenden (KommTeam.jsx:819) et gruppeInhalt (gruppe.js:151).
    expect(b.klasse, "Ganzes Team : la bulle porte la marque dringend").toContain("urgent");
    await ctx.close();
  }, 240000);

  it("P027-4b · Dans un groupe : si « Dringend » est proposé, la bulle envoyée est marquée ; sinon le bouton n'est pas offert", async () => {
    const { ctx, page } = await team({ breite: 1366, hoehe: 768 });
    await fadenAuf(page, "g:demo-g2");
    const knopf = page.locator("button.urgb");
    if (await knopf.count()) {
      await knopf.click();
      await senden(page, "P027 Gruppe dringend");
      // Obtenu : bouton proposé, bulle sans marque (gruppenServer.senden n'a pas de dringend).
      expect((await letzteBlase(page)).klasse, "groupe : Dringend proposé ⇒ bulle marquée").toContain("urgent");
    }
    await ctx.close();
  }, 240000);

  it("P027-5 · Recherche d'un mot d'un message ancien (« Abrechnung », fil Annie) : trouvé, ou la liste ne dit pas « Nachrichten »", async () => {
    const { ctx, page } = await team({ breite: 1366, hoehe: 768 });
    await barreDepliee(page);
    await page.getByPlaceholder("Suchen").first().fill("Abrechnung");
    await warte(600);
    const r = await page.evaluate(() => ({
      zeilen: [...document.querySelectorAll("[data-anker^='team.zeile.']")].filter((e) => !e.getAttribute("data-anker").includes("menue")).map((e) => e.getAttribute("data-anker")),
      leer: [...document.querySelectorAll(".empty-l")].map((e) => e.innerText).join(" "),
    }));
    // Obtenu : aucune ligne, et « Keine Chats, Kontakte oder Nachrichten gefunden » — la recherche ne lit que le titre et le DERNIER message.
    const gefunden = r.zeilen.includes("team.zeile.dm:annie@josan.app");
    expect(gefunden || !/Nachrichten/.test(r.leer), "le message vide ne promet pas une recherche dans les messages : " + r.leer).toBe(true);
    await ctx.close();
  }, 240000);

  it("P027-6 · « Schwarzes Brett » ouvre les Aushänge (le texte entier, de quoi publier) — pas la file « Anfragen »", async () => {
    for (const vp of [{ breite: 390, hoehe: 844 }, { breite: 1366, hoehe: 768 }]) {
      const { ctx, page } = await team(vp);
      const zeile = page.locator("[data-anker='team.zeile.brett']");
      expect(await zeile.innerText(), "la ligne annonce l'Aushang du semis").toContain("Betriebsversammlung");
      await zeile.click();
      await warte(2000);
      const r = await page.evaluate(() => ({
        titel: [...document.querySelectorAll("h1")].filter((e) => e.offsetParent).map((e) => e.innerText),
        text: document.body.innerText,
      }));
      // Obtenu (téléphone et bureau) : h1 « Anfragen » ; le texte de l'Aushang (« um 15:00 Uhr findet unsere
      // Betriebsversammlung … ») n'est nulle part : SchwarzesBrett.jsx n'est plus monté depuis 7e4be64d68 (09.11).
      expect(r.titel, vp.breite + " px : pas la file Anfragen").not.toContain("Anfragen");
      expect(r.text, vp.breite + " px : l'Aushang se lit en entier").toContain("um 15:00 Uhr findet unsere Betriebsversammlung");
      await ctx.close();
    }
  }, 300000);

  it("aucune requête hors 127.0.0.1", () => {
    expect(fremd).toEqual([]);
  });
});
