// ============================================================
//  BLOC BE · master · lot 4 — 2 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste —
//  ou quand il n en offre AUCUN temoin, ce qui revient au meme : un verdict
//  qui serait identique dans un monde ou la fonction aurait disparu ne
//  mesure rien.
//
//  17.09 — LES DEUX GESTES DE CE LOT RENDENT DESORMAIS BLOCKED SUR UN
//  STAGING SAIN, et ce n est pas une panne : c est la reparation des quatre
//  constats de la revue 2-3 (deux destructifs, un faux vert, un faux rouge).
//  Ni l un ni l autre ne peut etre joue jusqu au vert sans ecrire dans des
//  objets qui ne sont pas les siens. Le detail est dans les deux blocs
//  ci-dessous ; le motif de chaque BLOCKED nomme, a l ecran, ce qui manque.
//
//   S189  master-mois-reouvrir  Lohn-Monat › Monat wieder öffnen (réouverture d'un mois clos)
//   S190  master-personalakte-trennen  Verwaltung › Personalakte trennen (migration automatique, PAS un bouton du Master)
// ============================================================
//
//  DEUX FONCTIONS QUI NE SE RESSEMBLENT PAS, ET C EST TOUT LE LOT.
//
//  La premiere est un GESTE LOURD : rouvrir un mois de paie clos rend
//  modifiables les heures, les taux et les suppléments de tout un mois, pour
//  tous les hommes, sur des chiffres dont quelqu un s est deja servi. La
//  seconde n est PAS un bouton : c est une migration qui part toute seule au
//  montage d un ecran, et dont la fiche dit elle-meme qu un second passage ne
//  deplace plus rien. Chacune se mesure donc autrement, et chacune a sa
//  propre facon de ne rien casser.
//
// ------------------------------------------------------------
//  ① S189 — POURQUOI CETTE FONCTION NE SE JOUE PAS D OFFICE SUR SEPTEMBRE.
// ------------------------------------------------------------
//  L ordre de le propriétaire du 13.09 est litteral : une recette n a pas le droit de
//  « supprimer, annuler, defaire, ecraser ou ROUVRIR un objet TROUVE dans le
//  monde ». Or le seul mois clos du staging est SEPTEMBRE 2026 : la campagne
//  l a ferme le 04.10 (registre BEWEIS-2026-10-04, « 🔒 September 2026
//  geschlossen », photo MITARBEITER 15 · NETTO-STUNDEN 824:29 · BRUTTO
//  51 302,34 € · AUSZAHLUNG 51 042,34 €), et le geste du 06.10 (Unterkunft,
//  « Monatsabschluss lock ») suppose ce verrou pose.
//
//  ET LA REOUVERTURE DE SEPTEMBRE N EST PAS REVERSIBLE. On pourrait croire
//  qu il suffit de refermer derriere soi. C est faux, et le code le dit :
//  `oeffnen` GARDE la photo (`...alt`, repository.js l.338-352), mais la
//  cloture SUIVANTE, elle, ecrit celle que l ecran lui donne — `schnappschuss:
//  schnappschuss || (alt && alt.schnappschuss)` (l.128) avec un instantane
//  frais calcule par `MonatsAbschluss#schliessen`. Refermer septembre
//  REMPLACERAIT donc la photo du 04.10 par une photo d aujourd hui, et
//  l avertissement « Der Monat hat sich seit dem Abschluss verändert » — la
//  seule alarme qui compare le paye au calcule — s eteindrait en silence.
//  C est exactement « ecraser un objet trouve dans le monde ».
//
//  ET LA RECETTE NE PEUT PAS NON PLUS SE FABRIQUER UN MOIS CLOS A ELLE.
//  17.09 — cette en-tete promettait hier encore un ARMEMENT qui fermait le
//  mois courant « pour se donner son propre objet ». Cette porte est retiree,
//  et voici pourquoi, lu dans le code et non suppose. Fermer un mois — celui
//  qu on veut, meme vide, meme le mois courant — ne fige pas seulement la
//  paie : `abschlussRepository.schliessen` finit par appeler
//  `dokumentationRepository.monatArchivieren` (abschluss/repository.js
//  l.286-288). Celle-ci assemble, POUR CHAQUE Abteilung, le livre du mois
//  (`datum` force au 1er du mois) et l archive avec `stand: "endgueltig"`
//  (dokumentation/repository.js l.1033-1046). Et chaque archivage consomme un
//  NUMERO DE REGISTRE definitif de l entreprise et depose un PDF sous ce
//  numero (l.984-1022). Le mois courant n etant pas fini, ces livres sont des
//  livres de FIN DE MOIS pour un mois INCOMPLET, indiscernables des vrais.
//
//  ET LA REOUVERTURE N EN RETIRE RIEN. `abschlussRepository.oeffnen` ne touche
//  qu a l enregistrement du mois : ni le numero consomme, ni la piece deposee,
//  ni la mention « endgueltig » ne reviennent — dans AUCUN chemin de sortie,
//  pas meme les FAIL. La precondition « un mois clos qui appartient a la
//  recette » ne se fabrique donc PAS a l ecran sans ecrire dans le monde sous
//  la numerotation de la maison, et la regle est alors sans appel : on rend
//  BLOCKED en nommant ce qui manque. C est ce que ce geste fait, toujours.
//
//  `JOSAN_BE_MONAT_SCHLIESSEN=1` EST ENCORE LU, ET IL EST REFUSE. La variable
//  reste lue pour une seule raison : un pupitre qui l arme doit LIRE pourquoi
//  elle ne suffit plus, au lieu de la croire prise en compte et d attendre un
//  vert qui ne viendra pas. Le motif du BLOCKED le lui dit, nommement.
//
//  CE QUE CE LOT FAIT A LA PLACE, ET QUI EST MESURABLE SANS RIEN ECRIRE.
//  Sur le mois clos trouve, sous le compte master, la recette va jusqu au
//  bord de l ecriture et s arrete la :
//   · l ecran OFFRE-T-IL la porte au master ? La fiche insiste : le droit
//     `abschluss` est partage EXACTEMENT avec chefin et lohn (roles.js:718),
//     le master n y est pas seul. La presence du `button.linkbtn` « Monat
//     wieder öffnen » sous ce profil-ci est le fait, et il se lit.
//   · le MOTIF est-il Pflicht ? Le bouton « Öffnen » du formulaire porte
//     `disabled={busy || !grund.trim()}` (MonatsAbschluss.jsx l.431). On
//     ouvre le formulaire, on lit le bouton FERME sur un champ vide, on tape
//     le motif, on relit le bouton OUVERT. Deux lectures, deux etats, et la
//     regle « Grund ist Pflicht » prouvee a l ecran sans une seule ecriture.
//   · la QUESTION dit-elle ce que la fiche annonce ? On clique « Öffnen », la
//     boite `frage()` s ouvre, on relit son texte — y compris la promesse
//     « der Mitarbeiter wird benachrichtigt », que la fiche donne pour NON
//     TENUE par la porte (`abschlussRepository.oeffnen` n appelle ni `melde`
//     ni `notificationsRepository.sende`) — et on ANNULE (`.m-actions
//     button.btn-ghost`). `frage()` rend alors false et la porte n est jamais
//     appelee : `const ja = await frage(...); if (!ja) return;` (l.222-224).
//   · on RELIT enfin que le mois est reste clos. Une recette qui s arrete
//     devant une boite doit prouver qu elle ne l a pas franchie.
//  Le verdict est alors BLOCKED, et son motif nomme ce qui manque : un mois
//  clos qui appartienne a la recette. Un BLOCKED honnete vaut mieux qu un
//  vert paye par la photo de cloture de la campagne.
//
//  ET LA QUESTION NE RESTE PAS OUVERTE DERRIERE NOUS. 17.09 — l annulation
//  etait rapportee dans `lu` sans jamais entrer dans le verdict : une boite
//  restee ouverte sur le mois de la CAMPAGNE, motif deja tape et bouton de
//  confirmation actif (Bestaetigen.jsx : sans `wort` ni `eingabe`, il est
//  ouvert des l abord), aurait laisse au lot suivant une page ou un clic un
//  peu large rouvrait septembre. La fermeture de la boite est desormais
//  reessayee (Echap est ecoute, puis la croix, puis le fond), relue, et un
//  refus de se fermer donne un FAIL qui CRIE ce qui est reste a l ecran.
//
// ------------------------------------------------------------
//  ② S190 — UNE FONCTION QUI N EST PAS UN BOUTON, ET DONT L IDEMPOTENCE NE
//     SE VOIT PAS.
// ------------------------------------------------------------
//  La fiche le dit des son titre : « migration automatique, PAS un bouton du
//  Master ». Elle part au montage de l onglet « Dokumente & Scheine »
//  (`vw.personalakteTrennen && vw.personalakteTrennen().catch(()=>{})`,
//  VerwaltungBereich.jsx, `useEffect` de `DokumenteTab`), sous n importe quel
//  role qui atteint cet ecran — le master n est qu un des trois declencheurs
//  possibles.
//
//  CE QUE LA PORTE FAIT, LU DANS LE CODE (repository.js l.444-465) : elle
//  relit `state:verwaltung`, cherche les documents qui portent encore une part
//  sensible (`dateiId`, `fname`, `notiz`, `pruefung.notiz`) ou un acces
//  medical, et — S IL N Y A RIEN A DEPLACER — rend `{verschoben:0}` SANS
//  ECRIRE. Sinon elle demenage vers `state:personalakte` et pose une ligne de
//  Verlauf `personalakte_getrennt`, acteur litteralement « System ».
//
//  ET ON NE PEUT PAS LUI FABRIQUER DU TRAVAIL A L ECRAN, C EST MESURE DANS LE
//  CODE : depuis le n°403, `dokumentSpeichern` SEPARE deja a l ecriture (la
//  part sensible part directement dans `state:personalakte`, l.697-703) et
//  `medizinischOeffnen` ecrit son journal d acces directement dans la
//  Personalakte (l.1457-1459). AUCUNE porte d ecran n alimente donc encore
//  `state:verwaltung` en matiere sensible : sur un staging deja migre, la
//  migration ne PEUT que rendre `{verschoben:0}`. Fabriquer un document neuf
//  pour « donner du grain a moudre » ne donnerait rien, et ajouterait une
//  piece au dossier d un salarie de la campagne pour rien.
//
//  ET C EST POURQUOI CE GESTE NE REND PLUS DE VERT SUR UN MONDE DEJA MIGRE.
//  17.09 — cette en-tete promettait « le vert se mesure sur l idempotence » :
//  un journal inchange valait PASS. C etait un vert qui ne mesurait rien. Un
//  journal inchange est EXACTEMENT ce que la recette lirait si
//  `vw.personalakteTrennen` avait disparu de la facade, si le `useEffect` de
//  `DokumenteTab` etait tombe d une refonte, ou si la promesse s etait eteinte
//  dans son `.catch(()=>{})`. La porte, quand elle n a rien a deplacer, rend
//  `{verschoben:0}` SANS ECRIRE (repository.js l.448) : elle ne laisse alors
//  AUCUN temoin a l ecran — ni toast, ni ligne, ni compteur. Le bord annonce
//  par la fiche est donc, a l ecran, indiscernable de la disparition de la
//  fonction ; et c est la seule migration qui protege la part sensible des
//  dossiers du personnel. On rend donc BLOCKED, et le motif nomme ce qui
//  manque : un temoin d execution que l ecran n offre pas.
//
//  LA RECETTE MESURE DONC, DANS CET ORDRE :
//   ① l instant de reference, pris a l HORLOGE DE BERLIN de la page et dans
//      la forme exacte de `berlinZeit` (lib/dates.js l.175), et les lignes
//      `personalakte_getrennt` deja au Verlauf (le champ de recherche lit
//      `e.aktion`, c est-a-dire le CODE, jamais le libelle traduit —
//      lib/konsequenzen.js#verlaufSuchen l.191-196) ;
//   ② provoque un MONTAGE NEUF de l onglet en y naviguant depuis un autre
//      ecran, et attend que les ecritures en vol soient parties (§7.16) ;
//   ③ relit l ecran : les deux radars, la table ÜBERSICHT, le registre des
//      types — la lecture REUNIE (`uebersicht()`) que la fiche decrit ;
//   ④ ouvre le tiroir d UN homme (un simple `setMaId`, aucune ecriture) et
//      LIT DANS LE TIROIR, jamais dans la page : la section du panneau
//      « UNTERLAGENKASTEN » se repere a son pictogramme 🗄, que rien ne
//      traduit, et les cartes des DEUX radars (qui sont, elles aussi, des
//      `.kf-liste > .kf-item`) restent dehors. Un tiroir qui ne rend ni carte
//      ni son propre etat vide n est pas une mesure : il donne un BLOCKED ;
//   ⑤ relit le Verlauf et compte les lignes NEUVES — celles dont
//      l horodatage `.vlf-zeit` n est pas anterieur a l instant ① et qu on
//      n avait pas deja vues. JAMAIS une difference de cardinaux : la fenetre
//      vive du journal tient 500 entrees (lib/verlauf.js l.32 et l.138), ce
//      qui en sort part aux archives sous une AUTRE clef et ne se voit qu une
//      fois l archive depliee. Une eviction ferait tomber un cardinal et la
//      recette accuserait l app d avoir perdu une trace qui est rangee.
//      Zero ligne neuve = BLOCKED (le bord sans temoin) ; une ligne neuve
//      d acteur « System » = PASS ; plus d une = FAIL, la migration n est pas
//      idempotente.
//
//  CE QU ON NE PEUT PAS MESURER A L ECRAN, ET QUI EST DIT PLUTOT QUE DEVINE :
//  que `state:verwaltung` ne porte plus la part sensible. Aucune vue ne rend
//  le contenu d une clef ; le seul juge serait un banc, et un banc n est pas
//  un navigateur. `lu.nicht_am_bildschirm` le nomme.
//
// ------------------------------------------------------------
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE
// ------------------------------------------------------------
//   · MonatsAbschluss.jsx : le pictogramme d etat `.sec-h > .sec-n` vaut 🔒
//     (clos) ou 📋 (ouvert), l.243 — aucune langue ne le traduit ; le bouton
//     de cloture commence par 🔒 (l.313-317) ; la porte de reouverture est un
//     `button.linkbtn` (l.420-422) ; le formulaire est un `.kf-beleg-row` avec
//     son `textarea.inp.ta` et son bouton ferme tant que le motif est vide
//     (l.424-433) ; la ligne du filet commence par « ↶ » (l.455-462) ; la
//     ligne d historique porte le dernier motif entre guillemets bas (l.464).
//   · Bestaetigen.jsx : la boite `.frage-box`, son champ `.frage-voll` (le mot
//     de securite se lit dans son `placeholder`, on ne l ecrit jamais en dur),
//     ses deux boutons `.m-actions button.btn-ghost` / `button.btn-prim`.
//   · LohnBereich.jsx : la barre d onglets `.lohn-bar .seg2 button` (index 0 =
//     Lohn-Monat, l.2115) et la barre des mois `.mp` dont le `.mp-l` porte la
//     CLEF du mois dans son `title` (« 2026-10 », l.840) — on navigue sur la
//     clef, jamais sur « Oktober 2026 » qui se traduit.
//   · VerwaltungBereich.jsx : `.vw-grid2` (les deux radars), `tr.vw-ma-zeile`
//     (la table ÜBERSICHT, cliquable, `.on` quand l homme est choisi),
//     `table.tbl.vw-tbl` (le registre des types). Le TIROIR est la
//     `section.sec` dont le `.sec-h > .sec-n` vaut 🗄 (l.241) — le registre
//     des types porte 🗂 (l.455), les radars 🚫 et ⏳ (l.147, l.203) : le
//     pictogramme separe ce que le titre, traduit, ne separe pas. Dedans, les
//     cartes du tiroir sont les `.kf-liste > .kf-item` qui ne sont ni dans
//     `[data-testid="funktions-lage"]` (l.833, dont les `.kf-item-g` portent
//     un 🔒 de NON-PLANIFIABILITE) ni dans `details.vw-archiv` (l.947, la
//     corbeille, repliee). Le `.kf-item-g` du tiroir commence par 📝 pour la
//     note (l.932, elle vient de la Personalakte par `zusammenfuehren`) et par
//     🔒 pour une piece medicale (l.931). L etat vide du tiroir est le
//     `.empty.vw-leer` DE cette section (l.888) — les radars ont les leurs
//     (l.154, l.206), et c est pourquoi on ne le cherche jamais dans la page.
//   · VerlaufView.jsx : `input.vlf-such`, `.vlf-zahl`, `.vlf-e` et ses champs
//     `.vlf-akt` (libelle TRADUIT de l action), `.vlf-zeit`, `.vlf-dom`,
//     `.vlf-wer-n` (le nom de l acteur) ; la periode par defaut est « alle »
//     (l.246), on ne touche qu au champ de recherche. Les lignes arrivent du
//     plus RECENT au plus ancien (`verlaufListe` rend la fenetre inversee,
//     lib/verlauf.js l.326) : les lignes neuves sont donc en tete.
//     `.vlf-zeit` porte `berlinZeit(e.ts)` (lib/dates.js l.175) : « JJ.MM.AAAA,
//     hh:mm », heure de Berlin, a la MINUTE — on compare donc sur la meme
//     formule, prise dans la page, et jamais sur l horloge de la machine.
//     `.vlf-zahl` compte la fenetre VIVE seulement : ce n est pas un cardinal
//     du journal, et il ne sert ici qu au rapport.
//
//  AUCUNE DONNEE PERSONNELLE NE SORT DANS `lu`. Le tiroir d un homme rend des
//  COMPTES et des BOOLEENS (« une note est presente »), jamais un nom de
//  fichier ni le texte d une note : la consigne de masquage du 10.09 vaut
//  aussi pour un rapport de recette.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 24.09.2026 — apres un rechargement : la maison attendue par element, le
// formulaire de connexion releve par la seconde chance d anfang.
import { nachDemNeuladen } from "../_vt2609-gemeinsam.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { aufFaktWarten, sektionsTitel, knoepfe, schirmText } from "../rz-frei-f1-gemeinsam.mjs";
// 23.09.2026 — LA SEQUENCE DE FIN (septembre rouvert puis rendu par le point
// de retour du mois) : garde d hote, photo A, fichier d etat, comptes exacts.
import { stagingWache, photoAusStand, standSchreiben, standLesen, standSchritt, codeZaehlen, seitenMinute,
  SEPT_MONAT, STAND_DATEI, summenErwartet, summenGleich } from "./_master-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
