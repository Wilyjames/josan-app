// ============================================================
//  BLOC BE · kraftstoff · lot 3 — 8 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S129  kraftstoff-bericht  Leitstand › Bericht › Σ Bericht — Baustellen vs Besonderheiten
//   S129  kraftstoff-abweichungen  Leitstand › Bericht › ⚖️ Kraftstoff — Abweichungen (Vorschlag ≠ gesendet)
//   S130  kraftstoff-auswertung-berechnen  Kraftstoff › Auswertung (Wochen-Tabelle) › berechnen
//   S130  kraftstoff-whatsapp-bericht  Kraftstoff › Auswertung › 📲 WhatsApp-Bericht (Woche / Monat) à la Chefin
//   S130  kraftstoff-parametres  Kraftstoff › Auswertung › Adressen & Budget (Parameter)
//   S131  kraftstoff-postfach-hochladen  Baustellen-Postfach › 📎 Tankbeleg hochladen (dépôt direct)
//   S131  kraftstoff-postfach-entfernen  Baustellen-Postfach › 🗑 Tankbeleg entfernen
//   S131  kraftstoff-fuhrpark-lecture  Fuhrpark (onze écrans, dont Kfz-Kosten) — Nur-Lesen
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les huit gestes.
//
//  1. TROIS TERRITOIRES, ET ILS NE SE RESSEMBLENT PAS. Les cinq premieres
//     fonctions vivent sur la vue `fuel` (App.jsx : KraftstoffFuelView), qui
//     porte DEUX barres d onglets imbriquees et homonymes :
//       · la barre du DEHORS, fille directe de la vue, deux boutons
//         « ⛽ Leitstand (Anfragen & Belege) » et « 📊 Auswertung
//         (Wochen-Tabelle) » ;
//       · la barre du DEDANS, celle du Leitstand v2, dans `div.kf-lt`, cinq
//         boutons dont le premier commence AUSSI par « ⛽ ».
//     Une recette qui cherche « le premier .seg2.wide dont le texte commence
//     par ⛽ » tombe donc tantot sur l une, tantot sur l autre. Ici les deux
//     sont nommees par leur PLACE : `ausserhalb` = un `.seg2.wide` qui n a
//     pas d ancetre `.kf-lt`, `innerhalb` = un `.seg2.wide` qui en a un. Les
//     deux dernieres fonctions vivent ailleurs : `postfach` (le dossier du
//     chantier) et les onze ecrans du groupe FUHRPARK.
//
//  2. UN ONGLET CLIQUE N EST PAS UN ONGLET ATTEINT. Les libelles passent tous
//     par tt() et le poste peut rendre une autre langue (REZEPTE, lecon 6) :
//     on clique par l EMOJI ou par le RANG, et on ne conclut qu apres avoir vu
//     la MARQUE de l ecran vise. Les marques de ce lot, toutes muettes en
//     matiere de langue :
//       · Bericht (Leitstand)   → une `section.sec` dont `.sec-n` vaut « Σ »,
//                                 et ses lignes `tr.kf-ber-z`
//       · Abweichungen          → une `section.sec` dont `.sec-n` commence
//                                 par « ⚖ », ses cartes `.kf-item`
//       · Verlauf & Bericht v1  → une `section.sec` dont `.sec-n` vaut « ↔ »
//                                 (le tableau des semaines) et une autre dont
//                                 `.sec-n` vaut « M » (le rapport du mois)
//       · Adressen v1           → une `section.sec` dont `.sec-n` vaut « 📍 »
//       · Postfach              → la section `.sec-n` « ➕ » (le depot) et la
//                                 section `.sec-n` « ⛽ » (les Tankbelege)
//       · Fuhrpark en lecture   → `fieldset[disabled]` et son bandeau « 👁 »
//
//  3. ON MESURE L EFFET, JAMAIS LE CLIC — ET UN EFFET EST UNE DIFFERENCE.
//     Le bouton « ＋ Kfz-Kosten » du Fuhrpark est cense ne RIEN faire, et cela
//     ne se prouve pas en le voyant inerte : on le CLIQUE, puis on constate
//     qu aucun formulaire ne s ouvre. Depuis le 23.09 cela ne suffit plus :
//     une boite au motif vide NE SE FERME PLUS d elle-meme et reste posee, si
//     bien qu une boite laissee par un geste voisin se lirait comme la reponse
//     de ce clic-ci. On lit donc la scene AVANT le clic, et on n impute au
//     clic que ce qui n y etait pas. Inversement, un bouton RENDU ne prouve
//     pas une porte MESUREE : voir le point 7, ou le 🗑 du Tankbeleg est rendu
//     a ce profil et ou sa porte repond desormais, sans que ce lot l ait
//     jamais jouee a l ecran. Un droit lu a l ecran n est pas une porte
//     mesuree, et une porte lue dans src/ non plus.
//
//  4. UN BOUTON INERTE PAR SON FIELDSET N EST PAS `disabled`. `<fieldset
//     disabled>` rend ses descendants inertes SANS poser l attribut sur eux :
//     `bouton.disabled` vaut donc `false` alors que le bouton ne repond plus.
//     La seule lecture juste est `bouton.matches(":disabled")`, que le
//     navigateur calcule sur l etat REEL. Ce lot ne lit jamais `.disabled`
//     seul sur l ecran du Fuhrpark, et il garde les deux mesures cote a cote
//     pour que la difference se voie.
//
//  5. LE RAPPORT WHATSAPP SORT DE L APP, ET C EST LA TOUTE LA MESURE.
//     `sendWA` appelle `window.open(waLink(chefTel, msg))` : rien n est envoye,
//     rien n est ecrit, aucune trace ne reste dans la maison (le Verlauf n est
//     pas dans les vues du profil kraftstoff). Le seul fait mesurable est
//     L ADRESSE OUVERTE et le message qu elle porte. On pose donc, AVANT le
//     clic, un enregistreur sur `window.open` qui garde ses arguments et rend
//     `null` au lieu d ouvrir : un onglet WhatsApp ouvert emmenerait la session
//     hors de la maison, et la recette suivante retrouverait un navigateur sur
//     wa.me. Ce n est pas une simulation du geste, c est sa LECTURE : le
//     message relu est celui que l application vient de composer, mot pour mot,
//     et c est lui que la Chefin aurait recu. L enregistreur est retire des que
//     la fonction a fini, et le fait qu il ait joue est ecrit dans `lu`
//     (`window_open_aufgezeichnet`).
//
//  6. CE QUE CE LOT ECRIT DANS LE MONDE, ET CE QU IL Y REMET.
//     · le calcul d une semaine (`state:fuelwk`) : il n est joue que sur une
//       semaine ENCORE NON CALCULEE, et il AJOUTE un enregistrement la ou il
//       n y en avait aucun. Si toutes les semaines du tableau sont deja
//       calculees, le geste rend BLOCKED : « ↻ neu » appelle `calcFuelWeek`,
//       qui remplace `state:fuelwk[wt]` sans garder l ancien, et une route
//       manquante y ecrit 0,0 km. Un releve de la campagne ne se recalcule
//       pas depuis une recette (ordre du 13.09).
//       CE CALCUL NE SE DEFAIT PAS, ET AUCUN REJEU N EN CONSOMME UN SECOND.
//       La porte de retour a ete cherchee avant de poser et elle N EXISTE
//       PAS : aucun ecran ne retire une entree de `state:fuelwk`. Deux choses
//       en decoulent, et elles sont des regles du lot, pas des intentions :
//       ① des qu une semaine du tableau porte de VRAIS kilometres — le fait
//          que ce geste pose, deja pose — la recette NE CLIQUE PLUS et rend
//          BLOCKED (`mitKilometern`). Sans ce garde, N rejeux = N semaines de
//          campagne brulees, sur de l argent ;
//          Ce garde ne vaut QUE pour `kraftstoff-auswertung-berechnen`, dont
//          la fiche demande precisement de calculer une semaine : c est l acte
//          mesure, pas une semence. Le rapport WhatsApp, lui, NE SEME PLUS
//          RIEN — il exigeait une semaine chiffree et se la fabriquait en
//          calculant une semaine de la campagne qu aucun ecran ne decalcule ;
//          il rend desormais BLOCKED en nommant cette precondition ;
//       ② ce qui a malgre tout ete pose par le calcul est DECLARE au pupitre
//          dans `lu.saat_bleibt`, sur TOUS les chemins — PASS, FAIL et
//          BLOCKED — avec le geste manuel qui le retire ;
//     · l adresse d un chantier et le budget mensuel (`app:stammdaten`) : ce
//       sont des objets TROUVES. Ils sont poses, relus APRES un rechargement
//       de page, puis REMIS a la valeur trouvee — par un `finally` qui joue
//       sur TOUS les chemins de sortie, y compris les BLOCKED et les FAIL, et
//       qui RELIT ce qu il vient de reposer. Ce que la remise ne parvient pas
//       a reposer est nomme dans `grund`, interdit le vert, et reste au
//       pupitre. La recette ne promet donc pas que la maison finit toujours
//       dans l etat trouve : elle promet de tout tenter, de le verifier, et de
//       le DIRE quand elle n y arrive pas ;
//     · le Tankbeleg direkt de 42,50 € : IL N EST PLUS DEPOSE DU TOUT, et le
//       point 7 dit pourquoi. Les deux fonctions du Postfach constatent la
//       scene EN LECTURE et rendent BLOCKED avant le premier clic.
//
//  7. LE DEPOT DU POSTFACH NE SE JOUE PAS — ET LA RAISON A CHANGE LE 23.09.
//     C est la regle du 23.09 (« un refaire qui ecrit des donnees neuves n est
//     pas un retour »), et trois faits relus dans src/ ce jour meme.
//     Ce que le depot ECRIT :
//       ① `state:fuelreq.belege[]` — un Beleg neuf, `direkt:true`,
//          `quelle:"postfach"`, avec `belegBetrag` 42,5, son `dateiId`,
//          `erfasstVon` et son `createdAt` du jour
//          (repository.js, ancre `async tankbelegDirektAnlegen(`) ;
//       ② `state:tankbelegzuordnung[belegId]` — l attribution a un ou
//          PLUSIEURS chantiers VT2609, avec sa note, son modus et son
//          Zeitraum (ancre `tankbelegMehrfachZuordnen({`), c est-a-dire
//          42,50 € qui entrent dans les Kosten Kraftstoff de chantiers de la
//          campagne et dans `kraftstoffProBaustelle` du Statistiker.
//     LA PORTE DE RETOUR N EST PAS MORTE, ET CE LOT L A ECRIT MORTE. Le motif
//     de BLOCKED accusait `delTankbeleg` de perdre son motif en chemin. RELU
//     DANS src/ LE 23.09, geste par geste, c est faux : `delTankbeleg`
//     (BaustellenPostfach.jsx, ancre `const delTankbeleg =`) demande le motif
//     a la boite (`eingabe: { label: tt("Grund"), pflicht: true }`) et le
//     passe AUX TROIS maillons — `tankbelegDirektLoeschen({ belegId, akteur,
//     grund: belegGrund })`, `tankbelegDateiLoeschen({ …, grund: belegGrund })`,
//     `tankbelegAufheben({ …, grund: belegGrund })`. Et « ✕ Zuordnung
//     aufheben » du LN-Management (src/modules/ln/hooks.js, ancre
//     `const tankbelegAufheben =`) passe lui aussi `grund: String(ja.text ||
//     "").trim()`. Les deux gardes `if (!clean(grund)) throw new Error("Grund
//     ist Pflicht")` (kraftstoff/repository.js) et `if (!sauber(grund)) throw`
//     (ln/managementRepository.js) sont donc SATISFAITS, pas heurtes. Un motif
//     faux coute une heure a qui le lit et ne prouve rien : celui-la envoyait
//     le pupitre corriger dans src/ ce qui y est deja fait.
//     CE QUI BLOQUE DESORMAIS, ET QUI SE MESURE :
//       ⓐ LE DEPOT EXIGE UN FICHIER. `addTankbeleg` commence par
//          `if (!file) return;` puis `saveFile(fileId, pf)` : le Beleg naît de
//          la piece jointe. Ce lot ne fabrique plus aucun fichier temoin — il
//          n a donc rien a deposer, et cela ne se repare pas dans src/ ;
//       ⓑ LE RETRAIT EST UNE CORBEILLE, PAS UN EFFACEMENT.
//          `tankbelegDirektLoeschen` marque `{ geloescht:true, deletedAt,
//          loeschGrund, zuordnungPapierkorb }` et LAISSE le Beleg dans
//          `state:fuelreq.belege[]` (n°430 : rien n est efface). Il reste
//          rendu par la section « PAPIERKORB — TANKBELEGE » du Leitstand
//          (src/modules/kraftstoff/components/LeitstandBelege.jsx). L argent
//          quitte bien le chantier, mais la piece reste : un residu de plus
//          par lancement dans le monde joue, et aucun ecran ne le detruit ;
//       ⓒ CETTE PORTE N A JAMAIS ETE JOUEE A L ECRAN PAR CE LOT. Une porte
//          lue dans le code n est pas une porte mesuree (10.08) : on ne pose
//          pas 42,50 € sur un chantier de la campagne sur la foi d une
//          lecture de src/.
//     Les deux fonctions rendent donc BLOCKED, et leur motif nomme ces trois
//     faits au lieu d accuser une porte qui repond.
//     LA SECONDE VARIANTE NE SE JOUE PAS NON PLUS, pour l autre raison : le
//     Beleg issu d une Anfrage du Mitarbeiter (dont seule la Zuordnung est
//     levee) est une piece de la campagne, et la reposer ecrirait une
//     attribution NEUVE (ts du jour, herkunftFelder de la sonde) — ce n est
//     pas un retour, c est un remplacement de sa memoire.
//
//  8. SEPTEMBRE EST PROBABLEMENT CLOS, ET AUCUN GESTE DE CE LOT NE LE TOUCHE.
//     Le calcul d une semaine EXIGE une semaine non calculee et renonce sinon ;
//     le budget et les adresses sont des parametres sans mois ; le Tankbeleg
//     direkt est pose sur la periode que le dossier ouvert propose lui-meme.
//     Si une porte oppose malgre tout la Monatssperre, le geste rend BLOCKED
//     en la nommant.
//
//  9. CE QUI COMPTE DANS LE VERDICT, ET CE QUI NE COMPTE PAS. Toute mesure
//     ecrite dans `lu` et nommee par la fiche pese sur le statut : la touche
//     Entree du Bericht, les QUATRE periodes du PeriodSwitch, les TROIS
//     sorties du rapport WhatsApp, le
//     bandeau « 👁 » et l inertie REELLE des controles du Fuhrpark. Une
//     lecture qui ne change jamais aucune couleur n est pas une preuve, c est
//     une decoration : elle n a rien a faire dans une recette.
// ============================================================
import {
  warten, schreibungenAbwarten, hatBetrag, zahl, baustelleName, DATENSATZ,
} from "../_vt2609-kampagne.mjs";
import { naviZu, evaluateGeduldig } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// AUDIT DU 08.10.2026 (lot 1) : la Baustelle du Baustellen-Postfach est une
// JosanWahl sans ancre (BaustellenPostfach.jsx l.1056), dans le label
// « 🗂 Baustelle » de `.plan-toolbar`. `.plan-toolbar select.inp` ne la
// trouvait plus : le Postfach sortait « selecteur absent » sur un ecran sain.
const PF_BAUSTELLE = { sel: ".plan-toolbar label", hat: "select, .jw-knopf", text: "Baustelle", genau: false, selbst: true };
// 24.09.2026 — la fenetre de la sequence finale : le depot du Postfach, son
// retrait, le calcul d une semaine et le rapport s y jouent pour de vrai.
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fensterPruefen, fensterNotizLesen, fensterNotizSchreiben } from "./_schluss-fenster.mjs";

/** Le tampon de CE lancement : ce que le lot fabrique le porte, pour qu on le
 *  reconnaisse a l ecran et qu on ne le confonde jamais avec une piece de la
 *  campagne. */
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
const MARKE = `BE-KS3 ${LAUF}`;
/** Le montant qu un Tankbeleg temoin porterait. Il ne sera pas depose (point 7
 *  de l en-tete) : il ne sert plus qu a chiffrer, dans le motif du BLOCKED, ce
 *  que le depot ferait entrer dans les Kosten Kraftstoff d un chantier VT2609.
 *  LE FICHIER TEMOIN N EST PLUS FABRIQUE NON PLUS : plus rien ici n ecrit sur
 *  le disque ni ne sert de piece jointe. */
const TEMOIN_BETRAG = 42.5;

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT. Tout ce qui lit vise une classe ou un emoji, jamais
//  un mot traduit.
// ------------------------------------------------------------

/** Une lecture de page qui survit a une navigation (REZEPTE, lecon du 11.09 :
 *  « Execution context was destroyed » n est pas un defaut de l app). */
const ev = (page, fn, ...args) => evaluateGeduldig(page, fn, ...args);

/** Attend qu une lecture devienne vraie ; rend la derniere valeur lue.
 *  §7.7 du contrat : on attend le FAIT, pas une duree. */
async function bisWahr(lire, pruefen, sekunden = 20, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(pas);
  }
}

/** Les toasts visibles (src/legacy/App.jsx, ancre `.toasts` et son enfant
 *  `[data-testid="toast"]` — le numero de ligne est faux dans l heure, la
 *  fenetre voisine reecrit ce fichier en permanence). */
const toastsLesen = (page) => ev(page, () => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Guette les toasts jusqu a `sekunden` et rend TOUS ceux vus, dedoublonnes.
 *  Un toast ne dure que quelques secondes : une lecture unique trop tard ne
 *  voit rien, et ce silence ne serait pas une preuve. */
async function toastsSammeln(page, sekunden = 8) {
  const fin = Date.now() + sekunden * 1000;
  const vus = new Map();
  for (;;) {
    let l = [];
    try { l = await toastsLesen(page); } catch { l = []; }
    for (const t of l) if (t.text) vus.set(t.typ + "|" + t.text, t);
    if (Date.now() > fin) break;
    await warten(350);
  }
  const alle = [...vus.values()];
  return { alle, fehler: alle.filter((t) => t.typ === "err"), warnungen: alle.filter((t) => t.typ === "warn") };
}

// ------------------------------------------------------------
//  LA BOITE DE CONFIRMATION DU RETRAIT N EST PLUS LUE PAR CE LOT.
//
//  Elle ne s ouvre que par le 🗑 d une ligne de Tankbeleg, et ce 🗑 n est
//  plus clique : le point 7 de l en-tete dit pourquoi (le lot n a plus de
//  fichier temoin a deposer, et la piece a retirer serait donc une piece de la
//  campagne).
//  Tout ce qui servait a la lire et a y repondre est parti avec elle :
//  `boxLesen`, `boxOffen`, `boxAbwarten`, `boxOk`, `boxZumachen`,
//  `boxGrundSetzen`, `enthaelt`, et les deux tables de traduction BOX_DIREKT
//  et BOX_ZUORDNUNG. On ne garde pas dans une recette un outil dont le seul
//  usage est un geste qu on s interdit : il serait rebranche un jour sans que
//  personne relise le point 7.
//
//  CE QUI DOIT REVENIR AVEC LE GESTE, LE JOUR OU LA PORTE SERA VIVANTE :
//  la boite porte un champ Grund OBLIGATOIRE — `eingabe: { label: tt("Grund"),
//  pflicht: true }` sans `vorgabe` — donc le bouton primaire est FERME tant
//  que rien n est saisi (Bestaetigen.jsx, ancres `const textOk =` puis
//  `const frei =`) : lire `okFrei` avant d avoir ecrit le motif est un faux
//  rouge, c est la « porte en deux temps » du 17.09. Et le `details` de la
//  boite passe par tt() : il se reconnait dans les six langues, jamais sur un
//  mot allemand.
//
//  UNE PREUVE ECRITE ICI ETAIT FAUSSE, ET ELLE EST RETIREE AVEC LE RESTE.
//  Le repli `/unwiderruflich/i` etait justifie par un commentaire qui
//  affirmait le mot « jamais traduit, absent de src/i18n.auto.js ». Il y
//  parait soixante fois, et surtout l ANCIEN libelle du cas direkt — celui
//  qui porte ce mot — a ses versions fr, en, tr, pl et ro. Sur un staging qui
//  sert encore cet ancien texte, un profil non allemand ne declenchait ni
//  BOX_DIREKT (qui ne porte que le NOUVEAU libelle, « Papierkorb ») ni ce
//  repli : le geste sortait en « unbekannt ». Direction sure, mais faux rouge
//  possible, et un verdict qui se decidait bien sur un mot que tt() traduit.
//
//  23.09 — LE MOTIF DEVIENT OBLIGATOIRE PARTOUT, ET CE LOT NE REPOND TOUJOURS
//  A AUCUNE BOITE. Les gestes destructeurs de la maison gagnent un champ Grund
//  Pflicht : une boite dont le motif reste vide NE SE FERME PAS, elle reste
//  posee sur l ecran. Aucun des huit gestes de ce lot n ouvre de boite :
//    · les deux gestes du Postfach s arretent AVANT le premier clic (point 7) ;
//      le 🗑 du Tankbeleg n est pas clique, et la boite « Rechnungs-Zuordnung
//      dieser Baustelle wirklich entfernen? » du meme ecran n est pas une des
//      huit ancres du document, donc elle n est jamais ouverte non plus ;
//    · « ✕ Zuordnung aufheben » du Leitstand appartient a un autre lot : ici il
//      n est que CITE, dans le motif du BLOCKED ;
//    · les autres gestes ne cliquent que des onglets, des lignes, « berechnen »,
//      les deux sorties WhatsApp, deux champs de parametres et le « ＋ » inerte
//      du Fuhrpark. Aucun n est destructeur.
//  On n ajoute donc PAS de remplisseur : la regle ci-dessus vaut aussi pour
//  lui. Ce qui est ajoute est un LECTEUR, `frageLesen`, qui NOMME une boite
//  posee sur l ecran — parce qu une boite ouverte change ce que ces gestes
//  mesurent : la scene du Postfach se lirait au travers d un voile, et le « ＋
//  Kfz-Kosten » du Fuhrpark est justement un clic dont tout le verdict tient a
//  « rien ne s est ouvert ».
//  ET UN SECOND OUTIL, `frageSchliessen`, QUI REFERME SANS VALIDER. Il ne sert
//  qu a une boite que CE LOT vient d ouvrir : si le « ＋ » du Fuhrpark repond
//  (c est un FAIL), la boite qu il pose doit partir avant que la main soit
//  rendue, sinon son voile `.modal-bg` fait echouer tout ce qui joue apres,
//  pour une raison qui n est pas la sienne. Une boite trouvee DEJA posee en
//  arrivant, elle, appartient a un autre : elle se nomme, elle ne se ferme pas.
//
//  ET LE REMPLISSAGE, ECRIT ICI POUR LE JOUR OU LA PORTE SERA VIVANTE (il ne
//  s ecrit pas a l aveugle : Bestaetigen.jsx le dicte).
//    · les deux champs vivent dans `.frage-blk` et portent la meme classe
//      `.inp.frage-voll`. Ils se distinguent SANS un mot de langue : le MOTIF
//      est un `textarea`, ou un `input` SANS `autocapitalize="characters"`, et
//      son bloc vient toujours en premier dans le DOM ; le MOT est toujours un
//      `input` AVEC `autocapitalize="characters"` et son `placeholder` EST le
//      mot a taper ;
//    · ce sont des champs CONTROLES par React : poser `.value` ne suffit pas.
//      Il faut le setter natif du prototype (`HTMLTextAreaElement` ou
//      `HTMLInputElement`) puis un `input` qui bouillonne — le geste exact est
//      `feldSetzen` de `_rz-el-gemeinsam.mjs` ;
//    · dans le motif on ecrit la MARQUE du lot, son ancre et le jour joue
//      (`${MARKE}`, l ancre du geste, le jour de l horloge de test) : le champ
//      obligatoire devient une trace, et au tour suivant la recette retrouve
//      SON propre geste dans le Verlauf au lieu d en poser un second ;
//    · le bouton primaire n est libre qu une fois les DEUX satisfaits
//      (`const frei = wortStimmt(...) && textOk`). On ne force jamais un clic
//      sur un bouton `disabled` : s il reste ferme apres qu on a rempli tout ce
//      que la boite demande, on rend le fait — le champ reste vide, et le
//      `title` du bouton ferme dit lequel.
// ------------------------------------------------------------

/** UNE BOITE DE CONFIRMATION POSEE SUR L ECRAN, LUE PAR SA STRUCTURE.
 *  Rend null quand il n y en a aucune ; sinon ce que la boite demande. Rien
 *  n est juge sur un mot : la maison parle six langues et tout le texte de la
 *  boite passe par tt(). On vise les classes, les attributs et l ordre du DOM
 *  (src/components/Bestaetigen.jsx).
 *
 *  `okFrei` ne se lit QU APRES avoir rempli ce que la boite demande : lu
 *  avant, il ne dit que « le motif est encore vide » et serait un faux rouge
 *  (la « porte en deux temps » du 17.09). Ce lot ne remplit rien, donc il ne
 *  conclut rien de `okFrei` : il le rapporte. */
const frageLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bg = [...document.querySelectorAll('.modal-bg[role="dialog"]')]
    .find((x) => x.querySelector(".modal.frage-box"));
  if (!bg) return null;
  const box = bg.querySelector(".modal.frage-box");
  //  LE DISCRIMINATEUR, ET IL NE DEPEND D AUCUNE LANGUE : le champ du MOT est
  //  le seul `input` a porter autocapitalize="characters" ; tout autre
  //  `.inp.frage-voll` (textarea compris) est le champ du MOTIF.
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const feld = (el) => (el ? {
    art: el.tagName.toLowerCase(),
    label: el.getAttribute("aria-label") || "",
    platzhalter: el.getAttribute("placeholder") || "",
    gefuellt: !!String(el.value || "").trim(),
  } : null);
  const voll = [...box.querySelectorAll(".frage-blk .inp.frage-voll")];
  const ok = box.querySelector(".m-actions button.btn-prim");
  return {
    titel: n((box.querySelector(".modal-h b") || {}).innerText),
    text: n((box.querySelector("p.frage-t") || {}).innerText).slice(0, 300),
    detail: n((box.querySelector(".hint.frage-det") || {}).innerText).slice(0, 300),
    //  Le bloc du motif vient TOUJOURS avant celui du mot : `find` sur l ordre
    //  du DOM suffit, et deux champs peuvent coexister.
    grundFeld: feld(voll.find((el) => !istWort(el))),
    wortFeld: feld(voll.find(istWort)),
    okFrei: !!(ok && !ok.disabled && !ok.matches(":disabled")),
    //  Ce que l app dit elle-meme du bouton ferme : « le mot » ou « le champ
    //  obligatoire ». C est la phrase a citer dans un motif de rouge.
    okTitel: ok ? (ok.getAttribute("title") || "") : null,
  };
});

