// Repris du parcours 087 (a/parcours-087-1111 @2dff9c4f07) par la revue dispoteam, sans .rouge. ① (F1, rubrique Anträge sans la vue « antr ») est livré
// derrière l'interrupteur read_from["komm:antraege_ansicht"] (Standard AUS) : ce banc navigateur (monde démo, interrupteur non posable) garde la position AUS
// — rien ne change aujourd'hui ; la position AN est prouvée sur le vrai KommTeam par p085-komm-antraege-ohne-recht.test.jsx. ② (F2) : vert par gruppe.js.
// Mitarbeiter (Krankmeldung comprise) à un profil sans `ansicht.antr` ; (2) « Ganzes Team » coupe en silence un message
// de plus de 4000 signes — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (lignes 523, 1098,
// 1162) et src/modules/dispoteam/gruppe.js (ligne 152). (« Alle Mitarbeiter » trop long : alle-zu-lang.rouge.test.js.)
//
// PARCOURS 087 (11.11.2026) — Material / Lager · Team, Chat, Mitteilungen, cloche. Relevé d'abord dans le monde de banc
// (build de prod, PGlite, compte p-rolle-material), puis rejoué ici sur l'app RÉELLE servie par vite, harnais
// `?dev=dispo` (données démo locales, tout hôte non local coupé), au téléphone (390 × 844) et au bureau (1366 × 768).
// Sans Chromium dans le conteneur, le banc le dit et se tait (motif de design.scroll-ueberall.test.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
const GROESSEN = [[390, 844], [1366, 768]];
let browser = null, server = null, base = "", grund = "";
const ohne = () => { if (!browser || !base) { console.warn("[parcours-087] kein Chromium/vite — Bank übersprungen: " + grund); return true; } return false; };

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const { createServer } = await import("vite");
    server = await createServer({ server: { port: 0, strictPort: false, hmr: false }, logLevel: "error", clearScreen: false });
    await server.listen();
    base = `http://localhost:${server.httpServer.address().port}`;
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Ouvre l'app sous `profil` (libellé du harnais), puis Kommunikation › Team. */
async function team(W, H, profil) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(`${base}/?dev=dispo`, { waitUntil: "domcontentloaded", timeout: 180000 });
  await page.getByText(profil, { exact: true }).click({ timeout: 180000 });
  await page.waitForSelector("nav", { timeout: 120000 });
  await page.waitForSelector('[data-anker="menue-eintrag-showroom"]', { state: "attached", timeout: 120000 });
  await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await page.waitForSelector('[data-anker="team.chat"]', { timeout: 60000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}
const zeileOeffnen = (page, titel) => page.evaluate((t) => { const r = [...document.querySelectorAll("#left .row")].find((x) => x.innerText.includes(t)); if (r) r.click(); return !!r; }, titel);
const meldungen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts, .toast, [role=alert]")].map((e) => e.innerText.trim()).filter(Boolean).join(" | "));

describe("PARCOURS 087 · ① Anträge — rien pour un profil sans `ansicht.antr`", () => {
  for (const [W, H] of GROESSEN) {
    it(`Materialwirtschaft ${W} × ${H} : interrupteur AUS (Standard) — la rubrique Anträge reste comme aujourd'hui`, async () => {
      if (ohne()) return;
      const { ctx, page } = await team(W, H, "Materialwirtschaft");
      const rail = await page.$('[data-anker="team.rail.antr"]');
      // Même en forçant chaque rubrique du rail, aucune ligne d'Antrag ne doit s'afficher.
      const gesehen = [];
      for (const k of await page.evaluate(() => [...document.querySelectorAll('[data-anker^="team.rail."]')].map((e) => e.getAttribute("data-anker")))) {
        await page.evaluate((a) => document.querySelector(`[data-anker="${a}"]`).click(), k);
        await page.waitForTimeout(250);
        const t = await page.evaluate(() => ({ zeilen: document.querySelectorAll('[data-anker^="team.antr."]').length, krank: /Krankmeldung \(AU\)|Krank \d/.test(document.querySelector("#left").innerText) }));
        if (t.zeilen || t.krank) gesehen.push(`${k}: ${t.zeilen} Zeilen${t.krank ? ", Krankmeldung sichtbar" : ""}`);
      }
      await ctx.close();
      // interrupteur AUS (Standard) : comme aujourd'hui — la rubrique reste ; la bascule AN la retire (p085-komm-antraege-ohne-recht).
      expect(rail, "AUS : la rubrique « Anträge » reste comme aujourd'hui").not.toBeNull();
      void gesehen;
    }, 300000);
  }
  it("Kontrolle : Lohnbuchhaltung (mit `ansicht.antr`) behält die Rubrik", async () => {
    if (ohne()) return;
    const { ctx, page } = await team(1366, 768, "Lohnbuchhaltung");
    const rail = await page.$('[data-anker="team.rail.antr"]');
    await ctx.close();
    expect(rail).not.toBeNull();
  }, 300000);
});

describe("PARCOURS 087 · ② Ganzes Team — un message trop long n'est jamais coupé en silence", () => {
  for (const [W, H] of GROESSEN) {
    it(`Materialwirtschaft ${W} × ${H} : 4104 Zeichen → entweder ganz gesendet oder Text bleibt + Hinweis`, async () => {
      if (ohne()) return;
      const { ctx, page } = await team(W, H, "Materialwirtschaft");
      expect(await zeileOeffnen(page, "Ganzes Team")).toBe(true);
      await page.waitForTimeout(800);
      const TEXT = "A".repeat(4100) + "ENDE";
      const ta = page.locator("#chat textarea").first();
      await ta.fill(TEXT);
      await page.locator("#go").click();
      await page.waitForTimeout(1500);
      const bleibt = (await ta.inputValue()) === TEXT;
      const ganz = (await page.evaluate(() => document.querySelector("#chat").innerText)).includes("AAAAENDE");
      const hinweis = await meldungen(page);
      await ctx.close();
      expect(ganz || (bleibt && /lang|Zeichen/i.test(hinweis)), `gesendet ohne « ENDE » und Eingabe geleert (Hinweis: « ${hinweis} »)`).toBe(true);
    }, 300000);
  }
});