/** Les trois ecrans du lot, par leur groupe de menu, leur entree et leur vue.
 *  `vue` est le seul nom UNIQUE du menu (`data-view`) : `naviZu` le prefere au
 *  libelle, qui se traduit et qui existe en double (« Bestätigungen »). */
const SCHIRM = {
  lohnauto: { gruppe: "VERWALTUNG", eintrag: "Lohn (automatisch)", vue: "lohnauto" },
  dokumente: { gruppe: "PERSONAL & KOSTEN", eintrag: "Dokumente & Befähigungen", vue: "dokumente" },
  verlauf: { gruppe: "PROTOKOLL", eintrag: "Verlauf (wer hat was getan)", vue: "verlauf" },
};

/** La marque de ce lot. Elle entre dans chaque motif ecrit, pour que le
 *  Verlauf du staging se relise sans deviner qui a ecrit quoi — et pour qu un
 *  rejeu retrouve SON objet et ne prenne jamais celui d un autre. */
const MARKE = "VT2609 · bloc BE (master) Los 4";
const MOTIF = (was) => `${MARKE} — ${was}`;

/** L ARMEMENT DU PUPITRE, LU ET REFUSE DEPUIS LE 17.09. Il fermait le mois
 *  courant pour se fabriquer un mois clos a rouvrir ; cette fermeture grave
 *  dans la documentation de la maison un livre « endgueltig » par Abteilung,
 *  avec un numero de registre definitif et un PDF, pour un mois incomplet —
 *  et la reouverture n en retire rien (voir le bloc ① de l en-tete). On le lit
 *  encore pour une seule raison : le dire au pupitre qui l a arme. */
const SCHARF_MONAT = process.env.JOSAN_BE_MONAT_SCHLIESSEN === "1";

/** 23.09.2026 — L ARMEMENT DE LA SEQUENCE DE FIN, ET LUI SEUL : rouvrir
 *  SEPTEMBRE (le seul mois clos que la campagne a ferme, le 04.10), et
 *  seulement quand la photo A de la sequence existe, intacte et recente.
 *  La reouverture pose d elle-meme son point de retour
 *  (`monatOeffnenSicherung`, abschluss/repository.js), et c est l ancre
 *  master-backup-mois-reouvert qui rend le mois clos EN RESTAURANT cette
 *  photo : la photo de cloture du 04.10 revient telle quelle. Ce lot ne
 *  REFERME JAMAIS le mois : refermer recalculerait la photo de cloture et
 *  graverait des livres « endgueltig » (bloc ① de l en-tete). */
const SCHARF_OEFFNEN_SEPT = process.env.JOSAN_BE_MONAT_OEFFNEN_SEPT === "1";

// ------------------------------------------------------------
//  LES OUTILS — rien ici n est propre a un seul ecran
// ------------------------------------------------------------
/** Arme le collecteur de toasts et vide ce qui trainait du geste precedent :
 *  un toast du geste d avant lu comme le sien est un faux vert. */
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
}

/** Atteindre un ecran par le menu lateral. `naviZu` juge sur le LIBELLE actif,
 *  qui est traduit ; quand il refuse, on relit l entree active par son
 *  `data-view`, qu aucune langue ne touche, avant de conclure que l ecran
 *  manque (lecon du lot gf : un verdict de navigation faux rend rouge un ecran
 *  parfaitement atteint). */
async function zuAnsicht(page, o, wohin) {
  const { gruppe, eintrag, vue } = wohin;
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  const aktiv = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? { vue: b.getAttribute("data-view"), text: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  }).catch(() => null);
  if (r.ok || (aktiv && aktiv.vue === vue)) {
    await warten(1400);
    return { ok: true, aktiv, wie: r.ok ? "libelle" : "data-view" };
  }
  return { ok: false, aktiv,
    grund: `ecran « ${eintrag} » (vue ${vue}) hors d atteinte : ${r.grund || "entree inactive"}`
      + (aktiv ? ` ; l entree active est « ${aktiv.vue || "?"} »` : " ; aucune entree active dans le menu") };
}

// 17.09 — `neuLaden` (rechargement + reprise du role) vivait ici pour la SEULE
// branche armee de S189, celle qui ecrivait la reouverture et devait ensuite
// demander au serveur s il avait garde. Cette branche est retiree (bloc ① de
// l en-tete) : plus aucun geste de ce lot n ecrit, donc aucun n a de « le
// serveur a-t-il garde ? » a poser. L outil part avec elle, plutot que de
// rester en promettant une mesure que ce lot ne fait plus.

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`frage()` · Bestaetigen.jsx)
// ------------------------------------------------------------
/** Ce que la boite ouverte DIT, ou `null` si aucune n est ouverte. Le mot de
 *  securite se lit dans le `placeholder` du champ : on ne l ecrit jamais en
 *  dur, il est traduit (`tt("LÖSCHEN")` rendrait « SUPPRIMER » en francais). */
