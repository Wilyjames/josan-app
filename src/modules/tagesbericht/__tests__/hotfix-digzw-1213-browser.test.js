// ============================================================
//  Z1 · HOTFIX 4 (13.12.2026) — « Digitaler Zwilling » ULTRA PREMIUM, MESURÉ dans Chromium sur la scène
//  browser/hotfix-digzw-1213.html : le vrai écran (vue tagesberichte_team, Leitung) sur la démo de la maison (10.12.2026,
//  4 personnes) et, pour « Abläufe », sur les données du banc jumeau (?ablauf=1). Données inventées, aucun réseau.
//   ① clé AUS : aucun nœud premium sur les 10 onglets ;
//   ② clé AN : chaque onglet porte UNE Lage, à 2560×1080 (moniteur du bureau, WORTLAUT 489), 1920×1080, 1440 et 390,
//      clair et sombre : aucun débordement, aucune erreur de page, 4 chiffres clés au plus, aucune tuile « 0 » non mesurée ;
//      ≥ 1800 px : la largeur est prise (panneau ≥ 90 % de la fenêtre), la Lage en colonne latérale à gauche (Übersicht :
//      bandeau pleine largeur en tête, le contenu dessous — Z1 13.12, capture HF3), entière
//      dans les 1080 px de haut, et le contenu à sa droite ;
//   ③ chaque action principale fait ce qu'elle dit (exécutée) ; le repli « ohne Befund » s'ouvre ; le contenu expert des
//      Abläufe est replié et s'ouvre d'un geste ;
//      « Signale im Stamm bearbeiten » ouvre le Stamm sur les Signale dépliés.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/hotfix-digzw-1213.html";
const MAGASIN = new Date("2026-12-11T09:00:00+01:00");
const HEUTE = new Date("2026-12-10T10:00:00+01:00");
const REITER = ["cockpit", "kalender", "lesen", "stand", "ablauf", "auftraege", "vertretung", "ziele", "vorschlaege", "stamm"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(team, { p = 1, breite = 1440, dark = 0 } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: breite >= 1920 ? 1080 : 900 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && /Maximum update depth|Each child in a list|unique "key"|props object containing a "key"/.test(m.text())) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(MAGASIN);
  const ablauf = team === "ablauf" ? "&ablauf=1" : "";
  await page.goto(`${basis}${SEITE}?team=${team}&p=${p}&dark=${dark}${ablauf}`);
  await page.waitForFunction(() => typeof window.__start === "function", null, { timeout: 90000 });
  await page.evaluate(() => window.__magasin());
  await page.clock.setFixedTime(HEUTE);
  await page.evaluate(() => window.__start());
  await page.waitForSelector(`[data-panel="${team}"]`, { timeout: 90000 });
  if (p) await page.waitForSelector("[data-zw-lage]", { timeout: 30000 });
  else await page.waitForTimeout(800);
  return { page, fehler };
}
const aktiv = (page) => page.evaluate(() => { const a = document.activeElement; return a ? { tag: a.tagName, inLage: !!a.closest("[data-zw-lage]"), text: (a.textContent || "").trim().slice(0, 60), aktion: a.getAttribute("data-aktion") } : null; });
const haupt = (page) => page.locator('[data-anker="digzw.haupt"]');

describe("HF4 digzw · ① clé AUS", () => {
  it.each(REITER)("%s : aucun nœud premium", async (r) => {
    const { page, fehler } = await seite(r, { p: 0 });
    expect(await page.locator("[data-zw-lage]").count()).toBe(0);
    expect(await page.locator('[data-digzw="premium"]').count()).toBe(0);
    expect(fehler).toEqual([]);
    await page.close();
  }, 120000);
});

