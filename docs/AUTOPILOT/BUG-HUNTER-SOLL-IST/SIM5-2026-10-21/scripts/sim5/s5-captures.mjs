// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · LES CAPTURES DE PREUVE.
//
//  REGLE ABSOLUE (CONSIGNES §7) : « Aucune capture ne doit montrer une
//  personne autre que les cinq salaries du jeu ». Le staging porte des
//  fiches reelles importees — mesure du 21.10 : /unterkunft affiche le nom
//  d'une personne qui n'est pas des cinq du jeu.
//
//  Ce script ne capture donc JAMAIS une page ni une liste : il capture UN
//  ELEMENT, et seulement si TOUT son texte est un texte de la maison dans la
//  langue affichee (s5-dico.mjs, `texteSansDonneeEn`). Un element qui ne
//  passe pas ce test n'est pas capture, et le dire est la preuve a sa place.
//
//  LE CHOIX DES ELEMENTS N'EST PAS DEVINE. Il sort du releve de base
//  (`evidence/s5-formes-base-brut.json`), qui note le chemin exact de chaque
//  element deborde ou coupe. On vise donc, un par un :
//   1. le selecteur de langue, qui porte la langue courante ;
//   2. la feuille des six langues, ouverte ;
//   3. le menu de gauche : des libelles d'ecran, jamais une personne ;
//   4. le choix de semaine de la barre haute — releve comme debordant a
//      375 px dans les CINQ langues traduites et pas en allemand : c'est la
//      preuve meme de X16 ;
//   5. les libelles de filtre de /todos et le volet d'explication de
//      /datencenter, egalement releves comme coupes a 375 px ;
//   6. le motif d'un refus, qui doit rester lisible dans chaque langue.
//  Le plan de semaine (`[wochenplan.*]`) est EXCLU par construction : ses
//  elements debordants sont des noms de personnes.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, STAGING } from "./s5-ouvrir.mjs";
import { ankommen, navigieren, languePoser, largeurPoser, dormir, LARGEUR_BUREAU, LARGEUR_TEL } from "./s5-formes.mjs";
import { texteSansDonneeEn, recopiableEn, masquerNombres } from "./s5-dico.mjs";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const DIR = join(RUN, "evidence", "X16-LANG");
mkdirSync(DIR, { recursive: true });
const journal = [];
const LANGUES = ["de", "fr", "en", "tr", "pl", "ro"];

/** Capture UN element, apres avoir verifie que tout son texte est un texte
 *  de la maison DANS LA LANGUE AFFICHEE. Rend ce qui a ete fait, ou pourquoi
 *  rien ne l'a ete. */
async function capturerSiSansDonnee(page, selecteur, nom, ctx) {
  const lang = ctx.langue;
  const loc = page.locator(selecteur).first();
  const n = await loc.count().catch(() => 0);
  if (!n) { journal.push({ nom, ...ctx, selecteur, capture: false, cause: `aucun element ne repond a « ${selecteur} »` }); return false; }
  let txt = "";
  try { await loc.waitFor({ state: "visible", timeout: 6000 }); txt = (await loc.innerText()).trim(); }
  catch (e) { journal.push({ nom, ...ctx, selecteur, capture: false, cause: `element present mais non visible : ${e.message.split("\n")[0]}` }); return false; }
  if (!texteSansDonneeEn(txt, lang)) {
    const lignes = txt.split("\n").map((s) => s.trim()).filter(Boolean);
    journal.push({ nom, ...ctx, selecteur, capture: false,
      cause: "REFUSE PAR LA REGLE DE CONFIDENTIALITE : cet element porte du texte qui n'est pas un texte de la maison (donnee de fiche). Le staging porte des fiches reelles importees ; une capture ne peut pas les emporter.",
      nb_lignes: lignes.length, nb_lignes_de_la_maison: lignes.filter((l) => recopiableEn(l, lang)).length });
    return false;
  }
  const chemin = join(DIR, `${nom}.png`);
  await loc.screenshot({ path: chemin });
  journal.push({ nom, ...ctx, selecteur, capture: true, fichier: `evidence/X16-LANG/${nom}.png`,
    texte_masque: masquerNombres(txt).split("\n").map((s) => s.trim()).filter(Boolean).join(" · ").slice(0, 300) });
  console.log(`  capture : ${nom}.png`);
  return true;
}

/** Les cibles, avec l'ecran qu'il faut avoir ouvert et pourquoi elles sont
 *  la. `largeurs` dit a quelles largeurs la cible a un sens. */
