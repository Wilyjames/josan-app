// ============================================================
//  BLOC BE · kraftstoff · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S122  kraftstoff-annehmen  Leitstand › Anfragen › ✓ Annehmen
//   S122  kraftstoff-ablehnen  Leitstand › Anfragen › ✕ Ablehnen
//   S123  kraftstoff-wieder-oeffnen  Leitstand › Anfragen › ↩ Entscheidung zurücknehmen (rouvrir un refus)
//   S123  kraftstoff-freigabe-korrigieren  Leitstand › Anfragen › ✎ Freigegeben — Korrigieren
//   S124  kraftstoff-tankbeleg-pruefen  Leitstand › Belege & Konten › Prüfung (Eingabe behalten / OCR übernehmen / Korrigieren)
//   S124  kraftstoff-pruefung-wieder-oeffnen  Leitstand › Belege › ↩ Prüfung wieder öffnen
//   S125  kraftstoff-erinnern  Leitstand › Belege › 🔔 Erinnern
//   S125  kraftstoff-belegverlust  Leitstand › Belege › 🚫 Beleg verloren (Belegverlust erfassen)
//   S125  kraftstoff-belegverlust-zuruecknehmen  Leitstand › Belege › ↩ Belegverlust zurücknehmen
//   S126  kraftstoff-buchung-zuruecknehmen  Leitstand › Belege › ↩ Buchung zurücknehmen (dette « argent manquant » posée par erreur)
// ============================================================
//
//  UN SEUL ECRAN, DEUX BARRES D ONGLETS SUPERPOSEES, ET C EST LE PIEGE N° 1.
//
//  L entree « Kraftstoff » du menu rend `KraftstoffFuelView` (src/legacy/
//  App.jsx l.9691-9713), qui porte SA PROPRE barre `.seg2.wide` a deux
//  boutons : « ⛽ Leitstand (Anfragen & Belege) » et « 📊 Auswertung ».
//  DEDANS, `KraftstoffLeitstand` (l.70-82 de son fichier) rend une SECONDE
//  barre `.seg2.wide`, celle des cinq volets : ⛽ Anfragen · 🧾 Belege &
//  Konten · 🛠 Zuordnung · ↩ Rückzahlungen · Σ Bericht.
//
//  Viser `.seg2.wide button` attrape donc les DEUX barres, et
//  `document.querySelector(".seg2.wide button.on")` rend TOUJOURS le bouton
//  de la barre du dessus (« ⛽ Leitstand … »), jamais le volet courant. Une
//  recette qui lit l onglet actif par la conclut « l onglet 🧾 n est pas
//  devenu actif » alors qu il l est. Seule la barre INTERIEURE porte
//  `role="tablist"` et des boutons `role="tab"` avec `aria-selected` : c est
//  par la, et seulement par la, que ce lot choisit et verifie son volet.
//
//  CE QUI DISTINGUE UNE CARTE D UNE AUTRE, ET POURQUOI ON NE LIT PAS LE MOT.
//   · Le volet Anfragen rend une `AnfrageKarte` par demande. Son statut vit
//     dans la PREMIERE pastille de son en-tete (`.kf-item-h > .kf-chip`) et
//     la classe de couleur dit tout : orange = eingereicht, gruen =
//     angenommen, rot = abgelehnt, grau = abgeschlossen (logic.js#statusInfo
//     l.171-181). Le LIBELLE de la pastille passe par `tt()` : il change de
//     langue, la classe non. Les pastilles suivantes sont celles du score de
//     plausibilite et du TÜV : on ne lit jamais « la pastille », on lit LA
//     PREMIERE.
//   · Une carte du volet Anfragen se reconnait a ses deux montants cote a
//     cote (`.kf-lt-betraege`). Le bloc « Zusammen bearbeiten » du meme volet
//     rend lui aussi des `.kf-item` : sans ce filtre, on compte des groupes
//     pour des demandes.
//   · Le volet Belege rend une `TransaktionsKarte` par transaction, dans
//     quatre sections dont la phase est donnee par la classe de la carte :
//     orange = freigegeben (Beleg fehlt), blau = beleg_erhalten (Prüfung
//     ouverte), grau = abgeschlossen. La corbeille des Tankbelege rend, elle
//     aussi, des `.kf-item` (classe `kf-papierkorb`) : ecartee.
//   · Trois blocs differents partagent la classe `.kf-belegok` dans la meme
//     carte : la perte reconnue, l argent manquant, et le controle fait. Le
//     mot qui les nomme est traduit ; le SIGNE en tete, non : « 🚫 » pour la
//     perte, « ✗ » pour la dette, « ✓ » pour le controle. Ce lot range les
//     blocs par leur signe, jamais par leur phrase.
//   · ET CE SIGNE SE LIT PAR POINT DE CODE, JAMAIS PAR `slice(0, 1)`.
//     « ✓ » (U+2713) et « ✗ » (U+2717) tiennent sur une unite UTF-16 ; « 🚫 »
//     (U+1F6AB) en occupe DEUX. `t.slice(0, 1)` n en rendait que la premiere
//     moitie (« \uD83D »), donc `zeichen === "🚫"` etait TOUJOURS faux : la
//     recette ne reconnaissait jamais la perte qu elle venait de poser, la
//     posait sur la carte suivante, puis sur la suivante — et le controle du
//     retrait (« le bloc 🚫 a disparu ») etait vrai AVANT meme le geste.
//     `[...t][0]` lit le caractere entier. La meme prudence vaut pour « 🔎 »
//     et « 🔔 », qui ne sont ici compares que par `startsWith`.
//   · Les montants se lisent PAR POSITION, jamais par leur etiquette :
//     « Vorschlag », « Freigegeben », « Gesendet » passent tous par `tt()`.
//     L ordre des `span` de la ligne `.kf-item-z`, lui, est ecrit dans le
//     JSX et ne change avec aucune langue.
//
//  IDENTIFIER LA MEME CARTE APRES UN RE-RENDU. Une carte n a ni id ni
//  data-attribut, et la liste se retrie a chaque ecriture (`leitstandSortiert` :
//  les demandes ouvertes d abord). On fabrique donc une CLEF a partir de trois
//  textes qui ne bougent pas quand le statut change : le nom
//  (`.kf-item-t`), la ligne de mission (`.kf-item-g`) et l horodatage
//  (`.kf-item-d`). Chaque geste relit la carte PAR SA CLEF, jamais par son
//  rang dans le DOM.
//
//  CE QUE CE LOT NE FAIT PLUS : JOUER SUR UN OBJET TROUVE (revue 2-3).
//  Le staging porte la campagne des quatorze jours JOUEE JUSQU AU BOUT : le
//  gros des demandes y est « abgeschlossen ». Aucune des dix fonctions de ce
//  lot n a donc son objet tout pret, et le profil `kraftstoff` ne peut PAS
//  deposer une Anfrage (c est le Mitarbeiter qui le fait, KraftstoffAnfrage.jsx).
//  La version d avant fabriquait ses preconditions par les portes de RETOUR du
//  module, c est-a-dire sur les dossiers de le propriétaire : une demande VT2609
//  encore ouverte refusee au nom de la recette, un refus de campagne rouvert
//  (et son « ✕ Ablehnungsgrund » efface de l ecran, l effacement servant meme
//  de critere de vert), un Tankbeleg controle rouvert puis laisse a mi-chemin,
//  une Freigabe corrigee de +1,00 € sans que le retour soit une condition, et
//  de l argent envoye sur un dossier clos. Rien de tout cela n etait repris a
//  la fin du lauf, et un FAIL en cours de route laissait la maison dans un
//  etat que personne ne connaissait.
//
//  LA REGLE POSEE ICI. Un geste qui SUPPRIME, ANNULE, DEFAIT, ECRASE ou
//  ROUVRE ne se joue que sur un objet que CETTE recette a fabrique,
//  reconnaissable au mot `BE-KS1` dans un texte VISIBLE de sa carte (motif de
//  Besonderheit, Ablehnungsgrund, Notiz, motif d un bloc « 🚫 » ou « ✗ »,
//  ligne d historique). A defaut, l ancre rend BLOCKED en nommant la semence
//  qui manque. On ne se paie pas non plus d un « on remettra en place
//  apres » : la remise en place n est garantie sur AUCUN chemin de FAIL.
//
//  CE QUI RESTE JOUABLE SUR UN OBJET TROUVE, ET POURQUOI. Deux gestes seuls,
//  parce qu ils ne defont rien :
//   · « 🔔 Erinnern » incremente un compteur et renvoie une cloche a id
//     deterministe (`beleg-fehlt:<belegId>`), qui REMPLACE la precedente au
//     lieu de s empiler. Rien n est perdu, rien n est ferme (§2.3).
//   · « ✓ Eingabe behalten » ferme une Prüfung en retenant EXACTEMENT le
//     montant saisi par le Mitarbeiter. Le magasin ne rebooke que le DELTA
//     entre l ecart deja passe (`verbuchtDifferenz`, pose AU DEPOT par
//     `belegEinreichen`, grep « verbuchtDifferenz: Math.min » dans
//     repository.js) et le nouvel ecart (grep « async belegPruefen » puis
//     « const delta » dans le meme fichier). Ce lot n accepte toutefois une Prüfung
//     TROUVEE que si l ecran montre deja « 🧾 Beleg » EGAL a « Gesendet » : le
//     delta vaut alors zero dans les DEUX lectures possibles du champ, y
//     compris sur un Beleg seme a la main avec `verbuchtDifferenz: 0`. Et le
//     solde du Mitarbeiter, relu avant et apres et attendu jusqu a sa
//     convergence, DOIT etre inchange : ce n est plus une remarque au
//     rapport, c est la CONDITION du PASS.
//
//  LES CHAINES DE SEMENCES, 23.09.2026 (remplace la semence unique du 17.09).
//  La semence « … · BE-KS1 » de 7ee84b9f etait UNIQUE : `kraftstoff-annehmen`,
//  joue en premier, la consommait pour toujours, et les ancres qui refusent,
//  rouvrent ou controlent n avaient plus rien. be/mitarbeiter-2.mjs depose
//  desormais, toutes par « 📦 Material abholen » a zero kilometre (Vorschlag
//  0,00 €, Freigabe 0 € : aucun euro ne bouge, aucune Baustelle n est
//  rattachee, la marque se lit des DEUX cotes dans `.kf-item-g`) :
//   · « BE-KS1-B » par l ancre mitarbeiter-kraftstoff-anfrage — AUCUN geste de
//     ce lot ne la touche ;
//   · « BE-KS1-A » par le semoir `SAAT["kraftstoff-saat"]` : annehmen,
//     freigabe-korrigieren (0 → 1 → 0 €), puis le Tankbeleg du Mitarbeiter
//     (ancre mitarbeiter-kraftstoff-beleg, qui vise CETTE marque, au tour
//     suivant), tankbeleg-pruefen, pruefung-wieder-oeffnen, et erinnern tant
//     que le Beleg manque ;
//   · « BE-KS1-R » par le semoir : ablehnen puis wieder-oeffnen, a tour de role ;
//   · « BE-KS1-V », si le semoir la porte : la paire Belegverlust, sur une
//     transaction qui ne recoit jamais de Tankbeleg ; sans elle, la paire
//     prend A tant que son Tankbeleg manque (un seul tour pour reussir).
//  Chaque consommateur filtre SA chaine (`traegtKette`), jamais « la premiere
//  carte marquee », jamais une carte de la campagne. Et chaque PASS depend de
//  la relecture de son retrait quand l application offre une porte de retour
//  (ablehnen → rouvrir, pose → reprise de la perte, controle ↔ reouverture) ;
//  annehmen et erinnern n en ont AUCUNE dans l application : leur PASS repose
//  sur la relecture du fait, sur la semence de la suite.
//  Le mois de la semence est celui de l horloge de la page (`createdAt`),
//  que le Vorspiel du conducteur rouvre en tete de tour (be-treiben).
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · LeitstandAnfragen.jsx l.98-183 (les quatre gestes), l.258-272 (les deux
//     montants), l.274-290 (le motif du refus et l historique des revisions),
//     l.292-329 (la porte de retour sur la carte tranchee), l.331-390 (les
//     deux decisions d argent et leurs formulaires).
//   · LeitstandBelege.jsx l.55-182 (la Prüfung et ses trois chemins),
//     l.185-349 (la carte de transaction, la perte, la dette, le controle),
//     l.352-357 (les quatre phases), les soldes plus bas dans le meme fichier.
//   · RevisionKnopf.jsx : bouton `button.btn-ghost.sm` « ↩ … », puis un bloc
//     `.kf-lt-form.kf-revision` avec son `textarea` et son `.bst-ok` ferme
//     tant que le motif est vide.
//   · Bestaetigen.jsx : la boite de la maison, `.modal.frage-box`, ses DEUX
//     champs `.frage-voll` (le motif, textarea ou input ; le mot a recopier,
//     input `autocapitalize="characters"` dont le placeholder EST le mot) et
//     ses deux boutons de `.m-actions` (grep « m-actions » et « const frei = »).
//     Depuis le 23.09.2026 les boites des gestes destructeurs exigent un motif :
//     `frageBestaetigen` le remplit avec la marque du geste, et ne confirme
//     jamais un bouton reste ferme.
//   · LeitstandRueckzahlungen.jsx l.44-69 et l.192-198 : la seule porte qui
//     ecrit une bewegung `storno_vorschuss`, c est-a-dire la seule facon de
//     fabriquer l objet de « ↩ Buchung zurücknehmen » — et elle fait DEUX
//     ecritures quand la porte de retour n en defait qu une. C est pourquoi ce
//     lot ne la joue plus : il attend un objet seme.
//
//  LES DEUX FAITS D APPLICATION QU ANNONCAIT CET EN-TETE SONT REPARES
//  (relu le 17.09.2026 dans le code servi, et c est l inverse qu il faut
//  desormais savoir) :
//   ① LE VERROU DU MOIS MORD MAINTENANT, ET C EST LUI QUI ARRETE CE LOT.
//     Il etait ecrit ici que `monatDerAnfrage` coupait sept caracteres de
//     `schichtInfo.datum` (« 07.10.26 »), que le test ISO echouait et que la
//     serrure du mois clos etait INERTE des qu une Anfrage tenait a une
//     Schicht. `monatAus` (grep « function monatAus » dans repository.js) sait
//     desormais lire le libelle d ecran, et `monatDerAnfrage` en fait « 2026-10 » :
//     HUIT des dix portes de ce lot appellent `monatsTor` et refusent tout ce
//     qui touche a octobre : `annehmen`, `anfrageAblehnen`,
//     `anfrageWiederOeffnen`, `freigabeKorrigieren`, `belegPruefen`,
//     `pruefungWiederOeffnen`, `bewegungStornieren`,
//     `belegverlustZuruecknehmen` (grep chacun de ces noms dans
//     src/modules/kraftstoff/repository.js, puis « await monatsTor » dans son
//     corps). Seules `erinnern` et `belegverlustErfassen` n ont pas ce verrou,
//     et c est toute la difficulte de l aller-retour du Belegverlust.
//     23.09.2026 : les numeros de ligne qui etaient ecrits ici etaient DEJA
//     faux de neuf a dix lignes. On ne cite plus que des ancres.
//     Or 2026-10 est CLOS sur ce staging, par accident. Le tri des candidats a
//     donc ete RETOURNE (il preferait octobre, il l evite maintenant : voir
//     `gutenMonatZuerst`), et tout refus de mois sort en BLOCKED motive, qui
//     nomme l accident et les deux temps de la reouverture par la chefin.
//   ② LE MOTIF D UNE « Prüfung wieder öffnen » EST LISIBLE PENDANT LA
//     Prüfung. `RevisionsVerlauf` (grep ce nom dans LeitstandBelege.jsx) est
//     desormais rendu AUSSI en phase `beleg_erhalten`, et non plus seulement
//     sous le bloc « ✓ » de la phase abgeschlossen. Consequence utile
//     pour ce lot : une fois rouverte par lui, la carte porte SA MARQUE a
//     l ecran, et tous les tours suivants la reconnaissent sans souvenir.
//
//  ET UN FAIT D APPLICATION CORRIGE LE 23.09 (47ea1501) :
//   ③ UNE PERTE REPRISE REND LE DROIT DU MOIS. `belegverlustPruefung` (grep
//     « const schonImMonat » dans plausibilitaet.js) comptait toutes les
//     entrees du mois SANS filtrer `zurueckgenommenAm` : une perte reprise
//     consommait le droit pour toujours, contre la fiche et le commentaire de
//     `belegverlustZuruecknehmen`. Filtre depuis 47ea1501 (banc n248). Tant que
//     le build servi ne le porte pas, la seconde pose du mois est refusee par
//     le quota, et la paire le dit (`QUOTEN_ABSAGE_HINWEIS`).
// ============================================================
import { readFileSync, statSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { warten, eur, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
// 24.09.2026 — la fenetre de la sequence finale (chaine S, argent reel).
import { fensterPruefen, ketteSLesen, ketteSSchreiben, KETTE_S } from "./_schluss-fenster.mjs";
// 24.09.2026 (decision de le propriétaire, 14 h, reco n°⑨ de Gate Sweep) — le contrat
// des semences qui PORTENT un justificatif : la marque de generation
// « -BELEG », et l ouverture OBLIGATOIRE de chaque piece avant « ✓ Annehmen »
// et « ✕ Ablehnen ». Voir son en-tete pour la garde `dateiGeprueft` lue dans
// src/modules/kraftstoff/components/.
import { ksKetteJeton, ksSaatMarke, ksBelegeOeffnen, ksVoletWechsel } from "./_ks-beleg.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot ecrit porte le prefixe
//  `BE-KS1` et le jour du lauf : deux laufs de jours differents ne se
//  marchent pas dessus, et un rejeu du meme jour se reconnait au lieu de
//  fabriquer un second exemplaire (REZEPTE §7.17).
// ------------------------------------------------------------
const PRAEFIX = "BE-KS1";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** Le motif de CE geste, de CE jour. Il se relit sur la carte et ne
 *  ressemble a aucun texte du monde joue. */
const motiv = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)}`;

/** LES SIGNATURES QUE CE FICHIER ECRIT, SANS LE JOUR.
 *
 *  23.09.2026 — CONTRE-VERIFICATION. Deux relectures « du tour precedent »
 *  se contentaient de trouver `BE-KS1` quelque part. Or TOUS les textes de ce
 *  lot portent ce prefixe : un bloc « 🚫 » pose par la PRECONDITION de
 *  « ↩ Belegverlust zurücknehmen » (motif « BE-KS1 Vorbedingung Verlust … »)
 *  se lisait donc comme la preuve que « 🚫 Beleg verloren » avait ete joue,
 *  alors que cette ancre-la n avait rien clique — ni ce tour-ci, ni aucun
 *  autre. Un verdict ne se gagne pas sur le texte d un VOISIN : on nomme
 *  desormais les motifs exacts que la porte visee ecrit, et on dit lequel a
 *  ete relu.
 *
 *  Le jour est volontairement absent de ces signatures : la meme porte,
 *  jouee un autre jour, reste la meme preuve. */
const UNSERE_ANNAHME_NOTIZEN = [`${PRAEFIX} Annahme dokumentiert`, `${PRAEFIX} Vorbedingung Annahme`];

/** LES DEUX PORTES QUI ECRIVENT UN « 🚫 », ET POURQUOI ELLES NE PARTAGENT
 *  PLUS LEUR LISTE.
 *
 *  23.09.2026 — SECONDE CONTRE-VERIFICATION. Une liste unique servait aux deux
 *  ancres. Or `${PRAEFIX} Vorbedingung Verlust` n est PAS ecrit par la porte
 *  « 🚫 Beleg verloren » : c est la PRECONDITION de
 *  « ↩ Belegverlust zurücknehmen » qui le pose (grep `Vorbedingung Verlust`
 *  dans ce fichier : un seul point d ecriture, dans cette ancre-la). La
 *  relecture « ausTourVorher » de `kraftstoff-belegverlust` rendait donc PASS
 *  sur le RESIDU de sa voisine, sans que « 🚫 Beleg verloren » ait jamais ete
 *  clique par elle : un echec de reprise chez l une fabriquait le vert de
 *  l autre.
 *  Chaque ancre ne relit desormais que les motifs de SA porte. Seule
 *  « ↩ Belegverlust zurücknehmen », qui a le droit de reprendre les deux,
 *  lit l union. */
const VERLUST_MOTIV_DER_PORTE = [`${PRAEFIX} Beleg verloren`];
const VERLUST_MOTIV_DER_VORBEDINGUNG = [`${PRAEFIX} Vorbedingung Verlust`];
const UNSERE_VERLUST_MOTIVE = [...VERLUST_MOTIV_DER_PORTE, ...VERLUST_MOTIV_DER_VORBEDINGUNG];

/** Rend la signature reconnue dans un texte, ou `null`. */
const signaturIn = (txt, signaturen) => signaturen.find((s) => String(txt || "").includes(s)) || null;

/** LA MARQUE QUI N APPARTIENT QU A CE LOT. Une carte est « a nous » quand le
 *  mot `BE-KS1` se lit quelque part dans son texte VISIBLE : motif de
 *  Besonderheit de la semence, Ablehnungsgrund, Bearbeitungs-Notiz, motif d un
 *  bloc « 🚫 » ou « ✗ », ligne d historique. Tout geste qui defait, ecrase ou
 *  rouvre passe par ce filtre — jamais par « la premiere carte de la liste ». */
const istUnsere = (c) => !!c && String(c.txt || "").includes(PRAEFIX);

/** 23.09.2026 · LES CHAINES DE SEMENCES, ET LE FILTRE DE CHAQUE CONSOMMATEUR.
 *
 *  `istUnsere` ne dit que « un texte du lot est quelque part sur la carte ».
 *  Il ne suffit plus : la semence unique « … · BE-KS1 » etait consommee par
 *  `kraftstoff-annehmen` (joue en premier) et les ancres qui refusent,
 *  rouvrent ou controlent n avaient plus rien, ou prenaient la meme carte.
 *  be/mitarbeiter-2.mjs depose desormais, TOUTES par « 📦 Material abholen »
 *  a zero kilometre (Vorschlag 0,00 €, Freigabe 0 €) :
 *    · « BE-KS1-B » : la demande de l ancre mitarbeiter-kraftstoff-anfrage,
 *      qu AUCUN geste de ce lot ne touche ;
 *    · « BE-KS1-A » (semoir) : annehmen, freigabe-korrigieren, le Tankbeleg
 *      du Mitarbeiter, tankbeleg-pruefen, pruefung-wieder-oeffnen, erinnern ;
 *    · « BE-KS1-R » (semoir) : ablehnen, wieder-oeffnen, a tour de role ;
 *    · « BE-KS1-V » (si le semoir la porte) : la paire Belegverlust, sur une
 *      transaktion qui ne recoit jamais de Tankbeleg — sans elle, la paire
 *      prend la chaine A tant que son Beleg manque.
 *  Le jeton se lit sur la ligne de mission (`.kf-item-g`, ou la Besonderheit
 *  est rendue des deux cotes, Anfragen ET Belege) ou dans le texte de la
 *  carte (le detour). La regle ne mord que sur le jeton ENTIER : « BE-KS1-A »
 *  n est ni « BE-KS1 » ni « BE-KS1-AB ». Aucun texte ecrit par ce lot (motifs
 *  « BE-KS1 Annahme … ») ne le porte. */
//  24.09.2026 — « BE-KS1-S » : la chaine de la SEQUENCE FINALE (route reelle,
//  Vorschlag non nul, sur la Schicht du vendredi du moyeu), deposee par le
//  semoir « kraftstoff-saat-s » de mitarbeiter-2. Seules les branches ARMEES
//  (`fensterPruefen`) la visent ; hors fenetre, aucune ancre ne la prend.
//  24.09.2026, 14 h — LA GENERATION « -BELEG » (decision de le propriétaire, reco n°⑨).
//  Les semences A, R et V portent desormais « BE-KS1-<chaine>-BELEG » et un
//  VRAI justificatif : sans piece, la garde `dateiGeprueft` du Leitstand est
//  levee d office (`[].every(...)` vaut vrai) et « ✓ Annehmen » ne prouve rien
//  d elle. Le jeton entier (`ksKetteJeton`, ./_ks-beleg.mjs) ecarte les
//  semences NUES d avant cette decision : pour ce lot, elles sont devenues des
//  cartes du monde, qu aucune ancre ne touche. La chaine S, qui n est pas de
//  cette decision (argent reel, fenetre armee), garde son jeton d avant.
const KETTE = { A: ksKetteJeton("A"), R: ksKetteJeton("R"), V: ksKetteJeton("V"), S: KETTE_S.jeton };
const traegtKette = (c, kette) => !!c && !!KETTE[kette]
  && (KETTE[kette].test(String(c.gruppe || "")) || KETTE[kette].test(String(c.txt || "")));
/** La marque ecrite en toutes lettres, pour les motifs de BLOCKED. */
const ketteMarke = (kette) => (kette === "S" ? KETTE_S.marke : ksSaatMarke(kette));
/** Une carte du volet Belege de la chaine : PAR SA MARQUE, et par elle seule.
 *  Les semences sont des Besonderheiten : `TransaktionsKarte` rend leur motif
 *  dans `.kf-item-g`, marque comprise, a chaque tour. Le souvenir du lauf
 *  (`EIGENE_BELEGE`) ne sert plus a reconnaitre : il melangerait les chaines. */
const istKetteBeleg = (c, kette) => traegtKette(c, kette);

/** LES MOIS DONT UNE PORTE GARDEE PAR `monatsTor` A LAISSE PASSER UNE
 *  ECRITURE, DANS CE LAUF.
 *
 *  `monatsTor(monat)` ne regarde que le MOIS : une ecriture qui vient de le
 *  franchir sur n importe quelle Anfrage de ce mois prouve que le verrou est
 *  ouvert pour toutes les Anfragen du meme mois, a cet instant. C est le
 *  constat POSITIF que la paire Belegverlust exige avant de poser un fait
 *  dont le retour est garde (`belegverlustZuruecknehmen`) et l aller non
 *  (`belegverlustErfassen`). Il etait tenu par un drapeau `torBestanden` qui
 *  n etait vrai QUE si la precondition de la paire acceptait elle-meme une
 *  demande : sur le chemin normal, `kraftstoff-annehmen` (joue avant) venait
 *  de franchir le verrou sur la chaine A, la transaction etait « trouvee »,
 *  et la paire rendait BLOCKED « transaction que ce lauf n a pas fabriquee ».
 *  Alimente par chaque porte gardee de ce fichier qui reussit. */
const TOR_MONATE = new Set();
const torBestandenFuer = (c) => { const m = monatDerKarte(c); return !!m && TOR_MONATE.has(m); };
const torMerken = (c) => { const m = monatDerKarte(c); if (m) TOR_MONATE.add(m); };

/** LE SECOND CONSTAT : le Vorspiel du conducteur. be-treiben joue
 *  chefin-monat-oeffnen (gf-3) EN TETE DE TOUR, s arrete si le mois de
 *  l horloge reste clos, et depose la ligne entiere du verdict dans
 *  docs/AUTOPILOT/VT2609/PROBE/.vorspiel-monat.json. Ce fichier est un fait
 *  RELU A L ECRAN par la chefin quelques minutes plus tot : PASS (le mois a
 *  ete rouvert) ou « rien a rouvrir » sur ce mois. On ne le croit que frais
 *  (moins de six heures) et pour le mois qu il nomme. Il ne remplace pas un
 *  refus : un mois que CE lauf a vu clos (`GESPERRTE_MONATE`) l emporte. */
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..");

/** 24.09.2026 — UN CONSTAT QU UNE RECETTE A DEMENTI APRES COUP NE VAUT PLUS.
 *
 *  MESURE du tour 4 (23.09) : le Vorspiel a ecrit « 2026-10 rouvert » a
 *  19:40Z ; a 21:38Z `lohn-abschluss-erzwungen` (be/lohn-4, joue treizieme)
 *  a ferme 2026-10 et a ecrit « le mois de paie 2026-10 a ete ferme par cette
 *  recette et RESTE CLOS ». Le fichier du Vorspiel, lui, restait « frais »
 *  jusqu a six heures apres son ecriture : tout rejeu de ce lot dans cette
 *  fenetre aurait pose un Belegverlust (aller SANS verrou de mois) dont le
 *  retour (`belegverlustZuruecknehmen` → `monatsTor`) est refuse.
 *  Rend l ancre et l heure de la premiere ligne de registre BE, posterieure au
 *  Vorspiel, qui dit CE mois « RESTE CLOS » — ou `null`. Un registre illisible
 *  ne prouve rien : il fait tomber le constat (`?` rendu). */
function spaeterGeschlossen(monat, seitMs) {
  const dir = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE");
  const seit = new Date(seitMs).toISOString();
  let namen;
  try { namen = readdirSync(dir).filter((f) => /^BEWEIS-BE-.*\.jsonl$/.test(f)); } catch { return "? (registres BE illisibles)"; }
  for (const f of namen) {
    let text;
    try { text = readFileSync(join(dir, f), "utf8"); } catch { return `? (${f} illisible)`; }
    for (const l of text.split("\n")) {
      if (!l.includes("RESTE CLOS") || !l.includes(monat)) continue;
      let o;
      try { o = JSON.parse(l); } catch { continue; }
      const g = String(o.grund || "");
      if (String(o.zeit || "") > seit && /RESTE CLOS/.test(g) && g.includes(monat)) return `${(o.ref && o.ref.anker) || o.id} (${o.zeit})`;
    }
  }
  return null;
}

function vorspielSagtOffen(monat) {
  if (!monat || GESPERRTE_MONATE.has(monat)) return null;
  const datei = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE", ".vorspiel-monat.json");
  try {
    const mtime = statSync(datei).mtimeMs;
    if (Date.now() - mtime > 6 * 3600 * 1000) return null;
    if (spaeterGeschlossen(monat, mtime)) return null;
    const zeile = (JSON.parse(readFileSync(datei, "utf8")) || []).find((x) => x && x.ref && x.ref.anker === "chefin-monat-oeffnen");
    if (!zeile) return null;
    const besucht = (zeile.lu && Array.isArray(zeile.lu.besucht)) ? zeile.lu.besucht : [];
    const hier = besucht.find((b) => b && b.monat === monat);
    // Le PASS porte le mois rouvert dans `lu.monat` (gf-3, « chefin-monat-oeffnen »).
    if (zeile.statut === "PASS" && zeile.lu && zeile.lu.monat === monat) return `Vorspiel du conducteur : chefin-monat-oeffnen a ROUVERT ${monat} (PASS)`;
    if (hier && /rien a rouvrir/.test(String(hier.warum || ""))) return `Vorspiel du conducteur : ${monat} relu OUVERT par chefin-monat-oeffnen (« rien a rouvrir »)`;
    return null;
  } catch { return null; }
}

/** Le motif de BLOCKED quand il n y a pas d objet a nous. Il nomme la
 *  semence, parce qu un pupitre qui lit « rien a l ecran » cherche au mauvais
 *  endroit : ce qui manque n est pas une carte, c est une DONNEE SEMEE.
 *
 *  17.09.2026 — LA SEMENCE A UN NOM, ET UN CONCURRENT. Depuis le commit
 *  7ee84b9f, `be/mitarbeiter-2.mjs` (ancre `mitarbeiter-kraftstoff-anfrage`)
 *  depose une Anfrage dont le motif porte « BE2609 mitarbeiter-kraftstoff-
 *  anfrage · BE-KS1 », ecrit A LA FOIS dans la Besonderheit de l etape ① et
 *  dans le motif du detour de l etape ③. LeitstandAnfragen.jsx rend les deux
 *  (l.226-230 pour la Besonderheit, l.234-236 pour le detour) : la marque se
 *  lit donc sur la carte du volet Anfragen dans les deux branches du stepper.
 *  Mais cette recette-la ne depose QU UNE SEULE Anfrage et la relit ensuite
 *  quel que soit son statut : la semence est UNIQUE. Or l ordre du plan
 *  (BE-PLAN) joue `kraftstoff-annehmen` EN PREMIER — et accepter consomme la
 *  demande pour toujours (la fiche : « une Anfrage ACCEPTEE ne passe jamais
 *  par ↩ Entscheidung zurücknehmen — son argent est deja parti »). Le motif
 *  le dit, pour que le pupitre sache qu il manque une DEUXIEME semence et non
 *  une correction de recette. */
const saatFehlt = (was, kette = null) => kette
  ? `${was} — ce lot ne joue ce geste que sur la semence de SA chaine, « ${ketteMarke(kette)} », jamais sur un dossier `
    + "de la campagne VT2609 ni sur la semence d une autre chaine. Elle est deposee cote Mitarbeiter (compte m01), par "
    + "« 📦 Material abholen » a zero kilometre, par le semoir `SAAT[\"kraftstoff-saat\"]` de be/mitarbeiter-2.mjs que le "
    + "conducteur joue en tete de tour. Si la carte est la mais dans un autre statut, c est que la chaine l a deja "
    + "menee plus loin : A est acceptee une fois pour toutes (la fiche : « son argent est deja parti »)."
  : `${was} — ce lot ne joue plus ce geste sur un dossier de la campagne VT2609 `
  + `(il le supprimerait, l ecraserait ou le rouvrirait sans pouvoir le remettre en etat sur un chemin de FAIL). `
  + `Il faut une semence portant « ${PRAEFIX} » dans un texte visible de la carte : une Kraftstoff-Anfrage deposee `
  + `COTE MITARBEITER (le profil kraftstoff ne peut pas en deposer — KraftstoffFuelView rend le Leitstand et JAMAIS `
  + `le stepper des l instant ou le role est master/chefin/kraftstoff — se retrouve par grep « function KraftstoffFuelView » et « seg===\"leitstand\" » dans src/legacy/App.jsx, vers l.9686 et l.9753 le 23.09.2026, mais ce fichier est reecrit sans cesse : c est l ancre qui vaut, jamais le numero). `
  + `La recette qui la seme existe : be/mitarbeiter-2.mjs, ancre « mitarbeiter-kraftstoff-anfrage », marque `
  + `« BE2609 mitarbeiter-kraftstoff-anfrage · ${PRAEFIX} ». Elle n en depose qu UNE et la relit ensuite quel que `
  + `soit son statut : si « kraftstoff-annehmen » (joue en PREMIER dans le plan) l a deja acceptee, elle ne revient `
  + `jamais a « eingereicht ». Il faut donc une SECONDE semence marquee pour les ancres qui refusent et rouvrent.`;

// ------------------------------------------------------------
//  LE MOIS CLOS, QUI N EST PAS UN DEFAUT DE L APP.
//
//  Le 17.09.2026, le verrou du mois a change de portee dans l application :
//  `monatAus` (src/modules/kraftstoff/repository.js l.293-303) sait desormais
//  lire « 07.10.26 », le libelle d ecran que `dateLabel()` fige dans
//  `schichtInfo.datum` au depot. Avant, la coupe a sept caracteres rendait
//  « 07.10.2 », le test ISO echouait et `monatsTor` sortait a sa premiere
//  ligne : le verrou ne mordait sur AUCUNE Anfrage rattachee a une Schicht.
//  Il mord maintenant. Et sur ce staging, 2026-10 est CLOS par accident (une
//  recette de paie l a ferme sans pouvoir le rouvrir).
//
//  Consequence pour ce lot : HUIT de ses dix portes appellent `monatsTor`
//  (`annehmen`, `anfrageAblehnen`, `anfrageWiederOeffnen`,
//  `freigabeKorrigieren`, `belegPruefen`, `pruefungWiederOeffnen`,
//  `bewegungStornieren`, `belegverlustZuruecknehmen` — grep ces noms dans
//  src/modules/kraftstoff/repository.js) et refusent tout ce qui touche a
//  octobre. Seules `erinnern` et `belegverlustErfassen` n ont pas ce verrou.
//
//  Un tel refus n est NI un defaut de l application NI une faute de la
//  recette : c est la consequence d un accident du monde. Il doit donc etre
//  dit comme tel, avec le geste qui le repare — et il ne se ramollit pas en
//  PASS pour autant : c est un BLOCKED, motive.
// ------------------------------------------------------------
/** LE SEUL MOT ALLEMAND QUE CE FICHIER S AUTORISE, ET SA PREUVE.
 *
 *  23.09.2026 — REGLE « aucun verdict sur un mot allemand ». `toastText`
 *  (grep « toastText » dans src/legacy/App.jsx) fait passer TOUT toast par
 *  `tt()`, `Error.message` compris, et `src/i18n.auto.js` porte fr, en, tr,
 *  pl, ro. Juger sur un mot est donc faux des que le profil n est pas en
 *  allemand — sauf si le mot est un temoin que `tt()` NE TRADUIT PAS, et cela
 *  se prouve.
 *  LA PREUVE, ici : le refus est fabrique par `monatsTor`
 *  (grep « async function monatsTor » dans src/modules/kraftstoff/repository.js)
 *  sous la forme `Monat ${monat} ist abgeschlossen — zuerst den Monat wieder
 *  öffnen`. C est une chaine MONTEE avec le mois : elle ne peut pas etre une
 *  clef de dictionnaire, et elle n y est pas (grep « zuerst den Monat wieder
 *  öffnen » dans src/i18n.auto.js : zero occurrence, dans les cinq langues).
 *  `tt()` (grep « function tt(str) » dans src/i18n.js) n a que trois chemins :
 *  la clef entiere, la clef amputee de son « (…) » final, et la coupe sur
 *  « · », « — », « – » ou « : » qui exige que la MOITIE GAUCHE soit une clef.
 *  La moitie gauche est « Monat 2026-10 ist abgeschlossen » : montee elle
 *  aussi, absente elle aussi. Les trois chemins echouent, `tt()` rend la
 *  chaine telle quelle, et l allemand survit dans les six langues.
 *  Le mois, lui, est capture par le motif et sert de donnee, pas de verdict. */
const MONATS_ABSAGE = /Monat\s+(\d{4}-\d{2})\s+ist\s+abgeschlossen/i;
const istMonatsAbsage = (toast) => MONATS_ABSAGE.test(String(toast || ""));
const monatAusAbsage = (toast) => (String(toast || "").match(MONATS_ABSAGE) || [])[1] || null;

/** Les mois dont une porte a deja dit, DANS CE LAUF, qu ils etaient clos.
 *  La premiere reponse du magasin enseigne au lot ou ne plus aller : les
 *  candidats d un mois refuse passent en fin de liste au lieu d etre essayes
 *  a nouveau, un par un, pour rien. */
const GESPERRTE_MONATE = new Set();

/** Le motif complet d un refus de mois clos. Il nomme le mois, l accident, et
 *  les DEUX temps de la reouverture, avec le profil qui en a le droit : un
 *  pupitre qui lit « refus » sans savoir quelle porte ouvrir cherche au
 *  mauvais endroit. */
const monatsGrund = (toast, was) => {
  const m = monatAusAbsage(toast) || "?";
  return `${was} — la porte a refuse mot pour mot : « ${String(toast || "").trim()} ». `
    + `Le mois de paie ${m} est CLOS sur ce staging : c est la consequence d un accident (une recette de paie l a ferme `
    + "sans pouvoir le rouvrir), pas un defaut de l application — depuis le 17.09.2026 `monatAus` "
    + "(grep « function monatAus » dans src/modules/kraftstoff/repository.js) sait lire « 07.10.26 » et le verrou "
    + "`monatsTor` (grep « async function monatsTor » dans le meme fichier) mord enfin sur les Anfragen rattachees "
    + "a une Schicht, ce qui est exactement ce que la fiche exige. "
    + `POUR DEBLOQUER : le profil \`chefin\` (droit \`abschluss\` = master, chefin, lohn — grep « abschluss: { label: » `
    + "dans src/lib/roles.js) ouvre Lohn › Monatsabschluss, clique le lien « Monat wieder öffnen » "
    + "(grep « Monat wieder öffnen » dans src/modules/abschluss/components/MonatsAbschluss.jsx : le lien ne fait "
    + "qu ouvrir le formulaire), saisit le motif OBLIGATOIRE dans le textarea et clique « Öffnen » "
    + `(grep « tt("Öffnen") » dans le meme fichier ; le bouton reste ferme tant que le motif est vide) pour ${m}. `
    + "Les numeros de ligne sont volontairement absents : src/ est reecrit en permanence, seules les ancres valent.";
};

/** Le verdict d un refus de mois clos, ou `null` quand le toast dit autre
 *  chose. Il RETIENT le mois refuse pour le reste du lauf (`GESPERRTE_MONATE`)
 *  et rend BLOCKED : l ecran n offre pas le geste, l app a raison de refuser,
 *  et le rouge ne se ramollit pas pour autant. */
function monatsVerdikt(toast, was) {
  if (!istMonatsAbsage(toast)) return null;
  const m = monatAusAbsage(toast);
  if (m) GESPERRTE_MONATE.add(m);
  return { statut: "BLOCKED", grund: monatsGrund(toast, was) };
}

/** Le mois VISIBLE d une carte : celui de sa ligne de mission (« … 07.10.26
 *  … » pour une Schicht), sinon celui de son horodatage. On lit le libelle
 *  d ecran, jamais une date inventee ; les six locales de la maison ecrivent
 *  toutes le jour en premier (repository.js l.286-289). */
//
//  24.09.2026 (tour 6c) — UNE HEURE SEULE EST « AUJOURD HUI ». `tsLabel`
//  (src/lib/format.js) rend l heure SANS date quand l horodatage tombe le
//  meme jour, a Berlin, que l horloge de la page : la carte de la semence
//  « BE-KS1-V », liberee dans le lauf, se lisait « 10:02 », sa ligne de
//  mission (une Besonderheit) ne porte aucune date, et le mois sortait
//  « ? ». Le constat positif du mois tombait alors des DEUX cotes : la
//  Freigabe de `kraftstoff-belegverlust` (qui venait de franchir `monatsTor`)
//  n entrait pas dans `TOR_MONATE`, et le Vorspiel (qui nomme 2026-10) ne
//  pouvait pas etre compare a « ? ». `kraftstoff-belegverlust-zuruecknehmen`
//  rendait BLOCKED « aucun constat POSITIF que le mois ? est ouvert » sur un
//  mois ouvert. Une heure seule (« 10:02 », « 10:02 AM ») se lit donc dans le
//  jour de la page (`heute`, lu par les deux lecteurs de cartes, a Berlin
//  comme `tsLabel`). Un libelle illisible reste `null` : jamais un mois
//  devine.
const NUR_UHRZEIT = /^\d{1,2}[:.]\d{2}(?:\s?[AaPp]\.?[Mm]\.?)?$/;
function monatDerKarte(c) {
  const src = `${(c && c.gruppe) || ""} ¦ ${(c && c.zeit) || ""}`;
  let m = src.match(/(\d{1,2})[./](\d{1,2})[./](\d{4}|\d{2})(?!\d)/);
  if (!m && c && NUR_UHRZEIT.test(String(c.zeit || "").trim())) {
    m = String(c.heute || "").match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  }
  if (!m) return null;
  const mo = +m[2];
  if (!(mo >= 1 && mo <= 12)) return null;
  const jahr = m[3].length === 2 ? 2000 + +m[3] : +m[3];
  return `${jahr}-${String(mo).padStart(2, "0")}`;
}

/** Vide la boite aux toasts SANS rien en faire. A appeler juste avant un clic
 *  decisif : sans cela, le refus d une ancre precedente est encore dans la
 *  boite et se lit comme la reponse de CE geste-ci (l observateur de
 *  `toastsHorchen` accumule, `toastsHolen` est le seul qui vide). */
const toastsLeeren = (page) => toastsHolen(page).then(() => null, () => null);

/** LES CARTES DU VOLET BELEGE QUI SONT A NOUS, DANS CE LAUF.
 *
 *  17.09.2026 — CORRECTION D UNE AFFIRMATION FAUSSE DE L EN-TETE. Il etait
 *  ecrit ici que « la carte du volet Belege ne rend PAS la Bearbeitungs-Notiz :
 *  une transaction n est a nous que si la recette vient de la creer dans CE
 *  lauf ». La premiere moitie est vraie, la conclusion non : `TransaktionsKarte`
 *  rend bien la ligne de mission, et quand l Anfrage est une BESONDERHEIT, cette
 *  ligne est le MOTIF de la Besonderheit — « ⭐ Material abholen · BE2609
 *  mitarbeiter-kraftstoff-anfrage · BE-KS1 »
 *  (src/modules/kraftstoff/components/LeitstandBelege.jsx l.239-243). La marque
 *  s y lit donc d un lauf a l autre. Et des que ce lot a pose son « 🚫 » ou que
 *  la Prüfung a ete rouverte, le motif marque est rendu lui aussi
 *  (l.257-261 pour la perte ; `RevisionsVerlauf`, l.44-52, appele l.320-321 des que la Prüfung est ouverte).
 *
 *  Reste le cas ou la semence est attachee a une SCHICHT : la ligne devient
 *  « 🛠 <Baustelle> » et la marque, qui ne vit alors que dans le motif du
 *  DETOUR, n est rendue que du cote Anfragen (`.kf-route`, LeitstandAnfragen.jsx
 *  l.231-241) — `TransaktionsKarte` ne rend aucune route. Pour ce cas-la, et
 *  pour lui seul, le lot se souvient DANS CE LAUF des cartes nees de ses
 *  propres Freigaben. Un souvenir de processus ne survit pas au lauf : c est
 *  voulu, il ne sert qu a enchainer les ancres d une meme session. */
const EIGENE_BELEGE = new Set();

/** 23.09.2026 · `istUnserBeleg`, `istUnserBelegStreng` et leurs signatures
 *  (« BE2609 mitarbeiter-kraftstoff-anfrage », « BE-KS1 Pruefung wieder
 *  geoeffnet ») sont RETIRES : ils reconnaissaient « une carte a nous » sans
 *  dire de quelle chaine, et deux ancres pouvaient viser la meme semence. Le
 *  volet Belege se lit desormais par `istKetteBeleg(c, kette)`, c est-a-dire
 *  par le jeton de chaine de la Besonderheit (`.kf-item-g`), et par lui seul. */

/** LES PERTES QUE **CE LAUF** A POSEES, PAR LA CLEF DE LEUR CARTE.
 *
 *  23.09.2026 — LA LECON H N ETAIT PAS REFERMEE. `kraftstoff-belegverlust-
 *  zuruecknehmen` decidait « est-ce nous qui avons ampute le monde ? » sur un
 *  drapeau local qui ne passait a vrai que dans SA branche de fabrication.
 *  Or `kraftstoff-belegverlust` tourne AVANT elle dans le plan et pose, lui
 *  aussi, une perte marquee : sur le chemin NORMAL la cible trouvee etait
 *  celle que le lauf venait de poser quelques minutes plus tot, le drapeau
 *  restait faux, et le refus de reprise sortait en BLOCKED en affirmant que
 *  « la perte etait DEJA sur la carte en arrivant » et que « ce lauf n a rien
 *  ampute de plus ». Les deux phrases etaient fausses.
 *  Ce souvenir est alimente par `belegverlustTun`, c est-a-dire par le SEUL
 *  endroit du fichier qui clique « 🚫 Beleg verloren » : les deux ancres y
 *  passent, aucune ne peut l oublier. Il ne survit pas au lauf, et c est
 *  voulu : une perte d hier n a pas ete posee par nous AUJOURD HUI. */
const VERLUSTE_DIESES_LAUFS = new Set();

/** Le refus de QUOTA d un Belegverlust, et ce qu il prouve. */
const QUOTEN_ABSAGE_HINWEIS = "Depuis 47ea1501 (23.09.2026), `belegverlustPruefung` (grep « const schonImMonat » dans "
  + "src/modules/kraftstoff/plausibilitaet.js) ignore les pertes REPRISES (`zurueckgenommenAm`) : poser, reprendre et reposer ne "
  + "consomme plus le droit du mois. Ce refus a donc deux causes possibles, que l ecran ne departage pas (il ne rend pas le compteur) : "
  + "le build servi par le staging ne porte pas encore ce correctif (comparer le build servi au commit, be-treiben le fait), "
  + "ou une perte NON reprise de cet homme existe deja ce mois-ci — de la campagne, ou de la suite (bloc « 🚫 » reste sur une "
  + "semence : les deux ancres de la paire le reprennent d abord).";

/** Les cinq volets du Leitstand, par leur signe (jamais par leur mot). */
const VOLET = {
  anfragen: "⛽",
  belege: "🧾",
  zuordnung: "🛠",
  rueckzahlungen: "↩",
  bericht: "Σ",
};

/** Le premier montant d un texte, en nombre. « 50,00 € » → 50.
 *  On ne se sert PAS de `zahl()` du module commun : elle retire toutes les
 *  lettres de la chaine entiere et recolle les chiffres de ce qui reste, ce
 *  qui melange un montant avec la date d un motif. */
function betragAus(txt) {
  const m = String(txt || "").replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
  if (!m) return null;
  const v = Number(m[1].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

// ============================================================
//  1. ATTEINDRE L ECRAN, ET LE BON VOLET
// ============================================================

/** La barre interieure des cinq volets est-elle rendue ? */
const voletBarreDa = (page) => page.evaluate(
  () => !!document.querySelector(".seg2.wide[role=tablist] button[role=tab]"));

/** Le squelette d un morceau encore en vol. `KraftstoffLeitstand` est charge A
 *  LA DEMANDE (`faul(() => import(...))`, src/legacy/App.jsx l.284) : entre la
 *  navigation et la barre des volets, `Suspense` tient la place avec
 *  `.skel-karte.skel-lade` (src/components/FaulerBildschirm.jsx l.106-113).
 *  Confondre ce squelette avec une absence de droit, c est accuser le compte
 *  d un manque qui est un simple temps de chargement. */
const ladeSkelettDa = (page) => page.evaluate(
  () => !!document.querySelector(".skel-lade[aria-busy=true]"));

/** Clique, dans la barre EXTERIEURE, le bouton « ⛽ Leitstand … ». */
const zurueckZumLeitstandKnopf = (page) => page.evaluate(() => {
  const barres = [...document.querySelectorAll(".seg2.wide")]
    .filter((s) => s.getAttribute("role") !== "tablist");
  for (const s of barres) {
    const b = [...s.querySelectorAll("button")]
      .find((x) => String(x.innerText || "").trim().startsWith("⛽"));
    if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }
  }
  return false;
});

/** Le Leitstand Kraftstoff, quel que soit l ecran d ou l on vient.
 *  Rend { ok, wo, grund }. */
async function zumLeitstand(page, o) {
  if (await voletBarreDa(page)) return { ok: true, wo: "deja sur le Leitstand" };

  // La barre EXTERIEURE a pu rester sur « 📊 Auswertung » : on revient sur
  // « ⛽ Leitstand … » sans repasser par le menu (moins de rechargement).
  if (await zurueckZumLeitstandKnopf(page)) {
    for (let i = 0; i < 20; i++) {
      if (await voletBarreDa(page)) return { ok: true, wo: "barre exterieure" };
      await warten(400);
    }
  }

  // Un SEUL groupe porte cette entree : ["PLANUNG", … ["fuel","Kraftstoff"] …]
  // (App.jsx l.2062). L essai d un groupe « KRAFTSTOFF » ne pouvait pas
  // reussir, et il ecrivait dans le motif de BLOCKED le nom d un groupe que le
  // pupitre aurait cherche en vain dans la barre laterale.
  const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
  if (!nav.ok) return { ok: false, grund: "l entree « Kraftstoff » du groupe PLANUNG est absente de la barre laterale (c est le seul groupe qui la porte : grep « [\"fuel\",\"Kraftstoff\" » dans src/legacy/App.jsx, vers l.2062 le 23.09.2026) : le compte joue ne voit pas ce module" };
  // QUARANTE SECONDES, ET ON DIT SI LE SQUELETTE EST ENCORE LA (17.09.2026).
  // L ecran du Leitstand vient d un morceau charge a la demande : vingt
  // secondes suffisaient a une machine au repos, pas a une machine ou huit
  // Chrome se partagent la bande passante. Un morceau pas encore arrive
  // devenait « le compte n a pas le droit », et le pupitre allait ouvrir la
  // matrice des droits pour un defaut de chargement.
  let skelett = false;
  for (let i = 0; i < 80; i++) {
    if (await voletBarreDa(page)) return { ok: true, wo: "menu lateral" };
    skelett = await ladeSkelettDa(page);
    if (i === 20 && !skelett) await zurueckZumLeitstandKnopf(page);
    await warten(500);
  }
  if (skelett)
    return { ok: false, grund: "l entree « Kraftstoff » est atteinte mais le morceau du Leitstand n est pas arrive en 40 s : "
      + "l ecran montre ENCORE le squelette `.skel-karte.skel-lade` (« Wird geladen … », grep « skel-lade » dans src/components/FaulerBildschirm.jsx) "
      + "pose par le `Suspense` de `faul(() => import(\"KraftstoffLeitstand.jsx\"))` (grep « const KraftstoffLeitstand=faul » dans src/legacy/App.jsx). "
      + "Ce n est ni un droit absent ni un ecran casse : c est un chargement qui n a pas abouti" };
  // L ecran est bien la, mais sans `kann` (App.jsx l.9688) KraftstoffFuelView
  // rend KraftstoffView : ni barre exterieure, ni barre des cinq volets. Ce
  // n est pas un ecran lent, c est un DROIT absent — et c est cela qu il faut
  // dire au pupitre.
  return { ok: false, grund: "l entree « Kraftstoff » est atteinte, le squelette de chargement a disparu, et NI la barre exterieure "
    + "(« ⛽ Leitstand … ») NI la barre des cinq volets ne se rendent en 40 s : le compte joue n a pas le droit du Leitstand Kraftstoff, "
    + "l ecran retombe sur la vue Mitarbeiter (`kann` = master/chefin/kraftstoff, et sans lui KraftstoffFuelView rend KraftstoffView, "
    + "grep « function KraftstoffFuelView » dans src/legacy/App.jsx)" };
}

/** Choisit un volet par son signe et ATTEND qu il soit reellement actif.
 *  Un clic d onglet n est pas une bascule : React refait la liste apres. */
async function volet(page, zeichen, sekunden = 12) {
  const lire = () => page.evaluate(() => {
    const bs = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")];
    const aktiv = bs.find((b) => b.getAttribute("aria-selected") === "true");
    return {
      volets: bs.length,
      aktiv: aktiv ? String(aktiv.innerText || "").replace(/\s+/g, " ").trim() : null,
      alle: bs.map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim()),
    };
  });
  const cliquer = () => page.evaluate((z) => {
    const b = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")]
      .find((x) => String(x.innerText || "").trim().startsWith(z));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, zeichen);

  let etat = await lire();
  if (etat.aktiv && etat.aktiv.startsWith(zeichen)) return { ok: true, ...etat };
  if (!(await cliquer()))
    return { ok: false, ...etat, grund: `aucun volet dont le libelle commence par « ${zeichen} » dans la barre interieure (volets vus : ${JSON.stringify(etat.alle)})` };
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    etat = await lire();
    if (etat.aktiv && etat.aktiv.startsWith(zeichen)) { await warten(800); return { ok: true, ...etat }; }
    if (Date.now() >= fin) break;
    await warten(400);
    await cliquer();
  }
  return { ok: false, ...etat, grund: `le volet « ${zeichen} » n est pas devenu actif en ${sekunden} s (actif : « ${etat.aktiv || "aucun"} »)` };
}

/** Le retour a l ecran apres un rechargement (REZEPTE §7.14 et §7.16 :
 *  on attend que les ecritures en vol soient parties AVANT de recharger). */
async function nachladenUndZurueck(page, o, zeichen) {
  await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1500);
  await toastsHorchen(page);
  const ecran = await zumLeitstand(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const v = await volet(page, zeichen);
  return v.ok ? { ok: true } : { ok: false, grund: v.grund };
}

// ============================================================
//  2. LIRE LES CARTES
//
//  Deux lecteurs, un par volet. Chacun rend une liste d objets plats, avec
//  la CLEF qui permet de retrouver la meme carte apres un re-rendu.
// ============================================================

/** Les cartes du volet Anfragen (celles qui portent les deux montants). */
const anfragenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  const FARBEN = ["orange", "gruen", "rot", "blau", "grau"];
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  // 24.09.2026 — LE JOUR DE LA PAGE, a Berlin, comme `tsLabel` le compare
  // (src/lib/format.js, `tag(d)===tag(new Date())` : une heure seule veut dire
  // « aujourd hui » pour l horloge de CETTE page). Voir `monatDerKarte`.
  const heute = new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
  return [...document.querySelectorAll(".kf-item")]
    .filter((c) => !!c.querySelector(".kf-lt-betraege"))
    .map((c) => {
      const kopf = c.querySelector(".kf-item-h");
      const chip = kopf ? kopf.querySelector(".kf-chip") : null;
      const boxen = [...c.querySelectorAll(".kf-lt-betraege .kf-lt-b")];
      const akt = c.querySelector(".kf-lt-akt.no-print");
      const annehmen = akt ? akt.querySelector(":scope > button.bst-ok") : null;
      const ablehnen = akt ? akt.querySelector(":scope > button.bst-nein") : null;
      const name = q(c, ".kf-item-t");
      const gruppe = q(c, ".kf-item-g");
      const zeit = q(c, ".kf-item-d");
      const dateien = [...c.querySelectorAll(".kf-datei button.linkbtn")];
      const hinweise = [...c.querySelectorAll(".hint")].map((h) => n(h.innerText)).filter(Boolean);
      return {
        schluessel: [name, gruppe, zeit].join(" ¦ "),
        name, gruppe, zeit, heute,
        pastille: chip ? (FARBEN.find((f) => chip.classList.contains(f)) || "") : "",
        pastilleWort: chip ? n(chip.innerText) : "",
        klasse: String(c.className || ""),
        txt: n(c.innerText).slice(0, 1200),
        vorschlag: boxen[0] ? betrag(boxen[0].innerText) : null,
        freigegeben: boxen[1] ? betrag(boxen[1].innerText) : null,
        hatBetragFeld: !!c.querySelector(".kf-lt-betraege input.kf-betrag"),
        hatAnnehmen: !!annehmen,
        annehmenOffen: !!annehmen && !annehmen.disabled,
        hatAblehnen: !!ablehnen,
        ablehnenOffen: !!ablehnen && !ablehnen.disabled,
        formOffen: !!c.querySelector(".kf-lt-form"),
        // Les boutons de REVISION de la carte tranchee (« ↩ … », « ✎ … »).
        revKnopf: akt ? [...akt.querySelectorAll(":scope > button.btn-ghost.sm")]
          .map((b) => n(b.innerText)).filter(Boolean) : [],
        gesperrt: !!(akt && /🔒/.test(n(akt.innerText))),
        ablehnungsgrund: q(c, ".kf-abl"),
        hinweise,
        // L historique des revisions : les `.hint` qui commencent par « ↩ ».
        historie: hinweise.filter((h) => h.startsWith("↩")),
        dateien: dateien.length,
        dateienZuOeffnen: dateien.length > 0 && !!annehmen && annehmen.disabled,
      };
    });
});