const frageLage = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const feld = b.querySelector(".frage-voll");
  return {
    titel: n((b.querySelector(".modal-h b") || {}).innerText) || null,
    text: n((b.querySelector(".frage-t") || {}).innerText) || null,
    details: n((b.querySelector(".frage-det") || {}).innerText) || null,
    hatFeld: !!feld,
    wort: feld ? n(feld.getAttribute("placeholder")) || null : null,
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({
      text: n(x.innerText), klassen: x.className, aus: !!x.disabled })),
    ganz: n(b.innerText).slice(0, 700),
  };
});

/** Attend que la boite s ouvre : elle nait d un `await`, jamais a la
 *  milliseconde du clic (faux vert n°4). */
const frageAbwarten = (page, sekunden = 12) => aufFaktWarten(page, frageLage, sekunden, 300);

// 17.09 — `frageJa` (repondre OUI a une boite de la maison, mot de securite
// recopie depuis son placeholder) vivait ici pour deux appelants, tous deux
// dans la branche armee de S189 : confirmer la CLOTURE de precondition, puis
// confirmer la REOUVERTURE. Aucun geste de ce lot ne confirme plus rien — ils
// s arretent tous devant la boite et l annulent. L outil part avec eux : un
// fichier qui garde sous la main de quoi dire OUI a une question destructrice
// invite le prochain lecteur a s en servir.

/** Repond NON. C est la porte de sortie de ce lot quand il refuse d ecrire :
 *  `frage()` rend alors false, et la porte metier n est JAMAIS appelee.
 *
 *  17.09 — ELLE INSISTE, ET ELLE DIT SI ELLE A ECHOUE. Une boite de question
 *  laissee ouverte n est pas un detail de rapport : celle de la reouverture
 *  porte son motif deja tape et un bouton de confirmation ACTIF (Bestaetigen.
 *  jsx : sans `wort` ni `eingabe`, `frei` est vrai des l abord), et le lot
 *  suivant heriterait d une page ou un clic un peu large rouvre le mois de la
 *  campagne. On essaie donc les TROIS sorties que le composant ecoute — le
 *  bouton « Abbrechen », la touche Echap (`window.keydown`), puis le fond
 *  `.modal-bg` — et l appelant, lui, FAIT DE `ok` UNE CONDITION DE SON
 *  VERDICT. `versuche` dit ce qui a ete tente, pour le rapport. */
async function frageNein(page, { runden = 3 } = {}) {
  const versuche = [];
  const offen = async () => !!(await frageLage(page).catch(() => null));
  if (!(await offen())) return { ok: true, geschlossen: true, versuche, grund: null };
  for (let i = 0; i < runden; i++) {
    if (i === 0) {
      const clic = await page.evaluate(() => {
        const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
        const k = b && (b.querySelector(".m-actions button.btn-ghost") || b.querySelector(".m-x"));
        if (!k) return false;
        k.scrollIntoView({ block: "center", behavior: "instant" }); k.click();
        return true;
      }).catch(() => false);
      versuche.push(clic ? "clic sur Abbrechen (.m-actions .btn-ghost / .m-x)" : "aucun bouton d annulation a cliquer");
    } else if (i === 1) {
      await page.keyboard.press("Escape").catch(() => null);
      versuche.push("touche Echap");
    } else {
      const fond = await page.evaluate(() => {
        const bg = document.querySelector(".modal-bg");
        if (!bg) return false;
        bg.click();
        return true;
      }).catch(() => false);
      versuche.push(fond ? "clic sur le fond .modal-bg" : "aucun fond .modal-bg a cliquer");
    }
    const zu = await aufFaktWarten(page, async (p) => !(await frageLage(p)), 8, 300);
    if (zu.ok) return { ok: true, geschlossen: true, versuche, grund: null };
  }
  const rest = await frageLage(page).catch(() => null);
  return { ok: false, geschlossen: false, versuche,
    offeneFrage: rest && { titel: rest.titel, text: rest.text, knoepfe: rest.knoepfe.map((k) => k.text) },
    grund: `la boite de question est RESTEE OUVERTE apres ${versuche.join(", ")}` };
}

// ------------------------------------------------------------
//  LE LOHN-MONAT : LES ONGLETS, LA BARRE DES MOIS, LE PANNEAU DE CLOTURE
// ------------------------------------------------------------
/** La clef du mois courant, LUE A L HORLOGE DE LA PAGE. Une sonde qui fige une
 *  date rougit le premier du mois suivant ; et c est cette horloge-la que
 *  `zukunftFehler` interroge pour refuser un mois a venir. */
const monatJetzt = (page) => page.evaluate(() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
});

/** Le mois d avant, en clef « AAAA-MM ». */
const monatDavor = (cle) => {
  const [y, m] = String(cle).split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};

/** Les onglets du module Lohn (`.lohn-bar .seg2 button`). On vise l INDEX —
 *  l ordre est ecrit dans LohnBereich.jsx (monat, verlauf, nachweis, buero,
 *  abzuege, klaerung, konditionen) — et on rend le libelle lu, qui ne sert
 *  qu au rapport. */
async function lohnReiter(page, index) {
  const r = await page.evaluate((i) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const bs = [...document.querySelectorAll(".lohn-bar .seg2 button")];
    if (!bs.length) return { ok: false, grund: "l ecran ne rend aucune barre d onglets .lohn-bar .seg2" };
    const b = bs[i];
    if (!b) return { ok: false, grund: `l onglet d index ${i} n existe pas`, reiter: bs.map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText), reiter: bs.map((x) => n(x.innerText)) };
  }, index);
  if (r.ok) await warten(1500);
  return r;
}

/** L etat de la barre des mois (`.mp`) — celle qui SAIT BOUGER : l app en rend
 *  plusieurs, et l une d elles n a aucun bouton. La CLEF du mois est dans le
 *  `title` du libelle : « 2026-10 », que rien ne traduit. */
const monatsLage = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  const lab = mp ? mp.querySelector(".mp-l") : null;
  const bs = mp ? [...mp.querySelectorAll("button")] : [];
  return {
    da: !!mp,
    schluessel: lab ? String(lab.getAttribute("title") || "") : null,
    text: lab ? String(lab.innerText || "").replace(/\s+/g, " ").trim() : null,
    zurueck: !!bs[0] && !bs[0].disabled,
    vor: !!bs[1] && !bs[1].disabled,
  };
});

/** Amene la barre des mois sur la clef demandee. LE SENS SE CHOISIT AVANT DE
 *  MARCHER, par comparaison de chaines : les clefs « AAAA-MM » se comparent
 *  comme du texte, et LohnBereich.jsx le fait lui-meme (`mk > monatJetzt`,
 *  l.320). L ancienne version partait toujours EN ARRIERE d abord, avec le
 *  meme plafond dans les deux sens : l ecran n atterrit pourtant pas toujours
 *  sur le mois courant (`monateMitDaten.includes(monatJetzt) ? monatJetzt :
 *  le DERNIER mois qui porte des donnees`, l.312-313), et un mois vise EN
 *  AVANT d un historique de plus de 24 mois n etait jamais atteint — la
 *  recette rendait alors un rouge d instrument sur une barre saine.
 *  Le repli sur l autre sens reste, pour le cas ou le bouton s eteint avant
 *  la cible. Rend les mois VISITES — un echec doit dire ou il a cherche,
 *  sinon on accuse l ecran d avoir perdu un mois qu il n a jamais porte. */
async function monatWaehlen(page, cle, { max = 36, pas = 700 } = {}) {
  const schritt = (vor) => page.evaluate((v) => {
    const barres = [...document.querySelectorAll(".mp")];
    const mp = barres.find((b) => b.querySelector("button"));
    if (!mp) return false;
    const bs = [...mp.querySelectorAll("button")];
    const b = v ? bs[1] : bs[0];
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return true;
  }, !!vor);

  let e = await monatsLage(page);
  const besucht = [e.schluessel];
  if (!e.da) return { ok: false, grund: "aucune barre des mois (.mp) sur cet ecran", besucht };
  // Le sens d abord : si la cible est APRES le mois affiche, on va en avant.
  // Sans clef lisible on garde l ordre d avant (arriere, puis avant).
  const erstRichtung = e.schluessel ? String(cle) > String(e.schluessel) : false;
  for (const vor of [erstRichtung, !erstRichtung]) {
    for (let i = 0; i < max && e.schluessel !== cle; i++) {
      const avant = e.schluessel;
      if (!(await schritt(vor))) break;
      await warten(pas);
      e = await monatsLage(page);
      besucht.push(e.schluessel);
      if (e.schluessel === avant) break;   // la barre n a pas bouge : cecite d instrument
    }
    if (e.schluessel === cle) break;
  }
  return { ok: e.schluessel === cle, schluessel: e.schluessel, text: e.text, besucht };
}

/** Le panneau MonatsAbschluss, repere par le PICTOGRAMME de son etat : 🔒 quand
 *  le mois est clos, 📋 quand il est ouvert (MonatsAbschluss.jsx l.243). On ne
 *  lit JAMAIS l etat dans le libelle d un bouton qui PROPOSE l acte (faux vert
 *  n°2) : « Monat wieder öffnen » est ce que le bouton propose, pas ce que le
 *  mois est. */
export const abschlussLage = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return null;
  const ic = n(sec.querySelector(".sec-h > .sec-n").innerText);
  const zu = [...sec.querySelectorAll("button")].find((b) => n(b.innerText).indexOf("🔒") === 0);
  const link = [...sec.querySelectorAll("button.linkbtn")].filter((b) => !b.disabled);
  const feld = sec.querySelector(".kf-beleg-row textarea");
  const reihe = feld ? feld.closest(".kf-beleg-row") : null;
  const formKnopf = reihe ? [...reihe.querySelectorAll("button")].find((b) => !b.classList.contains("linkbtn")) : null;
  const text = n(sec.innerText);
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText),
    geschlossen: ic === "🔒",
    zeichen: ic,
    chip: n((sec.querySelector(".sec-h .wchip") || {}).innerText) || null,
    schliessbar: !!(zu && !zu.disabled),
    schliessKnopf: zu ? n(zu.innerText) : null,
    oeffnenLink: link.length ? n(link[0].innerText) : null,
    formularDa: !!feld,
    formularWert: feld ? String(feld.value || "") : null,
    oeffnenAus: formKnopf ? !!formKnopf.disabled : null,
    oeffnenLabel: formKnopf ? n(formKnopf.innerText) : null,
    hatSicherung: text.indexOf("↶") >= 0,
    fussnoten: [...sec.querySelectorAll(".fns")].map((x) => n(x.innerText)).slice(0, 8),
    text: text.slice(0, 900),
  };
});

/** 23.09.2026 — Les chiffres de la photo de cloture, tels que le panneau d un
 *  mois CLOS les rend (`.lohn-summen .kf-lt-b b`, MonatsAbschluss.jsx) :
 *  Mitarbeiter, Netto-Stunden, Brutto, puis Auszahlung s il a ete fige. Des
 *  chiffres, aucun libelle : rien ici ne se traduit. `null` sans panneau. */
export const abschlussSummen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return null;
  return { werte: [...sec.querySelectorAll(".lohn-summen .kf-lt-b b")].map((b) => n(b.innerText)) };
});

/** Clic dans le panneau, sur le bouton designe par son ROLE (jamais par son
 *  mot) : `oeffnen` = le premier `.linkbtn`, `oeffnenAb` = le bouton du
 *  formulaire de reouverture.
 *  17.09 — le role `zu` (le bouton de CLOTURE, celui qui commence par 🔒) est
 *  retire. Ce lot ne ferme plus aucun mois, et un outil qui sait cliquer la
 *  cloture est, dans un fichier qui s interdit de fermer, une invitation. Le
 *  bouton reste LU (`abschlussLage.schliessKnopf`, pour le rapport) ; il n est
 *  plus cliquable d ici. */
