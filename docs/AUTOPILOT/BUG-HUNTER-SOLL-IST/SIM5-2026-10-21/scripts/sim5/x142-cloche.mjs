// ============================================================
//  SIM5-2026-10-21 · S142 (DEMANDES-MA.jsonl, delegue par S5) — « Dans la
//  session du salarie : ouvrir la cloche, rejoindre l objet de l avis,
//  comparer son etat reel. Le TEXTE LIBRE d un avis doit rester dans la
//  langue de son auteur meme quand les LIBELLES sont traduits. »
//
//  Ancres confirmees par lecture de code (src/modules/notifications/
//  components/NotificationBell.jsx, clause 232, l.227-292) :
//    - schale-glocke         : enveloppe
//    - schale-glocke-knopf   : le bouton qui ouvre/ferme (porte le badge)
//    - schale-glocke-ruf     : la carte d'arrivee (Wortlaut 531, 9s, pas
//                              toujours presente -- n'existe que juste apres
//                              une arrivee pendant que l'onglet est ouvert)
//    - schale-glocke-panel   : le panneau deroulant (NotificationCenter)
//
//  Lecture seule : ouvre la cloche, releve chaque ligne (libelle traduit vs
//  texte libre), NE clique PAS sur une action (bestaetigen/ablehnen/nav)
//  qui ecrirait un etat -- cela reste un geste separe si besoin.
//
//  Usage : node x142-cloche.mjs <compte>
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const dir = dossierPreuve("X142-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await fensterSchliessen(c.page).catch(() => {});
    r.htmlLang = await c.page.evaluate(() => document.documentElement.lang);

    const bouton = c.page.locator('[data-anker="schale-glocke-knopf"]');
    r.cloche_presente = await bouton.first().count().then((n) => n > 0).catch(() => false);
    if (!r.cloche_presente) throw new Error("ancre schale-glocke-knopf introuvable -- cloche non posee sur cet ecran/ce build");

    r.aria_label_avant = await bouton.first().getAttribute("aria-label").catch(() => null);
    await bouton.first().click();
    await c.page.waitForTimeout(600);

    const panel = c.page.locator('[data-anker="schale-glocke-panel"]');
    r.panel_ouvert = await panel.first().count().then((n) => n > 0).catch(() => false);
    if (!r.panel_ouvert) throw new Error("clic sur la cloche n'a pas ouvert schale-glocke-panel");

    await panel.first().screenshot({ path: join(dir, "panneau-ouvert.png") }).catch(() => {});
    r.texte_panneau = await panel.first().innerText().then((t) => t.slice(0, 4000)).catch(() => null);

    // Releve ligne par ligne (si NotificationCenter porte des lignes
    // identifiables) -- a defaut d'ancre de ligne connue, on se limite au
    // texte global du panneau et au compte de lignes visibles.
    r.lignes_count = await panel.first().locator("button, article, li").count().catch(() => null);

    await c.page.screenshot({ path: join(dir, "page-avec-panneau.png") }).catch(() => {});
    await bouton.first().click(); // referme proprement (ne laisse pas le panneau ouvert pour la suite)
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("X142-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `${COMPTE}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