/** REFERMER, SANS LA VALIDER, UNE BOITE QUE CE LOT VIENT D OUVRIR.
 *
 *  POURQUOI CELA EXISTE DEPUIS LE 23.09. Une boite dont le motif reste vide ne
 *  se ferme plus d elle-meme : son bouton primaire est `disabled` tant que le
 *  champ est vide (Bestaetigen.jsx, ancre `const textOk =`). Rendre la main en
 *  la laissant posee pose un voile `.modal-bg` sur toute la page, et TOUT ce
 *  qui joue ensuite echoue pour une raison qui n est pas la sienne — un seul
 *  abandon peut condamner le reste du lot, et le rouge suivant accuserait un
 *  ecran innocent.
 *
 *  On referme par les DEUX portes que le composant offre, dans l ordre de sa
 *  preference : le bouton NON primaire de `.m-actions` (c est « Abbrechen »,
 *  rendu en premier et jamais `disabled`), sinon la touche Echap que le
 *  composant ecoute lui-meme (ancre `e.key === "Escape"`). Aucune des deux
 *  n ecrit quoi que ce soit. ON NE VISE JAMAIS LE LIBELLE : il est traduit en
 *  six langues, et un verdict ne se decide pas sur un mot que tt() traduit.
 *
 *  CE GESTE NE VAUT QUE POUR UNE BOITE QUE CE LOT A OUVERTE. Une boite deja
 *  posee en arrivant appartient a un autre : « Abbrechen » annulerait SON
 *  geste. Celle-la se NOMME (voir `postfachLage`), elle ne se ferme pas. */
async function frageSchliessen(page) {
  const parKnopf = await ev(page, () => {
    const m = document.querySelector(".modal.frage-box");
    if (!m) return "aucune boite";
    const b = [...m.querySelectorAll(".m-actions button")]
      .find((x) => !x.classList.contains("btn-prim") && !x.disabled && !x.matches(":disabled"));
    if (!b) return "aucun bouton d abandon";
    b.click();
    return "ferme par le bouton d abandon";
  });
  if (parKnopf === "aucune boite" || parKnopf === "ferme par le bouton d abandon") {
    await warten(250);
    const reste = await ev(page, () => !!document.querySelector(".modal.frage-box"));
    if (!reste) return { ok: true, wie: parKnopf };
  }
  //  Repli : la touche que le composant ecoute lui-meme.
  try { await page.keyboard.press("Escape"); } catch { /* le clavier peut manquer : on le dit juste en dessous */ }
  await warten(250);
  const nochDa = await ev(page, () => !!document.querySelector(".modal.frage-box"));
  return nochDa
    ? { ok: false, wie: parKnopf,
      grund: "la boite reste POSEE apres le bouton d abandon et apres Echap : ce qui joue ensuite sur cette page"
        + " le fera sous son voile `.modal-bg`, et son rouge ne sera pas le sien" }
    : { ok: true, wie: "ferme par Echap" };
}

/** Le texte d une `section.sec` designee par le caractere de son `.sec-n`.
 *  `anfang` = true : le `.sec-n` COMMENCE par ce caractere (les emojis a
 *  selecteur de variante, comme « ⚖️ », ne se comparent pas a l identique). */
const sekLesen = (page, zeichen, anfang = false) => ev(page, ({ z, a }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].find((x) => {
    const k = n((x.querySelector(".sec-n") || {}).innerText);
    return a ? k.startsWith(z) : k === z;
  });
  if (!s) return null;
  return {
    titel: n((s.querySelector(".sec-t") || {}).innerText),
    text: n(s.innerText).slice(0, 900),
  };
}, { z: zeichen, a: anfang });

/** La section existe-t-elle ? (la marque d un ecran atteint) */
const sekDa = async (page, zeichen, anfang = false) => !!(await sekLesen(page, zeichen, anfang));

// ------------------------------------------------------------
//  ATTEINDRE LES ECRANS.
// ------------------------------------------------------------

/** L ecran « Kraftstoff » (vue `fuel`). Le groupe a change de nom au fil des
 *  versions : on nomme PLANUNG, et `naviZu` retombe seul sur le menu entier. */
async function zumKraftstoff(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff", { vue: "fuel" });
  if (!nav.ok) return { ok: false, grund: `ecran « Kraftstoff » non atteint : ${nav.grund || "?"}`, nav };
  const barre = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const aussen = [...document.querySelectorAll(".seg2.wide")].filter((x) => !x.closest(".kf-lt"))[0];
      return {
        da: !!aussen,
        labels: aussen ? [...aussen.querySelectorAll("button")].map((b) => n(b.innerText)) : [],
        aktiv: aussen ? n(((aussen.querySelector("button.on")) || {}).innerText) : "",
        kfLt: !!document.querySelector(".kf-lt"),
      };
    }),
    (x) => x.da && x.labels.length >= 2, 30);
  if (!barre.ok) {
    return { ok: false, lu: barre.wert,
      grund: "la barre d onglets de la vue Kraftstoff (un .seg2.wide hors de .kf-lt, deux boutons) ne s est pas rendue"
        + " — le profil n a peut-etre pas le Leitstand (App.jsx : kann = master/chefin/kraftstoff)" };
  }
  return { ok: true, leiste: barre.wert };
}

/** Un onglet de la barre du DEHORS, par l emoji qui ouvre son libelle. */
async function ausserOnglet(page, emoji) {
  return ev(page, (e) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const aussen = [...document.querySelectorAll(".seg2.wide")].filter((x) => !x.closest(".kf-lt"))[0];
    if (!aussen) return { ok: false, grund: "aucune barre .seg2.wide hors de .kf-lt" };
    const b = [...aussen.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(e));
    if (!b) return { ok: false, grund: `aucun onglet ne commence par « ${e} »`, labels: [...aussen.querySelectorAll("button")].map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, emoji);
}

/** Un onglet de la barre du DEDANS (le Leitstand v2), par son emoji. */
async function innenOnglet(page, emoji) {
  return ev(page, (e) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const innen = [...document.querySelectorAll(".kf-lt .seg2.wide")][0];
    if (!innen) return { ok: false, grund: "aucune barre .seg2.wide dans .kf-lt (le Leitstand n est pas monte)" };
    const b = [...innen.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(e));
    if (!b) return { ok: false, grund: `aucun onglet du Leitstand ne commence par « ${e} »`, labels: [...innen.querySelectorAll("button")].map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, emoji);
}

/** L onglet « Σ Bericht » du Leitstand, MARQUE comprise. */
async function zumBericht(page, o) {
  const kf = await zumKraftstoff(page, o);
  if (!kf.ok) return kf;
  const aussen = await ausserOnglet(page, "⛽");
  if (!aussen.ok) return { ok: false, grund: `onglet « Leitstand » : ${aussen.grund}`, lu: aussen };
  await warten(900);
  const innen = await innenOnglet(page, "Σ");
  if (!innen.ok) return { ok: false, grund: `onglet « Σ Bericht » : ${innen.grund}`, lu: innen };
  const marke = await bisWahr(() => sekDa(page, "Σ"), (x) => x === true, 25);
  if (!marke.ok) return { ok: false, grund: "l onglet « Σ » a ete clique mais aucune section.sec dont .sec-n vaut « Σ » ne parait" };
  return { ok: true, aussen: aussen.label, innen: innen.label };
}

/** Un onglet de la barre v1 (`.plan-toolbar .seg2` : Woche / Verlauf & Bericht
 *  / 📍 Adressen), par son RANG. Le libelle est traduit, le rang ne l est pas. */
async function v1Onglet(page, rang) {
  return ev(page, (r) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // La barre v1 est celle dont un bouton porte l epingle : aucune autre
    // `.plan-toolbar` de l ecran ne la porte, et l emoji ne se traduit pas.
    const leiste = [...document.querySelectorAll(".plan-toolbar .seg2")]
      .find((x) => [...x.querySelectorAll("button")].some((b) => n(b.innerText).includes("📍")));
    if (!leiste) return { ok: false, grund: "aucune barre .plan-toolbar .seg2 ne porte l onglet « 📍 » de l Auswertung v1" };
    const b = [...leiste.querySelectorAll("button")][r];
    if (!b) return { ok: false, grund: `aucun onglet au rang ${r}`, labels: [...leiste.querySelectorAll("button")].map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText), anzahl: leiste.querySelectorAll("button").length };
  }, rang);
}

/** L Auswertung v1, sur l onglet `rang` (0 Woche, 1 Verlauf & Bericht,
 *  2 📍 Adressen), avec la MARQUE de l ecran vise. */
async function zurAuswertung(page, o, rang, marke, markeAnfang = false) {
  const kf = await zumKraftstoff(page, o);
  if (!kf.ok) return kf;
  const aussen = await ausserOnglet(page, "📊");
  if (!aussen.ok) return { ok: false, grund: `onglet « Auswertung (Wochen-Tabelle) » : ${aussen.grund}`, lu: aussen };
  const barre = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const l = [...document.querySelectorAll(".plan-toolbar .seg2")]
        .find((x) => [...x.querySelectorAll("button")].some((b) => n(b.innerText).includes("📍")));
      return { da: !!l, labels: l ? [...l.querySelectorAll("button")].map((b) => n(b.innerText)) : [] };
    }),
    (x) => x.da, 25);
  if (!barre.ok) return { ok: false, grund: "la barre d onglets de l Auswertung v1 (Woche / Verlauf & Bericht / 📍 Adressen) ne parait pas", lu: barre.wert };
  const clique = await v1Onglet(page, rang);
  if (!clique.ok) return { ok: false, grund: clique.grund, lu: clique };
  const da = await bisWahr(() => sekDa(page, marke, markeAnfang), (x) => x === true, 25);
  if (!da.ok) {
    return { ok: false, lu: { ...clique, barre: barre.wert },
      grund: `l onglet « ${clique.label} » a ete clique mais la marque « ${marke} » (section.sec > .sec-n) de son ecran ne parait pas` };
  }
  return { ok: true, onglet: clique.label, barre: barre.wert };
}

/** L ecran « Baustellen-Postfach » (vue `postfach`). */
async function zumPostfach(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach", { vue: "postfach" });
  if (!nav.ok) return { ok: false, grund: `ecran « Baustellen-Postfach » non atteint : ${nav.grund || "?"}`, nav };
  const da = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = [...document.querySelectorAll(".plan-toolbar select.inp")][0];
      const jw = sel ? null : document.querySelector(".plan-toolbar .jw-knopf");
      return {
        waehler: !!(sel || jw),
        anzahl: sel ? sel.options.length : null,
        gewaehlt: sel ? n((sel.options[sel.selectedIndex] || {}).text) : (jw ? n((jw.querySelector(".jw-wert") || {}).innerText) : ""),
        leer: /Keine Baustelle vorhanden/i.test(n(document.body.innerText)),
      };
    }),
    (x) => x.waehler || x.leer, 30);
  if (!da.ok || !da.wert || !da.wert.waehler) {
    return { ok: false, lu: da.wert, grund: "le selecteur de Baustelle du Postfach (.plan-toolbar select) ne parait pas" };
  }
  return { ok: true, waehler: da.wert };
}

/** Choisit dans le Postfach le dossier dont le libelle contient `teil`.
 *
 *  AUCUN REPLI SUR « LE PREMIER DE LA LISTE ». Cette fonction posait autrefois
 *  `opts.find(...) || opts[0]` et rendait `ok:true` : quand le libelle cherche
 *  ne se lisait pas (nom tronque, liste pas encore chargee), le Tankbeleg
 *  temoin partait dans le dossier d UN AUTRE chantier de la campagne, et le
 *  rapport annoncait le chantier demande. Un dossier qu on ne nomme pas ne se
 *  choisit pas : on rend `ok:false` et l appelante BLOQUE. */
async function baustelleWaehlen(page, teil) {
  const hauswahl = await ev(page, () => !document.querySelector(".plan-toolbar select.inp") && !!document.querySelector(".plan-toolbar .jw-knopf"));
  if (hauswahl) {
    // Audit lot 1 : meme loi qu avant, sur la liste de la maison : l option
    // qui CONTIENT le nom, jamais la premiere par defaut.
    const alle = await wahlOptionenLesen(page, { innerhalb: PF_BAUSTELLE, index: 0 });
    if (!alle.ok) return { ok: false, grund: `le selecteur de Baustelle ne se lit pas : ${alle.grund}` };
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const opts = alle.optionen;
    if (!opts.length) return { ok: false, grund: "le selecteur de Baustelle est vide" };
    const i = opts.findIndex((x) => nn(x.text).includes(teil));
    if (i < 0) {
      return { ok: false,
        grund: `aucun dossier du selecteur ne porte « ${teil} » (${opts.length} option(s)) — on ne depose rien dans un dossier choisi par defaut`,
        optionen: opts.slice(0, 8).map((x) => nn(x.text)), anzahl: opts.length };
    }
    const r = await waehlen(page, null, { innerhalb: PF_BAUSTELLE, index: 0 }, i, { marke: "ks-postfach-baustelle" });
    return r.ok ? { ok: true, gewaehlt: r.text, key: null, getroffen: true, anzahl: opts.length, art: r.art }
      : { ok: false, grund: r.grund, anzahl: opts.length };
  }
  return ev(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sel = [...document.querySelectorAll(".plan-toolbar select.inp")][0];
    if (!sel) return { ok: false, grund: "aucun selecteur de Baustelle" };
    const opts = [...sel.options];
    if (!opts.length) return { ok: false, grund: "le selecteur de Baustelle est vide" };
    const o = opts.find((x) => n(x.text).includes(t));
    if (!o) {
      return { ok: false,
        grund: `aucun dossier du selecteur ne porte « ${t} » (${opts.length} option(s)) — on ne depose rien dans un dossier choisi par defaut`,
        optionen: opts.slice(0, 8).map((x) => n(x.text)), anzahl: opts.length };
    }
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, o.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: n(o.text), key: o.value, getroffen: true, anzahl: opts.length };
  }, teil);
}

//  Le balayage des autres dossiers (`baustellenListe`, `baustelleNachRang`)
//  est parti avec la piece temoin : il ne servait qu a retrouver un Tankbeleg
//  depose ailleurs pour le reprendre, et plus rien n est depose.

// ------------------------------------------------------------
//  LE BLOC-NOTES DE `window.open` (voir le point 5 de l en-tete).
// ------------------------------------------------------------

const wodkaSetzen = (page) => ev(page, () => {
  const W = window;
  if (!W.__beKs3Wa) {
    W.__beKs3Wa = { rufe: [], echt: W.open };
    W.open = function (url, ziel) {
      try { W.__beKs3Wa.rufe.push({ url: String(url || ""), ziel: String(ziel || "") }); } catch { /* jamais gener le geste */ }
      // On N OUVRE PAS : un onglet wa.me emmenerait la session hors de la
      // maison, et la fonction suivante ne retrouverait pas son ecran.
      return null;
    };
  }
  W.__beKs3Wa.rufe.length = 0;
  return true;
});

const wodkaLesen = (page) => ev(page, () => (window.__beKs3Wa ? window.__beKs3Wa.rufe.slice(0, 6) : null));

const wodkaLoesen = (page) => ev(page, () => {
  const W = window;
  if (W.__beKs3Wa && W.__beKs3Wa.echt) { W.open = W.__beKs3Wa.echt; delete W.__beKs3Wa; return true; }
  return false;
});

/** Le message d un lien wa.me, decode. */
function waTextVon(url) {
  const s = String(url || "");
  const i = s.indexOf("text=");
  if (i < 0) return "";
  try { return decodeURIComponent(s.slice(i + 5).replace(/\+/g, " ")); } catch { return s.slice(i + 5); }
}

// ------------------------------------------------------------
//  LIRE LES DEUX SECTIONS DU BERICHT.
// ------------------------------------------------------------

/** Le tableau du Bericht : le PeriodSwitch, les trois KPI, les lignes et leur
 *  detail ouvert. Tout se lit par classes (LeitstandBericht.jsx). */
const berichtLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
  if (!sek) return null;
  const perioden = [...sek.querySelectorAll('.seg2[role="tablist"] button')]
    .map((b) => ({ label: n(b.innerText), aktiv: b.classList.contains("on"), gewaehlt: b.getAttribute("aria-selected") === "true" }));
  const kpis = [...sek.querySelectorAll(".kpi")].map((k) => ({
    wert: n((k.querySelector(".kv") || {}).innerText),
    label: n(k.innerText).replace(n((k.querySelector(".kv") || {}).innerText), "").trim().slice(0, 120),
  }));
  const zeilen = [...sek.querySelectorAll("tr.kf-ber-z")].map((tr, i) => {
    const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
    return { i, label: td[0] || "", zellen: td.slice(1), offen: tr.classList.contains("on"), gespannt: tr.getAttribute("aria-expanded") };
  });
  const summe = sek.querySelector("tr.totrow2");
  const det = sek.querySelector(".kf-ber-detail");
  return {
    perioden, kpis, zeilen,
    anzahlZeilen: zeilen.length,
    summe: summe ? [...summe.querySelectorAll("td")].map((x) => n(x.innerText)) : null,
    leerHinweis: /Keine Kraftstoff-Anfragen/i.test(n(sek.innerText)),
    detail: det ? {
      lbl: n((det.querySelector(".lbl") || {}).innerText),
      fahrten: [...det.querySelectorAll(".kf-fahrt")].slice(0, 4).map((f) => ({
        wer: n((f.querySelector(".kf-item-t") || {}).innerText),
        art: n((f.querySelector(".kf-item-g") || {}).innerText),
        betraege: n((f.querySelector(".kf-item-d") || {}).innerText),
        punkte: [...f.querySelectorAll(".kf-route .kf-pt")].map((p) => n(p.innerText)).slice(0, 8),
      })),
      anzahlFahrten: det.querySelectorAll(".kf-fahrt").length,
      keineFahrten: /Keine Fahrten in diesem Zeitraum/i.test(n(det.innerText)),
    } : null,
  };
});

/** La section des Abweichungen (KraftstoffAbweichungen.jsx), en lecture pure. */
const abweichungenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText).startsWith("⚖"));
  if (!sek) return null;
  const kopf = n((sek.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(kopf);
  const bet = [...sek.querySelectorAll(".sec-b > .kf-lt-betraege .kf-lt-b")].map((b) => ({
    k: n((b.querySelector(".kf-k") || {}).innerText), v: n((b.querySelector("b") || {}).innerText),
  }));
  const posten = [...sek.querySelectorAll(".kf-liste .kf-item")].map((it) => {
    const drei = [...it.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => ({
      k: n((b.querySelector(".kf-k") || {}).innerText), v: n((b.querySelector("b") || {}).innerText),
    }));
    const ohne = it.querySelector(".kf-abl");
    const notiz = [...it.querySelectorAll(".hint")].map((h) => n(h.innerText)).find((t) => t.startsWith("📝")) || "";
    return {
      wer: n((it.querySelector(".kf-item-t") || {}).innerText),
      baustelle: n((it.querySelector(".kf-chip.grau") || {}).innerText),
      datum: n((it.querySelector(".kf-item-d") || {}).innerText),
      klasse: it.className,
      vorschlag: (drei[0] || {}).v || "", gesendet: (drei[1] || {}).v || "", differenz: (drei[2] || {}).v || "",
      notiz, ohneBegruendung: !!ohne, ohneText: ohne ? n(ohne.innerText) : "",
    };
  });
  return {
    kopf, kopfZahl: m ? Number(m[1]) : null,
    laedt: !!sek.querySelector(".kf-laden"),
    summen: bet,
    posten,
    anzahl: posten.length,
    keineAbweichung: !!sek.querySelector(".okrow"),
    hinweis: n((sek.querySelector(".sec-b > .hint") || {}).innerText).slice(0, 220),
  };
});

// ------------------------------------------------------------
//  LIRE L AUSWERTUNG v1.
// ------------------------------------------------------------

/** Le tableau « VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE » (section « ↔ »).
 *  Sept cellules par ligne : semaine, n, km, litres, cout, [berechnen],
 *  [📲 Bericht] (App.jsx, KraftstoffView). */
const wochenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↔");
  if (!sek) return null;
  const t = sek.querySelector("table.tbl");
  if (!t) return { da: false, zeilen: [] };
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr, i) => {
    const td = [...tr.querySelectorAll("td")];
    const knoepfe = [...tr.querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b.innerText), zu: !!b.disabled }));
    //  LE TAG DE LA SEMAINE SE LIT SANS SON ETIQUETTE D ANOMALIE.
    //  La premiere cellule rend le tag PUIS, au-dessus de +30 % de la moyenne
    //  des semaines calculees, un `<span class="wchip red">` (chercher
    //  `wchip red` dans la ligne du tableau de KraftstoffView). Lu d un bloc,
    //  `woche` valait alors « 05.10-11.10.26 Anomalie + 45 % » : la marque
    //  `msgW.includes(zeile.woche)` du rapport de semaine ne pouvait QUE
    //  tomber a faux, alors que le message porte bien le tag — un faux rouge
    //  de FORMAT, et la raison pour laquelle cette marque etait lue puis
    //  jetee. On retire le chip et on garde ce qu il disait a cote.
    const t0 = td[0] ? td[0].cloneNode(true) : null;
    const chip = t0 ? t0.querySelector(".wchip") : null;
    const anomalie = chip ? n(chip.textContent) : "";
    if (chip) chip.remove();
    return {
      i,
      woche: t0 ? n(t0.textContent) : "",
      anomalie,
      einsaetze: n((td[1] || {}).innerText),
      km: n((td[2] || {}).innerText),
      liter: n((td[3] || {}).innerText),
      kosten: n((td[4] || {}).innerText),
      berechnet: n((td[2] || {}).innerText) !== "–",
      knopfRechnen: knoepfe[0] || null,
      knopfBericht: knoepfe[1] || null,
    };
  });
  return { da: true, anzahl: zeilen.length, zeilen, kopf: n((sek.querySelector(".sec-sub") || {}).innerText).slice(0, 220) };
});

/** CLIQUE LE BOUTON `rang` (0 = berechnen, 1 = 📲 Bericht) DE LA LIGNE `i` —
 *  APRES AVOIR RELU L IDENTITE DE CETTE LIGNE, DANS LE MEME `evaluate`.
 *
 *  REGLE 2 DU BLOC BE : on ne vise jamais une ligne par son seul index quand
 *  le geste ecrit. Huit profils jouent en meme temps sur le staging, et ce
 *  tableau-la bouge tout seul : une Schicht posee ailleurs fait naitre une
 *  semaine, et toutes les lignes en dessous glissent d un rang. Entre la
 *  lecture qui a choisi `i` et le clic, le rang 3 peut donc etre une AUTRE
 *  semaine — et « berechnen » ecrit `state:fuelwk` sans retour possible.
 *  `erwartet` est le tag de la semaine choisie : il est recompare ICI, dans le
 *  meme tour de boucle du navigateur que le clic, comme `karteGesteAn` le fait
 *  deja ailleurs. Rien ne separe le controle du geste, donc rien ne peut
 *  s intercaler entre les deux.
 *  `erwartet` vide = lecture pure (aucun appelant n a le droit de l omettre
 *  quand il ecrit : le seul qui le fait est le rapport WhatsApp, qui n ecrit
 *  rien — `window.open` et rien d autre). */
