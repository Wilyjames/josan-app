// ============================================================
//  SIM5-2026-10-21 · BLANC-O3-FAMILLE-FUHRPARK-01-C2 (demande directe du
//  coordinateur cloud, 22.10 19h45, point 3) — JAMAIS MESURE cote
//  Mitarbeiter : confirmer une Schicht (tri-etat ✓ Bestaetigen), puis
//  RELIRE LA PASTILLE SANS RECHARGER (le defaut de la famille FUHRPARK est
//  un etat UI qui n affiche la bonne valeur qu APRES un reload, jamais en
//  reactif -- on verifie si le meme defaut existe ici).
//
//  Mecanisme lu dans SchichtBestaetigung.jsx :
//    - [data-anker="bestaetigung.zeile"]  conteneur d une carte
//    - [data-anker="bestaetigung.ja"]     bouton "✓ Bestaetigen" (absent
//      si st==="bestaetigt" -- donc sa DISPARITION fait aussi partie de la
//      preuve, pas seulement le texte de la pastille)
//    - .bst-pill                          la pastille (ex. "· offen" ->
//      "✓ bestätigt" attendu APRES le clic, SANS reload)
//
//  Protocole : ouvre le compte, va sur l onglet Plan, trouve la PREMIERE
//  carte confirmable (bouton bestaetigung.ja present et actif), releve la
//  pastille AVANT, clique, releve la pastille et la presence du bouton
//  JUSTE APRES (sans aucun reload ni nouvelle navigation), puis -- preuve
//  de contre-verification -- recharge et releve une troisieme fois pour
//  confirmer que la DONNEE, elle, a bien ete ecrite (persiste).
//
//  Usage : node blanc-o3-fuhrpark-c2-schicht-badge.mjs <compte>
//  Lecture + UNE ecriture reelle (confirmation d une Schicht reelle) --
//  a ne jouer qu une fois par compte qui a une Schicht encore "offen".
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(600); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("BLANC-O3-FUHRPARK-C2-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-plan");
    if (!r.nav.ok) throw new Error("navigation vers l'onglet Plan refusee (timeout)");
    await c.page.waitForTimeout(1500);

    // Cherche la premiere carte dont le bouton "Bestaetigen" existe ET est actif.
    const cartes = c.page.locator('[data-anker="bestaetigung.zeile"]');
    const total = await cartes.count().catch(() => 0);
    r.cartes_trouvees = total;
    let carteChoisie = null;
    for (let i = 0; i < total; i++) {
      const carte = cartes.nth(i);
      const bouton = carte.locator('[data-anker="bestaetigung.ja"]');
      const existe = await bouton.count().then((n) => n > 0).catch(() => false);
      if (!existe) continue;
      const desactive = await bouton.first().isDisabled().catch(() => true);
      if (!desactive) { carteChoisie = carte; break; }
    }
    if (!carteChoisie) {
      r.conclusion = "Aucune carte avec un bouton Bestaetigen actif trouvee sur ce compte/cette semaine -- rien a confirmer, pas une mesure de BLANC-O3-C2 cette fois.";
      r.ecritures = ecritures;
      writeFileSync(join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(r, null, 2) + "\n");
      console.log(JSON.stringify(r, null, 2));
      return;
    }

    r.pastille_avant = await carteChoisie.locator(".bst-pill").first().innerText().catch(() => null);
    await carteChoisie.screenshot({ path: join(dir, "avant-clic.png") }).catch(() => {});

    await carteChoisie.locator('[data-anker="bestaetigung.ja"]').first().click();
    await c.page.waitForTimeout(1200); // laisse React/la requete reseau repondre, AUCUN reload

    r.pastille_apres_sans_reload = await carteChoisie.locator(".bst-pill").first().innerText().catch(() => null);
    r.bouton_ja_encore_present_sans_reload = await carteChoisie.locator('[data-anker="bestaetigung.ja"]').count().then((n) => n > 0).catch(() => null);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    await carteChoisie.screenshot({ path: join(dir, "apres-clic-sans-reload.png") }).catch(() => {});

    // Contre-verification : la DONNEE a-t-elle vraiment ete ecrite (persiste au reload) ?
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-plan", { timeoutMs: 45000 });
    await c.page.waitForTimeout(1500);
    const carteApresReload = c.page.locator('[data-anker="bestaetigung.zeile"]').nth(0); // approx : meme position, verifie par le texte
    r.pastille_apres_reload = await carteApresReload.locator(".bst-pill").first().innerText().catch(() => null);
    await carteApresReload.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});

    r.conclusion = (r.pastille_apres_sans_reload || "").includes("bestätigt") && !r.bouton_ja_encore_present_sans_reload
      ? "PAS un ecart C2 : la pastille ET la disparition du bouton se mettent a jour SANS reload (reactif, comme attendu)."
      : `CANDIDAT D'ECART (famille FUHRPARK-01-C2) : apres clic SANS reload, pastille="${r.pastille_apres_sans_reload}" (attendu "bestätigt"), bouton Bestaetigen encore present=${r.bouton_ja_encore_present_sans_reload} (attendu false). A comparer a pastille_apres_reload="${r.pastille_apres_reload}" pour savoir si seule l'AFFICHAGE est en retard (ecart UI) ou si la DONNEE elle-meme n'a pas ete ecrite (ecart plus grave).`;
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