/** Les cartes du volet Belege (hors corbeille des Tankbelege). */
const belegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  const PHASEN = { orange: "freigegeben", blau: "beleg_erhalten", grau: "abgeschlossen" };
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  // 24.09.2026 — le jour de la page a Berlin (voir `anfragenLesen`).
  const heute = new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
  return [...document.querySelectorAll(".kf-item")]
    .filter((c) => !c.classList.contains("kf-papierkorb")
      && !c.querySelector(".kf-lt-betraege")
      && !!c.querySelector(".kf-item-z"))
    .map((c) => {
      const name = q(c, ".kf-item-t");
      const gruppe = q(c, ".kf-item-g");
      const zeit = q(c, ".kf-item-d");
      const phase = Object.keys(PHASEN).find((f) => c.classList.contains(f)) || "";
      // La ligne des montants : PAR POSITION (Vorschlag · Freigegeben ·
      // Gesendet · Beleg), parce que les trois etiquettes sont traduites.
      const zeile = c.querySelector(".kf-item-z");
      const spans = zeile ? [...zeile.children] : [];
      // Le bloc d actions de la carte elle-meme, jamais celui d un
      // `.kf-belegok` (qui porte le RevisionKnopf d une autre fonction).
      const akt = [...c.querySelectorAll(".kf-lt-akt.no-print")]
        .find((x) => !x.closest(".kf-belegok")) || null;
      const knoepfe = akt ? [...akt.querySelectorAll(":scope > button")]
        .map((b) => ({ txt: n(b.innerText), zu: !!b.disabled })) : [];
      const erinnernKnopf = (knoepfe.find((k) => k.txt.startsWith("🔔")) || {}).txt || "";
      const mErinnert = erinnernKnopf.match(/(\d+)\s*×/);
      return {
        schluessel: [name, gruppe, zeit].join(" ¦ "),
        name, gruppe, zeit, heute,
        phase: PHASEN[phase] || "",
        klasse: String(c.className || ""),
        txt: n(c.innerText).slice(0, 1200),
        vorschlag: spans[0] ? betrag(spans[0].innerText) : null,
        freigegeben: spans[1] ? betrag(spans[1].innerText) : null,
        gesendet: spans[2] ? betrag(spans[2].innerText) : null,
        belegBetrag: spans[3] ? betrag(spans[3].innerText) : null,
        pruefungOffen: !!c.querySelector(".kf-pruef"),
        pruefKnoepfe: [...c.querySelectorAll(".kf-pruef .kf-lt-akt button")]
          .map((b) => ({ txt: n(b.innerText), zu: !!b.disabled })),
        knoepfe: knoepfe.map((k) => k.txt),
        erinnertN: mErinnert ? Number(mErinnert[1]) : 0,
        hatErinnern: !!erinnernKnopf,
        hatVerlustKnopf: knoepfe.some((k) => k.txt.startsWith("🚫")),
        verlustFormOffen: !!(akt && akt.querySelector("textarea")),
        // Les trois blocs `.kf-belegok`, ranges par leur SIGNE.
        bloecke: [...c.querySelectorAll(".kf-belegok")].map((b) => {
          const t = n(b.innerText);
          return {
            // PAR POINT DE CODE. « 🚫 » (U+1F6AB) occupe deux unites UTF-16 :
            // `t.slice(0, 1)` rendait « \uD83D », et toute comparaison a
            // « 🚫 » etait fausse pour toujours. `[...t][0]` lit le caractere.
            zeichen: [...t][0] || "",
            txt: t.slice(0, 400),
            revKnopf: [...b.querySelectorAll("button.btn-ghost.sm")].map((x) => n(x.innerText)),
            revFormOffen: !!b.querySelector(".kf-revision"),
          };
        }),
      };
    });
});

