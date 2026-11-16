// ============================================================
//  SIM5-2026-10-21 · (c) RES-MUET — PROCHAIN CRENEAU (train 3). Jamais
//  execute, verifie par node --check seulement (demande coordination
//  23.10 02h24).
//
//  Prealable verifie ce soir (02h03, _mesure-c-res-muet-tmp.mjs) : AUCUNE
//  Ruckmeldung en attente (0 ligne [data-anker="bestaetigung.rueckmeldung"]).
//  Lecture de code (UnbestaetigtBoard.jsx l.564-656) : le geste MINIMAL qui
//  en cree une est "💬 Rückmeldung erfassen" sur la ligne (.ub-row) d'un
//  MA qui apparait dans ub.zeilen ("WER HAT NICHT BESTATIGT") -- CETTE
//  LISTE NE CONTIENT QUE DES MA DEJA EINGEPLANT (planifies) cette semaine.
//  Donc le geste depend du MEME verrou que tout le reste (dokumentRegel/
//  S028) : si aucun des 5 sujets du jeu n'est planifie sur KW45 au moment
//  du prochain creneau, ce script le CONSTATE (section 1) et s'arrete sans
//  inventer -- sinon il joue le geste complet : erfassen -> rueckmeldung
//  en attente -> validieren -> verifie le mot "entschieden" apres reload.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

const NOMS_PERMIS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
// Bundle attendu, parametre par l'appelant (train 3) -- un ecart n'arrete
// pas le script (note seulement), seul un build_servi ABSENT est fatal.
const BUILD_ATTENDU = process.env.BUILD_ATTENDU || null;

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("MESURE-C-RES-MUET-DECIDER");
  const out = { quand_debut: new Date().toISOString(), build_attendu: BUILD_ATTENDU };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    if (!out.build_servi) throw new Error("build_servi illisible -- rien joue");
    out.bundle_correspond_attendu = BUILD_ATTENDU ? out.build_servi === BUILD_ATTENDU : null;

    await c.page.locator('[data-anker="menue-oeffnen"]').first().click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(300);
    await c.page.locator('button[data-view="unbest"]').first().click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(800);
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch(() => {});
    await c.page.waitForTimeout(1000);
    out.url = await c.page.evaluate(() => location.pathname).catch(() => null);

    // 1) Chercher une ligne "wer hat nicht bestaetigt" pour un sujet du jeu.
    const rows = c.page.locator(".ub-row");
    const nRows = await rows.count();
    const candidats = [];
    for (let i = 0; i < nRows; i++) {
      const nom = await rows.nth(i).locator(".ub-name b").first().innerText().catch(() => "");
      if (NOMS_PERMIS.includes(nom.trim())) candidats.push({ i, nom: nom.trim() });
    }
    out.candidats_eingeplant_sujets_du_jeu = candidats;

    if (!candidats.length) {
      out.statut = "NON_EXERCE";
      out.raison = "aucun des 5 sujets du jeu n'apparait dans 'WER HAT NICHT BESTATIGT' (ub.zeilen) -- aucun n'est EINGEPLANT cette semaine, donc le bouton 'Rückmeldung erfassen' n'existe pour personne du jeu. Meme verrou que chapitre 6/S028 (dokumentRegel). Rien invente.";
      await c.page.screenshot({ path: join(dir, "unbest-aucun-candidat.png"), fullPage: false }).catch(() => {});
    } else {
      const cible = candidats[0];
      const ligne = rows.nth(cible.i);
      await ligne.getByText("Rückmeldung erfassen", { exact: false }).first().click({ timeout: 8000 });
      await c.page.waitForTimeout(500);
      // Quelle = whatsapp par defaut (BESTAETIGUNG_QUELLEN[0] suppose whatsapp) ; motif requis seulement si la Schicht est passee ou en cas de refus -- on confirme (pas de refus), donc pas de motif a saisir pour ce geste minimal.
      await ligne.getByRole("button", { name: /Ganze Woche best.tigt/i }).first().click({ timeout: 8000 }).catch((e) => { out.clic_confirmer_erreur = e.message; });
      await c.page.waitForTimeout(800);

      // 2) Doit apparaitre dans la file de validation (section 2).
      const rueckLignes = c.page.locator('[data-anker="bestaetigung.rueckmeldung"]', { hasText: cible.nom });
      const apparue = await wiederholtPruefen(async () => ({ ok: (await rueckLignes.count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
      out.rueckmeldung_apparue_en_validation = apparue.ok;
      if (!apparue.ok) { out.statut = "ECHEC"; out.raison = "la Ruckmeldung n'est pas apparue dans la file de validation apres erfassen"; }
      else {
        await c.page.screenshot({ path: join(dir, "rueckmeldung-en-attente.png"), fullPage: false }).catch(() => {});
        // 3) Valider (decider) -- "le mot" doit se voir a l'Einsatzleitung.
        await rueckLignes.first().locator('[data-anker="bestaetigung.rueck-validieren"]').click({ timeout: 8000 }).catch((e) => { out.clic_valider_erreur = e.message; });
        await c.page.waitForTimeout(800);
        out.toasts_apres_validation = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
        await c.page.screenshot({ path: join(dir, "apres-validation.png"), fullPage: false }).catch(() => {});

        // Relecture par rechargement complet.
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
        await c.page.locator('[data-anker="menue-oeffnen"]').first().click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(300);
        await c.page.locator('button[data-view="unbest"]').first().click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(1000);
        const entschieden = c.page.locator('[data-anker="bestaetigung.entschieden"]', { hasText: cible.nom });
        out.le_mot_vu_apres_reload = (await entschieden.count()) > 0;
        await c.page.screenshot({ path: join(dir, "apres-reload-entschieden.png"), fullPage: false }).catch(() => {});
        out.statut = out.le_mot_vu_apres_reload ? "EXERCE" : "EXERCE_MAIS_MOT_NON_VU_APRES_RELOAD";
      }
    }

    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `c-res-muet-decider-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
