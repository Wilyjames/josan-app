// ============================================================
//  SCHIRM · R01 · A9 (L'ÉCRAN) — la matrice de l'Œil, jouée sur les
//  écrans du Lohn EN PRODUCTION, AVEC SESSION (là où l'Œil lui-même
//  — scripts/v10/oeil/oeil.mjs — ne mesure qu'un seul écran PUBLIC,
//  l'Anmeldung, sur un build local : l'app n'a aucune route par écran
//  et aucune session ne s'y ouvre).
//
//  ORIGINE, verbatim (dossier R01, rubrique A9) : « Matrice de l'Œil
//  sur les écrans du Lohn (sondes de session) : largeurs, thèmes, lois
//  L1 à L4 ; les tableaux de paie défilent dans leur cadre, aucun
//  montant tronqué. »
//
//  CE QUE CETTE SONDE MESURE, aux TROIS largeurs de l'Œil (handy 375,
//  tablette 768, arbeitsplatz 1440 — même matrice, mêmes noms), sur
//  DEUX écrans réels du Lohn (LOHN-MONAT — AUTOMATISCH, le tableau
//  récapitulatif de tous les Mitarbeiter ; STUNDENZETTEL/Nachweis, le
//  damier et le panneau Lohnkosten d'un témoin) :
//    L1 — aucun défilement horizontal du CORPS de page ;
//    L2 — sur handy (mobile), toute cible interactive visible fait au
//         moins 44 px dans sa plus petite dimension (loi du pouce) ;
//    L3 — tout tableau plus large que son cadre défile dans un
//         ancêtre à overflow-x auto/scroll (`.table-scroll`, styles.js
//         l.306/1540/2746) — jamais le corps de page ;
//    « aucun montant tronqué » — aucune cellule dont le texte rendu
//         porte « € » ne déborde de sa PROPRE boîte (scrollWidth >
//         clientWidth) : un texte qui s'enveloppe grandit en hauteur,
//         jamais en largeur — un dépassement horizontal est le signe
//         d'un montant coupé, pas d'un retour à la ligne normal.
//
//  L4 (zéro erreur console) N'EST PAS RÉ-IMPLÉMENTÉE ICI : le CADRE
//  SCHIRM lui-même (scripts/v10/schirm/schirm.mjs l.142-186) capte déjà
//  TOUTE erreur de console sur `page` du premier geste au dernier et
//  fait rougir le VERDICT de la sonde entière — dupliquer cette loi
//  ferait double emploi avec ce que la doctrine du cadre garantit déjà
//  à CHAQUE sonde « sitzung ».
//
//  CE QUI RESTE HORS PORTÉE, ET POURQUOI (même famille de risque que la
//  moitié non fermée d'A8, `lohn-export-bleibt-deutsch.schirm.mjs`) :
//  le THÈME (hell/dunkel) N'EST PAS BASCULÉ. Lu dans le code avant
//  d'écrire cette sonde (src/legacy/App.jsx l.328, 413, 1559, 1600,
//  8740) : le bouton 🌙/☀️ écrit `ui.theme` dans la MÊME clé GLOBALE
//  `app:ui` que la langue et la taille de police (persistée par
//  `spiegelSchreiben`, comme `app:stammdaten`) — ce n'est ni une
//  préférence de navigateur ni de profil, et rien ne lit
//  `prefers-color-scheme` (contrairement à l'Œil local, qui peut se le
//  permettre parce qu'il tourne sur un build isolé, jamais sur la
//  production réelle). Le basculer depuis cette sonde changerait le
//  thème affiché à TOUS les utilisateurs réels de josan-cockpit.de
//  jusqu'à restauration — un risque que Wortlaut 174 interdit
//  d'assumer pour une mesure. Cette sonde mesure donc les TROIS
//  largeurs sur le SEUL thème par défaut (« hell »), sans y toucher ;
//  la piste pour qui fermera l'autre moitié est la même qu'A8 : un
//  réglage par Mitarbeiter, ou un appel direct au rendu SANS passer
//  par `setUi`/`spiegelSchreiben`.
//
//  LEÇON PAYÉE EN ÉCRIVANT CETTE SONDE, PAS UN DÉFAUT DE L'APP :
//  `page.setViewport({ isMobile: true, hasTouch: true })` — la même
//  émulation que l'Œil (`oeil.mjs`) utilise SANS conséquence sur son
//  build local isolé — fait RECHARGER l'app en PRODUCTION, avec
//  session : l'écran retombe sur « JOSAN COCKPIT WIRD GELADEN » et
//  toute la navigation faite jusque-là (rôle, section, Mitarbeiter,
//  mois) est perdue, pour les TROIS largeurs restantes de la boucle
//  (mesuré : `document.querySelectorAll("table")` rend 0 aux trois
//  largeurs après le premier changement `isMobile`). Ce n'est pas un
//  bord réel — aucun utilisateur ne bascule son appareil en mode
//  tactile EN COURS DE SESSION — c'est un artefact de l'INSTRUMENT
//  (changer le drapeau `mobile` de l'émulation Chrome force une
//  réinitialisation du contexte). Cette sonde mesure donc les trois
//  largeurs SANS `isMobile`/`hasTouch` (largeur/hauteur seules,
//  responsive par CSS media query, comme le reste de l'app) — L2 (la
//  loi du pouce) reste mesurée à la largeur `handy`, simplement sans
//  émulation tactile.
//
//  ------------------------------------------------------------------
//  CE QUE LA NUIT DU 02→03.09.2026 A CHANGÉ DANS CETTE SONDE (elle
//  n'avait pas rebougé depuis le 28.08 02:37). Quatre corrections, et
//  aucune ne touche l'application — toutes touchent l'INSTRUMENT :
//
//  1) LE MOIS NE S'ÉCRIT PLUS À LA MAIN (K-1414, puis le banc
//     v10.keine-sonde-friert-ein-datum-ein). `MONAT = "2026-08"` était
//     vrai le 28.08 et faux le 1er septembre à minuit : le sélecteur de
//     mois du Nachweis n'offre que les mois qui portent un Einsatz, et
//     poser une valeur absente de la liste laisse le <select> vide —
//     l'écran retombe sur « Bitte einen Mitarbeiter wählen. », aucun
//     tableau ne se rend, et la sonde aurait accusé l'app d'un écran
//     manquant. Le mois se lit désormais À L'HORLOGE (`monatJetzt()`,
//     partagé par scripts/v10/schirm/lohn-monat-suchen.mjs) et, s'il
//     n'est pas dans la liste, on prend le PLUS RÉCENT mois offert —
//     dans les deux cas la sonde DIT lequel elle a pris.
//
//  2) L'ÉCRAN « LOHN-MONAT — AUTOMATISCH » CHOISIT SON MOIS AVANT DE
//     LIRE (K-1414 ; K-1417 : le mois courant est TOUJOURS dans la
//     barre, même vide, donc l'atterrissage peut tomber sur un mois
//     SANS aucune ligne). « au moins un tableau rendu » et « au moins
//     une cellule € lue » ne sont pas des lois de l'app : ce sont les
//     CONDITIONS de la mesure. Elles ne se jugent donc que sur un mois
//     dont on a vérifié qu'il porte la ligne du témoin, en reculant (et
//     désormais en avançant) avec l'outil partagé.
//
//  3) Q22, TRANCHÉE PAR LE PROPRIÉTAIRE LE 02.09 — « le label qui active fait
//     foi ». La loi du pouce se mesurait ici sur la boîte de l'ÉLÉMENT :
//     un radio natif fait 13x13 dans tous les navigateurs alors que le
//     <label> qui l'enveloppe et l'active mesurait 321x56 (K-1435). La
//     cible effective est donc le label englobant, comme dans
//     chrome-handy-daumen.schirm.mjs — et le compte BRUT reste dit à
//     côté (`fautifs_roh_nb`) : un chiffre qui baisse parce que
//     l'instrument a changé d'avis ne prouve rien.
//
//  4) LE SOL SE REND TOUJOURS. Le viewport était remis à 1280x900 à la
//     DERNIÈRE ligne de `joue` : une exception au milieu de la matrice
//     laissait l'onglet à 375 px pour la sonde suivante de la volée.
//     La remise est passée dans un `finally`.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import { l2Urteil } from "../_a9-daumen.mjs";
// Le mois courant se lit à l'horloge, et le geste est donné UNE fois pour
// toutes les sondes du Lohn — on ne le réécrit pas ici (03.09.2026).
import { monatJetzt, monatMitZeileSuchen, monatFehlschlagSatz } from "../../lohn-monat-suchen.mjs";

