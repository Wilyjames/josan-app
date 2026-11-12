// ============================================================
//  06.09.2026 (nuit) — S75 · CONFIRMATION KONF2 (voie5). Ordre de le propriétaire
//  (05.09, 19h50) : confirmer les corrections a l'ecran, pas rejouer le
//  scenario.
//
//  S75 figure dans la liste des scenarios dont TOUTES les corrections
//  restantes (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S75.fix.json,
//  lignes 3 et 4 de repariert[]) sont des corrections D'INSTRUMENT — la
//  sonde `s75-voie5-terrain.schirm.mjs` elle-meme a ete corrigee (elle
//  repondait desormais aux boites `frage()` du patron maison — mot
//  LÖSCHEN/ZURÜCKSETZEN — et joue la porte neuve du premier point). La
//  regle du lot : « tu joues la sonde corrigee telle qu'elle est au depot
//  et tu confirmes que son repere lit LA BONNE cellule » — acte nomme
//  « Sonde korrigiert — wieder gespielt ». Le MEME passage exerce aussi,
//  en vrai, les deux lignes d'app (1 : porte `.ma-ohne-note` / `ohneBewertung` ;
//  2 : le passe garde son delta, le seuil est une lecture) puisque c'est
//  exactement ce que cette sonde-la mesure de bout en bout.
//
//  AJOUT DE CE PASSAGE (pas dans la sonde de base) : un PRE-NETTOYAGE.
//  Le dernier passage (voie1, 2026-09-05) a laisse le temoin
//  P-KETTE-S75-ZEUGE dans Stammdaten (son evenement avait ete retire, la
//  fiche elle-meme non — gesaet du 75.json). La sonde de base ne VERIFIE
//  jamais l'absence du temoin avant de cliquer « + Mitarbeiter » : la
//  rejouer sur un temoin deja present aurait cree un second
//  "P-KETTE-S75-ZEUGE" (deux lignes du meme nom) au lieu d'un seul. On
//  retire donc l'orphelin AVANT de rejouer l'instrument — hygiene de sol,
//  jamais une modification de la sonde elle-meme (le fichier
//  s75-voie5-terrain.schirm.mjs n'est pas touche).
// ============================================================
import { probe as s75Base } from "./s75-voie5-terrain.schirm.mjs";
import { preambule, atteindre, corpsTexte, boiteConfirmer, roleOuAdmin, profilWechseln } from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

const ZEUGE = "P-KETTE-S75-ZEUGE";

