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
//  module, c est-a-dire sur les dossiers de Wilfrid : une demande VT2609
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
//  LA CHAINE DES SEMENCES, ETABLIE LE 17.09.2026, ET CE QU ELLE PRODUIT.
//  La semence existe depuis le commit 7ee84b9f : `be/mitarbeiter-2.mjs`,
//  ancre « mitarbeiter-kraftstoff-anfrage », depose une Kraftstoff-Anfrage
//  dont le texte visible porte « BE2609 mitarbeiter-kraftstoff-anfrage ·
//  BE-KS1 » (dans la Besonderheit de l etape ① ET dans le motif du detour de
//  l etape ③). Elle n en depose qu UNE et la relit ensuite quel que soit son
//  statut : LA SEMENCE EST UNIQUE. Le plan joue `kraftstoff-annehmen` EN
//  PREMIER, et accepter consomme la demande pour toujours. D ou, par ancre :
//   · annehmen, freigabe-korrigieren, erinnern, belegverlust,
//     belegverlust-zuruecknehmen : servis par cette semence-la, dans cet
//     ordre, au meme lauf (l acceptation fabrique la transaction dont les
//     trois dernieres ont besoin).
//   · ablehnen et wieder-oeffnen : il leur faut une SECONDE Anfrage marquee.
//     Elles savent ensuite se la rendre a tour de role indefiniment (refuser,
//     puis rouvrir, laisse la carte « eingereicht » pour le tour suivant).
//   · tankbeleg-pruefen et pruefung-wieder-oeffnen : il leur faut, EN PLUS,
//     que `be/mitarbeiter-2.mjs` (ancre « mitarbeiter-kraftstoff-beleg »)
//     depose le Tankbeleg sur la transaction nee de notre Freigabe — cette
//     recette-la prend la PREMIERE carte `belegFehlt` du salarie, elle ne vise
//     pas la marque : c est un point a regler au pupitre. Il faut donc au
//     moins DEUX tours de balayage.
//   · buchung-zuruecknehmen : il lui faut une bewegung `storno_vorschuss`
//     marquee, que seule l ancre `kraftstoff-nicht-zurueckgezahlt` du lot 2
//     peut poser — et elle clot definitivement une Rückzahlung. Ce lot ne la
//     fabrique pas.
//  ET AU-DESSUS DE TOUT CELA : le mois 2026-10 est clos sur ce staging, donc
//  huit des dix portes refusent AVANT meme de regarder la semence. Voir ① plus
//  bas.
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
//  ET UN FAIT D APPLICATION NEUF, QUI RESTE OUVERT (au rapport) :
//   ③ UNE PERTE REPRISE CONTINUE DE CONSOMMER LE DROIT DU MOIS. La fiche de
//     « ↩ Belegverlust zurücknehmen » promet que l entree reprise « ne compte
//     donc plus dans la limite du mois » et que « le compteur mensuel redevient
//     disponible » ; le commentaire de `belegverlustZuruecknehmen`
//     (grep « async belegverlustZuruecknehmen » dans repository.js) le repete
//     mot pour mot. Mais `belegverlustPruefung` (grep « const schonImMonat »
//     dans plausibilitaet.js) compte toutes les
//     entrees du mois de cet homme SANS filtrer `zurueckgenommenAm` : le droit
//     n est jamais rendu. Le lot ne peut pas trancher a l ecran (les entrees
//     reprises n y sont plus rendues) ; il dit donc les deux causes possibles
//     dans son motif, avec les deux fichiers:lignes.
// ============================================================
import { warten, eur, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";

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
const saatFehlt = (was) => `${was} — ce lot ne joue plus ce geste sur un dossier de la campagne VT2609 `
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
function monatDerKarte(c) {
  const src = `${(c && c.gruppe) || ""} ¦ ${(c && c.zeit) || ""}`;
  const m = src.match(/(\d{1,2})[./](\d{1,2})[./](\d{4}|\d{2})(?!\d)/);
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

/** Une carte du volet Belege est-elle a nous ? Par la marque lue a l ecran,
 *  ou par le souvenir du lauf. Jamais « la premiere de la liste ». */
const istUnserBeleg = (c) => !!c && (istUnsere(c) || EIGENE_BELEGE.has(c.schluessel));

/** LES MOTIFS NOMMES QUI PROUVENT QU UNE CARTE DU VOLET BELEGE EST A NOUS.
 *
 *  23.09.2026 — SECONDE CONTRE-VERIFICATION. `istUnsere` n est qu un
 *  `includes("BE-KS1")` sur les 1200 premiers caracteres de la carte, alors
 *  que les relectures voisines ont toutes ete durcies par `signaturIn`. Il
 *  commande `istUnserBeleg`, donc le filtre de `kraftstoff-pruefung-wieder-
 *  oeffnen` — une porte qui ROUVRE un dossier CLOS. Une carte de campagne
 *  contaminee par un lauf anterieur (l en-tete raconte que des « 🚫 » ont ete
 *  poses en serie sur des transactions de campagne) se relit comme « a nous »
 *  et redevient rouvrable. La marque qui autorise a DEFAIRE doit donc exiger
 *  un motif NOMME, jamais un prefixe trouve quelque part. */
const SAAT_MARKE = "BE2609 mitarbeiter-kraftstoff-anfrage";
const UNSERE_BELEG_SIGNATUREN = [
  // La Besonderheit de la semence, rendue dans `.kf-item-g` par
  // `TransaktionsKarte` (grep « kf-item-g » dans LeitstandBelege.jsx).
  SAAT_MARKE,
  // Le motif d une reouverture posee par CE lot, rendu par `RevisionsVerlauf`
  // des que la Prüfung est ouverte (grep « RevisionsVerlauf » dans le meme
  // fichier) et sous le bloc « ✓ » une fois refermee.
  `${PRAEFIX} Pruefung wieder geoeffnet`,
];
/** La version STRICTE de « cette carte est a nous », reservee aux gestes qui
 *  DEFONT. Un echec de reconnaissance sort en BLOCKED motive, jamais en PASS :
 *  se tromper ici coute un dossier de la campagne rouvert. */
const istUnserBelegStreng = (c) => !!c
  && (EIGENE_BELEGE.has(c.schluessel) || !!signaturIn(c.txt, UNSERE_BELEG_SIGNATUREN));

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
const QUOTEN_ABSAGE_HINWEIS = "La fiche de « ↩ Belegverlust zurücknehmen » promet pourtant, mot pour mot, que l entree reprise "
  + "« ne compte donc plus dans la limite du mois » et que « le compteur mensuel redevient disponible » — et le commentaire de "
  + "`belegverlustZuruecknehmen` (grep « async belegverlustZuruecknehmen » dans src/modules/kraftstoff/repository.js) le repete. "
  + "Or `belegverlustPruefung` (grep « const schonImMonat » dans src/modules/kraftstoff/plausibilitaet.js) compte TOUTES les "
  + "entrees du mois de cet homme sans jamais filtrer "
  + "`zurueckgenommenAm` : une perte reprise continue de consommer le droit du mois. Si ce refus suit une reprise du meme "
  + "Mitarbeiter dans le meme mois, c est ce defaut-la ; s il suit une perte de la campagne VT2609, c est la regle qui joue "
  + "normalement. L ecran ne rend pas les entrees reprises, il ne permet donc pas de trancher entre les deux ici.";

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
        name, gruppe, zeit,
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
        name, gruppe, zeit,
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
async function warteAufKarte(page, art, schluessel, pruefung, { sekunden = 180 } = {}) {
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

/** Ouvre toutes les pieces jointes d une carte : sans elles, « ✓ Annehmen »
 *  et « ✕ Ablehnen » restent desactives (dateiGeprueft, LeitstandAnfragen.jsx
 *  l.77 et l.343-347). Rend ce qui a ete ouvert et si les boutons se sont liberes. */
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
 *  de Wilfrid. Elle ne retient desormais qu une carte marquee `BE-KS1`.
 *
 *  Les deux gestes de retour restent ecrits plus bas (`wiederOeffnenTun`,
 *  `ablehnenTunIntern`, `annehmenTun`, `korrigierenTunIntern`) : ils sont
 *  exacts, ils ont juste besoin d un objet a nous. */
async function sorgeFuerEingereichte(page, o, g, { motifWas = "Vorbedingung wieder geoeffnet" } = {}) {
  let liste = await anfragenLesen(page);
  const unsere = liste.filter(istUnsere);
  const offene = gutenMonatZuerst(unsere.filter((c) => c.pastille === "orange" && (c.hatAnnehmen || c.hatAblehnen)));
  if (offene.length) {
    const c = offene[0];
    const doc = c.dateienZuOeffnen ? await dokumenteOeffnen(page, c.schluessel) : { geoeffnet: 0, knoepfeOffen: null };
    liste = await anfragenLesen(page);
    const frisch = parSchluessel(liste, c.schluessel) || c;
    if (!frisch.annehmenOffen && !frisch.ablehnenOffen)
      return { ok: false, grund: `la carte « ${c.name} » est bien « eingereicht » mais ses deux boutons restent fermes (${c.dateien} piece(s) jointe(s), ouverture tentee : ${JSON.stringify(doc)}) : l ecran exige d avoir ouvert TOUS les documents avant de decider` };
    // `warOffen` : la demande etait DEJA « eingereicht » en arrivant. Un
    // appelant qui la refuse ensuite change l etat du monde ; s il vient de la
    // rouvrir lui-meme (cas plus bas), la refuser ne fait que la remettre
    // comme il l a trouvee. Cette nuance decide d un FAIL.
    return { ok: true, schluessel: c.schluessel, carte: frisch, warOffen: true,
      vorbedingung: `une demande marquee « ${PRAEFIX} » attendait dans la file (« ${c.name} ») : aucun dossier de la campagne n a ete touche`,
      dokumente: doc };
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
    const angenommene = unsere.filter((c) => c.pastille === "gruen");
    return { ok: false,
      grund: `${saatFehlt("aucune Anfrage marquee « " + PRAEFIX + " » au statut « eingereicht » ni « abgelehnt »")} `
        + `Vu au volet Anfragen : ${liste.length} carte(s), dont ${unsere.length} portant la marque`
        + (angenommene.length
          ? ` — et ${angenommene.length} d entre elles est/sont DEJA « angenommen » (« ${angenommene.map((c) => c.name).join(", ")} ») : `
            + "la semence unique a ete consommee par l ancre `kraftstoff-annehmen`, qui passe avant dans le plan"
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
  const doc = r.carte.dateienZuOeffnen ? await dokumenteOeffnen(page, cible.schluessel) : { geoeffnet: 0, knoepfeOffen: null };
  const frisch = parSchluessel(await anfragenLesen(page), cible.schluessel);
  if (!frisch || (!frisch.annehmenOffen && !frisch.ablehnenOffen))
    return { ok: false, grund: `la demande de « ${cible.name} » est revenue a la file mais ses boutons restent fermes (${frisch ? frisch.dateien : "?"} piece(s) jointe(s))` };
  // `warOffen: false` : cette demande etait REFUSEE en arrivant, et c est la
  // recette qui vient de la rouvrir. La refuser de nouveau la remet dans
  // l etat ou le lauf l a trouvee.
  return { ok: true, schluessel: cible.schluessel, carte: frisch, warOffen: false,
    vorbedingung: `un refus DE LA RECETTE sur « ${cible.name} » a ete rouvert pour fabriquer une demande decidable (motif « ${grundText} »)`,
    dokumente: doc };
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
    (c) => c.pastille === "orange" && c.historie.some((h) => h.includes(grundText)), { sekunden: 180 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne redevient pas « eingereicht » avec la ligne « ↩ … ${grundText} » en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} »)` };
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
    (c) => c.pastille === "gruen" && c.hinweise.some((h) => h.includes(notizText)), { sekunden: 180 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite,
    grund: `la carte ne passe pas « angenommen » avec sa Notiz « ${notizText} » en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} »)` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite };
}

/** Une carte du volet Belege en phase « freigegeben » sans perte reconnue :
 *  trouvee, ou fabriquee en acceptant une demande.
 *
 *  `nurEigene` : quand le geste appelant DEFAIT quelque chose sur cette carte
 *  (« 🚫 Beleg verloren » arrete la chasse au justificatif, pose
 *  `anfrage.belegVerlust=true` et consomme le quota du mois de cet homme),
 *  une transaction TROUVEE ne convient pas — seule une transaction nee d une
 *  Freigabe de la recette convient. Pour « 🔔 Erinnern », qui n incremente
 *  qu un compteur et remplace sa propre cloche, une carte trouvee convient.
 *
 *  17.09.2026 — LA CARTE MARQUEE D HIER SE RECONNAIT (regle du rejeu). Il
 *  etait ecrit ici qu une transaction ne pouvait etre « a nous » que si la
 *  recette venait de la creer dans CE lauf. C est faux quand la semence est une
 *  BESONDERHEIT : `TransaktionsKarte` rend son motif dans `.kf-item-g`
 *  (LeitstandBelege.jsx l.239-243), marque comprise. On cherche donc d abord la
 *  carte MARQUEE — celle que le lot a deja servie au tour precedent — avant
 *  d en fabriquer une seconde. Fabriquer deux fois, c est deux versements. */
async function sorgeFuerFehlendenBeleg(page, o, g, { was = "Vorbedingung Freigabe", nurEigene = false } = {}) {
  let liste = await belegeLesen(page);
  const offene = liste.filter((c) => c.phase === "freigegeben" && c.hatErinnern
    && !c.bloecke.some((b) => b.zeichen === "🚫"));
  // ① LA NOTRE D ABORD, dans les deux modes : rejouer ne doit pas fabriquer
  //    un second versement quand celui d hier attend encore son Tankbeleg.
  // `torBestanden` : ce lauf a-t-il fait PASSER `monatsTor` sur l Anfrage de
  // cette transaction ? Seule la fabrication le prouve (`annehmenTun` franchit
  // le verrou du mois sur cette Anfrage-la, grep « async annehmen » puis
  // « await monatsTor » dans repository.js). Une carte TROUVEE ne prouve rien :
  // elle peut dater d un tour precedent, dans un mois ferme depuis.
  // L appelant qui s apprete a poser un fait IRREVERSIBLE s en sert comme
  // constat de sa porte de retour.
  const unsereOffene = offene.filter(istUnserBeleg);
  if (unsereOffene.length)
    return { ok: true, schluessel: unsereOffene[0].schluessel, carte: unsereOffene[0], ausTourVorher: !EIGENE_BELEGE.has(unsereOffene[0].schluessel),
      torBestanden: false,
      vorbedingung: `aucune : une transaction PORTANT LA MARQUE « ${PRAEFIX} » attendait deja son Tankbeleg `
        + `(« ${unsereOffene[0].name} » · « ${unsereOffene[0].gruppe} ») — c est le depot d un tour precedent, relu au lieu d etre refait` };
  // ② Une transaction trouvee ne convient que pour un geste qui ne defait rien.
  if (offene.length && !nurEigene)
    return { ok: true, schluessel: offene[0].schluessel, carte: offene[0], torBestanden: false,
      vorbedingung: "aucune : une transaction attendait deja son Tankbeleg (geste additif, rien n est defait sur elle)" };

  // Rien d utilisable a l ecran : on en fabrique une en acceptant une demande
  // A NOUS. On ECARTE (on ne se contente plus de signaler) un Mitarbeiter dont
  // le solde est negatif : l Aufrechnung, si elle est deverrouillee pour lui,
  // deduirait sa dette du versement — la recette ecrirait alors sur une dette
  // de campagne sans l avoir voulu.
  const salden = await saldenLesen(page);
  const negatifs = new Set((salden || []).filter((s) => s.saldo != null && s.saldo < 0).map((s) => s.name));

  const vAnf = await volet(page, VOLET.anfragen);
  if (!vAnf.ok) return { ok: false, grund: `aucune transaction « Beleg fehlt » utilisable, et le volet Anfragen n a pas pu etre ouvert pour en fabriquer une : ${vAnf.grund}` };
  const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: `${was} wieder geoeffnet` });
  if (!pret.ok) return { ok: false, monatsAbsage: pret.monatsAbsage || null,
    grund: `aucune transaction « Beleg fehlt » marquee « ${PRAEFIX} » (${liste.filter((c) => c.phase === "freigegeben").length} carte(s) en phase « FREIGEGEBEN — BELEG FEHLT » a l ecran), `
      + `et aucune demande decidable pour en fabriquer une : ${pret.grund}` };
  if (negatifs.has(pret.carte.name))
    return { ok: false, grund: `la demande marquee est celle de « ${pret.carte.name} », dont le solde carburant est NEGATIF dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » : `
      + "une Freigabe partirait diminuee d une Aufrechnung et toucherait une dette de la campagne. Il faut semer la demande sur un homme au solde non negatif" };

  // Le Vorschlag exactement : un ecart imposerait une justification d ecart
  // et changerait l argent d une campagne close. Sans Vorschlag, zero euro,
  // qui est un montant que la porte accepte explicitement (betrag >= 0).
  const betrag = pret.carte.vorschlag != null ? pret.carte.vorschlag : 0;
  const notizText = motiv(g, was);
  const acc = await annehmenTun(page, pret.schluessel, { betrag, notizText, name: pret.carte.name });
  if (!acc.ok) return { ok: false, grund: `la Freigabe de fabrication a echoue : ${acc.grund}` };

  const vBel = await volet(page, VOLET.belege);
  if (!vBel.ok) return { ok: false, grund: `la demande a bien ete liberee mais le volet Belege n a pas pu etre rouvert : ${vBel.grund}` };
  const depart = Date.now();
  for (;;) {
    liste = await belegeLesen(page);
    const neuves = liste.filter((c) => c.phase === "freigegeben" && c.hatErinnern
      && c.name === pret.carte.name && !c.bloecke.some((b) => b.zeichen === "🚫"));
    const exacte = neuves.find((c) => c.freigegeben != null && Math.abs(c.freigegeben - betrag) < 0.005) || neuves[0];
    if (exacte) {
      // Le souvenir du lauf : la carte du volet Belege n a ni id ni marque
      // quand la semence tient a une Schicht. C est la SEULE facon de la
      // reconnaitre ensuite dans les ancres suivantes de la meme session.
      EIGENE_BELEGE.add(exacte.schluessel);
      // `torBestanden: true` : `annehmenTun` vient de franchir `monatsTor` sur
      // CETTE Anfrage. Les portes de retour du module se gardent sur le meme
      // mois (`monatDerAnfrage`) : le retour est donc constate ouvert.
      return { ok: true, schluessel: exacte.schluessel, carte: exacte, torBestanden: true,
        vorbedingung: `${pret.vorbedingung} ; puis la demande de « ${pret.carte.name} » a ete liberee a ${eur(betrag)} (Notiz « ${notizText} ») pour creer la transaction en attente de Tankbeleg` };
    }
    // 17.09.2026 : trois minutes, parce que la Freigabe traine ses suites
    // (transaction, Beleg, ligne de Verlauf, deux cloches) dans une file que
    // huit profils se partagent — voir `warteAufKarte`.
    if (Date.now() - depart > 180000) break;
    await warten(1500);
  }
  return { ok: false, grund: `la demande de « ${pret.carte.name} » a bien ete liberee, mais aucune carte « FREIGEGEBEN — BELEG FEHLT » a son nom n apparait au volet Belege en 180 s` };
}

/** Une carte dont la Prüfung est OUVERTE, ET SUR LAQUELLE « ✓ Eingabe
 *  behalten » ne peut pas deplacer un euro.
 *
 *  CE QUI A CHANGE, ET POURQUOI. Cette fonction rouvrait le controle d un
 *  Tankbeleg deja verifie quand aucune Prüfung n etait ouverte — c est-a-dire
 *  qu elle ROUVRAIT un dossier clos de la campagne pour s en servir. Ce chemin
 *  est retire : un objet trouve ne se rouvre pas, et l ancre
 *  `kraftstoff-pruefung-wieder-oeffnen` rend BLOCKED pour la meme raison.
 *
 *  CE QUI RESTE, ET POURQUOI C EST SUR. Fermer une Prüfung TROUVEE par
 *  « ✓ Eingabe behalten » est un pas EN AVANT (rien n est defait) ; encore
 *  faut-il qu aucun euro ne bouge. Le magasin rebooke
 *  `delta = min(final − gesendet, 0) − verbuchtDifferenz` (repository.js
 *  grep « async belegPruefen » puis « const delta » dans repository.js).
 *  Quand l ecran montre deja « 🧾 Beleg » EGAL a « Gesendet »,
 *  `min(final − gesendet, 0)` vaut zero, et `verbuchtDifferenz` vaut zero lui
 *  aussi — que le Beleg vienne de `belegEinreichen` (grep
 *  « verbuchtDifferenz: Math.min » : `min(diff, 0)`,
 *  donc zero ici) ou d une semence posee a la main avec `verbuchtDifferenz: 0`.
 *  Le delta est nul dans les deux lectures. C est la SEULE forme acceptee. */
async function sorgeFuerOffenePruefung(page, o, g, { was = "Vorbedingung Pruefung" } = {}) {
  const liste = await belegeLesen(page);
  const offene = liste.filter((c) => c.pruefungOffen);
  // D abord la Prüfung MARQUEE, s il en existe une ; sinon une Prüfung trouvee
  // dont l ecart est deja nul.
  const ohneAbweichung = (c) => c.belegBetrag != null && c.gesendet != null
    && Math.abs(c.belegBetrag - c.gesendet) < 0.005;
  const unsere = offene.filter((c) => istUnserBeleg(c) && ohneAbweichung(c));
  const neutre = offene.filter(ohneAbweichung);
  const cible = unsere[0] || neutre[0];
  // `unser` COMMANDE UN DROIT DE ROUVRIR, il se lit donc au sens STRICT
  // (23.09.2026, second tour). L appelant, « kraftstoff-tankbeleg-pruefen »,
  // inscrit la carte dans `EIGENE_BELEGE` quand ce drapeau est vrai — et
  // `EIGENE_BELEGE` autorise ensuite « ↩ Prüfung wieder öffnen » a la rouvrir.
  // Un simple `includes("BE-KS1")` faisait donc entrer une carte de campagne
  // contaminee par un lauf anterieur dans la liste des cartes rouvrables.
  // La PREFERENCE, elle, reste au sens large : choisir la carte marquee plutot
  // qu une autre ne defait rien, et fermer une Prüfung est un pas en avant.
  const unserStreng = istUnserBelegStreng(cible);
  if (cible)
    return { ok: true, schluessel: cible.schluessel, carte: cible, unser: unserStreng,
      vorbedingung: `un Tankbeleg attendait deja son controle et son ecart est DEJA nul `
        + `(🧾 Beleg ${eur(cible.belegBetrag)} = Gesendet ${eur(cible.gesendet)}) : `
        + "« ✓ Eingabe behalten » y rebooke un delta de zero, aucun euro ne bouge"
        + (unserStreng
          ? ` ; de plus cette carte est A NOUS AU SENS STRICT (signature nommee « ${signaturIn(cible.txt, UNSERE_BELEG_SIGNATUREN) || "—"} » relue a l ecran, ou carte nee d une Freigabe de ce lauf) — `
            + "c est d ailleurs elle que « ↩ Prüfung wieder öffnen » vient de laisser ouverte au tour precedent, "
            + "et ce geste-ci la referme : les deux ancres se rendent l objet a tour de role"
          : " ; cette carte n est PAS reconnue a nous au sens strict, on ne fait donc que la FERMER — elle n entrera pas dans la liste des cartes que « ↩ Prüfung wieder öffnen » a le droit de rouvrir") };

  if (offene.length)
    return { ok: false, grund: `les ${offene.length} Prüfung(en) ouverte(s) du volet Belege portent toutes un ECART entre « 🧾 Beleg » et « Gesendet » `
      + `(${JSON.stringify(offene.map((c) => ({ ma: c.name, beleg: c.belegBetrag, gesendet: c.gesendet })))}) : `
      + "« ✓ Eingabe behalten » y rebookerait un delta au compte carburant d un homme de la campagne, qui remonterait ensuite en Lohnabzug. "
      + `Il faut un Tankbeleg seme par la recette (marque « ${PRAEFIX} »), ou une Prüfung dont l ecart est deja nul` };

  return { ok: false, grund: `aucune Prüfung ouverte (.kf-pruef) parmi les ${liste.length} carte(s) du volet Belege `
    + `(dont ${liste.filter((c) => c.phase === "freigegeben").length} en « FREIGEGEBEN — BELEG FEHLT » et `
    + `${liste.filter((c) => c.phase === "abgeschlossen").length} en « ✓ ABGESCHLOSSEN »). `
    + "Ce lot ne rouvre plus le controle d un Tankbeleg deja « ✓ geprüft » de la campagne pour s en fabriquer une : "
    + "la reouverture laisse le dossier a mi-chemin (Beleg « eingereicht », Anfrage « angenommen », Zuordnung automatique retiree, Mitarbeiter prevenu) "
    + "et rien ne garantit sa refermeture sur un chemin de FAIL. "
    + "LA PRECONDITION, AVEC SON PROFIL ET SON GESTE : le profil `mitarbeiter` doit deposer un Tankbeleg sur la transaction nee "
    + `de la Freigabe marquee « ${PRAEFIX} » — c est l ancre « mitarbeiter-kraftstoff-beleg » de be/mitarbeiter-2.mjs, `
    + "qui remplit le formulaire `.kf-beleg` de la carte « 🧾 Tankbeleg fehlt » et clique « Beleg senden ». "
    + "ATTENTION : cette recette-la vise la PREMIERE carte `belegFehlt` de la liste du salarie, sans regarder la marque — "
    + "tant qu une carte de la campagne la precede, le Beleg part sur un dossier VT2609 et ce lot n a toujours pas de Prüfung a lui" };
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
    (c) => c.phase === "beleg_erhalten" && c.pruefungOffen, { sekunden: 180 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne revient pas dans « 🔍 BELEG ERHALTEN — PRÜFUNG » en ${attendu.dauer_s} s (phase lue : « ${attendu.carte ? attendu.carte.phase : "carte absente"} », Prüfung ouverte : ${attendu.carte ? attendu.carte.pruefungOffen : "?"})` };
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
      (x) => x.bloecke.some((b) => b.zeichen === "🚫"), { sekunden: 180 });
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
  //  faisait disparaitre le motif de Wilfrid de la carte, sonnait chez le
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
    let refusees = gutenMonatZuerst(liste.filter((c) => c.pastille === "rot"
      && String(c.ablehnungsgrund || "").includes(PRAEFIX)
      && c.revKnopf.some((t) => t.startsWith("↩"))));
    let vorbedingung = `aucune : un refus marque « ${PRAEFIX} » attendait deja sa porte de retour`;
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
      const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Wiedereroeffnung" });
      if (!pret.ok)
        return { statut: "BLOCKED", lu: { karten: liste.length, pastillen: liste.map((c) => c.pastille),
          abgelehnte_gesamt: liste.filter((c) => c.pastille === "rot").length,
          abgelehnte_von_uns: 0 },
          grund: `aucune Anfrage « abgelehnt » PORTANT LA MARQUE « ${PRAEFIX} » a rouvrir `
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

    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Ablehnung" });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };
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

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: pret.carte.name, mission: pret.carte.gruppe,
      dokumente_geoeffnet: pret.dokumente,
      frage: r.boite ? r.boite.txt : null,
      pastille_nachher: `${r.carte.pastille} (${r.carte.pastilleWort})`,
      ablehnungsgrund_relu: r.carte.ablehnungsgrund,
      motif_pose: grundText,
      kein_geld: "aucune transaction, aucun mouvement d argent : c est la seule decision du module qui ne touche aucun compte",
      karte: r.carte.txt, dauer_s: r.dauer_s,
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
    const schonAngenommen = gutenMonatZuerst(vorherigeListe.filter((c) => c.pastille === "gruen" && istUnsere(c)
      && !!unsereNotiz(c)));
    if (schonAngenommen.length) {
      const c = schonAngenommen[0];
      // « Ce que voit l autre cote » : la transaction nee de cette Freigabe.
      let andereSeite = null;
      const vb0 = await volet(page, VOLET.belege);
      if (vb0.ok) {
        const bel = (await belegeLesen(page)).find((x) => x.name === c.name
          && x.freigegeben != null && c.freigegeben != null && Math.abs(x.freigegeben - c.freigegeben) < 0.005);
        if (bel) {
          EIGENE_BELEGE.add(bel.schluessel);
          andereSeite = { gefunden: true, phase: bel.phase, karte: bel.txt,
            gesendet: bel.gesendet == null ? null : eur(bel.gesendet) };
        } else andereSeite = { gefunden: false, grund: "aucune carte a ce nom et ce montant au volet Belege" };
        await volet(page, VOLET.anfragen);
      }
      return { statut: "PASS", lu: {
        ausTourVorher: true,
        vorbedingung: `aucune : la demande marquee « ${PRAEFIX} » de « ${c.name} » avait deja ete liberee par CE geste a un tour precedent`,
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

    const pret = await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Freigabe" });
    if (!pret.ok) return { statut: "BLOCKED", lu: {
      karten: vorherigeListe.length, markierte: vorherigeListe.filter(istUnsere).length,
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

    const betrag = pret.carte.vorschlag != null ? pret.carte.vorschlag : 0;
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
        const c = (await belegeLesen(page)).find((x) => x.phase === "freigegeben" && x.name === pret.carte.name
          && x.freigegeben != null && Math.abs(x.freigegeben - betrag) < 0.005);
        if (c) {
          // Le souvenir du lauf : les ancres suivantes (🔔, 🚫) ont besoin de
          // savoir QUELLE carte du volet Belege est nee de cette Freigabe.
          EIGENE_BELEGE.add(c.schluessel);
          belegSeite = { gefunden: true, karte: c.txt, erinnern_knopf: c.hatErinnern, gesendet: c.gesendet == null ? null : eur(c.gesendet) }; break;
        }
        if (Date.now() - depart > 180000) { belegSeite = { gefunden: false, grund: "aucune carte « FREIGEGEBEN — BELEG FEHLT » a ce nom et ce montant en 180 s (les ecritures en vol ont pourtant ete attendues)" }; break; }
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
    cible = gutenMonatZuerst(liste.filter((c) => c.pastille === "gruen" && istUnsere(c)
      && c.revKnopf.some((t) => t.startsWith("✎"))))[0] || null;
    if (cible)
      vorbedingung = `aucune : une Freigabe marquee « ${PRAEFIX} » (« ${cible.name} ») portait deja sa porte « ✎ Freigegeben — Korrigieren » `
        + "— c est celle que « kraftstoff-annehmen » a posee, ici ou a un tour precedent";

    const pret = cible ? { ok: false, grund: "inutile : la cible etait deja a l ecran" }
      : await sorgeFuerEingereichte(page, o, g, { motifWas: "Vorbedingung Korrektur" });
    if (!cible && pret.ok) {
      const betrag0 = pret.carte.vorschlag != null ? pret.carte.vorschlag : 0;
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
      return { statut: "BLOCKED", lu: { karten: liste.length,
        gruene_gesamt: liste.filter((c) => c.pastille === "gruen").length,
        gruene_von_uns: liste.filter((c) => c.pastille === "gruen" && istUnsere(c)).length },
        grund: `aucune Anfrage « angenommen » PORTANT LA MARQUE « ${PRAEFIX} » avec sa porte « ✎ Freigegeben — Korrigieren » `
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
  //  « ✓ ABGESCHLOSSEN » vers « 🔍 BELEG ERHALTEN — PRÜFUNG », avec sa
  //  Prüfung rouverte et ses trois boutons. Le motif, lui, ne redevient
  //  lisible qu apres le prochain controle (voir ② de l en-tete) : on le
  //  note au rapport, on ne l exige pas de l ecran.
  //
  //  CE GESTE N A PAS DE GESTE D ALLER (revue 2-3). L ancienne version prenait
  //  `fertig[0]`, c est-a-dire un dossier VT2609 CLOS, le rouvrait, et rendait
  //  PASS : apres le lauf il restait a mi-chemin (Beleg « eingereicht »,
  //  Anfrage « angenommen », rattachement automatique du justificatif au
  //  Baustellen-Postfach retire, Mitarbeiter prevenu que son ticket est
  //  re-examine). Rien dans le lot ne le refermait.
  //  Refermer ici par « ✓ Eingabe behalten » aurait ete un contournement : la
  //  refermeture n est garantie sur AUCUN chemin de FAIL, et la regle du
  //  13.09 interdit de rouvrir un objet TROUVE — c est meme le verbe exact.
  //  On ne rouvre donc plus qu un Tankbeleg MARQUE `BE-KS1`, et on rend
  //  BLOCKED sinon, en nommant la semence.
  // ------------------------------------------------------------
  "kraftstoff-pruefung-wieder-oeffnen": async (page, o, g) => {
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
    const fertigAlle = liste.filter((c) => c.phase === "abgeschlossen"
      && c.bloecke.some((b) => b.zeichen === "✓" && b.revKnopf.length));
    // ------------------------------------------------------------
    //  A NOUS, AU SENS STRICT — 23.09.2026, SECOND TOUR.
    //
    //  Ce filtre passait par `istUnserBeleg`, dont la moitie `istUnsere` n est
    //  qu un `includes("BE-KS1")` sur le texte de la carte. Or c est la porte
    //  la plus dangereuse du lot : elle ROUVRE un dossier CLOS, et la laisse
    //  ouverte jusqu a ce qu un tour suivant la referme. Une carte de campagne
    //  contaminee par un lauf anterieur — l en-tete raconte que des « 🚫 » ont
    //  ete poses en serie sur des transactions de campagne — portait la marque
    //  quelque part et redevenait rouvrable.
    //  On exige desormais une SIGNATURE NOMMEE (la Besonderheit de la semence,
    //  ou le motif d une reouverture posee par ce lot et rendu par
    //  `RevisionsVerlauf` — grep « RevisionsVerlauf » dans
    //  src/modules/kraftstoff/components/LeitstandBelege.jsx), ou le souvenir
    //  du lauf. Jamais « la premiere ✓ de l ecran », jamais un prefixe trouve
    //  n importe ou.
    //
    //  LA PORTE DE RETOUR, ELLE, EST SYMETRIQUE ET VERIFIEE DANS LE CODE :
    //  `pruefungWiederOeffnen` (grep « async pruefungWiederOeffnen » dans
    //  repository.js) appelle `monatsTor(monatDerAnfrage(a))` ET
    //  `revisionRechtFehler` ; `belegPruefen` (grep « async belegPruefen »),
    //  qui referme, appelle `monatsTor(monatDerAnfrage(a))` sur le MEME mois
    //  et n exige pas le droit de revision. L aller est donc garde AU MOINS
    //  aussi fort que le retour : un refus de l aller ne laisse aucun residu,
    //  et un aller qui passe garantit que le retour passera le verrou du mois.
    //  C est pourquoi cette ancre-ci n a pas besoin du constat indirect exige
    //  par « 🚫 Beleg verloren » — ici la porte de retour EST constatee, par
    //  construction.
    // ------------------------------------------------------------
    const fertig = fertigAlle.filter(istUnserBelegStreng);
    if (!fertig.length)
      return { statut: "BLOCKED", lu: { karten: liste.length, phasen: liste.map((c) => c.phase),
        geprueft_gesamt: fertigAlle.length, geprueft_von_uns: 0,
        gesuchte_signaturen: UNSERE_BELEG_SIGNATUREN },
        grund: `aucun Tankbeleg « ✓ geprüft » PORTANT UNE SIGNATURE NOMMEE DE CE LOT (${JSON.stringify(UNSERE_BELEG_SIGNATUREN)}) `
          + "avec sa porte « ↩ Prüfung wieder öffnen » "
          + `(${fertigAlle.length} carte(s) « ✓ geprüft » a l ecran, toutes de la campagne VT2609). `
          + "Ce lot ne rouvre plus un dossier clos qui n est pas le sien : la reouverture le laisse a mi-chemin "
          + "(Beleg « eingereicht », Anfrage « angenommen », Zuordnung automatique retiree, cloche au Mitarbeiter) "
          + "et rien ne garantit sa refermeture sur un chemin de FAIL. "
          + "LA CHAINE QUI MANQUE, DANS L ORDRE : (1) `be/mitarbeiter-2.mjs`, ancre « mitarbeiter-kraftstoff-anfrage », depose "
          + `l Anfrage marquee « BE2609 mitarbeiter-kraftstoff-anfrage · ${PRAEFIX} » ; (2) ce lot l accepte `
          + "(« kraftstoff-annehmen ») ; (3) `be/mitarbeiter-2.mjs`, ancre « mitarbeiter-kraftstoff-beleg », y depose le Tankbeleg "
          + "— ATTENTION, cette recette-la prend la PREMIERE carte `belegFehlt` de la liste du salarie, elle ne vise pas la marque ; "
          + "(4) ce lot controle le Beleg (« kraftstoff-tankbeleg-pruefen ») ; (5) seulement alors cette ancre-ci a son objet. "
          + "Les etapes (1) et (3) sont dans un AUTRE lauf que celui-ci : il faut donc au moins deux tours de balayage" };

    const cible = fertig[0];
    const grundText = motiv(g, "Pruefung wieder geoeffnet");
    const r = await pruefungWiederOeffnenTun(page, cible.schluessel, grundText);
    const toast = await toastsWort(page);
    if (!r.ok) {
      const absage = monatsVerdikt(toast, `la porte « ↩ Prüfung wieder öffnen » refuse le Tankbeleg de « ${cible.name} »`);
      if (absage) return { ...absage, lu: { carte: cible.txt, monat_der_karte: monatDerKarte(cible), toasts: toast } };
      return { statut: r.carte ? "FAIL" : "BLOCKED",
        lu: { carte: r.carte ? r.carte.txt : null, toasts: toast },
        grund: `${r.grund}${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    const apres = await belegeLesen(page);
    const zaehl = (l, p) => l.filter((c) => c.phase === p).length;

    return { statut: "PASS", lu: {
      vorbedingung: "un Tankbeleg controle reconnu A NOUS AU SENS STRICT attendait sa porte de retour : "
        + (signaturIn(cible.txt, UNSERE_BELEG_SIGNATUREN)
          ? `signature nommee relue sur la carte, « ${signaturIn(cible.txt, UNSERE_BELEG_SIGNATUREN)} »`
          : "carte inscrite au souvenir de CE lauf (nee d une Freigabe de ce lot, ou fermee par « kraftstoff-tankbeleg-pruefen » alors qu elle etait deja a nous)")
        + ". Aucun dossier de la campagne n a ete rouvert",
      porte_de_retour_constatee: "`pruefungWiederOeffnen` et `belegPruefen` (grep ces deux noms dans "
        + "src/modules/kraftstoff/repository.js) se gardent sur le MEME mois, `monatDerAnfrage(a)`, et seul l ALLER exige "
        + "en plus `revisionRechtFehler`. L aller qui vient de passer prouve donc que le retour passera son verrou de mois",
      mitarbeiter: cible.name, baustelle: cible.gruppe,
      bloc_geprueft_vorher: (cible.bloecke.find((b) => b.zeichen === "✓") || {}).txt || null,
      phase_vorher: "abgeschlossen", phase_nachher: r.carte.phase,
      pruefung_offen: r.carte.pruefungOffen,
      pruef_knoepfe: r.carte.pruefKnoepfe,
      sektionen: {
        abgeschlossen: { vorher: zaehl(liste, "abgeschlossen"), nachher: zaehl(apres, "abgeschlossen") },
        pruefung: { vorher: zaehl(liste, "beleg_erhalten"), nachher: zaehl(apres, "beleg_erhalten") },
      },
      motif_pose: grundText,
      bemerkung: "17.09.2026 — le motif de la reouverture EST desormais lisible pendant la Prüfung : `RevisionsVerlauf` est rendu "
        + "aussi en phase `beleg_erhalten` (grep « RevisionsVerlauf » dans "
        + "src/modules/kraftstoff/components/LeitstandBelege.jsx : la definition, puis l appel sous la phase `beleg_erhalten`), "
        + "ce qui n etait pas le cas quand cette recette a ete ecrite. La carte porte donc maintenant la signature nommee "
        + `« ${PRAEFIX} Pruefung wieder geoeffnet » pour tous les tours suivants`,
      zustand_am_ende: "la Prüfung reste OUVERTE sur cette carte, qui est la NOTRE : c est l etat que la fonction produit, et c est "
        + "« kraftstoff-tankbeleg-pruefen » — joue juste avant dans le plan — qui la refermera au tour suivant. Les deux ancres se "
        + "rendent l objet a tour de role, sans qu aucun dossier de la campagne ne bouge",
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S124 · Leitstand › Belege & Konten › Prüfung
  //
  //  Trois chemins : « ✓ Eingabe behalten », « 🔍 OCR übernehmen »,
  //  « ✎ Korrigieren ». On JOUE le premier — la saisie du Mitarbeiter fait
  //  foi par principe (cahier §15) — et on RELIT les deux autres sans les
  //  cliquer : ils fixeraient un montant different et rebookeraient un delta
  //  au compte d un homme, dans une campagne deja arretee.
  //  LE SOLDE INCHANGE EST LA CONDITION DU PASS (revue 2-3). L en-tete
  //  promettait cette preuve negative ; le code la CALCULAIT et rendait PASS
  //  quoi qu il arrive, avec un `unveraendert: false` range a l interieur de
  //  `lu` que personne ne lisait. Et il relisait le solde immediatement apres
  //  la bascule de la carte, sans laisser a la section « € » le temps de se
  //  refaire : meme exigee, la mesure aurait ete prise trop tot.
  //  Desormais : la cible est choisie SANS ecart (voir `sorgeFuerOffenePruefung`),
  //  le solde est attendu jusqu a sa convergence dans une boucle bornee, un
  //  ecart de plus d un centime rend FAIL en citant les deux montants, et un
  //  solde illisible rend BLOCKED. Jamais PASS.
  // ------------------------------------------------------------
  "kraftstoff-tankbeleg-pruefen": async (page, o, g) => {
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

    const pret = await sorgeFuerOffenePruefung(page, o, g, { was: "Vorbedingung Pruefung" });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    const avant = pret.carte;
    const chemins = (avant.pruefKnoepfe || []).map((k) => k.txt);
    const saldenVorher = await saldenLesen(page);
    const saldeVon = (l, nom) => { const s = (l || []).find((x) => x.name === nom); return s ? s.saldo : null; };
    const sv = saldeVon(saldenVorher, avant.name);

    await toastsLeeren(page);
    const clic = await karteKlick(page, "beleg", pret.schluessel, ".kf-pruef .kf-lt-akt button.bst-ok");
    if (!clic.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, drei_wege: chemins, carte: avant.txt },
        grund: `le bouton « ✓ Eingabe behalten » (.kf-pruef .bst-ok) est introuvable ou ferme (${clic.grund}${clic.gesehen ? " ; vus : " + JSON.stringify(clic.gesehen) : ""})` };

    const fertig = (c) => c.phase === "abgeschlossen" && !c.pruefungOffen
      && c.bloecke.some((b) => b.zeichen === "✓");
    let attendu = await warteAufKarte(page, "beleg", pret.schluessel, fertig, { sekunden: 180 });
    let nachladen = null;
    if (!attendu.ok) {
      // Un rafraichissement manque n est pas un defaut d ecriture : on
      // recharge, on relit, et on MESURE le manque au lieu de le taire.
      nachladen = await nachladenUndZurueck(page, o, VOLET.belege);
      if (nachladen.ok) attendu = await warteAufKarte(page, "beleg", pret.schluessel, fertig, { sekunden: 90 });
    }
    const toast = await toastsWort(page);
    if (!attendu.ok) {
      // `belegPruefen` passe par `monatsTor` (grep « async belegPruefen » dans repository.js) : sur ce
      // staging, un Tankbeleg d octobre est refuse AVANT toute ecriture.
      const absage = monatsVerdikt(toast, `la porte « ✓ Eingabe behalten » refuse le Tankbeleg de « ${avant.name} »`);
      if (absage) return { ...absage, lu: { vorbedingung: pret.vorbedingung, drei_wege: chemins, carte: avant.txt, monat_der_karte: monatDerKarte(avant), toasts: toast } };
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, drei_wege: chemins, carte: attendu.carte ? attendu.carte.txt : null, nachladen, toasts: toast },
        grund: `la carte ne relit pas « ✓ geprüft » (bloc .kf-belegok commencant par « ✓ ») en ${attendu.dauer_s} s${nachladen ? ", ni apres rechargement de l ecran" : ""}${toast ? ` ; toasts : ${toast}` : ""}` };
    }

    // LE SOLDE, ATTENDU JUSQU A SA CONVERGENCE. La section « € » se refait
    // apres la carte : relire tout de suite, c est mesurer l etat d avant.
    // On boucle jusqu a ce que le solde soit EGAL a celui d avant, ou jusqu au
    // cap — et c est la derniere lecture qui juge.
    let sn = null;
    const departSaldo = Date.now();
    for (;;) {
      sn = saldeVon(await saldenLesen(page), avant.name);
      if (sv != null && sn != null && Math.abs(sv - sn) < 0.005) break;
      if (Date.now() - departSaldo > 120000) break;
      await warten(1500);
    }
    const saldoLesbar = sv != null && sn != null;
    const unveraendert = saldoLesbar && Math.abs(sv - sn) < 0.005;
    const saldoBlock = { vorher: sv == null ? null : eur(sv), nachher: sn == null ? null : eur(sn), unveraendert };

    if (!saldoLesbar)
      return { statut: "BLOCKED", lu: {
        vorbedingung: pret.vorbedingung, mitarbeiter: avant.name, baustelle: avant.gruppe,
        saldo_mitarbeiter: saldoBlock, carte: attendu.carte.txt,
      },
        grund: `la Prüfung a bien ete fermee, mais le solde de « ${avant.name} » n est pas lisible dans « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » `
          + `(${sv == null ? "absent AVANT" : "lu avant"}, ${sn == null ? "absent APRES" : "lu apres"}) : `
          + "la preuve negative « aucun euro n a bouge » ne peut pas etre faite, et sans elle il n y a pas de PASS" };

    if (!unveraendert)
      return { statut: "FAIL", lu: {
        vorbedingung: pret.vorbedingung, mitarbeiter: avant.name, baustelle: avant.gruppe,
        gesendet: avant.gesendet == null ? null : eur(avant.gesendet),
        beleg_betrag: attendu.carte.belegBetrag == null ? null : eur(attendu.carte.belegBetrag),
        saldo_mitarbeiter: saldoBlock, toasts: toast, carte: attendu.carte.txt,
      },
        grund: `« ✓ Eingabe behalten » a DEPLACE de l argent : le solde carburant de « ${avant.name} » passe de ${eur(sv)} a ${eur(sn)} `
          + `(ecart ${eur(sn - sv)}). La cible avait pourtant « 🧾 Beleg » egal a « Gesendet » : le magasin a donc rebooke un delta `
          + "contre un `verbuchtDifferenz` qui ne valait pas zero (grep « async belegPruefen » puis « const delta » dans src/modules/kraftstoff/repository.js). Une dette de campagne vient de bouger, a verifier au pupitre" };

    // Le souvenir du lauf : si la carte etait deja a nous, elle le reste apres
    // avoir ete fermee — c est ainsi que « ↩ Prüfung wieder öffnen », joue
    // juste apres, sait qu elle peut la rouvrir. Si elle ne l etait pas, on ne
    // l inscrit PAS : fermer une Prüfung trouvee est un pas en avant permis,
    // la rouvrir ne le serait pas.
    if (pret.unser) EIGENE_BELEGE.add(pret.schluessel);

    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      unser_beleg: !!pret.unser,
      mitarbeiter: avant.name, baustelle: avant.gruppe,
      drei_wege_am_schirm: chemins,
      gespielt: "✓ Eingabe behalten (la saisie du Mitarbeiter fait foi, cahier §15)",
      nicht_gespielt: "« 🔍 OCR übernehmen » et « ✎ Korrigieren » sont lus a l ecran mais non cliques : ils fixeraient un autre montant et rebookeraient un delta au compte d un homme, campagne close",
      gesendet: avant.gesendet == null ? null : eur(avant.gesendet),
      beleg_betrag: attendu.carte.belegBetrag == null ? null : eur(attendu.carte.belegBetrag),
      bloc_relu: (attendu.carte.bloecke.find((b) => b.zeichen === "✓") || {}).txt || null,
      phase_nachher: attendu.carte.phase,
      saldo_mitarbeiter: saldoBlock,
      kein_euro_bewegt: `le solde de « ${avant.name} » est le MEME avant et apres (${eur(sv)}), apres attente de sa convergence : `
        + "c est la condition du PASS, pas une remarque",
      rafraichissement: nachladen ? "la carte n a relu son etat qu apres rechargement de l ecran (defaut d ecran, consigne)" : "immediat",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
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

    // 23.09 : `nurEigene` — la relance fait monter `erinnerungsStufe`, qui compte
    // pour une retenue sur salaire, et AUCUNE porte ne le fait redescendre : on
    // ne relance que la transaktion marquee du lot, jamais une carte trouvee.
    const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Erinnerung", nurEigene: true });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    const avant = pret.carte.erinnertN;
    await toastsLeeren(page);
    const clic = await karteKlick(page, "beleg", pret.schluessel, ".kf-lt-akt.no-print > button.btn-ghost.sm", { text: "🔔" });
    if (!clic.ok)
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, knoepfe: pret.carte.knoepfe, carte: pret.carte.txt },
        grund: `le bouton « 🔔 Erinnern » est introuvable ou ferme (${clic.grund}${clic.gesehen ? " ; vus : " + JSON.stringify(clic.gesehen) : ""})` };

    const attendu = await warteAufKarte(page, "beleg", pret.schluessel,
      (c) => c.erinnertN === avant + 1, { sekunden: 180 });
    const toast = await toastsWort(page);
    if (!attendu.ok)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, compteur_vorher: avant,
          compteur_nachher: attendu.carte ? attendu.carte.erinnertN : null,
          carte: attendu.carte ? attendu.carte.txt : null, toasts: toast },
        grund: `le compteur du bouton « 🔔 Erinnern » ne monte pas de ${avant} a ${avant + 1} en ${attendu.dauer_s} s (lu : ${attendu.carte ? attendu.carte.erinnertN : "carte absente"})${toast ? ` ; toasts : ${toast}` : ""}` };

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
  //  Mitarbeiter, motif obligatoire dans un vrai textarea (le `window.prompt`
  //  d avant faisait croire a un bouton mort). La limite mensuelle peut
  //  refuser un candidat : on lit le refus du magasin dans son toast, et c est
  //  le SEUL cas ou l on regarde une autre transaction.
  //
  //  LA TRANSACTION EST LA NOTRE, JAMAIS UNE TRANSACTION DE CAMPAGNE
  //  (revue 2-3). Reconnaitre une perte arrete la chasse au justificatif,
  //  pose `anfrage.belegVerlust = true` et CONSOMME le droit du mois de cet
  //  homme. La version d avant le posait sur la premiere carte
  //  « FREIGEGEBEN — BELEG FEHLT » venue puis, la relecture du signe « 🚫 »
  //  etant cassee, sur la suivante, et la suivante. `nurEigene: true` interdit
  //  desormais une carte trouvee.
  //
  //  17.09.2026 — DEUX AJOUTS.
  //  ① LE DEPOT D HIER SE RELIT. Si un bloc « 🚫 » portant la marque du lot
  //     est deja a l ecran, c est que ce geste a ete joue a un tour precedent
  //     et que « ↩ Belegverlust zurücknehmen » n a pas pu le reprendre (mois
  //     clos, le plus souvent). On le RELIT et on rend PASS dessus, au lieu
  //     d en poser un second sur un autre homme — ce que le quota interdirait
  //     de toute facon, et qui serait une ecriture de plus sur la campagne.
  //  ② LE REFUS DE QUOTA A DEUX CAUSES POSSIBLES, ET L ECRAN N EN DEPARTAGE
  //     AUCUNE. `belegverlustPruefung` (grep « const schonImMonat » dans
  //     plausibilitaet.js) compte
  //     toutes les entrees du mois de cet homme SANS filtrer
  //     `zurueckgenommenAm`, alors que la fiche et le commentaire de
  //     `belegverlustZuruecknehmen` (grep ce nom dans repository.js) promettent que
  //     le droit revient. Le motif du BLOCKED nomme les deux causes et les
  //     deux fichiers : c est au pupitre de trancher, pas a la recette.
  // ------------------------------------------------------------
  "kraftstoff-belegverlust": async (page, o, g) => {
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

    // ① La perte d un tour precedent, relue au lieu d etre refaite.
    //
    //   23.09.2026 — ELLE DOIT PORTER UN MOTIF DE CETTE PORTE-CI. Le filtre
    //   se contentait de `BE-KS1` dans le bloc. Or la PRECONDITION de
    //   « ↩ Belegverlust zurücknehmen » pose, elle aussi, un « 🚫 » marque
    //   `BE-KS1` : cette ancre-ci rendait donc PASS sur le residu d une
    //   VOISINE, sans avoir jamais clique « 🚫 Beleg verloren ». On exige un
    //   des motifs que CETTE porte ecrit, et on dit lequel.
    //
    //   23.09.2026, SECOND TOUR — LA CORRECTION N AVAIT PAS ETE FAITE : la
    //   liste `UNSERE_VERLUST_MOTIVE` contenait ENCORE
    //   « BE-KS1 Vorbedingung Verlust », c est-a-dire le motif de la
    //   precondition de la voisine. Le filtre acceptait donc toujours le
    //   residu qu il pretendait exclure : une reprise ratee chez
    //   « ↩ Belegverlust zurücknehmen » fabriquait, au tour suivant, le vert
    //   de cette ancre-ci. On ne lit plus que `VERLUST_MOTIV_DER_PORTE`.
    const listeAnfang = await belegeLesen(page);
    const schonDa = listeAnfang.find((c) => c.bloecke.some((b) => b.zeichen === "🚫"
      && signaturIn(b.txt, VERLUST_MOTIV_DER_PORTE)));
    if (schonDa) {
      const blocAlt = schonDa.bloecke.find((b) => b.zeichen === "🚫" && signaturIn(b.txt, VERLUST_MOTIV_DER_PORTE));
      EIGENE_BELEGE.add(schonDa.schluessel);
      return { statut: "PASS", lu: {
        ausTourVorher: true,
        vorbedingung: `aucune : un bloc « 🚫 Belegverlust erfasst » portant le motif « ${signaturIn(blocAlt.txt, VERLUST_MOTIV_DER_PORTE)} … » etait deja sur la carte `
          + `de « ${schonDa.name} » — pose par la porte « 🚫 Beleg verloren » de CE fichier a un tour precedent, et non repris depuis`,
        signatur: signaturIn(blocAlt.txt, VERLUST_MOTIV_DER_PORTE),
        mitarbeiter: schonDa.name, baustelle: schonDa.gruppe,
        bloc_relu: blocAlt.txt,
        erinnern_knopf_verschwunden: !schonDa.hatErinnern,
        keine_schuld: "la carte redit « Ein Verlust erzeugt KEINE automatische Schuld » (§4.3, erzeugtSchuld:false)",
        ruecknahme_moeglich: blocAlt.revKnopf,
        kein_zweiter_verlust: "on n en pose pas un second : §4.3 n en autorise qu UN par mois et par Mitarbeiter, "
          + "et le poser sur un AUTRE homme serait une ecriture sur un dossier de la campagne",
        karte: schonDa.txt,
      } };
    }

    const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Belegverlust", nurEigene: true });
    if (!pret.ok) return { statut: "BLOCKED", grund: pret.grund };

    // ------------------------------------------------------------
    //  LECON G — LA PORTE DE RETOUR SE CONSTATE AVANT DE POSER, ET C EST ICI
    //  QUE LE FAIT IRREVERSIBLE SE POSE.
    //
    //  23.09.2026, SECOND TOUR. Le garde du mois clos avait ete ecrit chez la
    //  VOISINE (« ↩ Belegverlust zurücknehmen », dans sa branche de
    //  fabrication), pas dans l ancre qui fait le mal. Celle-ci, qui est la
    //  seule a cliquer « 🚫 Beleg verloren » pour de bon, ne constatait RIEN :
    //  ni le droit de reprise, ni le mois.
    //
    //  CE QUE LE GESTE COUTE, ET POURQUOI IL EXIGE SA PORTE. Reconnaitre une
    //  perte arrete la chasse au justificatif chez le Mitarbeiter, pose
    //  `anfrage.belegVerlust = true` et CONSOMME son droit du mois (§4.3).
    //  Et les deux portes ne sont PAS gardees pareil, verifie dans le code :
    //  `belegverlustErfassen` (grep « async belegverlustErfassen » dans
    //  src/modules/kraftstoff/repository.js) n appelle NI `monatsTor` NI
    //  `revisionRechtFehler` ; `belegverlustZuruecknehmen` (grep
    //  « async belegverlustZuruecknehmen ») appelle les DEUX, le verrou du
    //  mois portant sur `monatDerAnfrage(a)`. L ALLER EST TOUJOURS OUVERT ET
    //  LE RETOUR PEUT ETRE FERME : poser sans constater, c est laisser une
    //  perte que plus personne ne peut reprendre.
    //
    //  LES TROIS CONSTATS, DANS L ORDRE DU MOINS CHER AU PLUS SUR.
    // ------------------------------------------------------------
    //  ⓐ LE DROIT DE REPRISE, LU A L ECRAN. Tous les blocs `.kf-belegok` de
    //     la liste recoivent le meme `darfRevidieren` : un seul bouton « ↩ »
    //     visible quelque part prouve que ce compte pourra reprendre la perte
    //     qu il s apprete a poser.
    if (!ruecknahmeTuerDa(listeAnfang))
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name,
        karten: listeAnfang.length, carte: pret.carte.txt },
        grund: "on REFUSE de poser un Belegverlust : la porte de retour n a pas pu etre CONSTATEE. Aucun bloc « ↩ … » "
          + "n est visible dans les blocs `.kf-belegok` du volet Belege, alors que `RevisionKnopf` s efface quand le droit "
          + "manque (grep « if (!darf) return null » dans src/modules/kraftstoff/components/RevisionKnopf.jsx) et que les "
          + "trois blocs d une carte partagent le meme `darfRevidieren` (grep « const darfRevidieren » dans "
          + "LeitstandBelege.jsx). Or « 🚫 Beleg verloren » passerait quand meme : `belegverlustErfassen` n exige que le "
          + "profil kraftstoff/master, `belegverlustZuruecknehmen` exige en plus `revisionRechtFehler`. La perte resterait "
          + "posee, le Tankbeleg ne serait plus reclame au Mitarbeiter et son quota §4.3 du mois serait brule. "
          + "POUR DEBLOQUER : rendre a ce compte le droit d ecriture `kraftstoff` dans Stammdaten › Schreibrechte, "
          + "ou jouer cette ancre sous le profil `kraftstoff` ou `master`. "
          + `ATTENTION AVANT D ACCUSER LE DROIT : l ecran porte ${bloeckeAmSchirm(listeAnfang)} bloc(s) \`.kf-belegok\` en tout. `
          + "A zero, le constat ne dit rien du droit — il dit qu il n y avait rien a lire, et la precondition qui manque est "
          + "alors une carte de campagne « ✓ geprüft » ou une perte deja reconnue, pas un droit" };
    //  ⓑ LE MOIS DEJA DIT CLOS. Si une porte de ce lauf a refuse ce mois, la
    //     reprise sera refusee de la meme facon : on ne pose rien.
    const monatZiel = monatDerKarte(pret.carte);
    if (monatZiel && GESPERRTE_MONATE.has(monatZiel))
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name,
        monat_der_karte: monatZiel, carte: pret.carte.txt },
        grund: `on REFUSE de poser un Belegverlust sur cette transaction : elle tient au mois ${monatZiel}, dont une porte `
          + "de ce lauf a deja dit qu il etait clos. « 🚫 Beleg verloren » passerait (`belegverlustErfassen` n a pas de "
          + "verrou de mois) mais « ↩ Belegverlust zurücknehmen » serait refuse (`belegverlustZuruecknehmen` appelle "
          + "`monatsTor` sur le mois de l Anfrage) : la perte resterait posee, le Tankbeleg ne serait plus reclame au "
          + "Mitarbeiter et son quota du mois (§4.3, un par mois) serait brule. "
          + `POUR DEBLOQUER : la chefin rouvre ${monatZiel} dans Lohn › Monatsabschluss (droit \`abschluss\`, grep `
          + "« abschluss: { label: » dans src/lib/roles.js), en deux temps : le lien « Monat wieder öffnen » ouvre le "
          + "formulaire, le motif est obligatoire, puis « Öffnen »" };
    //  ⓒ LE MOIS CONSTATE OUVERT, ET C EST LE SEUL CONSTAT POSITIF POSSIBLE.
    //     « pas connu ferme » n est pas « constate ouvert » : sur ce staging,
    //     2026-10 est clos et `GESPERRTE_MONATE` peut etre encore vide si
    //     aucune porte gardee n a parle. La seule preuve est qu une ecriture
    //     gardee par `monatsTor` VIENT de passer sur cette Anfrage-la — c est
    //     ce que `torBestanden` rapporte quand la transaction a ete fabriquee
    //     a l instant par « ✓ Annehmen & senden ». Une transaction TROUVEE ne
    //     prouve rien : elle peut dater d un tour precedent.
    if (!pret.torBestanden)
      return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name,
        monat_der_karte: monatZiel, aus_tour_vorher: !!pret.ausTourVorher, carte: pret.carte.txt },
        grund: "on REFUSE de poser un Belegverlust sur une transaction que ce lauf n a pas fabriquee : la porte de retour "
          + "« ↩ Belegverlust zurücknehmen » ne peut pas etre constatee AVANT le geste (elle n existe a l ecran qu une fois "
          + "la perte posee), et son verrou de mois n est pas le meme que celui de l aller — `belegverlustErfassen` n en a "
          + "aucun, `belegverlustZuruecknehmen` appelle `monatsTor` sur `monatDerAnfrage`. Le seul constat positif que ce "
          + "lot sait faire est indirect : qu une ecriture gardee par `monatsTor` vienne de passer sur CETTE Anfrage, "
          + "c est-a-dire que la transaction ait ete creee a l instant par « ✓ Annehmen & senden ». Ce n est pas le cas ici"
          + (pret.ausTourVorher ? " (la transaction vient d un tour precedent)" : "")
          + `${monatZiel ? ` — mois lu sur la carte : ${monatZiel}` : ""}. `
          + "LA PRECONDITION QUI MANQUE : une Anfrage marquee « " + PRAEFIX + " » encore « eingereicht », deposee cote "
          + "Mitarbeiter (ancre « mitarbeiter-kraftstoff-anfrage » de be/mitarbeiter-2.mjs), pour que ce lot puisse la "
          + "liberer lui-meme et poser la perte sur une transaction dont il vient de franchir le verrou du mois" };

    // UN SEUL candidat : celui que la recette vient de fabriquer ou de
    // retrouver par sa marque. Le quota mensuel peut le refuser (la
    // transaction peut dater d un tour precedent), et `belegverlustTun`
    // n ira jamais chercher un autre homme pour autant.
    const liste = await belegeLesen(page);
    const candidats = [parSchluessel(liste, pret.schluessel)].filter((c) => c && c.hatVerlustKnopf);
    if (!candidats.length)
      return { statut: "BLOCKED", lu: { carte: pret.carte.txt, knoepfe: pret.carte.knoepfe },
        grund: "aucun bouton « 🚫 Beleg verloren » sur la transaction fabriquee : l ecran le reserve au profil kraftstoff ou "
          + "master (grep « const darfVerlust » dans src/modules/kraftstoff/components/LeitstandBelege.jsx), le compte joue "
          + "n a donc pas ce profil" };

    const grundText = motiv(g, "Beleg verloren");
    const r = await belegverlustTun(page, candidats, grundText);
    if (!r.ok) {
      // ② Le refus de quota : on le cite, et on nomme ses deux causes possibles
      //    avec les deux fichiers:lignes. L ecran ne rend pas les pertes
      //    reprises : il ne permet donc pas de trancher ici, et un doute ne
      //    devient jamais un PASS.
      const quote = (r.essais || []).map((e) => e.toast).find((t) => istQuotenAbsage(t));
      if (quote)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, versuche: r.essais,
          mitarbeiter: pret.carte.name, absage: quote },
          grund: `la porte refuse mot pour mot : « ${quote} ». ${QUOTEN_ABSAGE_HINWEIS}` };
      // Une issue INCERTAINE (l ecriture a peut-etre eu lieu) est un FAIL, pas
      // un BLOCKED : le pupitre doit aller regarder cette transaction.
      return { statut: r.ungewiss ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, versuche: r.essais }, grund: r.grund };
    }

    const bloc = r.carte.bloecke.find((b) => b.zeichen === "🚫");
    if (!bloc || !bloc.txt.includes(grundText))
      return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, bloc: bloc ? bloc.txt : null, carte: r.carte.txt },
        grund: `le bloc « 🚫 Belegverlust erfasst » est la mais ne relit pas le motif « ${grundText} »` };

    EIGENE_BELEGE.add(r.schluessel);
    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      mitarbeiter: r.carte.name, baustelle: r.carte.gruppe,
      versuche: r.essais,
      bloc_relu: bloc.txt,
      motif_pose: grundText,
      erinnern_knopf_verschwunden: !r.carte.hatErinnern,
      keine_schuld: "la carte redit « Ein Verlust erzeugt KEINE automatische Schuld » (§4.3, erzeugtSchuld:false)",
      ruecknahme_moeglich: bloc.revKnopf,
      tuer_vorher_festgestellt: "avant de poser : le bouton « ↩ » d un bloc `.kf-belegok` etait rendu (donc le droit de "
        + "revision est accorde a ce compte), le mois de la carte n avait ete dit clos par aucune porte de ce lauf, et la "
        + "transaction venait d etre creee par « ✓ Annehmen & senden », qui franchit `monatsTor` sur la MEME Anfrage que "
        + "la porte de retour",
      was_jetzt_offen_bleibt: `la perte reste RECONNUE sur la transaction de « ${r.carte.name} » : c est l etat que cette `
        + "fonction produit, et « ↩ Belegverlust zurücknehmen » — joue juste apres dans le plan — la reprend. Si cette "
        + "ancre-la rend FAIL, c est elle qui nomme la ligne a reparer a la main",
      karte: r.carte.txt, dauer_s: r.dauer_s,
    } };
  },

  // ------------------------------------------------------------
  //  S125 · Leitstand › Belege › ↩ Belegverlust zurücknehmen
  //
  //  L entree n est PAS effacee (zurueckgenommenAm / stornoGrund) et
  //  `anfrage.belegVerlust` repasse a faux : a l ecran, le bloc « 🚫 »
  //  disparait et le bouton « 🔔 Erinnern » revient. La chasse au
  //  justificatif reprend, et c est exactement la preuve attendue.
  //
  //  UNE PREUVE POSITIVE, ET UNE PERTE QUI EST LA NOTRE (revue 2-3).
  //  L unique controle etait « aucun bloc 🚫 sur la carte » — une negation que
  //  la lecture cassee du signe rendait VRAIE AVANT MEME LE GESTE. On exige
  //  desormais le bloc « 🚫 » PRESENT avant, puis ABSENT apres. Et la perte
  //  reprise doit porter notre motif : reprendre une perte reconnue par la
  //  campagne rendrait au Mitarbeiter un badge « Tankbeleg fehlt » qu on lui
  //  avait retire, et relancerait le Waechter sur un dossier arrete.
  // ------------------------------------------------------------
  "kraftstoff-belegverlust-zuruecknehmen": async (page, o, g) => {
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

    let liste = await belegeLesen(page);
    // La marque se lit DANS LE BLOC de la perte (il rend `verlust.grund` —
    // grep « Belegverlust erfasst » dans
    // src/modules/kraftstoff/components/LeitstandBelege.jsx), pas ailleurs
    // dans la carte. Cette ancre-ci, et elle seule, a le droit de lire
    // l UNION des deux motifs : elle peut reprendre aussi bien la perte posee
    // par « 🚫 Beleg verloren » que celle posee par sa propre precondition.
    const unsereVerluste = liste.filter((c) => c.bloecke.some((b) => b.zeichen === "🚫"
      && b.revKnopf.length && signaturIn(b.txt, UNSERE_VERLUST_MOTIVE)));
    let cible = unsereVerluste[0] || null;
    let vorbedingung = `aucune : une perte reconnue marquee « ${PRAEFIX} » portait deja sa porte de retour`;
    // ------------------------------------------------------------
    //  CE DRAPEAU DECIDE DU VERDICT PLUS BAS. Une perte TROUVEE, posee a un
    //  tour ANTERIEUR, qui ne se reprend pas laisse le monde tel qu il etait
    //  en arrivant : BLOCKED. Une perte que CE lauf a posee et qu il ne
    //  reprend pas laisse le monde AMPUTE par nous : FAIL, jamais autre
    //  chose, et le motif nomme l objet et le geste de reparation.
    //
    //  23.09.2026, SECOND TOUR — IL NE SE LIT PLUS DANS LA SEULE BRANCHE DE
    //  FABRICATION. Il ne passait a `true` que quand CETTE ancre fabriquait
    //  sa perte. Or « kraftstoff-belegverlust » tourne AVANT elle dans le plan
    //  (ordre lu dans docs/AUTOPILOT/V10/VT2609-RZ-kraftstoff-rz-be-kraftstoff.json)
    //  et pose, lui aussi, une perte que `unsereVerluste` accepte : sur le
    //  chemin NORMAL, la cible trouvee etait celle que le lauf venait de poser
    //  quelques minutes plus tot, le drapeau restait faux, et un refus de
    //  reprise sortait en BLOCKED en affirmant deux choses fausses — que la
    //  perte « etait DEJA sur la carte en arrivant » et que « ce lauf n a rien
    //  ampute de plus ». C etait exactement la faute que la lecon H nomme.
    //  Le souvenir est desormais tenu par `belegverlustTun`, le seul endroit
    //  du fichier qui clique « 🚫 Beleg verloren ».
    // ------------------------------------------------------------
    let selbstGelegt = !!cible && VERLUSTE_DIESES_LAUFS.has(cible.schluessel);

    if (!cible) {
      const pret = await sorgeFuerFehlendenBeleg(page, o, g, { was: "Vorbedingung Verlust-Ruecknahme", nurEigene: true });
      if (!pret.ok) {
        const fremde = liste.filter((c) => c.bloecke.some((b) => b.zeichen === "🚫" && b.revKnopf.length)).length;
        return { statut: "BLOCKED", lu: { verluste_gesamt: fremde, verluste_von_uns: 0 },
          grund: `aucune perte reconnue PORTANT LA MARQUE « ${PRAEFIX} » a reprendre `
            + `(${fremde} bloc(s) « 🚫 » a l ecran, tous de la campagne VT2609 : les reprendre rendrait au Mitarbeiter un badge « Tankbeleg fehlt » `
            + "qu on lui avait retire et relancerait le Waechter sur un dossier arrete), "
            + `et impossible d en fabriquer une : ${pret.grund}` };
      }
      liste = await belegeLesen(page);
      const candidats = [parSchluessel(liste, pret.schluessel)].filter((c) => c && c.hatVerlustKnopf);
      if (!candidats.length)
        return { statut: "BLOCKED", lu: { carte: pret.carte.txt, knoepfe: pret.carte.knoepfe },
          grund: "aucune perte reconnue a reprendre, et aucun bouton « 🚫 Beleg verloren » sur la transaction fabriquee : "
            + "le compte joue n a pas le profil kraftstoff (grep « const darfVerlust » dans "
            + "src/modules/kraftstoff/components/LeitstandBelege.jsx)" };
      // ------------------------------------------------------------
      //  LECON G — LA PORTE DE RETOUR SE CONSTATE AVANT DE POSER.
      //
      //  23.09.2026, contre-verification. Ce qui suit fabrique une perte
      //  DANS LE SEUL BUT de la reprendre. Or les deux portes ne sont pas
      //  gardees pareil, et le fichier de reparation l ecrivait lui-meme sans
      //  en tirer la consequence : `belegverlustErfassen` (repository.js,
      //  ancre `async belegverlustErfassen`) n appelle PAS `monatsTor` ;
      //  `belegverlustZuruecknehmen` (ancre `async belegverlustZuruecknehmen`)
      //  l appelle, sur le mois de l Anfrage. L ALLER EST DONC TOUJOURS
      //  OUVERT ET LE RETOUR PEUT ETRE FERME. Sur ce staging, ou 2026-10 est
      //  clos, poser d abord revenait a laisser une perte que plus personne
      //  ne peut reprendre : le Mitarbeiter garde un Tankbeleg qu on ne lui
      //  reclame plus, et son quota du mois (§4.3, un par mois) est brule.
      //
      //  On ne peut pas lire CE bouton-la avant le geste — il n existe qu une
      //  fois la perte posee. Trois constats indirects le remplacent, les
      //  memes que dans « kraftstoff-belegverlust » : le DROIT de revision lu
      //  sur un autre bloc `.kf-belegok`, le mois qu une porte de ce lauf a
      //  deja dit clos, et — seul constat POSITIF — le fait qu une ecriture
      //  gardee par `monatsTor` vienne de passer sur cette Anfrage.
      //
      //  23.09.2026, SECOND TOUR : les deux premiers manquaient ici, et le
      //  troisieme n existait pas. « Pas connu ferme » n est pas « constate
      //  ouvert » : sur ce staging 2026-10 est clos, et `GESPERRTE_MONATE`
      //  peut etre vide si aucune porte gardee n a encore parle.
      // ------------------------------------------------------------
      if (!ruecknahmeTuerDa(liste))
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name,
          karten: liste.length, carte: pret.carte.txt },
          grund: "aucune perte marquee a reprendre, et on REFUSE d en fabriquer une : la porte de retour n a pas pu etre "
            + "CONSTATEE. Aucun bouton « ↩ … » n est visible dans les blocs `.kf-belegok` du volet Belege, alors que "
            + "`RevisionKnopf` s efface quand le droit manque (grep « if (!darf) return null » dans "
            + "src/modules/kraftstoff/components/RevisionKnopf.jsx) et que les trois blocs d une carte partagent le meme "
            + "`darfRevidieren` (grep « const darfRevidieren » dans LeitstandBelege.jsx). Or « 🚫 Beleg verloren » "
            + "passerait quand meme : `belegverlustErfassen` n exige que le profil kraftstoff/master, "
            + "`belegverlustZuruecknehmen` exige en plus `revisionRechtFehler`. "
            + "POUR DEBLOQUER : rendre a ce compte le droit d ecriture `kraftstoff` dans Stammdaten › Schreibrechte, "
            + "ou jouer cette ancre sous le profil `kraftstoff` ou `master`. "
            + `ATTENTION AVANT D ACCUSER LE DROIT : l ecran porte ${bloeckeAmSchirm(liste)} bloc(s) \`.kf-belegok\` en tout. `
            + "A zero, le constat ne dit rien du droit — il dit qu il n y avait rien a lire" };
      const monatZiel = monatDerKarte(pret.carte);
      if (monatZiel && GESPERRTE_MONATE.has(monatZiel))
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name,
          monat_der_karte: monatZiel, carte: pret.carte.txt },
          grund: `aucune perte marquee a reprendre, et on REFUSE d en fabriquer une sur cette transaction : elle tient au mois ${monatZiel}, `
            + `dont une porte de ce lauf a deja dit qu il etait clos. « 🚫 Beleg verloren » passerait (belegverlustErfassen n a pas de verrou de mois) `
            + "mais « ↩ Belegverlust zurücknehmen » serait refuse (belegverlustZuruecknehmen appelle monatsTor sur le mois de l Anfrage) : "
            + "la perte resterait posee, le Tankbeleg ne serait plus reclame au Mitarbeiter et son quota du mois (§4.3, un par mois) serait brule. "
            + `POUR DEBLOQUER : la chefin rouvre ${monatZiel} dans Lohn › Monatsabschluss (droit \`abschluss\` = master, chefin, lohn — `
            + "grep « abschluss: { label: » dans src/lib/roles.js), en deux temps : le lien « Monat wieder öffnen » ouvre "
            + "le formulaire, le motif est obligatoire, puis « Öffnen »" };
      // LE CONSTAT POSITIF. `torBestanden` n est vrai que si la transaction
      // vient d etre creee par « ✓ Annehmen & senden », qui franchit
      // `monatsTor` sur la MEME Anfrage que la porte de retour. Sans lui, on
      // ne sait rien du mois et on ne pose pas un fait irreversible.
      if (!pret.torBestanden)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, mitarbeiter: pret.carte.name,
          monat_der_karte: monatZiel, aus_tour_vorher: !!pret.ausTourVorher, carte: pret.carte.txt },
          grund: "aucune perte marquee a reprendre, et on REFUSE d en fabriquer une sur une transaction que ce lauf n a "
            + "pas creee : la porte de retour n existe a l ecran qu une fois la perte posee, et son verrou de mois n est "
            + "pas celui de l aller (`belegverlustErfassen` n en a aucun, `belegverlustZuruecknehmen` appelle `monatsTor` "
            + "sur `monatDerAnfrage`). Le seul constat positif possible est indirect : qu une ecriture gardee par "
            + "`monatsTor` vienne de passer sur CETTE Anfrage, c est-a-dire que la transaction ait ete creee a l instant "
            + "par « ✓ Annehmen & senden ». Ce n est pas le cas ici"
            + (pret.ausTourVorher ? " (la transaction vient d un tour precedent)" : "")
            + `${monatZiel ? ` — mois lu sur la carte : ${monatZiel}` : ""}. `
            + `LA PRECONDITION QUI MANQUE : une Anfrage marquee « ${PRAEFIX} » encore « eingereicht », deposee cote `
            + "Mitarbeiter (ancre « mitarbeiter-kraftstoff-anfrage » de be/mitarbeiter-2.mjs), pour que ce lot puisse la "
            + "liberer lui-meme et poser la perte sur une transaction dont il vient de franchir le verrou du mois" };

      const grundVerlust = motiv(g, "Vorbedingung Verlust");
      const pose = await belegverlustTun(page, candidats, grundVerlust);
      if (!pose.ok) {
        const quote = (pose.essais || []).map((e) => e.toast).find((t) => istQuotenAbsage(t));
        if (quote)
          return { statut: "BLOCKED", lu: { versuche: pose.essais, mitarbeiter: pret.carte.name, absage: quote },
            grund: `impossible de fabriquer une perte a reprendre : la porte refuse mot pour mot « ${quote} ». ${QUOTEN_ABSAGE_HINWEIS}` };
        return { statut: pose.ungewiss ? "FAIL" : "BLOCKED", lu: { versuche: pose.essais },
          grund: `impossible de fabriquer une perte a reprendre : ${pose.grund}` };
      }
      vorbedingung = `${pret.vorbedingung} ; puis un Belegverlust a ete pose sur cette transaction (motif « ${grundVerlust} ») pour offrir une perte a reprendre`;
      cible = pose.carte;
      selbstGelegt = true;
    }

    /** LE MOTIF D UN ECHEC QUAND C EST NOUS QUI AVONS POSE LA PERTE.
     *  Il nomme l objet reste casse et le geste qui le repare a la main : une
     *  perte reconnue arrete la chasse au justificatif chez le Mitarbeiter et
     *  consomme son quota du mois. Sans cette phrase, le rouge ne dit pas ou
     *  aller. */
    const restMahnung = (nom, grpe) => ` LA MAISON RESTE MODIFIEE PAR CE LAUF : le Belegverlust pose AUJOURD HUI sur la transaction de `
      + `« ${nom} » / « ${grpe} » — par la precondition de cette ancre, ou par « 🚫 Beleg verloren » qui passe juste avant elle dans le plan — `
      + "est TOUJOURS reconnu. Consequences : le Tankbeleg n est plus reclame a cet homme (plus de badge, plus de 🔔), "
      + "et son quota §4.3 du mois est consomme — `belegverlustPruefung` (src/modules/kraftstoff/plausibilitaet.js, ancre `schonImMonat`) "
      + "compte les entrees du mois SANS filtrer `zurueckgenommenAm`, donc meme reprise plus tard elle continuera de compter. "
      + `A REPARER A LA MAIN : volet Belege, carte « ${nom} », bloc « 🚫 Belegverlust erfasst », bouton « ↩ Belegverlust zurücknehmen », `
      + "motif obligatoire, puis « Zurücknehmen ». Si la porte refuse le mois, la chefin le rouvre d abord dans Lohn › Monatsabschluss (droit `abschluss`).";

    // LA PREUVE POSITIVE : le bloc « 🚫 » DOIT etre la avant le geste.
    const blocVorher = cible.bloecke.find((b) => b.zeichen === "🚫");
    if (!blocVorher)
      return { statut: selbstGelegt ? "FAIL" : "BLOCKED", lu: { vorbedingung, carte: cible.txt,
        bloecke: cible.bloecke.map((b) => b.zeichen) },
        grund: "la carte visee ne porte PAS de bloc « 🚫 Belegverlust erfasst » avant le geste : sans lui, « le bloc a disparu » serait vrai d avance et ne prouverait rien"
          + (selbstGelegt ? restMahnung(cible.name, cible.gruppe) : "") };
    const erinnernVorher = cible.hatErinnern;
    const grundText = motiv(g, "Belegverlust zurueckgenommen");

    const ouvre = await karteKlick(page, "beleg", cible.schluessel, "button.btn-ghost.sm", { text: "↩", block: "🚫" });
    const rest = selbstGelegt ? restMahnung(cible.name, cible.gruppe) : "";
    if (!ouvre.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt, selbst_gelegt: selbstGelegt },
        grund: `le bouton « ↩ Belegverlust zurücknehmen » du bloc « 🚫 » est introuvable ou ferme (${ouvre.grund}${ouvre.gesehen ? " ; vus : " + JSON.stringify(ouvre.gesehen) : ""})${rest}` };
    await warten(600);
    const pose = await karteSchreiben(page, "beleg", cible.schluessel, ".kf-revision textarea", grundText, { block: "🚫" });
    if (!pose.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt, selbst_gelegt: selbstGelegt },
        grund: `le champ « Grund (Pflicht) » du RevisionKnopf ne s est pas ouvert (${pose.grund})${rest}` };
    await warten(400);
    await toastsLeeren(page);
    const envoi = await karteKlick(page, "beleg", cible.schluessel, ".kf-revision button.bst-ok", { block: "🚫" });
    if (!envoi.ok)
      return { statut: "FAIL", lu: { vorbedingung, carte: cible.txt, selbst_gelegt: selbstGelegt },
        grund: `le bouton « ↩ Zurücknehmen » est introuvable ou ferme (${envoi.grund})${rest}` };

    const attendu = await warteAufKarte(page, "beleg", cible.schluessel,
      (c) => !c.bloecke.some((b) => b.zeichen === "🚫"), { sekunden: 180 });
    const toast = await toastsWort(page);
    if (!attendu.ok) {
      // ------------------------------------------------------------
      //  LECON H — UN VERDICT NE SE RAMOLLIT PAS, ET IL NE COMMENTE PAS LE
      //  DESASTRE. 23.09.2026, contre-verification.
      //
      //  Ce chemin rendait BLOCKED avec un champ `achtung` disant que « la
      //  perte reste RECONNUE … et sera reprise des que le mois sera
      //  rouvert ». C est la faute exacte que la lecon nomme : le monde reste
      //  ampute par CE lauf, et le rapport sort vert-pale. La promesse etait
      //  fausse de surcroit — rien ni personne ne repasse reprendre cette
      //  perte, aucun chemin de ce fichier ne le fait, et le quota §4.3 du
      //  mois reste brule meme apres une reprise.
      //
      //  Desormais : si c est NOUS qui avons pose la perte dans ce lauf, le
      //  verdict est FAIL, quel que soit le refus, et le motif nomme l objet
      //  casse et le geste manuel. Si la perte etait deja la en arrivant (un
      //  tour precedent l avait posee), le monde n a pas ete ampute
      //  MAINTENANT : le refus de mois reste un BLOCKED motive, mais il dit
      //  lui aussi ce qui reste ouvert et comment le refermer.
      // ------------------------------------------------------------
      const was = `la porte « ↩ Belegverlust zurücknehmen » refuse la perte de « ${cible.name} »`;
      if (selbstGelegt) {
        const m = monatAusAbsage(toast);
        if (m) GESPERRTE_MONATE.add(m);
        return { statut: "FAIL",
          lu: { vorbedingung, carte: attendu.carte ? attendu.carte.txt : cible.txt,
            monat_der_karte: monatDerKarte(cible), selbst_gelegt: true, toasts: toast },
          grund: `${was}${toast ? ` — mot pour mot : « ${String(toast).trim()} »` : ` (le bloc « 🚫 » ne disparait pas en ${attendu.dauer_s} s)`}.`
            + restMahnung(cible.name, cible.gruppe)
            + " LA CAUSE, LUE DANS LE CODE : `belegverlustErfassen` (src/modules/kraftstoff/repository.js, ancre `async belegverlustErfassen`)"
            + " n appelle PAS `monatsTor` tandis que `belegverlustZuruecknehmen` (ancre `async belegverlustZuruecknehmen`) l appelle sur le mois"
            + " de l Anfrage : l aller est toujours ouvert, le retour non. La precondition n aurait pas du etre posee sans cette porte constatee" };
      }
      const absage = monatsVerdikt(toast, was);
      if (absage) return { statut: "BLOCKED",
        grund: `${absage.grund} La perte, elle, portait DEJA son bloc « 🚫 » quand cette ancre est arrivee (motif « ${blocVorher.txt} »), `
          + "et le souvenir de ce lauf ne contient pas cette carte : ni « 🚫 Beleg verloren » ni la precondition de cette "
          + "ancre ne l ont posee AUJOURD HUI (le souvenir est tenu par `belegverlustTun`, le seul endroit du fichier qui "
          + "clique ce bouton). Ce lauf n a donc rien ampute de plus, mais elle reste reconnue et personne ne repasse la reprendre. "
          + `A REPRENDRE A LA MAIN une fois le mois rouvert : volet Belege, carte « ${cible.name} », bloc « 🚫 », « ↩ Belegverlust zurücknehmen ».`,
        lu: { vorbedingung, carte: cible.txt, monat_der_karte: monatDerKarte(cible), selbst_gelegt: false, toasts: toast } };
      return { statut: "FAIL", lu: { vorbedingung, carte: attendu.carte ? attendu.carte.txt : null, selbst_gelegt: false, toasts: toast },
        grund: `le bloc « 🚫 Belegverlust erfasst » ne disparait pas de la carte en ${attendu.dauer_s} s${toast ? ` ; toasts : ${toast}` : ""}` };
    }
    if (!attendu.carte.hatErinnern)
      return { statut: "FAIL", lu: { vorbedingung, carte: attendu.carte.txt },
        grund: "la perte est bien reprise mais le bouton « 🔔 Erinnern » ne revient pas : la chasse au justificatif ne repart pas a l ecran" };

    return { statut: "PASS", lu: {
      vorbedingung,
      mitarbeiter: cible.name, baustelle: cible.gruppe,
      bloc_verlust_vorher: blocVorher.txt,
      bloc_verlust_nachher: "absent de la carte (present AVANT, absent APRES : preuve positive, pas une negation vraie d avance)",
      erinnern_knopf: { vorher: erinnernVorher, nachher: attendu.carte.hatErinnern },
      motif_pose: grundText,
      toast: toast || null,
      // 23.09.2026, SECOND TOUR — CE CHAMP AFFIRMAIT UNE RESTITUTION QUI N A
      // PAS LIEU. Il disait « le compteur du mois redevient disponible pour ce
      // Mitarbeiter ». Le fichier le dement trois fois (l en-tete §③,
      // `QUOTEN_ABSAGE_HINWEIS`, `restMahnung`) et le code aussi :
      // `belegverlustPruefung` (grep « const schonImMonat » dans
      // src/modules/kraftstoff/plausibilitaet.js) ne filtre que `maId` et
      // `monat`, jamais `zurueckgenommenAm`, et son appelant lui passe
      // `S.belegverluste` ENTIER (grep « belegverlustPruefung({ » dans
      // repository.js). Le PASS sortait donc avec une lecture fausse du monde,
      // sur le seul point ou ce lauf modifie durablement un homme de la
      // campagne. On dit ce qui a ete RELU, et on dit ce qui n est pas prouve.
      keine_loeschung: "le magasin marque l entree zurueckgenommenAm / stornoGrund, il ne l efface pas : l entree reste au Verlauf",
      quota_nicht_zurueck: "CE QUI N EST PAS RENDU, et que la fiche promet pourtant : le droit du mois. "
        + "`belegverlustPruefung` (grep « const schonImMonat » dans src/modules/kraftstoff/plausibilitaet.js) compte toutes "
        + "les entrees du mois de cet homme sans filtrer `zurueckgenommenAm`, et `belegverlustErfassen` (grep "
        + "« async belegverlustErfassen » dans repository.js) lui passe `S.belegverluste` entier. Le quota §4.3 de "
        + `« ${cible.name} » pour ce mois reste donc consomme malgre la reprise. L ecran ne rend pas les entrees reprises : `
        + "ce lot ne peut ni le prouver ni le dementir a l ecran, il ne l affirme donc dans aucun sens. "
        + "Ce qui EST relu ici, et qui fait le PASS : le bloc « 🚫 » present avant et absent apres, et le bouton "
        + "« 🔔 Erinnern » revenu — c est-a-dire la chasse au justificatif qui repart",
      karte: attendu.carte.txt, dauer_s: attendu.dauer_s,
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
    const cible = alleSchulden.find((c) => c.bloecke.some((b) => b.zeichen === "✗"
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
        grund: `aucune dette « ✗ Fehlendes Geld gebucht » PORTANT LA MARQUE « ${PRAEFIX} » a reprendre `
          + `(${alleSchulden.length} bloc(s) « ✗ » a l ecran, tous de la campagne VT2609). `
          + "Ce lot ne la fabrique plus : « ✗ Nicht zurückgezahlt → fehlendes Geld » clot DEFINITIVEMENT la Rückzahlung "
          + "(deux ecritures, `vorschussFehlend` + `rueckzahlungErledigen`) alors que la porte de retour n en defait qu une, "
          + "et « ↩ Rückzahlung anfordern » sur un cas reconnu fabriquerait contre un Mitarbeiter une demande de remboursement que rien n annule. "
          + `Il faut une Rückzahlung OUVERTE semee par la recette, portee en « fehlendes Geld » avec un motif contenant « ${PRAEFIX} » `
          + "(c est l ancre `kraftstoff-nicht-zurueckgezahlt` du lot 2, jouee sous CE MEME profil `kraftstoff`, ou un semis P-* dedie). "
          + "Et meme semee, elle ne se reprendrait pas aujourd hui : les DEUX portes de cette chaine passent par `monatsTor` — "
          + "`vorschussFehlend` a l aller et `bewegungStornieren` au retour (grep ces deux noms dans src/modules/kraftstoff/repository.js : chacun appelle `monatsTor`) — "
          + "or le mois 2026-10 est clos sur ce staging" };
    }

    const vorbedingung = `une dette « fehlendes Geld » marquee « ${PRAEFIX} » attendait sa porte de retour : `
      + "aucune Rückzahlung de la campagne n a ete close pour la fabriquer";
    const bloc = cible.bloecke.find((b) => b.zeichen === "✗");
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
      (c) => !c.bloecke.some((b) => b.zeichen === "✗"), { sekunden: 180 });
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
    (c) => c.pastille === "rot" && String(c.ablehnungsgrund || "").includes(grundText), { sekunden: 180 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s, boite: boite.boite,
    grund: `la carte ne relit pas son refus avec le motif « ${grundText} » dans .kf-abl en ${attendu.dauer_s} s (pastille lue : « ${attendu.carte ? attendu.carte.pastille : "carte absente"} », motif lu : « ${attendu.carte ? attendu.carte.ablehnungsgrund : "-"} »)` };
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
      && c.historie.some((h) => h.includes(grundText)), { sekunden: 180 });
  if (!attendu.ok) return { ok: false, carte: attendu.carte, dauer_s: attendu.dauer_s,
    grund: `la carte ne relit pas « Freigegeben ${eur(betragNeu)} » avec sa ligne « ↩ Korrigieren … ${grundText} » en ${attendu.dauer_s} s (montant lu : ${attendu.carte && attendu.carte.freigegeben != null ? eur(attendu.carte.freigegeben) : "aucun"})` };
  return { ok: true, carte: attendu.carte, dauer_s: attendu.dauer_s };
}