describe("HF4 digzw · ② clé AN : 390 et 1440, clair et sombre", () => {
  for (const r of REITER) {
    it(`${r} : une Lage, aucun débordement, aucune erreur`, async () => {
      for (const breite of [390, 1440, 1920, 2560]) for (const dark of [0, 1]) {
        const { page, fehler } = await seite(r, { breite, dark });
        await page.waitForTimeout(600);
        expect(await page.locator("[data-zw-lage]").count()).toBe(1);
        const m = await page.evaluate(() => {
          const lage = document.querySelector("[data-zw-lage]");
          const r = lage.getBoundingClientRect();
          const zu = [...lage.querySelectorAll("*")].some((e) => e.getBoundingClientRect().right > r.right + 1);
          const panel = document.querySelector('[data-digzw="premium"]').getBoundingClientRect();
          const zweite = [...document.querySelector('[data-digzw="premium"]').children].find((e) => e !== lage && e.tagName !== "STYLE");
          return { ueber: document.documentElement.scrollWidth - window.innerWidth, zu,
            zahlen: lage.querySelectorAll(".zp-zahl").length, titel: lage.querySelector(".zp-titel").textContent,
            ungemessenNull: [...lage.querySelectorAll('.zp-zahl[data-ton="ungemessen"] b')].some((b) => b.textContent === "0"),
            breit: panel.width / window.innerWidth, lageRechts: r.right, lageUnten: r.bottom,
            daneben: zweite ? zweite.getBoundingClientRect().left >= r.right - 1 : true,
            bandBreit: r.width / panel.width, darunter: zweite ? zweite.getBoundingClientRect().top >= r.bottom - 1 : true,
            zweiteOben: zweite ? zweite.getBoundingClientRect().top : 0 };
        });
        expect(m.ueber, `${r} ${breite} ${dark}`).toBeLessThanOrEqual(0);
        expect(m.zu, `${r} ${breite} ${dark} : un élément sort de la Lage`).toBe(false);
        expect(m.zahlen).toBeLessThanOrEqual(4);
        expect(m.titel.length).toBeGreaterThan(5);
        expect(m.ungemessenNull).toBe(false);
        if (breite >= 1920) {
          expect(m.breit, `${r} ${breite} : la largeur`).toBeGreaterThan(0.9);
          if (r === "cockpit") {   // Übersicht : la Lage n'a que le héros — bandeau pleine largeur, le contenu dessous et visible dans 1080 (Z1, capture HF3)
            expect(m.bandBreit, `${r} ${breite} : bandeau pleine largeur`).toBeGreaterThan(0.98);
            expect(m.darunter, `${r} ${breite} : contenu sous le bandeau`).toBe(true);
            expect(m.zweiteOben, `${r} ${breite} : le contenu commence dans 1080`).toBeLessThan(1080);
          } else {
            expect(m.lageRechts, `${r} ${breite} : Lage en colonne`).toBeLessThan(700);
            expect(m.daneben, `${r} ${breite} : contenu à droite de la Lage`).toBe(true);
          }
          expect(m.lageUnten, `${r} ${breite} : la Lage tient dans 1080`).toBeLessThanOrEqual(1080);
        }
        expect(fehler, `${r} ${breite} ${dark}`).toEqual([]);
        await page.close();
      }
    }, 600000);
  }
});

