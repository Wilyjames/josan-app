// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · LES CAPTURES DE PREUVE.
//
//  REGLE ABSOLUE (CONSIGNES §7) : « Aucune capture ne doit montrer une
//  personne autre que les cinq salaries du jeu ». Le staging porte des
//  fiches reelles importees — mesure du 21.10 : /unterkunft affiche le nom
//  d'une personne qui n'est pas des cinq du jeu.
//
//  Ce script ne capture donc JAMAIS une page ni une liste : il capture UN
//  ELEMENT, et seulement si TOUT son texte est un texte de la maison
//  (s5-dico.mjs). Un element qui ne passe pas ce test n'est pas capture, et
//  le dire est la preuve a sa place.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, STAGING } from "./s5-ouvrir.mjs";
import { ankommen, navigieren, languePoser, largeurPoser, dormir, LARGEUR_BUREAU, LARGEUR_TEL } from "./s5-formes.mjs";
import { texteSansDonnee, estTexteDeLaMaison, masquerNombres } from "./s5-dico.mjs";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const DIR = join(RUN, "evidence", "X16-LANG");
mkdirSync(DIR, { recursive: true });
const journal = [];

/** Capture UN element designe par un selecteur, apres avoir verifie que tout
 *  son texte est un texte de la maison. Rend ce qui a ete fait, ou pourquoi
 *  rien ne l'a ete. */
async function capturerSiSansDonnee(page, selecteur, nom, contexte) {
  const loc = page.locator(selecteur).first();
  const n = await loc.count().catch(() => 0);
  if (!n) { journal.push({ nom, ...contexte, capture: false, cause: `aucun element ne repond a « ${selecteur} »` }); return; }
  let txt = "";
  try { await loc.waitFor({ state: "visible", timeout: 6000 }); txt = (await loc.innerText()).trim(); }
  catch (e) { journal.push({ nom, ...contexte, capture: false, cause: `element present mais non visible : ${e.message.split("\n")[0]}` }); return; }
  if (!texteSansDonnee(txt)) {
    const lignes = txt.split("\n").map((s) => s.trim()).filter(Boolean);
    journal.push({ nom, ...contexte, capture: false,
      cause: "REFUSE PAR LA REGLE DE CONFIDENTIALITE : cet element porte du texte qui n'est pas un texte de la maison (donnee de fiche). Le staging porte des fiches reelles importees ; une capture ne peut pas les emporter.",
      nb_lignes: lignes.length, nb_lignes_de_la_maison: lignes.filter(estTexteDeLaMaison).length });
    return;
  }
  const chemin = join(DIR, `${nom}.png`);
  await loc.screenshot({ path: chemin });
  journal.push({ nom, ...contexte, capture: true, fichier: `evidence/X16-LANG/${nom}.png`, texte_masque: masquerNombres(txt).slice(0, 300) });
  console.log(`  capture : ${nom}.png`);
}

const browser = await navigateurS5();
try {
  const c = await ouvrirCompteS5(browser, "p-rolle-unterkunft");
  try {
    await ankommen(c.page, STAGING, "/");
    for (const largeur of [LARGEUR_BUREAU, LARGEUR_TEL]) {
      await largeurPoser(c.page, largeur);
      for (const lang of ["de", "tr", "ro"]) {
        const p = await languePoser(c.page, lang);
        if (!p.ok) { journal.push({ nom: `selecteur-${lang}-${largeur}`, capture: false, cause: p.grund }); continue; }
        const ctx = { compte: "p-rolle-unterkunft", langue: lang, htmlLang: p.htmlLang, largeur };
        // 1. LE SELECTEUR DE LANGUE lui-meme : il porte la langue courante.
        await capturerSiSansDonnee(c.page, "div.jw.mbt-lang", `selecteur-langue-${lang}-${largeur}px`, ctx);
        // 2. LE MENU DE GAUCHE : des libelles de vues, jamais une personne.
        await navigieren(c.page, "/unterkunft");
        await dormir(400);
        await capturerSiSansDonnee(c.page, "nav.side-nav", `menu-${lang}-${largeur}px`, { ...ctx, ecran: "/unterkunft" });
        // 3. LE TITRE DE L'ECRAN /unterkunft.
        await capturerSiSansDonnee(c.page, "main h1, main .kopf-titel, main h2", `titre-unterkunft-${lang}-${largeur}px`, { ...ctx, ecran: "/unterkunft" });
      }
    }
    // 4. LA FEUILLE DU SELECTEUR OUVERTE a 375 px : les six langues offertes.
    await largeurPoser(c.page, LARGEUR_TEL);
    await c.page.click("div.jw.mbt-lang > button.jw-knopf").catch(() => {});
    await dormir(800);
    await capturerSiSansDonnee(c.page, "div.jw-blatt[role=listbox]", "feuille-des-six-langues-375px", { compte: "p-rolle-unterkunft", largeur: LARGEUR_TEL });
    await c.page.keyboard.press("Escape").catch(() => {});
  } finally { await fermerCompteS5(c); }
} finally { await browser.close().catch(() => {}); }

writeFileSync(join(DIR, "journal-des-captures.json"), JSON.stringify({
  schema: "sim5-s5-captures-v1", ligne: "S5", le: new Date().toISOString(),
  regle: "une capture ne porte qu'UN element, et seulement si tout son texte est un texte de la maison (CONSIGNES §7).",
  captures: journal,
}, null, 1));
console.log(`\n${journal.filter((x) => x.capture).length} capture(s) faite(s), ${journal.filter((x) => !x.capture).length} refusee(s) ou impossible(s) — evidence/X16-LANG/journal-des-captures.json`);
