// VERT au gel e0744362ca : la règle est posée dans StammdatenSchirm.jsx l.211/323.
// (14.11.2026, M4.SOCLE-RESEAU, item P029-3 — commentaire seul, aucune assertion touchée.)
//
// CE BANC N'EST PLUS « ROUGE VOULU ». Le défaut qu'il décrit — Verwaltung & System ›
// Stammdaten › Mitarbeiter, profil Einsatzleiter : le champ « Name » éditable,
// « Bertil Bornemann » → « Bertil Bornemann-Test », le serveur REFUSE le renommage
// (rpc mitarbeiter_umbenennen → 403 « Namen ändert, wer die Personalakte pflegt ») et le
// nouveau nom reste pourtant dans app:stammdaten et dans les semaines du plan
// (wocheUmbenennen), pendant que les heures, Bestätigungen et Durchführung gardent
// l'ancien : la personne coupée en deux — est CORRIGÉ au gel, et ce banc le prouve
// (joué en entier le 14.11 sur m4/t41-socle-1114 : 1/1 vert).
//
// L'ancien en-tête envoyait à src/legacy/App.jsx l.18516 et l.3050. Ces deux adresses
// ne valent plus : App.jsx n'a plus de `function Stammdaten`, l'écran a été EXTRAIT dans
// src/modules/stammdaten/StammdatenSchirm.jsx. La règle y vit maintenant à quatre
// endroits : `personalaktenDarf` (l.211), la garde de `upd` (l.323 : un nom ne s'écrit
// que sous `personalaktenDarf`), le champ Name (l.1134) et le bouton « × » (l.1176), tous
// deux `disabled={!maDarf||!personalaktenDarf}` ; le juge est `darfPersonalakte` =
// darfSchreiben("verwaltung") (modules/stammdaten/stammSchirm.js l.20), le même que le
// serveur. Seule la part restée dans App.jsx (`mitarbeiterUmbenennen`, l.3050) y est déjà
// sous sa forme corrigée : rien n'est écrit avant que le serveur ait tranché.
//
// POURQUOI CE COMMENTAIRE COMPTE : un en-tête qui annonce un rouge voulu alors que le
// banc est vert fait croire à un défaut ouvert (règle des rouges, §2) et invite à
// « corriger » ce qui marche déjà.
// PARCOURS 029 (Einsatzleiter), 11.11.2026. Navigateur LOCAL (vite + PGlite), données inventées. ~60 s.
import { describe, it, expect } from "vitest";
import { chromium } from "playwright";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { viteStarten, anmelden } from "../../../scripts/r354/_harness.mjs";

describe("parcours 029 · Stammdaten : renommer sans le droit de la Personalakte", () => {
  it("un renommage refusé par le serveur ne laisse pas le nouveau nom dans app:stammdaten", async () => {
    const { db } = await weltBauen({});
    const vite = await viteStarten();
    const browser = await chromium.launch();
    try {
      const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
      const { page, ruhig, fehler } = await anmelden(browser, db, vite.port, konto, KONTEN, { width: 1366, height: 768 });
      await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
      await page.locator("[data-view='stamm']").first().click(); await ruhig();
      const felder = page.locator("main table input");
      const idx = await felder.evaluateAll((a) => a.findIndex((i) => i.value === "Bertil Bornemann"));
      expect(idx).toBeGreaterThanOrEqual(0);
      const feld = felder.nth(idx);
      const editierbar = !(await feld.isDisabled()) && !(await feld.evaluate((i) => i.readOnly));
      if (editierbar) {
        await feld.click(); await feld.fill("Bertil Bornemann-Test"); await page.keyboard.press("Tab");
        await page.waitForTimeout(4000); await ruhig();
      }
      const roh = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value;
      const sd = typeof roh === "string" ? JSON.parse(roh) : roh;
      const namen = sd.mitarbeiter.map((m) => m.name);
      // le serveur refuse ce renommage à l'Einsatzleitung (schreiben.verwaltung) : le registre ne doit pas changer
      expect(fehler.filter((f) => /mitarbeiter_umbenennen/.test(f)).length === 0 || !namen.includes("Bertil Bornemann-Test")).toBe(true);
      expect(namen).toContain("Bertil Bornemann");
      expect(namen).not.toContain("Bertil Bornemann-Test");
    } finally {
      await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
    }
  }, 240000);
});