const MA = "P-R01-VOLLZEIT";

const LARGEURS = [
  { nom: "handy", largeur: 375, hauteur: 812, mobile: true },
  { nom: "tablette", largeur: 768, hauteur: 1024, mobile: false },
  { nom: "arbeitsplatz", largeur: 1440, hauteur: 900, mobile: false },
];

// Copié tel quel de lohn-verlauf-temoin.schirm.mjs (A13) : le rôle
// actif est un état CLIENT persistant qui peut être plus étroit que ce
// que la session permet (leçon A5, 27.08 soir) — on l'élargit toujours
// explicitement plutôt que de le supposer hérité d'un lauf antérieur.
async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("a9_diag_profil_bascule_absente", true); return false; }
    await o.attendre(1200);
  }
  await klickText(page, "Administrator");
  await o.attendre(1500);
  return aProtokoll();
}

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// 03.09.2026 — CE GESTE POSAIT DEUX VALEURS LES YEUX FERMÉS.
// Mesuré dans la source (src/modules/lohn/components/NachweisTab.jsx l.229-236) :
// le premier <select> ne porte que les Mitarbeiter de `sd.mitarbeiter`, le
// second que les mois qui comptent un Einsatz (`monate`, dérivé des données).
// Poser une valeur qui n'y figure PAS ne lève aucune erreur — le <select>
// retombe à "" et l'écran affiche « Bitte einen Mitarbeiter wählen. » : aucun
// tableau, aucune cellule « € », et une sonde qui aurait crié au défaut
// d'écran. Le geste RAPPORTE donc ce qu'il a trouvé et ce qu'il a réellement
// posé ; l'appelant en fait une assertion nommée. Aucun `catch` : une section
// absente est un fait à dire, pas à avaler.
async function waehleImNachweis(page, name, monatVoulu) {
  return page.evaluate((name, monatVoulu) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { fehler: "section STUNDENZETTEL absente au moment du choix" };
    const sels = [...s.querySelectorAll(".kf-lt-akt select")];
    if (sels.length < 2) return { fehler: `les deux <select> du Nachweis sont introuvables (lus : ${sels.length})` };
    const opts = (el) => [...el.options].map((o) => o.value).filter(Boolean);
    const noms = opts(sels[0]);
    const mois = opts(sels[1]);
    // Le mois courant s'il est offert, sinon le PLUS RÉCENT de la liste
    // (`monate` est trié décroissant à la source) : jamais une date en dur.
    const monatChoisi = mois.includes(monatVoulu) ? monatVoulu : (mois[0] || "");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    if (noms.includes(name)) {
      setter.call(sels[0], name); sels[0].dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (monatChoisi) {
      setter.call(sels[1], monatChoisi); sels[1].dispatchEvent(new Event("change", { bubbles: true }));
    }
    return {
      fehler: null,
      nom_offert: noms.includes(name), nom_pose: sels[0].value,
      monat_voulu: monatVoulu, monat_offert: mois.includes(monatVoulu),
      monat_choisi: monatChoisi, monat_pose: sels[1].value,
      mois_offerts: mois.slice(0, 24), noms_nb: noms.length,
    };
  }, name, monatVoulu);
}