/** Les soldes des Mitarbeiter, section « € » du volet Belege. Le lecteur
 *  est borne a CETTE section : la consommation reelle emprunte la meme
 *  classe `.kf-saldozeile` juste au-dessus. */
const saldenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "€");
  if (!sek) return null;
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  return [...sek.querySelectorAll(".kf-saldozeile")].map((z) => ({
    name: n((z.querySelector(".kf-saldozeile-n") || {}).innerText),
    saldo: betrag((z.querySelector(".kf-bew-b") || {}).innerText),
  })).filter((x) => x.name);
});

/** Les cartes d une section du volet Rückzahlungen, choisie par son signe
 *  (« 🔎 » les cas reconnus, « ⏳ » les remboursements ouverts).
 *
 *  LECTURE SEULE. Il exista ici un `rueckKlick` qui visait une carte par son
 *  RANG dans la section — la seule cible du lot qui ne fut jamais visee par
 *  clef, alors que cette liste est alimentee par une requete vivante et se
 *  refait a chaque ecriture. Entre la lecture et le clic, un retri ou une
 *  ligne disparue faisaient tomber « ✗ Nicht zurückgezahlt → fehlendes Geld »
 *  sur le VOISIN : une dette au compte carburant du mauvais homme, qui remonte
 *  ensuite en coupure de salaire. Et la boite de confirmation, qui nomme
 *  pourtant l homme et le montant, etait confirmee sans etre relue.
 *  Le clic est retire avec le chemin qui l appelait (voir
 *  `kraftstoff-buchung-zuruecknehmen`) ; la garde qui manquait vit desormais
 *  dans `frageBestaetigen({ erwarte })`, pour tous les gestes du lot. */
const rueckLesen = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z);
  if (!sek) return null;
  return [...sek.querySelectorAll(".kf-item")].map((c, i) => ({
    i,
    name: n((c.querySelector(".kf-item-t") || {}).innerText),
    txt: n(c.innerText).slice(0, 400),
    knoepfe: [...c.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
  }));
}, zeichen);

/** Retrouve une carte par sa CLEF dans la derniere lecture. */
const parSchluessel = (liste, k) => (liste || []).find((c) => c.schluessel === k) || null;

/** LA PORTE DE RETOUR DES BLOCS `.kf-belegok` EST-ELLE RENDUE POUR CE PROFIL ?
 *
 *  `RevisionKnopf` rend `null` quand `darf` est faux (grep « if (!darf) return
 *  null » dans src/modules/kraftstoff/components/RevisionKnopf.jsx), et les
 *  trois blocs d une carte — la perte « 🚫 », la dette « ✗ », le controle
 *  « ✓ » — recoivent TOUS le meme `darfRevidieren` (grep « const
 *  darfRevidieren » dans LeitstandBelege.jsx : un seul calcul pour la liste
 *  entiere). Voir un seul bouton « ↩ » quelque part dans le volet Belege
 *  prouve donc que le droit de REVISION est accorde a ce compte — y compris
 *  pour un bloc qui n existe pas encore.
 *  C est ce qui permet, avant de poser un Belegverlust, de constater la
 *  moitie « droit » de sa porte de retour : `belegverlustZuruecknehmen` exige
 *  `revisionRechtFehler` (grep « function revisionRechtFehler » dans
 *  repository.js) que `belegverlustErfassen` n exige PAS.
 *  On lit le SIGNE « ↩ », jamais le libelle : `RevisionKnopf` fait passer son
 *  `label` par `tt()`, le signe non. */
const ruecknahmeTuerDa = (liste) => (liste || []).some((c) => (c.bloecke || [])
  .some((b) => (b.revKnopf || []).some((t) => String(t || "").startsWith("↩"))));

/** Combien de blocs `.kf-belegok` l ecran porte-t-il ? Sans un seul, le constat
 *  ci-dessus ne dit RIEN du droit : il dit qu il n y avait rien a lire. Les
 *  deux cas sortent en BLOCKED — on ne pose pas un fait irreversible sur un
 *  doute — mais le motif ne doit pas accuser un droit absent quand c est
 *  l ecran qui est vide. */
const bloeckeAmSchirm = (liste) => (liste || [])
  .reduce((n, c) => n + ((c.bloecke || []).length), 0);

// ============================================================
//  3. AGIR DANS UNE CARTE
//
//  Deux primitives seulement, toutes deux visees par la CLEF de la carte :
//  un clic et une ecriture. Le clic vise la FEUILLE (un element qui n en
//  contient aucun autre du meme lot) et ecarte les boutons desactives : un
//  bouton ferme « clique » sans effet est le faux vert n° 1 de cette maison.
// ============================================================

/** `art` vaut "anfrage" ou "beleg" ; `selektor` est cherche DANS la carte.
 *  `block` (facultatif) borne la recherche au bloc `.kf-belegok` dont le
 *  texte commence par ce signe. `text` filtre sur le libelle. */
const karteKlick = (page, art, schluessel, selektor, { text = null, nth = 0, block = null } = {}) =>
  page.evaluate(({ art, schluessel, selektor, text, nth, block }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const karten = [...document.querySelectorAll(".kf-item")].filter((c) => art === "anfrage"
      ? !!c.querySelector(".kf-lt-betraege")
      : (!c.classList.contains("kf-papierkorb") && !c.querySelector(".kf-lt-betraege") && !!c.querySelector(".kf-item-z")));
    const c = karten.find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "carte absente de l ecran" };
    let wurzel = c;
    if (block) {
      wurzel = [...c.querySelectorAll(".kf-belegok")].find((b) => n(b.innerText).startsWith(block));
      if (!wurzel) return { ok: false, grund: `aucun bloc .kf-belegok commencant par « ${block} » dans la carte` };
    }
    let els = [...wurzel.querySelectorAll(selektor)]
      .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute("aria-disabled") !== "true");
    if (text) els = els.filter((e) => n(e.innerText).includes(n(text)));
    // La feuille, jamais l emballage.
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[nth];
    if (!el) {
      const tous = [...wurzel.querySelectorAll(selektor)].map((e) => ({ t: n(e.innerText).slice(0, 60), zu: !!e.disabled }));
      return { ok: false, grund: `aucun « ${selektor} »${text ? ` portant « ${text} »` : ""} ouvert dans la carte`, gesehen: tous.slice(0, 8) };
    }
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    el.click();
    return { ok: true, libelle: n(el.innerText).slice(0, 80),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, { art, schluessel, selektor, text, nth, block });

/** Pose une valeur dans un champ controle par React, dans la carte visee. */
const karteSchreiben = (page, art, schluessel, selektor, wert, { nth = 0, block = null } = {}) =>
  page.evaluate(({ art, schluessel, selektor, wert, nth, block }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const karten = [...document.querySelectorAll(".kf-item")].filter((c) => art === "anfrage"
      ? !!c.querySelector(".kf-lt-betraege")
      : (!c.classList.contains("kf-papierkorb") && !c.querySelector(".kf-lt-betraege") && !!c.querySelector(".kf-item-z")));
    const c = karten.find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === schluessel);
    if (!c) return { ok: false, grund: "carte absente de l ecran" };
    let wurzel = c;
    if (block) {
      wurzel = [...c.querySelectorAll(".kf-belegok")].find((b) => n(b.innerText).startsWith(block));
      if (!wurzel) return { ok: false, grund: `aucun bloc .kf-belegok commencant par « ${block} » dans la carte` };
    }
    const el = [...wurzel.querySelectorAll(selektor)].filter((e) => e.getClientRects().length > 0)[nth];
    if (!el) return { ok: false, grund: `champ « ${selektor} » absent ou invisible dans la carte` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { art, schluessel, selektor, wert, nth, block });

/** LA BOITE DE LA MAISON (src/components/Bestaetigen.jsx), LUE PAR SA
 *  STRUCTURE ET JAMAIS PAR SES MOTS.
 *
 *  23.09.2026 — DEUX CHAMPS PORTENT LA MEME CLASSE, ET ON LES CONFONDAIT.
 *  `Bestaetigen` rend jusqu a DEUX champs de saisie qui partagent tous deux la
 *  classe `.frage-voll` (grep « frage-voll » dans src/components/Bestaetigen.jsx) :
 *   · celui du MOTIF (prop `eingabe`) : un `textarea` quand `eingabe.mehrzeilig`,
 *     sinon un `input`. Son bloc `.frage-blk` est rendu AVANT celui du mot ;
 *   · celui du MOT a recopier (prop `wort`) : TOUJOURS un `input`, et le seul a
 *     porter `autocapitalize="characters"` (avec `autocomplete="off"` et
 *     `spellcheck="false"`) ; son `placeholder` EST le mot exige.
 *  Le discriminateur retenu ne depend d aucune langue — `aria-label` et libelle
 *  passent par `tt()`, la maison parle six langues : est le champ du MOT tout
 *  `input` portant `autocapitalize="characters"`, est le champ du MOTIF tout le
 *  reste. Viser « le premier .frage-voll », comme faisait ce fichier, ecrivait
 *  le motif DANS le champ du mot des que la boite ne demandait qu un mot.
 *  Le champ du secret (`geheimnis`) n a pas cette classe : il ne peut pas etre
 *  attrape ici.
 *  Et le bouton ferme dit LUI-MEME ce qui lui manque, dans son `title` (grep
 *  « Bitte das Pflichtfeld ausfüllen » dans le meme fichier) : on le lit et on
 *  le remonte, au lieu de le deviner. */
const frageLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ok = m.querySelector(".m-actions .btn-prim");
  const alle = [...m.querySelectorAll(".frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const feld = (e) => (e ? {
    tag: e.tagName.toLowerCase(),
    label: n(e.getAttribute("aria-label")),
    platzhalter: String(e.getAttribute("placeholder") || ""),
    wert: String(e.value || ""),
    leer: !String(e.value || "").trim(),
  } : null);
  return {
    titel: n((m.querySelector(".modal-h b") || {}).innerText),
    txt: n(m.innerText).slice(0, 700),
    motivFeld: feld(alle.find((e) => !istWort(e)) || null),
    wortFeld: feld(alle.find(istWort) || null),
    hatEingabe: alle.some((e) => !istWort(e)),
    okOffen: !!ok && !ok.disabled && ok.getAttribute("aria-disabled") !== "true",
    okLabel: ok ? n(ok.innerText) : null,
    okTitel: ok ? n(ok.getAttribute("title")) : null,
  };
});

/** Pose une valeur dans UN des deux champs de la boite, par le setter natif du
 *  prototype puis un evenement `input` qui bouillonne : ces champs sont
 *  CONTROLES par React (`value={freitext}` / `value={wortEingabe}`), et poser
 *  `.value` a la main ne reveille aucun `onChange`. C est le meme geste que
 *  `feldSetzen` de `_rz-el-gemeinsam.mjs`, restreint a la boite. */
const frageFeldSetzen = (page, welches, wert) => page.evaluate(({ welches, wert }) => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return { ok: false, grund: "la boite n est plus a l ecran" };
  const alle = [...m.querySelectorAll(".frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const el = welches === "wort" ? alle.find(istWort) : alle.find((e) => !istWort(e));
  if (!el) return { ok: false, grund: `aucun champ « ${welches} » dans la boite` };
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wert: String(el.value || "") };
}, { welches, wert });

/** Attend la boite, y ecrit `text` si elle demande une saisie, VERIFIE qu elle
 *  parle bien de l objet vise (`erwarte`), et CONFIRME.
 *  Un geste arrete sur une boite de dialogue ne rend ni erreur ni compte :
 *  c est ici que se perdent les faux verts. On mesure l EFFET du clic (la
 *  boite se referme), jamais le clic.
 *
 *  UNE BOITE QUI DISPARAIT N EST PAS UNE CONFIRMATION (revue 2-3).
 *  Dans Bestaetigen.jsx, le SEUL chemin qui appelle la porte est
 *  `onClick={() => frei && onOk && onOk(freitext)}` sur `.m-actions .btn-prim`
 *  (l.143-150). Le « × » de l en-tete, le clic sur le fond `.modal-bg` et la
 *  touche Echap appellent tous `onAbbrechen` : la boite se ferme et RIEN n est
 *  ecrit. Rendre `ok: true` dans ce cas livrait a l appelant l assurance que
 *  la question avait ete tranchee, et le pupitre lisait ensuite « la carte ne
 *  passe pas angenommen » au lieu de « la question a ete annulee ».
 *
 *  `erwarte` : les textes que la boite DOIT contenir (le nom de l homme, par
 *  exemple). La boite nomme l objet ; confirmer sans la relire, c est signer
 *  sans lire. On n y met jamais un montant : `eur()` pose une espace
 *  insecable que l ecran n ecrit pas toujours de la meme facon.
 *
 *  23.09.2026 — LE MOTIF DEVIENT OBLIGATOIRE, ET C EST UNE TRACE.
 *  Les boites des gestes destructeurs recoivent un champ `eingabe` en
 *  `pflicht` : `frei = wortStimmt(...) && (!eingabe.pflicht || !!freitext.trim())`
 *  (grep « const frei = » dans src/components/Bestaetigen.jsx). Le bouton
 *  `.m-actions .btn-prim` reste donc `disabled` tant que le motif est vide, et
 *  une recette qui ne remplit rien reste plantee devant une boite qu elle ne
 *  sait pas fermer.
 *  Ce qu on ecrit dedans n est pas un remplissage : c est la MARQUE du geste
 *  (`${PRAEFIX} <ancre> <jour>`, la meme que le motif ecrit dans le formulaire
 *  de la carte). Elle redescend par `onOk(freitext)` jusqu au Verlauf et aux
 *  cartes, et c est exactement ce dont l idempotence de ce lot a besoin : au
 *  tour suivant, la recette retrouve SON propre geste au lieu d en poser un
 *  second.
 *  ON NE CONTOURNE PAS LE CHAMP. Si le bouton reste ferme APRES avoir rempli
 *  tout ce que la boite demande, c est un fait a DIRE : on nomme le champ
 *  encore vide et le `title` du bouton ferme, et on rend faux. Aucun clic n est
 *  force sur un bouton `disabled`, aucune porte du magasin n est appelee
 *  par-dessus l ecran. */
async function frageBestaetigen(page, { text = null, sekunden = 40, erwarte = [] } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let boite = null;
  for (;;) {
    boite = await frageLesen(page);
    if (boite) break;
    if (Date.now() >= fin) return { ok: false, grund: "la boite de la maison (.modal.frage-box) ne s est pas ouverte" };
    await warten(300);
  }
  // La marque du lot, jamais une chaine vide : un motif Pflicht vide laisse le
  // bouton ferme, et un motif anonyme ne sert a personne au tour suivant.
  const marke = String(text || "").trim() ? String(text).trim() : `${PRAEFIX} Dialog ${STANDARD_TAG}`;
  const gefuellt = [];
  if (boite.motivFeld) {
    const pose = await frageFeldSetzen(page, "motiv", marke);
    if (!pose.ok)
      return { ok: false, boite, abgebrochen: true,
        grund: `la boite « ${boite.titel || "?"} » demande un motif (champ ${boite.motivFeld.tag}.frage-voll, aria-label « ${boite.motivFeld.label || "-"} ») et il n a pas pu etre rempli : ${pose.grund} — on n a PAS confirme` };
    gefuellt.push(`motif « ${marke} » dans le ${boite.motivFeld.tag}.frage-voll`);
    await warten(300);
  }
  if (boite.wortFeld) {
    // Le mot exige est le `placeholder` du champ (Bestaetigen.jsx :
    // `placeholder={wort}`), le seul endroit ou il se lit sans traduction.
    const wort = boite.wortFeld.platzhalter;
    if (!wort)
      return { ok: false, boite, abgebrochen: true,
        grund: "la boite demande un MOT a recopier (input.frage-voll[autocapitalize=characters]) mais son champ ne porte aucun placeholder : le mot exige n est pas lisible a l ecran, on ne confirme pas au hasard" };
    const pose = await frageFeldSetzen(page, "wort", wort);
    if (!pose.ok)
      return { ok: false, boite, abgebrochen: true,
        grund: `la boite « ${boite.titel || "?"} » demande le mot « ${wort} » et son champ n a pas pu etre rempli : ${pose.grund} — on n a PAS confirme` };
    gefuellt.push(`mot « ${wort} »`);
    await warten(300);
  }
  const manque = (erwarte || []).filter((t) => t && !String(boite.txt || "").includes(String(t)));
  if (manque.length)
    return { ok: false, boite, abgebrochen: true,
      grund: `la boite ne nomme pas l objet vise (${JSON.stringify(manque)} absent(s) de son texte) : on n a PAS confirme — une boite qui parle d une autre ligne ferait signer sur le voisin` };
  let dernier = boite;
  for (;;) {
    dernier = await frageLesen(page);
    if (!dernier)
      return { ok: false, boite, abgebrochen: true,
        grund: "la boite s est fermee SANS le clic de confirmation : dans src/components/Bestaetigen.jsx seul « .m-actions .btn-prim » appelle la porte (grep « m-actions » puis « onOk(freitext) ») — le « × », le fond .modal-bg et la touche Echap sont des ANNULATIONS. Rien n a ete pose" };
    if (dernier.okOffen) break;
    if (Date.now() >= fin) {
      const leer = [
        dernier.motivFeld && dernier.motivFeld.leer ? `le motif (${dernier.motivFeld.tag}.frage-voll, aria-label « ${dernier.motivFeld.label || "-"} »)` : null,
        dernier.wortFeld && dernier.wortFeld.leer ? `le mot (input.frage-voll[autocapitalize=characters], attendu « ${dernier.wortFeld.platzhalter || "?"} »)` : null,
      ].filter(Boolean);
      return { ok: false, boite: dernier, gefuellt,
        grund: `le bouton d action de la boite reste ferme (« ${dernier.okLabel || "?"} », title : « ${dernier.okTitel || "aucun"} ») apres avoir rempli ${gefuellt.length ? gefuellt.join(" et ") : "rien (la boite n offre aucun champ)"} : `
          + `${leer.length ? "champ(s) encore vide(s) : " + leer.join(" et ") : "aucun champ n est vide, la boite refuse pour une autre raison"}. `
          + "On ne force pas un clic sur un bouton disabled et on n appelle pas la porte du magasin par-dessus l ecran : rien n a ete pose" };
    }
    await warten(300);
  }
  const clique = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  if (!clique) return { ok: false, boite: dernier, gefuellt, grund: "le bouton d action de la boite n a pas pu etre clique" };
  for (let i = 0; i < 40; i++) {
    await warten(300);
    if (!(await frageLesen(page))) return { ok: true, boite, gefuellt, motiv: boite.motivFeld ? marke : null };
  }
  return { ok: false, boite, gefuellt, grund: "la boite est restee ouverte apres le clic de confirmation" };
}

/** Relit une carte jusqu a ce que `pruefung(carte)` soit vrai, ou jusqu au
 *  cap.
 *
 *  17.09.2026 — QUARANTE-CINQ SECONDES JUGEAIENT UNE ECRITURE ENCORE EN FILE.
 *  Sous le balayage, huit profils ecrivent en meme temps ; le magasin
 *  serialise PAR CLE (src/lib/storage.js, `sSeriell` l.1233-1265) et chaque
 *  commande Kraftstoff traine ses suites derriere elle : une ligne de Verlauf
 *  sur `state:eventlog`, que les huit profils se disputent, puis les cloches
 *  sur `state:notifv2`. Une ecriture met alors UNE A TROIS MINUTES a
 *  redescendre a l ecran. Le cap de 45 s rendait FAIL sur un fait
 *  parfaitement ecrit, et le pupitre allait chercher un defaut d ecran.
 *
 *  Deux changements, dans cet ordre (REZEPTE §7.14 et §7.16) :
 *   ① le cap passe a trois minutes, ce qui couvre la file observee ;
 *   ② avant de RENDRE le rouge, on attend une derniere fois que les ecritures
 *     en vol soient parties (`schreibungenAbwarten` compte
 *     `window.__josanInFlight`, pose par le lanceur) et on relit. Rendre faux
 *     pendant que la page ecrit encore, c est accuser l ecran d un fait qui
 *     n est pas encore arrive.
 *  Ce qu on ne fait toujours PAS ici : recharger. Un rechargement par-dessus
 *  une ecriture en vol la perd — seul l appelant, qui sait ce qu il vient de
 *  poser, a le droit de le decider (et une seule fois). */
async function warteAufKarte(page, art, schluessel, pruefung, { sekunden = 240 } = {}) {
  const lecteur = art === "anfrage" ? anfragenLesen : belegeLesen;
  const depart = Date.now();
  let carte = null;
  let letzteChance = false;
  for (;;) {
    carte = parSchluessel(await lecteur(page), schluessel);
    if (carte && pruefung(carte)) return { ok: true, carte, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) {
      if (letzteChance) break;
      letzteChance = true;
      // La derniere chance : les ecritures en vol d abord, la lecture ensuite.
      await schreibungenAbwarten(page, 240).catch(() => null);
      await warten(1500);
      continue;
    }
    await warten(700);
  }
  return { ok: false, carte, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
}

/** Les toasts depuis le dernier releve, en une phrase lisible. Un refus du
 *  magasin ne laisse rien dans le champ : il ne vit QUE la. */
async function toastsWort(page) {
  const l = await toastsHolen(page);
  return (l || []).map((t) => `${t.typ}: ${t.text}`).join(" | ");
}

// ============================================================
//  4. LES PRECONDITIONS, FABRIQUEES A L ECRAN
// ============================================================

/** LE TRI DES CANDIDATS, RETOURNE LE 17.09.2026.
 *
 *  Il preferait OCTOBRE (`istOktober`), parce qu a l epoque le verrou du mois
 *  ne mordait que sur une Besonderheit : octobre etait le choix sans risque.
 *  Depuis que `monatAus` lit « 07.10.26 » (repository.js l.293-303), c est
 *  l inverse : sur ce staging 2026-10 est CLOS, et preferer octobre c est
 *  choisir a coup sur le seul mois que toutes les portes refusent.
 *
 *  Le tri n invente aucun mois « sain » : il se contente d ECARTER ceux dont
 *  une porte a deja dit, dans CE lauf, qu ils etaient clos. Tant que rien n a
 *  ete refuse, l ordre de l ecran (FIFO, logic.js#leitstandSortiert) est
 *  respecte — c est celui que la fiche decrit. */
const gutenMonatZuerst = (liste) => [...liste].sort((a, b) => {
  const ka = GESPERRTE_MONATE.has(monatDerKarte(a)) ? 1 : 0;
  const kb = GESPERRTE_MONATE.has(monatDerKarte(b)) ? 1 : 0;
  return ka - kb;
});

/** LA GARDE, EXIGEE (24.09.2026, decision de le propriétaire, 14 h, reco n°⑨).
 *
 *  La carte DOIT porter au moins un justificatif, chacun doit s OUVRIR, et la
 *  garde doit se LEVER apres : c est la seule facon qu un « ✓ Annehmen » ou un
 *  « ✕ Ablehnen » dise quelque chose de `dateiGeprueft`. Sans piece, la garde
 *  est levee d office (`[].every(...)`), et les PASS du 24.09 le disaient sans
 *  le savoir : `dokumente_geoeffnet: { geoeffnet: 0 }`.
 *
 *  Le contrat ./_ks-beleg.mjs fait le travail et nomme chaque bord : aucune
 *  piece → BLOCKED `ohneBeleg` (la semence est nue) ; piece annoncee mais
 *  introuvable → BLOCKED (la garde tomberait par la porte de secours de
 *  DateiLink.jsx sans qu aucun justificatif ait ete vu) ; toutes ouvertes et la
 *  garde ne se leve pas → FAIL. `neuMontieren` change de volet et revient :
 *  une carte restee montee depuis un geste precedent garde son `geoeffnet` et
 *  arriverait desarmee sans que la garde soit en cause.
 *
 *  Rend { ok: true, beleg } ou { ok: false, statut, grund, ohneBeleg?, lu }. */
async function belegePflicht(page, schluessel) {
  return ksBelegeOeffnen(page, { schluessel }, {
    sekunden: 240,
    // 24.09.2026 (correcteur) — LE REMONTAGE REND SON VERDICT. `ksVoletWechsel`
    // rend `{ ok:false, grund }` apres 30 s sans que le volet soit devenu
    // actif : son resultat etait jete, et le contrat concluait « LA GARDE NE
    // MORD PAS » — un FAIL au nom de l application pour un ecran que la
    // recette n avait pas su changer. Les deux bascules doivent aboutir.
    neuMontieren: async () => {
      const aus = await ksVoletWechsel(page, VOLET.belege);
      if (!aus.ok) return { ok: false, grund: `aller au volet « ${VOLET.belege} » : ${aus.grund}` };
      const zurueck = await ksVoletWechsel(page, VOLET.anfragen);
      if (!zurueck.ok) return { ok: false, grund: `revenir au volet « ${VOLET.anfragen} » : ${zurueck.grund}` };
      return { ok: true };
    },
  });
}

/** Ouvre toutes les pieces jointes d une carte : sans elles, « ✓ Annehmen »
 *  et « ✕ Ablehnen » restent desactives (dateiGeprueft, LeitstandAnfragen.jsx
 *  l.77 et l.343-347). Rend ce qui a ete ouvert et si les boutons se sont liberes.
 *
 *  24.09.2026 — CE CHEMIN NE SERT PLUS QU A LA CHAINE S. Les chaines A, R et V
 *  passent par `belegePflicht` : elles EXIGENT une piece. La semence S, elle,
 *  est celle de la sequence finale (argent reel, fenetre armee) et n entre pas
 *  dans la decision du 24.09 : son ancre dit dans son `lu` ce qu elle a ouvert,
 *  fut-ce rien, et ne le cache pas. */
async function dokumenteOeffnen(page, schluessel) {
  const combien = await page.evaluate((k) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
    const c = [...document.querySelectorAll(".kf-item")].filter((x) => !!x.querySelector(".kf-lt-betraege"))
      .find((x) => [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === k);
    if (!c) return -1;
    const bs = [...c.querySelectorAll(".kf-datei button.linkbtn")];
    bs.forEach((b) => { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); });
    return bs.length;
  }, schluessel);
  if (combien <= 0) return { geoeffnet: Math.max(0, combien), knoepfeOffen: null };
  // L ouverture passe par `getFile` : elle est asynchrone. On attend le FAIT.
  const r = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.annehmenOffen || c.ablehnenOffen, { sekunden: 90 });
  return { geoeffnet: combien, knoepfeOffen: r.ok };
}