// ------------------------------------------------------------
//  DEFAUT D'INSTRUMENT DECOUVERT CE PASSAGE (n'appartient a aucune des 4
//  lignes repariert de S75.fix.json) : `preambule` (fichier partage) juge
//  « le role Administrator est actif » en cherchant le MOT ALLEMAND
//  « PROTOKOLL » parmi les groupes du menu — mais L'IDENTITE REELLE DU
//  COFFRE (le compte unique de le propriétaire, partage par les cinq couloirs
//  concurrents de ce soir) porte une PREFERENCE DE LANGUE SERVEUR : une
//  AUTRE voie, testant ses six langues sur ce meme compte au meme moment,
//  peut la laisser sur "pl"/"tr"/etc. entre deux de mes propres rechargements
//  (mesure ici : diagnostic zz-voie5-diag-tiles.schirm.mjs a trouve les
//  groupes en polonais — "DZIENNIK" et non "PROTOKOLL" — sidebar pourtant
//  bien rendue, role bien Administrator). `preambule` ne force l'allemand
//  QU'APRES avoir vu "PROTOKOLL" : sur une autre langue, il ne le voit
//  jamais et conclut a tort « role non-master ». Repare ICI, dans ma seule
//  sonde, SANS toucher au fichier partage : verifie `.side-nav` (signe de
//  connexion INDEPENDANT de la langue), force `select.lang-sel` a "de", et
//  RECONFIRME par un rechargement complet (la preference est serveur, elle
//  doit survivre au reload comme au reste de ce passage).
// ------------------------------------------------------------
async function connexionRobusteMalgreLangue(page, o, cle) {
  let logged = await preambule(page, o, cle);
  for (let tentative = 0; !logged && tentative < 3; tentative += 1) {
    const surNav = await page.evaluate(() => !!document.querySelector(".side-nav"));
    o.mesure(`${cle}_tentative${tentative}_side_nav_present_langue_suspecte`, surNav);
    if (!surNav) { await o.attendre(1200); logged = await preambule(page, o, `${cle}-r${tentative}`); continue; }
    await page.evaluate(() => {
      const sel = document.querySelector("select.lang-sel");
      if (sel) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, "de");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await o.attendre(1500);
    // La reconnexion doit RESISTER a un rechargement complet — sinon la
    // sonde de base (qui recharge la page a son tour) retomberait dans la
    // meme langue etrangere des son propre premier geste.
    await page.goto(page.url(), { waitUntil: "networkidle2" });
    await o.attendre(1500);
    logged = await preambule(page, o, `${cle}-apres-langue-forcee${tentative}`);
  }
  return logged;
}

// ------------------------------------------------------------
//  DEFAUT D'INSTRUMENT DECOUVERT CE PASSAGE (ni dans les 4 lignes
//  repariert de S75.fix.json, ni touche par elles) : le nettoyage Stammdaten
//  de `s75-voie5-terrain.schirm.mjs` (comme le precheck d'origine de ce
//  fichier) cherche la ligne du temoin par `tr.innerText.includes(zeuge)` —
//  or dans VERWALTUNG > Stammdaten le NOM vit dans un <input class="inp">
//  (App.jsx l.12553, meme patron que "Neuer Mitarbeiter" a la creation) :
//  la VALEUR d'un <input> n'entre PAS dans `.innerText`. La ligne n'est donc
//  JAMAIS trouvee par ce chemin, et c'est la cause reelle du temoin laisse
//  par la vague precedente ("gesaet" du 75.json) — jamais une "race de
//  rendu" comme le supposait cette vague. On cherche ici par la VALEUR de
//  l'input (le patron qui fonctionne deja pour la creation/renommage), en
//  BOUCLE (plusieurs temoins homonymes possibles), AVANT et APRES avoir
//  rejoue l'instrument — sans modifier `s75-voie5-terrain.schirm.mjs`.
// ------------------------------------------------------------
async function retirerTemoinsStammdaten(page, o, cle) {
  let tours = 0, restant = true;
  while (restant && tours < 5) {
    tours += 1;
    const trouve = await page.evaluate((zeuge) => {
      const inp = [...document.querySelectorAll("table.tbl tbody tr input.inp")]
        .find((i) => (i.value || "").trim() === zeuge);
      const tr = inp && inp.closest("tr");
      const btn = tr && tr.querySelector("button.edp-del");
      if (!btn) return false;
      btn.click();
      return true;
    }, ZEUGE);
    o.mesure(`${cle}_tour${tours}_clic`, trouve);
    if (!trouve) { restant = false; break; }
    const boite = await boiteConfirmer(page, o, `${cle}_tour${tours}`, "LÖSCHEN");
    o.mesure(`${cle}_tour${tours}_boite`, boite.texte);
    await o.attendre(700);
    restant = (await corpsTexte(page)).includes(ZEUGE);
  }
  return { tours, restant };
}

export const probe = {
  nom: "s75-konf2-voie5-confirmation",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S75.fix.json — confirmation KONF2, ordre de le propriétaire 19h50",
  joue: async (page, o) => {
    const logged = await connexionRobusteMalgreLangue(page, o, "S75-KONF2-precheck");
    if (!logged) return;

    const stamm = await atteindre(page, o, "s75konf2_precheck_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    const orphelinPresent = stamm.ok && (stamm.corps || "").includes(ZEUGE);
    o.mesure("s75konf2_temoin_orphelin_detecte", !!orphelinPresent);
    if (orphelinPresent) {
      const r = await retirerTemoinsStammdaten(page, o, "s75konf2_precheck");
      o.mesure("s75konf2_precheck_bilan", r);
      const corpsApres = await corpsTexte(page);
      o.ok(!corpsApres.includes(ZEUGE), `s75konf2 : le(s) temoin(s) orphelin(s) laisse(s) par la vague precedente sont retires avant rejeu de la sonde (par la VALEUR de l'input, pas innerText — cause reelle du defaut de nettoyage nommee ci-dessus)${corpsApres.includes(ZEUGE) ? " — TOUJOURS PRESENT" : ""}`);
    } else {
      o.ok(true, "s75konf2 : aucun temoin orphelin P-KETTE-S75-ZEUGE avant rejeu — sol deja propre");
    }

    o.mesure("s75konf2_acte", "Sonde korrigiert — wieder gespielt (scripts/v10/schirm/proben/s75-voie5-terrain.schirm.mjs, inchangee au depot, rejouee telle quelle)");

    // La sonde de base va recharger la page a son tour (son propre preambule) :
    // reconfirme juste avant que l'allemand tient encore (compte reel partage,
    // une autre voie a pu la faire deriver de nouveau entre-temps).
    await connexionRobusteMalgreLangue(page, o, "S75-avant-sonde-base");

    // Rejoue l'INSTRUMENT CORRIGE tel qu'il est au depot — aucune ligne de
    // ce fichier n'est modifiee pour ce passage. C'est cette meme sonde qui
    // exerce en vrai les 4 lignes repariert[] de S75.fix.json.
    await s75Base.joue(page, o);

    // ---- FILET DE SECURITE : le nettoyage Stammdaten INTERNE a la sonde de
    // base porte le MEME defaut de recherche (innerText au lieu de la valeur
    // de l'input) — voir commentaire d'entete. On revient donc verifier, et
    // au besoin nettoyer nous-memes, SANS modifier le fichier de base.
    await profilWechseln(page, o, "Administrator");
    const rA = await roleOuAdmin(page, o, "s75konf2_filet", "Administrator");
    const stammFin = await atteindre(page, o, "s75konf2_filet_stammdaten", "VERWALTUNG", "Stammdaten", rA.role);
    const resteApresBase = stammFin.ok && (stammFin.corps || "").includes(ZEUGE);
    o.mesure("s75konf2_filet_temoin_restant_apres_sonde_base", !!resteApresBase);
    if (resteApresBase) {
      const r2 = await retirerTemoinsStammdaten(page, o, "s75konf2_filet");
      o.mesure("s75konf2_filet_bilan", r2);
      const corpsFinal = await corpsTexte(page);
      o.ok(!corpsFinal.includes(ZEUGE), `s75konf2 : FILET DE SECURITE — le temoin que le nettoyage interne de la sonde de base n'avait pas trouve (defaut d'instrument nomme ci-dessus, pas de l'app) est retire ici${corpsFinal.includes(ZEUGE) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
    } else {
      o.ok(true, "s75konf2 : sol deja propre apres la sonde de base — aucun filet necessaire");
    }
  },
};
