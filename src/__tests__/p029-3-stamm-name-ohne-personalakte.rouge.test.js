// BLOQUANT P029-3 (docs/PARCOURS-1111/029.md, parcours Einsatzleiter) — PREUVE PAR BANC, poste A.q-p029, 11.11.2026.
//
// La faute : Verwaltung & System › Stammdaten › Mitarbeiter, profil Einsatzleiter. Le champ « Name » est éditable ;
// « Bertil Bornemann » → « Bertil Bornemann-Test », Tab : le serveur REFUSE (rpc mitarbeiter_umbenennen, 403,
// `schreiben.verwaltung` exigé) mais le nouveau nom reste dans `app:stammdaten` et part dans les semaines du plan
// (`wocheUmbenennen` avant la réponse). Heures, Bestätigungen, Durchführung, Lohn gardent l'ancien nom : la personne
// est coupée en deux.
//
// Ce que ce banc exige (rouge tant que la faute existe) :
//   ① le registre `app:stammdaten` garde l'ancien nom et ne porte pas le nouveau ;
//   ② le nouveau nom n'est écrit NULLE PART dans la base (toutes les tables de `public`, semaines du plan comprises) ;
//   ③ l'écran ne lance pas un renommage que le serveur refuse (aucun 4xx sur mitarbeiter_umbenennen).
// Témoin : la ligne « Bertil Bornemann » est trouvée dans le tableau (sinon le banc ne prouverait rien).
//
// `.rouge` : rouge sur la candidate du train 30 (2a8b95bc09), vert avec le Lot C (477154e540, a/lot-c-sid-1111).
// Quand le Lot C est fondu, ce fichier perd son `.rouge` sans autre changement.
// Navigateur LOCAL (vite + PGlite + Chromium), données inventées, aucun réseau hors 127.0.0.1. ~60–90 s. À jouer SEUL.
import { describe, it, expect } from "vitest";
import { chromium } from "playwright";
import { weltBauen, KONTEN } from "../../scripts/r33/boot-bank/welt.mjs";
import { viteStarten, anmelden } from "../../scripts/r354/_harness.mjs";

const ALT = "Bertil Bornemann";
const NEU = "Bertil Bornemann-Test";

// Compte les lignes de chaque table de `public` dont le texte porte `nadel`.
async function fundstellen(db, nadel) {
  const tabellen = (await db.query(
    "select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1")).rows.map((r) => r.table_name);
  const treffer = {};
  for (const t of tabellen) {
    const n = Number((await db.query(`select count(*)::int as n from public."${t}" x where x::text like $1`, ["%" + nadel + "%"])).rows[0].n);
    if (n > 0) treffer[t] = n;
  }
  return treffer;
}

describe("P029-3 · Stammdaten › Mitarbeiter : l'Einsatzleitung ne renomme pas (le serveur refuse) et rien n'est écrit", () => {
  it("« Name » d'un Mitarbeiter, profil Einsatzleiter : ni registre, ni plan, ni appel refusé", async () => {
    const { db } = await weltBauen({});
    const vite = await viteStarten();
    const browser = await chromium.launch();
    try {
      const vorher = await fundstellen(db, NEU);
      expect(vorher).toEqual({});   // le monde de départ ne porte pas le nouveau nom

      const konto = KONTEN.find((k) => k.drole === "einsatzleiter");
      const { page, ruhig, fehler } = await anmelden(browser, db, vite.port, konto, KONTEN, { width: 1366, height: 768 });
      await page.waitForSelector("[data-view]", { timeout: 120000 }); await ruhig();
      await page.locator("[data-view='stamm']").first().click(); await ruhig();

      const felder = page.locator("main table input");
      const idx = await felder.evaluateAll((a, alt) => a.findIndex((i) => i.value === alt), ALT);
      expect(idx, "témoin : la ligne du Mitarbeiter est à l'écran").toBeGreaterThanOrEqual(0);
      const feld = felder.nth(idx);
      const editierbar = !(await feld.isDisabled()) && !(await feld.evaluate((i) => i.readOnly));
      if (editierbar) {
        await feld.click(); await feld.fill(NEU); await page.keyboard.press("Tab");
        await page.waitForTimeout(6000); await ruhig();
      }

      const roh = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value;
      const sd = typeof roh === "string" ? JSON.parse(roh) : roh;
      const namen = sd.mitarbeiter.map((m) => m.name);
      const nachher = await fundstellen(db, NEU);
      const abgelehnt = fehler.filter((f) => /mitarbeiter_umbenennen/.test(f));
      // Un seul constat, lisible d'un coup dans le rapport du banc.
      expect({ editierbar, altImRegister: namen.includes(ALT), neuImRegister: namen.includes(NEU), neuInDerBasis: nachher, abgelehnt })
        .toEqual({ editierbar: false, altImRegister: true, neuImRegister: false, neuInDerBasis: {}, abgelehnt: [] });
    } finally {
      await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
    }
  }, 300000);
});
