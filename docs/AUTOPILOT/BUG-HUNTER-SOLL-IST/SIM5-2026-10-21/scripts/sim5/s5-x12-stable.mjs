// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · FERMER LE BLANC BL-X12-01.
//
//  Un premier relevé a lu 350 lignes sur /unterkunft, puis 9 après
//  rechargement. C'etait peut-etre un defaut de persistance — c'etait
//  peut-etre mon impatience : 9 lignes est exactement la taille d'un
//  squelette encore en train de se remplir. Rendu en BLANC nomme plutot
//  qu'en ecart.
//
//  Ici, on ne lit plus au hasard du temps : on attend que l'ecran SE
//  STABILISE (trois relevés de suite au meme nombre de lignes, a une seconde
//  d'intervalle), avant ET apres le rechargement, puis on compare. Un ecran
//  qui ne se stabilise pas en 60 s le DIT, au lieu de rendre son dernier
//  chiffre comme une verite.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, STAGING, COMPTES_S5 } from "./s5-ouvrir.mjs";
import { ankommen, navigieren, languePoser, releverDansLaPage, dormir } from "./s5-formes.mjs";
import { recopiable, masquerNombres } from "./s5-dico.mjs";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");

/** Lit l'ecran jusqu'a ce qu'il ne bouge plus : trois relevés consecutifs au
 *  meme nombre de lignes. Rend aussi le chemin parcouru, pour qu'on voie le
 *  remplissage au lieu de le supposer. */
async function jusquAStabilite(page, { timeoutMs = 60000, consecutifs = 3 } = {}) {
  const chemin = [];
  const fin = Date.now() + timeoutMs;
  let dernier = -1, pareils = 0, r = null;
  for (;;) {
    r = await page.evaluate(releverDansLaPage, { racineSel: "main" });
    chemin.push({ t: Math.round((timeoutMs - (fin - Date.now())) / 100) / 10, lignes: r.nb_lignes });
    if (r.nb_lignes === dernier) pareils++; else { pareils = 1; dernier = r.nb_lignes; }
    if (pareils >= consecutifs) return { stable: true, lignes: r.nb_lignes, chemin, releve: r };
    if (Date.now() > fin) return { stable: false, lignes: r.nb_lignes, chemin, releve: r };
    await dormir(1000);
  }
}

const sig = (r) => r.lignes.filter(recopiable).map(masquerNombres).sort();

const R = {
  schema: "sim5-s5-x12-stable-v1", ligne: "S5", crosscut: "X12-PERSIST",
  ferme: "BL-X12-01", mesure_le: new Date().toISOString(),
  staging: STAGING, niveau_preuve: "BROWSER_STAGING",
  methode: "trois relevés consecutifs au meme nombre de lignes, a une seconde d'intervalle, AVANT et APRES le rechargement. Un ecran qui ne se stabilise pas en 60 s le dit.",
  ecrans: {},
};

// REMESURE 24.10 — repartage de comptes (d2, 17h51) : p-rolle-fahrgemeinschaft
// est passe a S5B, je ne m'y connecte plus. Restreint a mon seul compte.
const COMPTES_S5_REMESURE = ["p-rolle-unterkunft"];

const browser = await navigateurS5();
try {
  for (const konto of COMPTES_S5_REMESURE) {
    const c = await ouvrirCompteS5(browser, konto);
    try {
      await ankommen(c.page, STAGING, "/");
      await languePoser(c.page, "de");
      for (const v of ["unterkunft", "fahrgemeinschaft"]) {
        const cle = `${konto} /${v}`;
        await navigieren(c.page, `/${v}`);
        const avant = await jusquAStabilite(c.page);
        await c.page.reload({ waitUntil: "domcontentloaded" });
        await ankommen(c.page, STAGING, `/${v}`);
        const apres = await jusquAStabilite(c.page);
        const sA = sig(avant.releve), sB = sig(apres.releve);
        R.ecrans[cle] = {
          avant_rechargement: { stable: avant.stable, lignes: avant.lignes, chemin: avant.chemin },
          apres_rechargement: { stable: apres.stable, lignes: apres.lignes, chemin: apres.chemin },
          memes_lignes: avant.lignes === apres.lignes,
          meme_texte_de_la_maison: sA.join("\u0001") === sB.join("\u0001"),
          nb_textes_de_la_maison: { avant: sA.length, apres: sB.length },
          seulement_avant: sA.filter((s) => !sB.includes(s)).slice(0, 12),
          seulement_apres: sB.filter((s) => !sA.includes(s)).slice(0, 12),
        };
        console.log(`${cle} : avant ${avant.lignes} ligne(s) (stable=${avant.stable}) ; apres rechargement ${apres.lignes} (stable=${apres.stable}) ; meme texte de la maison : ${R.ecrans[cle].meme_texte_de_la_maison}`);
      }
    } finally { await fermerCompteS5(c); }
  }
} finally { await browser.close().catch(() => {}); }

mkdirSync(join(RUN, "evidence", "s5-transversaux"), { recursive: true });
writeFileSync(join(RUN, "evidence", "s5-transversaux", "x12-stabilite.json"), JSON.stringify(R, null, 1));
console.log("\necrit : evidence/s5-transversaux/x12-stabilite.json");
