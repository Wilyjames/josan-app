// ============================================================
//  V10 · R08 — TEST 13 (creer/copier une semaine) x TEST 24 / entree 62
//  (la Wochen-Uebersicht offre le futur sans fin), joues ENSEMBLE a
//  l'ecran sur le MEME geste : une semaine FUTURE VIDE, choisie pour
//  ENJAMBER le Nouvel An (le piege exact du n°188/n191, dates.js
//  montagVonWeekTag), creee depuis la Wochen-Uebersicht, puis copiee
//  (+7 jours) pour prouver A5 "copie d'une semaine vide" et A6 "la
//  copie" sans effet de bord.
//
//  RIEN DE REEL N'EST TOUCHE : aucun Mitarbeiter, aucune Baustelle
//  reelle, aucun appel au geocodeur/OSRM (le bandeau Entfernungs-Matrix
//  est SEULEMENT LU, jamais son bouton "Matrix fuellen" -- ce geste
//  ferait tourner un lot reel de centaines d'appels a un service
//  public et des ecritures en production, hors de portee d'un tick de
//  MESURE isole ; laisse en RESERVE explicite pour un tick dedie).
//
//  Utilise le pilote officiel (28.08, un seul navigateur pour tout le
//  tick, attente qui ecoute) -- jamais un pilote reecrit a la main.
// ============================================================
import { ecran, klick, stabil, text, bild, fehler } from "../fahrer.mjs";

const constats = { erreurs_console: [] };

try {
  const page = await ecran({ profil: "Administrator" });

  await klick("PLANUNG");
  await klick("Wochen-Übersicht");
  await stabil();
  const t0 = await text();
  if (!/Wochen-Übersicht|Übersicht ·/.test(t0) && !/KW\d/.test(t0)) {
    throw new Error("l'ecran Wochen-Übersicht ne s'est pas rendu");
  }
  await bild("r08-t1324-a-ubersicht-avant.jpeg");

  // Lire les cellules "+ KW.." deja proposees (annee lisible dans <small>,
  // format weekTagFor : JJ.MM-JJ.MM.AA -- l'annee du LUNDI se deduit du
  // mois de FIN si le mois de debut lui est superieur, cf n191).
  const lireZukunft = () => page.evaluate(() => {
    const ths = [...document.querySelectorAll("th.kwcol")];
    return ths.filter((th) => (th.innerText || "").includes("＋ KW")).map((th) => ({
      texte: th.innerText.replace(/\n/g, " ").trim(),
    }));
  });

  let zuk = await lireZukunft();
  constats.zukunft_initiale = { nombre: zuk.length, exemples: zuk.slice(0, 3).map((z) => z.texte) };

  // Cherche une case qui ENJAMBE le Nouvel An : son petit texte "JJ.MM-JJ.MM.AA"
  // porte un mois de FIN (01, janvier) et un mois de DEBUT de fin d'annee (12).
  const cheval = (z) => /-\s*0?1\.\d{2}\.\d{2}$/.test(z.texte) || /1[2]\.\d{2}-0?1\./.test(z.texte);
  let essais = 0;
  while (!zuk.some(cheval) && essais < 6) {
    const clique = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("th.kwcol")].find((th) => (th.innerText || "").includes("+12"));
      if (!btn) return false;
      btn.click(); return true;
    });
    if (!clique) break;
    await stabil();
    zuk = await lireZukunft();
    essais++;
  }
  constats.extension_weitere_wochen = { clics: essais, nombre_apres: zuk.length, a_trouve_un_a_cheval: zuk.some(cheval) };
  await bild("r08-t1324-b-ubersicht-etendue.jpeg");

  const cible = zuk.find(cheval) || zuk[zuk.length - 1];
  if (!cible) throw new Error("aucune semaine future proposee — impossible de continuer");
  constats.semaine_ciblee = cible.texte;

  // Clic sur la case ciblee (cree + ouvre, via `anlegen` -> go("plan")).
  const clicCree = await page.evaluate((texteCible) => {
    const th = [...document.querySelectorAll("th.kwcol")].find((t) => (t.innerText || "").replace(/\n/g, " ").trim() === texteCible);
    if (!th) return false;
    th.click(); return true;
  }, cible.texte);
  if (!clicCree) throw new Error("clic sur la case '+ KW' ciblee a echoue");
  await stabil();
  await bild("r08-t1324-c-semaine-creee-ouverte.jpeg");

  // ---- TEST 13 : l'en-tete dit le vrai (n164) ----
  const entete = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    const opt = sel ? sel.selectedOptions[0] : null;
    return opt ? opt.textContent.trim() : null;
  });
  constats.entete_semaine_creee = entete;
  // Format attendu : "KW NN · JJ.MM-JJ.MM.AA" -- une seule annee, en fin de plage.
  constats.entete_format_ok = !!(entete && /^KW\s*\d{1,2}\s*·\s*\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/.test(entete));

  // ---- Semaine reellement VIDE (A5 : bord "semaine vide") ----
  const videAvant = await page.evaluate(() => document.querySelectorAll(".wm-card").length);
  constats.blocs_avant_copie = videAvant;

  // ---- Bandeau Entfernungs-Matrix : LU SEULEMENT, jamais son bouton reseau ----
  const geoBanniere = await page.evaluate(() => {
    const b = document.querySelector("#geo-lauf");
    if (!b) return null;
    return {
      texte: b.innerText.replace(/\n/g, " | ").trim().slice(0, 400),
      porte_un_bouton_matrix_fuellen: !![...b.querySelectorAll("button")].find((x) => (x.innerText || "").includes("Matrix füllen")),
    };
  });
  constats.geo_banniere = geoBanniere;

  // ---- TEST 13 : "Woche kopieren -> +7 Tage" sur une semaine VIDE ----
  const copieOk = await klick("Woche kopieren");
  constats.clic_copier_ok = copieOk;
  await stabil();
  const enteteApresCopie = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    const opt = sel ? sel.selectedOptions[0] : null;
    return opt ? opt.textContent.trim() : null;
  });
  constats.entete_apres_copie = enteteApresCopie;
  constats.la_vue_a_bascule_sur_la_copie = !!(entete && enteteApresCopie && entete !== enteteApresCopie);
  const blocsApresCopie = await page.evaluate(() => document.querySelectorAll(".wm-card").length);
  constats.blocs_apres_copie = blocsApresCopie;
  await bild("r08-t1324-d-apres-copie.jpeg");

  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
}
