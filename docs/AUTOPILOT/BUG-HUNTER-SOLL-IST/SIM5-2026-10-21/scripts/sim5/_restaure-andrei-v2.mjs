// URGENCE v2 : retrait plus prudent, avec capture du dialogue avant clic
// pour voir les boutons reels, et verification stricte apres chaque etape.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("chap6-7-25-creneau-chefin");
mkdirSync(DIR, { recursive: true });

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/" });
  const r = { quand: new Date().toISOString() };
  try {
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);

    const direct = c.page.locator('[data-anker="menue-eintrag-unbest"]');
    if (!(await direct.count())) {
      const grp = c.page.locator('[data-anker="menue-gruppe-KOMMUNIKATION"]');
      if (await grp.count()) { await grp.click().catch(() => {}); await c.page.waitForTimeout(400); }
    }
    await c.page.locator('[data-anker="menue-eintrag-unbest"]').click({ timeout: 15000 });
    await c.page.waitForTimeout(2000);

    const entschiedenAndrei = c.page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: "Andrei Popescu" }).first();
    r.ligne_trouvee = await entschiedenAndrei.count().then((n) => n > 0).catch(() => false);
    if (!r.ligne_trouvee) { r.verdict = "DEJA RESTAUREE (ligne absente)"; }
    else {
      await entschiedenAndrei.scrollIntoViewIfNeeded().catch(() => {});
      await c.page.screenshot({ path: join(DIR, "URGENCE-v2-avant-clic-retrait.png"), fullPage: true }).catch(() => {});
      r.html_ligne_entschieden = await entschiedenAndrei.evaluate((el) => el.outerHTML).catch((e) => "ECHEC: " + e.message);
      const retirer = entschiedenAndrei.locator('[data-anker="bestaetigung.rueck-zuruecknehmen"]');
      r.nb_boutons_retirer = await retirer.count().catch(() => -1);
      await retirer.first().click({ timeout: 10000 });
      await c.page.waitForTimeout(1000);

      // Capturer AVANT toute saisie pour voir le dialogue reel.
      await c.page.screenshot({ path: join(DIR, "URGENCE-v2-dialogue-ouvert.png"), fullPage: true }).catch(() => {});
      const boutons = await c.page.locator('.frage-box button:visible').allInnerTexts().catch(() => []);
      r.boutons_vus = boutons;

      const champ = c.page.locator('.frage-box textarea, .frage-box input[type="text"]').first();
      if (await champ.count().then((n) => n > 0).catch(() => false)) {
        await champ.fill("SIM5 S1-bureau : restauration apres mesure S034 (erreur, employe reel)");
      }
      await c.page.waitForTimeout(300);
      await c.page.screenshot({ path: join(DIR, "URGENCE-v2-dialogue-rempli.png"), fullPage: true }).catch(() => {});

      // Cliquer le bouton par texte exact releve ci-dessus (priorite a "rückgängig")
      const cible = boutons.find((b) => /rückgängig/i.test(b)) || boutons.find((b) => /^ja/i.test(b));
      r.bouton_cible = cible;
      if (cible) {
        await c.page.locator('.frage-box button', { hasText: cible }).first().click({ timeout: 10000 });
        await c.page.waitForTimeout(1500);
      }
      await c.page.screenshot({ path: join(DIR, "URGENCE-v2-apres-clic.png"), fullPage: true }).catch(() => {});

      const entschiedenHeader = c.page.getByText(/ENTSCHIEDEN \(\d+\)/i);
      r.entschieden_header_apres = await entschiedenHeader.first().innerText().catch(() => null);
      const ligneAndrei = c.page.locator(".ub-row", { hasText: "Andrei Popescu" });
      r.andrei_ligne_apres = await ligneAndrei.count().then((n) => n > 0).catch(() => false)
        ? await ligneAndrei.first().innerText().catch(() => null) : null;
      r.verdict = (r.andrei_ligne_apres || "").includes("2 offen") ? "RESTAURE" : "TOUJOURS PAS RESTAURE";
    }
    console.log("VERDICT:", r.verdict);
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `URGENCE-v2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