describe("HF4 digzw · ③ chaque action principale fait ce qu'elle dit", () => {
  it("Übersicht : « Nächsten Bericht lesen · <Name> » ouvre ce Bericht dans Berichte", async () => {
    const { page } = await seite("cockpit");
    const label = await haupt(page).textContent();
    expect(label).toMatch(/^Nächsten Bericht lesen · /);
    const name = label.split(" · ")[1];
    await haupt(page).click();
    await page.waitForSelector('[data-panel="lesen"]');
    expect(await page.locator('[data-panel="lesen"]').textContent()).toContain(name);
    await page.close();
  }, 120000);
  it("Übersicht : le repli « Prüfungen ohne Befund » s'ouvre et montre les tuiles", async () => {
    const { page } = await seite("cockpit");
    const k = page.locator('[data-anker="digzw.ruhig"]');
    await k.waitFor({ timeout: 30000 });
    expect(await k.textContent()).toMatch(/Prüfung(en)? ohne Befund · anzeigen/);
    await k.click();
    await page.waitForSelector('[data-anker="tagesbericht.ungedeckt.kachel"], [data-anker="tagesbericht.fristen.woche"]');
    expect(await k.textContent()).toBe("Einklappen");
    await page.close();
  }, 120000);
  it("Übersicht : « Signale im Stamm bearbeiten » ouvre les Einstellungen, Signale dépliés", async () => {
    const { page } = await seite("cockpit");
    await page.getByRole("button", { name: "Signale im Stamm bearbeiten" }).click();
    await page.waitForSelector('[data-panel="stamm"]');
    expect(await page.locator('[data-anker="digzw.signale"]').textContent()).toBe("Einklappen");
    await page.close();
  }, 120000);
  it("Kalender : « Offene Berichte ansehen » ouvre l'onglet Offene Berichte", async () => {
    const { page } = await seite("kalender");
    expect(await haupt(page).textContent()).toBe("Offene Berichte ansehen");
    await haupt(page).click();
    await page.waitForSelector('[data-panel="stand"] [data-anker="digzw.lage.stand"]');
    await page.close();
  }, 120000);
  it("Berichte : « Lesen · <Name> » ouvre ce Bericht", async () => {
    const { page } = await seite("lesen");
    const label = await haupt(page).textContent();
    expect(label).toMatch(/^Lesen · /);
    await haupt(page).click();
    await page.waitForFunction((n) => !document.querySelector("[data-zw-lage]") && document.querySelector('[data-panel="lesen"]').textContent.includes(n), label.split(" · ")[1]);
    await page.close();
  }, 120000);
  it("Offene Berichte : « <Name> erinnern » met le focus sur « Erinnern » de la bonne ligne ; un clic ouvre l'aperçu", async () => {
    const { page } = await seite("stand");
    await page.waitForSelector('[data-anker="digzw.haupt"]');
    const label = await haupt(page).textContent();
    expect(label).toMatch(/ erinnern$/);
    await haupt(page).click();
    const a = await aktiv(page);
    expect(a.aktion).toBe("erinnern");
    expect(a.inLage).toBe(false);
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => /Über Team senden/.test(document.querySelector('[data-panel="stand"]').textContent));
    await page.close();
  }, 120000);
  it("Aufträge : « Neuen Auftrag schreiben » met le focus dans le titre du formulaire", async () => {
    const { page } = await seite("auftraege");
    await page.waitForSelector('[data-anker="digzw.haupt"]');
    await haupt(page).click();
    const a = await aktiv(page);
    expect(a.tag).toBe("INPUT");
    expect(a.inLage).toBe(false);
    await page.keyboard.type("Prüfung Kran");
    expect(await page.locator('[data-panel="auftraege"] input[value="Prüfung Kran"]').count()).toBe(1);
    await page.close();
  }, 120000);
  it("Vertretung : « Vertretung eintragen » met le focus sur le formulaire, hors Lage", async () => {
    const { page } = await seite("vertretung");
    await page.waitForSelector('[data-anker="digzw.haupt"]');
    await haupt(page).click();
    const a = await aktiv(page);
    expect(a.inLage).toBe(false);
    expect(a.tag).toBe("BUTTON");
    await page.close();
  }, 120000);
  it("Lernen : « Ersten Vorschlag prüfen » met le focus sur le premier Vorschlag", async () => {
    const { page } = await seite("vorschlaege");
    await page.waitForSelector('[data-anker="digzw.haupt"]');
    await haupt(page).click();
    const a = await aktiv(page);
    expect(a.inLage).toBe(false);
    expect(a.text).toMatch(/Als (Aufgabe|Thema) übernehmen/);
    await page.close();
  }, 120000);
  it("Einstellungen : « Neue Funktion anlegen » met le focus dans le champ « Neue Funktion »", async () => {
    const { page } = await seite("stamm");
    await page.waitForSelector('[data-anker="digzw.haupt"]');
    await haupt(page).click();
    const a = await aktiv(page);
    expect(a.tag).toBe("INPUT");
    expect(a.inLage).toBe(false);
    await page.close();
  }, 120000);
  it("Abläufe : le contenu expert du Netz (Das Netz lernt, Was wäre, wenn?) est replié, et s'ouvre d'UN geste", async () => {
    const { page } = await seite("ablauf");
    const auf = page.locator('[data-anker="digzw.experten.auf"]');
    await auf.waitFor({ timeout: 30000 });
    const vorher = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(await page.locator('[data-panel="ablauf"]').textContent()).not.toContain("Das Netz lernt ");
    await auf.click();
    await page.waitForFunction(() => /Was wäre, wenn/.test(document.querySelector('[data-panel="ablauf"]').textContent) && !document.querySelector('[data-anker="digzw.experten.auf"]'));
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(vorher);
    await page.close();
  }, 120000);
  it("Abläufe : « Zu den Entscheidungen » met le focus sur « Ja, machen » de la première carte", async () => {
    const { page } = await seite("ablauf");
    await page.waitForSelector('[data-anker="digzw.haupt"]');
    expect(await page.locator(".zp-titel").first().textContent()).toMatch(/Entscheidung(en)? (wartet|warten) auf dich/);
    expect(await page.locator('[data-cockpit="status"]').count()).toBe(0);
    await haupt(page).click();
    const a = await aktiv(page);
    expect(a.inLage).toBe(false);
    expect(a.text).toMatch(/Ja, machen/);
    await page.close();
  }, 120000);
});