/** Une Anfrage au statut « eingereicht » QUI PORTE NOTRE MARQUE.
 *  Rend { ok, schluessel, carte, vorbedingung, grund }.
 *
 *  CE QUE CETTE FONCTION NE FAIT PLUS. Elle prenait la premiere demande
 *  ouverte de la file — c est-a-dire une demande de la campagne, que l ancre
 *  appelante allait ensuite trancher, accepter ou corriger — et, a defaut, elle
 *  ROUVRAIT un refus de la campagne (effacant son « ✕ Ablehnungsgrund » de
 *  l ecran) pour s en fabriquer une. Les deux chemins consommaient un dossier
 *  de le propriétaire. Elle ne retient desormais qu une carte marquee `BE-KS1`.
 *
 *  Les deux gestes de retour restent ecrits plus bas (`wiederOeffnenTun`,
 *  `ablehnenTunIntern`, `annehmenTun`, `korrigierenTunIntern`) : ils sont
 *  exacts, ils ont juste besoin d un objet a nous. */
async function sorgeFuerEingereichte(page, o, g, { motifWas = "Vorbedingung wieder geoeffnet", kette = null } = {}) {
  // 23.09.2026 — LA CHAINE EST OBLIGATOIRE. `istUnsere` seul laissait deux
  // chaines se disputer la meme carte (et, avant elles, une semence unique
  // consommee par la premiere ancre venue). Chaque appelant nomme la sienne.
  if (!KETTE[kette])
    return { ok: false, grund: `appel sans chaine de semence (« ${kette} ») : ce lot ne choisit jamais « la premiere carte marquee »` };
  let liste = await anfragenLesen(page);
  const unsere = liste.filter((c) => traegtKette(c, kette));
  const offene = gutenMonatZuerst(unsere.filter((c) => c.pastille === "orange" && (c.hatAnnehmen || c.hatAblehnen)));
  if (offene.length) {
    const c = offene[0];
    // 24.09.2026 — LA PIECE EST EXIGEE, ET TOUJOURS OUVERTE. Plus de
    // `c.dateienZuOeffnen ? … : { geoeffnet: 0 }` : une carte sans piece
    // passait ici en silence, garde levee d office, et l ancre rendait PASS
    // sur une decision qui ne prouvait rien de `dateiGeprueft`.
    const doc = await belegePflicht(page, c.schluessel);
    if (!doc.ok) {
      return { ok: false, statut: doc.statut, lu: doc.lu,
        grund: doc.ohneBeleg
          ? `${doc.grund}. La semence « ${ketteMarke(kette)} » de « ${c.name} » est NUE : elle a ete posee avant la decision de le propriétaire du 24.09, 14 h, `
            + "ou son depot n a pas porte son justificatif. Le semoir `SAAT[\"kraftstoff-saat\"]` de be/mitarbeiter-2.mjs en pose desormais une qui porte "
            + "un PNG marque par la recette (marque de generation « -BELEG ») : c est lui qu il faut rejouer, et cette semence-ci n est plus visee par ce lot"
          : doc.grund };
    }
    liste = await anfragenLesen(page);
    const frisch = parSchluessel(liste, c.schluessel) || c;
    if (!frisch.annehmenOffen && !frisch.ablehnenOffen)
      return { ok: false, statut: "FAIL", grund: `la carte « ${c.name} » est bien « eingereicht » et ses ${doc.beleg.dateien} justificatif(s) ont ete ouverts et vus (${JSON.stringify(doc.beleg.geoeffnet)}), mais ses deux boutons restent fermes : la garde « Bitte zuerst den hochgeladenen Beleg öffnen » ne se leve pas` };
    // `warOffen` : la demande etait DEJA « eingereicht » en arrivant. Un
    // appelant qui la refuse ensuite change l etat du monde ; s il vient de la
    // rouvrir lui-meme (cas plus bas), la refuser ne fait que la remettre
    // comme il l a trouvee. Cette nuance decide d un FAIL.
    return { ok: true, schluessel: c.schluessel, carte: frisch, warOffen: true,
      vorbedingung: `la semence « ${ketteMarke(kette)} » attendait dans la file (« ${c.name} ») : aucun dossier de la campagne n a ete touche`,
      dokumente: doc.beleg };
  }

  // Un refus A NOUS peut encore etre rouvert : c est defaire ce que la recette
  // a fait elle-meme, ce qui est permis. Un refus de la campagne, jamais.
  const refusees = gutenMonatZuerst(unsere.filter((c) => c.pastille === "rot" && c.revKnopf.some((t) => t.startsWith("↩"))));
  if (!refusees.length) {
    // 17.09.2026 — ON DIT AUSSI CE QUI EST ARRIVE A LA SEMENCE. Une demande
    // marquee qui est passee « angenommen » n est pas une semence perdue : elle
    // a ete CONSOMMEE par `kraftstoff-annehmen`, joue en premier dans le plan,
    // et la fiche interdit de la ramener (« son argent est deja parti »). Sans
    // cette phrase, le pupitre cherche une semence qui est sous ses yeux.
    const angenommene = unsere.filter((c) => c.pastille === "gruen" || c.pastille === "grau");
    return { ok: false,
      grund: `${saatFehlt(`aucune Anfrage de la chaine « ${ketteMarke(kette)} » au statut « eingereicht » ni « abgelehnt »`, kette)} `
        + `Vu au volet Anfragen : ${liste.length} carte(s), dont ${unsere.length} de cette chaine`
        + (angenommene.length
          ? ` — et ${angenommene.length} d entre elles est/sont DEJA liberee(s) (« ${angenommene.map((c) => c.name).join(", ")} », pastille ${angenommene.map((c) => c.pastille).join("/")}) : `
            + "la chaine l a deja menee plus loin, elle ne revient jamais a « eingereicht »"
          : "") + "." };
  }

  const cible = refusees[0];
  const grundText = motiv(g, motifWas);
  const r = await wiederOeffnenTun(page, cible.schluessel, grundText);
  if (!r.ok) {
    // Le refus du magasin ne vit QUE dans le toast : on le lit ici, une fois,
    // et on le remonte a l appelant au lieu de le laisser se perdre.
    const toast = await toastsWort(page);
    if (istMonatsAbsage(toast)) {
      GESPERRTE_MONATE.add(monatAusAbsage(toast));
      return { ok: false, monatsAbsage: toast,
        grund: monatsGrund(toast, `la porte « ↩ Entscheidung zurücknehmen » refuse de rendre a la file la demande marquee de « ${cible.name} »`) };
    }
    return { ok: false, toasts: toast || null,
      grund: `la porte « ↩ Entscheidung zurücknehmen » n a pas rendu a la file la demande marquee de « ${cible.name} » : ${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };
  }
  // 24.09.2026 — meme exigence sur le chemin qui ROUVRE son propre refus : la
  // carte remonte a la file, et sa piece se rouvre (le composant a ete
  // demonte, `geoeffnet` est vide de nouveau).
  const doc = await belegePflicht(page, cible.schluessel);
  if (!doc.ok) {
    return { ok: false, statut: doc.statut, lu: doc.lu,
      grund: doc.ohneBeleg
        ? `${doc.grund}. La semence « ${ketteMarke(kette)} » de « ${cible.name} », rouverte par ce geste, est NUE : `
          + "rejouer le semoir `SAAT[\"kraftstoff-saat\"]` de be/mitarbeiter-2.mjs, qui pose une Anfrage portant son justificatif"
        : doc.grund };
  }
  const frisch = parSchluessel(await anfragenLesen(page), cible.schluessel);
  if (!frisch || (!frisch.annehmenOffen && !frisch.ablehnenOffen))
    return { ok: false, statut: "FAIL", grund: `la demande de « ${cible.name} » est revenue a la file, ses ${doc.beleg.dateien} justificatif(s) ont ete ouverts et vus, mais ses boutons restent fermes (${frisch ? frisch.dateien : "?"} piece(s) jointe(s) lue(s) sur la carte)` };
  // `warOffen: false` : cette demande etait REFUSEE en arrivant, et c est la
  // recette qui vient de la rouvrir. La refuser de nouveau la remet dans
  // l etat ou le lauf l a trouvee.
  return { ok: true, schluessel: cible.schluessel, carte: frisch, warOffen: false,
    vorbedingung: `un refus DE LA RECETTE sur « ${cible.name} » a ete rouvert pour fabriquer une demande decidable (motif « ${grundText} »)`,
    dokumente: doc.beleg };
}

/** Le geste « ↩ Entscheidung zurücknehmen », isole pour servir aussi de
 *  precondition. */
async function wiederOeffnenTun(page, schluessel, grundText) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.btn-ghost.sm", { text: "↩" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ↩ … » de la carte tranchee est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", grundText);
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  await toastsLeeren(page);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ↩ Wieder öffnen » du formulaire est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "orange" && c.historie.some((h) => h.includes(grundText)), { sekunden: 240 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne redevient pas « eingereicht » avec la ligne « ↩ … ${grundText} » en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} »)` };
  torMerken(attendu.carte);   // `anfrageWiederOeffnen` appelle `monatsTor`
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}

/** Le geste « ✓ Annehmen », isole : il sert aussi a fabriquer une carte
 *  « freigegeben » quand le volet Belege n en porte aucune. */
async function annehmenTun(page, schluessel, { betrag = null, notizText, name = null }) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.bst-ok");
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ✓ Annehmen » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  if (betrag != null) {
    const b = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-betraege input.kf-betrag", betrag.toFixed(2));
    if (!b.ok) return { ok: false, grund: `le champ « Freigegeben » est introuvable (${b.grund})` };
    await warten(300);
  }
  const notiz = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", notizText);
  if (!notiz.ok) return { ok: false, grund: `le champ de la Bearbeitungs-Notiz ne s est pas ouvert (${notiz.grund})` };
  await warten(400);
  await toastsLeeren(page);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ✓ Annehmen & senden » est introuvable ou ferme (${envoi.grund})` };
  // La boite nomme l homme, la mission et le montant (grep « Anfrage freigeben? »
  // dans LeitstandAnfragen.jsx). On exige d y relire le NOM avant de signer —
  // pas le montant : `eur()` pose une espace insecable que l ecran n ecrit pas
  // toujours ainsi. Et si cette boite demande un motif, elle recoit LA MEME
  // marque que la Bearbeitungs-Notiz de la carte : le Verlauf et la carte
  // portent alors le meme texte, et le tour suivant reconnait ce geste-ci.
  const boite = await frageBestaetigen(page, { text: notizText, erwarte: name ? [name] : [] });
  if (!boite.ok) return { ok: false, grund: `la question « Anfrage freigeben? » : ${boite.grund}`, boite: boite.boite };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "gruen" && c.hinweise.some((h) => h.includes(notizText)), { sekunden: 240 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite,
    grund: `la carte ne passe pas « angenommen » avec sa Notiz « ${notizText} » en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} »)` };
  torMerken(attendu.carte);   // `annehmen` appelle `monatsTor(monatDerAnfrage(a))`
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite };
}

/** 23.09.2026 · LE MONTANT D UNE SEMENCE EST ZERO, ET CELA SE CONSTATE.
 *  Les semences partent a zero kilometre (be/mitarbeiter-2.mjs) : Vorschlag
 *  0,00 €, ou « — » quand la route n a pas pu etre calculee. On libere
 *  EXACTEMENT 0 € ; un Vorschlag non nul dit que la carte n est pas la
 *  semence attendue, et on n invente ni un ecart ni une justification. */
const semenceNulle = (c) => !c || c.vorschlag == null || Math.abs(c.vorschlag) < 0.005;
const semenceNonNulle = (c, kette) => `la semence « ${ketteMarke(kette)} » de « ${c.name} » porte un Vorschlag de ${eur(c.vorschlag)} : `
  + "le semoir la depose a zero kilometre (depart = arrivee = detour), elle devrait porter 0,00 €. On ne libere rien : "
  + "liberer ce montant ferait partir de l argent, liberer 0 € imposerait une justification d ecart que la semence ne merite pas";

/** Une carte du volet Belege en phase « freigegeben » sans perte reconnue :
 *  trouvee, ou fabriquee en acceptant une demande.
 *
 *  `kette` : la chaine de semence dont la transaction est servie (« A » par
 *  defaut, « V » pour la paire Belegverlust quand elle existe). Depuis le
 *  23.09.2026 une transaction TROUVEE de la campagne ne convient plus a aucun
 *  appelant, pas meme « 🔔 Erinnern » : sa relance fait monter
 *  `erinnerungsStufe`, qui compte pour une retenue sur salaire.
 *
 *  17.09.2026 — LA CARTE MARQUEE D HIER SE RECONNAIT (regle du rejeu). Il
 *  etait ecrit ici qu une transaction ne pouvait etre « a nous » que si la
 *  recette venait de la creer dans CE lauf. C est faux quand la semence est une
 *  BESONDERHEIT : `TransaktionsKarte` rend son motif dans `.kf-item-g`
 *  (LeitstandBelege.jsx l.239-243), marque comprise. On cherche donc d abord la
 *  carte MARQUEE — celle que le lot a deja servie au tour precedent — avant
 *  d en fabriquer une seconde. Fabriquer deux fois, c est deux versements. */
async function sorgeFuerFehlendenBeleg(page, o, g, { was = "Vorbedingung Freigabe", kette = "A" } = {}) {
  // 23.09.2026 — LA CHAINE, ET ELLE SEULE. Le mode « une transaction trouvee
  // convient pour un geste additif » est retire : « 🔔 Erinnern » fait monter
  // `erinnerungsStufe`, qui compte pour une retenue sur salaire, et aucune
  // porte ne le fait redescendre. Tous les appelants passent par leur chaine.
  if (!KETTE[kette])
    return { ok: false, grund: `appel sans chaine de semence (« ${kette} ») : ce lot ne prend jamais une transaction trouvee` };
  let liste = await belegeLesen(page);
  const offene = liste.filter((c) => c.phase === "freigegeben" && c.hatErinnern
    && !c.bloecke.some((b) => b.zeichen === "🚫"));
  // ① LA NOTRE D ABORD : rejouer ne doit pas fabriquer un second versement
  //    quand celui d hier attend encore son Tankbeleg. Elle se reconnait a sa
  //    marque de chaine, rendue dans `.kf-item-g` (la Besonderheit).
  // `torBestanden` : une porte gardee par `monatsTor` a-t-elle laisse passer
  // une ecriture sur CE mois dans CE lauf (`TOR_MONATE`) ? C est le constat
  // positif de la porte de retour que la paire Belegverlust exige. Le second,
  // le Vorspiel du conducteur, est lu par l appelant (`vorspielSagtOffen`).
  const unsereOffene = offene.filter((c) => istKetteBeleg(c, kette));
  if (unsereOffene.length) {
    const c = unsereOffene[0];
    const ausTourVorher = !EIGENE_BELEGE.has(c.schluessel);
    EIGENE_BELEGE.add(c.schluessel);
    return { ok: true, schluessel: c.schluessel, carte: c, ausTourVorher,
      torBestanden: torBestandenFuer(c),
      vorbedingung: `aucune : la transaction de la chaine « ${ketteMarke(kette)} » attendait deja son Tankbeleg `
        + `(« ${c.name} » · « ${c.gruppe} ») — relue, jamais refaite` };
  }

  // Rien d utilisable a l ecran : on la fabrique en acceptant la semence de
  // la chaine, a 0 €. On ECARTE un Mitarbeiter dont le solde est negatif :
  // l Aufrechnung, si elle est deverrouillee pour lui, deduirait sa dette du
  // versement — meme a 0 € la ligne « aufrechnung » ne partirait pas, mais on
  // ne s en remet pas a une arithmetique pour toucher une dette de campagne.
  const salden = await saldenLesen(page);
  const negatifs = new Set((salden || []).filter((s) => s.saldo != null && s.saldo < 0).map((s) => s.name));

  const vAnf = await volet(page, VOLET.anfragen);
  if (!vAnf.ok) return { ok: false, grund: `aucune transaction « Beleg fehlt » de la chaine « ${ketteMarke(kette)} », et le volet Anfragen n a pas pu etre ouvert pour en fabriquer une : ${vAnf.grund}` };
  const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: `${was} wieder geoeffnet`, kette });
  if (!pret.ok) return { ok: false, monatsAbsage: pret.monatsAbsage || null, statut: pret.statut === "FAIL" ? "FAIL" : null, lu: pret.lu || null,
    grund: `aucune transaction « Beleg fehlt » de la chaine « ${ketteMarke(kette)} » (${liste.filter((c) => c.phase === "freigegeben").length} carte(s) en phase « FREIGEGEBEN — BELEG FEHLT » a l ecran, aucune de cette chaine), `
      + `et aucune demande de cette chaine a liberer : ${pret.grund}` };
  if (negatifs.has(pret.carte.name))
    return { ok: false, grund: `la semence « ${ketteMarke(kette)} » est celle de « ${pret.carte.name} », dont le solde carburant est NEGATIF dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » : `
      + "une Freigabe toucherait l Aufrechnung d une dette de la campagne. Il faut semer sur un homme au solde non negatif" };
  if (!semenceNulle(pret.carte)) return { ok: false, grund: semenceNonNulle(pret.carte, kette) };

  const betrag = 0;
  const notizText = motiv(g, was);
  const acc = await annehmenTun(page, pret.schluessel, { betrag, notizText, name: pret.carte.name });
  if (!acc.ok) return { ok: false, grund: `la Freigabe de fabrication a echoue : ${acc.grund}` };

  const vBel = await volet(page, VOLET.belege);
  if (!vBel.ok) return { ok: false, grund: `la demande a bien ete liberee mais le volet Belege n a pas pu etre rouvert : ${vBel.grund}` };
  const depart = Date.now();
  for (;;) {
    liste = await belegeLesen(page);
    // PAR LA MARQUE, jamais par (nom, montant) : la campagne porte des
    // Freigaben a 0,00 € du meme homme.
    const exacte = liste.find((c) => c.phase === "freigegeben" && c.hatErinnern
      && traegtKette(c, kette) && !c.bloecke.some((b) => b.zeichen === "🚫"));
    if (exacte) {
      EIGENE_BELEGE.add(exacte.schluessel);
      // `annehmenTun` vient de franchir `monatsTor` sur CETTE Anfrage et l a
      // note dans `TOR_MONATE` : les portes de retour du module se gardent sur
      // le meme mois (`monatDerAnfrage`).
      return { ok: true, schluessel: exacte.schluessel, carte: exacte, torBestanden: true,
        vorbedingung: `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete liberee a ${eur(betrag)} (Notiz « ${notizText} ») pour creer la transaction en attente de Tankbeleg` };
    }
    if (Date.now() - depart > 240000) break;
    await warten(1500);
  }
  return { ok: false, grund: `la semence « ${ketteMarke(kette)} » de « ${pret.carte.name} » a bien ete liberee, mais aucune carte « FREIGEGEBEN — BELEG FEHLT » portant cette marque n apparait au volet Belege en 240 s` };
}

/** 23.09.2026 · OU EN EST LE TANKBELEG DE LA CHAINE ?
 *
 *  Remplace `sorgeFuerOffenePruefung`, qui se rabattait sur « une Prüfung
 *  trouvee dont l ecart est deja nul » : fermer le controle d un Tankbeleg de
 *  la campagne ecrivait `geprueftVon` (la sonde) et `geprueftAm` (aujourd hui)
 *  a la place du Kraftstoff-Manager, passait l Anfrage « abgeschlossen » et
 *  rangeait le ticket au Postfach de sa Baustelle (`belegAutoZuordnen`).
 *  Seul le Tankbeleg de la chaine se lit ici, par SA MARQUE (`.kf-item-g`).
 *  Rend { ok, carte, zustand: "offen" | "zu" } ou { ok:false, grund, lu }. */
async function pruefLage(page, kette) {
  const liste = await belegeLesen(page);
  const derKette = liste.filter((c) => istKetteBeleg(c, kette));
  const ohneAbweichung = (c) => c.belegBetrag != null && c.gesendet != null
    && Math.abs(c.belegBetrag - c.gesendet) < 0.005;
  const offen = derKette.find((c) => c.pruefungOffen) || null;
  if (offen) {
    if (!ohneAbweichung(offen))
      return { ok: false, lu: { carte: offen.txt, beleg: offen.belegBetrag, gesendet: offen.gesendet },
        grund: `la Prüfung de la chaine « ${ketteMarke(kette)} » est ouverte mais porte un ECART (🧾 Beleg ${eur(offen.belegBetrag)} ≠ Gesendet ${eur(offen.gesendet)}) : `
          + "« ✓ Eingabe behalten » rebookerait un delta au compte carburant du Mitarbeiter. Le Tankbeleg doit etre depose au montant exact verse (0,00 €)" };
    EIGENE_BELEGE.add(offen.schluessel);
    return { ok: true, carte: offen, zustand: "offen" };
  }
  const zu = derKette.find((c) => c.phase === "abgeschlossen"
    && c.bloecke.some((b) => b.zeichen === "✓" && (b.revKnopf || []).some((t) => String(t).startsWith("↩")))) || null;
  if (zu) {
    if (!ohneAbweichung(zu))
      return { ok: false, lu: { carte: zu.txt },
        grund: `le Tankbeleg de la chaine « ${ketteMarke(kette)} » est « ✓ geprüft » avec un ECART : le rouvrir puis le refermer rebookerait un delta` };
    EIGENE_BELEGE.add(zu.schluessel);
    return { ok: true, carte: zu, zustand: "zu" };
  }
  return { ok: false,
    lu: { karten: liste.length, der_kette: derKette.map((c) => ({ name: c.name, phase: c.phase, pruefung_offen: c.pruefungOffen })) },
    grund: `aucun Tankbeleg de la chaine « ${ketteMarke(kette)} » a controler ni a rouvrir `
      + `(${derKette.length ? `carte(s) de la chaine au volet Belege : ${derKette.map((c) => `${c.name} · ${c.phase}`).join(", ")}` : "aucune carte de la chaine au volet Belege"} ; `
      + `${liste.filter((c) => c.pruefungOffen).length} Prüfung(en) ouverte(s) de la campagne a l ecran, que ce lot ne touche pas). `
      + "LA PRECONDITION, DANS L ORDRE : (1) la semence deposee par le semoir `SAAT[\"kraftstoff-saat\"]` de be/mitarbeiter-2.mjs ; "
      + "(2) liberee a 0 € par « kraftstoff-annehmen » ; (3) le Tankbeleg depose par l ancre « mitarbeiter-kraftstoff-beleg » "
      + "(be/mitarbeiter-2.mjs), qui vise DESORMAIS cette marque et aucune autre carte, au montant exact verse. Le profil "
      + "mitarbeiter joue avant kraftstoff dans le tour : (3) arrive donc au tour qui SUIT (2)" };
}

/** « ✓ Eingabe behalten » sur la carte `schluessel`, relu : le bloc « ✓ », la
 *  phase « abgeschlossen », et le SOLDE du Mitarbeiter inchange (condition du
 *  PASS depuis la revue 2-3), attendu jusqu a sa convergence. Un solde absent
 *  AVANT et APRES se lit comme inchange : la ligne n existe que si une
 *  bewegung existe, et un delta non nul en ecrirait une.
 *  Rend { ok, carte, bloc, saldoBlock, saldo, dauer_s, nachladen, toasts } ou
 *  { ok:false, statut, grund, monat, toasts }. */
async function pruefungSchliessenTun(page, o, schluessel) {
  const vor = parSchluessel(await belegeLesen(page), schluessel);
  if (!vor || !vor.pruefungOffen) return { ok: false, statut: "BLOCKED", grund: "la carte n offre pas de Prüfung ouverte (.kf-pruef)" };
  const saldeVon = (l, nom) => { const s = (l || []).find((x) => x.name === nom); return s ? s.saldo : null; };
  const sv = saldeVon(await saldenLesen(page), vor.name);
  await toastsLeeren(page);
  const clic = await karteKlick(page, "beleg", schluessel, ".kf-pruef .kf-lt-akt button.bst-ok");
  if (!clic.ok) return { ok: false, statut: "FAIL", grund: `le bouton « ✓ Eingabe behalten » (.kf-pruef .bst-ok) est introuvable ou ferme (${clic.grund})` };
  const fertig = (c) => c.phase === "abgeschlossen" && !c.pruefungOffen && c.bloecke.some((b) => b.zeichen === "✓");
  let attendu = await warteAufKarte(page, "beleg", schluessel, fertig, { sekunden: 240 });
  let nachladen = null;
  if (!attendu.ok) {
    nachladen = await nachladenUndZurueck(page, o, VOLET.belege);
    if (nachladen.ok) attendu = await warteAufKarte(page, "beleg", schluessel, fertig, { sekunden: 90 });
  }
  const toasts = await toastsWort(page);
  if (!attendu.ok) {
    const monat = monatsVerdikt(toasts, `la porte « ✓ Eingabe behalten » refuse le Tankbeleg de « ${vor.name} »`);
    return { ok: false, statut: "FAIL", monat, toasts,
      grund: `la carte ne relit pas « ✓ geprüft » (bloc .kf-belegok commencant par « ✓ ») en ${attendu.dauer_s} s${nachladen ? ", ni apres rechargement de l ecran" : ""}${toasts ? ` ; toasts : ${toasts}` : ""}` };
  }
  torMerken(attendu.carte);   // `belegPruefen` appelle `monatsTor`
  let sn = null;
  const departSaldo = Date.now();
  for (;;) {
    sn = saldeVon(await saldenLesen(page), vor.name);
    if ((sv == null && sn == null) || (sv != null && sn != null && Math.abs(sv - sn) < 0.005)) break;
    if (Date.now() - departSaldo > 240000) break;
    await warten(1500);
  }
  const unveraendert = (sv == null && sn == null) || (sv != null && sn != null && Math.abs(sv - sn) < 0.005);
  const saldoBlock = { vorher: sv == null ? null : eur(sv), nachher: sn == null ? null : eur(sn), unveraendert };
  if (!unveraendert)
    return { ok: false, statut: "FAIL", toasts, saldoBlock,
      grund: `« ✓ Eingabe behalten » a DEPLACE de l argent : le solde carburant de « ${vor.name} » passe de ${sv == null ? "aucune ligne" : eur(sv)} a ${sn == null ? "aucune ligne" : eur(sn)}. `
        + "La semence a pourtant « 🧾 Beleg » egal a « Gesendet » : le magasin a rebooke un delta contre un `verbuchtDifferenz` non nul (grep « async belegPruefen » puis « const delta » dans src/modules/kraftstoff/repository.js)" };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, nachladen, toasts,
    bloc: (attendu.carte.bloecke.find((b) => b.zeichen === "✓") || {}).txt || null,
    saldoBlock,
    saldo: sv == null && sn == null
      ? `aucune ligne de solde pour « ${vor.name} » avant ni apres : aucune bewegung n a ete ecrite`
      : `solde de « ${vor.name} » identique avant et apres (${eur(sv)}), apres attente de sa convergence` };
}