const wochenKnopf = (page, i, rang, erwartet = "") => ev(page, ({ k, r, w }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↔");
  const t = sek && sek.querySelector("table.tbl");
  const tr = t ? [...t.querySelectorAll("tbody tr")][k] : null;
  if (!tr) return { ok: false, grund: `aucune ligne au rang ${k} du tableau des semaines` };
  //  L IDENTITE DE LA LIGNE, RELUE COMME `wochenLesen` LA LIT (le chip
  //  d anomalie est retire de la cellule avant comparaison, sinon un « +45 % »
  //  apparu entre-temps ferait echouer un controle parfaitement juste).
  const td0 = tr.querySelector("td");
  const kopie = td0 ? td0.cloneNode(true) : null;
  const chip = kopie ? kopie.querySelector(".wchip") : null;
  if (chip) chip.remove();
  const jetzt = kopie ? n(kopie.textContent) : "";
  if (w && jetzt !== w) {
    return { ok: false, verschoben: true, gelesen: jetzt, erwartet: w,
      grund: `la ligne au rang ${k} porte maintenant la semaine « ${jetzt} » et non « ${w} » :`
        + " le tableau a bouge entre la lecture et le clic (une Schicht posee par un autre profil fait naitre"
        + " une semaine et decale les rangs). Rien n a ete clique" };
  }
  const b = [...tr.querySelectorAll("button.linkbtn")][r];
  if (!b) return { ok: false, grund: `la ligne ${k} (« ${jetzt} ») ne porte pas de bouton au rang ${r}` };
  if (b.disabled || b.matches(":disabled")) return { ok: false, grund: `le bouton « ${n(b.innerText)} » de la ligne ${k} (« ${jetzt} ») est inerte` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r1 = b.getBoundingClientRect();
  b.click();
  return { ok: true, label: n(b.innerText), woche: jetzt,
    sichtbar: r1.width > 0 && r1.height > 0 && r1.top < (window.innerHeight + r1.height) };
}, { k: i, r: rang, w: erwartet });

// ------------------------------------------------------------
//  CALCULER UNE SEMAINE — LE MEME GESTE POUR DEUX FONCTIONS.
//
//  `berechnen` n est pas seulement la fonction du milieu de ce lot : c est la
//  SEULE semence du rapport mensuel. `moBericht(mk)` rend `null` des que
//  `monthSum(mk).n` vaut 0, et `sendWA(null)` se contente alors d un toast
//  d avertissement. Les deux gestes partagent donc ce code, au lieu d en
//  tenir deux versions qui finissent par diverger.
//
//  LES ANCRES DE SRC, ET POURQUOI PAS DES NUMEROS DE LIGNE. src/legacy/App.jsx
//  est reecrit d heure en heure : un numero ecrit ici est faux avant d etre
//  relu. Tout ce fichier cite donc des ancres que l on retrouve par grep —
//  `const monthSum=(mk)=>` et sa branche `if(pt)` … `if(treffer)n++` ;
//  `const moBericht=(mk)=>` et son `if(!s.n)return null` ; `const sendWA=` et
//  son `Erst berechnen — keine Daten` ; et, dans src/lib/geld.js,
//  `export async function calcFuelWeek` qui finit par
//  `setFuelwk({...fuelwk,[wt]:rec})`.
// ------------------------------------------------------------

/** Les semaines ENCORE OUVERTES qui portent vraiment des Einsatze « mit Auto ».
 *
 *  POURQUOI PAS « LA DERNIERE OUVERTE », CE QUE CE LOT FAISAIT.
 *  C est la cause du rouge du second tour, et elle se lit dans le monde : le
 *  tableau des semaines va PLUS LOIN que la campagne (la derniere ligne lue
 *  etait « 12.10-18.10.26 », posterieure a l horloge de test du 07.10), et ces
 *  semaines-la ne portent AUCUN Einsatz « mit Auto ». `calcFuelWeek`
 *  (src/lib/geld.js) y ecrit alors un enregistrement a zero dont le
 *  `proTag` est un objet VIDE — et un tel enregistrement ne compte dans AUCUN
 *  mois : `monthSum` entre dans la branche `if(pt)` (un objet vide est
 *  truthy), n y trouve aucun jour, `treffer` reste faux, et la branche de
 *  repli du lundi (`else if`) n est jamais atteinte. La section « MONATS-BERICHT AN DIE
 *  CHEFIN » restait donc vide pour les DEUX mois du selecteur (September 2026,
 *  Oktober 2026), `moBericht` rendait null, et le rapport du mois etait
 *  injouable. Ce n est pas l application qui a failli : c est la recette qui
 *  avait choisi une semaine ou il n y a rien a mesurer.
 *
 *  La derniere ouverte QUI PORTE DES EINSATZE, elle, prouve la fonction de la
 *  fiche (« calcul de route reelle … sur toutes les Schichten mit Auto ») et
 *  remplit le mois ou tombent ses jours. */
const offeneMitAutos = (zeilen) => (zeilen || [])
  .filter((z) => !z.berechnet && Number(zahl(z.einsaetze) || 0) > 0);

/** LES SEMAINES BRULEES : calculees, portant des Einsatze « mit Auto », et
 *  rendant QUAND MEME 0,0 km.
 *
 *  POURQUOI CETTE LECTURE EXISTE. Sans elle, le lot n etait pas rejouable : un
 *  calcul qui retombe a 0,0 km rend BLOCKED, mais la semaine reste `berechnet`
 *  POUR TOUJOURS — aucun ecran de l app ne retire une entree de `state:fuelwk`
 *  (KraftstoffView n offre que « ↻ neu », qui REMPLACE ; FinanzenView que son
 *  `computeFuel`, qui AJOUTE). Au tour suivant `offeneMitAutos` ecartait la
 *  semaine brulee et en consommait une neuve : N rejeux = N semaines de la
 *  campagne marquees calculees a 0,0 km, et le geste voisin
 *  `kraftstoff-auswertung-berechnen`, qui exige une semaine ENCORE OUVERTE
 *  portant des Auto-Einsatze, se voyait priver de sa precondition une a une.
 *
 *  CE QU ELLE PROUVE, ET CE QU ELLE NE PROUVE PAS. Une semaine QUI AVAIT DE
 *  QUOI ROULER et qui rend 0 km dit que la route n a pas ete rendue (geocodeur
 *  muet, ou adresses de chantier manquantes) : recommencer sur une autre
 *  semaine reapprendrait la meme chose en brulant une piece de plus. C est
 *  aussi la marque de CE lot au tour d avant (lecon « rejouer ne duplique
 *  pas ») : on la RELIT et on rend le meme verdict, sans rien ecrire.
 *  Une semaine calculee a 0 km SANS Einsatz « mit Auto » (le residu du premier
 *  tour, « 12.10-18.10.26 ») ne dit rien du geocodeur et ne bloque donc rien :
 *  elle n a jamais eu de route a demander. */
const verbrannteWochen = (zeilen) => (zeilen || [])
  .filter((z) => z.berechnet && Number(zahl(z.einsaetze) || 0) > 0 && Number(zahl(z.km) || 0) === 0);

/** LES SEMAINES QUI PORTENT VRAIMENT DES KILOMETRES — c est-a-dire LE FAIT QUE
 *  « berechnen » POSE, DEJA POSE.
 *
 *  POURQUOI CETTE LECTURE PESE MAINTENANT SUR LES DEUX GESTES.
 *  `verbrannteWochen` ne captait que l ECHEC (calculee, des Einsatze, 0 km).
 *  Sur le chemin du SUCCES le garde etait vide : `offeneMitAutos` rendait une
 *  semaine NEUVE et la recette calculait UNE SEMAINE DE CAMPAGNE DE PLUS a
 *  chaque rejeu. N rejeux = N entrees `state:fuelwk`, et il n existe AUCUNE
 *  porte de retour — verifie dans src/ : `export async function calcFuelWeek`
 *  (src/lib/geld.js) finit par `setFuelwk({...fuelwk,[wt]:rec})` qui REMPLACE,
 *  `computeFuel` de FinanzenView AJOUTE, et rien n efface une cle. C est la
 *  forme « rejouer ecrase et duplique » sur de l argent de la campagne.
 *
 *  Depuis le 23.09, un seul geste de ce lot calcule encore : `berechnen`,
 *  dont c est l acte mesure, et ce garde l empeche de BRULER deux fois. Le
 *  rapport WhatsApp, lui, ne calcule plus rien — il se sert de cette meme
 *  lecture pour savoir s il a de quoi jouer, et rend BLOCKED sinon en nommant
 *  sa precondition. Une semaine a 0,0 km n en est pas une : le
 *  motif `\d+[.,]\d+ km` avale « 0.0 km » et un tel releve ne compte dans
 *  aucun mois (App.jsx, `const monthSum=`, branche `if(pt)`). */
const mitKilometern = (zeilen) => (zeilen || [])
  .filter((z) => z.berechnet && Number(zahl(z.km) || 0) > 0);

/** Le mot qui nomme une semaine brulee dans un motif — les memes chiffres pour
 *  les deux gestes, pour qu un rejeu rende exactement le verdict du tour
 *  precedent au lieu d en fabriquer un nouveau. */
const verbranntGrund = (v) => `la semaine ${v.woche} est DEJA calculee avec ${v.einsaetze} Einsatz(e) « mit Auto »`
  + ` et rend « ${v.km} » km : aucune route n a ete rendue pour elle (geocodeur muet ou adresses de chantier`
  + " manquantes — calcFuelWeek compte alors `fails` et ecrit 0). Calculer UNE AUTRE semaine reapprendrait"
  + " la meme chose en marquant une semaine de plus de la campagne a 0,0 km, sans retour possible :"
  + " aucun ecran ne retire une entree de state:fuelwk. Le geste s arrete ici et rend le meme verdict"
  + " qu au tour precedent (ordre du 13.09 : ne pas abimer les donnees de test)."
  + " Au pupitre de trancher l autre lecture : si ces 0 km sont legitimes (tous les Einsatze de la semaine a la"
  + " meme adresse), la fonction reste a mesurer a la main sur une autre semaine — la recette ne consomme pas"
  + " une piece de la campagne pour en decider seule";

/** Joue « berechnen » sur une ligne ENCORE OUVERTE et attend le FAIT : le
 *  bouton quitte « berechne … » ET les trois colonnes cessent d afficher « – ».
 *  Le calcul interroge une route par Einsatz, et le magasin serialise par cle
 *  sous le balayage : l attente est large (240 s), puis `schreibungenAbwarten`
 *  laisse la file se vider avant que l appelant relise quoi que ce soit.
 *
 *  N ECRIT JAMAIS SUR UNE SEMAINE DEJA CALCULEE (ordre du 13.09) :
 *  `calcFuelWeek` finit par `setFuelwk({...fuelwk,[wt]:rec})` sans condition,
 *  l ancien releve ne serait garde nulle part, et une route manquante y
 *  ecrirait 0,0 km. Le garde ci-dessous le redit meme si l appelant se trompe. */
async function wocheRechnen(page, ziel) {
  if (!ziel) return { ok: false, grund: "aucune semaine a calculer" };
  if (ziel.berechnet) {
    return { ok: false,
      grund: `la semaine ${ziel.woche} est DEJA calculee : « ↻ neu » ecraserait le releve d une semaine`
        + " de la campagne (calcFuelWeek remplace state:fuelwk[wt] sans garder l ancien) — refus de la recette" };
  }
  //  LE SEUL GESTE D ECRITURE QUI VISE UNE LIGNE : son identite est recomparee
  //  DANS le meme evaluate que le clic (regle 2). `ziel.woche` est le tag lu
  //  par `wochenLesen` ; si le tableau a bouge entre-temps, rien n est clique.
  const klick = await wochenKnopf(page, ziel.i, 0, ziel.woche);
  if (!klick.ok) return { ok: false, klick, grund: `le bouton de calcul de la semaine ${ziel.woche} : ${klick.grund}` };
  //  ET ON RELIT L EFFET SUR LA SEMAINE PAR SON TAG, PAS PAR SON RANG : le
  //  rang peut glisser pendant les 240 s d attente, et on mesurerait alors le
  //  calcul d une voisine.
  const nach = await bisWahr(
    async () => {
      const t = await wochenLesen(page);
      const z = t && (t.zeilen.find((x) => x.woche === ziel.woche) || null);
      return z ? { z, laeuft: !!(z.knopfRechnen && z.knopfRechnen.zu) } : null;
    },
    (x) => x && !x.laeuft && x.z.berechnet, 240, 1500);
  const toasts = await toastsSammeln(page, 3);
  const schreib = await schreibungenAbwarten(page, 60);
  const z = nach.wert ? nach.wert.z : null;
  return {
    ok: !!(z && z.berechnet), klick, z, toasts, schreib,
    grund: z && z.berechnet ? ""
      : `la semaine ${ziel.woche} a ete envoyee au calcul mais ses colonnes km / Liter / Kosten restent « – » apres 240 s`,
  };
}

// ------------------------------------------------------------
//  LES DEUX PARAMETRES (adresse de chantier, budget mensuel), ET LEUR
//  REMISE EN PLACE. Elles vivent ici, hors du geste, parce que la remise doit
//  pouvoir jouer depuis un `finally` — y compris sur les chemins de sortie que
//  le geste ne prevoit pas.
// ------------------------------------------------------------

/** Le tableau « 📍 BAUSTELLEN-ADRESSEN » (App.jsx, KraftstoffView). */
const adressenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
  if (!sek) return null;
  const t = sek.querySelector("table.tbl");
  if (!t) return { da: false, leer: /Noch keine Baustellen/i.test(n(sek.innerText)), zeilen: [] };
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr, i) => {
    const td = [...tr.querySelectorAll("td")];
    const inp = tr.querySelector("input.inp.cell");
    const chip = tr.querySelector(".wchip");
    const knopf = [...tr.querySelectorAll("button.linkbtn")][0];
    return {
      i,
      baustelle: n((td[0] || {}).innerText),
      adresse: inp ? inp.value : null,
      platzhalter: inp ? inp.placeholder : null,
      pruefung: chip ? { text: n(chip.innerText), klasse: chip.className } : null,
      pruefKnopf: knopf ? n(knopf.innerText) : null,
      einsaetze: n((td[3] || {}).innerText),
    };
  });
  return { da: true, anzahl: zeilen.length, zeilen, pille: n((document.querySelector(".plan-toolbar .conf-pill") || {}).innerText) };
});

/** Pose une adresse sur la ligne `i`, puis SORT du champ par une vraie
 *  tabulation : l ecriture se declenche sur le `onBlur`, jamais sur la frappe
 *  (App.jsx : `onBlur={e=>{if(clean(...)!==clean(...))setAdr(...)}}` — reposer
 *  la valeur trouvee n ecrit donc rien du tout). */
async function adresseSchreiben(page, i, wert, erwartet = "") {
  //  REGLE 2 : CE GESTE ECRIT, DONC IL RELIT L IDENTITE DE SA LIGNE DANS LE
  //  MEME `evaluate` QUE L ECRITURE. `sd.baustellenAdr` est indexe par le NOM
  //  du chantier : viser un rang, c est accepter d ecrire l adresse d un autre
  //  chantier si le tableau a gagne une ligne entre la lecture et la saisie —
  //  et le `finally` reposerait alors la valeur d origine sur le mauvais, en
  //  laissant le vrai defigure. Le nom attendu est recompare ici, a l instant
  //  du clic ; sans lui, on n ecrit pas.
  const r = await ev(page, ({ k, w, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
    const t = sek && sek.querySelector("table.tbl");
    const tr = t ? [...t.querySelectorAll("tbody tr")][k] : null;
    if (!tr) return { ok: false, grund: `aucune ligne au rang ${k} du tableau des adresses` };
    const jetzt = n((tr.querySelector("td") || {}).innerText);
    if (b && jetzt !== b) {
      return { ok: false, verschoben: true, gelesen: jetzt, erwartet: b,
        grund: `la ligne au rang ${k} porte maintenant le chantier « ${jetzt} » et non « ${b} » :`
          + " le tableau des adresses a bouge entre la lecture et l ecriture. Rien n a ete saisi" };
    }
    const inp = tr.querySelector("input.inp.cell");
    if (!inp) return { ok: false, grund: `la ligne ${k} (« ${jetzt} ») ne porte pas de champ d adresse` };
    if (inp.matches(":disabled")) return { ok: false, grund: "le champ d adresse est inerte (droit canParam refuse)" };
    inp.scrollIntoView({ block: "center", behavior: "instant" });
    inp.focus();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(inp, String(w));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, imFeld: inp.value, baustelle: jetzt };
  }, { k: i, w: wert, b: erwartet });
  if (!r.ok) return r;
  await page.keyboard.press("Tab");
  await warten(900);
  return r;
}

/** Le champ « Monats-Budget € » de la section « M » et ses KPI. */
const budgetLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
  if (!sek) return null;
  const inp = [...sek.querySelectorAll("input")].find((x) => x.type === "number");
  const kpis = [...sek.querySelectorAll(".kpi")].map((k) => ({
    wert: n((k.querySelector(".kv") || {}).innerText), label: n((k.querySelector(".kl") || {}).innerText),
  }));
  return {
    feld: !!inp, wert: inp ? inp.value : null, platzhalter: inp ? inp.placeholder : null,
    inert: inp ? inp.matches(":disabled") : null,
    marke: n((inp && inp.closest("label") || {}).innerText).slice(0, 40),
    kpis,
  };
});

/** Pose le budget mensuel (`onChange` : l ecriture part a la frappe). */
const budgetSchreiben = (page, wert) => ev(page, (w) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
  const inp = sek ? [...sek.querySelectorAll("input")].find((x) => x.type === "number") : null;
  if (!inp) return { ok: false, grund: "champ du budget introuvable" };
  inp.scrollIntoView({ block: "center", behavior: "instant" });
  inp.focus();
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(inp, String(w));
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  inp.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, imFeld: inp.value };
}, wert);

/** REMET CE QUI A ETE TROUVE, sur TOUS les chemins de sortie.
 *
 *  `stand` ne porte que ce qui a REELLEMENT ete ecrit : tant qu une ecriture
 *  n a pas eu lieu, il n y a rien a remettre. Chaque remise refait sa propre
 *  navigation (le geste a pu sortir de n importe quel ecran, y compris apres
 *  un rechargement de page), et le tout est RELU APRES UN NOUVEAU
 *  RECHARGEMENT : `ok:true` veut dire « la valeur d origine est revenue de la
 *  maison », jamais « la recette a repose ce qu elle venait d ecrire ». Ce que
 *  la remise ne parvient pas a reposer est nomme, et interdit le PASS. */
async function parameterZurueck(page, o, stand) {
  const z = { adresse: null, budget: null };
  if (!stand.adresse && !stand.budget) return z;

  // ① reposer l adresse
  if (stand.adresse) {
    const s = stand.adresse;
    try {
      const wo = await zurAuswertung(page, o, 2, "📍");
      if (!wo.ok) {
        z.adresse = { ok: false, wieder: s.alt, baustelle: s.baustelle, grund: `l onglet « 📍 Adressen » n est pas retrouve : ${wo.grund}` };
      } else {
        const jetzt = await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25);
        const zeile = jetzt.wert ? (jetzt.wert.zeilen.find((x) => x.baustelle === s.baustelle) || null) : null;
        if (!zeile) {
          z.adresse = { ok: false, wieder: s.alt, baustelle: s.baustelle, grund: `la ligne « ${s.baustelle} » n est plus dans le tableau des adresses` };
        } else {
          const r = await adresseSchreiben(page, zeile.i, s.alt, s.baustelle);
          z.adresse = { ok: false, gesetzt: r, wieder: s.alt, baustelle: s.baustelle };
        }
      }
    } catch (e) {
      z.adresse = { ok: false, wieder: s.alt, baustelle: s.baustelle, grund: String((e && e.message) || e) };
    }
  }
  // ② reposer le budget
  if (stand.budget) {
    const s = stand.budget;
    try {
      const wo = await zurAuswertung(page, o, 1, "M");
      if (!wo.ok) {
        z.budget = { ok: false, wieder: s.alt, grund: `l onglet « Verlauf & Bericht » n est pas retrouve : ${wo.grund}` };
      } else {
        const r = await budgetSchreiben(page, s.alt);
        await warten(900);
        z.budget = { ok: false, gesetzt: r, wieder: s.alt };
      }
    } catch (e) {
      z.budget = { ok: false, wieder: s.alt, grund: String((e && e.message) || e) };
    }
  }
  // ③ LA PREUVE DE LA REMISE PASSE PAR LE MEME RECHARGEMENT QUE LA PREUVE DE
  //    L ECRITURE. Le champ d adresse est monte en `defaultValue` : relire
  //    `input.value` juste apres l avoir ecrit ne prouverait que ce que la
  //    recette vient d y poser. Une valeur remise ne vaut que si elle revient.
  try {
    await page.reload({ waitUntil: "networkidle2" });
    await warten(2500);
    if (z.budget) {
      const wo = await zurAuswertung(page, o, 1, "M");
      const jetzt = wo.ok ? (await bisWahr(() => budgetLesen(page), (x) => !!x && x.feld, 25)).wert : null;
      const gelesen = jetzt ? String(jetzt.wert == null ? "" : jetzt.wert) : null;
      z.budget.gelesen = gelesen;
      z.budget.ok = gelesen != null && gelesen === String(stand.budget.alt);
      if (!wo.ok) z.budget.grund = `apres remise, l onglet « Verlauf & Bericht » n est pas retrouve : ${wo.grund}`;
    }
    if (z.adresse) {
      const wo = await zurAuswertung(page, o, 2, "📍");
      const jetzt = wo.ok ? (await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25)).wert : null;
      const zeile = jetzt ? (jetzt.zeilen.find((x) => x.baustelle === stand.adresse.baustelle) || null) : null;
      const gelesen = zeile ? String(zeile.adresse == null ? "" : zeile.adresse) : null;
      z.adresse.gelesen = gelesen;
      z.adresse.ok = gelesen != null && gelesen.trim() === String(stand.adresse.alt).trim();
      if (!wo.ok) z.adresse.grund = `apres remise, l onglet « 📍 Adressen » n est pas retrouve : ${wo.grund}`;
    }
    z.geprueft = "apres rechargement de la page";
  } catch (e) {
    z.geprueft = null;
    z.fehler = String((e && e.message) || e);
  }
  return z;
}

/** Ce que la remise laisse derriere elle, en une phrase pour le pupitre. */
function zurueckOffen(stand, zurueck) {
  const offen = [];
  if (stand.adresse && !(zurueck.adresse && zurueck.adresse.ok)) {
    offen.push(`adresse de « ${stand.adresse.baustelle} » a remettre a « ${stand.adresse.alt} »`
      + (zurueck.adresse && zurueck.adresse.grund ? ` (${zurueck.adresse.grund})` : "")
      + (zurueck.adresse && zurueck.adresse.gelesen != null ? ` — lu a l ecran : « ${zurueck.adresse.gelesen} »` : ""));
  }
  if (stand.budget && !(zurueck.budget && zurueck.budget.ok)) {
    offen.push(`Monats-Budget a remettre a « ${stand.budget.alt} »`
      + (zurueck.budget && zurueck.budget.grund ? ` (${zurueck.budget.grund})` : "")
      + (zurueck.budget && zurueck.budget.gelesen != null ? ` — lu a l ecran : « ${zurueck.budget.gelesen} »` : ""));
  }
  return offen;
}

// ------------------------------------------------------------
//  LIRE LE DOSSIER DU CHANTIER (Postfach).
// ------------------------------------------------------------

/** Le panneau « ➕ DOKUMENT HINZUFÜGEN » : ses modes, sa cible, ses champs. */
const depotLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sek) return null;
  const chip = [...sek.querySelectorAll(".wchip")].find((c) => n(c.innerText).startsWith("🎯"));
  const knopf = [...sek.querySelectorAll("button.btn-dark")][0];
  return {
    titel: n((sek.querySelector(".sec-t") || {}).innerText),
    modi: [...sek.querySelectorAll(".seg button")].map((b) => ({ label: n(b.innerText), aktiv: b.classList.contains("on") })),
    ziel: chip ? { text: n(chip.innerText), titel: n(chip.getAttribute("title")), klasse: chip.className } : null,
    zeitraum: [...sek.querySelectorAll("input")].filter((x) => x.type !== "file")
      .map((x) => ({ marke: n((x.closest("label") || {}).innerText).slice(0, 40), wert: x.value, art: x.type, klasse: x.className })),
    knopf: knopf ? { text: n(knopf.innerText), zu: knopf.matches(":disabled") } : null,
    dateiEingabe: !!sek.querySelector('input[type="file"]'),
  };
});

/** La section « ⛽ KRAFTSTOFF & TANKBELEGE » du dossier. */
const tankbelegeLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⛽");
  if (!sek) return null;
  const kpis = [...sek.querySelectorAll(".kpi")].map((k) => ({
    wert: n((k.querySelector(".kv") || {}).innerText), label: n((k.querySelector(".kl") || {}).innerText),
  }));
  const zeilen = [...sek.querySelectorAll(".sec-b > .drow")].map((d, i) => ({
    i,
    wer: n((d.querySelector(".b.w150") || {}).innerText),
    betrag: n((d.querySelector(".mono") || {}).innerText),
    note: n((d.querySelector(".grow.fns") || {}).innerText),
    text: n(d.innerText),
    hatPapierkorb: [...d.querySelectorAll("button.linkbtn")].some((b) => n(b.innerText).includes("🗑")),
  }));
  return {
    chip: n((sek.querySelector(".sec-h .wchip") || {}).innerText),
    kpis, zeilen, anzahl: zeilen.length,
    keine: /Keine Tankbelege/i.test(n(sek.innerText)),
  };
});

