// P029-3b — le bouton « × » (retirer un Mitarbeiter) pour l'Einsatzleitung. Poste A.q-p029, 11.11.2026.
//
// Question posée par A.chef-qualite : le Lot C (477154e540, P019-F2) ferme « × » à qui n'a pas `schreiben.verwaltung`.
// Sur la candidate du train 30, profil Einsatzleiter, le SERVEUR accepte-t-il ou refuse-t-il ce retrait ?
//   - s'il le REFUSE déjà : l'écran offrait un geste impossible, le Lot C l'aligne (décision n° 10) ;
//   - s'il l'ACCEPTE : le Lot C retire un droit → interrupteur AUS (PROTOCOLE §5).
//
// Le banc va jusqu'au bout du geste (× → « LÖSCHEN » → « OK, löschen ») et exige la règle de la décision n° 10 :
// « l'écran s'aligne sur le serveur » — ce que l'écran offre, le serveur le tient :
//   ou bien le bouton est inerte et RIEN ne change, ou bien le retrait est fait EN ENTIER sans aucun refus (4xx).
// Rouge = geste offert puis refusé, ou retrait à moitié écrit. Le constat complet est écrit dans P029_3B_OUT (JSON)
// pour que le rapport dise lequel des cas s'est produit.
// Navigateur LOCAL (vite + PGlite + Chromium), données inventées, aucun réseau hors 127.0.0.1. À jouer SEUL.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { chromium } from "playwright";
import { weltBauen, KONTEN } from "../../scripts/r33/boot-bank/welt.mjs";
import { viteStarten, anmelden } from "../../scripts/r354/_harness.mjs";

const WER = "Bertil Bornemann";

async function lage(db) {
  const roh = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value;
  const sd = typeof roh === "string" ? JSON.parse(roh) : roh;
  const tabellen = (await db.query(
    "select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1")).rows.map((r) => r.table_name);
  const zeilen = {};
  for (const t of ["schicht_zeilen"].filter((x) => tabellen.includes(x)))
    zeilen[t] = Number((await db.query(`select count(*)::int as n from public."${t}" x where x::text like $1`, ["%" + WER + "%"])).rows[0].n);
  return { imRegister: sd.mitarbeiter.some((m) => m && m.name === WER), koepfe: sd.mitarbeiter.length, zeilen };
}

describe("P029-3b · Stammdaten › Mitarbeiter : « × » pour l'Einsatzleitung — l'écran n'offre que ce que le serveur tient", () => {
  it("retirer un Mitarbeiter, profil Einsatzleiter : inerte et rien ne change, ou fait en entier sans refus", async () => {
    const { db } = await weltBauen({});
    const vite = await viteStarten();
    const browser = await chromium.launch();
    try {
      const vorher = await lage(db);
      expect(vorher.imRegister, "témoin : la personne est au registre").toBe(true);

      const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
      const { page, ruhig, fehler } = await anmelden(browser, db, vite.port, konto, KONTEN, { width: 1366, height: 768 });
      await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
      await page.locator("[data-view='stamm']").first().click(); await ruhig();

      const knopf = page.locator(`tr[data-ma='${WER}'] button.edp-del`).first();
      expect(await knopf.count(), "témoin : la ligne et son « × » sont à l'écran").toBe(1);
      const angeboten = !(await knopf.isDisabled());
      let toasts = [];
      if (angeboten) {
        await knopf.click();
        const dialog = page.locator(".frage-box");
        await dialog.locator("input.frage-voll").fill("LÖSCHEN");
        await dialog.locator("button.btn-prim").click();
        await page.waitForTimeout(6000); await ruhig();
        toasts = await page.evaluate(() => [...document.querySelectorAll(".toast,[role=status],[role=alert]")].map((e) => (e.textContent || "").trim().slice(0, 160)).filter(Boolean));
      }
      const nachher = await lage(db);
      const abgelehnt = fehler.filter((f) => /^4\d\d /.test(f));
      const befund = { angeboten, vorher, nachher, abgelehnt, toasts };
      if (process.env.P029_3B_OUT) fs.writeFileSync(process.env.P029_3B_OUT, JSON.stringify(befund, null, 1));

      if (!angeboten) {
        expect(nachher).toEqual(vorher);                       // inerte : rien ne change
      } else {
        expect({ abgelehnt, imRegister: nachher.imRegister, koepfe: nachher.koepfe })
          .toEqual({ abgelehnt: [], imRegister: false, koepfe: vorher.koepfe - 1 });   // offert : fait en entier, sans refus
      }
    } finally {
      await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
    }
  }, 300000);
});
