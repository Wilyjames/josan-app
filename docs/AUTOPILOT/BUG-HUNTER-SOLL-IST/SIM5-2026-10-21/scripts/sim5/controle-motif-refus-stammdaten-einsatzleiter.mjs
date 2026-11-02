// SIM5, 23.10 — CONTROLE du motif de refus Stammdaten sous einsatzleiter
// (ABW-EINSATZLEITER-STAMM-REFUS-MUET, route a O1). Ce script ne prouve
// RIEN tant qu'il n'a pas ete REJOUE apres le correctif O1 : il sert a
// verifier, au prochain creneau, qu'une ecriture refusee montre desormais
// un motif LISIBLE A L'ECRAN (texte de banniere/toast, ou cle i18n de
// refus) -- pas seulement un refus silencieux comme mesure le 23.10 01h57
// (evidence/creneau-einsatzleiter-23-10/verif-ecriture-...json).
//
// SUJET UNIQUE, SUR DEMANDE EXPLICITE DU COORDINATEUR : Alice Muster,
// champ Telefon (non identifiant). Aucun autre sujet, aucun autre champ.
// Captures SCOPEES uniquement (lecon QM, staging partage).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("creneau-einsatzleiter-23-10");
mkdirSync(DIR, { recursive: true });
const BUILD_ATTENDU_MIN = "index-6_SYAMZ3.js"; // build au moment ou le refus etait encore muet ; un build PLUS RECENT est attendu pour porter le correctif O1.

async function attendreMenu(page, { tentatives = 15, pauseMs = 3000 } = {}) {
  for (let i = 0; i < tentatives; i++) {
    const n = await page.locator('[data-anker^="menue-eintrag-"]').count().catch(() => 0);
    if (n > 0) return true;
    await page.waitForTimeout(pauseMs);
  }
  return false;
}