// ------------------------------------------------------------
//  LA SCENE DU POSTFACH SE LIT ; ELLE NE SE JOUE PAS.
//
//  Ce bloc portait, jusqu au 23.09, `temoinAblegen` et `temoinLoeschen` : le
//  lot deposait un Tankbeleg direkt de 42,50 € marque au tampon du lancement,
//  puis le reprenait par le 🗑 de sa ligne. Les deux sont partis, et avec eux
//  le fichier temoin, le clic sur le 🗑 et la lecture de la boite.
//
//  CE QUI ETAIT ECRIT ICI ETAIT FAUX, ET C EST LE PREMIER A CORRIGER.
//  Ce bloc affirmait que « LA PORTE DE RETOUR JETTE » : `delTankbeleg` aurait
//  recu le motif de la boite puis l aurait oublie en appelant
//  `tankbelegDirektLoeschen({ belegId, akteur })`, et « ✕ Zuordnung aufheben »
//  du LN-Management aurait perdu le sien de la meme facon. LES DEUX GESTES ONT
//  ETE RELUS DANS src/ LE 23.09, PAR LEUR NOM, ET LES DEUX PASSENT LEUR MOTIF :
//    · src/modules/dateien/components/BaustellenPostfach.jsx, ancre
//      `const delTankbeleg =` : la boite demande `eingabe: { label:
//      tt("Grund"), pflicht: true }`, la reponse est lue dans `belegGrund`, et
//      les TROIS maillons la recoivent — `tankbelegDirektLoeschen({ belegId,
//      akteur, grund: belegGrund })`, puis `tankbelegDateiLoeschen({ …, grund:
//      belegGrund })`, puis `tankbelegAufheben({ …, grund: belegGrund })` ;
//    · src/modules/ln/hooks.js, ancre `const tankbelegAufheben =` : meme boite
//      a motif obligatoire, puis `lnManagementRepository.tankbelegAufheben({
//      belegId, akteur, baustelle, grund: String(ja.text || "").trim() })`.
//  Les deux gardes que ce bloc citait comme le couperet — `if (!clean(grund))
//  throw new Error("Grund ist Pflicht")` (src/modules/kraftstoff/repository.js,
//  ancre `async tankbelegDirektLoeschen(`) et `if (!sauber(grund)) throw`
//  (src/modules/ln/managementRepository.js, ancre `async tankbelegAufheben(`)
//  — sont donc SATISFAITS, pas heurtes. Le 🗑 est rendu a ce profil (`canTank
//  && kannSchreiben`, ancre `title={tt("Tankbeleg entfernen")}`) ET ce qu il
//  appelle aboutit. Un motif de BLOCKED est lu par un humain qui ira chercher
//  au bon endroit : celui-la l envoyait reparer dans src/ un defaut inexistant.
//
//  CE QUI BLOQUE VRAIMENT, ET QUI A ETE MESURE.
//    ⓐ LE DEPOT N A PLUS RIEN A DEPOSER. `addTankbeleg` (meme fichier) ouvre
//      par `if (!file) return;` et le Beleg naît de `saveFile(fileId, pf)` :
//      sans piece jointe, rien ne part. Le fichier temoin a ete retire de ce
//      lot le 23.09, et il ne se refabrique pas a la legere — plus rien ici
//      n ecrit sur le disque.
//    ⓑ LE RETRAIT EST UNE CORBEILLE, PAS UN EFFACEMENT.
//      `tankbelegDirektLoeschen` photographie l attribution
//      (`zuordnungPapierkorb`) puis marque le Beleg `{ geloescht: true,
//      deletedAt, loeschGrund }` SANS le retirer de `state:fuelreq.belege[]`
//      (n°430 : rien n est efface). Il reste rendu par la section
//      « PAPIERKORB — TANKBELEGE » du Leitstand
//      (src/modules/kraftstoff/components/LeitstandBelege.jsx, dont le bouton
//      appelle `tankbelegWiederherstellen({ belegId, grund })`). L argent
//      quitte bien le chantier, mais la piece reste : un residu de plus dans
//      la corbeille du monde joue a chaque lancement, qu aucun ecran ne detruit.
//    ⓒ ET CE LOT N A JAMAIS JOUE CETTE PORTE A L ECRAN. Tout ce qui precede
//      est une lecture de src/, pas une mesure : un verdict ne se rend pas sur
//      un fichier lu (10.08). C est pour cela que rien ne devient vert ici, et
//      le motif du BLOCKED le dit au lieu de le taire.
//
//  CE QUE CELA COUTAIT AU TOUR D AVANT, ET CE QUI RESTE VRAI. La recette
//  constatait le 🗑 rendu et en concluait qu elle saurait reprendre : elle
//  constatait le DROIT, pas la porte. Elle deposait a chaque lancement, et ce
//  qu elle posait n etait retrouve par aucun tour suivant — le garde
//  `restMarkiert` cherche la MARQUE, qui porte l horodatage du lancement, donc
//  chaque tour ne se reconnait que lui-meme. Cette accumulation-la ne depend
//  d aucun defaut de l app : elle tient a la recette, et elle demeure. Un
//  rouge honnete paye par la memoire d une donnee reelle reste une
//  destruction.
//
//  CE QUI SE LIT ENCORE, ET POURQUOI C EST UTILE. On va jusqu a la scene, on
//  relit le dossier, le panneau de depot, les modes offerts, la pastille de
//  cible et les lignes de Tankbelege avec leur 🗑 : c est la preuve que le
//  droit est bien ouvert a ce profil et que l ecran offre le geste. Ce qui
//  manque n est ni un droit ni une porte : c est une piece a soi, et une
//  mesure de cette porte a l ecran. Aucune de ces lectures
//  n ecrit : le seul clic possible ici est celui du segment « ⛽ Tankbeleg »
//  du panneau, qui ne change qu un etat de React — il fait paraitre la
//  pastille « 🎯 n Baustelle(n) », et ce nombre est justement ce qu il faut
//  dire, car un seul depot peut accrocher PLUSIEURS chantiers de la campagne.
// ------------------------------------------------------------

/** LA SCENE DU POSTFACH, LUE SANS RIEN POSER.
 *  Rend `{ lu, hindernis }` : `hindernis` non nul quand l ecran n offre meme
 *  pas la scene (le BLOCKED parle alors de cela), nul quand la scene est
 *  complete (le BLOCKED parle alors de la piece qui manque et de la porte
 *  jamais mesuree — voir `postfachMotif`). */
async function postfachLage(page, o) {
  const wo = await zumPostfach(page, o);
  if (!wo.ok) return { lu: wo.lu || wo.nav || null, hindernis: wo.grund };

  const gewaehlt = await baustelleWaehlen(page, baustelleName("B01"));
  if (!gewaehlt.ok) return { lu: { gewaehlt }, hindernis: `le dossier du chantier : ${gewaehlt.grund}` };
  await warten(2000);

  //  AUCUNE BOITE NE DOIT COUVRIR LA SCENE (23.09). Depuis que le motif est
  //  obligatoire, une boite dont le Grund reste vide ne se ferme pas : elle
  //  reste posee. Ce lot n en ouvre aucune, mais lire le dossier au travers
  //  d un voile laisse par un geste voisin donnerait une scene fausse. On ne
  //  la ferme pas — elle ne nous appartient pas, et « Abbrechen » annulerait
  //  le geste d un autre — on la NOMME.
  const voile = await frageLesen(page);
  if (voile) {
    return { lu: { gewaehlt, frage: voile },
      hindernis: "une boite de confirmation est restee posee sur l ecran"
        + ` (titre « ${voile.titel} », motif ${voile.grundFeld ? (voile.grundFeld.gefuellt ? "rempli" : "VIDE") : "non demande"},`
        + ` bouton primaire ${voile.okFrei ? "ouvert" : `ferme : « ${voile.okTitel || "?"} »`}) :`
        + " la scene du Baustellen-Postfach ne se lit pas au travers, et cette boite n est pas de ce lot" };
  }

  const panneau = await bisWahr(() => depotLesen(page), (x) => !!x && !!x.dateiEingabe, 25);
  if (!panneau.wert) {
    return { lu: { gewaehlt },
      hindernis: "le panneau « ➕ DOKUMENT HINZUFÜGEN » n est pas rendu : kannSchreiben est faux"
        + " (updateWeek absent, ou darfSchreiben(\"dateien\", kraftstoff) refuse)" };
  }
  const p = panneau.wert;
  const modeTank = (p.modi || []).find((m) => m.label.startsWith("⛽"));
  if (!modeTank) {
    return { lu: { gewaehlt, panneau: p },
      hindernis: `le panneau ne propose pas le mode « ⛽ Tankbeleg » (modes rendus : ${JSON.stringify((p.modi || []).map((m) => m.label))})` };
  }
  //  LE SEUL CLIC DE CETTE FONCTION, ET IL N ECRIT RIEN.
  if (!modeTank.aktiv) {
    await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
      const b = sek ? [...sek.querySelectorAll(".seg button")].find((x) => n(x.innerText).startsWith("⛽")) : null;
      if (b) b.click();
    });
    await warten(700);
  }
  const nachModus = (await depotLesen(page)) || p;
  const zielText = nachModus.ziel ? nachModus.ziel.text : null;
  const zielZahl = Number((/(\d+)/.exec(zielText || "") || [])[1] || 0);

  const tb = await tankbelegeLesen(page);
  const mitPapierkorb = tb ? tb.zeilen.filter((z) => z.hatPapierkorb).length : 0;

  return {
    hindernis: null,
    lu: {
      dossier: gewaehlt.gewaehlt || baustelleName("B01"),
      panneau: {
        modi_angeboten: (nachModus.modi || []).map((m) => m.label),
        nur_tankbeleg: (nachModus.modi || []).length === 1,
        ziel: zielText,
        ziel_titel: nachModus.ziel ? nachModus.ziel.titel : null,
        ziele_gezaehlt: zielZahl,
        zeitraum: (nachModus.zeitraum || []).filter((z) => z.art !== "file").map((z) => z.wert),
        datei_eingabe: !!p.dateiEingabe,
      },
      tankbelege: tb ? { anzahl: tb.anzahl, chip: tb.chip, kpis: tb.kpis, zeilen: tb.zeilen.slice(0, 5) } : null,
      papierkorb_knopf_gerendert: mitPapierkorb,
      //  LA DIFFERENCE QUI FAIT TOUT LE VERDICT, ECRITE NOIR SUR BLANC.
      recht_gelesen: "le mode ⛽ du panneau et le 🗑 des lignes sont rendus : canTank && kannSchreiben est VRAI pour ce profil",
      keine_frage_offen: "aucune .modal.frage-box n etait posee sur l ecran : la scene ci-dessus a ete lue a nu, sans voile",
      tor_gemessen: "non : la porte de retour n a PAS ete jouee a l ecran par ce lot. Elle est lue vivante dans src/"
        + " (delTankbeleg passe son grund aux trois maillons), et une porte lue n est pas une porte mesuree",
      nichts_geschrieben: "aucun fichier envoye, aucun champ de depot rempli, aucun 🗑 clique : le monde est intact",
    },
  };
}

/** LE MOTIF DU BLOCKED, POUR LES DEUX FONCTIONS DU POSTFACH.
 *  (a) ce que le depot ecrirait de neuf, en nommant les champs ;
 *  (a bis) ce que le retrait reprendrait vraiment, et ce qu il laisserait —
 *      c est ici que vivait, jusqu au 23.09, une accusation FAUSSE contre
 *      `delTankbeleg` et `ln/hooks.js` ; elle est remplacee par ce qui a ete
 *      relu dans src/, pour que personne n aille reparer un defaut inexistant ;
 *  (b) la precondition qui rendrait le geste jouable ;
 *  (c) qui la pose — et c est desormais une decision, plus un correctif. */
const postfachMotif = (lage, kopf) => {
  const pan = (lage && lage.lu && lage.lu.panneau) || {};
  const n = pan.ziele_gezaehlt || 0;
  const dossier = (lage && lage.lu && lage.lu.dossier) || baustelleName("B01");
  const betrag = TEMOIN_BETRAG.toFixed(2);
  return [
    kopf,
    "(a) CE QUE LE DEPOT ECRIRAIT DE NEUF :"
      + ` un Beleg neuf dans state:fuelreq.belege[] — id, direkt:true, quelle:"postfach", belegBetrag ${betrag},`
      + " dateiId, erfasstVon, createdAt a l horodatage du jour, von/bis (repository.js, ancre"
      + " `async tankbelegDirektAnlegen(`) ; ET une attribution neuve dans state:tankbelegzuordnung[belegId]"
      + " — note, modus, zrVon, zrBis, akteur (BaustellenPostfach.jsx, ancre `tankbelegMehrfachZuordnen({`) —"
      + ` vers ${n ? n + " chantier(s)" : "le ou les chantiers"} que la pastille « ${pan.ziel || "🎯"} » annonce`
      + ` pour l Einsatzzeitraum du dossier « ${dossier} » : ${betrag} € entrent dans leurs Kosten Kraftstoff`
      + " et dans le `kraftstoffProBaustelle` que le Statistiker relit.",
    "(a bis) CE QUE LE RETRAIT REPRENDRAIT, ET CE QU IL LAISSERAIT. Ce motif accusait jusqu au 23.09"
      + " `delTankbeleg` de passer `{ belegId, akteur }` a `tankbelegDirektLoeschen` SANS son motif, donc de"
      + " se heurter au `if (!clean(grund)) throw new Error(\"Grund ist Pflicht\")` du repository — ET C EST"
      + " FAUX. Relu dans src/ : BaustellenPostfach.jsx (ancre `const delTankbeleg =`) passe"
      + " `grund: belegGrund` AUX TROIS maillons (`tankbelegDirektLoeschen`, `tankbelegDateiLoeschen`,"
      + " `tankbelegAufheben`), et ln/hooks.js (ancre `const tankbelegAufheben =`) passe"
      + " `grund: String(ja.text || \"\").trim()` : les deux gardes sont satisfaites. RIEN N EST DONC A"
      + " CORRIGER DANS src/ DE CE COTE-LA. Ce que le retrait laisse, en revanche, se lit dans"
      + " `async tankbelegDirektLoeschen(` : il marque `{ geloescht:true, deletedAt, loeschGrund,"
      + " zuordnungPapierkorb }` et GARDE le Beleg dans state:fuelreq.belege[] (n°430 : rien n est efface)."
      + " L argent quitterait le chantier, mais la piece resterait dans la section « PAPIERKORB —"
      + " TANKBELEGE » du Leitstand (LeitstandBelege.jsx) : un residu de plus par lancement, qu aucun ecran"
      + " ne detruit, et que la marque de la recette ne retrouve pas (elle porte l horodatage du lancement).",
    "(b) LA PRECONDITION QUI RENDRAIT LE GESTE JOUABLE : une piece que CE LOT fabrique, marque et sait"
      + " reprendre. Ce qui manque n est plus une porte, c est la piece elle-meme : le depot naît d un"
      + " FICHIER (`addTankbeleg` ouvre par `if (!file) return;` puis `saveFile(fileId, pf)`), et ce lot"
      + " n ecrit plus rien sur le disque depuis le 23.09. Et quand bien meme : la porte de retour n a"
      + " JAMAIS ete jouee a l ecran ici — elle est lue vivante dans src/, ce qui n est pas une mesure"
      + " (10.08). On ne pose pas de l argent sur un chantier de la campagne sur la foi d une lecture.",
    "(c) QUI LA POSE : personne au pupitre, et c est le fait a rapporter. Ce BLOCKED ne demande plus aucun"
      + " correctif dans src/ ; il demande une decision sur le monde joue — accepter qu un lancement laisse"
      + " un Tankbeleg de plus dans la corbeille de la campagne, et rendre a ce lot un fichier temoin, ou"
      + " bien laisser ces deux fonctions hors du jeu. Tant que la decision n est pas prise, le lot va"
      + " jusqu a la scene, prouve que le droit est ouvert (mode « ⛽ Tankbeleg » et 🗑 rendus) et s arrete"
      + " la. Une piece laissee par un tour precedent ne se retire que hors ecran (son entree de"
      + " state:tankbelegzuordnung, puis son Beleg dans state:fuelreq) : geste de pupitre.",
  ].join(" ");
};

// ------------------------------------------------------------
//  LIRE UN ECRAN DU FUHRPARK EN NUR-LESEN.
// ------------------------------------------------------------

/** Ce que le Fuhrpark rend a un profil qui ne peut rien y ecrire. Le point 4
 *  de l en-tete dit pourquoi `:disabled` et `.disabled` sont lus tous les deux. */
const fuhrparkLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  const band = [...c.querySelectorAll(".hint")].find((h) => n(h.innerText).startsWith("👁"));
  const fs = c.querySelector("fieldset[disabled]");
  const steuer = [...c.querySelectorAll("button, input, select, textarea")];
  //  LE PERIMETRE QUI SE JUGE : l enveloppe que FuhrparkBereich rend lui-meme
  //  (le div qui porte le bandeau « 👁 » ET le `<fieldset disabled>`), jamais
  //  la page entiere — la barre de la maison vit hors du module et ses boutons
  //  ont le droit de repondre. DANS cette enveloppe, en revanche, un controle
  //  qui repond encore a echappe au fieldset : section remontee hors de
  //  l enveloppe, commande montee ailleurs. C est exactement le trou que le
  //  commentaire de FuhrparkBereich pretend fermer (« aucun bouton d ecriture
  //  ne peut etre oublie »), et il ne se voit que la.
  const huelle = fs ? fs.parentElement : null;
  const imBereich = huelle ? [...huelle.querySelectorAll("button, input, select, textarea")] : [];
  const wach = imBereich.filter((x) => !x.matches(":disabled"));
  return {
    bandeau: band ? n(band.innerText).slice(0, 200) : null,
    fieldset: !!fs,
    steuerung: steuer.length,
    inert: steuer.filter((x) => x.matches(":disabled")).length,
    attributDisabled: steuer.filter((x) => x.disabled === true).length,
    bereichSteuerung: imBereich.length,
    bereichInert: imBereich.filter((x) => x.matches(":disabled")).length,
    bereichWach: wach.slice(0, 8).map((x) => ({
      art: x.tagName.toLowerCase(), text: n(x.innerText || x.value || x.placeholder || "").slice(0, 60),
      klasse: String(x.className || "").slice(0, 60), imFieldset: !!(fs && fs.contains(x)),
    })),
    sektionen: [...c.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText)).slice(0, 6),
    tabellen: c.querySelectorAll("table").length,
    zeilen: c.querySelectorAll("table tbody tr").length,
    text: n(c.innerText).slice(0, 260),
  };
});

/** LE GESTE DES PARAMETRES, JOUE. Tout ce qu il ECRIT est inscrit dans `stand`
 *  a l instant meme ou l ecriture part, pour que la remise en place du
 *  `finally` sache quoi reposer, quelle que soit la sortie. */
async function parameterSpielen(page, o, stand) {
  // ---- ① l onglet des adresses
  const woA = await zurAuswertung(page, o, 2, "📍");
  if (!woA.ok) return { statut: "BLOCKED", lu: woA.lu || woA.nav || null, grund: woA.grund };

  const adrVor = await bisWahr(() => adressenLesen(page), (x) => !!x, 25);
  if (!adrVor.wert) return { statut: "BLOCKED", lu: null, grund: "la section « 📍 » (BAUSTELLEN-ADRESSEN) ne se rend pas" };
  if (!adrVor.wert.da || !adrVor.wert.anzahl) {
    return { statut: "BLOCKED", lu: adrVor.wert,
      grund: "le tableau des adresses de chantier est vide (« Noch keine Baustellen ») : aucun champ d adresse a poser" };
  }

  // La cible : une Baustelle du monde, la premiere qu on retrouve a l ecran.
  const welt = (DATENSATZ.baustellen || []);
  let ziel = null, weltAdresse = "";
  for (const b of welt) {
    const z = adrVor.wert.zeilen.find((x) => x.baustelle === b.name || x.baustelle.includes(b.name));
    if (z) { ziel = z; weltAdresse = String(b.adresse || ""); break; }
  }
  if (!ziel) { ziel = adrVor.wert.zeilen[0]; weltAdresse = ""; }
  const altAdresse = ziel.adresse == null ? "" : String(ziel.adresse);
  const basis = weltAdresse || altAdresse || "Bahnhofstr. 1, 67655 Kaiserslautern";
  const neuAdresse = basis.trim() === altAdresse.trim() ? `${basis} (${MARKE})` : basis;

  //  L ECRITURE EST INSCRITE AVANT DE PARTIR. Le champ ecrit sur son `onBlur` :
  //  entre la frappe et la tabulation, une sortie de la recette laisserait une
  //  valeur posee sans que rien ne sache la remettre.
  stand.adresse = { baustelle: ziel.baustelle, alt: altAdresse, gesetzt: neuAdresse };
  const gesetzt = await adresseSchreiben(page, ziel.i, neuAdresse, ziel.baustelle);
  if (!gesetzt.ok) {
    // Rien n est parti : le champ n a pas accepte la frappe.
    stand.adresse = null;
    return { statut: "BLOCKED", lu: { ziel, gesetzt }, grund: `champ d adresse : ${gesetzt.grund}` };
  }

  // La verification OpenStreetMap, sur la meme ligne.
  const pruefKlick = await ev(page, (i) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
    const t = sek && sek.querySelector("table.tbl");
    const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
    const b = tr ? [...tr.querySelectorAll("button.linkbtn")][0] : null;
    if (!b) return { ok: false, grund: "aucun bouton de verification sur cette ligne" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, ziel.i);
  let pruefung = { versucht: pruefKlick, ergebnis: null };
  if (pruefKlick.ok) {
    const p = await bisWahr(
      () => ev(page, (i) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
        const t = sek && sek.querySelector("table.tbl");
        const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
        const c = tr ? tr.querySelector(".wchip") : null;
        return c ? { text: n(c.innerText), klasse: c.className } : null;
      }, ziel.i),
      (x) => !!x && (/green|amber/.test(x.klasse)), 45);
    pruefung = { versucht: pruefKlick, ergebnis: p.wert, entschieden: p.ok };
  }

  // ---- ② le budget mensuel, sur l onglet « Verlauf & Bericht »
  const woV = await zurAuswertung(page, o, 1, "M");
  if (!woV.ok) {
    return { statut: "BLOCKED", lu: { adresse: { alt: altAdresse, neu: neuAdresse }, wo: woV.lu }, grund: woV.grund };
  }

  const budVor = await bisWahr(() => budgetLesen(page), (x) => !!x, 20);
  if (!budVor.wert || !budVor.wert.feld) {
    return { statut: "BLOCKED", lu: { budget: budVor.wert, adresse: { alt: altAdresse, neu: neuAdresse } },
      grund: "le champ « Monats-Budget € » n est pas rendu : canParam (master/chefin/kraftstoff) refuse ce profil, ou la section « M » a change" };
  }
  const altBudget = String(budVor.wert.wert == null ? "" : budVor.wert.wert);
  const neuBudget = String((Number(altBudget) || 0) + 1500);
  stand.budget = { alt: altBudget, gesetzt: neuBudget };
  const budGesetzt = await budgetSchreiben(page, neuBudget);
  if (!budGesetzt.ok) {
    stand.budget = null;
    return { statut: "BLOCKED", lu: { budGesetzt }, grund: `champ du budget : ${budGesetzt.grund}` };
  }
  await warten(900);
  const budSofort = await budgetLesen(page);
  const schreib1 = await schreibungenAbwarten(page, 240);
  const toasts1 = await toastsSammeln(page, 3);

  // ---- ③ LE RECHARGEMENT : une valeur qui ne revient pas n a jamais ete ecrite.
  await page.reload({ waitUntil: "networkidle2" });
  await warten(2500);
  const woV2 = await zurAuswertung(page, o, 1, "M");
  if (!woV2.ok) {
    //  Un ecran qu on ne retrouve pas apres le rechargement n est pas une
    //  valeur perdue : c est une navigation ratee, et l ecrire en FAIL
    //  accuserait l application de ce que la recette n a pas su refaire.
    return { statut: "BLOCKED",
      lu: { adresse: { baustelle: ziel.baustelle, alt: altAdresse, gesetzt: neuAdresse, pruefung },
        budget: { alt: altBudget, gesetzt: neuBudget, sofort: budSofort ? budSofort.wert : null },
        schreibungen: [schreib1], toasts: toasts1.alle.map((t) => `${t.typ}:${t.text}`), wo: woV2.lu },
      grund: `apres le rechargement, l ecran « Auswertung › Verlauf & Bericht » n est pas retrouve : ${woV2.grund}` };
  }
  const budNach = await bisWahr(() => budgetLesen(page), (x) => !!x && x.feld, 25);
  const woA2 = await zurAuswertung(page, o, 2, "📍");
  const adrNach = woA2.ok ? await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25) : { ok: false, wert: null };
  const zeileNach = adrNach.wert ? (adrNach.wert.zeilen.find((z) => z.baustelle === ziel.baustelle) || null) : null;

  const budgetHaelt = !!(budNach.wert && String(budNach.wert.wert) === neuBudget);
  const adresseHaelt = !!(zeileNach && String(zeileNach.adresse || "").trim() === neuAdresse.trim());

  const lu = {
    adresse: {
      baustelle: ziel.baustelle, alt: altAdresse, gesetzt: neuAdresse,
      nach_reload: zeileNach ? zeileNach.adresse : null, haelt: adresseHaelt,
      pruefung,
      quelle_welt: !!weltAdresse,
    },
    budget: {
      alt: altBudget, gesetzt: neuBudget,
      sofort: budSofort ? budSofort.wert : null,
      nach_reload: budNach.wert ? budNach.wert.wert : null, haelt: budgetHaelt,
      kpis_nach: budNach.wert ? budNach.wert.kpis : null,
    },
    schreibungen: [schreib1],
    toasts: toasts1.alle.map((t) => `${t.typ}:${t.text}`),
    tabelle: { adressen: adrVor.wert.anzahl, pille: adrVor.wert.pille },
  };
  if (!budgetHaelt && !adresseHaelt) {
    return { statut: "FAIL", lu,
      grund: "ni le budget ni l adresse ne reviennent apres le rechargement de la page : les deux ecritures de parametres n ont pas quitte l ecran" };
  }
  if (!budgetHaelt) {
    return { statut: "FAIL", lu,
      grund: `le budget pose (${neuBudget}) ne revient pas apres rechargement (lu : ${budNach.wert ? budNach.wert.wert : "rien"})` };
  }
  if (!adresseHaelt) {
    return { statut: "FAIL", lu,
      grund: `l adresse posee sur « ${ziel.baustelle} » ne revient pas apres rechargement (lu : ${zeileNach ? zeileNach.adresse : "ligne absente"})` };
  }
  return { statut: "PASS", lu };
}

// ============================================================
//  24.09.2026 · LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen, staging,
//  photo A relue). Quatre gestes de ce lot y jouent ce qu ils ne jouent pas
//  hors fenetre, parce que leur retour est la RESTAURATION de la photo A :
//   · le depot d un Tankbeleg direkt au Postfach, puis son retrait par le 🗑
//     (state:fuelreq.belege, state:tankbelegzuordnung, file:<id> et
//     state:fileindex — la restauration ote aussi le binaire ne apres la
//     photo, backupWiederherstellen compare state:fileindex) ;
//   · le calcul de la semaine du moyeu, apres avoir donne au Probekasten une
//     adresse reelle (app:stammdaten.baustellenAdr, cle de la photo) :
//     state:fuelwk[<semaine>] ;
//   · le rapport WhatsApp, qui vit de cette semaine (window.open enregistre,
//     jamais ouvert).
//  Le dossier vise est celui du Probekasten BE-EL2, jamais un chantier de la
//  campagne. Hors fenetre, les verdicts d aujourd hui ne changent pas.
// ============================================================
const PROBE_KASTEN = "BE-EL2 Probekasten";
/** L adresse d un chantier du jeu d essai (B02), deja geocodee par la
 *  campagne : le Probekasten n en porte aucune, et sans elle calcFuelWeek
 *  compte « ohne Route » et ecrit 0,0 km. */
const PROBE_ADRESSE = ((DATENSATZ.baustellen || []).find((b) => b.key === "B02") || {}).adresse || "Willy-Brandt-Platz 17, 68161 Mannheim";
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

/** Remplit ce que la boite de la maison demande (motif ; mot recopie de son
 *  placeholder), la confirme, et attend qu elle se referme. Jamais un bouton
 *  ferme force. */