const abschlussKlick = (page, rolle) => page.evaluate((rolle) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  if (!sec) return { ok: false, grund: "le panneau MonatsAbschluss est absent de cet ecran" };
  let b = null;
  if (rolle === "oeffnen") b = [...sec.querySelectorAll("button.linkbtn")].find((x) => !x.disabled);
  if (rolle === "oeffnenAb") {
    const feld = sec.querySelector(".kf-beleg-row textarea");
    const reihe = feld ? feld.closest(".kf-beleg-row") : null;
    b = reihe ? [...reihe.querySelectorAll("button")].find((x) => !x.disabled && !x.classList.contains("linkbtn")) : null;
  }
  if (!b) {
    return { ok: false, grund: `aucun bouton actif « ${rolle} » dans le panneau MonatsAbschluss`,
      gesehen: [...sec.querySelectorAll("button")].map((x) => ({ text: n(x.innerText).slice(0, 40), aus: !!x.disabled })).slice(0, 12) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return { ok: false, grund: `le bouton « ${n(b.innerText)} » n a aucune surface a l ecran` };
  b.click();
  return { ok: true, label: n(b.innerText), wo: { x: Math.round(r.left), y: Math.round(r.top) } };
}, rolle);

/** Le motif de la reouverture se tape dans le champ du PANNEAU (et non dans la
 *  boite) : `textarea.inp.ta` du `.kf-beleg-row` (MonatsAbschluss.jsx l.427). */
const abschlussGrundSetzen = (page, grund) => page.evaluate((g) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = s.querySelector(".sec-h > .sec-n");
    return ic && ["🔒", "📋"].includes(n(ic.innerText));
  });
  const el = sec && sec.querySelector(".kf-beleg-row textarea");
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus();
  setter.call(el, String(g));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, grund);

/** Amene l ecran « Lohn (automatisch) » sur son onglet Lohn-Monat et sur le
 *  mois demande. Un echec nomme ce qu il a vu. */
export async function lohnMonatOeffnen(page, o, cle) {
  const nav = await zuAnsicht(page, o, SCHIRM.lohnauto);
  if (!nav.ok) return { ok: false, grund: nav.grund, aktiv: nav.aktiv };
  const reiter = await lohnReiter(page, 0);
  if (!reiter.ok) return { ok: false, grund: reiter.grund, reiter: reiter.reiter };
  const bar = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector(".mp .mp-l")), 30, 700);
  if (!bar.ok) {
    return { ok: false, reiter: reiter.reiter,
      grund: `l onglet « ${reiter.label} » ne rend pas de barre des mois (.mp .mp-l) en 30 s — l index 0 de .lohn-bar n est peut-etre pas le Lohn-Monat sous ce profil` };
  }
  const mois = await monatWaehlen(page, cle);
  if (!mois.ok) {
    return { ok: false, mois,
      grund: `le mois ${cle} n apparait pas dans la barre des mois — visites : ${(mois.besucht || []).filter(Boolean).join(" → ") || "aucun"} (ouvert : ${mois.schluessel || "?"})` };
  }
  await warten(1200);
  return { ok: true, reiter: reiter.label, mois };
}

// ------------------------------------------------------------
//  LE VERLAUF — la preuve qui survit au toast
// ------------------------------------------------------------
/** L instant, PRIS DANS LA PAGE et dans la forme EXACTE de `berlinZeit`
 *  (lib/dates.js l.175) : meme fuseau, meme graphie, meme grain (la minute).
 *  On ne compare jamais l horodatage d une ligne a l horloge de la machine qui
 *  pilote : deux fuseaux, et le rouge serait un rouge d instrument. */
const berlinStempel = (page) => page.evaluate(() => new Date().toLocaleString("de-DE", {
  timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit" }));

/** « 17.09.2026, 03:42 » → 202609170342, un entier qui se compare. `null` si
 *  la forme ne colle pas : une date illisible n est pas une date ancienne. */
const stempelZahl = (txt) => {
  const m = String(txt || "").match(/(\d{2})\.(\d{2})\.(\d{4})\D+(\d{2}):(\d{2})/);
  return m ? Number(`${m[3]}${m[2]}${m[1]}${m[4]}${m[5]}`) : null;
};


/** Cherche dans le Verlauf par un TEXTE qui traverse `e.aktion`, `e.grund`,
 *  `e.ref` et `e.details` (lib/konsequenzen.js#verlaufSuchen) : on cherche donc
 *  le CODE de l action ou le motif ecrit par la recette, jamais le libelle
 *  traduit. La periode par defaut est deja « alle ».
 *
 *  Deux lectures espacees : une liste qui bouge encore n est pas une mesure. */
async function verlaufSuchen(page, o, text) {
  const nav = await zuAnsicht(page, o, SCHIRM.verlauf);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const da = await aufFaktWarten(page, (p) => p.evaluate(() => !!document.querySelector("input.vlf-such")), 45, 700);
  if (!da.ok) return { ok: false, grund: "l ecran Verlauf ne rend pas son champ de recherche (input.vlf-such) en 45 s" };
  const pose = await page.evaluate((q) => {
    const el = document.querySelector("input.vlf-such");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, String(q));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, text);
  if (!pose) return { ok: false, grund: "le champ de recherche du Verlauf est devenu introuvable entre la lecture et la frappe" };
  const lire = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zahlText = n((document.querySelector(".vlf-zahl") || {}).innerText);
    const m = zahlText.match(/\d+/);
    return {
      zahlText,
      zahl: m ? Number(m[0]) : null,
      // Les lignes arrivent du plus RECENT au plus ancien (`verlaufListe`
      // rend la fenetre inversee) : une ligne neuve est forcement en tete.
      // Douze, et non huit : la marge tient meme si un autre profil ecrit
      // pendant ce lauf, et c est ce qui permet de RECONNAITRE les lignes
      // deja vues au lieu de comparer deux cardinaux.
      zeilen: [...document.querySelectorAll(".vlf-e")].slice(0, 12).map((e) => ({
        aktion: n((e.querySelector(".vlf-akt") || {}).innerText),
        zeit: n((e.querySelector(".vlf-zeit") || {}).innerText),
        bereich: n((e.querySelector(".vlf-dom") || {}).innerText),
        wer: n((e.querySelector(".vlf-wer-n") || {}).innerText) || null,
        ganz: n(e.innerText).slice(0, 260),
      })),
    };
  });
  await warten(1200);
  const a = await lire();
  await warten(1000);
  const b = await lire();
  return { ok: true, suche: text, stabil: a.zahl === b.zahl && a.zeilen.length === b.zeilen.length, ...b };
}

// ============================================================
//  LA TABLE DES GESTES
// ============================================================
// ============================================================
//  01.10.2026 (clause 310, decision Q-310) — LA SEMENCE PERSONALAKTE, PAR
//  LE PANNEAU `?saat=1`.
//
//  Le panneau vit dans le Wochenplan (App.jsx, `saatSichtbar(drole)&&
//  <SaatPanel …/>` : master ET `?saat=1`). Ses deux boutons « Personalakte
//  säen (P-) » et « Personalakte purgieren (P-) » ne passent pas par tt() (un
//  outil de verification, hors du perimetre i18n : i18n.coverage.test.js,
//  SAAT_DATEIEN) ; le compte rendu `.gb-note` du panneau dit le resultat, et
//  le motif d un refus vient de saat.js tel quel. On y va par l URL, on en
//  ressort par l URL : la page ne garde pas `?saat=1` pour la suite.
// ============================================================
const SAAT_PLAN = { gruppe: "PLANUNG", eintrag: "Wochenplan", vue: "plan" };
const saatPanelLesen = (page) => page.evaluate(() => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const p = document.querySelector("#saat-panel");
  if (!p) return { da: false };
  return { da: true, knoepfe: [...p.querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b.textContent), aus: !!b.disabled })),
    bericht: [...p.querySelectorAll(".gb-note > div")].map((d) => n(d.textContent).replace(/^·\s*/, "")) };
}).catch(() => ({ da: false }));
async function saatUrl(page, o, an) {
  let url;
  try { url = new URL(page.url()); } catch { return { ok: false, grund: `l adresse de la page ne se lit pas (« ${page.url()} »)` }; }
  if (an) url.searchParams.set("saat", "1"); else url.searchParams.delete("saat");
  await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: 90000 }).catch(() => null);
  const debout = await nachDemNeuladen(page, o);
  return debout.ok ? { ok: true } : { ok: false, grund: debout.grund };
}
async function saatPanelKlick(page, o, beginn, { bestaetigen = false } = {}) {
  const auf = await saatUrl(page, o, true);
  if (!auf.ok) return { ok: false, grund: `la page ne remonte pas avec ?saat=1 : ${auf.grund}` };
  const nav = await zuAnsicht(page, o, SAAT_PLAN);
  if (!nav.ok) return { ok: false, grund: `Wochenplan hors d atteinte : ${nav.grund}` };
  const da = await aufFaktWarten(page, async (p) => { const l = await saatPanelLesen(p); return l.da ? l : null; }, 40, 600);
  if (!da.ok) return { ok: false, grund: "le panneau de semis (#saat-panel) n est pas rendu au Wochenplan sous ?saat=1 : ce compte n est pas master, ou la garde saatSichtbar a change" };
  const klick = await page.evaluate((beginn) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll("#saat-panel button.linkbtn")].find((x) => n(x.textContent).startsWith(beginn));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, beginn).catch(() => false);
  if (!klick) return { ok: false, grund: `le panneau n offre pas le bouton « ${beginn}… » (ou il est ferme)` };
  if (bestaetigen) {
    const box = await frageAbwarten(page, 15);
    if (!box.ok) return { ok: false, grund: `« ${beginn}… » n ouvre pas la boite de la maison en 15 s` };
    await page.evaluate(() => { const k = document.querySelector(".frage-box .m-actions button.btn-prim"); if (k && !k.disabled) k.click(); }).catch(() => null);
  }
  // LE FAIT : une ligne du compte rendu qui nomme la Personalakte (le
  // panneau vide son compte rendu au debut de chaque geste).
  const fertig = await aufFaktWarten(page, async (p) => {
    const l = await saatPanelLesen(p);
    const z = (l.bericht || []).find((x) => /Personalakte|FEHLER/.test(x));
    return z ? { zeile: z, bericht: l.bericht } : null;
  }, 120, 800);
  const raus = await saatUrl(page, o, false);
  return { ok: fertig.ok, zeile: fertig.wert && fertig.wert.zeile, bericht: fertig.wert && fertig.wert.bericht, zurueck: raus.ok,
    grund: fertig.ok ? null : `« ${beginn}… » a ete clique et le panneau n a rien rapporte en 120 s` };
}
/** Semer la piece P- a l ancien format. Rend { ok, wie, bericht } ou un refus. */
async function akteSaatPosieren(page, o) {
  const r = await saatPanelKlick(page, o, "Personalakte säen");
  if (!r.ok) return { ok: false, grund: `semence Personalakte : ${r.grund}`, bericht: r.bericht };
  if (!r.zurueck) return { ok: false, grund: "semence Personalakte posee, mais la page ne revient pas sans ?saat=1", bericht: r.bericht };
  if (/^Personalakte .* : 1 Dokument im alten Format/.test(r.zeile)) return { ok: true, wie: "semee a l instant", bericht: r.bericht };
  // Refus de saat.js, motifs non traduits : la piece deja a l ANCIEN format
  // (un tour d avant l a semee et personne n a ouvert l ecran Verwaltung)
  // se mesure ; une piece deja MIGREE non purgee ne se mesure pas.
  if (/deja dans state:verwaltung/.test(r.zeile)) return { ok: true, wie: "deja semee a l ancien format (tour precedent, non encore migree)", bericht: r.bericht };
  return { ok: false, statut: "BLOCKED", bericht: r.bericht,
    grund: `la semence Personalakte refuse : « ${r.zeile} ». Si la piece a deja ete migree sans etre purgee, la purger au panneau ?saat=1 (« Personalakte purgieren (P-) ») puis rejouer` };
}
/** Retirer la piece P- des deux cles. Rend { ok, zeile } (jamais un verdict). */
async function akteSaatRaeumen(page, o) {
  const r = await saatPanelKlick(page, o, "Personalakte purgieren", { bestaetigen: true });
  return { ok: !!(r.ok && /^Personalakte purgiert:/.test(r.zeile || "")), zeile: r.zeile || null, zurueck: r.zurueck, grund: r.grund };
}

