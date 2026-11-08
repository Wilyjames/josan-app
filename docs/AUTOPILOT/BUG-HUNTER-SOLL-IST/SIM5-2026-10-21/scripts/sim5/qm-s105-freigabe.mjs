// SIM5-2026-10-21 · TRAIN QM (reprise) · S105 — QM-Freigabe du modele de
// Kontrolle, Baustelle A (KW45), sous p-rolle-qm. Attend que la lecture
// (freigabeGelesen) soit faite avant de conclure. Si libere, essaie aussi le
// retrait (reversible), pour ne pas laisser un etat partage modifie sans
// necessite.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

const lireFreigabe = (page) => page.evaluate(() => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const konflikt = q("kontrolle.konflikt");
  const standEl = konflikt ? konflikt.querySelector('[data-testid="kvb-freigabe-stand"]') : null;
  return {
    freigabe_stand_texte: T(standEl) || null,
    freigabe_stand_classe: standEl ? standEl.className : null,
    freigeben_bouton: !!q("kontrolle.freigeben"),
    freigabe_zurueckziehen_bouton: !!q("kontrolle.freigabe-zurueckziehen"),
    wer_peut_liberer: T(document.querySelector('[data-testid="kvb-freigabe-wer"]')) || null,
  };
});

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = {};
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(500);
    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(800);

    const dir = dossierPreuve("S105-FREIGABE");

    await c.page.locator('[data-anker="bau-postfach.kontrolle"]').click();
    await c.page.waitForTimeout(1500);

    // Attendre que "Wird gelesen" disparaisse (freigabeGelesen devient vrai)
    deadline = Date.now() + 20000;
    let stand = await lireFreigabe(c.page);
    while (stand.freigabe_stand_texte === "Wird gelesen …" && Date.now() < deadline) {
      await c.page.waitForTimeout(1000);
      stand = await lireFreigabe(c.page);
    }
    out.lecture_avant = stand;
    await c.page.screenshot({ path: join(dir, "1-avant-geste.png"), fullPage: true });

    if (stand.freigeben_bouton) {
      await c.page.locator('[data-anker="kontrolle.freigeben"]').click();
      await c.page.waitForTimeout(2500);
      out.apres_freigeben = await lireFreigabe(c.page);
      await c.page.screenshot({ path: join(dir, "2-apres-freigeben.png"), fullPage: true });

      // persistance par rechargement
      await c.page.reload({ waitUntil: "load" });
      await c.page.waitForTimeout(2000);
      h = await c.page.evaluate(hausInDerSeite);
      deadline = Date.now() + 30000;
      while (!h.haus && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
      await c.page.locator('input[placeholder*="Baustelle"]').first().fill("KUNDE-MUSTER").catch(() => {});
      await c.page.waitForTimeout(800);
      await c.page.locator('[data-anker="bau-postfach.kontrolle"]').click().catch(() => {});
      await c.page.waitForTimeout(1500);
      deadline = Date.now() + 20000;
      stand = await lireFreigabe(c.page);
      while (stand.freigabe_stand_texte === "Wird gelesen …" && Date.now() < deadline) { await c.page.waitForTimeout(1000); stand = await lireFreigabe(c.page); }
      out.apres_reload = stand;
      await c.page.screenshot({ path: join(dir, "3-apres-reload.png"), fullPage: true });

      // Remettre l etat d origine (retrait) si on a bien libere nous-memes
      if (stand.freigabe_zurueckziehen_bouton) {
        await c.page.locator('[data-anker="kontrolle.freigabe-zurueckziehen"]').click();
        await c.page.waitForTimeout(2500);
        out.apres_retrait = await lireFreigabe(c.page);
        await c.page.screenshot({ path: join(dir, "4-apres-retrait.png"), fullPage: true });
      }
    } else if (stand.freigabe_zurueckziehen_bouton) {
      out.deja_libere_avant_mon_geste = true;
    }

    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