// ---------- les lois, mesurées DANS la page — même méthode que l'Œil
// (scripts/v10/oeil/oeil.mjs MESURE_LOIS), restreinte à L1/L2/L3 et à
// la clause « montant tronqué » (L4 est du ressort du cadre SCHIRM). ----------
// 03.09.2026 (couloir A) — EXPORTE, ET POUR UNE SEULE RAISON : la sonde
// `anmeldeschirm-oeil-matrix` mesure les MEMES trois lois (L1/L2/L3, loi du
// pouce Q22) sur l'ecran d'entree. Deux copies de ce bloc deriveraient — c'est
// exactement la faute que Q22 a payee ici et dans chrome-handy-daumen. Le
// mesureur se partage, il ne se recopie pas.
import { MESURE_ECRAN } from "../_lohn-ecran-mesure.mjs";
export { MESURE_ECRAN };

export const probe = {
  nom: "lohn-ecran-oeil",
  braucht: "sitzung",
  origine: "R01 · A9 (L'ÉCRAN) — matrice de l'Œil sur les écrans du Lohn",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const aAdmin = await assurerAdministrator(page, o);
    o.ok(aAdmin, "le rôle Administrator est actif (vollzugriff, groupe PROTOKOLL visible)");
    // 03.09.2026 — Q06/Q41 : un profil inconnu (KEIN_PROFIL) ouvre « konto »
    // avec KEIN_PROFIL_TEXT et JAMAIS le menu master (src/lib/roles.js l.315).
    // Sans ce rôle, tout ce qui suit rend une douzaine de rougeurs dérivées qui
    // ne disent rien de plus que la première. On s'arrête sur la seule qui
    // porte l'information.
    if (!aAdmin) return;

    // 03.09.2026 — LE SOL SE REND TOUJOURS : la matrice change le viewport six
    // fois ; une exception au milieu laissait l'onglet à 375 px pour la sonde
    // suivante de la volée. Aucune donnée n'est touchée par ce geste.
    try {
      // ---------- écran 1 : LOHN-MONAT — AUTOMATISCH (module, récapitulatif de tous les Mitarbeiter) ----------
      const pretModule = await naviLohnAutomatisch(page, o);
      o.ok(pretModule, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend");
      if (pretModule) {
        // K-1414 / K-1417 : la sonde choisit son mois AVANT de lire. La barre
        // ne porte que les mois qui comptent une Schicht — plus le mois
        // courant, toujours, même vide — et l'atterrissage suit les données :
        // un mois sans ligne est un état NORMAL, pas un écran manquant.
        const recul = await monatMitZeileSuchen(page, o, MA);
        o.mesure("lohn_monat_module_choix_du_mois", recul);
        o.ok(recul.trouve, recul.trouve
          ? `le mois qui porte la ligne de ${MA} est ouvert avant toute lecture (${recul.mois}, ${recul.zeilen} ligne(s), visités : ${(recul.visites || []).filter(Boolean).join(" → ")})`
          : monatFehlschlagSatz(MA, recul));
        await mesureTroisLargeurs(page, o, "lohn-monat-module", { montantsAttendus: recul.trouve });
      }

      // ---------- écran 2 : STUNDENZETTEL (Nachweis), témoin P-R01-VOLLZEIT ----------
      // Le mois n'est plus écrit à la main (voir l'en-tête, point 1) : on
      // demande le mois COURANT, lu à l'horloge, et le geste retombe sur le
      // plus récent mois OFFERT par le <select> quand celui-ci n'y est pas.
      const pretNachweis = await versNachweis(page, o);
      o.ok(pretNachweis, "l'onglet « Nachweis » se rend");
      if (pretNachweis) {
        const choix = await waehleImNachweis(page, MA, monatJetzt());
        o.mesure("lohn_nachweis_choix", choix);
        o.ok(!choix.fehler, `les deux <select> du Nachweis sont lisibles — ${choix.fehler || "ok"}`);
        if (!choix.fehler) {
          o.ok(choix.nom_pose === MA,
            `le témoin ${MA} est bien posé dans le Nachweis (offert : ${choix.nom_offert}, posé : « ${choix.nom_pose} », ${choix.noms_nb} Mitarbeiter offerts) — un nom absent de la liste laisserait l'écran vide sans que l'app ait rien de fautif`);
          o.ok(!!choix.monat_pose && choix.monat_pose === choix.monat_choisi,
            `un mois est posé dans le Nachweis : ${choix.monat_pose} (courant demandé ${choix.monat_voulu}, offert : ${choix.monat_offert} ; mois offerts : ${JSON.stringify((choix.mois_offerts || []).slice(0, 8))})`);
        }
        await o.attendre(1800);
        // Le tableau du Nachweis n'existe que si un témoin ET un mois sont
        // posés — même règle qu'à l'écran 1 : condition de la mesure, pas loi.
        const posee = !choix.fehler && choix.nom_pose === MA && !!choix.monat_pose;
        await mesureTroisLargeurs(page, o, "lohn-nachweis-p-r01-vollzeit", { montantsAttendus: posee });
      }
    } finally {
      // remise au viewport par défaut du cadre SCHIRM, par hygiène (aucune
      // donnée touchée : ce geste ne lit et n'écrit rien) — dans un `finally`,
      // pour que la sonde suivante trouve l'onglet tel qu'elle l'attend même
      // si celle-ci meurt en route.
      await page.setViewport({ width: 1280, height: 900 });
    }
  },
};