async function frageAusfuellenUndOk(page, text, sekunden = 15) {
  const da = await bisWahr(() => frageLesen(page), (x) => !!x, sekunden);
  if (!da.ok) return { ok: false, grund: "aucune boite de la maison ne s est ouverte" };
  const gefuellt = await ev(page, (t) => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { ok: false };
    const istWort = (el) => el.tagName === "INPUT" && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const setze = (el, v) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus(); Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const voll = [...box.querySelectorAll(".frage-voll")];
    const g = voll.find((el) => !istWort(el));
    const w = voll.find(istWort);
    if (g) setze(g, t);
    if (w) setze(w, w.getAttribute("placeholder") || "");
    return { ok: true, grund: !!g, wort: !!w };
  }, text);
  await warten(400);
  const nach = await frageLesen(page);
  if (nach && !nach.okFrei) return { ok: false, boite: nach, grund: `le bouton de la boite « ${nach.titel} » reste ferme apres la saisie (« ${nach.okTitel || ""} »)` };
  await ev(page, () => { const b = document.querySelector(".modal.frage-box .m-actions button.btn-prim"); if (b && !b.disabled) b.click(); });
  const zu = await bisWahr(() => ev(page, () => !!document.querySelector(".modal.frage-box")), (x) => x === false, 30);
  return zu.ok ? { ok: true, boite: da.wert, gefuellt } : { ok: false, boite: da.wert, grund: "la boite reste ouverte 30 s apres la confirmation" };
}

/** Le dossier du Probekasten au Postfach, mode « ⛽ Tankbeleg » actif. */
async function postfachProbeKasten(page, o) {
  const wo = await zumPostfach(page, o);
  if (!wo.ok) return { ok: false, grund: wo.grund };
  const gewaehlt = await baustelleWaehlen(page, PROBE_KASTEN);
  if (!gewaehlt.ok) return { ok: false, grund: `le dossier « ${PROBE_KASTEN} » : ${gewaehlt.grund}`, lu: gewaehlt };
  await warten(1500);
  const panneau = await bisWahr(() => depotLesen(page), (x) => !!x && !!x.dateiEingabe, 25);
  if (!panneau.wert) return { ok: false, grund: "le panneau « ➕ DOKUMENT HINZUFÜGEN » n est pas rendu (kannSchreiben faux)" };
  const tank = (panneau.wert.modi || []).find((m) => m.label.startsWith("⛽"));
  if (!tank) return { ok: false, grund: "le panneau ne propose pas le mode « ⛽ Tankbeleg »" };
  if (!tank.aktiv) {
    await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
      const b = sek ? [...sek.querySelectorAll(".seg button")].find((x) => n(x.innerText).startsWith("⛽")) : null;
      if (b) b.click();
    });
    await warten(800);
  }
  const p = await depotLesen(page);
  return { ok: true, dossier: gewaehlt.gewaehlt, panneau: p };
}

/** « 📎 Tankbeleg hochladen », dans la fenetre : un PNG d un pixel, un
 *  montant et une note qui porte la marque de CETTE fenetre. */
async function postfachHochladenImFenster(page, o, fenster) {
  const lu = { fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h } };
  const alt = fensterNotizLesen(fenster.sha, "ks3_postfach");
  const marke = (alt && alt.marke) || `${MARKE} SCHLUSS`;
  const pb = await postfachProbeKasten(page, o);
  if (!pb.ok) return { statut: "BLOCKED", lu: { ...lu, ...(pb.lu || {}) }, grund: pb.grund };
  lu.dossier = pb.dossier; lu.panneau = pb.panneau;
  const zielText = pb.panneau && pb.panneau.ziel ? pb.panneau.ziel.text : "";
  if (!/(\d+)/.test(zielText) || Number((/(\d+)/.exec(zielText) || [])[1]) < 1) {
    return { statut: "BLOCKED", lu, grund: `la pastille « 🎯 » du panneau annonce « ${zielText || "rien"} » : aucune Baustelle dans le Zeitraum du dossier (jour storniert ou desactive ?), le depot ne se rattacherait a rien` };
  }
  const vorher = await tankbelegeLesen(page);
  if (vorher && vorher.zeilen.some((z) => z.note.includes(marke))) {
    return { statut: "PASS", lu: { ...lu, wiedergelesen: true, zeile: vorher.zeilen.find((z) => z.note.includes(marke)) } };
  }
  const betrag = "12,34";
  const felder = await ev(page, ({ b, m }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
    if (!sek) return { ok: false, grund: "section ➕ absente" };
    const inBetrag = sek.querySelector("input.w-betrag");
    const inNote = sek.querySelector("input.w-text");
    if (!inBetrag || !inNote) return { ok: false, grund: "les champs « Betrag (€) » / « Notiz » du mode Tankbeleg sont introuvables" };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    for (const [el, v] of [[inBetrag, b], [inNote, m]]) {
      el.focus(); setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true };
  }, { b: betrag, m: marke });
  if (!felder.ok) return { statut: "BLOCKED", lu, grund: felder.grund };
  await warten(500);
  const datei = join(tmpdir(), `be-ks3-schluss-${Date.now()}.png`);
  writeFileSync(datei, PNG_1PX);
  let handle = null;
  try {
    handle = await page.evaluateHandle(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
      return sek ? sek.querySelector('input[type="file"]') : null;
    });
    const el = handle && handle.asElement ? handle.asElement() : null;
    if (!el) return { statut: "BLOCKED", lu, grund: "aucun input[type=file] dans le panneau ➕ du mode Tankbeleg" };
    await el.uploadFile(datei);
  } catch (e) {
    return { statut: "FAIL", lu, grund: `le fichier temoin n a pas pu etre servi a l input : ${String((e && e.message) || e).slice(0, 160)}` };
  } finally { try { if (handle) await handle.dispose(); } catch { /* rien */ } }
  const relu = await bisWahr(() => tankbelegeLesen(page), (t) => !!t && t.zeilen.some((z) => z.note.includes(marke)), 240);
  const toasts = await toastsSammeln(page, 3);
  lu.toasts = toasts.alle ? toasts.alle.map((t) => t.text) : toasts;
  if (!relu.ok) return { statut: "FAIL", lu, grund: `aucune ligne « ⛽ » du dossier ne porte la note « ${marke} » 240 s apres le depot` };
  lu.schreibungen = await schreibungenAbwarten(page, 240);
  if (!lu.schreibungen.ok) return { statut: "BLOCKED", lu, grund: "le depot se relit a l ecran, mais des ecritures restent en vol : pas de rechargement par-dessus" };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { lu.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
  const pb2 = await postfachProbeKasten(page, o);
  if (!pb2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement : ${pb2.grund}` };
  const nach = await bisWahr(() => tankbelegeLesen(page), (t) => !!t && t.zeilen.some((z) => z.note.includes(marke)), 60);
  if (!nach.ok) return { statut: "FAIL", lu, grund: "apres le rechargement, la ligne du Tankbeleg depose ne se relit plus : le serveur ne l a pas garde" };
  const zeile = nach.wert.zeilen.find((z) => z.note.includes(marke));
  if (!hatBetrag(zeile.text, 12.34)) return { statut: "FAIL", lu: { ...lu, zeile }, grund: `la ligne relit « ${zeile.betrag} » et non 12,34 €` };
  fensterNotizSchreiben(fenster.sha, "ks3_postfach", { marke, dossier: pb.dossier, betrag: 12.34, hochgeladen_am: new Date().toISOString() });
  lu.zeile = zeile;
  lu.restauration = "state:fuelreq.belege, state:tankbelegzuordnung, file:<id> et state:fileindex reviennent a la photo A (le binaire ne apres la photo est ote)";
  return { statut: "PASS", lu };
}

/** « 🗑 Tankbeleg entfernen », dans la fenetre : la piece deposee par le
 *  geste voisin, relue par sa marque, et elle seule. */
async function postfachEntfernenImFenster(page, o, fenster) {
  const lu = { fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h } };
  const notiz = fensterNotizLesen(fenster.sha, "ks3_postfach");
  if (!notiz || !notiz.marke) return { statut: "BLOCKED", lu, grund: "sequence finale : aucun Tankbeleg depose dans cette fenetre (carnet schluss_be.ks3_postfach) — kraftstoff-postfach-hochladen passe avant cette ancre" };
  const pb = await postfachProbeKasten(page, o);
  if (!pb.ok) return { statut: "BLOCKED", lu, grund: pb.grund };
  const t0 = await bisWahr(() => tankbelegeLesen(page), (t) => !!t, 25);
  const zeilen = (t0.wert && t0.wert.zeilen) || [];
  const ziel = zeilen.filter((z) => z.note.includes(notiz.marke));
  if (notiz.entfernt_am && !ziel.length) return { statut: "PASS", lu: { ...lu, wiedergelesen: true, hinweis: "le Tankbeleg de la fenetre a deja ete retire par ce geste" } };
  if (ziel.length !== 1) return { statut: "BLOCKED", lu: { ...lu, zeilen: zeilen.map((z) => z.text).slice(0, 6) }, grund: `${ziel.length} ligne(s) du dossier portent « ${notiz.marke} » (attendu : exactement une)` };
  if (!ziel[0].hatPapierkorb) return { statut: "BLOCKED", lu, grund: "la ligne du Tankbeleg ne porte pas de 🗑 : canTank && kannSchreiben est faux pour ce profil" };
  const klick = await ev(page, (m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⛽");
    const d = sek ? [...sek.querySelectorAll(".sec-b > .drow")].find((x) => n((x.querySelector(".grow.fns") || {}).innerText).includes(m)) : null;
    const b = d ? [...d.querySelectorAll("button.linkbtn")].find((x) => n(x.innerText).includes("🗑")) : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, notiz.marke);
  if (!klick) return { statut: "BLOCKED", lu, grund: "le 🗑 de la ligne marquee ne se clique pas" };
  const antwort = await frageAusfuellenUndOk(page, `${notiz.marke} · retrait de la piece de la sequence finale`);
  lu.frage = antwort.boite || null;
  if (!antwort.ok) return { statut: "FAIL", lu, grund: `la boite « Diesen Tankbeleg wirklich entfernen? » : ${antwort.grund}` };
  const weg = await bisWahr(() => tankbelegeLesen(page), (t) => !!t && !t.zeilen.some((z) => z.note.includes(notiz.marke)), 240);
  if (!weg.ok) return { statut: "FAIL", lu, grund: "la ligne du Tankbeleg reste dans le dossier 240 s apres la confirmation" };
  lu.schreibungen = await schreibungenAbwarten(page, 240);
  if (!lu.schreibungen.ok) return { statut: "BLOCKED", lu, grund: "le retrait se relit a l ecran, mais des ecritures restent en vol : pas de rechargement par-dessus" };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { lu.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
  const pb2 = await postfachProbeKasten(page, o);
  if (!pb2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement : ${pb2.grund}` };
  const nach = await bisWahr(() => tankbelegeLesen(page), (t) => !!t, 25);
  if (!nach.ok || nach.wert.zeilen.some((z) => z.note.includes(notiz.marke))) return { statut: "FAIL", lu, grund: "apres le rechargement, la ligne du Tankbeleg retire est revenue (ou le dossier ne se lit pas)" };
  fensterNotizSchreiben(fenster.sha, "ks3_postfach", { entfernt_am: new Date().toISOString() });
  lu.restauration = "le Beleg au Papierkorb (geloescht:true, state:fuelreq) et sa Zuordnung levee reviennent a la photo A — ou la piece n existait pas";
  return { statut: "PASS", lu };
}

/** LA SEMAINE DU MOYEU, CHIFFREE : une adresse au Probekasten (📍), puis
 *  « berechnen » (ou « ↻ neu ») sur la semaine du jour du geste, jusqu a des
 *  kilometres NON NULS. Rend { ok, statut, grund, lu, zeile }. */
async function wocheMitKmImFenster(page, o, fenster) {
  const lu = { fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h } };
  const wo = await zurAuswertung(page, o, 2, "📍");
  if (!wo.ok) return { ok: false, statut: "BLOCKED", lu, grund: `onglet « 📍 Adressen » : ${wo.grund}` };
  const adr = await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25);
  const zeileA = adr.wert ? adr.wert.zeilen.find((z) => z.baustelle.includes(PROBE_KASTEN)) : null;
  if (!zeileA) return { ok: false, statut: "BLOCKED", lu: { ...lu, baustellen: adr.wert ? adr.wert.zeilen.map((z) => z.baustelle).slice(0, 12) : null }, grund: `le tableau des adresses ne porte pas « ${PROBE_KASTEN} » : le moyeu n a pas d Einsatz lisible` };
  lu.adresse_vorher = zeileA.adresse;
  if (!String(zeileA.adresse || "").trim()) {
    const s = await adresseSchreiben(page, zeileA.i, PROBE_ADRESSE, zeileA.baustelle);
    lu.adresse_gesetzt = s;
    if (!s.ok) return { ok: false, statut: "BLOCKED", lu, grund: `l adresse du Probekasten ne se pose pas : ${s.grund}` };
    await warten(1500);
  }
  const wo2 = await zurAuswertung(page, o, 1, "↔");
  if (!wo2.ok) return { ok: false, statut: "BLOCKED", lu, grund: `onglet « Verlauf & Bericht » : ${wo2.grund}` };
  const tab = await bisWahr(() => wochenLesen(page), (x) => !!x && x.da && x.anzahl > 0, 25);
  // La semaine du moyeu : celle dont la ligne porte le lundi de la semaine
  // du geste, en chiffres (« 05.10 »), et au moins un Einsatz « mit Auto ».
  const d0 = new Date("2026-10-07T12:00:00Z");
  const mo = new Date(d0.getTime() - ((d0.getUTCDay() + 6) % 7) * 86400000);
  const montag = `${String(mo.getUTCDate()).padStart(2, "0")}.${String(mo.getUTCMonth() + 1).padStart(2, "0")}`;
  const ziel = tab.wert ? tab.wert.zeilen.find((z) => z.woche.startsWith(montag) && Number(zahl(z.einsaetze) || 0) > 0) : null;
  if (!ziel) return { ok: false, statut: "BLOCKED", lu: { ...lu, zeilen: tab.wert ? tab.wert.zeilen.map((z) => `${z.woche} · ${z.einsaetze}`).slice(0, 8) : null }, grund: `aucune ligne de semaine « ${montag}… » avec un Einsatz « mit Auto » (einsatzleiter-plan-material-auto le pose sur le Probekasten)` };
  lu.vorher = { woche: ziel.woche, km: ziel.km, berechnet: ziel.berechnet };
  const klick = await wochenKnopf(page, ziel.i, 0, ziel.woche);
  if (!klick.ok) return { ok: false, statut: "BLOCKED", lu, grund: `le bouton de calcul de la semaine ${ziel.woche} : ${klick.grund}` };
  //  Une semaine DEJA calculee (« ↻ neu ») porte deja des colonnes remplies :
  //  on attend d abord que le calcul demarre (bouton ferme), sinon la
  //  relecture ci-dessous lirait l ancien releve et non le nouveau.
  if (ziel.berechnet) {
    lu.laeuft = (await bisWahr(async () => {
      const t = await wochenLesen(page);
      const z = t && t.zeilen.find((x) => x.woche === ziel.woche);
      return z ? !!(z.knopfRechnen && z.knopfRechnen.zu) : null;
    }, (x) => x === true, 15, 150)).ok;
  }
  const nach = await bisWahr(async () => {
    const t = await wochenLesen(page);
    const z = t && t.zeilen.find((x) => x.woche === ziel.woche);
    return z && !(z.knopfRechnen && z.knopfRechnen.zu) && z.berechnet ? z : null;
  }, (z) => !!z && Number(zahl(z.km) || 0) > 0, 240);
  const toasts = await toastsSammeln(page, 3);
  lu.toasts = toasts.alle ? toasts.alle.map((t) => t.text) : toasts;
  lu.schreibungen = await schreibungenAbwarten(page, 120);
  lu.nachher = nach.wert ? { woche: nach.wert.woche, km: nach.wert.km, liter: nach.wert.liter, kosten: nach.wert.kosten } : null;
  if (!nach.ok) return { ok: false, statut: "FAIL", lu, grund: `la semaine ${ziel.woche} ne rend pas de kilometres non nuls 240 s apres « ${klick.label} » (route « ${PROBE_ADRESSE} » non rendue ?)` };
  lu.restauration = "state:fuelwk[<semaine>] et app:stammdaten.baustellenAdr reviennent a la photo A";
  return { ok: true, lu, zeile: nach.wert };
}