/** Le geste « ↩ Prüfung wieder öffnen », isole. */
async function pruefungWiederOeffnenTun(page, schluessel, grundText) {
  const ouvre = await karteKlick(page, "beleg", schluessel, "button.btn-ghost.sm", { text: "↩", block: "✓" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ↩ Prüfung wieder öffnen » du bloc « ✓ » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await karteSchreiben(page, "beleg", schluessel, ".kf-revision textarea", grundText, { block: "✓" });
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  await toastsLeeren(page);
  const envoi = await karteKlick(page, "beleg", schluessel, ".kf-revision button.bst-ok", { block: "✓" });
  if (!envoi.ok) return { ok: false, grund: `le bouton de confirmation du RevisionKnopf est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "beleg", schluessel,
    (c) => c.phase === "beleg_erhalten" && c.pruefungOffen, { sekunden: 240 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne revient pas dans « 🔍 BELEG ERHALTEN — PRÜFUNG » en ${attendu.dauer_s} s (phase lue : « ${attendu.carte ? attendu.carte.phase : "carte absente"} », Prüfung ouverte : ${attendu.carte ? attendu.carte.pruefungOffen : "?"})` };
  torMerken(attendu.carte);   // `pruefungWiederOeffnen` appelle `monatsTor`
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}

/** Le refus de QUOTA du magasin, et lui seul : « bereits 1× in 2026-09 —
 *  Grenze 1/Monat ». C est le seul refus qui prouve qu AUCUNE ecriture n a eu
 *  lieu et qu on peut donc regarder ailleurs.
 *
 *  23.09.2026 — LE CHIFFRE NE SE CODE PAS EN DUR. Les deux motifs imposaient
 *  « 1 ». Or la limite vient de `R.belegverlustProMonat`
 *  (grep « belegverlustProMonat » dans src/modules/kraftstoff/plausibilitaet.js,
 *  valeur reglable par `plausiRegelnMitStandard`). Reglee a 2, le refus dit
 *  « bereits 2× … Grenze 2/Monat », la lecture rendait faux, `belegverlustTun`
 *  sortait `ungewiss: true` et l ancre rendait un FAIL au motif « l ecriture a
 *  peut-etre eu lieu » alors que RIEN n avait ete ecrit. On lit le nombre au
 *  lieu de l imposer.
 *
 *  ET LE MOT ALLEMAND EST PROUVE, comme pour `MONATS_ABSAGE`. Le message est
 *  monte avec trois valeurs (grep « — Grenze » dans plausibilitaet.js) : ni la
 *  chaine entiere ni sa moitie gauche (« bereits 1× in 2026-09 ») ne peuvent
 *  etre une clef de `src/i18n.auto.js`, et « Grenze » n y apparait que dans
 *  « Umweg-Grenze », qui est un autre texte. Les trois chemins de `tt()`
 *  echouent, la chaine sort en allemand dans les six langues.
 *  Le second motif est en outre RESSERRE (il exigeait seulement « Monat »
 *  quelque part, ce que porte aussi le refus de mois clos) : il demande
 *  desormais la forme complete « bereits N× in AAAA-MM ». */
const istQuotenAbsage = (toast) => /Grenze\s*\d+\s*\/\s*Monat/i.test(String(toast || ""))
  || /bereits\s*\d+\s*×\s*in\s*\d{4}-\d{2}/i.test(String(toast || ""));

/** Le geste « 🚫 Beleg verloren », isole.
 *
 *  POURQUOI CETTE BOUCLE NE COURT PLUS. Elle enchainait les candidats des que
 *  la carte ne relisait pas son bloc « 🚫 » en 30 s. Or la lecture du signe
 *  etait fausse (demi-surrogat, voir l en-tete) : la relecture echouait
 *  TOUJOURS, alors meme que l ecriture avait eu lieu. Un seul lauf posait donc
 *  « Beleg verloren » sur autant de transactions de campagne qu il y avait de
 *  candidats, consommait le quota mensuel de chacun de ces hommes, arretait
 *  chez chacun la chasse au justificatif — puis rendait BLOCKED, sans que rien
 *  ne soit repris ni personne prevenu.
 *
 *  Desormais : on ne passe au candidat suivant QUE si le magasin a dit son
 *  refus de quota dans son toast. Toute autre issue arrete la boucle, parce
 *  qu on ne sait pas si l ecriture a eu lieu — et une ecriture inconnue sur un
 *  homme interdit d en toucher un second.
 *
 *  Les selecteurs visent des ENFANTS DIRECTS du bloc d actions : le
 *  RevisionKnopf d un autre bloc porte les memes classes. */
async function belegverlustTun(page, candidats, grundText) {
  const essais = [];
  for (const c of candidats) {
    const ouvre = await karteKlick(page, "beleg", c.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "🚫" });
    if (!ouvre.ok) { essais.push({ mitarbeiter: c.name, grund: ouvre.grund }); continue; }
    await warten(500);
    const pose = await karteSchreiben(page, "beleg", c.schluessel, ".kf-lt-akt.no-print label textarea", grundText);
    if (!pose.ok) { essais.push({ mitarbeiter: c.name, grund: `le champ « Grund des Verlusts » ne s est pas ouvert (${pose.grund})` }); continue; }
    await warten(400);
    await toastsLeeren(page);
    const envoi = await karteKlick(page, "beleg", c.schluessel, ".kf-lt-akt.no-print > button.bst-ok");
    if (!envoi.ok) { essais.push({ mitarbeiter: c.name, grund: `le bouton « ✓ Verlust erfassen » est introuvable ou ferme (${envoi.grund})` }); continue; }
    const attendu = await warteAufKarte(page, "beleg", c.schluessel,
      (x) => x.bloecke.some((b) => b.zeichen === "🚫"), { sekunden: 240 });
    if (attendu.ok) {
      // LE SOUVENIR DU LAUF, POSE ICI ET NULLE PART AILLEURS. C est le seul
      // endroit du fichier qui clique « 🚫 Beleg verloren » : les deux ancres
      // qui posent une perte passent par la, aucune ne peut oublier de
      // s inscrire. « ↩ Belegverlust zurücknehmen » lit ce souvenir pour
      // savoir si un echec de reprise laisse le monde ampute PAR CE LAUF.
      VERLUSTE_DIESES_LAUFS.add(c.schluessel);
      return { ok: true, schluessel: c.schluessel, carte: attendu.carte, dauer_s: attendu.dauer_s, essais };
    }
    const toast = await toastsWort(page);
    essais.push({ mitarbeiter: c.name, toast: toast || null,
      grund: toast || `aucun bloc « 🚫 Belegverlust erfasst » sur la carte en ${attendu.dauer_s} s` });
    if (!istQuotenAbsage(toast)) {
      // L ecriture a PEUT-ETRE eu lieu : on s inscrit quand meme. Le souvenir
      // ne sert qu a DURCIR un verdict (FAIL au lieu de BLOCKED) ; une entree
      // de trop ne peut donc jamais ramollir un rouge, une entree manquante,
      // si.
      VERLUSTE_DIESES_LAUFS.add(c.schluessel);
      return { ok: false, essais, ungewiss: true,
        grund: `le Belegverlust a ete envoye sur la transaction de « ${c.name} » et la carte n a pas relu son bloc « 🚫 » en ${attendu.dauer_s} s, `
          + `sans que le magasin ait dit son refus de quota (toast lu : « ${toast || "aucun"} »). `
          + "ON S ARRETE ICI : l ecriture a peut-etre eu lieu, et on ne pose pas un second Belegverlust sur un AUTRE homme pour le savoir. "
          + "A verifier au pupitre sur cette transaction" };
    }
    // Refus de quota : rien n a ete ecrit. On referme le formulaire et on
    // regarde le candidat suivant.
    await karteKlick(page, "beleg", c.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "✕" });
    await warten(400);
  }
  return { ok: false, essais,
    grund: `les ${candidats.length} transaction(s) candidate(s) ont toutes vu leur Belegverlust refuse par la limite « 1 par mois et par Mitarbeiter » : ${JSON.stringify(essais).slice(0, 500)}` };
}

/** 23.09.2026 · LA CHAINE DE LA PAIRE BELEGVERLUST. « BE-KS1-V » des que le
 *  semoir la porte (sa transaction ne recoit jamais de Tankbeleg : la paire
 *  se rejoue a chaque tour), sinon « BE-KS1-A » — qui perd son objet des que
 *  le Mitarbeiter y depose son Tankbeleg (tour suivant). Lu au volet Belege,
 *  puis, a defaut, au volet Anfragen (la semence V pas encore liberee). */
async function verlustKette(page) {
  if ((await belegeLesen(page)).some((c) => traegtKette(c, "V"))) return "V";
  const va = await volet(page, VOLET.anfragen);
  const hatV = va.ok ? (await anfragenLesen(page)).some((c) => traegtKette(c, "V")) : false;
  await volet(page, VOLET.belege);
  return hatV ? "V" : "A";
}

/** LA PORTE DE RETOUR D UNE PERTE, CONSTATEE AVANT DE LA POSER (lecon G).
 *  `belegverlustErfassen` n appelle ni `monatsTor` ni `revisionRechtFehler` ;
 *  `belegverlustZuruecknehmen` appelle les deux. Trois constats, du moins cher
 *  au plus sur : le droit de revision lu sur un bloc « ↩ » du volet, le mois
 *  jamais dit clos dans ce lauf, et un constat POSITIF que ce mois est ouvert
 *  — une porte gardee par `monatsTor` passee sur ce mois dans ce lauf
 *  (`TOR_MONATE`, dont `pret.torBestanden`), ou le Vorspiel du conducteur. */
function verlustTuerFeststellen(liste, pret) {
  if (!ruecknahmeTuerDa(liste))
    return { ok: false, grund: "on REFUSE de poser un Belegverlust : la porte de retour n a pas pu etre CONSTATEE. Aucun bloc « ↩ … » "
      + "n est visible dans les blocs `.kf-belegok` du volet Belege (`RevisionKnopf` s efface quand le droit manque, et les trois blocs "
      + "d une carte partagent le meme `darfRevidieren`). « 🚫 Beleg verloren » passerait quand meme ; la reprise exige `revisionRechtFehler`. "
      + `L ecran porte ${bloeckeAmSchirm(liste)} bloc(s) \`.kf-belegok\` en tout : a zero, le constat ne dit rien du droit, il dit qu il n y avait rien a lire` };
  const monat = monatDerKarte(pret.carte);
  if (monat && GESPERRTE_MONATE.has(monat))
    return { ok: false, grund: `on REFUSE de poser un Belegverlust : la transaction tient au mois ${monat}, qu une porte de ce lauf a deja dit clos. `
      + "« 🚫 Beleg verloren » passerait (pas de verrou de mois) mais « ↩ Belegverlust zurücknehmen » serait refuse (`monatsTor`)" };
  if (pret.torBestanden) return { ok: true, wie: `une porte gardee par \`monatsTor\` a laisse passer une ecriture sur ${monat || "ce mois"} dans ce lauf, et un bloc « ↩ » dit le droit de revision` };
  const vorspiel = vorspielSagtOffen(monat);
  if (vorspiel) return { ok: true, wie: `${vorspiel}, et un bloc « ↩ » dit le droit de revision` };
  return { ok: false, grund: `on REFUSE de poser un Belegverlust : aucun constat POSITIF que le mois ${monat || "?"} est ouvert. `
    + "Ni une porte gardee par `monatsTor` passee sur ce mois dans ce lauf (annehmen, freigabe-korrigieren, les deux portes de la Prüfung, "
    + "ablehnen, wieder-oeffnen), ni le Vorspiel du conducteur (docs/AUTOPILOT/VT2609/PROBE/.vorspiel-monat.json, frais de moins de six heures, "
    + "qui nomme ce mois). Poser sans ce constat, c est risquer une perte que plus personne ne peut reprendre" };
}

/** « ↩ Belegverlust zurücknehmen » sur la carte `schluessel`, relu : le bloc
 *  « 🚫 » disparait (240 s). `belegverlustZuruecknehmen` appelle `monatsTor`. */
async function verlustZuruecknehmenTun(page, schluessel, grundText) {
  const ouvre = await karteKlick(page, "beleg", schluessel, "button.btn-ghost.sm", { text: "↩", block: "🚫" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ↩ Belegverlust zurücknehmen » du bloc « 🚫 » est introuvable ou ferme (${ouvre.grund})` };
  await warten(600);
  const pose = await karteSchreiben(page, "beleg", schluessel, ".kf-revision textarea", grundText, { block: "🚫" });
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  await toastsLeeren(page);
  const envoi = await karteKlick(page, "beleg", schluessel, ".kf-revision button.bst-ok", { block: "🚫" });
  if (!envoi.ok) return { ok: false, grund: `le bouton « ↩ Zurücknehmen » est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "beleg", schluessel, (c) => !c.bloecke.some((b) => b.zeichen === "🚫"), { sekunden: 240 });
  const toast = await toastsWort(page);
  if (!attendu.ok) {
    const m = monatAusAbsage(toast);
    if (m) GESPERRTE_MONATE.add(m);
    return { ok: false, carte: attendu.carte, toast,
      grund: `le bloc « 🚫 Belegverlust erfasst » ne disparait pas en ${attendu.dauer_s} s${toast ? ` — mot pour mot : « ${String(toast).trim()} »` : ""}` };
  }
  torMerken(attendu.carte);
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, toast };
}

/** Ce qui reste quand une perte posee par la suite n est pas reprise : sur
 *  la semence, la chasse au justificatif est arretee ; chez le Mitarbeiter,
 *  le droit du mois reste consomme TANT QU ELLE N EST PAS REPRISE. */
const restHinweis = (c) => ` RESTE A REPRENDRE : la perte posee sur la semence de « ${c.name} » (${c.gruppe}) est toujours reconnue — `
  + "le droit du mois de cet homme reste consomme tant qu elle n est pas reprise (la reprise le rend depuis 47ea1501). "
  + `A REPRENDRE : volet Belege, carte « ${c.name} », bloc « 🚫 », « ↩ Belegverlust zurücknehmen », motif obligatoire ; `
  + "« kraftstoff-belegverlust » ou « kraftstoff-belegverlust-zuruecknehmen » le fait lui-meme au tour suivant.";

