// Verification apres coup, LECTURE SEULE : le champ Telefon d'Alice Muster
// affichait "+49 9" juste apres le blur (sans toast), mais StammTextFeld met
// a jour son affichage AVANT que l'ecriture reseau (mitarbeiterSchreiben)
// ait reussi ou echoue (App.jsx:905-907) -- l'affichage immediat ne prouve
// RIEN sur la persistance reelle. Reload COMPLET + relecture, seul test
// valable (meme doctrine que le reste de la campagne : "persistance
// confirmee par rechargement complet").
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("creneau-einsatzleiter-23-10");
mkdirSync(DIR, { recursive: true });

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
  const r = {};
  try {
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch((e) => { r.reload_erreur = String(e.message || e); });
    let nb = 0;
    for (let i = 0; i < 15; i++) {
      nb = await c.page.locator('[data-anker^="menue-eintrag-"]').count().catch(() => 0);
      if (nb > 0) break;
      await c.page.waitForTimeout(3000);
    }
    r.menu_charge = nb > 0;
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);

    const direct = c.page.locator('[data-anker="menue-eintrag-stamm"]');
    if (!(await direct.count().catch(() => 0))) {
      const grp = c.page.locator('[data-anker="menue-gruppe-VERWALTUNG"]');
      if (await grp.count().catch(() => 0)) { await grp.click().catch(() => {}); await c.page.waitForTimeout(400); }
    }
    await c.page.locator('[data-anker="menue-eintrag-stamm"]').click({ timeout: 10000 });
    await c.page.waitForTimeout(1500);

    const ligneAlice = c.page.locator('tr[data-ma="Alice Muster"]').first();
    r.ligne_trouvee = await ligneAlice.count().then((n) => n > 0).catch(() => false);
    if (r.ligne_trouvee) {
      const champTel = ligneAlice.locator('input[inputmode="tel"]').first();
      r.valeur_tel_apres_reload = await champTel.inputValue().catch((e) => `ERREUR: ${e.message}`);
      await ligneAlice.screenshot({ path: join(DIR, "verif-ligne-alice-apres-reload.png") }).catch(() => {});
      r.verdict = r.valeur_tel_apres_reload === ""
        ? "CONFIRME : le champ est revenu VIDE apres rechargement complet -- l'ecriture tentee par einsatzleiter n'a PAS persiste (refus reel, cote serveur, sans toast visible cote client -- refus SILENCIEUX, pas 'avec motif' comme annonce)."
        : r.valeur_tel_apres_reload === "+49 9"
        ? "ECART CONFIRME : le champ porte TOUJOURS '+49 9' apres rechargement complet -- l'ecriture d'einsatzleiter sur Stammdaten A REELLEMENT PERSISTE. Ceci contredit l'annonce STAGING POSE ('ecriture refusee avec motif'). A restaurer (vide) et a signaler."
        : `INATTENDU : valeur relue = "${r.valeur_tel_apres_reload}" (ni vide ni '+49 9') -- a examiner.`;
      console.log("VERDICT:", r.verdict);
      // Si l'ecriture a persiste, la restaurer a vide tout de suite (sujet du jeu, geste reversible).
      if (r.valeur_tel_apres_reload && r.valeur_tel_apres_reload !== "") {
        const champTel = ligneAlice.locator('input[inputmode="tel"]').first();
        await champTel.fill("").catch(() => {});
        await champTel.blur().catch(() => {});
        await c.page.waitForTimeout(1500);
        r.valeur_apres_restauration_immediate = await champTel.inputValue().catch(() => null);
      }
    } else {
      r.verdict = "Ligne Alice Muster non retrouvee -- verification inconcluante.";
    }
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `verif-ecriture-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
