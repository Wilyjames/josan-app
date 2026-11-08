// SIM5, 23.10 — creneau einsatzleiter (a)(c), apres STAGING POSE (train 2,
// index-6_SYAMZ3.js) : (a) Stammdaten lisibles + un geste d'ecriture refuse
// avec motif ; (c) RES-MUET (BESTAETIGUNG-RES-MUET) sur UnbestaetigtBoard.
// SUJETS DU JEU UNIQUEMENT (CONSIGNES SS0 bis) : Alice/Benoit/Cem/Daria
// Muster, Elena Beispiel -- aucun geste sur un tiers non verifie.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("creneau-einsatzleiter-23-10");
mkdirSync(DIR, { recursive: true });
const SUJETS_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const BUILD_ATTENDU = "index-6_SYAMZ3.js";

async function ouvrirVue(page, viewId, groupe) {
  const direct = page.locator(`[data-anker="menue-eintrag-${viewId}"]`);
  if (!(await direct.count().catch(() => 0))) {
    const grp = page.locator(`[data-anker="menue-gruppe-${groupe}"]`);
    if (await grp.count().catch(() => 0)) { await grp.click().catch(() => {}); await page.waitForTimeout(400); }
  }
  const entree = page.locator(`[data-anker="menue-eintrag-${viewId}"]`);
  const visible = await entree.count().then((n) => n > 0).catch(() => false);
  if (!visible) return false;
  await entree.click({ timeout: 10000 });
  await page.waitForTimeout(1200);
  return true;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
  const r = { quand: new Date().toISOString(), compte: "p-rolle-einsatzleiter" };
  try {
    // STAGING POSE demande un RECHARGEMENT UNIQUE avant de mesurer (Service
    // Worker, garde de 4 min) -- confirme necessaire par diagnostic prealable
    // (premiere charge reste bloquee sur WIRD GELADEN, le menu n'apparait
    // qu'apres ce reload).
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch((e) => { r.reload_erreur = String(e.message || e); });
    let nbAnkersAttente = 0;
    for (let i = 0; i < 15; i++) {
      nbAnkersAttente = await c.page.locator('[data-anker^="menue-eintrag-"]').count().catch(() => 0);
      if (nbAnkersAttente > 0) break;
      await c.page.waitForTimeout(3000);
    }
    r.menu_charge_apres_reload = nbAnkersAttente > 0;

    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("build_servi:", r.build_servi, "menu charge:", r.menu_charge_apres_reload);
    if (r.build_servi !== BUILD_ATTENDU) {
      r.verdict_global = `ARRET : build_servi (${r.build_servi}) != attendu (${BUILD_ATTENDU})`;
      console.error(r.verdict_global);
    } else {
      // ===== (a) Stammdaten =====
      const a = { label: "(a) Stammdaten lisibles + ecriture refusee avec motif" };
      a.menu_present = await ouvrirVue(c.page, "stamm", "VERWALTUNG");
      if (!a.menu_present) {
        a.verdict = "Entree de menu 'Stammdaten' (stamm) ABSENTE sous einsatzleiter -- le droit de lecture annonce par STAGING POSE n'est pas visible a l'ecran. Blanc honnete, pas invente.";
      } else {
        // LECON QM (staging partage avec une autre campagne) : JAMAIS de
        // capture plein ecran d'une liste de personnes -- on se limite a
        // l'en-tete/compteurs (bande du haut), jamais le corps de la liste.
        await c.page.screenshot({ path: join(DIR, "a-stammdaten-entete.png"), clip: { x: 0, y: 0, width: 1440, height: 140 } }).catch(() => {});
        const pageTexte = await c.page.locator("body").innerText().catch(() => "");
        a.sujets_jeu_visibles = SUJETS_JEU.filter((n) => pageTexte.includes(n));
        a.lecture_ok = a.sujets_jeu_visibles.length > 0;

        if (!a.lecture_ok) {
          a.verdict_lecture = "Ecran Stammdaten ouvert mais aucun des 5 sujets du jeu trouve dans le texte visible -- a verifier via capture.";
        } else {
          a.verdict_lecture = `Lecture confirmee : ${a.sujets_jeu_visibles.join(", ")} visibles.`;
          // Table en EDITION EN LIGNE (pas de fiche separee, pas de bouton
          // Speichern) : chaque ligne est <tr data-ma="<nom>">, chaque cellule
          // un <input> qui ecrit au BLUR (App.jsx:19366, StammTextFeld
          // l.889-907). Tenter sur le champ Telefon (non identifiant).
          const sujet = a.sujets_jeu_visibles[0];
          const ligneSujet = c.page.locator(`tr[data-ma="${sujet}"]`).first();
          const ligneCount = await ligneSujet.count().catch(() => 0);
          a.ligne_sujet_trouvee = ligneCount > 0;
          if (a.ligne_sujet_trouvee) {
            await ligneSujet.scrollIntoViewIfNeeded().catch(() => {});
            // Capture SCOPEE a la seule ligne du sujet du jeu, jamais la page entiere.
            await ligneSujet.screenshot({ path: join(DIR, "a-ligne-sujet-avant-ecriture.png") }).catch(() => {});
            // App.jsx:19369 passe inputMode="tel" (pas type="tel") a StammTextFeld.
            const champTel = ligneSujet.locator('input[inputmode="tel"]').first();
            const champCount = await champTel.count().catch(() => 0);
            a.champ_tel_trouve = champCount > 0;
            if (a.champ_tel_trouve) {
              a.champ_disabled_avant = await champTel.isDisabled().catch(() => null);
              if (a.champ_disabled_avant === true) {
                a.verdict_ecriture = "Champ Telefon rendu DISABLED pour einsatzleiter -- ecriture deja bloquee cote UI (refus silencieux par desactivation, pas par message) ; a noter tel quel.";
              } else {
                const avant = await champTel.inputValue().catch(() => null);
                a.valeur_avant = avant;
                await champTel.fill(`${avant || "+49 000 0000000"}`.replace(/\d$/, "9")).catch((e) => { a.remplissage_erreur = String(e.message || e); });
                await champTel.blur().catch(() => {});
                await c.page.waitForTimeout(1500);
                const toast = c.page.locator(".toast, [role='alert'], .jg-err").first();
                if (await toast.count().catch(() => 0)) await toast.screenshot({ path: join(DIR, "a-toast-apres-ecriture.png") }).catch(() => {});
                a.toast_apres = await toast.count().then((n) => n > 0).catch(() => false) ? await toast.innerText().catch(() => null) : null;
                const valeurApres = await champTel.inputValue().catch(() => null);
                a.valeur_apres_blur = valeurApres;
                a.ecriture_semble_avoir_porte = valeurApres !== avant && !a.toast_apres;
                a.verdict_ecriture = a.toast_apres
                  ? `Geste d'ecriture tente (blur sur Telefon), REFUS avec motif observe : "${a.toast_apres}".`
                  : a.ecriture_semble_avoir_porte
                  ? `Geste d'ecriture tente, AUCUN toast de refus, et le champ affiche une NOUVELLE valeur ("${valeurApres}") -- semble avoir porte, PAS le comportement annonce (refus attendu). A verifier par relecture independante avant de conclure a un ecart.`
                  : "Geste d'ecriture tente (blur sur Telefon), aucun toast, champ revenu/reste a sa valeur d'origine -- refus probable mais SILENCIEUX (sans motif visible), a signaler tel quel (pas exactement 'refuse avec motif').";
                // Restaurer si la valeur semble avoir change.
                if (avant !== null && valeurApres !== avant) {
                  await champTel.fill(avant).catch(() => {});
                  await champTel.blur().catch(() => {});
                  await c.page.waitForTimeout(800);
                }
              }
            } else {
              a.verdict_ecriture = "Champ Telefon non trouve dans la ligne du sujet (selecteur a revoir) -- aucun geste d'ecriture tente.";
            }
          } else {
            a.verdict_ecriture = "Ligne tr[data-ma=sujet] non trouvee -- aucun geste d'ecriture tente.";
          }
        }
      }
      r.a = a;
      console.log("(a):", a.verdict || a.verdict_ecriture || a.verdict_lecture);

      // ===== (c) RES-MUET =====
      const cc = { label: "(c) RES-MUET sur UnbestaetigtBoard" };
      cc.menu_present = await ouvrirVue(c.page, "unbest", "KOMMUNIKATION");
      if (!cc.menu_present) {
        cc.verdict = "Entree de menu 'Bestätigungen' (unbest) ABSENTE/non trouvee sous einsatzleiter -- blanc honnete.";
      } else {
        // LECON QM : jamais de capture plein ecran de ce board (liste de
        // personnes potentiellement hors des 5 sujets du jeu, staging
        // partage). En-tete/compteurs seulement.
        await c.page.screenshot({ path: join(DIR, "c-unbest-entete.png"), clip: { x: 0, y: 0, width: 1440, height: 140 } }).catch(() => {});
        const entschiedenRows = c.page.locator('[data-anker="bestaetigung.entschieden"]');
        const nbEntschieden = await entschiedenRows.count().catch(() => 0);
        cc.nb_entschieden = nbEntschieden;
        let ligneSujetEntschieden = null;
        for (let i = 0; i < Math.min(nbEntschieden, 30); i++) {
          const t = await entschiedenRows.nth(i).innerText().catch(() => "");
          if (SUJETS_JEU.some((n) => t.includes(n))) { ligneSujetEntschieden = entschiedenRows.nth(i); cc.sujet_entschieden_texte = t; break; }
        }
        if (!ligneSujetEntschieden) {
          cc.verdict = `Aucune ligne ENTSCHIEDEN (sur ${nbEntschieden} au total) ne porte un sujet du jeu -- aucun geste rejoue (je ne touche pas a une ligne d'un tiers non verifie). RES-MUET non exerce ce passage, blanc honnete, pas invente.`;
        } else {
          // Rejouer le MEME geste deja porte (idempotent par construction, cf. BESTAETIGUNG-RES-MUET) :
          // chercher un bouton d'action encore present sur cette ligne deja decidee.
          // Capture SCOPEE a la seule ligne du sujet du jeu, jamais la page/le board entier.
          await ligneSujetEntschieden.screenshot({ path: join(DIR, "c-ligne-sujet-avant-rejeu.png") }).catch(() => {});
          const boutonRejeu = ligneSujetEntschieden.locator("button:visible").first();
          cc.bouton_rejeu_trouve = await boutonRejeu.count().then((n) => n > 0).catch(() => false);
          if (cc.bouton_rejeu_trouve) {
            const texteBouton = await boutonRejeu.innerText().catch(() => null);
            cc.bouton_rejeu_texte = texteBouton;
            await boutonRejeu.click({ timeout: 8000 }).catch((e) => { cc.clic_rejeu_erreur = String(e.message || e); });
            await c.page.waitForTimeout(1200);
            await ligneSujetEntschieden.screenshot({ path: join(DIR, "c-ligne-sujet-apres-rejeu.png") }).catch(() => {});
            const toast = c.page.locator(".toast, [role='alert']").first();
            if (await toast.count().catch(() => 0)) await toast.screenshot({ path: join(DIR, "c-toast-apres-rejeu.png") }).catch(() => {});
            cc.toast_apres_rejeu = await toast.count().then((n) => n > 0).catch(() => false) ? await toast.innerText().catch(() => null) : null;
            cc.verdict = cc.toast_apres_rejeu
              ? `RES-MUET CONFIRME CORRIGE : rejeu du geste deja porte dit "${cc.toast_apres_rejeu}" (pas silencieux).`
              : "Rejeu tente, AUCUN toast visible -- soit le bouton n'etait pas l'action de rejeu attendue, soit RES-MUET n'est pas (ou pas completement) corrige sur ce build. A signaler sans trancher.";
          } else {
            cc.verdict = "Ligne ENTSCHIEDEN d'un sujet du jeu trouvee mais AUCUN bouton d'action visible dessus (deja figee) -- rien a rejouer sans construire un nouveau geste, non tente ce passage pour rester LECTURE SEULE sur ce point.";
          }
        }
      }
      r.c = cc;
      console.log("(c):", cc.verdict);
      r.verdict_global = "cf. r.a et r.c";
    }
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `resultat-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
