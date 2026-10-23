// ============================================================
//  SIM5-2026-10-21 · TRAIN UNTERKUNFT · PREUVE A15 ② — "LE UNTERKUNFT MANAGER
//  VOIT QU'IL DOIT CHERCHER LE LOGEMENT" — pour la pose du TRAIN 4 (porte
//  O6 2c4845ff2, sim5/korrektur-o6, lue avant d'ecrire ce script, pas prise
//  sur la seule annonce du relais).
//
//  CE QUE CE SCRIPT MESURE : /unterkunft, onglet "Übersicht"
//  ([data-anker="unterkunft.seg-uebersicht"]), le panneau
//  SucheAufgabenTafel (UnterkunftSucheAufgaben.jsx) monte dans
//  UnterkunftUebersicht.jsx a la place d'une ligne vide (l.794 inchangee) :
//    - section-titre [data-anker="unterkunft.uebersicht.suche"]
//      ("UNTERKUNFT SUCHEN (N)")
//    - une ligne par tache [data-anker="unterkunft.uebersicht.suche.zeile"]
//  Le panneau est PUR (aucune lecture propre) et REND NULL si la liste de
//  taches est vide (UnterkunftSucheAufgaben.jsx, regle "il se tait quand il
//  n'y a rien") : ABSENCE DU PANNEAU N'EST DONC PAS UN ECART EN SOI, tant
//  qu'aucun dossier de la fixture n'est au pas bedarf_bestaetigt sans offre
//  choisie. Ce script le dit comme tel plutot que de conclure a tort.
//
//  CE QUI N'EST PAS ENCORE A L'ECRAN (routes par O6 dans ROUTAGE.jsonl, pas
//  mesurables ici) : A15-SALARIE-FREIGEGEBEN-01 (avis MA, O1, App.jsx) et
//  A15-WOCHENPLAN-KASTEN-01 (Doppelbelegung du Kasten, coordination
//  principale/einsatzsteuerung). Ne pas chercher ces deux-la avec ce script.
//
//  REGLE CAMPAGNE (CONSIGNES §0 bis, 9129ea56c) : tout nom lu a l'ecran doit
//  etre un des 5 salaries du jeu avant d'etre garde en preuve -- sinon
//  redaction immediate, jamais le nom brut sur disque.
//
//  BUILD_ATTENDU EN PARAMETRE (argv[2]) : le train 4 n'est pas encore
//  compose au moment d'ecrire ce script.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = process.argv[2] || "index-Bm9QYjqY.js";
const SALARIES_DU_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Jamais un nom brut sur disque s'il n'est pas l'un des 5 salaries du jeu :
 *  on garde le texte SEULEMENT si le nom lu matche exactement l'un d'eux, et
 *  sinon on redige en gardant la forme (longueur) utile au diagnostic. */
function assainirLigne(texteComplet) {
  const sujetConnu = SALARIES_DU_JEU.find((n) => texteComplet.includes(n));
  if (sujetConnu) return { texte: texteComplet, sujet_du_jeu: sujetConnu, assaini: false };
  return {
    texte: null,
    sujet_du_jeu: null,
    assaini: true,
    raison: "aucun nom de salarie du jeu reconnu dans cette ligne -- texte brut non garde (staging partage)",
    longueur_originale: texteComplet.length,
  };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const out = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft", staging: true };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });

    out.build_servi = await lireBuild(c.page);
    if (out.build_servi !== BUILD_ATTENDU) {
      out.arret = `build_servi non conforme (${out.build_servi} != ${BUILD_ATTENDU}) : arrêt immédiat, BLOCKED_ENV`;
      out.ecritures = ecritures; off();
      const dirA = dossierPreuve("A15-TACHE-MANAGER-UNTERKUNFT");
      writeFileSync(join(dirA, `ARRET-BUILD-${out.quand.replace(/[:.]/g, "-")}.json`), JSON.stringify(out, null, 2) + "\n");
      console.log("ARRET BUILD NON CONFORME:", out.build_servi);
      return;
    }

    const dir = dossierPreuve("A15-TACHE-MANAGER-UNTERKUNFT");

    await navigieren(c.page, "/unterkunft").catch(() => {});
    await c.page.waitForTimeout(1200);
    const ongletUebersicht = c.page.locator('[data-anker="unterkunft.seg-uebersicht"]').first();
    await ongletUebersicht.waitFor({ state: "visible", timeout: 15000 });
    await ongletUebersicht.click();
    await c.page.waitForTimeout(1200);

    const section = c.page.locator('[data-anker="unterkunft.uebersicht.suche"]').first();
    const panneauPresent = await section.count().catch(() => 0) > 0;
    out.panneau_suche_present = panneauPresent;

    if (panneauPresent) {
      out.titre_section = await section.textContent().catch(() => null);
      const lignes = c.page.locator('[data-anker="unterkunft.uebersicht.suche.zeile"]');
      const n = await lignes.count().catch(() => 0);
      out.lignes_count = n;
      const detail = [];
      for (let i = 0; i < n; i++) {
        const texte = await lignes.nth(i).textContent().catch(() => "");
        detail.push(assainirLigne((texte || "").trim()));
      }
      out.lignes = detail;
      await section.screenshot({ path: join(dir, "01-panneau-suche-aufgaben.png") }).catch(() => {});
    } else {
      out.note = "panneau absent -- par construction (SucheAufgabenTafel rend null si aucune tache), PAS un ecart en soi : seulement un ecart si un dossier de la fixture est au pas bedarf_bestaetigt sans offre choisie et que ce panneau ne le montre pas. A croiser avec /plan (le Kasten) et l'ecran Entscheidung de ce meme compte avant de conclure.";
      await c.page.screenshot({ path: join(dir, "01-uebersicht-sans-panneau.png") }).catch(() => {});
    }

    out.ecritures = ecritures;
    off();
  } catch (e) {
    out.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("A15-TACHE-MANAGER-UNTERKUNFT");
  const pfad = join(dirJ, `PREUVE-${out.quand.replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("chap12-a15-tache-manager : ECHEC FATAL", e); process.exit(2); });
