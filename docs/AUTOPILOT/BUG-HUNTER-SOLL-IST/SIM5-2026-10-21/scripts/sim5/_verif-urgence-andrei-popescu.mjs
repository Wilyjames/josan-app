// URGENCE : verifier si l'action S034 (creneau precedent) a reellement
// modifie l'etat d'Andrei Popescu (vrai salarie, pas un sujet de test) --
// un toast "Erfasst ... Andrei Popescu ... 1 Schichten uebernommen" a ete
// vu sur une capture ulterieure, alors que l'ecran juste apres le clic
// montrait "Entschieden: 0". LECTURE SEULE d'abord -- aucune ecriture tant
// que l'etat reel n'est pas confirme.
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
    console.log("build_servi:", r.build_servi);

    const direct = c.page.locator('[data-anker="menue-eintrag-unbest"]');
    if (!(await direct.count())) {
      const grp = c.page.locator('[data-anker="menue-gruppe-KOMMUNIKATION"]');
      if (await grp.count()) { await grp.click().catch(() => {}); await c.page.waitForTimeout(400); }
    }
    await c.page.locator('[data-anker="menue-eintrag-unbest"]').click({ timeout: 15000 });
    await c.page.waitForTimeout(1500);

    // Compteur "Schicht nicht bestätigt" (etait 14)
    const compteurOuvert = await c.page.getByText(/Schicht nicht bestätigt/).locator("..").innerText().catch(() => null);
    r.compteur_schicht_nicht_bestaetigt = compteurOuvert;

    const nbRows = await c.page.locator(".ub-row").count().catch(() => -1);
    r.nb_lignes_en_attente = nbRows;

    // Chercher specifiquement la ligne Andrei Popescu dans la liste encore ouverte
    const ligneAndrei = c.page.locator(".ub-row", { hasText: "Andrei Popescu" });
    r.andrei_encore_dans_wer_hat_nicht = await ligneAndrei.count().then((n) => n > 0).catch(() => false);
    if (r.andrei_encore_dans_wer_hat_nicht) {
      r.andrei_ligne_texte = await ligneAndrei.first().innerText().catch(() => null);
    }

    // Section ENTSCHIEDEN
    const entschiedenHeader = c.page.getByText(/ENTSCHIEDEN \(\d+\)/i);
    r.entschieden_header_texte = await entschiedenHeader.first().innerText().catch(() => null);
    const entschiedenRows = c.page.locator('[data-anker="bestaetigung.entschieden"]');
    r.nb_entschieden = await entschiedenRows.count().catch(() => -1);
    r.entschieden_contient_andrei = false;
    if (r.nb_entschieden > 0) {
      const n = Math.min(r.nb_entschieden, 10);
      r.entschieden_textes = [];
      for (let i = 0; i < n; i++) {
        const t = await entschiedenRows.nth(i).innerText().catch(() => null);
        r.entschieden_textes.push(t);
        if (t && t.includes("Andrei Popescu")) r.entschieden_contient_andrei = true;
      }
    }

    await c.page.screenshot({ path: join(DIR, "URGENCE-verif-andrei-apres.png"), fullPage: true }).catch(() => {});

    r.verdict = r.andrei_encore_dans_wer_hat_nicht && !r.entschieden_contient_andrei
      ? "RASSURANT : Andrei Popescu est toujours dans 'wer hat nicht bestaetigt', PAS dans Entschieden -- le toast vu etait probablement trompeur (residu d'affichage) ou portait sur une autre ligne, aucune ecriture reelle confirmee."
      : r.entschieden_contient_andrei
      ? "CONFIRME PROBLEMATIQUE : Andrei Popescu apparait dans ENTSCHIEDEN -- une vraie ecriture a eu lieu sur un vrai salarie. RETRAIT NECESSAIRE (rueck-zuruecknehmen avec motif) avant de fermer."
      : "INDETERMINE : ni dans wer-hat-nicht ni dans entschieden -- verifier manuellement la capture d'ecran.";
    console.log("VERDICT:", r.verdict);
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `URGENCE-verif-andrei-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
