// ============================================================
//  TRAIN LN · S009.P01 (reprise 22.10 ~15h) — p-rolle-lnb, /ln, onglet
//  LNW-Vorbereitung.
//
//  CE QUE LES PASSES PRÉCÉDENTES N'ONT PAS FAIT : sélectionner la semaine.
//  LnwTab.jsx (`baustellen = postfachBaustellen(weeks).filter(b => !week ||
//  b.weekTag === week.tag)`) ne montre QUE les Baustellen de la semaine
//  actuellement affichée par le WeekPicker (App.jsx:3423, une JosanWahl
//  nommée « Woche wählen », PAS data-anker — ancre absente, ciblée ici par
//  un sélecteur CSS brut passé à waehlen()). Les passes précédentes
//  ouvraient /ln puis cliquaient directement « LNW-Vorbereitung » sans
//  jamais toucher ce sélecteur : la semaine affichée par défaut est celle
//  du jour réel (~19-21.10.26), jamais la KW45 (02-06.11.26) où le
//  chapitre 6 a posé A/B/C. Les 16 options VT2609-B0x vues jusqu'ici sont
//  donc les VRAIES Baustellen de la semaine courante, pas un défaut de
//  l'écran : on lit la MAUVAISE semaine depuis le début.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren, refusGelesen, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-lnb" };
  const c = await ouvrirCompte(browser, "p-rolle-lnb", { pfad: "/ln" });
  const dir = dossierPreuve("S009-P01-lnb-kw45");
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/ln");
    await c.page.waitForTimeout(2000);

    // ÉTAPE NEUVE : poser la semaine sur KW45 AVANT de lire la Baustelle.
    r.semaine_avant = await c.page.locator('button[aria-label="Woche wählen"] .jw-wert').innerText({ timeout: 4000 }).catch(() => null);
    r.semaine_choix = await waehlen(c.page, 'button[aria-label="Woche wählen"]', ["KW 45"]).catch((e) => ({ ok: false, grund: e.message }));
    await c.page.waitForTimeout(1500);
    r.semaine_apres = await c.page.locator('button[aria-label="Woche wählen"] .jw-wert').innerText({ timeout: 4000 }).catch(() => null);

    const btn = c.page.locator("button", { hasText: "LNW-Vorbereitung" }).first();
    r.bouton_lnw_present = await btn.count();
    if (await btn.count()) {
      await btn.click();
      await c.page.waitForTimeout(2000);
      r.lnw_schirm_present = await c.page.locator('[data-anker="lnw.schirm"]').count();
      const bouton = c.page.locator('[data-anker="lnw.baustelle-waehlen"]');
      r.baustelle_select_present = await bouton.count();
      await bouton.click();
      await c.page.waitForTimeout(600);
      const feuille = c.page.locator('[data-anker="lnw.baustelle-waehlen.blatt"]');
      r.feuille_presente = await feuille.count();
      let options = [];
      let texteVide = null;
      for (let i = 0; i < 10; i++) {
        options = await feuille.locator('button[role="option"]').evaluateAll((els) => els.map((e) => e.textContent.trim()));
        texteVide = await feuille.locator(".jw-leer-text").innerText({ timeout: 500 }).catch(() => null);
        if (options.length > 0 || texteVide) break;
        await c.page.waitForTimeout(2000);
      }
      r.options_baustelle = options;
      r.feuille_texte_vide = texteVide;
      r.kunde_muster_dans_les_options = options.some((o) => /KUNDE-MUSTER/i.test(o));
      r.leer_message = await c.page.locator('[data-anker="lnw.leer"]').innerText({ timeout: 2000 }).catch(() => null);
      await c.page.screenshot({ path: join(dir, "lnw-vorbereitung-kw45.png"), fullPage: true }).catch(() => {});

      // Si KUNDE-MUSTER apparaît, on va plus loin : choisir la première
      // option KUNDE-MUSTER et relever ce qui se montre (dépendance directe
      // des chapitres 17/18/19 sur ce même écran).
      if (r.kunde_muster_dans_les_options) {
        const cible = options.find((o) => /KUNDE-MUSTER/i.test(o));
        const r2 = await waehlen(c.page, '[data-anker="lnw.baustelle-waehlen"]', [cible.split(" · ")[0]]).catch((e) => ({ ok: false, grund: e.message }));
        r.choix_baustelle = r2;
        await c.page.waitForTimeout(2000);
        r.perioden_presentes = await c.page.locator('[data-testid^="lnwv-periode-"]').count();
        r.empfaenger = await c.page.locator('[data-testid="lnwv-empfaenger"]').innerText({ timeout: 2000 }).catch(() => null);
        await c.page.screenshot({ path: join(dir, "lnw-vorbereitung-kunde-muster.png"), fullPage: true }).catch(() => {});
      }
    }
    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("S009-P01-lnb-kw45"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
