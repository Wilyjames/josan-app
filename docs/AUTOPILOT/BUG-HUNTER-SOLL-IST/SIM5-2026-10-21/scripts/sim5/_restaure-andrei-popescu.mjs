// URGENCE : restaurer Andrei Popescu (vrai salarie) a l'etat trouve --
// le creneau S034 precedent a reellement confirme "Di 06:00-18:00 ·
// VT2609-B02 Mannheim" en ENTSCHIEDEN (1). Retrait via "Ruckgaengig"
// (bestaetigung.rueck-zuruecknehmen) avec motif, pour revenir a "2 offen".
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
    await c.page.waitForTimeout(1500);

    const entschiedenAndrei = c.page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: "Andrei Popescu" }).first();
    r.ligne_trouvee = await entschiedenAndrei.count().then((n) => n > 0).catch(() => false);
    if (!r.ligne_trouvee) {
      r.verdict = "Ligne Andrei Popescu introuvable dans Entschieden -- peut-etre deja restauree ou etat different, aucun geste tente.";
      console.log(r.verdict);
    } else {
      r.texte_avant_retrait = await entschiedenAndrei.innerText().catch(() => null);
      const retirer = entschiedenAndrei.locator('[data-anker="bestaetigung.rueck-zuruecknehmen"]');
      r.bouton_visible = await retirer.count().then((n) => n > 0).catch(() => false);
      if (r.bouton_visible) {
        await retirer.click();
        await c.page.waitForTimeout(600);
        const motifBox = c.page.locator('.frage-box');
        r.boite_motif_ouverte = await motifBox.count().then((n) => n > 0).catch(() => false);
        if (r.boite_motif_ouverte) {
          await motifBox.locator('textarea, input').first().fill("SIM5 S1-bureau : restauration apres mesure S034 (erreur de ma part, employe reel pas un sujet de test)");
          const okBtn = motifBox.getByRole("button", { name: /rückgängig machen|^Ja,/i }).first();
          await okBtn.click({ timeout: 10000 });
          await c.page.waitForTimeout(1000);
        }
        await c.page.screenshot({ path: join(DIR, "URGENCE-apres-restauration.png"), fullPage: true }).catch(() => {});

        // Reverification
        const compteurApres = await c.page.getByText(/Schicht nicht bestätigt/).locator("..").innerText().catch(() => null);
        r.compteur_apres = compteurApres;
        const ligneAndrei = c.page.locator(".ub-row", { hasText: "Andrei Popescu" });
        r.andrei_ligne_apres = await ligneAndrei.count().then((n) => n > 0).catch(() => false)
          ? await ligneAndrei.first().innerText().catch(() => null)
          : null;
        const entschiedenHeader = c.page.getByText(/ENTSCHIEDEN \(\d+\)/i);
        r.entschieden_header_apres = await entschiedenHeader.first().innerText().catch(() => null);
        r.verdict = (r.andrei_ligne_apres || "").includes("2 offen")
          ? "RESTAURE : Andrei Popescu est revenu a '2 offen', comme a l'etat trouve avant mon geste de mesure."
          : "A VERIFIER MANUELLEMENT : voir andrei_ligne_apres et la capture ci-dessus.";
      } else {
        r.verdict = "Bouton Ruckgaengig introuvable sur la ligne Andrei Popescu -- a signaler, geste manuel peut-etre necessaire.";
      }
    }
    console.log("VERDICT:", r.verdict);
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `URGENCE-restauration-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