// ============================================================
//  LES HUIT GESTES. L ordre de la table est celui des pages du document :
//  le calcul d une semaine precede le rapport qui en vit, le depot d un
//  Tankbeleg precede son retrait.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S129 · Leitstand › Bericht › Σ Bericht — Baustellen vs Besonderheiten
  //
  //  La fiche nomme trois faits : le PeriodSwitch qui regroupe autrement
  //  (Tag / Woche / Monat / Jahr), les DEUX montants toujours cote a cote
  //  (Vorschlag et Freigegeben) dans les deux volets, et la ligne qui s ouvre
  //  A LA SOURIS COMME AU CLAVIER (correction du 05.09) sur le detail
  //  « 🧭 FAHRTEN IM ZEITRAUM ». Les trois sont joues, et le clavier l est par
  //  une VRAIE touche (page.keyboard), jamais par un evenement fabrique : un
  //  KeyboardEvent construit a la main prouverait le gestionnaire de React,
  //  pas la touche que l homme enfonce.
  //
  //  LES TROIS PESENT SUR LE VERDICT. Les QUATRE periodes doivent suivre leur
  //  clic — et chacune est attendue SUR SON PROPRE RANG, parce qu une periode
  //  est toujours active et qu une lecture « une periode est active » rendrait
  //  l ecran d AVANT le geste. La touche Entree doit ouvrir le detail, apres
  //  qu on a PROUVE qu il etait ferme : sinon la touche le refermerait et la
  //  mesure dirait le contraire de ce qui s est passe.
  // ----------------------------------------------------------
  "kraftstoff-bericht": async (page, o) => {
    const wo = await zumBericht(page, o);
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    // ① Les quatre periodes, chacune relue.
    const perioden = [];
    let letzte = null;
    for (let r = 0; r < 4; r++) {
      const clique = await ev(page, (rang) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
        const b = sek ? [...sek.querySelectorAll('.seg2[role="tablist"] button')][rang] : null;
        if (!b) return { ok: false };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText) };
      }, r);
      if (!clique.ok) { perioden.push({ rang: r, ok: false, grund: "aucun bouton de periode a ce rang" }); continue; }
      //  ON ATTEND LE FAIT DE **CE** CLIC, PAS « qu une periode soit active ».
      //  Une periode l est TOUJOURS (useState("woche"), LeitstandBericht.jsx) :
      //  `some(p => p.aktiv)` etait vrai des la premiere lecture, donc avant
      //  que le clic ait produit son effet — la recette mesurait l ecran
      //  d avant le geste.
      const lu = await bisWahr(() => berichtLesen(page),
        (x) => !!x && (((x.perioden || [])[r] || {}).aktiv === true), 15);
      letzte = lu.wert;
      perioden.push({
        rang: r, label: clique.label,
        aktiv: lu.wert ? (lu.wert.perioden.find((p) => p.aktiv) || {}).label : null,
        zeilen: lu.wert ? lu.wert.anzahlZeilen : null,
        ersteZeile: lu.wert && lu.wert.zeilen[0] ? lu.wert.zeilen[0].label : null,
        summe: lu.wert ? lu.wert.summe : null,
      });
      await warten(350);
    }
    //  LES QUATRE, PAS DEUX. La fiche nomme « Tag / Woche / Monat / Jahr »
    //  (PERIODEN_UI) et ne fait de reserve sur aucune : un PeriodSwitch casse
    //  sur Tag et Jahr n a aucune raison d etre vert.
    const geschaltet = perioden.filter((p) => p.aktiv && p.label && p.aktiv === p.label).length;
    if (geschaltet < 4) {
      return { statut: "FAIL", lu: { perioden, letzte },
        grund: `le PeriodSwitch ne suit pas le clic : ${geschaltet}/4 periodes se sont rendues actives apres avoir ete cliquees`
          + ` — ${perioden.filter((p) => !(p.aktiv && p.label && p.aktiv === p.label)).map((p) => `rang ${p.rang} « ${p.label || "?"} » (actif lu : « ${p.aktiv || "rien"} »)`).join(" · ")}` };
    }

    // ② On revient sur « Woche » (le defaut de l ecran) pour la suite.
    await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const b = sek ? [...sek.querySelectorAll('.seg2[role="tablist"] button')][1] : null;
      if (b) b.click();
    });
    await warten(700);
    const tabelle = (await bisWahr(() => berichtLesen(page), (x) => !!x, 15)).wert;
    if (!tabelle) return { statut: "FAIL", lu: { perioden }, grund: "la section « Σ » a disparu entre deux lectures" };
    if (!tabelle.anzahlZeilen) {
      return { statut: "BLOCKED", lu: { perioden, tabelle },
        grund: tabelle.leerHinweis
          ? "le Bericht ne porte AUCUNE ligne (« Keine Kraftstoff-Anfragen ») : sans Anfrage relue, la ligne a ouvrir n existe pas"
          : "le Bericht ne rend aucune ligne tr.kf-ber-z" };
    }

    // ③ Le detail, A LA SOURIS.
    const maus = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const tr = sek ? sek.querySelector("tr.kf-ber-z") : null;
      if (!tr) return { ok: false };
      tr.scrollIntoView({ block: "center", behavior: "instant" }); tr.click();
      return { ok: true, label: n((tr.querySelector("td") || {}).innerText) };
    });
    const nachMaus = await bisWahr(() => berichtLesen(page), (x) => !!x && !!x.detail, 15);
    if (!maus.ok || !nachMaus.ok) {
      return { statut: "FAIL", lu: { perioden, tabelle, maus, nach: nachMaus.wert },
        grund: "la ligne du Bericht a ete cliquee a la souris mais aucun detail « 🧭 FAHRTEN IM ZEITRAUM » (.kf-ber-detail) ne s ouvre" };
    }

    // ④ On referme, puis on rouvre A LA TOUCHE — c est la correction du 05.09.
    //    LA FERMETURE EST UNE PRECONDITION, PAS UNE FORMALITE : si le detail
    //    reste ouvert, l Entree le REFERME et la mesure du clavier dirait
    //    « ne s ouvre pas » alors que la touche a parfaitement joue. On
    //    reclique une fois, puis on renonce plutot que de mesurer a faux.
    const schliessen = async () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const tr = sek ? sek.querySelector("tr.kf-ber-z") : null;
      if (tr) tr.click();
      return !!tr;
    });
    await schliessen();
    let zu = await bisWahr(() => berichtLesen(page), (x) => !!x && !x.detail, 10);
    if (!zu.ok) {
      await schliessen();
      zu = await bisWahr(() => berichtLesen(page), (x) => !!x && !x.detail, 10);
    }
    if (!zu.ok) {
      return { statut: "BLOCKED", lu: { perioden, tabelle, maus, detail_offen: zu.wert ? zu.wert.detail : null },
        grund: "le detail ouvert a la souris ne se referme pas au second clic : la touche Entree le refermerait au lieu de l ouvrir,"
          + " et la mesure du clavier (correction du 05.09) ne voudrait rien dire" };
    }
    const fokus = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const tr = sek ? sek.querySelector("tr.kf-ber-z") : null;
      if (!tr) return { ok: false };
      tr.scrollIntoView({ block: "center", behavior: "instant" });
      tr.focus();
      return { ok: document.activeElement === tr, tabIndex: tr.tabIndex };
    });
    //  LA CORRECTION DU 05.09 EST UN CRITERE, PLUS UNE NOTE DANS `lu`.
    //  La fiche nomme exactement ceci : « Clic sur une ligne (souris OU
    //  clavier — Entree/Espace, correction du 05.09 "la ligne ne s ouvrait
    //  qu a la souris") ». Le composant la porte (tabIndex={0} + onKeyDown).
    //  Si elle disparait, ce geste doit rougir — il restait vert.
    if (!fokus.ok) {
      return { statut: "FAIL", lu: { perioden, tabelle, maus, fokus },
        grund: "la ligne tr.kf-ber-z ne prend pas le focus (tabIndex absent ou vole) : le clavier ne peut plus l ouvrir"
          + " — la correction du 05.09 a disparu" };
    }
    await page.keyboard.press("Enter");
    const nachTaste = await bisWahr(() => berichtLesen(page), (x) => !!x && !!x.detail, 12);
    const tastatur = { fokus, geoeffnet: nachTaste.ok, detail: nachTaste.wert ? nachTaste.wert.detail : null };
    if (!tastatur.geoeffnet) {
      return { statut: "FAIL", lu: { perioden, tabelle, maus, tastatur },
        grund: "la ligne s ouvre a la souris mais PAS a la touche Entree, le detail etant ferme avant la frappe :"
          + " la correction du 05.09 (onKeyDown Enter/Espace) a disparu" };
    }

    const detail = (tastatur.detail || nachMaus.wert.detail);
    return {
      statut: "PASS",
      lu: {
        onglets: { aussen: wo.aussen, innen: wo.innen },
        perioden,
        kpis: tabelle.kpis,
        zeilen: tabelle.anzahlZeilen,
        ersteZeilen: tabelle.zeilen.slice(0, 3),
        summe: tabelle.summe,
        detail_maus: { geoeffnet: true, lbl: nachMaus.wert.detail.lbl, fahrten: nachMaus.wert.detail.anzahlFahrten },
        detail_tastatur: { fokus: tastatur.fokus, geoeffnet: tastatur.geoeffnet },
        erste_fahrt: detail && detail.fahrten && detail.fahrten[0] ? detail.fahrten[0] : null,
        // La fiche : une Anfrage refusee ne coute rien et n entre JAMAIS dans
        // les sommes. On ne peut pas le prouver ici sans refuser une Anfrage
        // de la campagne ; on note ce que l ecran en DIT, a relire au besoin.
        randbemerkung: "les Anfragen abgelehnt sont exclues par berichtAggregat (logic.js) ; l ecran le redit dans son hint, non joue ici",
      },
    };
  },

  // ----------------------------------------------------------
  //  S129 · Leitstand › Bericht › ⚖️ Kraftstoff — Abweichungen
  //
  //  Lecture pure, sur le MEME onglet que la fonction precedente (la section
  //  vit sous le tableau du Bericht). La fiche promet deux choses verifiables
  //  a l ecran : un tri par ECART ABSOLU DECROISSANT, et une note obligatoire
  //  dont l absence se voit dans une pastille rouge « ⚠ Keine Begründung
  //  hinterlegt ». Les deux sont relues, et le tri est CONTROLE : s il est
  //  faux, c est l ecran qui contredit sa fiche, donc un FAIL.
  // ----------------------------------------------------------
  "kraftstoff-abweichungen": async (page, o) => {
    const wo = await zumBericht(page, o);
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const lu = await bisWahr(() => abweichungenLesen(page), (x) => !!x && !x.laedt, 30);
    if (!lu.wert) {
      return { statut: "BLOCKED", lu: null,
        grund: "aucune section.sec dont .sec-n commence par « ⚖ » sous le tableau du Bericht (KraftstoffAbweichungen.jsx non monte)" };
    }
    const a = lu.wert;
    if (a.laedt) return { statut: "FAIL", lu: a, grund: "la section des Abweichungen est restee en squelette (.kf-laden) plus de 30 s" };

    if (!a.anzahl) {
      //  UN VIDE NE SE PEINT EN VERT QUE S IL EST PROUVE.
      //  `KraftstoffAbweichungen` monte son PROPRE `useLeitstand` : tant que
      //  cette requete rend une liste vide — cache invalide par un geste
      //  precedent, droit qui vide les Anfragen — `abw` est vide et le `.okrow`
      //  « ✓ Keine Abweichungen » s affiche quand meme. Un tel vert serait
      //  indiscernable d un vert obtenu sur une liste pleine et juste, et
      //  aucune des deux promesses de la fiche (tri par |ecart| decroissant,
      //  pastille « ⚠ Keine Begründung hinterlegt ») n aurait ete exercee.
      //  Le fait qui tranche est a portee : le tableau Σ du MEME onglet.
      const sigma = await berichtLesen(page);
      const anfragenDa = !!(sigma && (sigma.anzahlZeilen > 0 || (sigma.kpis || []).some((k) => (zahl(k.wert) || 0) > 0)));
      if (!a.keineAbweichung) {
        return { statut: "FAIL", lu: { ...a, bericht: sigma ? { zeilen: sigma.anzahlZeilen, kpis: sigma.kpis } : null },
          grund: "la liste est vide et l ecran n affiche pas non plus la ligne « ✓ Keine Abweichungen » qui devrait la remplacer" };
      }
      if (!anfragenDa) {
        return { statut: "BLOCKED", lu: { ...a, bericht: sigma ? { zeilen: sigma.anzahlZeilen, kpis: sigma.kpis, leerHinweis: sigma.leerHinweis } : null },
          grund: "la section des Abweichungen est vide ET le tableau « Σ » du meme onglet ne porte aucune Anfrage :"
            + " rien ne permet de dire si le tri par ecart absolu et la note obligatoire tiennent" };
      }
      // Le Bericht porte des Anfragen, et AUCUNE ne s ecarte de son Vorschlag :
      // c est une lecture complete, pas un vide.
      return {
        statut: "PASS",
        lu: { ...a, gelesen: "aucun ecart", bericht: { zeilen: sigma.anzahlZeilen, kpis: sigma.kpis } },
        grund: "",
      };
    }

    // Le tri : |differenz| decroissant (freigabeAbweichungen, logic.js).
    const werte = a.posten.map((p) => Math.abs(zahl(p.differenz) || 0));
    const sortiert = werte.every((v, i) => i === 0 || werte[i - 1] + 0.005 >= v);
    if (!sortiert) {
      return { statut: "FAIL", lu: { ...a, absolute: werte },
        grund: `la liste n est pas triee par ecart absolu decroissant : ${JSON.stringify(werte.slice(0, 8))}` };
    }
    // Chaque ligne porte-t-elle bien ses TROIS montants ?
    const unvollstaendig = a.posten.filter((p) => !p.vorschlag || !p.gesendet || !p.differenz);
    if (unvollstaendig.length) {
      return { statut: "FAIL", lu: a,
        grund: `${unvollstaendig.length} ligne(s) d Abweichung ne portent pas les trois montants Vorschlag / Gesendet / Differenz` };
    }
    // La coherence du chiffre du titre avec la liste rendue.
    const kopfStimmt = a.kopfZahl == null || a.kopfZahl === a.anzahl;

    return {
      statut: "PASS",
      lu: {
        kopf: a.kopf, kopfZahl: a.kopfZahl, kopfStimmt,
        anzahl: a.anzahl,
        summen: a.summen,
        // Recompte, jamais ecrit en dur : c est la mesure qui a decide du vert.
        sortiert,
        absolute: werte.slice(0, 10),
        ohneBegruendung: a.posten.filter((p) => p.ohneBegruendung).map((p) => ({ wer: p.wer, differenz: p.differenz, text: p.ohneText })),
        mitNotiz: a.posten.filter((p) => !p.ohneBegruendung).slice(0, 6).map((p) => ({ wer: p.wer, baustelle: p.baustelle, vorschlag: p.vorschlag, gesendet: p.gesendet, differenz: p.differenz, notiz: p.notiz })),
        hinweis: a.hinweis,
      },
    };
  },

  // ----------------------------------------------------------
  //  S130 · Kraftstoff › Auswertung (Wochen-Tabelle) › berechnen
  //
  //  Le tableau v1 (state:fuelwk), celui qui coexiste avec le Leitstand sans
  //  jamais s y meler. Le geste EXIGE une semaine ENCORE NON CALCULEE : sur une
  //  telle ligne, les trois colonnes km / Liter / Kosten affichent « – » et le
  //  bouton dit « berechnen ». Apres le calcul elles portent des chiffres et le
  //  bouton dit « ↻ neu » : le fait est visible sans rien deviner.
  //
  //  IL NE RECALCULE JAMAIS UNE SEMAINE DEJA CALCULEE. `calcFuelWeek`
  //  (src/lib/geld.js) finit par `setFuelwk({...fuelwk,[wt]:rec})` sans
  //  condition : le releve trouve serait remplace, sans copie nulle part. Et
  //  comme chaque route manquante compte `fails` et ecrit 0 km / 0 l / 0 €, un
  //  recalcul peut mettre a zero une semaine de la campagne, la ligne KW du
  //  Monats-Bericht, la Summe du mois et la barre « X % verbraucht » — sous un
  //  vert, « 0.0 » n etant pas « – ». Toutes les semaines calculees : BLOCKED.
  //
  //  ET UN ENREGISTREMENT A ZERO N EST PAS UNE MESURE. `calcFuelWeek` appelle
  //  un geocodeur (lib/geo.js) pour chaque Einsatz « mit Auto ». Sans reseau,
  //  ou sans adresse de chantier, il compte `fails` et ecrit 0,0 km. Quand
  //  TOUS les Einsatz sont « ohne Route », le geste rend BLOCKED en le disant :
  //  l enregistrement est valide, mais la route que la fiche decrit n a pas ete
  //  calculee, et ce n est pas l application qui a failli.
  //
  //  ET IL NE BRULE JAMAIS UNE SECONDE SEMAINE. Le garde `verbrannteWochen` ne
  //  captait que l ECHEC du tour d avant ; sur le chemin du SUCCES il etait
  //  vide, et le geste consommait une semaine de campagne DE PLUS a chaque
  //  rejeu — N rejeux = N entrees `state:fuelwk`, sur de l argent, sans aucune
  //  porte de retour. Des qu une semaine du tableau porte de VRAIS kilometres
  //  (`mitKilometern`), le fait que ce geste pose est deja pose : la recette ne
  //  clique pas et rend BLOCKED. Et ce que l ecriture laisse malgre tout dans
  //  le monde est declare dans `lu.saat_bleibt`, sur TOUS les chemins.
  // ----------------------------------------------------------
  "kraftstoff-auswertung-berechnen": async (page, o) => {
    //  24.09.2026 · SEQUENCE FINALE : la semaine du moyeu se calcule POUR DE
    //  VRAI (adresse posee au Probekasten, puis « berechnen » ou « ↻ neu »),
    //  et le PASS se lit sur des kilometres non nuls relus. Le retour est la
    //  restauration de la photo A (state:fuelwk, app:stammdaten). Hors
    //  fenetre, rien ne change ci-dessous.
    const fensterB = fensterPruefen(page);
    if (fensterB.armiert) {
      if (!fensterB.ok) return { statut: "BLOCKED", lu: { fenster: fensterB }, grund: `sequence finale : ${fensterB.grund}` };
      const w = await wocheMitKmImFenster(page, o, fensterB);
      if (!w.ok) return { statut: w.statut, lu: w.lu, grund: w.grund };
      fensterNotizSchreiben(fensterB.sha, "ks3_woche", { woche: w.zeile.woche, km: w.zeile.km, berechnet_am: new Date().toISOString() });
      return { statut: "PASS", lu: w.lu };
    }
    const wo = await zurAuswertung(page, o, 1, "↔");
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const vorher = await bisWahr(() => wochenLesen(page), (x) => !!x && x.da && x.anzahl > 0, 25);
    if (!vorher.wert || !vorher.wert.da || !vorher.wert.anzahl) {
      return { statut: "BLOCKED", lu: vorher.wert,
        grund: "le tableau « VERBRAUCHS-VERLAUF » ne porte aucune ligne de semaine (aucun Wochenplan importe)" };
    }
    const zeilen = vorher.wert.zeilen;
    const offen = zeilen.filter((z) => !z.berechnet);
    if (!offen.length) {
      //  LE RECALCUL EST UNE DESTRUCTION, ET IL N EST PAS JOUE.
      //  `calcFuelWeek` (src/lib/geld.js) finit par `setFuelwk({...fuelwk,
      //  [wt]:rec})` SANS condition : le releve trouve est remplace, il n est
      //  sauvegarde nulle part, et la recette ne saurait pas le remettre. Or
      //  chaque Einsatz sans adresse ou sans route rendue par le geocodeur
      //  compte `fails` et ecrit 0 km / 0 l / 0 € : une semaine de la campagne
      //  peut donc tomber a zero, et avec elle la ligne KW du Monats-Bericht,
      //  la Summe du mois et la barre « X % verbraucht ». Ordre du 13.09 :
      //  « ne pas effacer les donnees de test ».
      return { statut: "BLOCKED",
        lu: { wochen: zeilen.length, berechnet: zeilen.length, letzte: zeilen.slice(-3), nichts_geschrieben: true, saat_bleibt: null },
        grund: `les ${zeilen.length} semaines du tableau sont DEJA calculees : « ↻ neu » ecraserait le releve d une semaine de la campagne`
          + " (calcFuelWeek remplace state:fuelwk[wt] sans garder l ancien, et une route manquante y ecrit 0,0 km)."
          + " Le geste demande une semaine encore non calculee ; il reste au pupitre (ordre du 13.09)" };
    }
    //  UNE SEMAINE SANS EINSATZ « MIT AUTO » N EST PAS UNE MESURE — ET ELLE
    //  ABIME LA FONCTION SUIVANTE. Le tableau depasse la campagne (l horloge
    //  de test est au 07.10, la derniere ligne allait au 18.10) ; sur une
    //  telle semaine `calcFuelWeek` n a aucune route a demander et ecrit un
    //  enregistrement a zero dont le `proTag` est vide. Les trois colonnes
    //  cesseraient d afficher « – », la relecture dirait « berechnet », et le
    //  vert dirait qu une route a ete calculee alors qu il n y avait rien a
    //  calculer. Pire : ce releve ne compte dans aucun mois (`const monthSum=`,
    //  branche `if(pt)` sans aucun jour du mois), ce qui laissait la section « M »
    //  vide et rendait `kraftstoff-whatsapp-bericht` injouable au second tour.
    //
    //  ET D ABORD : ON NE BRULE PAS UNE SECONDE SEMAINE POUR REAPPRENDRE LA
    //  MEME CHOSE. Si un tour precedent a deja calcule une semaine qui avait
    //  des Einsatze « mit Auto » et n a rendu aucun kilometre, le verdict est
    //  connu et il ne change pas : on le relit et on le rend, sans ecrire.
    //  C est ce qui rend ce geste REJOUABLE — voir `verbrannteWochen`.
    const verbrannt = verbrannteWochen(zeilen);
    if (verbrannt.length) {
      const v = verbrannt[verbrannt.length - 1];
      return { statut: "BLOCKED",
        lu: { ausTourVorher: true, verbrannt: verbrannt.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze, km: z.km, kosten: z.kosten })),
          offen_mit_autos: offeneMitAutos(zeilen).map((z) => ({ woche: z.woche, einsaetze: z.einsaetze })),
          nichts_geschrieben: true, saat_bleibt: null,
          nicht_angefasst: "aucun clic : la recette n a rien ecrit a ce tour" },
        grund: verbranntGrund(v) };
    }
    const mitAutos = offeneMitAutos(zeilen);
    //  ET LE FAIT EST-IL DEJA POSE ? — LE GARDE QUI MANQUAIT SUR LE CHEMIN DU
    //  SUCCES. `verbrannteWochen` ne captait que l ECHEC. Quand le tour
    //  precedent avait REUSSI (km > 0), le garde etait vide, `offeneMitAutos`
    //  rendait une semaine NEUVE, et la recette brulait UNE SEMAINE DE
    //  CAMPAGNE DE PLUS a chaque rejeu : N rejeux = N entrees `state:fuelwk`,
    //  sur de l argent, sans aucune porte de retour (verifie dans src/ :
    //  `export async function calcFuelWeek` REMPLACE, `computeFuel` AJOUTE,
    //  rien n efface). C est « rejouer ecrase et duplique », en pire : ici le
    //  rejeu CONSOMME.
    //
    //  POURQUOI BLOCKED ET PAS PASS. Le fait relu n a pas ete pose par CE
    //  tour, et rien a l ecran ne dit qui l a pose — la campagne ou un
    //  lancement precedent. Un PASS le presenterait comme le resultat du geste
    //  joue a l instant : c est exactement le faux vert du rejeu. On rend donc
    //  BLOCKED, on NE CLIQUE PAS, et on dit au pupitre ce qu il faut pour
    //  remesurer.
    const schonGerechnet = mitKilometern(zeilen);
    if (schonGerechnet.length) {
      const d = schonGerechnet[schonGerechnet.length - 1];
      return { statut: "BLOCKED",
        lu: { ausTourVorher: true,
          schon_gerechnet: schonGerechnet.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze, km: z.km, liter: z.liter, kosten: z.kosten })),
          offen_mit_autos: mitAutos.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze })),
          nichts_geschrieben: true,
          saat_bleibt: null,
          nicht_angefasst: "aucun clic : la recette n a rien ecrit a ce tour" },
        grund: `le fait que ce geste pose est DEJA pose dans le monde : la semaine ${d.woche} porte ${d.km} km,`
          + ` ${d.liter} l et ${d.kosten} et son bouton dit « ↻ neu ». Calculer une AUTRE semaine consommerait une`
          + " semaine de campagne de plus, definitivement : aucun ecran de l app ne retire une entree de"
          + " state:fuelwk (KraftstoffView n offre que « ↻ neu », qui REMPLACE ; FinanzenView que son computeFuel,"
          + " qui AJOUTE). Et un vert pose sur un releve que CE tour n a pas ecrit dirait le contraire de ce qui"
          + " s est passe. POUR REMESURER LA FONCTION : effacer les cles de state:fuelwk dans le magasin du monde"
          + " joue (geste de pupitre, aucun ecran ne le fait), ou poser a la Planung une semaine neuve"
          + " portant des Schichten « mit Auto » et rejouer sur un monde ou aucune semaine n a encore roule" };
    }

    if (!mitAutos.length) {
      return { statut: "BLOCKED",
        lu: { wochen: zeilen.length, nichts_geschrieben: true, saat_bleibt: null,
          offen: offen.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze })) },
        grund: `les ${offen.length} semaine(s) encore ouverte(s) du tableau ne portent AUCUN Einsatz « mit Auto »`
          + " (colonne « Auto-Einsätze » a 0) : calcFuelWeek n y aurait aucune route a demander et ecrirait un"
          + " enregistrement a zero, au proTag vide, qui ne prouve pas la fonction de la fiche et ne compte dans"
          + " aucun mois (App.jsx : monthSum, branche `if(pt)`)."
          + " Precondition : une semaine de la campagne encore non calculee portant des Schichten « mit Auto »"
          + " — elle se pose a la Planung (profil dispo / einsatzleiter : un Einsatz coche « mit Auto »)" };
    }
    const ziel = mitAutos[mitAutos.length - 1];

    //  LE GESTE QUI ECRIT NE SE TAIT SUR AUCUN CHEMIN.
    //  L ecriture EST l acte principal de cette fonction, et elle ne se defait
    //  pas. La declaration de ce qui reste pose voyage donc avec le verdict —
    //  PASS, FAIL et BLOCKED compris — parce que c est la seule chose qui dira
    //  demain ce que cette recette a laisse dans le monde VT2609. Elle est
    //  armee AVANT le clic : si la porte ecrit puis que l ecran ne redit rien,
    //  la trace existe quand meme.
    const saatBleibt = {
      schluessel: `state:fuelwk["${ziel.woche}"]`,
      bleibt_im_welt: true,
      einsaetze_mit_auto: ziel.einsaetze,
      warum_keine_ruecknahme: "aucun ecran de l app ne retire une entree de state:fuelwk : KraftstoffView n offre"
        + " que « ↻ neu » (qui REMPLACE) et FinanzenView que son computeFuel (qui AJOUTE). La porte de retour a"
        + " ete cherchee avant de poser ; elle n existe pas",
      wirkt_auch_auf: "buildGeld du Cockpit (`buildGeld(data,fin,{fuelwk`), le cout carburant de la semaine dans"
        + " PlanEdit et les chiffres Kraftstoff de FinanzenView",
      ruecknahme_von_hand: `effacer la cle « ${ziel.woche} » de state:fuelwk dans le magasin du monde joue`
        + " — geste de pupitre, aucun ecran ne le fait",
      nur_einmal: "une seule semaine par monde : le garde `mitKilometern` empeche le tour suivant d en consommer une autre",
    };

    const lauf = await wocheRechnen(page, ziel);
    if (!lauf.klick || !lauf.klick.ok) {
      //  LE CLIC N A PAS PORTE : rien n est parti, la declaration le dit.
      return { statut: "BLOCKED", lu: { ziel, klick: lauf.klick || null, nichts_geschrieben: true, saat_bleibt: null }, grund: lauf.grund };
    }
    const toasts = lauf.toasts || { alle: [], fehler: [], warnungen: [] };
    const schreib = lauf.schreib;
    const z = lauf.z;
    if (!z || !z.berechnet) {
      //  LE CLIC EST PARTI ET L ECRAN NE REDIT RIEN : la porte a pu ecrire
      //  quand meme. C est le chemin ou la declaration compte LE PLUS.
      return { statut: "FAIL", lu: { vorher: ziel, nachher: z, toasts: toasts.alle, schreib, saat_bleibt: saatBleibt, saat_ungewiss: true }, grund: lauf.grund };
    }
    const knopfWort = z.knopfRechnen ? z.knopfRechnen.text : "";
    //  POURQUOI CE MOTIF ALLEMAND EST LE SEUL QU ON S AUTORISE, ET SA PREUVE.
    //  Le toast vient de src/lib/geld.js, ancre `export async function
    //  calcFuelWeek`, derniere ligne : `toast&&toast(\`Kraftstoff ${...}: ...
    //  ${fails} ohne Route\`)`. C est un gabarit COMPOSE a l execution : le
    //  `toastText` de src/legacy/App.jsx le passe bien a `tt()`, mais tt() ne
    //  traduit que des cles du dictionnaire et rend tel quel ce qu il n y
    //  trouve pas. Verifie le 23.09 : aucune cle de src/i18n.auto.js ne
    //  contient « ohne Route » hormis « Strecke(n) ohne Route — km ggf.
    //  unvollständig », qui est le texte du RAPPORT WhatsApp, pas ce toast.
    //  Ces deux mots survivent donc aux six etages de langue.
    const toastRechnung = toasts.alle.find((t) => /Kraftstoff/i.test(t.text) && /km/.test(t.text));

    //  « 0.0 » N EST PAS « – », ET CE N EST PAS UNE MESURE.
    //  Quand le geocodeur ne rend AUCUNE route, `calcFuelWeek` ecrit un
    //  enregistrement a zero : les trois colonnes cessent d afficher « – » et
    //  la relecture dirait « berechnet ». L enregistrement est valide, mais il
    //  ne prouve pas la fonction que la fiche decrit (« calcul de route reelle
    //  … sur toutes les Schichten mit Auto »). On ne le peint pas en vert : ce
    //  n est pas l application qui a failli, c est la route qui manque.
    const ohneRoute = toastRechnung ? Number((/(\d+)\s+ohne Route/i.exec(toastRechnung.text) || [])[1] || 0) : 0;
    const einsaetze = Number(zahl(z.einsaetze) || 0);
    const alleOhneRoute = einsaetze > 0 && ohneRoute >= einsaetze;
    if (alleOhneRoute || (einsaetze > 0 && Number(zahl(z.km) || 0) === 0)) {
      return { statut: "BLOCKED",
        lu: { woche: z.woche, vorher: { km: ziel.km, liter: ziel.liter, kosten: ziel.kosten },
          nachher: { km: z.km, liter: z.liter, kosten: z.kosten, einsaetze: z.einsaetze },
          toast: toastRechnung ? toastRechnung.text : null, ohne_route: ohneRoute, schreibungen: schreib,
          saat_bleibt: saatBleibt },
        grund: `la semaine ${z.woche} a bien ete calculee mais AUCUNE route n a ete rendue`
          + ` (${ohneRoute}/${einsaetze || "?"} « ohne Route », km lu « ${z.km} ») :`
          + " l enregistrement vaut 0,0 km / 0,0 l / 0,00 € — le geocodeur ou les adresses de chantier manquent,"
          + " et un vert ici dirait que la route a ete calculee alors qu elle ne l a pas ete" };
    }

    return {
      statut: "PASS",
      lu: {
        woche: z.woche,
        //  MESURE, PAS LITTERAL. `neu_berechnet: true` etait ecrit en dur dans
        //  un rapport de preuve : vrai par construction (garde de
        //  `wocheRechnen`), mais un rapport ne doit porter que ce qui a ete LU.
        //  Le fait se lit a l ecran : les trois colonnes quittent « – » et le
        //  bouton passe de « berechnen » a « ↻ neu ».
        neu_berechnet: {
          spalten_vorher: { km: ziel.km, liter: ziel.liter, kosten: ziel.kosten },
          war_offen: !ziel.berechnet,
          ist_berechnet: !!z.berechnet,
        },
        vorher: { km: ziel.km, liter: ziel.liter, kosten: ziel.kosten, knopf: ziel.knopfRechnen ? ziel.knopfRechnen.text : "" },
        nachher: { km: z.km, liter: z.liter, kosten: z.kosten, einsaetze: z.einsaetze, knopf: knopfWort },
        // Le bouton dit « ↻ neu » des qu un enregistrement existe : c est la
        // seconde ecriture du meme fait, a cote des trois colonnes.
        knopf_wechselt: !!knopfWort && knopfWort !== (ziel.knopfRechnen ? ziel.knopfRechnen.text : ""),
        toast: toastRechnung ? toastRechnung.text : null,
        ohne_route: toastRechnung && /ohne Route/i.test(toastRechnung.text) ? toastRechnung.text : null,
        fehler_toasts: toasts.fehler.map((t) => t.text),
        schreibungen: schreib,
        //  CE QUE CE VERT LAISSE DANS LE MONDE. Un PASS n exempte pas de le
        //  dire : la semaine calculee reste, et personne ne peut la retirer
        //  depuis un ecran.
        saat_bleibt: saatBleibt,
      },
    };
  },

  // ----------------------------------------------------------
  //  S130 · Kraftstoff › Auswertung › 📲 WhatsApp-Bericht (Woche / Monat)
  //
  //  La seule sortie de l app vers le dehors. Le point 5 de l en-tete dit
  //  pourquoi `window.open` est ENREGISTRE plutot qu ouvert, et ce que cela
  //  prouve : le message relu est celui que l application vient de composer.
  //  Trois portes sont jouees, parce que la fiche les nomme toutes les trois :
  //  le « 📲 Bericht » d une ligne de semaine, le « WhatsApp Monats-Bericht »,
  //  et le repli « Kopieren » quand WhatsApp ne s ouvre pas. LES TROIS PESENT
  //  SUR LE VERDICT : le rapport du mois doit ouvrir une adresse (on lui
  //  choisit d abord un mois qui porte des chiffres, sinon `moBericht` rend
  //  null et le bouton ne peut qu avertir), et le « Kopieren » doit laisser
  //  son toast — le presse-papiers n etant pas lisible, c est son seul effet
  //  mesurable.
  //
  //  CE QUE LE SECOND TOUR A APPRIS (17.09). Le geste rendait BLOCKED « aucun
  //  mois du selecteur ne porte de semaine calculee » avec, sous les yeux, une
  //  semaine bel et bien calculee : « 12.10-18.10.26 ». Cette semaine-la est
  //  posterieure a l horloge de test (07.10) et ne porte aucun Einsatz
  //  « mit Auto » ; son releve vaut 0,0 km et son `proTag` est VIDE, si bien
  //  qu il ne compte dans aucun mois (`const monthSum=`, branche `if(pt)`
  //  sans aucun jour du mois : `treffer` reste faux). La recette avait
  //  donc a la fois rapporte une semaine qui ne mesure rien et exige un mois
  //  qu elle venait elle-meme de rendre impossible. Elle choisit desormais la
  //  derniere semaine CALCULEE QUI A ROULE, et, si aucune n existe, elle SEME
  //  la sienne en calculant une semaine encore ouverte qui porte des Einsatze
  //  — une case vide qu on remplit, jamais un releve qu on ecrase.
  // ----------------------------------------------------------
  "kraftstoff-whatsapp-bericht": async (page, o) => {
    const wo = await zurAuswertung(page, o, 1, "↔");
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const tabelleLesen = async () => {
      const r = await bisWahr(() => wochenLesen(page), (x) => !!x && x.da && x.anzahl > 0, 25);
      return r.wert && r.wert.anzahl ? r.wert : null;
    };
    let tab = await tabelleLesen();
    if (!tab) {
      return { statut: "BLOCKED", lu: null, grund: "le tableau des semaines est vide : aucune ligne ne porte le bouton « 📲 Bericht »" };
    }

    //  LA TRACE DE CE QUE CE GESTE FAIT AU MONDE — SUR TOUS LES CHEMINS.
    //  Depuis le 23.09, la reponse est « rien » : ce geste n ecrit plus nulle
    //  part (voir plus bas, il ne seme plus sa semaine). `spur` reste, et il
    //  le DIT sur chaque sortie plutot que de se taire : `geschrieben` a faux
    //  est une mesure, pas une absence de mesure. Il porte aussi la liste des
    //  semaines deja calculees, que le pupitre lit pour savoir ce que les
    //  tours d avant ont laisse.
    const spur = { geschrieben: false, semence: null, saat_bleibt: null, berechnete_wochen: [] };
    const spurAuffrischen = () => {
      spur.berechnete_wochen = tab.zeilen.filter((z) => z.berechnet)
        .map((z) => ({ woche: z.woche, einsaetze: z.einsaetze, km: z.km, kosten: z.kosten }));
    };
    const mitSpur = (lu) => ({ ...(lu || {}), spur });
    spurAuffrischen();
    /** Les semaines qui portent VRAIMENT des kilometres. Une semaine calculee a
     *  0,0 km (aucun Einsatz « mit Auto », ou aucune route rendue) fait un
     *  rapport de semaine qui passe tous les motifs sans rien mesurer, et elle
     *  ne compte dans aucun mois — voir `offeneMitAutos`. */
    const mitZahlen = (x) => mitKilometern(x.zeilen);

    //  24.09.2026 · SEQUENCE FINALE : dans la fenetre, la semaine chiffree
    //  qui manque se pose sur le moyeu (le meme geste que
    //  kraftstoff-auswertung-berechnen armee, restaure avec la photo A), puis
    //  le rapport se joue sur elle comme au dehors. Hors fenetre, la regle du
    //  23.09 ci-dessous reste entiere.
    const fensterW = fensterPruefen(page);
    if (fensterW.armiert && !mitZahlen(tab).length) {
      if (!fensterW.ok) return { statut: "BLOCKED", lu: mitSpur({ fenster: fensterW }), grund: `sequence finale : ${fensterW.grund}` };
      const w = await wocheMitKmImFenster(page, o, fensterW);
      if (!w.ok) return { statut: w.statut, lu: mitSpur(w.lu), grund: `semaine chiffree de la fenetre : ${w.grund}` };
      spur.geschrieben = true;
      spur.semence = { woche: w.zeile.woche, km: w.zeile.km, fenster: true, retour: "restauration de la photo A (state:fuelwk, app:stammdaten)" };
      const wo2 = await zurAuswertung(page, o, 1, "↔");
      if (!wo2.ok) return { statut: "BLOCKED", lu: mitSpur(wo2.lu || null), grund: wo2.grund };
      tab = await tabelleLesen();
      if (!tab) return { statut: "BLOCKED", lu: mitSpur(null), grund: "apres le calcul de la fenetre, le tableau des semaines ne se relit plus" };
      spurAuffrischen();
    }

    //  CE GESTE NE SEME PLUS RIEN, ET C EST LE CHANGEMENT DU 23.09.
    //
    //  Il lui faut une semaine CHIFFREE pour que le rapport ait quelque chose
    //  a dire (`moBericht` rend null sans elle : `if(!s.n)return null`). Quand
    //  il n en trouvait pas, il s en fabriquait une : il cliquait
    //  « berechnen » sur une semaine encore ouverte de la campagne. Cette
    //  semence etait posee EN CONNAISSANCE DE CAUSE — la recette ecrivait
    //  elle-meme, dans `warum_keine_ruecknahme`, que la porte de retour avait
    //  ete cherchee et qu elle n existait pas — puis le chemin continuait et
    //  pouvait finir en PASS.
    //
    //  DEUX RAISONS DE NE PLUS LE FAIRE, ET ELLES SE SUFFISENT CHACUNE.
    //  ① Ce n est pas l acte que la fiche mesure. La fiche demande le rapport
    //     WhatsApp ; calculer une semaine est la fiche VOISINE. Un geste ne
    //     fabrique pas sa precondition en jouant un autre acte sur le monde.
    //  ② L ecriture est irreversible : aucun ecran ne retire une entree de
    //     `state:fuelwk` (KraftstoffView n offre que « ↻ neu », qui REMPLACE,
    //     et FinanzenView que son `computeFuel`, qui AJOUTE), et ce releve
    //     pese ailleurs — `buildGeld(data,fin,{fuelwk` du Cockpit, le cout
    //     carburant de la semaine dans PlanEdit, les chiffres de FinanzenView.
    //     Une semaine de campagne brulee ne revient pas.
    //  La difference avec `kraftstoff-auswertung-berechnen`, qui ecrit le meme
    //  magasin et garde son PASS, tient en une phrase : la-bas, calculer EST
    //  l acte que la fiche demande de jouer.
    //
    //  CE QUI REMPLACE LA SEMENCE : un BLOCKED qui nomme sa precondition. Le
    //  geste savait deja l ecrire deux lignes plus bas, quand aucune semaine
    //  ouverte ne portait d Einsatz « mit Auto » ; il l ecrit maintenant dans
    //  les deux cas. Et il continue de distinguer les semaines DEJA brulees
    //  par un tour precedent (`verbrannteWochen`), pour que le pupitre sache
    //  ce qui traine dans le monde sans que la recette y ajoute quoi que ce
    //  soit.
    if (!mitZahlen(tab).length) {
      const verbrannt = verbrannteWochen(tab.zeilen);
      const offen = offeneMitAutos(tab.zeilen);
      const precondition = "PRECONDITION : une semaine de la campagne CALCULEE ET CHIFFREE (des kilometres, pas un"
        + " releve a 0,0 km). Elle se pose en deux temps, et aucun des deux n appartient a ce geste :"
        + " ① a la Planung, des Schichten « mit Auto » sur une semaine ouverte — profil dispo ou einsatzleiter,"
        + " case « mit Auto » de la Schicht ; ② puis le bouton « berechnen » de la ligne de cette semaine dans"
        + " Kraftstoff › Auswertung — profil kraftstoff, c est la fonction voisine du document"
        + " `kraftstoff-auswertung-berechnen`, dont c est precisement l acte mesure."
        + " CE GESTE NE LA POSE PLUS LUI-MEME : calculer une semaine ecrit `state:fuelwk[<semaine>]` et aucun ecran"
        + " ne retire cette entree (« ↻ neu » REMPLACE, `computeFuel` AJOUTE) ; elle pese ensuite sur le Cockpit"
        + " (`buildGeld(data,fin,{fuelwk`), sur PlanEdit et sur FinanzenView. Une semaine de campagne brulee pour"
        + " s ouvrir une porte est une destruction, pas une precondition.";
      if (verbrannt.length) {
        //  UN TOUR PRECEDENT A DEJA BRULE UNE SEMAINE : on le DIT, on ne
        //  recommence pas. Ce residu ne vient plus de ce geste, mais il est
        //  dans le monde et le pupitre doit le lire.
        return { statut: "BLOCKED",
          lu: mitSpur({ ausTourVorher: true,
            verbrannt: verbrannt.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze, km: z.km, kosten: z.kosten })),
            nicht_angefasst: "aucun clic : la recette n a rien ecrit a ce tour",
            rest_aus_tour_vorher: "ces semaines calculees a 0,0 km ont ete posees par un lancement precedent de ce lot,"
              + " avant la regle du 23.09 ; aucun ecran ne les retire, elles restent au pupitre" }),
          grund: `${verbranntGrund(verbrannt[verbrannt.length - 1])}. Sans semaine chiffree, moBericht rend null`
            + " (`if(!s.n)return null`) et le bouton du mois ne peut qu avertir (`Erst berechnen — keine Daten`). "
            + precondition };
      }
      return { statut: "BLOCKED",
        lu: mitSpur({
          zeilen: tab.zeilen.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze, km: z.km, berechnet: z.berechnet })),
          offene_mit_autos: offen.map((z) => ({ woche: z.woche, einsaetze: z.einsaetze })),
          nicht_angefasst: "aucun clic : la recette n a rien ecrit a ce tour",
        }),
        grund: "aucune semaine du tableau ne porte de kilometres : sans enregistrement chiffre, `moBericht` rend null"
          + " (`if(!s.n)return null`) et `sendWA` ne fait qu avertir (`Erst berechnen — keine Daten`)."
          + (offen.length
            ? ` ${offen.length} semaine(s) encore ouverte(s) portent des Einsatz « mit Auto » (`
              + offen.map((z) => `${z.woche} : ${z.einsaetze}`).join(" · ")
              + ") : il ne manque que leur calcul. "
            : " Aucune semaine encore ouverte ne porte d Einsatz « mit Auto ». ")
          + precondition };
    }
    const zahlreich = mitZahlen(tab);
    //  ON RAPPORTE LA SEMAINE QUI A ROULE, pas la derniere ligne du tableau :
    //  un rapport de 0,0 km satisfait tous les motifs (« 0.0 km », « 0,00 € »)
    //  sans rien prouver du message que la fiche decrit (km, litres, €,
    //  comparaison a la semaine precedente).
    const zeile = zahlreich[zahlreich.length - 1];

    await wodkaSetzen(page);
    try {
      // ① Le rapport de la SEMAINE.
      //  Ce clic n ecrit rien (`sendWA` ne fait qu ouvrir WhatsApp), mais il
      //  DECIDE de quelle semaine parle le message, et le verdict se joue
      //  ensuite sur `msgW.includes(zeile.woche)` : un rang qui a glisse
      //  rapporterait la voisine et rendrait un rouge parfaitement faux. On
      //  relit donc le tag dans le meme evaluate que le clic.
      const klick = await wochenKnopf(page, zeile.i, 1, zeile.woche);
      if (!klick.ok) return { statut: "BLOCKED", lu: mitSpur({ zeile, klick }), grund: `le bouton « 📲 Bericht » de la semaine ${zeile.woche} : ${klick.grund}` };
      const rufeW = await bisWahr(() => wodkaLesen(page), (x) => Array.isArray(x) && x.length > 0, 12);
      const toastsW = await toastsSammeln(page, 3);
      if (!rufeW.ok) {
        return { statut: "FAIL", lu: mitSpur({ zeile, toasts: toastsW.alle }),
          grund: "« 📲 Bericht » a ete clique et aucune adresse n a ete ouverte (window.open jamais appele)"
            + (toastsW.warnungen.length ? ` — l ecran a rendu : ${toastsW.warnungen.map((x) => x.text).join(" / ")}` : "") };
      }
      const urlW = rufeW.wert[0].url;
      const msgW = waTextVon(urlW);
      //  LES MARQUES DU RAPPORT DE SEMAINE.
      //  Aucune ne cite un mot allemand : tout le message passe par `tt()`
      //  depuis Q23, SAUF le nom de la maison, « KW », « km », « l », « % » et
      //  les chiffres — les termes que le garde i18n laisse tels quels. On ne
      //  pese donc QUE ces invariants, et le lot reste juste quel que soit
      //  l etage de langue du profil qui le joue.
      const kostenZahl = zahl(zeile.kosten);
      const wochenMarken = {
        haus: /JOSAN-BAHNBETRIEB/.test(msgW),
        kw: /\bKW \d{2}\b/.test(msgW),
        km: /\d+[.,]\d+ km/.test(msgW),
        liter: /\d+[.,]\d+ l\b/.test(msgW),
        wa: /^https:\/\/wa\.me\//.test(urlW),
        monatszeile: /📅/.test(msgW),
        //  Le tag de la semaine, maintenant qu il se lit sans son etiquette
        //  d anomalie (voir `wochenLesen`) : l ecran du tableau contre l ecran
        //  du message, sur la MEME piece.
        woche: msgW.includes(zeile.woche),
        //  Le montant relu dans la cellule « Kosten » de la meme ligne, au
        //  format d `euro()` et quel que soit le blanc devant le € — c est le
        //  recoupement ecran contre ecran qui coute le moins et prouve le plus.
        //  Il n a de sens que si la cellule porte un nombre : la semaine
        //  choisie a roule, mais on ne pese jamais un « 0,00 € » par defaut.
        betrag: kostenZahl != null && kostenZahl > 0 ? hatBetrag(msgW, kostenZahl) : null,
      };

      // ② Le rapport du MOIS.
      //    ON CHOISIT D ABORD UN MOIS QUI A DE QUOI RAPPORTER. `moBericht(mk)`
      //    rend `null` quand aucune semaine de ce mois n est calculee, et
      //    `sendWA(null)` se contente alors d un toast d avertissement : le
      //    bouton serait clique, rien ne s ouvrirait, et ce ne serait pas un
      //    defaut. Le mois qui porte des chiffres se reconnait sans traduction :
      //    la section « M » rend ses `.kpi` au lieu du bloc vide.
      await ev(page, () => { if (window.__beKs3Wa) window.__beKs3Wa.rufe.length = 0; });
      const monatSek = await sekLesen(page, "M");
      // AUDIT DU 08.10.2026 (lot 1) : le mois de la section « M » est une
      // JosanWahl (clause 459) ; ses lignes se lisent feuille ouverte, le
      // choix se fait par RANG et se relit sur le bouton.
      const M_WAHL = { innerhalb: { sel: "section.sec", textSel: ".sec-n", text: "M" }, index: 0 };
      const monatsWahl = await (async () => {
        let liste = await ev(page, () => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sek = [...document.querySelectorAll("section.sec")]
            .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
          const sel = sek ? sek.querySelector("select.inp") : null;
          if (!sel) return sek && sek.querySelector(".jw-knopf") ? { hauswahl: true, aktuell: n((sek.querySelector(".jw-knopf .jw-wert") || {}).innerText) } : null;
          return { anzahl: sel.options.length, gewaehlt: sel.selectedIndex, labels: [...sel.options].map((x) => n(x.text)) };
        });
        if (liste && liste.hauswahl) {
          const o = await wahlOptionenLesen(page, M_WAHL);
          const labels = o.ok ? o.optionen.map((x) => x.text) : [];
          liste = { hauswahl: true, anzahl: labels.length, gewaehlt: labels.indexOf(liste.aktuell), labels };
        }
        if (!liste || !liste.anzahl) return { ok: false, grund: "la section « M » ne rend pas le selecteur de mois", liste };
        const kpiDa = async () => {
          const b = await budgetLesen(page);
          return !!(b && (b.kpis || []).length);
        };
        if (await kpiDa()) {
          return { ok: true, monat: liste.labels[liste.gewaehlt] || "", gewechselt: false, monate: liste.anzahl };
        }
        for (let i = liste.anzahl - 1; i >= 0; i--) {
          if (i === liste.gewaehlt) continue;
          if (liste.hauswahl) {
            const r = await waehlen(page, null, M_WAHL, i, { marke: "ks-monat" });
            if (!r.ok) continue;
            await warten(700);
            if (await kpiDa()) return { ok: true, monat: liste.labels[i] || "", gewechselt: true, monate: liste.anzahl };
            continue;
          }
          await ev(page, (k) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const sek = [...document.querySelectorAll("section.sec")]
              .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
            const sel = sek ? sek.querySelector("select.inp") : null;
            if (!sel) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
            setter.call(sel, sel.options[k].value);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, i);
          await warten(700);
          if (await kpiDa()) return { ok: true, monat: liste.labels[i] || "", gewechselt: true, monate: liste.anzahl };
        }
        return { ok: false, grund: "aucun mois du selecteur ne porte de semaine calculee", liste };
      })();
      if (!monatsWahl.ok) {
        //  CE BLOCKED A CHANGE DE SENS. Tant que la recette choisissait la
        //  DERNIERE ligne du tableau, il disait seulement qu elle avait
        //  calcule une semaine vide. Maintenant que la semaine rapportee est
        //  TROUVEE dans le monde et qu elle a roule, un selecteur toujours
        //  vide voudrait dire que l ecran contredit son propre tableau : on le
        //  dit avec les chiffres sous les yeux, pour que le pupitre puisse
        //  trancher sans rejouer.
        return { statut: "BLOCKED",
          lu: mitSpur({ woche: { zeile: zeile.woche, km: zeile.km, marken: wochenMarken }, monatsWahl }),
          grund: `le rapport du MOIS n est pas jouable : ${monatsWahl.grund}`
            + ` — alors que la semaine « ${zeile.woche} » porte ${zeile.km} km dans le meme tableau ;`
            + " sans mois calcule, moBericht rend null (`if(!s.n)return null`) et le bouton ne peut qu avertir"
            + " (`Erst berechnen — keine Daten`)" };
      }
      const klickM = await ev(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
        if (!sek) return { ok: false, grund: "aucune section.sec « M » (MONATS-BERICHT AN DIE CHEFIN)" };
        const b = sek.querySelector("button.btn-wa");
        if (!b || b.matches(":disabled")) return { ok: false, grund: "le bouton « WhatsApp Monats-Bericht » (button.btn-wa) est absent ou inerte" };
        const sel = sek.querySelector("select.inp");
        const jw = sel ? null : sek.querySelector(".jw-knopf .jw-wert");   // audit lot 1
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, monat: sel ? n((sel.options[sel.selectedIndex] || {}).text) : (jw ? n(jw.innerText) : ""), monate: sel ? sel.options.length : null };
      });
      let monat = { versucht: klickM };
      if (klickM.ok) {
        const rufeM = await bisWahr(() => wodkaLesen(page), (x) => Array.isArray(x) && x.length > 0, 12);
        const toastsM = await toastsSammeln(page, 3);
        const urlM = rufeM.ok ? rufeM.wert[0].url : "";
        const msgM = waTextVon(urlM);
        monat = {
          versucht: klickM, geoeffnet: rufeM.ok,
          marken: {
            haus: /JOSAN-BAHNBETRIEB/.test(msgM),
            summe: /\*/.test(msgM) && /KW \d{2}/.test(msgM),
            wa: /^https:\/\/wa\.me\//.test(urlM),
          },
          auszug: msgM.slice(0, 320),
          warnungen: toastsM.warnungen.map((x) => x.text),
          toasts: toastsM.alle.map((x) => `${x.typ}|${x.text}`),
        };
      }

      // ③ Le repli « Kopieren » : il ne passe pas par window.open, son effet
      //    est le toast « Bericht kopiert » (le presse-papiers du navigateur
      //    n est pas lisible sans permission, et ce n est pas la preuve).
      const klickK = await ev(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
        const b = sek ? [...sek.querySelectorAll(".fin-form button.btn-ghost")][0] : null;
        if (!b || b.matches(":disabled")) return { ok: false, grund: "le bouton de repli « Kopieren » est absent ou inerte" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText) };
      });
      const toastsK = klickK.ok ? await toastsSammeln(page, 6) : { alle: [], warnungen: [], fehler: [] };
      //  Un toast encore a l ecran depuis le geste d avant ne prouve rien de
      //  CE clic : on ne garde que ce qui n avait pas deja ete vu.
      const schonGesehen = new Set([
        ...toastsW.alle.map((x) => `${x.typ}|${x.text}`),
        ...((monat && monat.toasts) || []),
      ]);
      const neueToastsK = toastsK.alle.filter((x) => !schonGesehen.has(`${x.typ}|${x.text}`));

      //  CE QUI PESE, ET POURQUOI CHAQUE MARQUE Y EST ENTREE.
      //  Le verdict ne tenait qu a `wa`, `haus`, `kw`, `km` : le montant, les
      //  litres, la ligne du mois et le tag etaient calcules puis JETES. Sur
      //  une semaine a 0,0 km, `km` valait deja vrai — le motif `\d+[.,]\d+ km`
      //  avale « 0.0 km ». Maintenant que la semaine choisie a roule, chacune
      //  de ces marques est un fait de l ecran a recouper, et pas une opinion :
      //  `betrag` relit la cellule « Kosten » de la meme ligne, `liter` la
      //  ligne « ⛽ … l » que le gabarit ecrit toujours, `monatszeile` la ligne
      //  « 📅 » que Q23 a rendue obligatoire (les trois branches de
      //  `monatsZeile` en posent une), `woche` le tag du tableau.
      //  `betrag` vaut `null` quand la cellule ne porte pas de nombre : on ne
      //  pese pas ce qu on n a pas lu, et on ne l appelle pas vrai non plus.
      const mussStimmen = ["wa", "haus", "kw", "km", "liter", "monatszeile", "woche"];
      const fehlende = mussStimmen.filter((k) => !wochenMarken[k]);
      if (wochenMarken.betrag === false) fehlende.push("betrag");
      const wochenOk = !fehlende.length;
      if (!wochenOk) {
        return { statut: "FAIL",
          lu: mitSpur({ url_anfang: urlW.slice(0, 60), nachricht: msgW.slice(0, 400), marken: wochenMarken,
            fehlende, kosten_im_tableau: zeile.kosten, km_im_tableau: zeile.km, monat }),
          grund: `l adresse ouverte par « 📲 Bericht » de la semaine ${zeile.woche} ne porte pas le message attendu ;`
            + ` marques absentes : ${fehlende.join(", ")} — lu : ${JSON.stringify(wochenMarken)}`
            + (fehlende.includes("betrag")
              ? ` (la cellule « Kosten » de la ligne dit « ${zeile.kosten} » et le message ne le reprend pas)` : "") };
      }
      //  LES TROIS PORTES SONT JOUEES : LES TROIS PESENT.
      //  Le verdict ne tenait qu a la semaine. Un mois qui n ouvre rien — le
      //  cas ou `sendWA` se contente d un toast — et un « Kopieren » muet
      //  laissaient le vert intact, alors que ce sont les deux sorties que la
      //  Chefin recoit vraiment.
      if (!klickM.ok) {
        return { statut: "FAIL", lu: mitSpur({ woche: { zeile: zeile.woche, marken: wochenMarken }, monat, monatsWahl }),
          grund: `le bouton « WhatsApp Monats-Bericht » n a pas pu etre joue : ${klickM.grund}` };
      }
      if (!monat.geoeffnet) {
        return { statut: "FAIL", lu: mitSpur({ woche: { zeile: zeile.woche, marken: wochenMarken }, monat, monatsWahl }),
          grund: `le bouton « WhatsApp Monats-Bericht » a ete clique sur un mois qui porte des chiffres (${monatsWahl.monat})`
            + " et AUCUNE adresse n a ete ouverte (window.open jamais appele)"
            + (monat.warnungen && monat.warnungen.length ? ` — l ecran a dit : ${monat.warnungen.join(" / ")}` : "") };
      }
      if (!monat.marken.wa || !monat.marken.haus) {
        return { statut: "FAIL", lu: mitSpur({ monat, monatsWahl }),
          grund: "l adresse ouverte par le rapport du mois ne porte pas le message attendu (wa.me, en-tete de la maison) : "
            + JSON.stringify(monat.marken) };
      }
      if (!klickK.ok) {
        return { statut: "FAIL", lu: mitSpur({ woche: { zeile: zeile.woche, marken: wochenMarken }, monat, kopieren: { versucht: klickK } }),
          grund: `le repli « Kopieren » de la section « M » n a pas pu etre joue : ${klickK.grund}` };
      }
      if (!neueToastsK.length) {
        //  Le presse-papiers n est pas lisible sans permission : le SEUL effet
        //  mesurable de ce bouton est son toast (« Bericht kopiert », ou
        //  l avertissement « Erst Wochen berechnen »). Aucun toast NOUVEAU = le
        //  bouton n a rien fait et ne l a pas dit.
        return { statut: "FAIL",
          lu: mitSpur({ woche: { zeile: zeile.woche, marken: wochenMarken }, monat,
            kopieren: { versucht: klickK, toasts: toastsK.alle.map((x) => x.text), schon_gesehen: [...schonGesehen] } }),
          grund: "le repli « Kopieren » a ete clique et l ecran n a rendu AUCUN toast nouveau en 6 s :"
            + " ni « Bericht kopiert », ni l avertissement — rien ne dit que le rapport est parti quelque part" };
      }
      return {
        statut: "PASS",
        lu: mitSpur({
          window_open_aufgezeichnet: true,
          warum: "un onglet wa.me ouvert emmenerait la session hors de la maison ; l enregistreur garde l adresse et le message, puis rend null",
          woche: {
            zeile: zeile.woche, km_im_tableau: zeile.km, kosten_im_tableau: zeile.kosten,
            url_anfang: urlW.slice(0, 48), marken: wochenMarken,
            nachricht: msgW.slice(0, 400),
            gewaehlt_weil: "derniere semaine CALCULEE qui porte des kilometres (une semaine a 0,0 km ne prouve rien)",
          },
          monat: { ...monat, sektion: monatSek ? monatSek.titel : null, wahl: monatsWahl },
          kopieren: { versucht: klickK, toasts: toastsK.alle.map((x) => x.text), neue_toasts: neueToastsK.map((x) => x.text) },
          nichts_gesendet: "waLink ne fait qu ouvrir WhatsApp avec le texte pre-rempli ; rien ne part de l app",
        }),
      };
    } catch (e) {
      //  UNE EXCEPTION NE DOIT PAS EMPORTER LA DECLARATION.
      //  Le geste n ecrit plus rien depuis le 23.09, mais il pose un
      //  enregistreur sur `window.open` : une erreur qui remonterait au
      //  lanceur laisserait la page avec cet enregistreur en place, et la
      //  recette suivante mesurerait un faux. Le `finally` le retire ; ce
      //  `catch` existe pour que le pupitre lise OU le chemin s est rompu.
      return { statut: "FAIL", lu: mitSpur({ abbruch: String((e && e.message) || e) }),
        grund: `la recette s est interrompue : ${String((e && e.message) || e)}`
          + " — rien n a ete ecrit dans le monde par ce geste (il ne seme plus : voir `lu.spur.geschrieben`)" };
    } finally {
      await wodkaLoesen(page).catch(() => null);
    }
  },

  // ----------------------------------------------------------
  //  S130 · Kraftstoff › Auswertung › Adressen & Budget (Parameter)
  //
  //  Les deux seuls reglages que le profil Kraftstoff touche directement
  //  (canParam = master / chefin / kraftstoff). Le geste les pose TOUS LES
  //  DEUX, les relit APRES UN RECHARGEMENT de la page — une valeur qui ne
  //  survit pas au rechargement n a jamais quitte l ecran — puis remet ce
  //  qu il a trouve (point 6 de l en-tete).
  //
  //  La verification OpenStreetMap (« ✓ geprüft » / « ⚠ nicht gefunden ») est
  //  jouee elle aussi : c est la troisieme promesse de la fiche, et elle ne
  //  bloque jamais, elle DIT seulement ce qu elle sait.
  // ----------------------------------------------------------
  "kraftstoff-parametres": async (page, o) => {
    //  CE GESTE ECRIT DEUX PARAMETRES DE LA CAMPAGNE, ET IL LES REMET.
    //  `sd.baustellenAdr[nom]` nourrit l estimation km de TOUTES les Anfragen,
    //  `sd.fuelBudget` la barre « X % verbraucht » du rapport mensuel : ce sont
    //  des objets TROUVES dans le monde, pas des pieces fabriquees par la
    //  recette. La preuve exige l ecriture (une valeur qui ne survit pas au
    //  rechargement n a jamais quitte l ecran), l ordre du 13.09 exige que rien
    //  ne se perde. Les deux ne tiennent ensemble que si la remise joue sur
    //  TOUS les chemins de sortie — d ou le `finally`, et non une remise
    //  suspendue a la reussite de la derniere navigation. Ce que la remise ne
    //  parvient pas a reposer INTERDIT le vert et se lit en toutes lettres.
    const stand = { adresse: null, budget: null };
    let ergebnis = null;
    let zurueck = { adresse: null, budget: null };
    try {
      ergebnis = await parameterSpielen(page, o, stand);
    } catch (e) {
      ergebnis = { statut: "FAIL", lu: null, grund: `la recette s est interrompue : ${String((e && e.message) || e)}` };
    } finally {
      try { zurueck = await parameterZurueck(page, o, stand); } catch (e) {
        zurueck = { adresse: null, budget: null, fehler: String((e && e.message) || e) };
      }
    }
    const offen = zurueckOffen(stand, zurueck);
    const lu = {
      ...(ergebnis.lu || {}),
      geschrieben: stand,
      zurueckgestellt: zurueck,
      nicht_zurueckgestellt: offen,
    };
    if (offen.length) {
      //  UNE REMISE RATEE EST UN FAIL, PAS UN BLOCKED (regle 1).
      //  BLOCKED veut dire « l ecran n offre pas le geste » ; il se lirait au
      //  pupitre comme une fonction non mesurable. Or la fonction A ETE
      //  mesuree — c est la MAISON qui reste sale. Le motif nomme la valeur a
      //  remettre, le chantier, et ce que l ecran rend aujourd hui, pour que
      //  la reparation se fasse sans relire le code. Ces deux parametres sont
      //  des objets TROUVES dans le monde, jamais des pieces fabriquees par le
      //  lot : la nuance qui excuse un objet d essai laisse ne s applique pas.
      //  Et c est FAIL quel qu ait ete le verdict du geste : `offen` n est
      //  jamais peuple sans qu une ecriture ait eu lieu, donc meme un BLOCKED
      //  en cours de route laisse ici une maison sale.
      return {
        statut: "FAIL",
        lu,
        grund: [ergebnis.grund,
          `LA MAISON N EST PAS DANS L ETAT TROUVE — ${offen.join(" · ")}`
          + " (ordre du 13.09 : ces valeurs RESTENT a remettre par le pupitre, a la main :"
          + " Kraftstoff › Auswertung › onglet « 📍 » pour l adresse du chantier nomme,"
          + " onglet « Verlauf & Bericht » › section « M » › champ « Monats-Budget € » pour le budget)"]
          .filter(Boolean).join(" — "),
      };
    }
    return { statut: ergebnis.statut, lu, grund: ergebnis.grund || "" };
  },


  // ----------------------------------------------------------
  //  S131 · Baustellen-Postfach › 📎 Tankbeleg hochladen (depot direct)
  //
  //  Le seul geste d ECRITURE que le Postfach ouvre au profil Kraftstoff :
  //  DARF_TANK le nomme, DARF_LN, DARF_RECH et DARF_FOTO l excluent. Le
  //  panneau ne lui rend donc qu UN mode (« ⛽ Tankbeleg »), et c est une
  //  preuve en soi : on la relit.
  //
  //  IL NE SE JOUE PAS, ET IL DIT POURQUOI. Ce que le depot ecrit n est pas
  //  une piece d essai : c est un Beleg neuf et une attribution neuve, donc
  //  42,50 € qui entrent dans les Kosten Kraftstoff d un chantier VT2609. Et
  //  il n y a rien a deposer : le depot naît d un FICHIER (`addTankbeleg`
  //  ouvre par `if (!file) return;`) et ce lot n en fabrique plus. Le bloc
  //  « LA SCENE DU POSTFACH SE LIT » dit le reste, et corrige au passage ce
  //  que ce commentaire affirmait de faux jusqu au 23.09 : la porte de retour
  //  n est PAS morte, elle n a simplement jamais ete jouee a l ecran ici.
  //  BLOCKED avant le premier clic, et le motif nomme (a) ce qui serait ecrit,
  //  (a bis) ce que le retrait reprendrait et laisserait, (b) la precondition,
  //  (c) qui decide.
  //
  //  CE N EST PAS UN ECHEC DE LA MESURE, C EST SON RESULTAT. Le dire est plus
  //  utile qu un vert paye par de l argent laisse sur un chantier reel.
  // ----------------------------------------------------------
  "kraftstoff-postfach-hochladen": async (page, o) => {
    //  24.09.2026 · SEQUENCE FINALE : le depot se joue POUR DE VRAI sur le
    //  dossier du Probekasten BE-EL2 (fichier temoin fabrique ici, dans le
    //  dossier temporaire du systeme), et le point 7 de l en-tete tombe
    //  dans la fenetre seulement : la photo A rend state:fuelreq,
    //  state:tankbelegzuordnung et state:fileindex, et le binaire ne apres
    //  elle est ote par la restauration.
    const fensterP = fensterPruefen(page);
    if (fensterP.armiert) {
      if (!fensterP.ok) return { statut: "BLOCKED", lu: { fenster: fensterP }, grund: `sequence finale : ${fensterP.grund}` };
      return postfachHochladenImFenster(page, o, fensterP);
    }
    const lage = await postfachLage(page, o);
    if (lage.hindernis) return { statut: "BLOCKED", lu: lage.lu, grund: lage.hindernis };
    return { statut: "BLOCKED", lu: lage.lu,
      grund: postfachMotif(lage,
        "LE DEPOT N EST PAS JOUE : l ecran l offre (le mode « ⛽ Tankbeleg » et le 🗑 des lignes sont rendus),"
        + " mais ce lot n a plus de fichier temoin a envoyer, et ce qu il poserait est de l argent sur un"
        + " chantier de la campagne dont la reprise n a jamais ete mesuree a l ecran.") };
  },

  // ----------------------------------------------------------
  //  S131 · Baustellen-Postfach › 🗑 Tankbeleg entfernen
  //
  //  La fiche decrit DEUX cas, et AUCUN DES DEUX ne se joue.
  //
  //  ① LE BELEG DIREKT. Pour le retirer sans toucher a la campagne, il
  //     faudrait d abord en deposer un a soi — et c est precisement ce que le
  //     geste voisin ne peut plus faire : il n a plus de fichier a envoyer, et
  //     ce qu il poserait laisserait de toute facon un residu permanent dans
  //     la corbeille (`geloescht:true` et le Beleg garde, n°430). Jouer le
  //     retrait reviendrait donc a fabriquer d abord ce residu pour avoir de
  //     quoi cliquer. QUANT AU RETRAIT LUI-MEME, il n est PAS casse : ce
  //     commentaire a accuse `delTankbeleg` de perdre son motif jusqu au
  //     23.09, et la relecture de src/ le dement (voir le bloc « LA SCENE DU
  //     POSTFACH SE LIT »). Il n a simplement jamais ete joue a l ecran ici.
  //  ② LE BELEG D UNE ANFRAGE DU MITARBEITER (seule la Zuordnung est levee).
  //     C est une piece de la campagne : la detacher retire de l argent que
  //     l oracle attend, et la REPOSER ecrirait une attribution NEUVE (ts du
  //     jour, note et herkunftFelder de la sonde) — un remplacement de sa
  //     memoire, pas un retour. La regle du 23.09 l interdit, et l ordre du
  //     13.09 (« ne pas effacer les donnees de test ») disait deja non.
  //
  //  Ce qui se mesure quand meme, et qui vaut d etre ecrit : le droit EST
  //  ouvert (le 🗑 est rendu sur les lignes du dossier) et l ecran propose
  //  bien le geste. Ce qui manque n est ni le droit ni la porte : c est une
  //  piece a soi sur laquelle jouer, et la mesure de cette porte a l ecran.
  // ----------------------------------------------------------
  "kraftstoff-postfach-entfernen": async (page, o) => {
    //  24.09.2026 · SEQUENCE FINALE : le 🗑 se joue sur la piece deposee par
    //  kraftstoff-postfach-hochladen dans CETTE fenetre (carnet
    //  schluss_be.ks3_postfach), et sur elle seule.
    const fensterE = fensterPruefen(page);
    if (fensterE.armiert) {
      if (!fensterE.ok) return { statut: "BLOCKED", lu: { fenster: fensterE }, grund: `sequence finale : ${fensterE.grund}` };
      return postfachEntfernenImFenster(page, o, fensterE);
    }
    const lage = await postfachLage(page, o);
    if (lage.hindernis) return { statut: "BLOCKED", lu: lage.lu, grund: lage.hindernis };
    const lu = {
      ...lage.lu,
      zweite_variante: "le Beleg issu d une Anfrage du Mitarbeiter (seule la Zuordnung levee) n est pas joue non plus :"
        + " c est une piece de la campagne, et la reposer ecrirait une attribution NEUVE (ts du jour, note et"
        + " herkunftFelder de la sonde) au lieu de rendre celle qui existait",
    };
    return { statut: "BLOCKED", lu,
      grund: postfachMotif(lage,
        "LE RETRAIT N EST PAS JOUE. Sur une piece de la campagne il est interdit (voir `lu.zweite_variante`) ;"
        + " sur une piece a soi il faudrait d abord la deposer, et le depot n a plus de fichier a envoyer.") };
  },

  // ----------------------------------------------------------
  //  S131 · Fuhrpark (onze ecrans, dont Kfz-Kosten) — Nur-Lesen
  //
  //  Wortlaut 24.07 (23) : « le kraftstoff manager doit avoir completement
  //  acces au fuhrpark en mode lesen uniquement nur ». Deux faits a prouver, et
  //  ils ne se prouvent pas au meme endroit :
  //   ① les ONZE ecrans sont ATTEINTS (la lecture est complete, pas partielle) ;
  //   ② rien n y est ecrivable — et cela se lit sur `fieldset[disabled]`, sur
  //      le bandeau « 👁 » et sur `:disabled` des controles, JAMAIS sur
  //      l attribut `disabled` que le fieldset ne pose pas (point 4 de
  //      l en-tete). LES TROIS SONT DES CRITERES : un ecran sans bandeau rougit,
  //      et un ecran dont un controle repond encore DANS l enveloppe du module
  //      rougit aussi — c est ainsi qu on voit une commande sortie du fieldset.
  //      Le perimetre juge est cette enveloppe (le div qui porte le bandeau et
  //      le fieldset), jamais la page entiere : la barre de la maison vit
  //      dehors et ses boutons ont le droit de repondre.
  //      Sur Kfz-Kosten, le bouton « ＋ Kfz-Kosten » est visible :
  //      on le CLIQUE, et on prouve qu il ne se passe rien — ni formulaire, ni
  //      boite de confirmation. C est la mesure de l EFFET, pas du clic.
  //      ET L EFFET EST UNE DIFFERENCE : depuis le 23.09 une boite au motif
  //      vide reste posee, donc la scene est lue AVANT le clic (formulaire et
  //      boite). Ce qui etait deja la n est pas impute a ce geste, et ce que
  //      ce geste ouvre est referme avant de rendre la main — sans quoi le
  //      voile `.modal-bg` ferait rougir tout ce qui joue ensuite.
  // ----------------------------------------------------------
  "kraftstoff-fuhrpark-lecture": async (page, o) => {
    const ECRANS = [
      ["Fahrzeugliste", "fzliste"],
      ["Auto ↔ Mitarbeiter", "fzzuord"],
      ["Übergabe-Protokolle", "fzprotokoll"],
      ["Fahrzeugpostfach", "fzpostfach"],
      ["Führerscheine", "fzfuehrerschein"],
      ["ADAC", "fzadac"],
      ["TÜV & Wartung", "fzwartung"],
      ["Ereignisse", "fzereignis"],
      ["Fahrten je Fahrzeug", "fzfahrten"],
      ["Versicherung", "fzversicherung"],
      ["Kfz-Kosten", "fzkosten"],
    ];
    const gesehen = [];
    for (const [eintrag, vue] of ECRANS) {
      const nav = await naviZu(page, o, "FUHRPARK", eintrag, { vue });
      if (!nav.ok) { gesehen.push({ eintrag, vue, erreicht: false, grund: nav.grund || "?" }); continue; }
      const lu = await bisWahr(() => fuhrparkLesen(page), (x) => !!x && (x.fieldset || x.steuerung > 0), 25);
      gesehen.push({
        eintrag, vue, erreicht: true,
        bandeau: lu.wert ? lu.wert.bandeau : null,
        fieldset: !!(lu.wert && lu.wert.fieldset),
        steuerung: lu.wert ? lu.wert.steuerung : null,
        inert: lu.wert ? lu.wert.inert : null,
        attributDisabled: lu.wert ? lu.wert.attributDisabled : null,
        bereichSteuerung: lu.wert ? lu.wert.bereichSteuerung : null,
        bereichInert: lu.wert ? lu.wert.bereichInert : null,
        bereichWach: lu.wert ? lu.wert.bereichWach : null,
        sektionen: lu.wert ? lu.wert.sektionen : null,
        zeilen: lu.wert ? lu.wert.zeilen : null,
      });
      await warten(250);
    }
    const erreicht = gesehen.filter((x) => x.erreicht);
    const fehlend = gesehen.filter((x) => !x.erreicht);
    if (fehlend.length) {
      return { statut: "BLOCKED", lu: { gesehen },
        grund: `${fehlend.length} ecran(s) du groupe FUHRPARK ne sont pas atteints : ${fehlend.map((x) => `${x.eintrag} (${x.grund})`).join(" · ")}` };
    }
    const ohneBandeau = erreicht.filter((x) => !x.bandeau);
    const ohneFieldset = erreicht.filter((x) => !x.fieldset);
    if (ohneFieldset.length) {
      return { statut: "FAIL", lu: { gesehen },
        grund: `${ohneFieldset.length} ecran(s) du Fuhrpark ne sont PAS enveloppes dans <fieldset disabled> : ${ohneFieldset.map((x) => x.eintrag).join(", ")}`
          + " — le profil pourrait y ecrire alors que la regle le lui refuse" };
    }
    //  LA PRESENCE DU FIELDSET NE PROUVE PAS QU IL COUVRE TOUT.
    //  `bereichInert` etait compte puis jete : un ecran dont une commande vit
    //  DANS l enveloppe du module mais HORS du fieldset repondait encore, et
    //  rien ne rougissait. C est le second des deux faits que l en-tete promet.
    const teilweise = erreicht.filter((x) => (x.bereichSteuerung || 0) > 0 && x.bereichInert < x.bereichSteuerung);
    if (teilweise.length) {
      return { statut: "FAIL", lu: { gesehen },
        grund: `${teilweise.length} ecran(s) du Fuhrpark portent des controles qui repondent encore malgre le <fieldset disabled> : `
          + teilweise.map((x) => `${x.eintrag} ${x.bereichInert}/${x.bereichSteuerung}`).join(" · ")
          + " — le fieldset ne couvre pas tout ce que l enveloppe du module rend" };
    }
    //  Le bandeau « 👁 » est la TROISIEME etape de la fiche, pas une remarque :
    //  c est la seule phrase qui DIT a l homme pourquoi rien ne repond.
    if (ohneBandeau.length) {
      return { statut: "FAIL", lu: { gesehen },
        grund: `${ohneBandeau.length} ecran(s) du Fuhrpark ne portent pas le bandeau « 👁 Nur-Lese-Zugriff » : `
          + ohneBandeau.map((x) => x.eintrag).join(", ")
          + " — l ecran est inerte sans dire pourquoi" };
    }

    // ---- Kfz-Kosten : le bouton visible et pourtant inerte, mesure par l EFFET.
    const nav = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten", { vue: "fzkosten" });
    if (!nav.ok) return { statut: "BLOCKED", lu: { gesehen }, grund: `retour sur « Kfz-Kosten » : ${nav.grund || "?"}` };
    await warten(1200);
    const kosten = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = document.querySelector(".content") || document.body;
      const sek = [...c.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "💶");
      if (!sek) return null;
      const b = [...sek.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("＋"));
      return {
        titel: n((sek.querySelector(".sec-t") || {}).innerText),
        summen: [...sek.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((x) => n(x.innerText)).slice(0, 8),
        zeilen: sek.querySelectorAll("tbody tr").length,
        knopf: b ? {
          text: n(b.innerText),
          // La difference qui compte : l attribut n est PAS pose, l etat l est.
          attributDisabled: b.disabled === true,
          wirklichInert: b.matches(":disabled"),
          sichtbar: (() => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })(),
        } : null,
        formularVorher: !!sek.querySelector(".kf-item.blau"),
      };
    });
    if (!kosten || !kosten.knopf) {
      return { statut: "FAIL", lu: { gesehen, kosten },
        grund: "l ecran « KFZ-KOSTEN » ne rend pas le bouton « ＋ Kfz-Kosten » que la fiche decrit comme visible et grise" };
    }
    //  ------------------------------------------------------------------
    //  L ETAT D AVANT. SANS LUI, « LE CLIC A OUVERT » N EST PAS UNE MESURE.
    //
    //  Tout le verdict de ce geste tient a « rien ne s est ouvert ». Une
    //  ouverture ne se lit donc pas dans une PRESENCE, mais dans une
    //  DIFFERENCE — et depuis le 23.09 la difference est la seule lecture
    //  honnete : une boite au motif vide ne se ferme plus d elle-meme, si bien
    //  qu une boite posee par un geste voisin serait imputee a ce clic-ci et
    //  rougirait un Fuhrpark parfaitement inerte.
    //  Deux faits d avant, et ils se traitent differemment :
    //    · le FORMULAIRE deja rendu (`kosten.formularVorher`) est un fait de
    //      CET ecran : il rougit, mais avec sa vraie cause, pas avec le clic ;
    //    · une BOITE deja posee n appartient pas a ce lot. Son voile
    //      `.modal-bg` recevrait le clic a la place du bouton, et le geste ne
    //      mesurerait plus rien. On ne la ferme pas — « Abbrechen » annulerait
    //      le geste d un autre — on la NOMME, et on ne clique pas.
    //  ------------------------------------------------------------------
    if (kosten.formularVorher) {
      return { statut: "FAIL", lu: { gesehen, kosten },
        grund: "le formulaire de saisie (`.kf-item.blau`) de « KFZ-KOSTEN » est rendu AVANT tout clic :"
          + " l ecran du Fuhrpark n est pas en lecture seule pour ce profil. Rien n a ete clique ici" };
    }
    const frageVorKlick = await frageLesen(page);
    if (frageVorKlick) {
      return { statut: "BLOCKED", lu: { gesehen, kosten, frage_vor_klick: frageVorKlick },
        grund: `une boite de confirmation etait DEJA posee sur l ecran AVANT le clic (titre « ${frageVorKlick.titel} »,`
          + ` motif ${frageVorKlick.grundFeld ? (frageVorKlick.grundFeld.gefuellt ? "rempli" : "VIDE") : "non demande"},`
          + ` bouton primaire ${frageVorKlick.okFrei ? "ouvert" : `ferme : « ${frageVorKlick.okTitel || "?"} »`}) :`
          + " depuis le 23.09 une boite au motif vide ne se ferme plus d elle-meme, et son voile `.modal-bg` aurait recu le clic"
          + " a la place du bouton. Cette boite n est pas de ce lot : on ne la ferme pas, on la nomme. Le « ＋ Kfz-Kosten »"
          + " n a PAS ete clique, donc rien ne peut lui etre impute" };
    }
    // On CLIQUE quand meme, et on mesure que rien ne s ouvre.
    await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "💶");
      const b = sek ? [...sek.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("＋")) : null;
      if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    });
    await warten(1800);
    const nachKlick = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "💶");
      return {
        formular: !!(sek && sek.querySelector(".kf-item.blau")),
        speichern: !!(sek && [...sek.querySelectorAll("button")].some((b) => n(b.innerText) && b.classList.contains("btn-prim"))),
      };
    });
    const toasts = await toastsSammeln(page, 3);
    //  « RIEN NE S OUVRE » SE MESURE AUSSI HORS DE LA SECTION. Le formulaire se
    //  cherche dans la section « 💶 » ; une boite de confirmation, elle, se rend
    //  au-dessus de toute la page. Depuis le 23.09 elle reste ouverte tant que
    //  son motif est vide : une boite vue ici, alors qu il n y en avait AUCUNE
    //  juste avant (`frageVorKlick` est nul, sinon on n aurait pas clique),
    //  c est un ecran qui a repondu — donc un Fuhrpark qui n est pas inerte
    //  pour ce profil.
    const frageNachKlick = await frageLesen(page);
    //  ELLE EST A NOUS, DONC ON LA REFERME AVANT DE RENDRE LA MAIN. Un rouge
    //  qui abandonne une boite posee met un voile `.modal-bg` sur la page :
    //  tout ce qui joue ensuite echoue pour une raison qui n est pas la sienne,
    //  et un seul abandon peut condamner le reste du lot. On ferme par le
    //  bouton d abandon, sinon par Echap — jamais par le bouton primaire, qui
    //  validerait le geste. Le resultat de la fermeture est RAPPORTE : si la
    //  boite resiste, le pupitre doit le savoir.
    const frageGeschlossen = frageNachKlick ? await frageSchliessen(page) : null;
    const schliessWort = frageGeschlossen
      ? (frageGeschlossen.ok ? frageGeschlossen.wie : (frageGeschlossen.grund || "fermeture impossible"))
      : "aucune boite a refermer";
    if (nachKlick.formular) {
      return { statut: "FAIL", lu: { gesehen, kosten, nachKlick, frage: frageNachKlick, frage_geschlossen: frageGeschlossen },
        grund: "le clic sur « ＋ Kfz-Kosten » a OUVERT le formulaire de saisie (il n etait pas rendu avant le clic) :"
          + " l ecran du Fuhrpark n est pas inerte pour ce profil" };
    }
    if (frageNachKlick) {
      return { statut: "FAIL", lu: { gesehen, kosten, nachKlick, frage: frageNachKlick, frage_geschlossen: frageGeschlossen },
        grund: `le clic sur « ＋ Kfz-Kosten » a OUVERT une boite de confirmation (titre « ${frageNachKlick.titel} »)`
          + " alors qu aucune n etait posee juste avant ce clic : le bouton que la fiche decrit comme gris a bel et bien"
          + " repondu, l ecran du Fuhrpark n est pas inerte pour ce profil. Rien n a ete valide (ni motif saisi, ni bouton"
          + ` primaire clique) et la boite a ete refermee : ${schliessWort}` };
    }

    const parc = gesehen.find((x) => x.vue === "fzliste");
    return {
      statut: "PASS",
      lu: {
        ecrans: gesehen.length,
        atteints: erreicht.length,
        ohne_bandeau: ohneBandeau.map((x) => x.eintrag),
        bandeau: (erreicht.find((x) => x.bandeau) || {}).bandeau,
        //  MESURE, PAS LITTERAL : ces trois faits se recomptent sur `gesehen`
        //  au lieu d etre ecrits en dur. Ils sont vrais par construction (les
        //  gardes au-dessus rendent FAIL sinon), mais un rapport de preuve ne
        //  doit porter que ce qui a ete LU — un garde deplace un jour, et le
        //  litteral resterait vrai tout seul.
        fieldset_partout: erreicht.every((x) => x.fieldset),
        bandeau_partout: erreicht.every((x) => !!x.bandeau),
        alles_inert_im_bereich: erreicht.every((x) => !(x.bereichSteuerung > 0) || x.bereichInert === x.bereichSteuerung),
        parc: parc ? { sektionen: parc.sektionen, zeilen: parc.zeilen, controles: parc.steuerung, inertes: parc.inert } : null,
        kfz_kosten: {
          titel: kosten.titel, summen: kosten.summen, zeilen: kosten.zeilen,
          knopf: kosten.knopf,
          //  L AVANT ET L APRES, COTE A COTE : c est la DIFFERENCE qui est
          //  lue, pas la seule absence d apres. Sans la ligne « vor_klick »,
          //  un ecran nettoye par un geste voisin et un ecran reellement
          //  inerte rendraient le meme rapport.
          vor_klick_kein_formular: !kosten.formularVorher,
          vor_klick_keine_frage: !frageVorKlick,
          nach_klick_kein_formular: !nachKlick.formular,
          nach_klick_keine_frage: !frageNachKlick,
          frage_geschlossen: schliessWort,
          toasts: toasts.alle.map((t) => t.text),
        },
        detail: gesehen.map((x) => ({
          eintrag: x.eintrag, fieldset: x.fieldset,
          controles: x.steuerung, inertes: x.inert, attribut_disabled: x.attributDisabled,
          im_bereich: x.bereichSteuerung, im_bereich_inertes: x.bereichInert,
        })),
        keine_spur: "la fiche le dit : le Fuhrpark ne sait pas que Kraftstoff a regarde ; aucune cloche, aucun Verlauf, rien a relire ailleurs",
      },
    };
  },
};
