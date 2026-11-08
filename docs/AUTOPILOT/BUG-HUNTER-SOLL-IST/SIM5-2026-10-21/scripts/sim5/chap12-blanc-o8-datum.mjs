// ============================================================
//  SIM5-2026-10-21 · TRAIN UNTERKUNFT · BLANC-O8-DATUM-01
//
//  Le geste nomme dans BLANCS.jsonl/ROUTAGE.jsonl (chaine O6->O1->O8) :
//  sous p-rolle-unterkunft, langue FRANCAISE, 1440 px, relever scrollWidth
//  et clientWidth de span.datum-anzeige aux DEUX ancres citees par O1 —
//    [unterkunft-entscheidung.kandidat-neu]       (src/modules/unterkunft/
//      components/UnterkunftEntscheidung.jsx:668, le "von"/"bis" du
//      candidat ajoute a la main)
//    [unterkunft-entscheidung.fall.angebot.geprueft] (meme fichier, l.1181,
//      le "Geprueft am" d'un dossier existant)
//  — composant src/components/DatumFeld.jsx:108 (<span class="datum-anzeige">),
//  feuille src/styles.js:5058+5182 (.datum-anzeige, position:absolute).
//  scrollWidth > clientWidth confirme le debordement (ecart) ; egalite le
//  ferme (pas reproduit a cet instant/ce build).
//
//  Aucune ecriture visee : le "von" de kandidat-neu est tape SANS cliquer
//  "Kandidat eintragen" (bouton jamais touche) ; le "Geprueft am" d'un
//  dossier existant est tape SANS cliquer aucun bouton de sauvegarde/
//  festhalten — uniquement l'etat React local, jamais envoye. Capture
//  bornee au champ seul (jamais une table de personnes, jamais l'en-tete
//  du dossier qui porte un nom).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const DATE_MESURE = "2026-11-12"; // dans les deux champs, jamais soumise/sauvegardee

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function mesurerDatumAnzeige(page, ankerSel, { nom, dir }) {
  const bloc = { anker: ankerSel };
  try {
    const conteneur = page.locator(ankerSel).first();
    await conteneur.waitFor({ state: "visible", timeout: 8000 });
    const champ = conteneur.locator("span.datum-anzeige").first();
    await champ.waitFor({ state: "attached", timeout: 8000 });
    bloc.texte_affiche = await champ.textContent().catch(() => null);
    const mesures = await champ.evaluate((el) => ({
      scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
      offsetWidth: el.offsetWidth,
    }));
    bloc.scrollWidth = mesures.scrollWidth;
    bloc.clientWidth = mesures.clientWidth;
    bloc.offsetWidth = mesures.offsetWidth;
    bloc.debordement = mesures.scrollWidth > mesures.clientWidth;
    await champ.screenshot({ path: join(dir, `${nom}.png`) }).catch((e) => { bloc.capture_erreur = e.message; });
  } catch (e) {
    bloc.erreur = e.message;
  }
  return bloc;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const out = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true,
    viewport: { width: 1440, height: 900 }, langue_visee: "fr", date_mesure: DATE_MESURE,
    anchors: {} };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    await c.page.setViewportSize({ width: 1440, height: 900 });
    out.build_servi_avant_langue = await lireBuild(c.page);

    // Langue : aucune ancre data-anker etablie sur .mbt-lang/.lang-sel
    // (confirme par grep negatif, aides.mjs:109-116) ; JosanWahl n'est PAS
    // un <select> natif (src/modules/gemeinsam/JosanWahl.jsx) — bouton
    // .jw-knopf + feuille portee .jw-blatt avec options data-wert="<code>".
    // Repli au selecteur CSS brut, comme aides.mjs le prescrit pour ce cas.
    const langueBouton = c.page.locator(".mbt-lang .jw-knopf").first();
    await langueBouton.waitFor({ state: "visible", timeout: 8000 });
    await langueBouton.click();
    const optionFr = c.page.locator('.jw-blatt .jw-zeile[data-wert="fr"]').first();
    await optionFr.waitFor({ state: "visible", timeout: 5000 });
    await optionFr.click();
    await c.page.waitForTimeout(600);
    out.langue_confirmee = await c.page.locator(".mbt-lang .jw-wert").first().textContent().catch(() => null);

    await navigieren(c.page, "/unterkunft");
    await c.page.waitForTimeout(1200);
    out.url_apres_navigation = c.page.url();
    out.build_servi = await lireBuild(c.page);

    const dir = dossierPreuve("BLANC-O8-DATUM-01");

    // ANCRE 1 : kandidat-neu (<details> ferme par defaut, a ouvrir avant de
    // taper ; champ "von" tape, "bis" laisse vide pour comparaison).
    const detailsNeu = c.page.locator('[data-anker="unterkunft-entscheidung.kandidat-neu"]').first();
    await detailsNeu.waitFor({ state: "attached", timeout: 8000 });
    const dejaOuvert = await detailsNeu.evaluate((el) => el.open).catch(() => false);
    if (!dejaOuvert) await detailsNeu.locator("summary").first().click();
    await c.page.waitForTimeout(300);
    const champVonInput = detailsNeu.locator('label:has-text("von") input[type="date"]').first();
    const venVisible = await champVonInput.count();
    if (venVisible) {
      await champVonInput.fill(DATE_MESURE);
      await c.page.waitForTimeout(200);
    }
    out.anchors["unterkunft-entscheidung.kandidat-neu"] = {
      ...(await mesurerDatumAnzeige(c.page, '[data-anker="unterkunft-entscheidung.kandidat-neu"]',
        { nom: "kandidat-neu-von", dir })),
      von_input_rempli: !!venVisible,
    };

    // ANCRE 2 : fall.angebot.geprueft, premier dossier existant (!eintrag)
    // qui porte ce champ. Peut etre ABSENT si la liste des dossiers est
    // vide pour ce compte (consequence possible d'ABW-PLAN-UNTERKUNFT-
    // KASTEN-01 si Entscheidung derive aussi de data.weeks) — non suppose,
    // verifie ici.
    const geprueftLoc = c.page.locator('[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]').first();
    const nGeprueft = await c.page.locator('[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]').count();
    out.dossiers_avec_angebot_geprueft_trouves = nGeprueft;
    if (nGeprueft > 0) {
      await geprueftLoc.scrollIntoViewIfNeeded().catch(() => {});
      const inputGeprueft = geprueftLoc.locator('input[type="date"]').first();
      await inputGeprueft.fill(DATE_MESURE);
      await c.page.waitForTimeout(200);
      out.anchors["unterkunft-entscheidung.fall.angebot.geprueft"] =
        await mesurerDatumAnzeige(c.page, '[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]',
          { nom: "fall-angebot-geprueft", dir });
    } else {
      out.anchors["unterkunft-entscheidung.fall.angebot.geprueft"] = {
        anker: '[data-anker="unterkunft-entscheidung.fall.angebot.geprueft"]',
        non_mesure: true,
        raison: "aucun dossier (liste vide pour ce compte a cet instant) ne porte ce champ",
      };
    }

    out.ecritures = ecritures;
    off();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("BLANC-O8-DATUM-01");
  const pfad = join(dirJ, `MESURE-${out.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out.anchors, null, 2));
}
main().catch((e) => { console.error("chap12-blanc-o8-datum : ECHEC FATAL", e); process.exit(2); });