/** LE CORPS DE master-personalakte-trennen (voir son en-tete dans GESTE). */
async function personalakteMessen(page, o, saat) {
  const CODE = "personalakte_getrennt";

    // ① L ETAT DU JOURNAL AVANT LE MONTAGE. On part du Verlauf : ainsi le
    //    montage de l onglet qui suit est un montage NEUF, et non celui qu on
    //    aurait deja provoque en allant y lire d abord.
    //
    //    ON NE RETIENT PAS UN CARDINAL. Le compte du Verlauf est celui de la
    //    FENETRE VIVE, qui tient 500 entrees (lib/verlauf.js l.32 et l.138) :
    //    ce qui en sort part aux archives, sous une autre clef, et ne se voit
    //    qu une fois l archive depliee. Une eviction ferait tomber la
    //    difference de deux cardinaux sous zero et la recette accuserait l app
    //    d avoir perdu une trace qui est simplement rangee ; et
    //    symetriquement, elle masquerait un vrai +1. On retient donc
    //    l INSTANT, et les lignes DEJA VUES.
    const vorher = await verlaufSuchen(page, o, CODE);
    if (!vorher.ok) {
      return { statut: "BLOCKED", lu: { schritt: "journal avant", fehler: vorher.grund },
        grund: `l ecran Verlauf n a pas pu etre lu avant le montage : ${vorher.grund} — sans cette mesure, un « rien n a bouge » ne prouverait rien` };
    }
    const stempel = await berlinStempel(page);
    const schwelle = stempelZahl(stempel);
    if (schwelle == null) {
      return { statut: "BLOCKED", lu: { schritt: "instant de reference", gelesen: stempel },
        grund: `l instant de reference n a pas pu etre pris dans la forme de berlinZeit (« ${stempel} ») : sans lui, une ligne neuve ne se distingue pas d une ancienne, et seul un cardinal resterait — ce que la fenetre vive de 500 entrees interdit` };
    }
    // Les lignes deja a l ecran AVANT le montage, reconnues a leur horodatage
    // ET a leur texte : c est ce qui leve l ambiguite de la minute (l ecran ne
    // rend pas les secondes).
    const schonGesehen = new Set((vorher.zeilen || []).map((z) => `${z.zeit}|${z.ganz}`));

    // ② LE MONTAGE NEUF de l onglet « Dokumente & Scheine » : c est lui, et
    //    lui seul, qui declenche la migration.
    const nav = await zuAnsicht(page, o, SCHIRM.dokumente);
    if (!nav.ok) {
      return { statut: "BLOCKED", lu: { schritt: "ecran Verwaltung", aktiv: nav.aktiv, journal_vorher: { zahl: vorher.zahl } },
        grund: nav.grund };
    }
    const gerendert = await aufFaktWarten(page, (p) => p.evaluate(() => {
      const radars = !!document.querySelector(".vw-grid2");
      const zeilen = document.querySelectorAll("tr.vw-ma-zeile").length;
      return radars || zeilen ? { radars, zeilen } : null;
    }), 60, 800);
    if (!gerendert.ok) {
      return { statut: "BLOCKED",
        lu: { schritt: "rendu de l onglet", sektionen: await sektionsTitel(page), schirm: await schirmText(page, 900) },
        grund: "l entree « Dokumente & Scheine » est active mais l onglet n a rendu ni ses deux radars (.vw-grid2) ni la table ÜBERSICHT (tr.vw-ma-zeile) en 60 s : le declencheur de la migration (useEffect de DokumenteTab) n a donc pas pu partir" };
    }

    // ③ ON LAISSE LA MIGRATION ALLER JUSQU AU BOUT. Si elle ecrit, l ecriture
    //    doit etre PARTIE avant qu on juge (§7.16) : une sonde qui rend son
    //    verdict pendant que la file tient encore la mesure efface sa preuve.
    const schreibungen = await schreibungenAbwarten(page, 60);
    await warten(1500);

    const schirmLage = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sekTitel = [...document.querySelectorAll(".sec-t")].map((x) => n(x.innerText)).slice(0, 12);
      const zeilen = [...document.querySelectorAll("tr.vw-ma-zeile")];
      return {
        sektionen: sekTitel,
        radars: [...document.querySelectorAll(".vw-grid2 .sec")].map((s) => n((s.querySelector(".sec-t") || {}).innerText)),
        mitarbeiter_zeilen: zeilen.length,
        typen_zeilen: document.querySelectorAll("table.tbl.vw-tbl tbody tr").length,
        status_pastillen: document.querySelectorAll("table .kf-chip, .vw-tbl .kf-chip").length,
      };
    });
    if (!schirmLage.mitarbeiter_zeilen) {
      return { statut: "FAIL",
        lu: { schritt: "lecture reunie", schirm: schirmLage, journal_vorher: { zahl: vorher.zahl }, schreibungen },
        grund: "l onglet est rendu mais la table ÜBERSICHT ne porte aucune ligne (tr.vw-ma-zeile) : la lecture reunie `uebersicht()` ne rend rien, alors que le staging porte les quinze Mitarbeiter de la campagne" };
    }

    // ④ LA PART SENSIBLE EST-ELLE RECOLLEE POUR UN ROLE QUI Y A DROIT ?
    //    On ouvre le tiroir d UN homme : `setMaId`, un simple choix, aucune
    //    ecriture. On ne clique NI ✎ NI 🗑 NI un bouton de controle, et on ne
    //    rapporte ni nom de fichier ni texte de note : des COMPTES et des
    //    BOOLEENS (consigne de masquage du 10.09).
    //
    //    ET ON LIT DANS LE TIROIR, PAS DANS LA PAGE. La lecture cherchait
    //    `.kf-liste .kf-item` dans le `document` entier : les cartes des DEUX
    //    radars de l onglet (VerwaltungBereich.jsx l.155 et l.207) entraient
    //    dans le compte, le 🔒 d un motif de NON-PLANIFIABILITE se comptait
    //    comme une piece medicale verrouillee, et `.empty.vw-leer` etait vrai
    //    des qu un etat vide QUELCONQUE de l ecran paraissait — jamais parce
    //    que le tiroir etait vide. On s ancre donc dans la `section.sec` du
    //    tiroir, reperee a son pictogramme 🗄 (l.241, que rien ne traduit), et
    //    on exclut de son contenu la liste des fonctions
    //    (`[data-testid="funktions-lage"]`, l.833) et la corbeille repliee
    //    (`details.vw-archiv`, l.947).
    const gewaehlt = await page.evaluate(() => {
      const tr = document.querySelector("tr.vw-ma-zeile");
      if (!tr) return null;
      tr.scrollIntoView({ block: "center", behavior: "instant" });
      const r = tr.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return { ok: false, grund: "la premiere ligne de la table n a aucune surface a l ecran" };
      tr.click();
      return { ok: true };
    });
    let kasten = null;
    if (gewaehlt && gewaehlt.ok) {
      const k = await aufFaktWarten(page, (p) => p.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const tr = document.querySelector("tr.vw-ma-zeile.on");
        if (!tr) return null;
        // Le tiroir : la section dont le pictogramme est 🗄 (le registre des
        // types porte 🗂, les radars 🚫 et ⏳).
        const sec = [...document.querySelectorAll("section.sec")].find((s) => {
          const ic = s.querySelector(".sec-h > .sec-n");
          return ic && n(ic.innerText).indexOf("🗄") === 0;
        });
        if (!sec) return null;
        const karten = [...sec.querySelectorAll(".kf-liste > .kf-item")]
          .filter((c) => !c.closest("[data-testid=\"funktions-lage\"]") && !c.closest("details.vw-archiv"));
        const zeichen = (c, z) => [...c.querySelectorAll(".kf-item-g")]
          .some((g) => n(g.innerText).indexOf(z) === 0);
        const lage = {
          zeile_markiert: true,
          kasten_gefunden: true,
          karten: karten.length,
          // 📝 est le signe de la NOTE, qui vit dans la Personalakte et n est
          // recollee que pour un role qui la lit. On compte le signe, jamais
          // ce qu il precede.
          mit_notiz: karten.filter((c) => zeichen(c, "📝")).length,
          medizinisch_verschlossen: karten.filter((c) => zeichen(c, "🔒")).length,
          // L etat vide DE CE TIROIR, jamais celui d un radar de l onglet.
          leer: !!sec.querySelector(".empty.vw-leer"),
          // « Erst einen Mitarbeiter wählen » : la section est la, mais le
          // tiroir n est pas ouvert — ce n est pas un tiroir vide.
          niemand_gewaehlt: !!sec.querySelector(".sec-b > .hint") && !sec.querySelector(".kf-liste"),
        };
        // On n arrete pas l attente sur un tiroir qui n a pas encore parle :
        // un rendu saisi entre deux commits React se lirait comme un tiroir
        // muet, et le BLOCKED serait un rouge d instrument.
        return lage.karten || lage.leer || lage.niemand_gewaehlt ? lage : null;
      }), 20, 600);
      kasten = k.ok ? k.wert : { zeile_markiert: false, kasten_gefunden: false,
        grund: "en 20 s, la ligne n a pas pris la classe .on, ou la section du tiroir (pictogramme 🗄) est absente, ou elle n a rendu ni piece ni etat vide" };
    } else {
      kasten = { zeile_markiert: false, kasten_gefunden: false,
        grund: (gewaehlt && gewaehlt.grund) || "aucune ligne tr.vw-ma-zeile a choisir" };
    }
    // LA LECTURE ④ EST UNE CONDITION, PAS UNE LIGNE DE RAPPORT. Un tiroir qui
    // ne rend NI carte NI son propre etat vide n a rien dit : on ne peut alors
    // affirmer ni que la part sensible est recollee, ni le contraire. On ne
    // fixe en revanche AUCUN seuil sur le nombre de notes : un homme dont
    // aucune piece ne porte de note est un cas normal, pas un defaut.
    const kastenLesbar = !!(kasten && kasten.kasten_gefunden && !kasten.niemand_gewaehlt
      && (kasten.karten > 0 || kasten.leer));
    if (!kastenLesbar) {
      return { statut: "BLOCKED",
        lu: { schritt: "tiroir d un homme", schirm: schirmLage, unterlagenkasten: kasten,
          journal_vorher: { zahl: vorher.zahl }, schreibungen },
        grund: `le tiroir (« UNTERLAGENKASTEN », section 🗄) n a rendu ni piece ni son etat vide apres le choix d un homme : ${(kasten && kasten.grund) || "la section est presente mais muette"} — la recollement de la part sensible pour un role qui a personal.select ne se mesure donc pas a cet ecran` };
    }

    // ⑤ LE JOURNAL APRES — ON COMPTE LES LIGNES NEUVES, JAMAIS UN CARDINAL.
    const nachher = await verlaufSuchen(page, o, CODE);
    if (!nachher.ok) {
      return { statut: "FAIL",
        lu: { schritt: "journal apres", schirm: schirmLage, unterlagenkasten: kasten, journal_vorher: { zahl: vorher.zahl }, schreibungen, fehler: nachher.grund },
        grund: `l ecran Verlauf a ete lu AVANT le montage mais pas apres (${nachher.grund}) : la moitie de la mesure manque` };
    }

    // Neuve = son horodatage n est pas anterieur a l instant de reference ET
    // on ne l avait pas deja a l ecran avant le montage. L ecran ne rend pas
    // les secondes : c est la seconde condition qui leve l ambiguite de la
    // minute. Les lignes illisibles (horodatage hors forme) sont NOMMEES, pas
    // comptees — un format qui ne colle pas n est pas une absence.
    const unlesbar = [];
    const neueZeilen = (nachher.zeilen || []).filter((z) => {
      const t = stempelZahl(z.zeit);
      if (t == null) { unlesbar.push(z.zeit); return false; }
      return t >= schwelle && !schonGesehen.has(`${z.zeit}|${z.ganz}`);
    });
    const neueZeile = neueZeilen[0] || null;

    const lu = {
      ausloeser: "montage de l onglet « Dokumente & Scheine » (useEffect de DokumenteTab) — aucun bouton, la fiche le dit elle-meme",
      schirm: schirmLage,
      unterlagenkasten: kasten,
      teil_wieder_zusammen: kasten.karten
        ? `${kasten.mit_notiz} piece(s) sur ${kasten.karten} portent une note (📝, elle vient de la Personalakte), ${kasten.medizinisch_verschlossen} sont medicales (🔒)`
        : "le tiroir de cet homme dit lui-meme qu il ne porte aucune piece",
      bezugs_zeitpunkt: stempel,
      journal_vorher: { zahl: vorher.zahl, text: vorher.zahlText, stabil: vorher.stabil, letzte: (vorher.zeilen || [])[0] || null },
      journal_nachher: { zahl: nachher.zahl, text: nachher.zahlText, stabil: nachher.stabil, letzte: (nachher.zeilen || [])[0] || null },
      zahlen_sind_kein_urteil: "les deux `zahl` ci-dessus sont ceux de la FENETRE VIVE du journal (500 entrees, lib/verlauf.js l.32) : ils ne servent qu au rapport, et jamais au verdict — ce qui sort de la fenetre part aux archives, sous une autre clef",
      neue_zeilen: neueZeilen.length,
      neue_zeile: neueZeile,
      unlesbare_zeitstempel: unlesbar.length ? unlesbar : null,
      akteur_der_spur: neueZeile ? neueZeile.wer : null,
      schreibungen,
      nicht_am_bildschirm: "que `state:verwaltung` ne porte plus la part sensible (dateiId, fname, notiz, acces medicaux) ne se lit dans AUCUNE vue : aucune ecriture n en rend le contenu. Ce point reste au banc, il n est pas mesure ici",
      matiere_semee: saat ? { wie: saat.wie, bericht: saat.bericht } : null,
      warum_eine_saat: "aucune porte d ecran n alimente plus `state:verwaltung` en matiere sensible depuis le n°403 (`dokumentSpeichern` separe a l ecriture). Decision Q-310 : la semence P- du panneau `?saat=1` (saat.js, personalakteSaen) depose UNE piece a l ancien format pour une personne d essai ; la migration la deplace, la purge (personalaktePurgieren) la retire",
    };

    if (neueZeilen.length > 1) {
      return { statut: "FAIL", lu,
        grund: `un seul montage a pose ${neueZeilen.length} lignes « ${CODE} » : la migration n est pas idempotente comme la fiche l annonce` };
    }
    if (!neueZeilen.length) {
      // LE BORD DE LA FICHE N A PAS DE TEMOIN. `{verschoben:0}` sort de la
      // porte SANS ECRIRE (verwaltung/repository.js l.448) : pas de toast,
      // pas de ligne, pas de compteur. Un journal inchange est donc
      // exactement ce que la recette lirait si `vw.personalakteTrennen`
      // n existait plus, si le useEffect etait tombe, ou si la promesse
      // s etait eteinte dans son `.catch(()=>{})`. On ne rend pas vert un
      // monde ou la fonction aurait disparu.
      return { statut: "BLOCKED", lu,
        grund: `aucune ligne « ${CODE} » neuve depuis ${stempel} : la migration n a rien eu a deplacer, ce qui est le bord que la fiche annonce ({verschoben:0}) — mais ce bord n a AUCUN temoin a l ecran, la porte rendant {verschoben:0} sans ecrire (verwaltung/repository.js l.448). Un journal inchange est indiscernable d une migration qui ne partirait plus du tout (facade sans \`personalakteTrennen\`, useEffect retire, promesse eteinte dans son .catch). Or la semence P- etait posee juste avant (${saat ? saat.wie : "?"}) : la piece a l ancien format aurait du etre deplacee a ce montage. Soit une autre session a ouvert l ecran Verwaltung entre la semence et ce montage (la ligne serait alors anterieure a l instant de reference), soit la migration n est pas partie : relire le Verlauf a la main` };
    }
    if (!neueZeile.wer || neueZeile.wer.toLowerCase().indexOf("system") < 0) {
      return { statut: "FAIL", lu,
        grund: `la ligne neuve « ${CODE} » porte l acteur « ${neueZeile.wer || "—"} » : la fiche exige l acteur litteral « System », jamais le nom du profil connecte` };
    }
    return { statut: "PASS", lu };
}