async function ouvrirVue(page, viewId, groupe) {
  const direct = page.locator(`[data-anker="menue-eintrag-${viewId}"]`);
  if (!(await direct.count().catch(() => 0))) {
    const grp = page.locator(`[data-anker="menue-gruppe-${groupe}"]`);
    if (await grp.count().catch(() => 0)) { await grp.click().catch(() => {}); await page.waitForTimeout(400); }
  }
  const entree = page.locator(`[data-anker="menue-eintrag-${viewId}"]`);
  if (!(await entree.count().then((n) => n > 0).catch(() => false))) return false;
  await entree.click({ timeout: 10000 });
  await page.waitForTimeout(1200);
  return true;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
  const r = { quand: new Date().toISOString(), compte: "p-rolle-einsatzleiter", sujet: "Alice Muster", champ: "Telefon" };
  try {
    // STAGING demande un rechargement unique (Service Worker) avant de mesurer.
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch((e) => { r.reload_erreur = String(e.message || e); });
    r.menu_charge = await attendreMenu(c.page);
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("build_servi:", r.build_servi, "menu charge:", r.menu_charge);
    if (!r.menu_charge) {
      r.verdict = "ARRET : menu non charge apres reload -- BLOCKED_ENV, pas mesurable ce passage.";
      console.error(r.verdict);
    } else {
      const entre = await ouvrirVue(c.page, "stamm", "VERWALTUNG");
      if (!entre) {
        r.verdict = "ARRET : entree Stammdaten introuvable sous einsatzleiter.";
      } else {
        const ligne = c.page.locator('tr[data-ma="Alice Muster"]').first();
        r.ligne_trouvee = await ligne.count().then((n) => n > 0).catch(() => false);
        if (!r.ligne_trouvee) {
          r.verdict = "ARRET : ligne Alice Muster introuvable.";
        } else {
          const champ = ligne.locator('input[inputmode="tel"]').first();
          r.champ_trouve = await champ.count().then((n) => n > 0).catch(() => false);
          if (!r.champ_trouve) {
            r.verdict = "ARRET : champ Telefon introuvable sur la ligne Alice Muster (selecteur a revoir si le markup a change).";
          } else {
            const avant = await champ.inputValue().catch(() => null);
            r.valeur_avant = avant;
            await ligne.screenshot({ path: join(DIR, "controle-motif-ligne-avant.png") }).catch(() => {});

            const nouvelleValeur = (avant && avant.trim()) ? avant.replace(/\d$/, (d) => String((Number(d) + 1) % 10)) : "+49 170 0000099";
            await champ.fill(nouvelleValeur).catch((e) => { r.remplissage_erreur = String(e.message || e); });
            await champ.blur().catch(() => {});
            await c.page.waitForTimeout(2000);

            // Chercher un motif LISIBLE : toast, bannière de refus, erreur inline pres du champ.
            const candidatsMotif = [
              c.page.locator(".toast:visible").first(),
              c.page.locator("[role='alert']:visible").first(),
              c.page.locator(".jg-err:visible").first(),
              ligne.locator(".err, .feld-err, [data-anker*='refus']").first(),
            ];
            let motifTexte = null;
            for (const loc of candidatsMotif) {
              if (await loc.count().catch(() => 0)) {
                const t = await loc.innerText().catch(() => null);
                if (t && t.trim()) { motifTexte = t.trim(); await loc.screenshot({ path: join(DIR, "controle-motif-trouve.png") }).catch(() => {}); break; }
              }
            }
            r.motif_lisible = motifTexte;
            await ligne.screenshot({ path: join(DIR, "controle-motif-ligne-apres-blur.png") }).catch(() => {});

            // Verification d'autorite : reconnexion + rechargement complet -> la valeur a-t-elle PERSISTE ?
            await fermerCompte(c);
            const c2 = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
            await c2.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
            await attendreMenu(c2.page);
            const entre2 = await ouvrirVue(c2.page, "stamm", "VERWALTUNG");
            let valeurApresReload = null;
            if (entre2) {
              const ligne2 = c2.page.locator('tr[data-ma="Alice Muster"]').first();
              if (await ligne2.count().catch(() => 0)) {
                const champ2 = ligne2.locator('input[inputmode="tel"]').first();
                valeurApresReload = await champ2.inputValue().catch(() => null);
                // Restaurer si necessaire (sujet du jeu, geste reversible).
                if (valeurApresReload !== avant) {
                  await champ2.fill(avant || "").catch(() => {});
                  await champ2.blur().catch(() => {});
                  await c2.page.waitForTimeout(1000);
                }
              }
            }
            r.valeur_apres_reload_complet = valeurApresReload;
            const ecrituPersiste = valeurApresReload !== avant;
            r.ecriture_a_persiste = ecrituPersiste;

            if (ecrituPersiste) {
              r.verdict = "REGRESSION A SIGNALER D'URGENCE : l'ecriture einsatzleiter sur Stammdaten A PERSISTE (le refus lui-meme a disparu, pas seulement son motif) -- restaure, mais a remonter immediatement, ne pas attendre le prochain creneau.";
            } else if (motifTexte) {
              r.verdict = `CORRIGE : refus confirme (valeur non persistee) ET motif lisible a l'ecran : "${motifTexte}". ABW-EINSATZLEITER-STAMM-REFUS-MUET peut etre ferme.`;
            } else {
              r.verdict = "TOUJOURS MUET : refus confirme (valeur non persistee) mais AUCUN motif lisible trouve a l'ecran -- ABW-EINSATZLEITER-STAMM-REFUS-MUET reste ouvert.";
            }
            await fermerCompte(c2);
            console.log("VERDICT:", r.verdict);
            const pfad = join(DIR, `controle-motif-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
            writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
            console.log("ECRIT:", pfad);
            console.log(JSON.stringify(r, null, 2));
            await browser.close().catch(() => {});
            return;
          }
        }
      }
    }
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `controle-motif-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
