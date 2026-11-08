// SIM5-2026-10-21 · TRAIN QM (reprise) · S105 (Kontrolle vorbereiten),
// S106 (QM-Freigabe), S107 (retour papier) — Baustelle A (KW45, Mo 02.11.26),
// sous p-rolle-qm. Lecture complete + un geste d ecriture (Vorbereiten),
// capture, rechargement pour verifier la persistance.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

const lireKontrolle = (page) => page.evaluate(() => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  return {
    schirm: !!q("kontrolle.schirm"),
    konflikt: T(q("kontrolle.konflikt")) || null,
    freigabe_zone: T(q("kontrolle.freigabe")) || null,
    freigeben_bouton: !!q("kontrolle.freigeben"),
    freigabe_zurueckziehen_bouton: !!q("kontrolle.freigabe-zurueckziehen"),
    umfang: T(q("kontrolle.umfang")) || null,
    tage: T(q("kontrolle.tage")) || null,
    manko_texte: T(q("kontrolle.manko")) || null,
    vorbereiten_bouton: !!q("kontrolle.vorbereiten"),
    vorbereiten_texte: T(q("kontrolle.vorbereiten")) || null,
    dokument_zone: T(q("kontrolle.dokument")) || null,
    body_extrait: document.body.innerText.slice(0, 2500),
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

    const dir = dossierPreuve("S105-S107-JOUE");

    await c.page.locator('[data-anker="bau-postfach.kontrolle"]').click();
    await c.page.waitForTimeout(2500);
    out.lecture_initiale = await lireKontrolle(c.page);
    await c.page.screenshot({ path: join(dir, "1-kontrolle-ouverte.png"), fullPage: true });

    // S105 : cliquer Vorbereiten si present et non disabled
    const vb = c.page.locator('[data-anker="kontrolle.vorbereiten"]');
    out.vorbereiten_present = await vb.count();
    out.vorbereiten_disabled = await vb.isDisabled().catch(() => null);
    if (out.vorbereiten_present && !out.vorbereiten_disabled) {
      await vb.click();
      await c.page.waitForTimeout(3000);
      out.apres_vorbereiten = await lireKontrolle(c.page);
      await c.page.screenshot({ path: join(dir, "2-apres-vorbereiten.png"), fullPage: true });
    }

    // Rechargement complet : persistance
    await c.page.reload({ waitUntil: "load" });
    await c.page.waitForTimeout(2500);
    h = await c.page.evaluate(hausInDerSeite);
    deadline = Date.now() + 30000;
    while (!h.haus && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.locator('input[placeholder*="Baustelle"]').first().fill("KUNDE-MUSTER").catch(() => {});
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="bau-postfach.kontrolle"]').click().catch(() => {});
    await c.page.waitForTimeout(2500);
    out.apres_reload = await lireKontrolle(c.page);
    await c.page.screenshot({ path: join(dir, "3-apres-reload.png"), fullPage: true });

    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
