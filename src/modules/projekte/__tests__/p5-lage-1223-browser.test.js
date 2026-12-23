// P5-MAIL-LN (23.12.2026) — « Stand des Versands » dans le vrai écran (scène projekt-detail-lnversand, faux Graph, aucun réseau),
// 390 et 1440 : rien n'est parti et pourquoi ; « Öffnen » mène au bon onglet du bon projet ; le oui seulement sous la liste
// ouverte, avec exactement cette liste ; panne ≠ droit refusé. CAPTURES=<dossier> : écrit les images.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/projekt-detail-lnversand.html";
let server, browser, basis; const fremd = [];
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(width, frage, theme = "light") {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(`${basis}${SEITE}?theme=${theme}${frage}`);
  await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
  await page.waitForSelector("[data-anker='ln-versand.lage']", { timeout: 60000 });
  return page;
}
const bild = async (page, name) => { if (process.env.CAPTURES) await page.locator("section.lnv").screenshot({ path: path.join(process.env.CAPTURES, `${name}.png`) }); };
const mass = (page) => page.evaluate(() => ({ breit: document.documentElement.scrollWidth - innerWidth,
  klein: [...document.querySelectorAll("[data-anker='ln-versand.lage'] button")].filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => b.textContent) }));

describe("Stand des Versands", () => {
  for (const width of [390, 1440]) {
    it(`${width} : rien n'est parti, pourquoi, où le régler`, async () => {
      const page = await oeffnen(width, "", width === 390 ? "dark" : "light");
      const lage = page.locator("[data-anker='ln-versand.lage']"); const t = await lage.innerText();
      for (const x of ["Bisher wurde kein LN per E-Mail gesendet.", "nichts gesendet: wartet auf eine Bestätigung", "Keine Empfänger eingetragen.", "3 LN sind noch nicht freigegeben.", "Wo: LN-Management › Postfach › Projekte", "Es fehlt etwas"]) expect(t).toContain(x);
      await lage.getByRole("button", { name: /Liste ansehen/ }).click();
      expect(await lage.locator("[data-anker='ln-versand.bestaetigen']").count()).toBe(0);     // incomplet : pas de oui
      expect(await mass(page)).toEqual({ breit: 0, klein: [] });
      await bild(page, `lage-fehlt-${width}`);
      await lage.getByRole("button", { name: "Öffnen: Empfänger" }).click();
      expect(await page.locator(".lnv .pa2-reit-an").innerText()).toMatch(/Empfänger/i);
      await page.close();
    }, 180000);
    it(`${width} : le oui sous la liste ouverte, avec cette liste`, async () => {
      const page = await oeffnen(width, "&lage=bereit&weg=1"); const lage = page.locator("[data-anker='ln-versand.lage']");
      expect(await lage.locator("[data-anker='ln-versand.bestaetigen']").count()).toBe(0);
      await lage.getByRole("button", { name: /Liste ansehen/ }).click();
      const t = await lage.innerText();
      for (const x of ["K-2026-0001 (14.12.)", "bauueberwachung@example.com", "Danach gehen sie am nächsten Termin raus: 28.12. 08:00.", "Neu bestätigen, weil Empfänger (An) geändert wurde.",
        "Absender: z1@example.com · Vertretung: z2@example.com", "Ja für diese Woche: nur die LN dieser Liste gehen raus.", "Ja, auch künftig: auch jeder spätere freigegebene LN dieses Projekts geht ohne neue Frage raus."]) expect(t).toContain(x);
      expect(await mass(page)).toEqual({ breit: 0, klein: [] });
      await bild(page, `lage-ja-${width}`);
      await lage.locator("[data-anker='ln-versand.bestaetigen']").click();
      await page.waitForFunction(() => window.__rufe.some((r) => r.aktion === "bestaetigen"));
      await lage.locator("[data-anker='ln-versand.bestaetigen-immer']").click();
      await page.waitForFunction(() => window.__rufe.some((r) => r.art === "immer"));
      const rufe = await page.evaluate(() => window.__rufe.filter((r) => r.aktion !== "lage"));
      expect(rufe).toEqual(["einmal", "immer"].map((art) => ({ aktion: "bestaetigen", projekt_key: "p-muster", art, gesehen: ["a:1", "b:1"], stand: "banc" })));
      await page.close();
    }, 180000);
  }
  it("390 : le LN qui bloque est nommé, s'ouvre, se numérote ; le projet s'ouvre sur son LN-Buchstabe", async () => {
    const page = await oeffnen(390, "&lage=nummer"); const lage = page.locator("[data-anker='ln-versand.lage']");
    expect(await mass(page)).toEqual({ breit: 0, klein: [] });
    await bild(page, "lage-nummer-390");
    await lage.getByRole("button", { name: "Öffnen: LN ohne Nummer (16.12.)" }).click();
    expect(await page.evaluate(() => window.__phaseC())).toMatchObject({ dokumentId: "dok-x" });
    await lage.getByRole("button", { name: "Nummer ziehen" }).click();
    await page.waitForSelector("[data-anker='ln-versand.lage'] [role=alert]");                 // LN inventé, absent : la raison s'affiche
    expect(await lage.locator("[role=alert]").innerText()).toContain("nicht mehr im Bestand");
    await lage.getByRole("button", { name: "Öffnen: Projekt, LN-Buchstabe" }).click();
    await page.waitForSelector(".pj-ln-buchst", { timeout: 30000 });
    await page.close();
  }, 180000);
  it("panne et droit refusé : deux phrases, jamais « keine LN »", async () => {
    for (const [f, satz] of [["netz", "Welche LN warten, konnte gerade nicht gelesen werden."], ["recht", "Den Stand der LN darf dieses Profil nicht lesen."]]) {
      const page = await oeffnen(390, `&lage=${f}`); const t = await page.locator("[data-anker='ln-versand.lage']").innerText();
      expect(t).toContain(satz); expect(t).not.toMatch(/keinen digitalen LN|Bestätigung/);
      if (f === "netz") await bild(page, "lage-netz-390");
      await page.close();
    }
    expect(fremd).toEqual([]);
  }, 180000);
});