const CIBLES = [
  { nom: "selecteur-langue", ecran: "/lage", sel: "div.jw.mbt-lang",
    pourquoi: "porte la langue courante : la preuve que le choix a pris.", largeurs: [1440, 375] },
  { nom: "menu-de-gauche", ecran: "/lage", sel: "nav.side-nav",
    pourquoi: "les libelles d'ecran traduits, sans aucune personne.", largeurs: [1440] },
  { nom: "barre-choix-semaine", ecran: "/bilanz", sel: "header.mainbar div.wp div.jw > button.jw-knopf",
    pourquoi: "releve comme debordant a 375 px dans les cinq langues traduites, et pas en allemand (X16).", largeurs: [375, 1440] },
  { nom: "filtre-a-verifier", ecran: "/todos", sel: '[data-anker="aufgabe-panel-filter-zu_pruefen"]',
    pourquoi: "libelle de filtre releve comme coupe a 375 px : l'action doit rester lisible.", largeurs: [375] },
  { nom: "volet-explication", ecran: "/datencenter", sel: "details.dz-erkl > summary",
    pourquoi: "resume d'un volet replie, releve comme coupe aux deux largeurs.", largeurs: [375, 1440] },
  { nom: "entete-semaines", ecran: "/quartal", sel: "table.matrix thead th.kwcol",
    pourquoi: "en-tete de colonne releve comme coupe aux deux largeurs.", largeurs: [1440, 375] },
];

const browser = await navigateurS5();
try {
  const c = await ouvrirCompteS5(browser, "p-rolle-unterkunft");
  const page = c.page;
  try {
    await ankommen(page, STAGING, "/");
    for (const largeur of [LARGEUR_BUREAU, LARGEUR_TEL]) {
      await largeurPoser(page, largeur);
      for (const lang of LANGUES) {
        const p = await languePoser(page, lang);
        if (!p.ok) { journal.push({ nom: `pose-langue-${lang}-${largeur}px`, langue: lang, largeur, capture: false, cause: `la langue n'a pas pris : ${p.grund}` }); continue; }
        const ctx = { compte: "p-rolle-unterkunft", langue: lang, htmlLang: p.htmlLang, largeur };
        for (const cible of CIBLES) {
          if (!cible.largeurs.includes(largeur)) continue;
          await navigieren(page, cible.ecran);
          await dormir(500);
          await capturerSiSansDonnee(page, cible.sel, `${cible.nom}-${lang}-${largeur}px`,
            { ...ctx, ecran: cible.ecran, pourquoi_cet_element: cible.pourquoi });
        }
        // LE MOTIF D'UN REFUS, dans chaque langue : /diagnose n'est pas
        // ouvert a ce profil, l'app reste sur son ecran et ecrit pourquoi.
        // Le motif passe par un toast (div.toasts > div.toast, App.jsx:3322),
        // qui s'efface : on le prend tout de suite apres la demande.
        await navigieren(page, "/diagnose");
        await dormir(350);
        await capturerSiSansDonnee(page, "div.toasts div.toast, .jg-err, [role=alert]", `motif-de-refus-${lang}-${largeur}px`,
          { ...ctx, ecran: "/diagnose demande", pourquoi_cet_element: "X16 : le motif du refus doit rester lisible, dans la langue et a 375 px." });
      }
    }
    // LA FEUILLE DES SIX LANGUES, ouverte a 375 px.
    await largeurPoser(page, LARGEUR_TEL);
    await navigieren(page, "/lage");
    await dormir(400);
    await page.click("div.jw.mbt-lang > button.jw-knopf").catch(() => {});
    await dormir(900);
    await capturerSiSansDonnee(page, "div.jw-blatt[role=listbox]", "feuille-des-six-langues-375px",
      { compte: "p-rolle-unterkunft", langue: "ro", largeur: LARGEUR_TEL, ecran: "/lage",
        pourquoi_cet_element: "les six langues offertes, telles qu'elles sont ecrites dans le selecteur." });
    await page.keyboard.press("Escape").catch(() => {});
  } finally { await fermerCompteS5(c); }
} finally { await browser.close().catch(() => {}); }

const faites = journal.filter((x) => x.capture);
writeFileSync(join(DIR, "journal-des-captures.json"), JSON.stringify({
  schema: "sim5-s5-captures-v2", ligne: "S5", le: new Date().toISOString(), staging: STAGING,
  regle: "une capture ne porte qu'UN element, et seulement si tout son texte est un texte de la maison dans la langue affichee (CONSIGNES §7).",
  cibles_choisies_depuis: "evidence/s5-formes-base-brut.json — le chemin exact des elements debordes ou coupes.",
  exclu_par_construction: "le plan de semaine ([wochenplan.*]) : ses elements debordants sont des noms de personnes.",
  nb_captures: faites.length, nb_refusees: journal.length - faites.length,
  captures: journal,
}, null, 1));
console.log(`\n${faites.length} capture(s) faite(s), ${journal.length - faites.length} refusee(s) ou impossible(s) — evidence/X16-LANG/journal-des-captures.json`);