export const GESTE = {

  // ==========================================================
  //  S189 · Lohn-Monat › Monat wieder öffnen (réouverture d'un mois clos)
  //
  //  Fiche : `darfSchreiben("abschluss", drole, schreibRechte)` — standard
  //  ["master","chefin","lohn"], le master n y est PAS seul. Motif
  //  obligatoire ; le mois doit etre « geschlossen » (sinon « Monat ist nicht
  //  geschlossen »). Bouton « Monat wieder öffnen » → question detaillant
  //  « Die Stunden und Sätze dieses Monats werden wieder änderbar… » → porte
  //  `abschlussRepository.oeffnen({monat, grund, rolle, akteur})` qui pose
  //  D ABORD un point de restauration (best-effort, S13), ecrit `status:"offen"`,
  //  efface `geschlossenVon/geschlossenAm/erzwungen`, garde l historique dans
  //  `verlauf[]`, et trace `lohn_monat_wieder_geoeffnet`.
  //  Ce que voit l autre cote : AUCUNE cloche, malgre la promesse d ecran.
  //  Bord : le texte du bouton de CLOTURE dit « nur die Geschäftsführung kann
  //  den Monat wieder öffnen » — plus etroit que la porte, qui accepte aussi
  //  lohn et master.
  //
  //  CE QUI EST MESURE, DANS L ORDRE, ET POURQUOI CHAQUE LECTURE COMPTE :
  //   ① le mois clos et son pictogramme 🔒 — l etat, pas un bouton ;
  //   ② la porte `button.linkbtn` PRESENTE sous le compte master — c est la
  //     phrase « le master partage ce droit » rendue verifiable ;
  //   ③ le bouton « Öffnen » FERME sur un champ vide, OUVERT une fois le motif
  //     tape — « Grund ist Pflicht », prouve sans ecrire ;
  //   ④ le texte de la question, avec sa promesse de notification que la porte
  //     ne tient pas ;
  //   ⑤ l ANNULATION, verifiee : la boite doit s etre refermee (sinon FAIL, et
  //     le motif crie ce qui est reste a l ecran), puis le 🔒 relu intact.
  //
  //  ET LE VERDICT EST TOUJOURS BLOCKED, JAMAIS PASS. L ECRITURE n est pas
  //  jouee : le seul mois clos du staging appartient a la campagne, et la
  //  recette n a pas le droit de s en fabriquer un (bloc ① de l en-tete — la
  //  cloture grave des livres « endgueltig » numerotes que la reouverture ne
  //  retire pas). Le motif du BLOCKED nomme ce qui manque et ce qui, lui, a
  //  bel et bien ete mesure a l ecran.
  // ==========================================================
  "master-mois-reouvrir": async (page, o) => {
    await anfangLot(page);
    // 24.09.2026 — ON NE CONFIRME JAMAIS UNE QUESTION QU ON N A PAS POSEE.
    // `master-speicher-freigeben`, l ancre precedente du plan sur cette meme
    // page (S189), ouvre elle aussi une boite et peut echouer a la refermer
    // — elle le dit elle-meme : « A FERMER A LA MAIN avant tout autre geste
    // sur ce poste ». Si cette boite-la restait ouverte, le clic de CETTE
    // fonction sur « Öffnen » pourrait tomber a cote et `frageAbwarten` plus
    // bas lirait alors la boite ETRANGERE — le motif de la reouverture
    // ecrit dans la question de liberation des Leistungsnachweise, ou
    // l inverse. C est le meme risque que l en-tete de
    // `master-baustellen-waisen` (master-2.mjs) decrit pour son propre lot ;
    // on verifie donc que l ecran est libre avant d y toucher.
    const dejaOuverte = await frageLage(page).catch(() => null);
    if (dejaOuverte) {
      const zu = await frageNein(page);
      return { statut: "BLOCKED", lu: { boite_etrangere: dejaOuverte, fermeture: zu },
        grund: `une boite de decision etait DEJA ouverte a l arrivee de cette fonction (« ${dejaOuverte.titel || "sans titre"} ») : elle vient d une fonction precedente de ce plan (probablement master-speicher-freigeben, meme page S189). ${zu.ok ? "Elle a ete ANNULEE et rien n a ete ecrit." : "Elle n a PAS pu etre fermee : A FERMER A LA MAIN avant de rejouer."} Cette fonction ne joue pas : confirmer une question qu on n a pas posee est le chemin par lequel ce lot a failli confondre deux portes destructrices.` };
    }
    const jetzt = await monatJetzt(page);
    const davor = monatDavor(jetzt);

    // --- L OBJET : le mois clos QUE L ON TROUVE, pour tout mesurer sauf
    // l ecriture. La recette ne s en fabrique PAS un (bloc ① de l en-tete).
    const suchen = [davor, jetzt];
    const gesehen = [];
    let cle = null, auf = null, lage = null;
    for (const m of suchen) {
      const a = await lohnMonatOeffnen(page, o, m);
      if (!a.ok) { gesehen.push({ monat: m, fehler: a.grund }); continue; }
      const l = await abschlussLage(page);
      if (!l) {
        gesehen.push({ monat: m, fehler: "aucun panneau MonatsAbschluss (ni 🔒 ni 📋) sur cet ecran" });
        continue;
      }
      gesehen.push({ monat: m, zeichen: l.zeichen, chip: l.chip, oeffnenLink: l.oeffnenLink, schliessbar: l.schliessbar });
      if (l.geschlossen) { cle = m; auf = a; lage = l; break; }
    }

    // L armement du pupitre, s il a ete pose, est NOMME dans chaque sortie :
    // il ne ferme plus rien, et un rapport muet le laisserait croire pris en
    // compte.
    const armiert = SCHARF_MONAT
      ? "JOSAN_BE_MONAT_SCHLIESSEN=1 est pose, et il est REFUSE depuis le 17.09 : fermer un mois pour se donner un objet a rouvrir archive, pour CHAQUE Abteilung, un livre du mois « endgueltig » qui consomme un numero de registre definitif de l entreprise et depose un PDF (abschluss/repository.js l.286-288 → dokumentation/repository.js l.1033-1046 et l.984-1022), sur un mois incomplet ; la reouverture n en retire rien, dans aucun chemin de sortie"
      : null;

    if (!lage) {
      return { statut: "BLOCKED",
        lu: { gesucht: suchen, gesehen, armement_abgelehnt: armiert,
          sektionen: await sektionsTitel(page), knoepfe: await knoepfe(page, 30) },
        grund: `aucun mois clos n a ete trouve dans la barre des mois (essayes : ${suchen.join(", ")}) : la reouverture n a aucun objet a jouer`
          + (armiert ? ` — ${armiert}` : "") };
    }

    const anfangsLage = { ...lage };
    const vorbereitet = { modus: "messend", monat: cle, war_geschlossen: lage.geschlossen, armement_abgelehnt: armiert };

    // LA PRECONDITION NE SE FABRIQUE PAS. Il n y a plus de branche « armee »
    // ici : la recette ne ferme aucun mois pour se donner un objet a rouvrir
    // (bloc ① de l en-tete, constat « destructif » de la revue 2-3). Elle
    // mesure ce que le mois clos TROUVE offre, et s arrete au bord de
    // l ecriture.
    if (!lage.geschlossen) {
      return { statut: "BLOCKED", lu: { monat: cle, lage },
        grund: `le mois ${cle} n est pas clos : « Monat ist nicht geschlossen » — la reouverture n a pas d objet` };
    }

    // ------------------------------------------------------------
    //  ② LA PORTE EXISTE-T-ELLE SOUS CE PROFIL ? (le droit partage)
    // ------------------------------------------------------------
    if (!lage.oeffnenLink) {
      return { statut: "BLOCKED", lu: { monat: cle, lage, vorbereitet },
        grund: `le panneau de ${cle} clos n offre aucun « Monat wieder öffnen » (aucun button.linkbtn actif) : le domaine « abschluss » ne porte pas ce profil, ou la matrice des droits le lui a retire` };
    }
    // ------------------------------------------------------------
    //  23.09.2026 — ARME PAR JOSAN_BE_MONAT_OEFFNEN_SEPT=1 (sequence de fin,
    //  staging seulement). Tout se prepare AVANT le premier clic du panneau :
    //   · la garde d hote ;
    //   · le mois trouve est SEPTEMBRE, et aucun autre ;
    //   · la photo A de la sequence existe, intacte, recente, et elle porte
    //     septembre clos avec sa photo : c est elle qui reparera tout si le
    //     retour du mois echoue ;
    //   · le panneau rend EXACTEMENT les chiffres que la photo A porte pour
    //     septembre (sinon le monde a bouge depuis A, et A ne rendrait pas ce
    //     septembre-ci) ;
    //   · les comptes EXACTS du Verlauf avant le clic : ils disent ce que la
    //     photo que la reouverture va poser contiendra, et l ancre
    //     master-backup-mois-reouvert en a besoin pour juger la maison rendue.
    // ------------------------------------------------------------
    let scharf = null;
    if (SCHARF_OEFFNEN_SEPT) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu: { monat: cle, wache }, grund: wache.grund };
      if (cle !== SEPT_MONAT) {
        return { statut: "BLOCKED", lu: { monat: cle, gesehen },
          grund: `JOSAN_BE_MONAT_OEFFNEN_SEPT=1 n arme que la reouverture de ${SEPT_MONAT} ; le mois clos trouve est ${cle}. Rien n a ete touche` };
      }
      const photo = photoAusStand({ fuerZerstoerung: true });
      if (!photo.ok) return { statut: "BLOCKED", lu: { monat: cle, photo, stand_datei: STAND_DATEI }, grund: `pas de filet pour rouvrir ${cle} : ${photo.grund}` };
      const septErwartet = summenErwartet(photo.stand.sept);
      const summen = await abschlussSummen(page);
      if (!summenGleich(summen && summen.werte, septErwartet)) {
        return { statut: "BLOCKED", lu: { monat: cle, panel: summen, erwartet_aus_a: septErwartet },
          grund: `le panneau de ${cle} ne rend pas les chiffres que la photo A porte (ecran « ${((summen && summen.werte) || []).join(" · ")} », photo « ${septErwartet.join(" · ")} ») : le monde a bouge depuis A, et A ne rendrait pas ce septembre. Rien n a ete touche` };
      }
      const oeffnen = () => zuAnsicht(page, o, SCHIRM.verlauf);
      const wh = await codeZaehlen(page, "backup_wiederhergestellt", oeffnen);
      const rg = await codeZaehlen(page, "backup_wiederherstellung_rueckgaengig", oeffnen);
      const wo = await codeZaehlen(page, "lohn_monat_wieder_geoeffnet", oeffnen);
      if (!(wh.exakt && rg.exakt && wo.exakt)) {
        return { statut: "BLOCKED", lu: { monat: cle, wh, rg, wo },
          grund: "les comptes du Verlauf ne sont pas des totaux (archive non depliee ou plancher « + ») : la reouverture se jouerait, mais l etape suivante ne pourrait pas juger la maison que le point de retour du mois rendra. Rien n a ete touche" };
      }
      const wieder = await lohnMonatOeffnen(page, o, cle);
      const lageWieder = wieder.ok ? await abschlussLage(page) : null;
      if (!lageWieder || !lageWieder.geschlossen || !lageWieder.oeffnenLink) {
        return { statut: "BLOCKED", lu: { monat: cle, wieder, lage: lageWieder },
          grund: `retour au panneau de ${cle} apres le releve du Verlauf : ${wieder.ok ? "le mois n est plus clos ou la porte a disparu" : wieder.grund}` };
      }
      scharf = { photo, septErwartet, summen, wh: wh.zahl, rg: rg.zahl, wo: wo.zahl, oeffnen };
    }
    const auf1 = await abschlussKlick(page, "oeffnen");
    if (!auf1.ok) return { statut: "BLOCKED", lu: { monat: cle, lage, vorbereitet, klick: auf1 }, grund: auf1.grund };

    const form = await aufFaktWarten(page, async (p) => {
      const l = await abschlussLage(p);
      return l && l.formularDa ? l : null;
    }, 20, 500);
    if (!form.ok) {
      return { statut: "FAIL", lu: { monat: cle, lage, vorbereitet, schirm: await schirmText(page, 900) },
        grund: "le bouton « Monat wieder öffnen » a ete clique et aucun champ de motif (.kf-beleg-row textarea) n a paru en 20 s : le motif est pourtant Pflicht" };
    }

    // ------------------------------------------------------------
    //  ③ « GRUND IST PFLICHT », PROUVE PAR LE BOUTON LUI-MEME.
    // ------------------------------------------------------------
    const pflicht = { leer_geschlossen: form.wert.oeffnenAus, leer_wert: form.wert.formularWert };
    const grund = MOTIF(`Nachweis der Funktion « Monat wieder öffnen » (${cle})`);
    if (!(await abschlussGrundSetzen(page, grund))) {
      return { statut: "FAIL", lu: { monat: cle, vorbereitet, pflicht },
        grund: "le champ de motif du panneau a disparu entre sa lecture et la frappe" };
    }
    const bereit = await aufFaktWarten(page, async (p) => {
      const l = await abschlussLage(p);
      return l && l.oeffnenAus === false ? l : null;
    }, 15, 400);
    pflicht.mit_grund_offen = !!bereit.ok;
    pflicht.geschriebener_grund = grund;
    if (!bereit.ok) {
      const jetztLage = await abschlussLage(page);
      return { statut: "FAIL", lu: { monat: cle, vorbereitet, pflicht, lage: jetztLage },
        grund: `le motif est pose (« ${grund} ») et le bouton « ${(jetztLage && jetztLage.oeffnenLabel) || "Öffnen"} » reste ferme : la porte de reouverture est inatteignable` };
    }

    // ------------------------------------------------------------
    //  ④ LA QUESTION — ce qu elle PROMET, y compris ce qu elle ne tient pas.
    // ------------------------------------------------------------
    const ab = await abschlussKlick(page, "oeffnenAb");
    if (!ab.ok) return { statut: "FAIL", lu: { monat: cle, vorbereitet, pflicht }, grund: `le bouton du formulaire est ouvert mais n a pas pu etre clique : ${ab.grund}` };
    const box = await frageAbwarten(page, 15);
    if (!box.ok) {
      return { statut: "FAIL", lu: { monat: cle, vorbereitet, pflicht, schirm: await schirmText(page, 900) },
        grund: "le clic sur « Öffnen » n a ouvert aucune boite de question en 15 s : la porte serait appelee sans confirmation, ce que la fiche donne pour impossible" };
    }
    const frageGelesen = {
      titel: box.wert.titel, text: box.wert.text, details: box.wert.details,
      knoepfe: box.wert.knoepfe.map((k) => k.text),
      // La fiche donne cette promesse pour NON TENUE par la porte : on note si
      // l ecran la porte encore, sans en faire un verdict (elle est traduite).
      verspricht_benachrichtigung: /benachrichtig/i.test(box.wert.ganz || ""),
    };

    // ------------------------------------------------------------
    //  23.09.2026 — LE GESTE ARME : OUI a la question, puis la relecture
    //  apres rechargement (le serveur a-t-il garde ?). Et JAMAIS la cloture :
    //  le retour de septembre est l ancre master-backup-mois-reouvert.
    // ------------------------------------------------------------
    if (scharf) {
      // Ce que la reouverture laissera au point de retour du mois : la maison
      // a l instant de CE clic. On l ecrit AVANT de confirmer.
      const klickUhr = await seitenMinute(page);
      standSchreiben({ monat_oeffnen: { monat: cle, grund, klick: klickUhr, phase: "vor_klick",
        wh_vor: scharf.wh, rg_vor: scharf.rg, wo_vor: scharf.wo, exakt: true, panel_vorher: scharf.summen.werte } });
      // Le guetteur de toasts est arme et vide AVANT le OUI : le toast de la
      // porte (« Monat wieder geöffnet », ou son refus « err ») fait partie du
      // fait attendu plus bas.
      await toastsHorchen(page).catch(() => null);
      await toastsHolen(page).catch(() => []);
      const ja = await page.evaluate(() => {
        const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
        const k = b && b.querySelector(".m-actions button.btn-prim");
        if (!k || k.disabled) return false;
        k.scrollIntoView({ block: "center", behavior: "instant" }); k.click();
        return true;
      }).catch(() => false);
      if (!ja) {
        const zu0 = await frageNein(page);
        return { statut: "BLOCKED", lu: { monat: cle, frage: frageGelesen, abgebrochen: zu0 },
          grund: "le bouton de confirmation de la question n est pas cliquable : rien n a ete rouvert" + (zu0.ok ? "" : ` — et la boite est RESTEE OUVERTE (${zu0.grund}) : a fermer a la main`) };
      }
      const zu = await aufFaktWarten(page, async (p) => !(await frageLage(p)), 20, 300);
      if (!zu.ok) {
        return { statut: "FAIL", lu: { monat: cle, frage: frageGelesen },
          grund: "la question « Monat wieder öffnen » ne se referme pas apres le OUI : la porte n a pas repondu" };
      }
      // 01.10.2026 (clause 310, PLAN-42 fiche 41) : PAS DE RECHARGEMENT AVANT LE
      // FAIT DE LA REOUVERTURE.
      //
      // MESURE (fenetre du 26.09) : FAIL « 2026-09 porte encore 🔒 apres le OUI
      // et le rechargement », `hatSicherung: false`, la ligne de Verlauf restee
      // a 5. La porte `abschlussRepository.oeffnen` (abschluss/repository.js
      // l.302 a 391) PHOTOGRAPHIE toute la maison (`monatOeffnenSicherung`,
      // 105,6 Mo ce jour-la) AVANT d ecrire le statut et sa ligne ; pendant la
      // collecte, aucune ecriture n est en vol, et `schreibungenAbwarten`
      // rendait la main tout de suite : le rechargement a tue la porte avant
      // son `sSet`. Ni la photo du mois, ni le statut, ni la trace.
      //
      // Le FAIT, ici, est celui que l ecran rend quand la porte a fini
      // (MonatsAbschluss.jsx l.228 a 233) : le toast « Monat wieder geöffnet »
      // puis `laden()`, qui fait passer le panneau de 🔒 a 📋. On l attend SUR
      // PLACE, sans quitter la page, borne a 15 min (la photo d une maison de
      // cent megaoctets). Un toast « err » arrete l attente et se rapporte tel
      // quel. Le rechargement ne vient qu apres, pour demander au serveur s il
      // a garde.
      const toastsNachJa = [];
      const fakt = await aufFaktWarten(page, async (p) => {
        const t = await toastsHolen(p).catch(() => []);
        toastsNachJa.push(...t);
        if (toastsNachJa.some((x) => x && x.typ === "err")) return { fehler: true };
        const l = await abschlussLage(p).catch(() => null);
        return l && !l.geschlossen ? { offen: true, zeichen: l.zeichen } : null;
      }, 900, 2000);
      const fehlerToast = toastsNachJa.find((x) => x && x.typ === "err") || null;
      if (fehlerToast) {
        return { statut: "FAIL", lu: { monat: cle, frage: frageGelesen, toasts: toastsNachJa.slice(0, 6) },
          grund: `la porte de reouverture a refuse apres le OUI : « ${String(fehlerToast.text || "").slice(0, 200)} »` };
      }
      if (!fakt.ok) {
        return { statut: "BLOCKED", lu: { monat: cle, frage: frageGelesen, toasts: toastsNachJa.slice(0, 6), lage: await abschlussLage(page).catch(() => null) },
          grund: `le panneau de ${cle} porte encore 🔒 et aucun toast de la porte n est venu 15 min apres le OUI : la reouverture travaille peut-etre encore (photo de la maison). La page n a PAS ete rechargee, pour ne pas la tuer ; relire le panneau de ${cle} a la main avant toute suite` };
      }
      const schreib = await schreibungenAbwarten(page, 240);
      if (schreib && schreib.ok === false) {
        return { statut: "BLOCKED", lu: { monat: cle, schreibungen: schreib },
          grund: `des ecritures sont encore en vol apres ${schreib.sekunden} s : recharger maintenant les emporterait. Le mois a peut-etre ete rouvert ; relire le panneau de ${cle} a la main avant toute suite` };
      }
      await page.reload({ waitUntil: "domcontentloaded" }).catch(() => null);
      // 24.09.2026 — ce qui revient se LIT : barre, « Profil wählen » ou
      // formulaire de connexion (releve par la seconde chance d anfang).
      const debout = await nachDemNeuladen(page, o);
      if (!debout.ok) {
        return { statut: "BLOCKED", lu: { monat: cle, frage: frageGelesen, sitzung: debout.nachgeholt || null },
          grund: `le OUI est parti, mais apres le rechargement ${debout.grund}. Le mois a peut-etre ete rouvert ; relire le panneau de ${cle} a la main avant toute suite` };
      }
      const nach = await lohnMonatOeffnen(page, o, cle);
      const lageNach = nach.ok ? await abschlussLage(page) : null;
      const woNach = await codeZaehlen(page, "lohn_monat_wieder_geoeffnet", scharf.oeffnen);
      const lu = {
        monat: cle, armee: "JOSAN_BE_MONAT_OEFFNEN_SEPT=1", motif: grund, klick: klickUhr,
        jeton_vorher: { zeichen: anfangsLage.zeichen, chip: anfangsLage.chip, summen: scharf.summen.werte },
        pflicht_grund: pflicht, frage: frageGelesen,
        nachher: lageNach && { zeichen: lageNach.zeichen, chip: lageNach.chip, geschlossen: lageNach.geschlossen, hatSicherung: lageNach.hatSicherung },
        verlauf: { code: "lohn_monat_wieder_geoeffnet", vorher: scharf.wo, nachher: woNach.zahl, exakt: woNach.exakt, oberste: (woNach.zeilen || [])[0] || null },
        fakt_vor_dem_neuladen: { gewartet_s: fakt.sekunden ?? null, zeichen: fakt.wert && fakt.wert.zeichen, toasts: toastsNachJa.map((t) => t.text).slice(0, 4) },
        nie_geschlossen: `ce lot ne referme jamais ${cle} : le retour est master-backup-mois-reouvert (JOSAN_BE_MONAT_RUECKGAENGIG=1), qui restaure la photo posee par CETTE reouverture`,
      };
      if (!nach.ok || !lageNach) return { statut: "BLOCKED", lu, grund: `le panneau de ${cle} n a pas pu etre relu apres le rechargement : ${nach.grund || "panneau absent"}` };
      if (lageNach.geschlossen) return { statut: "FAIL", lu, grund: `${cle} porte encore 🔒 apres le OUI et le rechargement : la reouverture n a pas ete gardee par le serveur` };
      if (!woNach.exakt) return { statut: "BLOCKED", lu, grund: `le compte des lignes « lohn_monat_wieder_geoeffnet » n est pas un total apres le geste (${woNach.grund || woNach.roh})` };
      if (woNach.zahl !== scharf.wo + 1) {
        return { statut: "FAIL", lu, grund: `le Verlauf portait ${scharf.wo} ligne(s) « lohn_monat_wieder_geoeffnet » avant le geste et en porte ${woNach.zahl} apres : la fiche promet UNE trace de la reouverture` };
      }
      const alt = standLesen() || {};
      standSchreiben({ monat_oeffnen: { ...(alt.monat_oeffnen || {}), phase: "fertig", zeichen_nachher: lageNach.zeichen } });
      standSchritt({ anker: "master-mois-reouvrir", monat: cle });
      return { statut: "PASS", lu };
    }

    // ------------------------------------------------------------
    //  ⑤ ON ANNULE — ET L ANNULATION EST UN FAIT DU VERDICT, PAS UNE LIGNE
    //     DE RAPPORT. La boite ouverte porte le motif deja tape et un bouton
    //     de confirmation ACTIF : la laisser ouverte, c est laisser au lot
    //     suivant une page ou un clic large rouvre le mois de la campagne.
    // ------------------------------------------------------------
    const nein = await frageNein(page);
    if (!nein.ok) {
      return { statut: "FAIL",
        lu: { monat: cle, vorbereitet, pflicht, frage: frageGelesen, abgebrochen: nein,
          lage_jetzt: await abschlussLage(page) },
        grund: `⚠ LA QUESTION « Monat wieder öffnen » DE ${cle} EST RESTEE OUVERTE A L ECRAN, motif deja tape et bouton de confirmation actif : ${nein.grund}. Le mois ${cle} appartient a la campagne (ordre du 13.09) — le pupitre doit fermer cette boite AVANT tout autre geste, et aucun lot ne doit jouer sur cette page entre-temps` };
    }
    // On remet le champ a vide : le bouton se referme, la regle du motif se
    // redit une seconde fois, et le lot suivant ne trouve pas un « Öffnen »
    // arme sur l ecran.
    await abschlussGrundSetzen(page, "").catch(() => false);
    await warten(500);
    const nach = await abschlussLage(page);
    const unberuehrt = !!(nach && nach.geschlossen);
    return { statut: "BLOCKED",
      lu: {
        monat: cle, monatLabel: auf && auf.mois && auf.mois.text,
        vorbereitet, gesehen,
        armement_abgelehnt: armiert,
        tuer_fuer_dieses_profil: lage.oeffnenLink,
        jeton_vorher: { zeichen: anfangsLage.zeichen, chip: anfangsLage.chip },
        pflicht_grund: pflicht,
        frage: frageGelesen,
        abgebrochen: nein,
        nach_abbruch: nach && { zeichen: nach.zeichen, chip: nach.chip, oeffnenAus: nach.oeffnenAus },
        monat_unberuehrt: unberuehrt,
        bord_der_fiche: anfangsLage.text.indexOf("Geschäftsführung") >= 0
          ? "le panneau nomme encore la seule Geschäftsführung la ou la porte accepte aussi lohn et master"
          : null,
        keine_glocke: "la fiche donne la promesse d ecran « der Mitarbeiter wird benachrichtigt » pour NON TENUE : la porte n appelle ni melde ni notificationsRepository.sende. Cette promesse est LUE dans le texte de la question (`frage.verspricht_benachrichtigung`), jamais transformee en verdict",
        nicht_gespielt: "l ECRITURE de la reouverture",
        rueckstand: "rien. Aucune ecriture n a ete faite par ce geste : aucun mois ferme, aucun mois rouvert, aucun livre archive, aucun numero de registre consomme",
      },
      grund: unberuehrt
        ? `tout a ete mesure a l ecran sauf l ecriture : la porte existe pour ce profil (« ${lage.oeffnenLink} »), le motif est bien Pflicht (bouton ferme a vide, ouvert avec motif), la question s ouvre et elle a ete ANNULEE puis relue fermee — mais le seul mois clos du staging est ${cle}, ferme par la campagne, et le rouvrir est interdit (ordre du 13.09 : ne pas defaire un objet trouve dans le monde ; le refermer ecraserait de surcroit la photo de cloture, abschluss/repository.js l.128). CE QUI MANQUE : un mois clos qui appartienne a la recette. Elle ne peut pas s en fabriquer un — fermer un mois archive pour chaque Abteilung un livre « endgueltig » sous un numero de registre definitif de l entreprise, avec son PDF, et la reouverture n en retire rien`
          + (armiert ? ` — ${armiert}` : "")
        : `la question a ete annulee et la boite s est refermee, mais le panneau de ${cle} ne porte plus 🔒 : l etat du mois doit etre verifie par le pupitre avant tout autre geste` };
  },

  // ==========================================================
  //  S190 · Verwaltung › Personalakte trennen
  //         (migration automatique, PAS un bouton du Master)
  //
  //  Fiche : a CHAQUE ouverture de l ecran Verwaltung, pas sur decision du
  //  Master. `vw.personalakteTrennen && vw.personalakteTrennen().catch(()=>{})`
  //  au montage. La porte relit `state:verwaltung`, repere ce qui porte encore
  //  une part sensible ou un acces medical ; s il n y a rien a deplacer elle
  //  rend `{verschoben:0}` SANS ECRIRE (idempotente). Sinon elle demenage vers
  //  `state:personalakte` et trace `personalakte_getrennt`, acteur « System ».
  //  Bord : un second passage ne redeplace rien.
  //
  //  CE GESTE N A PAS DE BOUTON : on ne peut donc pas mesurer un clic. On
  //  mesure le MONTAGE et son EFFET — et sur un monde deja migre, l effet
  //  annonce par la fiche est justement qu il n y en a PAS. Ce bord-la n a
  //  aucun temoin a l ecran : la porte rend `{verschoben:0}` sans ecrire. Le
  //  geste rend donc BLOCKED, jamais PASS, tant qu aucune ligne neuve
  //  « personalakte_getrennt » ne parait ; un journal inchange serait le meme
  //  s il n y avait plus de migration du tout.
  // ==========================================================
  "master-personalakte-trennen": async (page, o) => {
    await anfangLot(page);
    // 01.10.2026 (clause 310, decision Q-310) : LA MATIERE A DEPLACER, SEMEE
    // PAR LE PANNEAU `?saat=1` (saat.js, 6 bis), retiree apres la mesure.
    const saat = await akteSaatPosieren(page, o);
    if (!saat.ok) return { statut: saat.statut || "BLOCKED", lu: { saat }, grund: saat.grund };
    await anfangLot(page);
    const r = await personalakteMessen(page, o, saat);
    // RETIRER SON PROPRE OBJET D ESSAI ne conditionne pas le verdict (memoire
    // « un PASS qui commente le desastre ») : la piece P- n appartient pas au
    // monde. Un echec du retrait se DIT dans `lu`, et le tour suivant le
    // reconnait (la semence refuse de semer sur une piece migree non purgee).
    const putz = await akteSaatRaeumen(page, o);
    return { ...r, lu: { ...(r.lu || {}), saat, aufgeraeumt: putz } };
  },
};