// ============================================================
//  24.09.2026 · « ✓ Annehmen » SUR LA CHAINE S, DANS LA FENETRE SEULEMENT.
//
//  La semence « BE-KS1-S » (mitarbeiter-2, SAAT « kraftstoff-saat-s ») porte
//  un Vorschlag NON NUL sur la Schicht du vendredi du moyeu. La liberer, c est
//  faire partir de l argent reel pour le staging (transaktion, Beleg
//  « fehlt », cloche au salarie, surveillance chefin/teamleiter/statistiker) :
//  aucune porte de l ecran ne le reprend (« une Anfrage ACCEPTEE ne se reprend
//  jamais »). C est la RESTAURATION de la photo A qui le defait :
//  state:fuelreq, state:notifv2, state:eventlog sont dans BACKUP_KEYS.
//
//  CE QUI EST RELU POUR LE PASS : la carte « BE-KS1-S » passe verte avec la
//  Notiz de ce geste et « Freigegeben » EGAL au Vorschlag que le carnet de la
//  fenetre a garde au depot ; la transaction nee de cette Freigabe se relit
//  au volet Belege (meme homme, Schicht du Probekasten). Le montant libere
//  est ecrit au carnet (`kette_s.betrag`) : c est lui que kraftstoff-2
//  (`nurKetteS`) et le Storno de l Einsatzleitung attendent.
// ============================================================
async function annehmenKetteS(page, o, g, fenster) {
  const notiz = ketteSLesen(fenster.sha);
  if (!notiz || !(notiz.vorschlag > 0)) {
    return { statut: "BLOCKED", lu: { carnet: notiz },
      grund: "chaine S : le carnet de la fenetre (SEQUENZ-STAND.json, schluss_be.kette_s, lie a l empreinte de la photo A) ne porte pas de semence deposee. "
        + "A jouer d abord, sous m01 : `be-lauf --profil mitarbeiter --saat kraftstoff-saat-s` (be/mitarbeiter-2.mjs). Rien n a ete libere" };
  }
  const ecran = await zumLeitstand(page, o);
  if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
  const vSal = await volet(page, VOLET.belege);
  const salden = vSal.ok ? await saldenLesen(page) : null;
  const v = await volet(page, VOLET.anfragen);
  if (!v.ok) return { statut: "BLOCKED", grund: v.grund };
  const liste = await anfragenLesen(page);
  const sKarten = liste.filter((c) => traegtKette(c, "S"));
  const notizText = motiv(g, "Annahme dokumentiert");

  // Le rejeu dans la meme fenetre : la Freigabe S est deja la, verte, a
  // CE montant et avec une Notiz de cette porte. On relit, on ne repose pas.
  const gruen = sKarten.filter((c) => (c.pastille === "gruen" || c.pastille === "grau")
    && (c.hinweise || []).some((h) => !h.startsWith("↩") && signaturIn(h, UNSERE_ANNAHME_NOTIZEN)));
  if (gruen.length === 1 && notiz.betrag != null && Math.abs((gruen[0].freigegeben || 0) - notiz.betrag) < 0.005) {
    return { statut: "PASS", lu: { ausTourVorher: true, kette: "S", mitarbeiter: gruen[0].name, mission: gruen[0].gruppe,
      freigegeben_relu: eur(gruen[0].freigegeben), carnet: notiz, karte: gruen[0].txt,
      hinweis: "la Freigabe de la chaine S a deja ete posee par ce geste dans CETTE fenetre : relue, pas reposee (un second versement ne se rejoue pas)" } };
  }
  const offen = sKarten.filter((c) => c.pastille === "orange" && (c.hatAnnehmen || c.hatAblehnen));
  if (offen.length !== 1) {
    return { statut: "BLOCKED", lu: { chaine_s: sKarten.map((c) => `${c.name} · ${c.pastille} · ${c.gruppe}`), carnet: notiz },
      grund: `chaine S : ${offen.length} carte(s) « BE-KS1-S » au statut « eingereicht » au volet Anfragen (attendu : exactement une). `
        + (sKarten.length ? `Cartes de la chaine lues : ${sKarten.map((c) => c.pastille).join(", ")}. ` : "")
        + "Rien n a ete libere" };
  }
  const c0 = offen[0];
  if (c0.gesperrt) return { statut: "BLOCKED", lu: { carte: c0.txt }, grund: "l ecran affiche « 🔒 Kein Schreibrecht „Kraftstoff“ » : le droit du domaine a ete retire a ce compte" };
  if (c0.vorschlag == null || Math.abs(c0.vorschlag - notiz.vorschlag) >= 0.005) {
    return { statut: "BLOCKED", lu: { carte: c0.txt, vorschlag_karte: c0.vorschlag, vorschlag_carnet: notiz.vorschlag },
      grund: `la carte « BE-KS1-S » porte un Vorschlag de ${c0.vorschlag == null ? "rien" : eur(c0.vorschlag)} et le carnet de la fenetre en garde ${eur(notiz.vorschlag)} : ce n est pas la semence de cette fenetre. Rien n a ete libere` };
  }
  const doc = c0.dateienZuOeffnen ? await dokumenteOeffnen(page, c0.schluessel) : { geoeffnet: 0, knoepfeOffen: null };
  const frisch = parSchluessel(await anfragenLesen(page), c0.schluessel) || c0;
  if (!frisch.annehmenOffen) {
    return { statut: "BLOCKED", lu: { carte: frisch.txt, dokumente: doc },
      grund: "la carte « BE-KS1-S » est « eingereicht » mais « ✓ Annehmen » reste ferme (pieces jointes non ouvertes ?)" };
  }
  const saldoMA = (salden || []).find((s) => s.name === c0.name) || null;
  const betrag = Math.round(notiz.vorschlag * 100) / 100;
  const r = await annehmenTun(page, c0.schluessel, { betrag, notizText, name: c0.name });
  const toast = await toastsWort(page);
  if (!r.ok) {
    const absage = monatsVerdikt(toast, `la porte « ✓ Annehmen & senden » refuse la semence S de « ${c0.name} »`);
    if (absage) return { ...absage, lu: { carte: c0.txt, frage: r.boite, toasts: toast } };
    return { statut: r.carte ? "FAIL" : "BLOCKED", lu: { carte: r.carte ? r.carte.txt : c0.txt, frage: r.boite, toasts: toast },
      grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };
  }
  if (r.carte.freigegeben == null || Math.abs(r.carte.freigegeben - betrag) >= 0.005) {
    return { statut: "FAIL", lu: { attendu: eur(betrag), gelesen: r.carte.freigegeben == null ? null : eur(r.carte.freigegeben), carte: r.carte.txt },
      grund: `la carte « BE-KS1-S » est « angenommen » mais « Freigegeben » vaut ${r.carte.freigegeben == null ? "rien" : eur(r.carte.freigegeben)} au lieu de ${eur(betrag)}` };
  }
  // L autre cote : la transaction nee de CETTE Freigabe (meme homme, Schicht du Probekasten).
  let belegSeite = null;
  const vb = await volet(page, VOLET.belege);
  if (vb.ok) {
    const depart = Date.now();
    for (;;) {
      const t = (await belegeLesen(page)).filter((x) => x.phase === "freigegeben" && x.name === c0.name
        && String(x.gruppe || "").includes(KETTE_S.kasten));
      if (t.length) { belegSeite = { gefunden: t.length, karte: t[0].txt, gesendet: t[0].gesendet == null ? null : eur(t[0].gesendet) }; break; }
      if (Date.now() - depart > 240000) { belegSeite = { gefunden: 0, grund: "aucune carte « FREIGEGEBEN — BELEG FEHLT » de cet homme sur le Probekasten en 240 s" }; break; }
      await warten(1500);
    }
    await volet(page, VOLET.anfragen);
  } else belegSeite = { gefunden: 0, grund: vb.grund };
  const carnet = ketteSSchreiben(fenster.sha, { betrag: r.carte.freigegeben, name: c0.name,
    anfrage: c0.schluessel, angenommen_am: new Date().toISOString() });
  return { statut: "PASS", lu: {
    kette: "S", fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h },
    mitarbeiter: c0.name, mission: c0.gruppe, dokumente_geoeffnet: doc,
    vorschlag: eur(c0.vorschlag), freigegeben_relu: eur(r.carte.freigegeben),
    pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`, notiz_relue: notizText,
    saldo_vorher: saldoMA && saldoMA.saldo != null ? eur(saldoMA.saldo) : null,
    aufrechnung: saldoMA && saldoMA.saldo != null && saldoMA.saldo < 0
      ? "le compte de cet homme etait NEGATIF : si l Aufrechnung est deverrouillee pour lui, la transaction part diminuee de sa dette (bewegung « aufrechnung ») — dans la fenetre, la restauration la rend"
      : "compte non negatif : aucune Aufrechnung ne part avec cette Freigabe",
    andere_seite: belegSeite, carnet, frage: r.boite ? r.boite.txt : null, karte: r.carte.txt, dauer_s: r.dauer_s,
    restauration: "la Freigabe, la transaction, le Beleg « fehlt » et les cloches (state:fuelreq, state:notifv2, state:eventlog) reviennent a la photo A ; aucune porte de l ecran ne les reprend",
  } };
}

// 24.09.2026 — LES PORTES DU LEITSTAND, PRETEES A lnb-3 (lnb-tankbeleg, dans
// la fenetre de la sequence finale seulement) : la proposition machine d un
// Tankbeleg ne nait que de « ✓ Eingabe behalten » (`belegPruefen` →
// `belegAutoZuordnen`). Aucune n est modifiee ici : on les exporte telles
// quelles, avec leurs gardes (mois, solde inchange, relecture par element).
export { zumLeitstand, volet, VOLET, belegeLesen, monatDerKarte, pruefungWiederOeffnenTun, pruefungSchliessenTun };

// ============================================================
//  5. LA TABLE DES GESTES
//
//  L ordre de la table est l ordre utile : rouvrir avant de decider,
//  decider avant de corriger, corriger avant de relancer. Chaque fonction
//  reste toutefois AUTONOME et refabrique ce qu il lui faut.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S123 · Leitstand › Anfragen › ↩ Entscheidung zurücknehmen
  //
  //  « Nur eine abgelehnte Anfrage wird wieder geöffnet ». Le magasin
  //  n efface rien : il ajoute une ligne dans `revisionen[]`, qui reste
  //  lisible sous la carte pour toujours. La preuve est TRIPLE : la pastille
  //  repasse a l orange, l historique compte une ligne « ↩ » DE PLUS qu avant
  //  (un rejeu ne peut donc pas se faire passer pour un geste neuf), et le
  //  « ✕ Ablehnungsgrund » a disparu de la carte (il n est rendu que pour
  //  `status === "abgelehnt"`, LeitstandAnfragen.jsx l.274-275 ; il descend
  //  dans `revisionen[].ablehnungsgrundAlt` et reste lisible).
  //
  //  LE REFUS ROUVERT EST LE NOTRE, JAMAIS CELUI DE LA CAMPAGNE (revue 2-3).
  //  Cette ancre prenait le premier refus rouge de l ecran, c est-a-dire un
  //  refus pose pendant les quatorze jours. Elle le ramenait a « eingereicht »,
  //  faisait disparaitre le motif de le propriétaire de la carte, sonnait chez le
  //  Mitarbeiter — et s arretait la : la demande restait ouverte apres le lauf
  //  et la decision VT2609 n existait plus a l ecran. Pire, l assertion du
  //  « ✕ Ablehnungsgrund disparu » faisait de cet effacement la CONDITION du
  //  vert. On ne retient plus qu un refus portant la marque de la recette.
  // ------------------------------------------------------------
  "kraftstoff-wieder-oeffnen": async (page, o, g) => {
    await toastsHorchen(page);
    // La boite aux toasts se VIDE au debut de chaque ancre : l observateur
    // de `toastsHorchen` accumule tout depuis le chargement de la page, et
    // `toastsHolen` est le seul qui vide. Sans ce geste, le refus d une ancre
    // precedente restait dans la boite et se lisait comme la reponse de
    // celle-ci : un « Monat 2026-10 ist abgeschlossen » de l ancre d avant
    // cite mot pour mot sous un geste qui n avait rien demande.
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const liste = await anfragenLesen(page);
    // La marque se lit dans le MOTIF DU REFUS, pas ailleurs dans la carte : ce
    // qu on va defaire, c est ce refus-la, et c est lui qui doit etre a nous.
    // 23.09.2026 : ET LA CARTE EST CELLE DE LA CHAINE « BE-KS1-R ». Le motif
    // du refus porte le prefixe du lot ; la carte, elle, doit porter le jeton
    // de la chaine qui refuse puis rouvre : jamais la semence A (acceptee
    // pour toujours) ni B (celle que la fonction du Mitarbeiter prouve).
    let refusees = gutenMonatZuerst(liste.filter((c) => c.pastille === "rot"
      && traegtKette(c, "R")
      && String(c.ablehnungsgrund || "").includes(PRAEFIX)
      && c.revKnopf.some((t) => t.startsWith("↩"))));
    let vorbedingung = `aucune : un refus de la chaine « ${ketteMarke("R")} » attendait deja sa porte de retour`;
    // 23.09.2026 — CE LAUF A-T-IL FERME UNE DEMANDE QUI ETAIT OUVERTE ?
    // La precondition, quand elle fabrique, REFUSE une demande marquee. Si
    // cette demande etait « eingereicht » en arrivant et que la reouverture
    // echoue ensuite, le lauf laisse derriere lui un refus qui n existait pas,
    // avec son motif visible du Mitarbeiter et sa cloche : c est une maison
    // modifiee par nous, donc un FAIL, jamais un BLOCKED. Si la precondition
    // n a fait que rouvrir un refus a nous, la refuser la remet comme trouvee.
    let selbstAbgelehnt = false;

    // Pas un seul refus A NOUS : on en fabrique un par la porte voisine
    // (✕ Ablehnen), qui est elle aussi une fonction de ce lot — sur une
    // demande marquee, jamais sur une demande de la campagne.
    if (!refusees.length) {
      const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Wiedereroeffnung", kette: "R" });
      if (!pret.ok)
        // Un FAIL de la garde `dateiGeprueft` est une mesure de l app : il ne
        // se range pas sous « aucune Anfrage a rouvrir » (24.09.2026).
        return { statut: pret.statut === "FAIL" ? "FAIL" : "BLOCKED", lu: { karten: liste.length, pastillen: liste.map((c) => c.pastille), garde: pret.lu || null,
          abgelehnte_gesamt: liste.filter((c) => c.pastille === "rot").length,
          abgelehnte_von_uns: 0 },
          grund: `aucune Anfrage « abgelehnt » de la chaine « ${ketteMarke("R")} » a rouvrir `
            + "(les refus rouges de l ecran sont ceux de la campagne VT2609 : les rouvrir efface leur motif de la carte et laisse la demande ouverte apres le lauf), "
            + `et aucune demande marquee pour en fabriquer un : ${pret.grund}` };
      const grundAbl = motiv(g, "Vorbedingung Ablehnung");
      const abl = await ablehnenTunIntern(page, pret.schluessel, grundAbl, { name: pret.carte.name });
      if (!abl.ok)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung },
          grund: `impossible de fabriquer un refus a rouvrir : ${abl.grund}` };
      vorbedingung = `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete refusee (motif « ${grundAbl} ») pour offrir une decision a reprendre`;
      selbstAbgelehnt = !!pret.warOffen;
      refusees = [parSchluessel(await anfragenLesen(page), pret.schluessel)].filter(Boolean);
      if (!refusees.length)
        return { statut: "FAIL", lu: { vorbedingung, selbst_abgelehnt: selbstAbgelehnt },
          grund: "le refus fabrique n est plus a l ecran juste apres avoir ete pose"
            + (selbstAbgelehnt
              ? ` LA MAISON RESTE MODIFIEE PAR CE LAUF : la demande marquee de « ${pret.carte.name} » etait OUVERTE en `
                + "arrivant et vient d etre REFUSEE par la precondition, sans que la carte se relise pour la reprendre. "
                + `A REPARER A LA MAIN : volet Anfragen, carte « ${pret.carte.name} », « ↩ Entscheidung zurücknehmen ».`
              : "") };
    }

    const cible = refusees[0];
    const avant = cible.historie.length;
    const grundText = motiv(g, "Entscheidung zurueckgenommen");
    const r = await wiederOeffnenTun(page, cible.schluessel, grundText);
    const toast = await toastsWort(page);
    if (!r.ok) {
      // LA MAISON RESTE-T-ELLE MODIFIEE PAR NOUS ? Si la precondition a refuse
      // une demande qui etait OUVERTE en arrivant, oui : le refus reste, le
      // Mitarbeiter en a recu le motif, et rien de ce fichier ne repasse le
      // lever. Un tel rouge ne se ramollit pas en BLOCKED, meme quand la
      // porte a raison de refuser (mois clos) : le motif nomme la ligne et le
      // geste qui la repare.
      const restAbl = selbstAbgelehnt
        ? ` LA MAISON RESTE MODIFIEE PAR CE LAUF : la demande de « ${cible.name} » / « ${cible.gruppe} » etait OUVERTE `
          + "en arrivant ; la precondition l a refusee pour offrir une decision a reprendre, et la reprise a echoue. Le refus "
          + "est toujours la, son motif est visible du Mitarbeiter et la cloche est partie. "
          + `A REPARER A LA MAIN : volet Anfragen, carte « ${cible.name} », bouton « ↩ Entscheidung zurücknehmen », motif `
          + "obligatoire, puis « Wieder öffnen ». Si la porte refuse le mois, la chefin le rouvre d abord dans "
          + "Lohn › Monatsabschluss (droit `abschluss`)."
        : "";
      // Un mois clos n est ni un defaut d ecran ni une faute de recette : la
      // porte a RAISON de refuser, et le motif doit nommer le geste qui repare.
      const absage = monatsVerdikt(toast, `la porte « ↩ Entscheidung zurücknehmen » refuse la demande de « ${cible.name} »`);
      if (absage) return { statut: selbstAbgelehnt ? "FAIL" : "BLOCKED",
        grund: `${absage.grund}${restAbl}`,
        lu: { vorbedingung, carte: cible.txt, monat_der_karte: monatDerKarte(cible), selbst_abgelehnt: selbstAbgelehnt, toasts: toast } };
      return { statut: (r.carte || selbstAbgelehnt) ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, carte: r.carte ? r.carte.txt : null, selbst_abgelehnt: selbstAbgelehnt, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}${restAbl}` };
    }

    const apres = r.carte.historie.length;
    if (apres !== avant + 1)
      return { statut: "FAIL", lu: { vorbedingung, historie_vorher: avant, historie_nachher: apres, carte: r.carte.txt },
        grund: `la carte est bien redevenue « eingereicht » mais son historique ne compte pas exactement une ligne « ↩ » de plus (${avant} avant, ${apres} apres)` };
    if (r.carte.ablehnungsgrund)
      return { statut: "FAIL", lu: { vorbedingung, carte: r.carte.txt },
        grund: `la carte porte encore son « ✕ Ablehnungsgrund » (« ${r.carte.ablehnungsgrund} ») apres la reouverture` };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, mission: cible.gruppe,
      pastille_vorher: `rot (${cible.pastilleWort})`,
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      motif_relu: grundText,
      historie: { vorher: avant, nachher: apres, letzte_zeile: r.carte.historie[apres - 1] || null },
      ablehnungsgrund_verschwunden: true,
      wieder_entscheidbar: { annehmen: r.carte.hatAnnehmen, ablehnen: r.carte.hatAblehnen },
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S122 · Leitstand › Anfragen › ✕ Ablehnen
  //
  //  Le motif est Pflicht et le Mitarbeiter le voit. La question relit le
  //  motif saisi : on la CONFIRME, puis on relit la carte. Un clic sur
  //  « ✕ Ablehnen » qui s arrete sur la boite ne ferme rien du tout et ne
  //  rend aucune erreur : c est le faux vert que cette maison a paye.
  // ------------------------------------------------------------
  "kraftstoff-ablehnen": async (page, o, g) => {
    await toastsHorchen(page);
    // La boite aux toasts se VIDE au debut de chaque ancre : l observateur
    // de `toastsHorchen` accumule tout depuis le chargement de la page, et
    // `toastsHolen` est le seul qui vide. Sans ce geste, le refus d une ancre
    // precedente restait dans la boite et se lisait comme la reponse de
    // celle-ci : un « Monat 2026-10 ist abgeschlossen » de l ancre d avant
    // cite mot pour mot sous un geste qui n avait rien demande.
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    // 23.09.2026 : la chaine « BE-KS1-R », qui se rend l objet a tour de role
    // avec « ↩ Entscheidung zurücknehmen » (refuser, puis rouvrir).
    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Ablehnung", kette: "R" });
    // 24.09.2026 — LE STATUT DE LA PRECONDITION REMONTE TEL QUEL. Une garde
    // `dateiGeprueft` qui ne mord pas est un FAIL de l app, pas l absence d un
    // objet : le rendre BLOCKED l effacerait du bilan.
    if (!pret.ok) return { statut: pret.statut || "BLOCKED", lu: pret.lu || null, grund: pret.grund };
    if (pret.carte.gesperrt)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt },
        grund: "l ecran affiche « 🔒 Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. » : le droit du domaine a ete retire a ce compte" };

    const grundText = motiv(g, "Ablehnung");
    const r = await ablehnenTunIntern(page, pret.schluessel, grundText, { name: pret.carte.name });
    const toast = await toastsWort(page);
    if (!r.ok) {
      const absage = monatsVerdikt(toast, `la porte « ✕ Ablehnen » refuse la demande de « ${pret.carte.name} »`);
      if (absage) return { ...absage, lu: { vorbedingung: pret.vorbedingung, carte: pret.carte.txt, monat_der_karte: monatDerKarte(pret.carte), frage: r.boite, toasts: toast } };
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, carte: r.carte ? r.carte.txt : null, frage: r.boite, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    // 23.09.2026 · LE PASS DEPEND DE LA RELECTURE DU RETRAIT. La semence R
    // etait « eingereicht » en arrivant (la precondition l y ramene sinon) :
    // on la ROUVRE par la porte de retour de la fiche, « ↩ Entscheidung
    // zurücknehmen », et on relit la pastille orange avec la ligne « ↩ » du
    // motif. Le refus descend dans `revisionen[]` (il ne s efface jamais) ; la
    // semence est rendue a l etat ou ce geste l a prise.
    const grundZurueck = motiv(g, "Ablehnung zurueckgenommen");
    const z = await wiederOeffnenTun(page, pret.schluessel, grundZurueck);
    const toastZ = await toastsWort(page);
    if (!z.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, refus_relu: r.carte.ablehnungsgrund, carte: z.carte ? z.carte.txt : r.carte.txt, toasts: toastZ },
        grund: `le refus a ete pose et relu, mais LA SEMENCE « ${ketteMarke("R")} » RESTE REFUSEE : ${z.grund}${toastZ ? ` ; toasts : ${toastZ}` : ""}. `
          + "Elle n appartient qu a la suite BE ; « kraftstoff-wieder-oeffnen » (ou la precondition de ce geste au tour suivant) la rouvre" };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, mission: pret.carte.gruppe,
      dokumente_geoeffnet: pret.dokumente,
      frage: r.boite ? r.boite.txt : null,
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      ablehnungsgrund_relu: r.carte.ablehnungsgrund,
      motif_pose: grundText,
      retrait: { porte: "↩ Entscheidung zurücknehmen", motif: grundZurueck, pastille: `${z.carte.pastille} (${z.carte.pastilleWort})`,
        ligne_relue: (z.carte.historie || []).find((h) => h.includes(grundZurueck)) || null, dauer_s: z.dauer_s },
      kein_geld: "aucune transaction, aucun mouvement d argent : c est la seule decision du module qui ne touche aucun compte",
      karte: z.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S122 · Leitstand › Anfragen › ✓ Annehmen
  //
  //  La Notiz est Pflicht, les pieces jointes doivent avoir ete OUVERTES
  //  (sinon les deux boutons restent fermes), et la boite nomme l homme, la
  //  mission et le montant. Le montant libere est pose EGAL au Vorschlag :
  //  un ecart imposerait une justification d ecart, et surtout il changerait
  //  l argent d une campagne close.
  //  La preuve ne s arrete pas a la carte : on va relire, dans le volet
  //  Belege, la transaction nee de la Freigabe avec son Beleg « fehlt ».
  //  C est « ce que voit l autre cote », et c est ce qui distingue une
  //  decision ECRITE d un simple changement de pastille.
  //
  //  CE GESTE ENVOIE DE L ARGENT, ET NE SE REPREND PAS (revue 2-3). La fiche
  //  le dit : « une Anfrage ACCEPTEE ne passe jamais par ↩ Entscheidung
  //  zurücknehmen — son argent est deja parti ». Il ne se joue donc que sur une
  //  demande marquee `BE-KS1`, et les trois gardes que l en-tete promettait
  //  sont maintenant APPLIQUEES : la marque, le solde du Mitarbeiter relu
  //  AVANT (un solde negatif fait partir la Freigabe diminuee d une
  //  Aufrechnung, qui ecrirait sur une dette de la campagne), et le Vorschlag
  //  libere exactement.
  // ------------------------------------------------------------
  "kraftstoff-annehmen": async (page, o, g) => {
    await toastsHorchen(page);
    // La boite aux toasts se VIDE au debut de chaque ancre : l observateur
    // de `toastsHorchen` accumule tout depuis le chargement de la page, et
    // `toastsHolen` est le seul qui vide. Sans ce geste, le refus d une ancre
    // precedente restait dans la boite et se lisait comme la reponse de
    // celle-ci : un « Monat 2026-10 ist abgeschlossen » de l ancre d avant
    // cite mot pour mot sous un geste qui n avait rien demande.
    await toastsLeeren(page);
    // 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : ce
    // geste libere la chaine S, a son Vorschlag non nul, et rien d autre.
    // Sans la variable, le chemin d aujourd hui (chaine A, 0 €) est intact.
    const fenster = fensterPruefen(page);
    if (fenster.armiert) {
      if (!fenster.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: `kraftstoff-annehmen (chaine S) : ${fenster.grund}` };
      return annehmenKetteS(page, o, g, fenster);
    }
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    // LES SOLDES SE LISENT D ABORD, ET AU VOLET BELEGE. Changer de volet
    // demonte la liste des Anfragen : le compteur `dateiGeprueft` de la carte
    // (l etat React qui deverrouille les deux boutons) repartirait a zero. On
    // lit donc les soldes AVANT d ouvrir les pieces jointes, puis on revient.
    const vSal = await volet(page, VOLET.belege);
    const salden = vSal.ok ? await saldenLesen(page) : null;
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    // ------------------------------------------------------------
    //  ⓪ LE DEPOT D HIER SE RELIT, IL NE SE REFAIT PAS (17.09.2026).
    //
    //  Ces recettes sont rejouees sur LE MEME monde, et la semence est
    //  UNIQUE : `be/mitarbeiter-2.mjs` depose une seule Anfrage marquee et la
    //  relit ensuite quel que soit son statut. Au deuxieme tour, la carte
    //  marquee est donc DEJA « angenommen » — par ce geste-ci, au tour d avant.
    //  L ancienne version n y voyait qu une absence et rendait BLOCKED ; pire,
    //  si une seconde semence apparaissait, elle libererait un SECOND versement
    //  a chaque tour, pour une fonction dont la fiche dit que la decision ne se
    //  reprend jamais.
    //  On relit donc la Freigabe marquee — sa pastille verte, son montant, sa
    //  Notiz, et la transaction qu elle a fait naitre au volet Belege — et on
    //  rend PASS sur cette relecture, en le disant. C est la meme preuve : la
    //  fonction est bien celle que la fiche decrit, et l ecran la redit.
    //  On ne fait ce detour que pour une carte MARQUEE : une Freigabe verte de
    //  la campagne ne prouverait rien de ce que ce lot a joue.
    // ------------------------------------------------------------
    //  23.09.2026 — ET LA NOTIZ DOIT ETRE CELLE DE CETTE PORTE-CI. Le filtre
    //  cherchait `BE-KS1` dans n importe quel `.hint` de la carte. Or les
    //  `.hint` d une Anfrage sont DEUX choses (LeitstandAnfragen.jsx : le
    //  `bearbeitungNotiz` d un cote, les lignes de `revisionen` de l autre) :
    //  une carte seulement CORRIGEE par le lot, acceptee par quelqu un
    //  d autre, aurait rendu PASS sur la ligne « ↩ … BE-KS1 Korrektur … ».
    //  On exige donc une Bearbeitungs-Notiz, jamais une ligne de revision, et
    //  portant une signature que `annehmenTun` ecrit.
    const vorherigeListe = await anfragenLesen(page);
    const unsereNotiz = (c) => (c.hinweise || []).find((h) => !h.startsWith("↩") && signaturIn(h, UNSERE_ANNAHME_NOTIZEN));
    // 23.09.2026 : la chaine « BE-KS1-A », et sa Freigabe relue verte OU grise :
    // la chaine la mene ensuite a « abgeschlossen » (Tankbeleg controle), puis
    // la rouvre (« ↩ Prüfung wieder öffnen » la rend « angenommen »).
    const schonAngenommen = gutenMonatZuerst(vorherigeListe.filter((c) => (c.pastille === "gruen" || c.pastille === "grau")
      && traegtKette(c, "A") && !!unsereNotiz(c)));
    if (schonAngenommen.length) {
      const c = schonAngenommen[0];
      // « Ce que voit l autre cote » : la transaction nee de cette Freigabe.
      let andereSeite = null;
      const vb0 = await volet(page, VOLET.belege);
      if (vb0.ok) {
        // PAR LA MARQUE : la campagne porte des Freigaben a 0,00 € du meme homme.
        const bel = (await belegeLesen(page)).find((x) => traegtKette(x, "A"));
        if (bel) {
          EIGENE_BELEGE.add(bel.schluessel);
          andereSeite = { gefunden: true, phase: bel.phase, karte: bel.txt,
            gesendet: bel.gesendet == null ? null : eur(bel.gesendet) };
        } else andereSeite = { gefunden: false, grund: "aucune carte portant la marque de la chaine A au volet Belege" };
        await volet(page, VOLET.anfragen);
      }
      return { statut: "PASS", lu: {
        ausTourVorher: true,
        vorbedingung: `aucune : la semence « ${ketteMarke("A")} » de « ${c.name} » avait deja ete liberee par CE geste a un tour precedent`,
        mitarbeiter: c.name, mission: c.gruppe,
        pastille: `${c.pastille} (${c.pastilleWort})`,
        freigegeben_relu: c.freigegeben == null ? null : eur(c.freigegeben),
        vorschlag: c.vorschlag == null ? null : eur(c.vorschlag),
        notiz_relue: unsereNotiz(c) || null,
        signatur: signaturIn(unsereNotiz(c), UNSERE_ANNAHME_NOTIZEN),
        andere_seite: andereSeite,
        keine_zweite_freigabe: "la fiche dit qu une Anfrage ACCEPTEE ne se reprend jamais (son argent est deja parti) : "
          + "un rejeu qui en libererait une seconde ferait partir un second versement. On RELIT, on ne repose pas",
        karte: c.txt,
      } };
    }

    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Freigabe", kette: "A" });
    // 24.09.2026 — le statut de la precondition remonte tel quel (voir
    // « kraftstoff-ablehnen ») : un FAIL de la garde ne devient pas BLOCKED.
    if (!pret.ok) return { statut: pret.statut || "BLOCKED", lu: {
      karten: vorherigeListe.length, markierte: vorherigeListe.filter(istUnsere).length,
      chaine_a: vorherigeListe.filter((c) => traegtKette(c, "A")).map((c) => `${c.name} · ${c.pastille}`),
      ...(pret.lu ? { garde: pret.lu } : {}),
    }, grund: pret.grund };
    if (pret.carte.gesperrt)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt },
        grund: "l ecran affiche « 🔒 Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. » : le droit du domaine a ete retire a ce compte" };

    const saldoMA = (salden || []).find((s) => s.name === pret.carte.name);
    if (saldoMA && saldoMA.saldo != null && saldoMA.saldo < 0)
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name, saldo: eur(saldoMA.saldo) },
        grund: `le solde carburant de « ${pret.carte.name} » est NEGATIF (${eur(saldoMA.saldo)}) dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » : `
          + "si l Aufrechnung est deverrouillee pour lui, la Freigabe partirait diminuee de sa dette (bewegung « aufrechnung », grep « grund: \\\"aufrechnung\\\" » dans src/modules/kraftstoff/repository.js) "
          + "et la recette ecrirait sur une dette de la campagne. Il faut semer la demande sur un Mitarbeiter au solde non negatif" };

    // 23.09.2026 : ZERO EURO, constate. La semence part a zero kilometre ; un
    // Vorschlag non nul dit qu elle n est pas celle que le semoir depose.
    if (!semenceNulle(pret.carte))
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, carte: pret.carte.txt }, grund: semenceNonNulle(pret.carte, "A") };
    const betrag = 0;
    const notizText = motiv(g, "Annahme dokumentiert");
    const r = await annehmenTun(page, pret.schluessel, { betrag, notizText, name: pret.carte.name });
    const toast = await toastsWort(page);
    if (!r.ok) {
      const absage = monatsVerdikt(toast, `la porte « ✓ Annehmen & senden » refuse la demande de « ${pret.carte.name} »`);
      if (absage) return { ...absage, lu: { vorbedingung: pret.vorbedingung, carte: pret.carte.txt, monat_der_karte: monatDerKarte(pret.carte), frage: r.boite, toasts: toast } };
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, carte: r.carte ? r.carte.txt : null, frage: r.boite, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    if (r.carte.freigegeben == null || Math.abs(r.carte.freigegeben - betrag) >= 0.005)
      return { statut: "FAIL",
        lu: { attendu: eur(betrag), gelesen: r.carte.freigegeben == null ? null : eur(r.carte.freigegeben), carte: r.carte.txt },
        grund: `la carte est bien « angenommen » mais son montant « Freigegeben » vaut ${r.carte.freigegeben == null ? "rien" : eur(r.carte.freigegeben)} au lieu de ${eur(betrag)}` };

    let belegSeite = null;
    const vb = await volet(page, VOLET.belege);
    if (!vb.ok) belegSeite = { gefunden: false, grund: `le volet Belege n a pas pu etre ouvert : ${vb.grund}` };
    else {
      const depart = Date.now();
      for (;;) {
        const c = (await belegeLesen(page)).find((x) => x.phase === "freigegeben" && traegtKette(x, "A"));
        if (c) {
          // Le souvenir du lauf : les ancres suivantes (🔔, 🚫) ont besoin de
          // savoir QUELLE carte du volet Belege est nee de cette Freigabe.
          EIGENE_BELEGE.add(c.schluessel);
          belegSeite = { gefunden: true, karte: c.txt, erinnern_knopf: c.hatErinnern, gesendet: c.gesendet == null ? null : eur(c.gesendet) }; break;
        }
        if (Date.now() - depart > 240000) { belegSeite = { gefunden: false, grund: "aucune carte « FREIGEGEBEN — BELEG FEHLT » portant la marque de la chaine A en 240 s (les ecritures en vol ont pourtant ete attendues)" }; break; }
        await warten(1500);
      }
      await volet(page, VOLET.anfragen);
    }

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, mission: pret.carte.gruppe,
      dokumente_geoeffnet: pret.dokumente,
      frage: r.boite ? r.boite.txt : null,
      vorschlag: pret.carte.vorschlag == null ? null : eur(pret.carte.vorschlag),
      saldo_vorher: saldoMA && saldoMA.saldo != null ? eur(saldoMA.saldo) : null,
      keine_aufrechnung: "le solde du Mitarbeiter n est pas negatif : aucune Aufrechnung ne peut partir avec la Freigabe",
      freigegeben_relu: eur(r.carte.freigegeben),
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      notiz_relue: notizText,
      andere_seite: belegSeite,
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S123 · Leitstand › Anfragen › ✎ Freigegeben — Korrigieren
  //
  //  « Statut angenommen exactement », Tankbeleg pas encore controle, motif
  //  Pflicht. Le magasin NE JOURNALISE PAS un montant identique (pas de
  //  journal muet) : on corrige donc de + 1,00 €, on RELIT, puis on REMET le
  //  montant d origine par la meme porte. Les deux corrections restent
  //  lisibles sous la carte, et c est exactement ce que la fonction promet.
  //
  //  DEUX CHOSES ONT CHANGE (revue 2-3).
  //  ① LA CIBLE EST TOUJOURS MARQUEE. L ancienne version prenait la premiere
  //     carte verte de l ecran — une Freigabe de la campagne — et lui ajoutait
  //     un euro. Seule une carte portant `BE-KS1` est acceptee.
  //     17.09.2026 — ET ON REGARDE L ECRAN AVANT DE FABRIQUER. La revue 2-3
  //     avait mis la fabrication EN PREMIER. C etait le bon reflexe avec un
  //     monde vide, et le mauvais avec celui-ci : `kraftstoff-annehmen` passe
  //     avant cette ancre dans le plan et a deja fait, de la seule semence
  //     marquee, la Freigabe que l on cherche. Fabriquer d abord ne pouvait
  //     donc rien produire — et, le jour ou une deuxieme semence existera,
  //     cela consommerait la demande dont « ✕ Ablehnen » et « ↩ Entscheidung
  //     zurücknehmen » ont besoin, pour un objet qui etait deja a l ecran.
  //  ② LE RETOUR EST UNE CONDITION. Le PASS etait rendu meme quand l euro
  //     d essai n avait PAS pu etre remis (mois clos entre-temps, ou Tankbeleg
  //     devenu geprüft : « Der Tankbeleg ist bereits geprüft — die Freigabe
  //     ist verbucht »). Il restait alors sur le staging un versement majore
  //     de 1,00 €, un `beleg.betragGesendet` majore — donc un justificatif
  //     reclame au Mitarbeiter pour un chiffre sans ticket — et deux cloches
  //     deja parties, pendant que le pupitre lisait PASS. C est un FAIL, et il
  //     nomme le montant residuel et l homme pour que la ligne se repare.
  // ------------------------------------------------------------
  "kraftstoff-freigabe-korrigieren": async (page, o, g) => {
    await toastsHorchen(page);
    // La boite aux toasts se VIDE au debut de chaque ancre : l observateur
    // de `toastsHorchen` accumule tout depuis le chargement de la page, et
    // `toastsHolen` est le seul qui vide. Sans ce geste, le refus d une ancre
    // precedente restait dans la boite et se lisait comme la reponse de
    // celle-ci : un « Monat 2026-10 ist abgeschlossen » de l ancre d avant
    // cite mot pour mot sous un geste qui n avait rien demande.
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    let liste = await anfragenLesen(page);
    let cible = null;
    let vorbedingung = null;

    // ------------------------------------------------------------
    //  ① L ORDRE EST INVERSE (17.09.2026). Cette ancre fabriquait D ABORD sa
    //  cible en acceptant une demande marquee, et ne se rabattait sur une
    //  Freigabe existante qu a defaut. Or `kraftstoff-annehmen` passe AVANT
    //  elle dans le plan et a deja transforme la seule semence marquee en
    //  Freigabe : fabriquer d abord, c est donc soit ne rien trouver a
    //  accepter, soit — le jour ou une deuxieme semence existera — consommer
    //  la demande dont « ✕ Ablehnen » et « ↩ Entscheidung zurücknehmen » ont
    //  besoin, pour un objet qui etait deja la. On regarde donc d abord
    //  l ecran, et on ne fabrique que s il n offre rien.
    // ------------------------------------------------------------
    // 23.09.2026 : la chaine « BE-KS1-A » seule, liberee a 0 € : l aller-retour
    // 0 → 1 → 0 € ne touche que la semence, et son montant revient exactement.
    cible = gutenMonatZuerst(liste.filter((c) => c.pastille === "gruen" && traegtKette(c, "A")
      && c.revKnopf.some((t) => t.startsWith("✎"))))[0] || null;
    if (cible)
      vorbedingung = `aucune : la Freigabe de la chaine « ${ketteMarke("A")} » (« ${cible.name} ») portait deja sa porte « ✎ Freigegeben — Korrigieren » `
        + "— c est celle que « kraftstoff-annehmen » a posee, ici ou a un tour precedent";

    const pret = cible ? { ok: false, grund: "inutile : la cible etait deja a l ecran" }
      : await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Korrektur", kette: "A" });
    if (!cible && pret.ok && !semenceNulle(pret.carte))
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, carte: pret.carte.txt }, grund: semenceNonNulle(pret.carte, "A") };
    if (!cible && pret.ok) {
      const betrag0 = 0;
      const notizText = motiv(g, "Vorbedingung Annahme");
      const acc = await annehmenTun(page, pret.schluessel, { betrag: betrag0, notizText, name: pret.carte.name });
      if (!acc.ok)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung },
          grund: `impossible de fabriquer une demande acceptee a corriger : ${acc.grund}` };
      vorbedingung = `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete liberee a ${eur(betrag0)} pour offrir une Freigabe a corriger`;
      liste = await anfragenLesen(page);
      cible = parSchluessel(liste, pret.schluessel);
      if (!cible || !cible.revKnopf.some((t) => t.startsWith("✎")))
        return { statut: "FAIL", lu: { vorbedingung, carte: cible ? cible.txt : null },
          grund: "la demande vient d etre acceptee mais sa porte « ✎ Freigegeben — Korrigieren » ne se rend pas sur la carte" };
    } else if (!cible) {
      // Le statut de la precondition remonte tel quel (24.09.2026).
      return { statut: pret.statut === "FAIL" ? "FAIL" : "BLOCKED", lu: { karten: liste.length, garde: pret.lu || null,
        gruene_gesamt: liste.filter((c) => c.pastille === "gruen").length,
        gruene_von_uns: liste.filter((c) => c.pastille === "gruen" && traegtKette(c, "A")).length },
        grund: `aucune Anfrage « angenommen » de la chaine « ${ketteMarke("A")} » avec sa porte « ✎ Freigegeben — Korrigieren » `
          + "(corriger une Freigabe de la campagne change le versement ET le « Gesendet » du Beleg, et sonne deux fois chez le Mitarbeiter), "
          + `et aucune demande marquee pour en fabriquer une : ${pret.grund}` };
    }

    const alt = cible.freigegeben;
    if (alt == null)
      return { statut: "BLOCKED", lu: { carte: cible.txt },
        grund: "la carte acceptee n affiche aucun montant « Freigegeben » : il n y a rien a corriger" };
    const neu = Math.round((alt + 1) * 100) / 100;
    const grundHin = motiv(g, "Korrektur hoch");
    const grundZurueck = motiv(g, "Korrektur zurueck");

    const hin = await korrigierenTunIntern(page, cible.schluessel, neu, grundHin);
    const toast1 = await toastsWort(page);
    if (!hin.ok) {
      // Refus AVANT toute ecriture (`monatsTor` precede `sSet`,
      // grep « async freigabeKorrigieren » dans repository.js) : la maison n a pas bouge, il n y a pas d euro
      // d essai a reprendre. C est la seule raison pour laquelle ce refus-ci
      // peut sortir en BLOCKED sans laisser de residu.
      const absage = monatsVerdikt(toast1, `la porte « ✎ Freigegeben — Korrigieren » refuse la Freigabe de « ${cible.name} »`);
      if (absage) return { ...absage, lu: { vorbedingung, carte: cible.txt, monat_der_karte: monatDerKarte(cible), betrag_unveraendert: eur(alt), toasts: toast1 } };
      return { statut: hin.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, carte: hin.carte ? hin.carte.txt : null, toasts: toast1 },
        grund: `${hin.grund}${toast1 ? ` ; toasts : ${toast1}` : ""}` };
    }

    // Le retour au montant d origine : meme porte, deuxieme ligne d historique.
    const zurueck = await korrigierenTunIntern(page, cible.schluessel, alt, grundZurueck);
    const toast2 = await toastsWort(page);
    const retabli = !!(zurueck.ok && zurueck.carte && zurueck.carte.freigegeben != null
      && Math.abs(zurueck.carte.freigegeben - alt) < 0.005);
    const finale = zurueck.carte || hin.carte;

    // ② LE RETOUR EST LA CONDITION, pas une remarque a l interieur de `lu`.
    if (!retabli)
      return { statut: "FAIL", lu: {
        vorbedingung,
        mitarbeiter: cible.name, mission: cible.gruppe,
        betrag_vorher: eur(alt), betrag_gesetzt: eur(neu),
        betrag_jetzt: zurueck.carte && zurueck.carte.freigegeben != null ? eur(zurueck.carte.freigegeben) : null,
        motif_hin: grundHin, motif_zurueck: grundZurueck,
        historie: (finale.historie || []), toasts: toast2 || null,
        karte: finale.txt,
      },
        grund: `LA MAISON RESTE MODIFIEE : la Freigabe de « ${cible.name} » a ete portee de ${eur(alt)} a ${eur(neu)} `
          + `(+ ${eur(neu - alt)}) et le montant d origine n a PAS pu etre remis — ${zurueck.grund || "?"}`
          + `${toast2 ? ` ; toasts : ${toast2}` : ""}. `
          + `A REPARER A LA MAIN : volet Anfragen, carte « ${cible.name} » / « ${cible.gruppe} », `
          + `porte « ✎ Freigegeben — Korrigieren », remettre ${eur(alt)}. `
          + "Le « Gesendet » du Beleg et la cloche partie au Mitarbeiter portent eux aussi le montant majore" };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, mission: cible.gruppe,
      betrag_vorher: eur(alt),
      betrag_korrigiert_relu: eur(hin.carte.freigegeben),
      korrektur: `${eur(alt)} → ${eur(neu)}`,
      motif_hin: grundHin,
      historie: (finale.historie || []),
      rueckstellung: `le montant d origine ${eur(alt)} a ete remis par la meme porte (motif « ${grundZurueck} ») et RELU sur la carte : `
        + "la maison ne garde pas l euro d essai",
      karte: finale.txt, dauer_s: hin.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S124 · Leitstand › Belege › ↩ Prüfung wieder öffnen
  //
  //  « Nur ein geprüfter Tankbeleg wird wieder geöffnet ». Aucune bewegung
  //  n est ecrite ici : c est la NOUVELLE Prüfung qui rebookera la
  //  difference. La preuve est le DEPLACEMENT de la carte, de la section
  //  « ✓ ABGESCHLOSSEN » vers « 🔍 BELEG ERHALTEN — PRÜFUNG », Prüfung
  //  rouverte et ses trois boutons.
  //
  //  23.09.2026 · LA CHAINE A, ET LE PASS DEPEND DU RETRAIT.
  //  L objet est le Tankbeleg de la semence « BE-KS1-A » (0 €, Besonderheit :
  //  aucune Baustelle), reconnu a sa marque sur la carte (`.kf-item-g`), jamais
  //  un dossier de la campagne. La fonction ramene l objet a l etat ou elle l a
  //  pris :
  //   · controle FERME en arrivant : on ROUVRE (la fonction), on relit la
  //     Prüfung ouverte, puis on REFERME par « ✓ Eingabe behalten » (ecart nul :
  //     Beleg = Gesendet = 0,00 €, le magasin rebooke un delta de zero) et on
  //     relit le bloc « ✓ » : c est le retrait, et le PASS en depend ;
  //   · Prüfung OUVERTE en arrivant (le Beleg du Mitarbeiter vient d arriver,
  //     ou « kraftstoff-tankbeleg-pruefen » l a laissee ainsi) : la precondition
  //     la FERME, puis la fonction la ROUVRE — l objet revient ouvert, comme
  //     il etait.
  //  Les deux portes se gardent sur le MEME mois (`pruefungWiederOeffnen` et
  //  `belegPruefen` appellent `monatsTor(monatDerAnfrage(a))`) : un aller qui
  //  passe garantit que le retour passera son verrou.
  // ------------------------------------------------------------
  "kraftstoff-pruefung-wieder-oeffnen": async (page, o, g) => {
    await toastsHorchen(page);
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const lage = await pruefLage(page, "A");
    if (!lage.ok) return { statut: "BLOCKED", lu: lage.lu || null, grund: lage.grund };
    const start = lage.carte;
    const vorher = lage.zustand;   // "zu" (✓ geprueft) ou "offen" (Prüfung ouverte)

    let vorbedingung = "aucune : le Tankbeleg de la chaine A etait deja « ✓ geprüft »";
    if (vorher === "offen") {
      const zu = await pruefungSchliessenTun(page, o, start.schluessel);
      if (!zu.ok) return zu.monat ? { ...zu.monat, lu: { carte: start.txt, toasts: zu.toasts } }
        : { statut: "BLOCKED", lu: { carte: start.txt, toasts: zu.toasts || null }, grund: `precondition : la Prüfung ouverte de la chaine A n a pas pu etre fermee — ${zu.grund}` };
      vorbedingung = `la Prüfung de la chaine A etait OUVERTE : elle a ete fermee par « ✓ Eingabe behalten » (ecart nul, ${zu.saldo || "solde non lu"}) pour offrir un controle a rouvrir`;
    }

    const grundText = motiv(g, "Pruefung wieder geoeffnet");
    const r = await pruefungWiederOeffnenTun(page, start.schluessel, grundText);
    const toast = await toastsWort(page);
    if (!r.ok) {
      const absage = monatsVerdikt(toast, `la porte « ↩ Prüfung wieder öffnen » refuse le Tankbeleg de « ${start.name} »`);
      if (absage) return { ...absage, lu: { vorbedingung, carte: start.txt, monat_der_karte: monatDerKarte(start), toasts: toast } };
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, carte: r.carte ? r.carte.txt : null, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    // LE RETRAIT, quand l objet etait ferme en arrivant : on le referme.
    let retrait = "sans objet : la Prüfung etait ouverte en arrivant, la fonction l a rendue ouverte";
    if (vorher === "zu") {
      const zu = await pruefungSchliessenTun(page, o, start.schluessel);
      if (!zu.ok)
        return { statut: "FAIL", lu: { vorbedingung, rouverte: r.carte.txt, motif_pose: grundText, toasts: zu.toasts || null },
          grund: `la reouverture est relue (Prüfung ouverte), mais LE RETRAIT A ECHOUE : la Prüfung de la chaine A n a pas pu etre refermee — ${zu.grund}. `
            + "Elle reste ouverte sur la semence de la suite BE ; « kraftstoff-tankbeleg-pruefen » la refermera au tour suivant" };
      retrait = { porte: "✓ Eingabe behalten", bloc_relu: zu.bloc, saldo: zu.saldo || null, dauer_s: zu.dauer_s };
    }

    return { statut: "PASS", lu: {
      vorbedingung,
      kette: ketteMarke("A"),
      mitarbeiter: start.name, mission: start.gruppe,
      zustand_vorher: vorher === "zu" ? "✓ geprüft (abgeschlossen)" : "Prüfung ouverte",
      rouverte_relue: { phase: r.carte.phase, pruefung_offen: r.carte.pruefungOffen, pruef_knoepfe: r.carte.pruefKnoepfe },
      motif_pose: grundText,
      retrait,
      zustand_nachher: vorher === "zu" ? "✓ geprüft (refermee par le retrait)" : "Prüfung ouverte (comme en arrivant)",
      porte_de_retour_constatee: "`pruefungWiederOeffnen` et `belegPruefen` se gardent sur le MEME mois, `monatDerAnfrage(a)`",
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S124 · Leitstand › Belege & Konten › Prüfung
  //
  //  Trois chemins : « ✓ Eingabe behalten », « 🔍 OCR übernehmen »,
  //  « ✎ Korrigieren ». On JOUE le premier — la saisie du Mitarbeiter fait
  //  foi par principe (cahier §15) — et on RELIT les deux autres sans les
  //  cliquer : ils fixeraient un autre montant et rebookeraient un delta.
  //  LE SOLDE INCHANGE EST LA CONDITION DU PASS (revue 2-3).
  //
  //  23.09.2026 · LA CHAINE A, ET LE PASS DEPEND DU RETRAIT.
  //  Le repli « une Prüfung trouvee dont l ecart est nul » est retire : fermer
  //  le controle d un Tankbeleg de la campagne ecrivait `geprueftVon` (la sonde)
  //  et `geprueftAm` (aujourd hui) a la place du Kraftstoff-Manager, passait
  //  l Anfrage « abgeschlossen » et rangeait le ticket au Postfach de sa
  //  Baustelle. Seul le Tankbeleg de la semence « BE-KS1-A » se controle ici,
  //  et la fonction le rend dans l etat ou elle l a pris :
  //   · Prüfung OUVERTE en arrivant : on FERME (la fonction), on relit le bloc
  //     « ✓ » et le solde, puis on ROUVRE par « ↩ Prüfung wieder öffnen » et on
  //     relit la Prüfung ouverte : c est le retrait, et le PASS en depend ;
  //   · controle FERME en arrivant : la precondition le ROUVRE, la fonction le
  //     FERME — l objet revient ferme, comme il etait.
  // ------------------------------------------------------------
  "kraftstoff-tankbeleg-pruefen": async (page, o, g) => {
    await toastsHorchen(page);
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const lage = await pruefLage(page, "A");
    if (!lage.ok) return { statut: "BLOCKED", lu: lage.lu || null, grund: lage.grund };
    const start = lage.carte;
    const vorher = lage.zustand;

    let vorbedingung = "aucune : la Prüfung du Tankbeleg de la chaine A etait deja ouverte";
    if (vorher === "zu") {
      const grundAuf = motiv(g, "Vorbedingung Pruefung wieder geoeffnet");
      const auf = await pruefungWiederOeffnenTun(page, start.schluessel, grundAuf);
      const toastAuf = await toastsWort(page);
      if (!auf.ok) {
        const absage = monatsVerdikt(toastAuf, `la porte « ↩ Prüfung wieder öffnen » refuse le Tankbeleg de « ${start.name} »`);
        if (absage) return { ...absage, lu: { carte: start.txt, monat_der_karte: monatDerKarte(start), toasts: toastAuf } };
        return { statut: "BLOCKED", lu: { carte: start.txt, toasts: toastAuf },
          grund: `precondition : le controle ferme de la chaine A n a pas pu etre rouvert — ${auf.grund}` };
      }
      vorbedingung = `le Tankbeleg de la chaine A etait deja « ✓ geprüft » : son controle a ete ROUVERT (motif « ${grundAuf} ») pour offrir une Prüfung a fermer`;
    }

    const k0 = parSchluessel(await belegeLesen(page), start.schluessel);
    const chemins = k0 ? (k0.pruefKnoepfe || []).map((x) => x.txt) : [];
    const zu = await pruefungSchliessenTun(page, o, start.schluessel);
    if (!zu.ok) {
      if (zu.monat) return { ...zu.monat, lu: { vorbedingung, drei_wege: chemins, carte: start.txt, toasts: zu.toasts } };
      return { statut: zu.statut || "FAIL", lu: { vorbedingung, drei_wege: chemins, carte: start.txt, saldo: zu.saldoBlock || null, toasts: zu.toasts || null },
        grund: zu.grund + (vorher === "zu" ? ". LA PRÜFUNG ROUVERTE PAR LA PRECONDITION RESTE OUVERTE sur la semence A : ce geste la refermera au tour suivant" : "") };
    }

    // LE RETRAIT, quand la Prüfung etait ouverte en arrivant : on la rouvre.
    let retrait = "sans objet : le controle etait ferme en arrivant, la fonction l a rendu ferme";
    if (vorher === "offen") {
      const grundZurueck = motiv(g, "Pruefung wieder geoeffnet nach Kontrolle");
      const auf = await pruefungWiederOeffnenTun(page, start.schluessel, grundZurueck);
      const toastAuf = await toastsWort(page);
      if (!auf.ok)
        return { statut: "FAIL", lu: { vorbedingung, bloc_relu: zu.bloc, saldo: zu.saldoBlock, toasts: toastAuf },
          grund: `le controle est relu (« ✓ geprüft », solde inchange), mais LE RETRAIT A ECHOUE : la Prüfung de la chaine A n a pas pu etre rouverte — ${auf.grund}${toastAuf ? ` ; toasts : ${toastAuf}` : ""}. `
            + "Le Tankbeleg reste ferme sur la semence de la suite BE ; « kraftstoff-pruefung-wieder-oeffnen » le rouvre" };
      retrait = { porte: "↩ Prüfung wieder öffnen", motif: grundZurueck, phase: auf.carte.phase, pruefung_offen: auf.carte.pruefungOffen, dauer_s: auf.dauer_s };
    }

    return { statut: "PASS", lu: {
      vorbedingung,
      kette: ketteMarke("A"),
      mitarbeiter: start.name, mission: start.gruppe,
      zustand_vorher: vorher === "offen" ? "Prüfung ouverte" : "✓ geprüft (abgeschlossen)",
      drei_wege_am_schirm: chemins,
      gespielt: "✓ Eingabe behalten (la saisie du Mitarbeiter fait foi, cahier §15)",
      nicht_gespielt: "« 🔍 OCR übernehmen » et « ✎ Korrigieren » sont lus a l ecran mais non cliques : ils fixeraient un autre montant et rebookeraient un delta",
      bloc_relu: zu.bloc,
      saldo_mitarbeiter: zu.saldoBlock,
      kein_euro_bewegt: zu.saldo,
      retrait,
      zustand_nachher: vorher === "offen" ? "Prüfung ouverte (rouverte par le retrait)" : "✓ geprüft (comme en arrivant)",
      rafraichissement: zu.nachladen ? "la carte n a relu son etat qu apres rechargement de l ecran (defaut d ecran, consigne)" : "immediat",
      karte: zu.carte.txt, dauer_s: zu.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › 🔔 Erinnern
  //
  //  « Beleg liegt bereits vor » si le justificatif est la : la relance ne
  //  vaut que pour un Beleg au statut `fehlt`. Le fait DURABLE est le
  //  compteur du bouton (« 1× erinnert »), qui vaut `erinnerungsStufe − 1` :
  //  la preuve est qu il monte d exactement un cran. Le chiffre et le « × »
  //  ne sont pas traduits ; le mot qui suit, si.
  //  05.11.2026 (revue du coordinateur) : chaque clic frappe une clef d envoi
  //  neuve (clientRequestId), la porte n avale plus que le REJEU de la meme
  //  clef — la regle « deja rappele le meme jour a Berlin » est retiree. Un
  //  second clic du meme jour monte donc encore d un cran ; si l ecran dit
  //  « schon gesendet », le clic n a rien renvoye et la sonde le nomme.
  // ------------------------------------------------------------
  "kraftstoff-erinnern": async (page, o, g) => {
    await toastsHorchen(page);
    // La boite aux toasts se VIDE au debut de chaque ancre : l observateur
    // de `toastsHorchen` accumule tout depuis le chargement de la page, et
    // `toastsHolen` est le seul qui vide. Sans ce geste, le refus d une ancre
    // precedente restait dans la boite et se lisait comme la reponse de
    // celle-ci : un « Monat 2026-10 ist abgeschlossen » de l ancre d avant
    // cite mot pour mot sous un geste qui n avait rien demande.
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    // 23.09.2026 : la chaine « BE-KS1-A » seule (le drapeau `nurEigene` de
    // 79084441 n existe plus : `sorgeFuerFehlendenBeleg` exige une chaine). La relance n a PAS de porte de
    // retour dans l application (aucune ne fait redescendre `erinnerungsStufe`) :
    // ce PASS repose sur la relecture du compteur, sur la semence de la suite BE,
    // jamais sur une transaction de la campagne.
    const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Erinnerung", kette: "A" });
    if (!pret.ok) return { statut: pret.statut === "FAIL" ? "FAIL" : "BLOCKED", lu: pret.lu || null, grund: pret.grund };

    const avant = pret.carte.erinnertN;
    await toastsLeeren(page);
    const clic = await karteKlick(page, "beleg", pret.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "🔔" });
    if (!clic.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, knoepfe: pret.carte.knoepfe, carte: pret.carte.txt },
        grund: `le bouton « 🔔 Erinnern » est introuvable ou ferme (${clic.grund}${clic.gesehen ? " ; vus : " + JSON.stringify(clic.gesehen) : ""})` };

    const attendu = await warteAufKarte(page, "beleg", pret.schluessel,
      (c) => c.erinnertN === avant + 1, { sekunden: 240 });
    const toast = await toastsWort(page);
    if (!attendu.ok)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, compteur_vorher: avant,
          compteur_nachher: attendu.carte ? attendu.carte.erinnertN : null,
          carte: attendu.carte ? attendu.carte.txt : null, toasts: toast },
        grund: `le compteur du bouton « 🔔 Erinnern » ne monte pas de ${avant} a ${avant + 1} en ${attendu.dauer_s} s (lu : ${attendu.carte ? attendu.carte.erinnertN : "carte absente"})${toast ? ` ; toasts : ${toast}` : ""}${/schon gesendet/i.test(String(toast || "")) ? " — la porte a pris ce clic pour le rejeu d une clef deja vue (clientRequestId)" : ""}` };

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, baustelle: pret.carte.gruppe,
      gesendet: pret.carte.gesendet == null ? null : eur(pret.carte.gesendet),
      compteur_vorher: avant, compteur_nachher: attendu.carte.erinnertN,
      knopf_relu: (attendu.carte.knoepfe || []).find((t) => t.startsWith("🔔")) || null,
      toast: toast || null,
      ohne_blockade: "la carte redit « Erinnerung ohne Blockade — neue Anfragen bleiben möglich » : la relance ne ferme rien (§2.3)",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › 🚫 Beleg verloren
  //
  //  Reserve au Kraftstoff-Manager (ou au master), UNE fois par mois et par
  //  Mitarbeiter (`R.belegverlustProMonat`), motif obligatoire dans un vrai
  //  textarea. La porte `belegverlustErfassen` ajoute une entree a
  //  `belegverluste` et pose `anfrage.belegVerlust = true` : la chasse au
  //  justificatif s arrete (plus de badge, plus de 🔔).
  //
  //  23.09.2026 · LA SEMENCE DE LA SUITE, ET LE PASS DEPEND DU RETRAIT.
  //   · L objet est la transaction d une semence : « BE-KS1-V » quand le semoir
  //     la porte (elle ne recoit jamais de Tankbeleg, la paire se rejoue a
  //     chaque tour), sinon « BE-KS1-A » tant que son Tankbeleg manque. Jamais
  //     une transaction de la campagne.
  //   · Le geste POSE la perte, la RELIT (bloc « 🚫 » portant son motif), puis
  //     la REPREND par « ↩ Belegverlust zurücknehmen » et relit le bloc absent
  //     et le 🔔 revenu : la semence est rendue telle qu il l a prise.
  //   · Le droit du mois : depuis 47ea1501, `belegverlustPruefung` ignore les
  //     pertes reprises (`zurueckgenommenAm`), donc poser, reprendre, reposer
  //     ne consomme rien durablement. Tant que le build servi ne porte pas ce
  //     correctif, la seconde pose du mois est refusee par le quota : BLOCKED,
  //     le motif le dit.
  //   · Avant de poser, la porte de retour se CONSTATE (lecon G) : le droit de
  //     revision lu sur un autre bloc « ↩ », le mois jamais dit clos dans ce
  //     lauf, et un constat POSITIF que ce mois est ouvert — une porte gardee
  //     par `monatsTor` passee dans ce lauf (`TOR_MONATE`), ou le Vorspiel du
  //     conducteur (`vorspielSagtOffen`).
  // ------------------------------------------------------------
  "kraftstoff-belegverlust": async (page, o, g) => {
    await toastsHorchen(page);
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const kette = await verlustKette(page);
    let liste = await belegeLesen(page);
    const vorbedingungen = [];

    // Un reste d un tour precedent (perte posee par la suite, jamais reprise) :
    // on le REPREND d abord, par la porte de retour, avant de rejouer.
    const rest = liste.find((c) => istKetteBeleg(c, kette) && c.bloecke.some((b) => b.zeichen === "🚫"
      && (b.revKnopf || []).length && signaturIn(b.txt, UNSERE_VERLUST_MOTIVE)));
    if (rest) {
      const z0 = await verlustZuruecknehmenTun(page, rest.schluessel, motiv(g, "Vorbedingung Rest zurueckgenommen"));
      if (!z0.ok) {
        const absage = monatsVerdikt(z0.toast, `la porte « ↩ Belegverlust zurücknehmen » refuse la perte restee sur « ${rest.name} »`);
        if (absage) return { ...absage, lu: { kette: ketteMarke(kette), carte: rest.txt, toasts: z0.toast } };
        return { statut: "BLOCKED", lu: { kette: ketteMarke(kette), carte: rest.txt, toasts: z0.toast },
          grund: `une perte de la suite restait sur la semence « ${ketteMarke(kette)} » et n a pas pu etre reprise avant de rejouer : ${z0.grund}` };
      }
      vorbedingungen.push(`une perte d un tour precedent restait sur la semence de « ${rest.name} » : reprise d abord (bloc « 🚫 » absent, 🔔 revenu)`);
      liste = await belegeLesen(page);
    }

    const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Belegverlust", kette });
    if (!pret.ok) return { statut: pret.statut === "FAIL" ? "FAIL" : "BLOCKED", lu: { kette: ketteMarke(kette), vorbedingungen, garde: pret.lu || null }, grund: pret.grund };
    vorbedingungen.push(pret.vorbedingung);
    liste = await belegeLesen(page);

    const tuer = verlustTuerFeststellen(liste, pret);
    if (!tuer.ok) return { statut: "BLOCKED", lu: { kette: ketteMarke(kette), vorbedingungen, mitarbeiter: pret.carte.name, carte: pret.carte.txt }, grund: tuer.grund };

    const candidats = [parSchluessel(liste, pret.schluessel)].filter((c) => c && c.hatVerlustKnopf);
    if (!candidats.length)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt, knoepfe: pret.carte.knoepfe },
        grund: "aucun bouton « 🚫 Beleg verloren » sur la transaction de la semence : l ecran le reserve au profil kraftstoff ou "
          + "master (grep « const darfVerlust » dans src/modules/kraftstoff/components/LeitstandBelege.jsx)" };

    const grundText = motiv(g, "Beleg verloren");
    const r = await belegverlustTun(page, candidats, grundText);
    if (!r.ok) {
      const quote = (r.essais || []).map((e) => e.toast).find((t) => istQuotenAbsage(t));
      if (quote)
        return { statut: "BLOCKED", lu: { vorbedingungen, versuche: r.essais, mitarbeiter: pret.carte.name, absage: quote },
          grund: `la porte refuse mot pour mot : « ${quote} ». ${QUOTEN_ABSAGE_HINWEIS}` };
      return { statut: r.ungewiss ? "FAIL" : "BLOCKED", lu: { vorbedingungen, versuche: r.essais }, grund: r.grund };
    }
    const bloc = r.carte.bloecke.find((b) => b.zeichen === "🚫");
    if (!bloc || !bloc.txt.includes(grundText))
      return { statut: "FAIL", lu: { vorbedingungen, bloc: bloc ? bloc.txt : null, carte: r.carte.txt },
        grund: `le bloc « 🚫 Belegverlust erfasst » est la mais ne relit pas le motif « ${grundText} »${restHinweis(r.carte)}` };

    // LE RETRAIT : la perte posee par ce geste est REPRISE, et relue.
    const grundZurueck = motiv(g, "Beleg verloren zurueckgenommen");
    const z = await verlustZuruecknehmenTun(page, r.schluessel, grundZurueck);
    if (!z.ok)
      return { statut: "FAIL", lu: { vorbedingungen, bloc_pose: bloc.txt, toasts: z.toast || null },
        grund: `la perte est posee et relue (motif « ${grundText} »), mais LE RETRAIT A ECHOUE : ${z.grund}.${restHinweis(r.carte)}` };
    if (!z.carte.hatErinnern)
      return { statut: "FAIL", lu: { vorbedingungen, carte: z.carte.txt },
        grund: "la perte est reprise (bloc « 🚫 » absent) mais le bouton « 🔔 Erinnern » ne revient pas : la chasse au justificatif ne repart pas a l ecran" };

    return { statut: "PASS", lu: {
      vorbedingungen, kette: ketteMarke(kette),
      mitarbeiter: r.carte.name, mission: r.carte.gruppe,
      tuer_vorher_festgestellt: tuer.wie,
      bloc_relu: bloc.txt, motif_pose: grundText,
      erinnern_knopf_waehrend_verlust: !r.carte.hatErinnern,
      keine_schuld: "la carte redit « Ein Verlust erzeugt KEINE automatische Schuld » (§4.3, erzeugtSchuld:false)",
      retrait: { porte: "↩ Belegverlust zurücknehmen", motif: grundZurueck, bloc_verlust_nachher: "absent", erinnern_knopf: z.carte.hatErinnern, dauer_s: z.dauer_s },
      quota: "le droit du mois est rendu par la reprise depuis 47ea1501 (`belegverlustPruefung` ignore `zurueckgenommenAm`) — non relu a l ecran, qui ne montre pas le compteur ; un refus de quota au prochain geste le dementirait",
      karte: z.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › ↩ Belegverlust zurücknehmen
  //
  //  L entree n est PAS effacee (`zurueckgenommenAm`, `zurueckgenommenVon`,
  //  `stornoGrund`) et `anfrage.belegVerlust` repasse a faux : a l ecran, le
  //  bloc « 🚫 » disparait et le bouton « 🔔 Erinnern » revient. La chasse au
  //  justificatif reprend, et c est la preuve attendue — le bloc PRESENT avant,
  //  ABSENT apres (une negation vraie d avance ne prouve rien).
  //
  //  23.09.2026 · LE MODELE DU 23.09 : ON POSE, PUIS ON RETIRE. L objet est la
  //  transaction d une semence (« BE-KS1-V », sinon « BE-KS1-A » tant que son
  //  Tankbeleg manque). La precondition POSE la perte (motif « Vorbedingung
  //  Verlust »), la fonction la REPREND : la semence revient exactement a
  //  l etat ou le geste l a prise. Une perte de la campagne n est jamais
  //  reprise ici (elle rendrait a un homme un badge qu on lui avait retire).
  // ------------------------------------------------------------
  "kraftstoff-belegverlust-zuruecknehmen": async (page, o, g) => {
    await toastsHorchen(page);
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const kette = await verlustKette(page);
    let liste = await belegeLesen(page);
    // Une perte de la suite deja posee (reste d un tour, ou pose par « 🚫 Beleg
    // verloren » dont le retrait a echoue) : c est l objet de la fonction.
    let cible = liste.find((c) => istKetteBeleg(c, kette) && c.bloecke.some((b) => b.zeichen === "🚫"
      && (b.revKnopf || []).length && signaturIn(b.txt, UNSERE_VERLUST_MOTIVE))) || null;
    let vorbedingung = cible ? `aucune : une perte de la suite attendait deja sa reprise sur la semence de « ${cible.name} »` : null;
    let selbstGelegt = false;

    if (!cible) {
      const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Verlust-Ruecknahme", kette });
      if (!pret.ok) return { statut: pret.statut === "FAIL" ? "FAIL" : "BLOCKED", lu: { kette: ketteMarke(kette), garde: pret.lu || null }, grund: pret.grund };
      liste = await belegeLesen(page);
      const tuer = verlustTuerFeststellen(liste, pret);
      if (!tuer.ok) return { statut: "BLOCKED", lu: { kette: ketteMarke(kette), vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name, carte: pret.carte.txt }, grund: tuer.grund };
      const candidats = [parSchluessel(liste, pret.schluessel)].filter((c) => c && c.hatVerlustKnopf);
      if (!candidats.length)
        return { statut: "BLOCKED", lu: { carte: pret.carte.txt, knoepfe: pret.carte.knoepfe },
          grund: "aucun bouton « 🚫 Beleg verloren » sur la transaction de la semence pour poser la perte a reprendre : "
            + "le compte joue n a pas le profil kraftstoff (grep « const darfVerlust » dans src/modules/kraftstoff/components/LeitstandBelege.jsx)" };
      const grundVerlust = motiv(g, "Vorbedingung Verlust");
      const pose = await belegverlustTun(page, candidats, grundVerlust);
      if (!pose.ok) {
        const quote = (pose.essais || []).map((e) => e.toast).find((t) => istQuotenAbsage(t));
        if (quote)
          return { statut: "BLOCKED", lu: { versuche: pose.essais, mitarbeiter: pret.carte.name, absage: quote },
            grund: `impossible de poser la perte a reprendre : la porte refuse mot pour mot « ${quote} ». ${QUOTEN_ABSAGE_HINWEIS}` };
        return { statut: pose.ungewiss ? "FAIL" : "BLOCKED", lu: { versuche: pose.essais },
          grund: `impossible de poser la perte a reprendre : ${pose.grund}` };
      }
      vorbedingung = `${pret.vorbedingung} ; puis une perte a ete posee sur la semence (motif « ${grundVerlust} », porte constatee avant : ${tuer.wie})`;
      cible = pose.carte;
      selbstGelegt = true;
    }

    const blocVorher = cible.bloecke.find((b) => b.zeichen === "🚫");
    if (!blocVorher)
      return { statut: selbstGelegt ? "FAIL" : "BLOCKED", lu: { vorbedingung, carte: cible.txt, bloecke: cible.bloecke.map((b) => b.zeichen) },
        grund: "la carte visee ne porte PAS de bloc « 🚫 Belegverlust erfasst » avant le geste : sans lui, « le bloc a disparu » serait vrai d avance"
          + (selbstGelegt ? restHinweis(cible) : "") };
    const erinnernVorher = cible.hatErinnern;
    const grundText = motiv(g, "Belegverlust zurueckgenommen");
    const z = await verlustZuruecknehmenTun(page, cible.schluessel, grundText);
    if (!z.ok) {
      const absage = monatsVerdikt(z.toast, `la porte « ↩ Belegverlust zurücknehmen » refuse la perte de « ${cible.name} »`);
      if (absage && !selbstGelegt) return { ...absage, lu: { vorbedingung, carte: cible.txt, toasts: z.toast } };
      return { statut: "FAIL", lu: { vorbedingung, carte: z.carte ? z.carte.txt : cible.txt, selbst_gelegt: selbstGelegt, toasts: z.toast },
        grund: `${z.grund}${selbstGelegt ? restHinweis(cible) : ""}` };
    }
    if (!z.carte.hatErinnern)
      return { statut: "FAIL", lu: { vorbedingung, carte: z.carte.txt },
        grund: "la perte est bien reprise mais le bouton « 🔔 Erinnern » ne revient pas : la chasse au justificatif ne repart pas a l ecran" };

    return { statut: "PASS", lu: {
      vorbedingung, kette: ketteMarke(kette),
      mitarbeiter: cible.name, mission: cible.gruppe,
      bloc_verlust_vorher: blocVorher.txt,
      bloc_verlust_nachher: "absent de la carte (present AVANT, absent APRES)",
      erinnern_knopf: { vorher: erinnernVorher, nachher: z.carte.hatErinnern },
      motif_pose: grundText,
      keine_loeschung: "le magasin marque l entree zurueckgenommenAm / stornoGrund, il ne l efface pas : l entree reste au Verlauf",
      quota: "rendu par la reprise depuis 47ea1501 (`belegverlustPruefung` ignore `zurueckgenommenAm`) — non relu a l ecran, qui ne montre pas le compteur",
      karte: z.carte.txt, dauer_s: z.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S126 · Leitstand › Belege › ↩ Buchung zurücknehmen
  //
  //  « Nur eine Buchung „fehlendes Geld“ wird hier storniert ». Jamais un
  //  effacement : une CONTRE-ECRITURE annule exactement le montant. La preuve
  //  est double, et la seconde est la plus dure a truquer : le bloc « ✗ »
  //  disparait de la carte, ET le solde du Mitarbeiter remonte du montant
  //  repris dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG ».
  //
  //  L objet de cette fonction ne s obtient que par la porte des
  //  Rückzahlungen (« ✗ Nicht zurückgezahlt → fehlendes Geld ») : c est la
  //  seule qui ecrive une bewegung `storno_vorschuss`.
  //
  //  ET C EST PRECISEMENT POURQUOI CE LOT NE LA JOUE PLUS EN PRECONDITION
  //  (revue 2-3). `alsFehlend` (LeitstandRueckzahlungen.jsx l.44-69) fait DEUX
  //  ecritures : `vorschussFehlend` (la dette au compte carburant) ET
  //  `rueckzahlungErledigen` (la creance soldee « fehlendes Geld gebucht »).
  //  « ↩ Buchung zurücknehmen » ne defait que la PREMIERE. La creance, elle,
  //  restait soldee pour toujours, avec sa quittance et sa cloche — sur un
  //  remboursement OUVERT de la campagne VT2609, choisi de surcroit par son
  //  RANG dans une liste vivante, alors que tout le reste du lot vise par clef.
  //  Le chemin de secours etait pire : il prenait un cas reconnu « 🔎 » TROUVE
  //  et cliquait « ↩ Rückzahlung anfordern », fabriquant contre un Mitarbeiter
  //  de campagne une demande de remboursement que rien n annulait ensuite.
  //  Les deux chemins sont retires. Cette ancre ne reprend qu une dette qui
  //  porte NOTRE motif dans son bloc « ✗ » (le bloc rend `fehlBuchung.notiz`,
  //  LeitstandBelege.jsx l.285-286). La porte d aller reste l ancre
  //  `kraftstoff-nicht-zurueckgezahlt` du lot 2 : c est a elle, ou a un semis
  //  P-*, de fabriquer l objet.
  // ------------------------------------------------------------
  "kraftstoff-buchung-zuruecknehmen": async (page, o, g) => {
    await toastsHorchen(page);
    // La boite aux toasts se VIDE au debut de chaque ancre : l observateur
    // de `toastsHorchen` accumule tout depuis le chargement de la page, et
    // `toastsHolen` est le seul qui vide. Sans ce geste, le refus d une ancre
    // precedente restait dans la boite et se lisait comme la reponse de
    // celle-ci : un « Monat 2026-10 ist abgeschlossen » de l ancre d avant
    // cite mot pour mot sous un geste qui n avait rien demande.
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.belege);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const liste = await belegeLesen(page);
    const alleSchulden = liste.filter((c) => c.bloecke.some((b) => b.zeichen === "✗" && b.revKnopf.length));
    // 23.09 : le bloc « ✗ Fehlendes Geld gebucht » est POSE par kraftstoff-2
    // (kraftstoff-nicht-zurueckgezahlt, marque « BE-KS2 »), et ce lot-ci
    // cherchait « BE-KS1 » : la chaine ne pouvait jamais se fermer. Les deux
    // marques du bloc BE sont acceptees ; une dette de la campagne, jamais.
    const MARKEN = /BE-KS[12]\b/;
    // 24.09.2026 — SEQUENCE FINALE : la dette reprise est CELLE de la chaine S
    // (posee dans la fenetre par kraftstoff-nicht-zurueckgezahlt, lot 2), et
    // aucune autre — pas meme une dette « BE-KS2 » d un tour d avant, posee sur
    // une creance de la campagne avant le filtre du 24.09. Meme homme que la
    // Freigabe S (carnet de la fenetre), Schicht du Probekasten, bloc « ✗ »
    // portant la marque du lot 2.
    const fenster = fensterPruefen(page);
    if (fenster.armiert && !fenster.ok) return { statut: "BLOCKED", lu: { kette: "S" }, grund: `kraftstoff-buchung-zuruecknehmen (chaine S) : ${fenster.grund}` };
    const sNotiz = fenster.ok ? ketteSLesen(fenster.sha) : null;
    if (fenster.ok && !(sNotiz && sNotiz.name && sNotiz.betrag > 0)) {
      return { statut: "BLOCKED", lu: { kette: "S", carnet: sNotiz },
        grund: "sequence finale : la chaine S n a pas encore ete liberee dans cette fenetre (carnet schluss_be.kette_s sans montant) — kraftstoff-annehmen (arme) puis le Storno et la creance du lot 2 doivent passer avant cette ancre" };
    }
    const kandidaten = sNotiz
      ? alleSchulden.filter((c) => c.name === sNotiz.name && String(c.gruppe || "").includes(KETTE_S.kasten))
      : alleSchulden;
    if (sNotiz && kandidaten.length > 1) {
      return { statut: "BLOCKED", lu: { kette: "S", kandidaten: kandidaten.map((c) => c.txt.slice(0, 200)) },
        grund: `sequence finale : ${kandidaten.length} cartes de « ${sNotiz.name} » sur le Probekasten portent un bloc « ✗ » reprenable ; ce lot ne devine pas laquelle est la chaine S` };
    }
    const cible = kandidaten.find((c) => c.bloecke.some((b) => b.zeichen === "✗"
      && b.revKnopf.length && MARKEN.test(String(b.txt || "")))) || null;

    if (!cible) {
      // On REGARDE le volet Rückzahlungen pour dire au pupitre ce qui s y
      // trouve — on n y clique rien.
      const vr = await volet(page, VOLET.rueckzahlungen);
      const offene = vr.ok ? await rueckLesen(page, "⏳") : null;
      const faelle = vr.ok ? await rueckLesen(page, "🔎") : null;
      return { statut: "BLOCKED", lu: {
        schulden_gesamt: alleSchulden.length, schulden_von_uns: 0,
        offene_rueckzahlungen: offene == null ? null : offene.length,
        erkannte_faelle: faelle == null ? null : faelle.length,
      },
        grund: `aucune dette « ✗ Fehlendes Geld gebucht » PORTANT LA MARQUE « BE-KS1 » ou « BE-KS2 » a reprendre `
          + `(${alleSchulden.length} bloc(s) « ✗ » a l ecran, tous de la campagne VT2609). `
          + "Ce lot ne la fabrique plus : « ✗ Nicht zurückgezahlt → fehlendes Geld » clot DEFINITIVEMENT la Rückzahlung "
          + "(deux ecritures, `vorschussFehlend` + `rueckzahlungErledigen`) alors que la porte de retour n en defait qu une, "
          + "et « ↩ Rückzahlung anfordern » sur un cas reconnu fabriquerait contre un Mitarbeiter une demande de remboursement que rien n annule. "
          + `Il faut une Rückzahlung OUVERTE semee par la recette, portee en « fehlendes Geld » avec un motif contenant « ${PRAEFIX} » `
          + "(c est l ancre `kraftstoff-nicht-zurueckgezahlt` du lot 2, jouee sous CE MEME profil `kraftstoff`, ou un semis P-* dedie). "
          + "Et meme semee, elle ne se reprendrait que sur un mois OUVERT : les DEUX portes de cette chaine passent par `monatsTor` — "
          + "`vorschussFehlend` a l aller et `bewegungStornieren` au retour (grep ces deux noms dans src/modules/kraftstoff/repository.js : chacun appelle `monatsTor`)" };
    }

    const bloc = cible.bloecke.find((b) => b.zeichen === "✗");
    // 24.09.2026 : la phrase disait « marquee BE-KS1 » et « aucune Rückzahlung
    // de la campagne n a ete close pour la fabriquer ». Depuis 79084441 la dette
    // peut porter BE-KS2 : elle vient alors de kraftstoff-2 ·
    // kraftstoff-nicht-zurueckgezahlt, qui prend la PREMIERE creance ouverte de
    // l ecran (`sorgeFuerOffeneRueckzahlung`, `frei[0]`) et la solde en
    // « fehlendes Geld gebucht ». Ce geste-ci ne defait que la DETTE ; la
    // creance reste soldee. On dit la marque LUE, et on ne pretend rien de la
    // creance.
    const marqueLue = (String(bloc.txt || "").match(MARKEN) || [])[0] || "?";
    const vorbedingung = `une dette « fehlendes Geld » portant la marque « ${marqueLue} » attendait sa porte de retour. `
      + "La creance qui l a fait naitre a ete soldee « fehlendes Geld gebucht » par la porte d aller (deux ecritures : "
      + "`vorschussFehlend` + `rueckzahlungErledigen`) et le RESTE : « ↩ Buchung zurücknehmen » ne defait que la dette";
    const montant = betragAus(bloc.txt);
    const saldeVon = (l, nom) => { const s = (l || []).find((x) => x.name === nom); return s ? s.saldo : null; };
    const sv = saldeVon(await saldenLesen(page), cible.name);

    const grundText = motiv(g, "Buchung zurueckgenommen");
    const ouvre = await karteKlick(page, "beleg", cible.schluessel, "button.btn-ghost.sm", { text: "↩", block: "✗" });
    if (!ouvre.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le bouton « ↩ Buchung zurücknehmen » du bloc « ✗ » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
    await warten(600);
    const pose = await karteSchreiben(page, "beleg", cible.schluessel, ".kf-revision textarea", grundText, { block: "✗" });
    if (!pose.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})` };
    await warten(400);
    await toastsLeeren(page);
    const envoi = await karteKlick(page, "beleg", cible.schluessel, ".kf-revision button.bst-ok", { block: "✗" });
    if (!envoi.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt },
        grund: `le bouton « ↩ Zurücknehmen » est introuvable ou ferme (${envoi.grund})` };

    const attendu = await warteAufKarte(page, "beleg", cible.schluessel,
      (c) => !c.bloecke.some((b) => b.zeichen === "✗"), { sekunden: 240 });
    const toast = await toastsWort(page);
    if (!attendu.ok) {
      const absage = monatsVerdikt(toast, `la porte « ↩ Buchung zurücknehmen » refuse la dette de « ${cible.name} »`);
      if (absage) return { ...absage, lu: { vorbedingung, carte: cible.txt, monat_der_karte: monatDerKarte(cible), toasts: toast } };
      return { statut: "FAIL", lu: { vorbedingung, carte: attendu.carte ? attendu.carte.txt : null, toasts: toast },
        grund: `le bloc « ✗ Fehlendes Geld gebucht » ne disparait pas de la carte en ${attendu.dauer_s} s${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    // LA CONTRE-ECRITURE SE LIT SUR LE COMPTE, ET C EST LA CONDITION DU PASS.
    // La disparition du bloc « ✗ » ne prouve rien du montant : `fehlBuchung`
    // n est qu un filtre sur les bewegungen cote client (LeitstandBelege.jsx
    // l.197-201), il s efface des que la contre-ecriture EXISTE. Si
    // `bewegungStornieren` ecrivait un montant faux, la carte serait
    // identique. Le rapprochement etait deja calcule ici — puis abandonne,
    // `kontoOk === false` rendant exactement le meme PASS avec une phrase
    // d excuse a l interieur de `lu`.
    let sn = null, kontoOk = false;
    const depart = Date.now();
    for (;;) {
      sn = saldeVon(await saldenLesen(page), cible.name);
      kontoOk = sv != null && sn != null && montant != null
        && Math.abs((sn - sv) - Math.abs(montant)) < 0.02;
      if (kontoOk || Date.now() - depart > 120000) break;
      await warten(1500);
    }

    const saldoBlock = { vorher: sv == null ? null : eur(sv), nachher: sn == null ? null : eur(sn),
      erwartete_bewegung: montant == null ? null : eur(Math.abs(montant)),
      gegenbuchung_gelesen: kontoOk };

    if (sv == null || sn == null || montant == null)
      return { statut: "BLOCKED", lu: { vorbedingung, mitarbeiter: cible.name, saldo: saldoBlock,
        bloc_dette_vorher: bloc.txt, karte: attendu.carte.txt },
        grund: `le bloc « ✗ » a bien disparu, mais la contre-ecriture ne peut pas etre rapprochee : `
          + `${montant == null ? "le montant n est pas lisible dans le bloc « ✗ »" : ""}`
          + `${montant == null && (sv == null || sn == null) ? " et " : ""}`
          + `${sv == null || sn == null ? `la ligne de « ${cible.name} » manque dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » (${sv == null ? "absente AVANT" : "lue avant"}, ${sn == null ? "absente APRES" : "lue apres"})` : ""}`
          + ". Sans ce rapprochement il n y a pas de preuve du MONTANT repris, seulement de l existence d une contre-ecriture" };

    if (!kontoOk)
      return { statut: "FAIL", lu: { vorbedingung, mitarbeiter: cible.name, saldo: saldoBlock,
        bloc_dette_vorher: bloc.txt, toasts: toast, karte: attendu.carte.txt },
        grund: `la contre-ecriture ne rend pas le bon montant : le solde de « ${cible.name} » passe de ${eur(sv)} a ${eur(sn)} `
          + `(${eur(sn - sv)}) alors que la dette reprise valait ${eur(Math.abs(montant))}. `
          + "Le bloc « ✗ » a pourtant disparu de la carte — ce qui montre bien qu il ne prouve que l EXISTENCE de la contre-ecriture, jamais sa valeur" };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, baustelle: cible.gruppe,
      bloc_dette_vorher: bloc.txt,
      bloc_dette_nachher: "absent de la carte",
      betrag: eur(Math.abs(montant)),
      saldo: { ...saldoBlock,
        bemerkung: "le solde du Mitarbeiter remonte EXACTEMENT du montant repris : c est la condition du PASS, pas une remarque" },
      motif_pose: grundText,
      toast: toast || null,
      keine_loeschung: "le magasin n efface rien : il ecrit une contre-ecriture storno_vorschuss_storno, et les deux lignes restent lisibles au Verlauf du compte",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
    } };
  },
};

// ============================================================
//  6. DEUX GESTES INTERNES, PARTAGES PAR PLUSIEURS ANCRES.
//
//  Ils vivent apres la table parce qu ils ne sont PAS des ancres : ce sont
//  les memes clics, reutilises comme precondition. Les declarer une seule
//  fois evite qu une copie derive de l autre (c est exactement ce qu avaient
//  coute les quatre copies du calcul de date de `tagLabelsVon`). Les
//  declarations de fonction sont hissees : la table les appelle sans
//  attendre.
// ============================================================

/** « ✕ Ablehnen » : le motif Pflicht, la boite de la maison, puis la carte
 *  qui relit son refus dans `.kf-abl`. */
async function ablehnenTunIntern(page, schluessel, grundText, { name = null } = {}) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.bst-nein");
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ✕ Ablehnen » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const pose = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", grundText);
  if (!pose.ok) return { ok: false, grund: `le champ « Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn) » ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  await toastsLeeren(page);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-nein");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ✕ Ablehnen » du formulaire est introuvable ou ferme (${envoi.grund})` };
  // Meme marque dans la boite que dans l Ablehnungsgrund de la carte.
  const boite = await frageBestaetigen(page, { text: grundText, erwarte: name ? [name] : [] });
  if (!boite.ok) return { ok: false, grund: `la question « Anfrage ablehnen? » : ${boite.grund}`, boite: boite.boite };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "rot" && String(c.ablehnungsgrund || "").includes(grundText), { sekunden: 240 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite,
    grund: `la carte ne relit pas son refus avec le motif « ${grundText} » dans .kf-abl en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} », motif lu : « ${attendu.carte ? attendu.carte.ablehnungsgrund : "-"} »)` };
  torMerken(attendu.carte);   // `ablehnen` appelle `monatsTor`
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite };
}

/** « ✎ Freigegeben — Korrigieren » : le nouveau montant, le motif Pflicht,
 *  puis la carte qui relit le montant corrige ET sa ligne d historique.
 *  Aucune boite ici : la porte de revision de cet ecran n en pose pas. */
async function korrigierenTunIntern(page, schluessel, betragNeu, grundText) {
  const ouvre = await karteKlick(page, "anfrage", schluessel, "button.btn-ghost.sm", { text: "✎" });
  if (!ouvre.ok) return { ok: false, grund: `le bouton « ✎ Freigegeben — Korrigieren » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})` };
  await warten(600);
  const b = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form input.kf-betrag", betragNeu.toFixed(2));
  if (!b.ok) return { ok: false, grund: `le champ du montant de la correction est introuvable (${b.grund})` };
  await warten(300);
  const pose = await karteSchreiben(page, "anfrage", schluessel, ".kf-lt-form textarea", grundText);
  if (!pose.ok) return { ok: false, grund: `le champ « Grund (Pflicht) » ne s est pas ouvert (${pose.grund})` };
  await warten(400);
  await toastsLeeren(page);
  const envoi = await karteKlick(page, "anfrage", schluessel, ".kf-lt-form button.bst-ok");
  if (!envoi.ok) return { ok: false, grund: `le bouton « ✎ Speichern » est introuvable ou ferme (${envoi.grund})` };
  const attendu = await warteAufKarte(page, "anfrage", schluessel,
    (c) => c.pastille === "gruen" && !c.formOffen
      && c.freigegeben != null && Math.abs(c.freigegeben - betragNeu) < 0.005
      && c.historie.some((h) => h.includes(grundText)), { sekunden: 240 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne relit pas « Freigegeben ${eur(betragNeu)} » avec sa ligne « ↩ Korrigieren … ${grundText} » en ${attendu.dauer_s} s (montant lu : ${attendu.carte && attendu.carte.freigegeben != null ? eur(attendu.carte.freigegeben) : "aucun"})` };
  torMerken(attendu.carte);   // `freigabeKorrigieren` appelle `monatsTor`
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}

// ============================================================
//  24.09.2026 — LE SEMOIR DE MENAGE « ks-reste-abbau » : HORS DES ANCRES,
//  JOUE PAR LE CONDUCTEUR (BE-SEMOIRE.json, cle « saat », fuer: ["kraftstoff"]).
//
//  POURQUOI. La semence UNIQUE « … · BE-KS1 » de 7ee84b9f (avant les
//  chaines A/R/V/B du 23.09.2026, voir l en-tete de ce fichier) a laisse une
//  Anfrage ORPHELINE : Schicht B05 du 01.10, « offline eingereicht », SANS
//  Vorschlag ni Freigabe, et son texte ne porte NI « -A » NI « -R » NI
//  « -V » NI « -B » — aucun consommateur actuel ne la reconnait
//  (`traegtKette` ne mord que sur un jeton ENTIER, jamais sur « BE-KS1 »
//  seul). Elle reste « eingereicht » (orange) au Leitstand pour toujours,
//  sans qu aucune des dix ancres de ce fichier ne la touche jamais.
//
//  LA PORTE. Le Leitstand peut REFUSER une Anfrage eingereicht par
//  « ✕ Ablehnen » (`ablehnenTunIntern`, deja ecrite plus haut pour
//  `kraftstoff-ablehnen`) : c est une porte qui existe pour CETTE carte
//  precisement (aucun mois ne la garde, une Anfrage « offline eingereicht »
//  n a pas de Freigabe a defaire), et le motif du refus est visible du
//  Mitarbeiter — un menage qui se signe, jamais un silence.
//
//  24.09.2026, 14 h (correcteur) — LA GENERATION « -BELEG » LUI DONNE CINQ
//  AUTRES ORPHELINES. Depuis la decision de le propriétaire, les consommateurs ne
//  visent plus que le jeton « BE-KS1-<chaine>-BELEG » : les semences NUES
//  « BE-KS1-A / -R / -V / -GA / -GR » du 23 et du 24.09 ne sont plus visees
//  par aucune ancre, et celles qui sont « eingereicht » resteraient ORANGE au
//  Leitstand pour toujours. Le filtre `BARE` ne pouvait pas les prendre —
//  MESURE : `/BE-KS1(?![\w-])/.test("x BE-KS1-A y")` rend FALSE, le tiret tue
//  le lookahead. Un second motif les nomme donc explicitement, et lui seul :
//  la lettre de chaine SANS « -BELEG », jamais « -B » (la carte de l ancre
//  mitarbeiter-kraftstoff-anfrage elle-meme, toujours vivante), jamais
//  « -A-BELEG » (la generation d aujourd hui), jamais « BE-KS10 ».
//  LU AU STAGING le 24.09 (sql-mondes, SELECT sur `state:fuelreq`) : six
//  cartes marquees sous M01 — « BE-KS1 » deja abgelehnt, « -A » et « -V » et
//  « -GA » angenommen, « -R » et « -GR » eingereicht. Ce sont ces deux
//  dernieres que ce menage prend.
//
//  CE QU IL NE PREND PAS, ET LE DIT. Une carte nue DEJA DECIDEE (angenommen,
//  abgelehnt par un autre) : « ✕ Ablehnen » n existe plus pour elle, et une
//  Freigabe ne se reprend pas (« son argent est deja parti »). Elles sont
//  listees dans le `lu`, jamais passees sous silence. Celles dont le Tankbeleg
//  manque tiennent le bandeau « 🚨 Tankbeleg(e) FEHLEN » — mais MESURE, ce
//  n est pas la bascule qui les y met : le Beleg de la « -A » est depose
//  (`status: "eingereicht"`), et la « -V » comme la « -GA » finissent a
//  « fehlt » PAR LA CONSTRUCTION DE LEUR CHAINE (la paire Belegverlust se
//  reprend elle-meme ; rien ne depose de Tankbeleg pour GA). La generation
//  « -BELEG » produira exactement les memes lignes.
//
//  IDEMPOTENT. Il refuse CHAQUE carte orange visee, en un seul passage, avec
//  un motif marque « BE-KS1 reste-abbau », puis UN rechargement et la
//  relecture de chacune. Plus aucune orange visee : PASS, en listant ce qu il
//  a vu. Une carte deja refusee par lui n est plus orange : elle ne revient
//  pas. Jamais une carte de la campagne, jamais une chaine vivante.
// ============================================================
export const SAAT = {
  "ks-reste-abbau": async (page, o, g) => {
    await toastsHorchen(page);
    await toastsLeeren(page);
    const ecran = await zumLeitstand(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.anfragen);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    // ① « BE-KS1 » sans lettre de chaine : la semence UNIQUE de 7ee84b9f,
    //    jamais au milieu d un mot plus long (« BE-KS10 »).
    const BARE = /BE-KS1(?![\w-])/;
    // ② la generation NUE du 23-24.09, abandonnee par la decision du 24.09,
    //    14 h : la lettre de chaine SANS « -BELEG ». Ni « -B » (la carte de
    //    l ancre mitarbeiter-kraftstoff-anfrage, vivante), ni « -A-BELEG ».
    const ALTE_KETTE = /BE-KS1-(?:A|R|V|GA|GR)(?![\w-])/;
    const SPUR_MOTIF = "BE-KS1 reste-abbau";
    const viseeIn = (t) => BARE.test(String(t || "")) || ALTE_KETTE.test(String(t || ""));
    const treffer = (c) => viseeIn(c.gruppe) || viseeIn(c.txt);
    const kurz = (c) => ({ nom: c.name, gruppe: c.gruppe, pastille: c.pastille, txt: String(c.txt || "").slice(0, 200) });

    const liste = await anfragenLesen(page);
    const cartesBe = liste.filter(treffer);
    const nichtOrange = cartesBe.filter((c) => c.pastille !== "orange");
    // Ce qui reste et que ce menage NE PEUT PAS prendre : une carte deja
    // decidee n offre plus « ✕ Ablehnen », et une Freigabe ne se reprend pas.
    // Elle est nommee, jamais tue.
    const unerreichbar = nichtOrange
      .filter((c) => !(c.pastille === "rot" && String(c.ablehnungsgrund || "").includes(SPUR_MOTIF)))
      .map(kurz);
    const orange = cartesBe.filter((c) => c.pastille === "orange");
    if (!orange.length) {
      return { statut: "PASS", lu: { rien_a_faire: true,
        deja_abgeraeumt: nichtOrange.filter((c) => String(c.ablehnungsgrund || "").includes(SPUR_MOTIF)).map(kurz),
        ausser_reichweite: unerreichbar,
        cartes_be_ks1_vues: cartesBe.map(kurz) } };
    }
    const gesperrte = orange.find((c) => c.gesperrt);
    if (gesperrte) {
      return { statut: "BLOCKED", lu: { carte: gesperrte.txt },
        grund: "l ecran affiche « 🔒 Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. » : le droit du domaine a ete retire a ce compte" };
    }

    // 24.09.2026 (correcteur) — TOUTES LES ORANGES VISEES, PAS UNE. Le menage
    // s arretait a la premiere, et rendait PASS des qu UNE carte portait deja
    // son motif : les autres restaient orange pour toujours, sous un vert.
    const grundText = `${SPUR_MOTIF} ${tagVon(g)} : Anfrage orpheline d une generation de semences que plus aucun consommateur ne vise `
      + "(la semence unique 7ee84b9f, et les semences nues BE-KS1-A/-R/-V/-GA/-GR d avant la decision du 24.09 sur le justificatif) — refusee par le menage BE.";
    const getan = [];
    for (const cible of orange) {
      const frisch = (await anfragenLesen(page)).find((c) => c.schluessel === cible.schluessel);
      if (!frisch || frisch.pastille !== "orange") continue;   // une autre porte l a deja tranchee
      const r = await ablehnenTunIntern(page, cible.schluessel, grundText, { name: cible.name });
      const toast = await toastsWort(page);
      if (!r.ok) {
        const absage = monatsVerdikt(toast, `la porte « ✕ Ablehnen » (menage ks-reste-abbau) refuse la demande de « ${cible.name} »`);
        if (absage) return { ...absage, lu: { carte: cible.txt, deja_refusees: getan, restantes: orange.length - getan.length, monat_der_karte: monatDerKarte(cible), toasts: toast } };
        return { statut: r.carte ? "FAIL" : "BLOCKED", lu: { carte: cible.txt, deja_refusees: getan, toasts: toast }, grund: r.grund };
      }
      getan.push({ schluessel: cible.schluessel, avant: String(cible.txt || "").slice(0, 200), toasts: toast });
    }
    if (!getan.length) {
      return { statut: "PASS", lu: { rien_a_faire: true, schon_getrennt: orange.map(kurz), ausser_reichweite: unerreichbar } };
    }

    const zurueck = await nachladenUndZurueck(page, o, VOLET.anfragen);
    if (!zurueck.ok) return { statut: "FAIL", lu: { refusees: getan }, grund: `rechargement final : ${zurueck.grund}` };
    const apresListe = await anfragenLesen(page);
    const manquantes = [];
    for (const t of getan) {
      const apres = apresListe.find((c) => c.schluessel === t.schluessel);
      if (!apres || apres.pastille !== "rot" || !String(apres.ablehnungsgrund || "").includes(SPUR_MOTIF)) {
        manquantes.push({ avant: t.avant, apres: apres ? String(apres.txt || "").slice(0, 200) : "carte absente de l ecran" });
      } else t.apres = String(apres.txt || "").slice(0, 200);
    }
    if (manquantes.length) {
      return { statut: "FAIL", lu: { refusees: getan, sans_relecture: manquantes },
        grund: `apres rechargement, ${manquantes.length} des ${getan.length} carte(s) refusee(s) ne relit/relisent pas son/leur refus avec le motif du menage BE` };
    }
    // La liste est relue APRES le rechargement : plus aucune orange visee.
    const resteOrange = apresListe.filter(treffer).filter((c) => c.pastille === "orange").map(kurz);
    if (resteOrange.length) {
      return { statut: "FAIL", lu: { refusees: getan, restent_orange: resteOrange },
        grund: `les ${getan.length} carte(s) visee(s) ont bien ete refusee(s) et relue(s), mais ${resteOrange.length} carte(s) orpheline(s) restent « eingereicht » apres le rechargement` };
    }
    return { statut: "PASS", lu: { refusees: getan, motif: grundText, ausser_reichweite: unerreichbar } };
  },
};
