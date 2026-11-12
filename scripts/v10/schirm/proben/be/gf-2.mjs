// ============================================================
//  BLOC BE · gf · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S45  chefin-aufgabe-pruefen  Alle Aufgaben › Aufgabe prüfen (abschließen ou renvoyer « unzureichend »)
//   S45  chefin-ziel-pruefen  Ziele › Ziel prüfen (jour/semaine)
//   S45  chefin-ueberwachung  Überwachung › radar des escalades
//   S45  chefin-schuldfrage  Notation & Stellungnahme › Schuldfrage entscheiden
//   S46  chefin-note-korrektur  Notation & Stellungnahme › Note corriger (retirer un point manuellement)
//   S46  chefin-vorschuss  Anträge › Vorschuss genehmigen / ablehnen
//   S46  chefin-fuel-annehmen  Kraftstoff › Anfrage freigeben (« Annehmen »)
//   S46  chefin-fuel-ablehnen  Kraftstoff › Anfrage ablehnen
//   S47  chefin-einsatzfreigabe-zurueck  Urlaub › Einsatz-Freigabe zurücknehmen
//   S47  chefin-nachtrag  Projekte › Nachtrag genehmigen / ablehnen
// ============================================================
//
//  CE QUI A ETE LU AVANT D ECRIRE (jamais devine) :
//    · koordination/components/TeamleiterBereich.jsx — AufgabeZeile (l.505-717),
//      aufgabeUnzureichendFrage (l.640), AlleAufgaben + sa barre de filtres
//      (l.723-930), ZielBlock et ZieleTab (l.967-1145), UeberwachungTab
//      (l.1193-1360), KoordCockpit et sa section ESKALATIONEN & RADAR (l.287-385).
//    · notation/components/StellungnahmeBereich.jsx — Formular (l.56-100),
//      SchuldZeile (l.263-390 : « ↺ Entscheidung zurücknehmen », motif Pflicht),
//      NotenPosten (l.425-476 : la ligne .noten-posten-z et son bouton ferme
//      sans motif), NOTEN-ÜBERSICHT (l.800-880) ; notation/logic.js SCHULD_WORT
//      et schuldStand (l.365-425), notationFuerMa (ordre des ereignisse) ;
//      notation/repository.js schuldEntscheiden (« offen » RETIRE le malus) et
//      bewertungHinzufuegen (le point neuf est AJOUTE en fin de tableau).
//    · antraege/components/SonstigeAntraegeBereich.jsx — AntragKarte (l.34-268),
//      `dateiGeprueft = !a.dateiId` (l.37), « ✓ Genehmigen » disabled (l.192),
//      `zurueckziehbar` qui couvre abgelehnt AUTANT que genehmigt (l.108).
//    · kraftstoff/components/LeitstandAnfragen.jsx — AnfrageKarte (l.52-400),
//      `.bst-ok` et `.bst-nein` tous deux disabled={!dateiGeprueft} (l.343-348),
//      DateiLink.jsx (`.kf-datei button.linkbtn`) et components/DateiVorschau.jsx
//      (l Échap qui referme l apercu) ;
//      KraftstoffLeitstand.jsx (l.70-82, les cinq onglets .seg2.wide).
//    · abwesenheit/components/AbwesenheitenView.jsx — EinsatzFreigaben (l.93-290).
//    · projekte/components/ProjekteBereich.jsx — cartes de projet (l.400-510),
//      section NACHTRÄGE (l.930-1032) ; projekte/nachtrag.js NACHTRAG_UEBERGANG.
//    · components/Bestaetigen.jsx et lib/frage.js — la boite de la maison :
//      `.modal.frage-box`, son champ `.frage-voll` et son `.m-actions .btn-prim`.
//    · legacy/App.jsx NAVG (l.2017-2062) — les groupes et entrees du menu.
//
//  DOCTRINE APPLIQUEE. On mesure l EFFET, jamais le clic : chaque geste qui
//  passe par une `frage()` confirme DANS la boite puis RELIT la ligne. Un
//  statut se lit dans sa pastille (`.kf-chip`, `.wchip`), jamais dans le
//  libelle d un bouton qui propose l action — « ✓ Abschließen (geprüft) » est
//  un bouton, « geprüft » est un etat. Les comparaisons de mot se font en
//  minuscules (le CSS met certaines pastilles en capitales) et les montants
//  passent par `hatBetrag` (espace insecable devant le €).
//
//  LES PRECONDITIONS SE FABRIQUENT, ELLES NE SE PRENNENT PAS. Quatre fonctions
//  de ce lot ne peuvent pas etre jouees sur le monde de la campagne sans le
//  detruire : on fabrique donc l objet a juger sous le compte de la
//  Geschaeftsfuehrung, avec un marqueur stable (`BE-GF2 · …`) qui rend le lot
//  REJOUABLE — un second lauf retrouve l objet du premier au lieu d en creer un
//  second (§7.17). Chaque fabrication est nommee dans `lu.vorbedingung`.
//
//  ET QUAND LA PRECONDITION NE PEUT PAS ETRE FABRIQUEE, LE GESTE REND BLOCKED
//  EN NOMMANT CE QUI MANQUE. Une recette a le droit de defaire CE QU ELLE A
//  FABRIQUE elle-meme, sous sa marque. Elle n a pas le droit de supprimer,
//  annuler, rouvrir ni ecraser un objet TROUVE dans le monde — ni pour jouer la
//  fonction, ni pour se donner de quoi la jouer, ni pour faire le menage. Le
//  staging porte quatorze jours de campagne VT2609 et l ordre du 13.09 est
//  « ne pas effacer les donnees de test » : un BLOCKED honnete vaut infiniment
//  mieux qu un vert paye par une donnee detruite.
//
//  DEUX GESTES DE CE LOT TOUCHENT LA NOTE D UN HOMME REEL (`chefin-schuldfrage`,
//  `chefin-note-korrektur`) : ils POSENT le point qu ils vont reprendre, et la
//  reprise est tentee sur TOUS les chemins de sortie, FAIL et timeouts compris.
//  Quand elle echoue malgre tout, le rapport ne se tait pas : `lu.rueckstand`
//  nomme en toutes lettres le point reste et la porte qui le retire. Aucun des
//  deux ne rend PASS sans ses DEUX lectures — la pose, puis le retour.
//
//  `lu.rueckstand` est renseigne par chaque geste qui laisse quelque chose
//  derriere lui, et vaut « aucun » quand la maison est rendue telle quelle.
//
// ============================================================
//  17.09.2026 — CE QUE LE SECOND TOUR A APPRIS A CE LOT (huit rouges).
//
//  ① ON N ATTENDAIT PAS ASSEZ, ET ON N ECOUTAIT PAS LA PORTE. Six des huit
//     rouges disaient « ne se relit pas en 20/25/30/45 s » sans une seule
//     citation de l ecran. Sous le balayage, huit profils ecrivent en meme
//     temps : le magasin serialise par cle (storage.js `sSeriell` l.1233-1265)
//     et chaque commande enchaine ses suites (Verlauf, cloches), si bien qu une
//     ecriture met une a trois minutes a se relire. Et le seul mot de la porte
//     — son toast — vit 2,6 s : le lire APRES l attente, c est ne jamais le
//     lire. Toutes les relectures passent desormais par `wirkungAbwarten`, qui
//     surveille le FAIT et la REPONSE ensemble, s arrete des que l un tranche,
//     et finit par attendre la file (`schreibungenAbwarten`) avant de conclure.
//     Un refus cite devient BLOCKED, jamais un FAIL muet.
//
//  ② LA PORTE DE CORRECTION AVAIT UN OBJET, ON REGARDAIT A COTE.
//     `chefin-note-korrektur` cherchait sa carte dans `.st-liste`, ou ne
//     figurent que les hommes DEJA notes. La maison ouvre une seconde porte
//     pour le premier point (S75, `.ma-ohne-note`) : le lot y seme maintenant
//     son propre point, et c est CE point qu il reprend.
//
//  ③ LE FORMULAIRE REMPLI N ETAIT PAS CELUI QU ON ENVOYAIT. `chefin-nachtrag`
//     prenait la premiere `.fgrid` du document, c est-a-dire celle des
//     NACHTRAG-KANDIDATEN des qu un candidat existe. Le Betreff partait dans
//     la Begründung du candidat, le volet libre restait vide, la porte levait
//     « Betreff angeben » et le lot lisait « ne se relit pas ». On designe
//     desormais la grille par SA SECTION et son bouton par SA CLASSE.
//
//  ④ ON NE ROUVRE PLUS UN REFUS DU MONDE. `chefin-fuel-ablehnen` rouvrait, a
//     defaut de demande ouverte, un refus deja prononce pour le reposer
//     ensuite. Aucun chemin de FAIL ne garantissait la remise en place : c est
//     l interdit du 13.09. Sans demande ouverte, le verdict est BLOCKED et
//     nomme sa precondition.
//
//  ⑤ REJOUER NE POSE PAS UN SECOND FAIT. Les deux gestes d argent du
//     Kraftstoff ecrivent la marque du lot dans leur notice et dans leur
//     motif — tous deux relus en clair sur la carte. Un second tour RETROUVE
//     son depot d hier, le relit et rend PASS dessus (`lu.ausTourVorher`) au
//     lieu de consommer une seconde demande du monde.
// ============================================================
//  23.09.2026 — CE QUE LA RELECTURE DU 17.09 A TROUVE (six defauts).
//
//  ⑥ TROIS TEMOINS LUS, JAMAIS OPPOSES. `bereit` etait releve chez les
//     Aufgaben, les Ziele et les Stellungnahmen, avec a chaque fois un
//     commentaire qui disait le danger — et rien ne l arretait : sur un ecran
//     lent le lot passait au `if (!lu.da)` et FABRIQUAIT. Une Stellungnahme de
//     plus par tour, nommant un Mitarbeiter reel. Les trois rendent BLOCKED
//     desormais, et ne fabriquent rien tant que l ecran n a pas parle.
//
//  ⑦ ON REPRENAIT LA DECISION D UN AUTRE. `chefin-einsatzfreigabe-zurueck`
//     visait « la premiere ligne tranchee qui porte sa porte de retour »,
//     c est-a-dire la decision d un Einsatzleiter de la campagne — et
//     `einsatzFreigabeZurueckziehen` remet `grund`, `entschiedenVon` et
//     `entschiedenAm` a NULL, sans qu aucun geste ne les repose. C est la
//     faute que ④ avait retiree au Kraftstoff et laissee ici. Le lot ne
//     reprend plus que la decision qui porte SA marque : celle qu il vient de
//     poser, ou celle qu un tour precedent n a pas su lever.
//
//  ⑧ LA PASTILLE DU NACHTRAG NE DIT PLUS LA CLEF. Depuis le 17.09 elle rend
//     `NACHTRAG_STATUS_WORT` : `pruefung` s ecrit « In Prüfung ». Les six pas
//     du circuit comparaient par EGALITE a la clef ; les deux passages par la
//     Prüfung ne pouvaient plus se relire, et le lot rendait BLOCKED sur un
//     ecran juste. On accepte la clef, le mot, et la classe quand elle ne
//     prete pas a confusion.
//
//  ⑨ LE TEMOIN DU NACHTRAG ETAIT SANS RETOUR ET SANS NUMERO. Il finissait
//     « genehmigt », et `NACHTRAG_UEBERGANG.genehmigt` ne mene plus qu a
//     « abgerechnet » : au second tour le lot retrouvait son temoin terminal,
//     ne jouait aucun pas et rendait FAIL. Le temoin porte le numero du lauf,
//     et un temoin d hier encore jouable est repris.
//
//  ⑩ LE VORSCHUSS N AVAIT PAS SON GARDE-FOU DE REJEU. Ses deux soeurs du
//     Kraftstoff l ont recu le 17.09 ; lui, qui deplace PLUS d argent (une
//     `abzugFaelligkeit` et une coupe au salaire), en accordait un de plus a
//     chaque tour. Il ecrit maintenant la marque du lot dans la Notiz avant
//     d accorder, et relit cet accord au tour suivant.
//
//  ⑪ UNE SORTIE SE TAISAIT SUR CE QU ELLE LAISSAIT. Dans
//     `chefin-note-korrektur`, le `return` de « la carte a disparu » etait
//     ecrit AVANT la declaration de `saatRueckstand` : un point seme sur un
//     homme reel pouvait rester sans que le rapport le nomme.
// ============================================================
//  23.09.2026, DERNIERE MANCHE — LES QUATRE QUE LA CONTRE-LECTURE A TROUVES.
//
//  ⑫ UN PASS QUI AVOUAIT NE PAS AVOIR TOUT MESURE. Au rejeu,
//     `chefin-aufgabe-pruefen` relisait sa tache close et rendait PASS en
//     ecrivant lui-meme, dans un de ses champs, que l issue « unzureichend »
//     n avait pas ete relue — et ce n etait pas un hasard de tour : sur une
//     tache « geprueft », `nachbesserung` est EFFACE par la porte et la ligne
//     ne rend plus « ↩ Nachzubessern ». La moitie du titre etait donc verte a
//     vie. La maison offre pourtant le retour (« ↺ Prüfung », en deux temps) :
//     le lot le CONSTATE sur la ligne, leve son Endabnahme, rejoue les deux
//     issues et referme. Porte absente = BLOCKED, jamais un demi-PASS.
//
//  ⑬ LE GARDE-FOU DE L ARGENT N ETAIT PAS OPPOSE. `chefin-fuel-annehmen`
//     rendait PASS sur la seule pastille, et calculait `marke_in_notiz` sans
//     jamais s en servir — alors que cette notice EST le seul fait qui empeche
//     le tour suivant de liberer une SECONDE Anfrage. La marque est entree
//     dans le predicat ; une Freigabe posee SANS sa notice est desormais un
//     FAIL qui nomme la carte et le danger.
//
//  ⑭ ON SEMAIT UN POINT SANS SAVOIR LE REPRENDRE. Dans
//     `chefin-note-korrektur`, la porte du premier point (`.ma-ohne-note`)
//     s ouvre pour tout le monde, tandis que « ✎ Bearbeiten » n existe que
//     sous `darfNoteKorrigieren`. Semer sans voir la seconde, c est poser un
//     malus sur un homme reel sans geste de retour : BLOCKED desormais.
//
//  ⑮ HUIT VERDICTS TENAIENT A UN MOT ALLEMAND. Toutes les pastilles passent
//     par `tt()`, et les huit mots d etat de ce lot ont leurs traductions.
//     Une table des six langues (WORT) les remplace, et la CLASSE de la
//     pastille tranche partout ou elle separe les issues (Schuldfrage).
// ============================================================
//  23.09.2026 — LE MOTIF DEVIENT OBLIGATOIRE DANS LA BOITE DE LA MAISON.
//
//  ⑯ UN SEUL `.frage-voll`, ET BIENTOT DEUX CHAMPS. Ce lot repondait aux
//     boites avec `querySelector(".frage-voll")` : le PREMIER champ venu. Des
//     que la boite porte a la fois un motif et un mot a taper — c est le cas
//     de « Bewertungsregeln auf Standard zurücksetzen? » et de « Fahrzeug
//     wirklich löschen? » —, ce selecteur attrape le mauvais, le bouton reste
//     ferme, et la recette rend un rouge qui accuse l app. `frageBeantworten`
//     lit desormais TOUS les champs de la boite, tranche leur nature sur la
//     STRUCTURE (textarea = motif ; input `autocapitalize="characters"` = le
//     mot ; le reste = motif), recopie le mot depuis son `placeholder` et
//     ecrit dans le motif la MARQUE du lot, l ancre du geste et le jour joue.
//     Ce champ obligatoire devient ainsi la TRACE qui sert l idempotence : au
//     tour suivant, le lot retrouve SON geste au lieu d en poser un second.
//     Quand le bouton reste ferme APRES que tout a ete rempli, le verdict
//     NOMME les champs restes vides et le titre du bouton ferme — on ne force
//     aucun clic sur un `disabled`, et on n appelle aucune porte par-dessus
//     l ecran.
// ============================================================
import {
  warten, klick, feld, baustelleName, eur, hatBetrag, DATENSATZ, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — la Freigabe-Probe (semoirs SAAT en fin de fichier) : le moyeu
// du lot einsatzleiter-2, son samedi, et la couleur de m01 sur sa carte.
import { BE_HUB, arbeitsWoche, eigeneKarten, farbeAufKarte } from "./einsatzleiter-2.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la
// phase de verwaltung-1/-2, la garde d hote des lots master. Voir le bloc
// « SEQUENCE FINALE » de chefin-vorschuss en fin de fichier.
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache } from "./_master-gemeinsam.mjs";
// 24.09.2026 — les deux lectures de l ecran « Notation & Stellungnahme »,
// ecrites pour la page et MESURABLES hors navigateur (banc
// src/__tests__/v10.be-gf-note-korrektur.test.jsx) : la carte d un homme dans
// NOTEN-ÜBERSICHT, et son « ✎ Bearbeiten ».
import { notenUebersichtLesen, notenBearbeitenKlicken } from "./_noten-karte.mjs";
// 24.09.2026 (decision de le propriétaire, 14 h, reco n°⑨ de Gate Sweep) — le contrat
// des semences qui PORTENT un justificatif : la generation « -BELEG », et
// l ouverture OBLIGATOIRE de chaque piece avant « ✓ Annehmen » / « ✕ Ablehnen ».
import { ksKetteJeton, ksKetteToken, ksSaatMarke, ksBelegeOeffnen, ksVoletWechsel } from "./_ks-beleg.mjs";

// ------------------------------------------------------------
//  Les outils de ce lot — ecrits ici parce qu ils n appartiennent qu a lui.
// ------------------------------------------------------------

/** Le marqueur des objets que ce lot fabrique pour avoir quelque chose a
 *  juger. Stable a dessein : rejouer le lot ne doit pas doubler les lignes. */
const MARKE = "BE-GF2";
/** 24.09.2026 — LA DECISION N°4 DU PUPITRE (meme question que la n°3 du lot
 *  einsatzleiter-4) : accorder un Urlaub sur la Schicht du moyeu BE-EL2
 *  decompte un jour du compte de conges de m01 et change sa paie d octobre. */
/** 24.09.2026 — LES DEUX CHAINES KRAFTSTOFF DE LA GF. Au tour 4, les deux
 *  gestes d argent rendaient BLOCKED : les seules Anfragen « eingereicht » du
 *  monde tiennent a des Schichten de SEPTEMBRE, mois clos par la campagne et
 *  qu on ne rouvre pas — et le lot refusait a raison d agir sur `offene[0]`.
 *  Le semoir `SAAT["kraftstoff-saat"]` de be/mitarbeiter-2.mjs (joue par le
 *  conducteur en tete de tour, sous m01) depose deux demandes de plus, par
 *  « 📦 Material abholen » a ZERO kilometre (Vorschlag 0,00 €, Freigabe
 *  0 €), dans le mois de l horloge, marquees dans leur Besonderheit :
 *    « BE-KS1-GA-BELEG » — que la chefin ACCEPTE (chefin-fuel-annehmen) ;
 *    « BE-KS1-GR-BELEG » — qu elle REFUSE puis ROUVRE (chefin-fuel-ablehnen).
 *  Chacune porte un justificatif depuis la decision du 24.09 (voir GF_KETTE).
 *  Chaque geste ne vise QUE sa chaine, par le jeton ENTIER (`(?![\w-])`) :
 *  jamais une carte de la campagne, jamais une chaine du Leitstand
 *  (be/kraftstoff-1.mjs : A, R, V — `traegtKette` exige lui aussi le jeton
 *  entier, « BE-KS1-A-BELEG » ne se lit pas dans « BE-KS1-GA-BELEG »). */
/*  24.09.2026, 14 h — LA GENERATION « -BELEG » (decision de le propriétaire, reco
 *  n°⑨). Les deux semences portent desormais « BE-KS1-GA-BELEG » /
 *  « BE-KS1-GR-BELEG » ET un vrai justificatif. Sans piece, la garde
 *  `dateiGeprueft` du Leitstand est levee D OFFICE (`[].every(...)` vaut vrai)
 *  et la boucle d ouverture de ces deux ancres tournait ZERO fois : « ✓
 *  Annehmen » et « ✕ Ablehnen » ne disaient rien de la garde. Le jeton entier
 *  ecarte les semences NUES d avant : pour ce lot, elles sont devenues des
 *  cartes du monde. */
const GF_KETTE = { GA: ksKetteJeton("GA"), GR: ksKetteJeton("GR") };
const gfKette = (a, k) => !!a && GF_KETTE[k].test(`${a.schicht || ""} ${a.voll || a.texte || ""}`);
/** 24.09.2026 — DEUX CAUSES OPPOSEES PORTAIENT LE MEME MOT, ET LA MAUVAISE A
 *  ETE CRUE. Le motif renvoyait TOUJOURS au semoir (« il manque une
 *  semence »). Or la carte de la chaine peut etre A L ECRAN, deja tranchee :
 *  le semoir `SAAT["kraftstoff-saat"]` (be/mitarbeiter-2.mjs, `schon`)
 *  reconnait sa marque QUEL QUE SOIT le statut de la carte et ne repose que
 *  ce qui MANQUE — une semence consommee n est donc jamais remplacee. Lire
 *  « il manque un semoir » la ou la semence existe mene a en fabriquer un
 *  second, c est-a-dire a doubler une Freigabe : de l argent que le sol ne
 *  porte pas. Le verdict dit desormais LEQUEL des deux cas il a mesure, en
 *  citant la carte et sa trace. Aucune garde n est touchee : les deux
 *  chemins restent BLOCKED, et aucune carte de plus n est visee. */
const gfKetteFehlt = (k, alle, offene) => {
  const sienne = alle.filter((a) => gfKette(a, k));
  const tete = `aucune Anfrage « eingereicht » de la chaine « ${ksKetteToken(k)} » sur le Leitstand (${alle.length} carte(s), dont ${offene.length} ouverte(s) — du monde ou d une autre chaine, auxquelles ce geste ne touche pas). `;
  if (sienne.length) {
    // La trace du lot se lit dans la Bearbeitungs-Notiz (`notiz`, cote
    // Freigabe) ou dans l Ablehnungsgrund (`motif`, cote refus) : les deux
    // lecteurs de ce fichier ne rendent pas le meme champ.
    const dire = (a) => {
      const spur = a.notiz || a.motif || null;
      return `« ${a.name} · ${a.stempel} » ${a.status || "statut illisible"}`
        + (spur ? ` · trace lue : « ${spur} »` : " · AUCUNE trace de ce lot (ni Bearbeitungs-Notiz ni Ablehnungsgrund)");
    };
    return tete
      + `LA SEMENCE EST POURTANT A L ECRAN, DEJA TRANCHEE : ${sienne.map(dire).join(" ; ")}. `
      + "Le semoir SAAT « kraftstoff-saat » NE LA REMPLACE PAS : il relit sa marque quel que soit le statut et ne repose que ce qui manque. "
      + `Ce n est donc pas une semence qui manque : soit ce lot l a tranchee sans y laisser « ${MARKE} » — « ausTourVorher » ne reconnait plus son propre depot —, soit un autre geste l a prise. `
      + `REPRISE AU PUPITRE, ET JAMAIS EN ECRIVANT « ${MARKE} » A LA MAIN sur une carte que ce lot n a pas tranchee : « ausTourVorher » rendrait alors PASS sur la decision d un autre, c est-a-dire un vert fabrique. La carte porte « ${ksKetteToken(k)} » : c est un objet de la campagne, pas du monde. Abgelehnt, elle revient « eingereicht » par « ↩ Entscheidung zuruecknehmen » (motif obligatoire) et le lot se rejoue seul ; angenommen, la Freigabe NE SE ROUVRE PAS (seul « ✎ Korrigieren » existe) : la semence est consommee, et en reposer une neuve serait une SECONDE Freigabe — de l argent — qui se demande avant de se faire`;
  }
  return tete
    + `AUCUNE carte de cette chaine, tranchee ou non, n est a l ecran : le semoir SAAT « kraftstoff-saat » de be/mitarbeiter-2.mjs (SAAT_KETTEN porte « ${k} » ; BE-SEMOIRE.json le declare « fuer » gf et nomme ce geste dans ses consommateurs) n a pas tourne dans ce tour, ou son depot a echoue — son verdict se lit dans PROBE/SAAT-BE-mitarbeiter.jsonl. `
    + `Il pose, sous m01, une Anfrage « 📦 Material abholen » a 0 km dans le mois de l horloge, Besonderheit « ${ksSaatMarke(k)} », avec un justificatif joint (decision de le propriétaire du 24.09, 14 h)`;
};

/** 24.09.2026, DECISION N°5 — la variante SANS PAIE : l Urlaub de m01 est
 *  pose le SAMEDI 10.10 (samedi du Probekasten, m01 seul), ou il ne decompte
 *  aucun jour et ne touche pas le Nachweis ; la Freigabe « offen » nait quand
 *  meme a l accord. Ce lot l accorde lui-meme par son semoir SAAT
 *  « urlaub-samstag-genehmigen » (fin de fichier) et le storne par son
 *  retrait « urlaub-samstag-storno ». */
const ENTSCHEIDUNG_4 = "PRECONDITION DE LA FREIGABE-PROBE (decision n°5, variante sans paie) : l Urlaub de m01 le SAMEDI 10.10 sur le Probekasten BE-EL2 (marque « BE-EL2 Freigabe-Probe »), depose par le semoir SAAT mitarbeiter:urlaub-samstag et accorde par le semoir SAAT gf:urlaub-samstag-genehmigen de ce lot, joues par be-treiben apres be-hub, en tete de tour";

/** Le numero du lancement — meme forme que chez le lot PM (projektmanager-1
 *  `LAUF`). Il ne sert QUE la ou l objet fabrique finit dans un etat sans
 *  retour, et ou le reprendre au tour suivant est donc impossible : c est le
 *  cas du seul Nachtrag (« genehmigt » ne mene plus qu a « abgerechnet »).
 *  Partout ailleurs la marque reste nue, pour que rejouer RETROUVE au lieu de
 *  doubler. */
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");

/** Atteint un ecran par le menu lateral et laisse au magasin le temps de se
 *  peupler. Rend { ok, grund } tel que `naviZu` le donne. */
async function ecran(page, o, gruppe, eintrag, ruhe = 2500) {
  const r = await naviZu(page, o, gruppe, eintrag);
  if (r && r.ok) await warten(ruhe);
  return r || { ok: false, grund: "naviZu n'a rien rendu" };
}

/** Relit jusqu a ce que `pruefen` soit content, ou jusqu au plafond.
 *  Doctrine B : une ecriture peut mettre plusieurs secondes a se relire
 *  (REZEPTE §7.7) — on attend le FAIT, jamais une duree devinee. */
async function bis(lire, pruefen, sekunden = 15, pas = 500) {
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  let lu = null;
  for (;;) {
    lu = await lire();
    if (pruefen(lu)) return { ok: true, lu, wartete_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() >= fin) return { ok: false, lu, wartete_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Le jour joue par la campagne (l horloge de test est au 07.10.2026). Il
 *  entre dans la trace des motifs : un motif qui ne dit pas SON jour ne se
 *  retrouve pas dans le Verlauf au tour suivant. */
const TAG = "07.10.2026";

// ------------------------------------------------------------
//  23.09.2026 — LA BOITE DE LA MAISON A DESORMAIS DEUX CHAMPS,
//  ET ILS PORTENT LA MEME CLASSE.
//
//  Le motif devient OBLIGATOIRE sur les gestes destructeurs. Or
//  `Bestaetigen.jsx` rend le champ du MOTIF (`eingabe`) et le champ du MOT
//  (`wort`) avec exactement la meme classe `.inp.frage-voll`, chacun dans son
//  `.frage-blk`. Un `querySelector(".frage-voll")` — ce que ce lot faisait
//  depuis le debut — attrape donc le PREMIER des deux, et un jour le mauvais.
//
//  ON NE LES DISTINGUE PAS PAR LEUR LIBELLE : tout texte de la boite passe par
//  `tt()` et la maison parle six langues. On tranche sur la STRUCTURE, qui ne
//  se traduit pas (composant lu ligne a ligne) :
//    · un `textarea.frage-voll` est TOUJOURS un motif (`eingabe.mehrzeilig`) ;
//    · un `input.frage-voll` qui porte `autocapitalize="characters"` est
//      TOUJOURS le champ du mot — seul lui le porte ;
//    · tout autre `input.frage-voll` est un motif d une seule ligne ;
//    · et dans le DOM le bloc du motif precede TOUJOURS celui du mot.
//  Le champ en lecture seule du `geheimnis` ne porte pas `.frage-voll` : il ne
//  peut pas etre confondu avec l un des deux.
//
//  On releve aussi le `title` du bouton ferme : depuis le defaut n°55 il nomme
//  CE QUI MANQUE (le mot a taper, ou le champ obligatoire vide). C est le fait
//  a citer quand un geste s arrete ici — jamais un « ne repond pas » muet.
// ------------------------------------------------------------

/** Ce que la boite de la maison affiche, si elle est ouverte. */
const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const ok = b.querySelector(".m-actions button.btn-prim");
  const felder = [...b.querySelectorAll("textarea.frage-voll, input.frage-voll")].map((el, i) => ({
    i,
    tag: el.tagName.toLowerCase(),
    art: el.tagName === "TEXTAREA" ? "grund"
      : (el.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund",
    label: n(el.getAttribute("aria-label")),
    platzhalter: n(el.getAttribute("placeholder")),
    wert: n(el.value),
    leer: !String(el.value || "").trim(),
  }));
  return {
    titel: n((b.querySelector(".modal-h b") || {}).innerText),
    texte: n(b.innerText).slice(0, 320),
    felder,
    hatEingabe: felder.some((f) => f.art === "grund"),
    hatWort: felder.some((f) => f.art === "wort"),
    okFrei: !!ok && !ok.disabled && ok.getAttribute("aria-disabled") !== "true",
    okTitel: ok ? n(ok.getAttribute("title")) : null,
    okWort: ok ? n(ok.innerText) : null,
  };
});

/** Le motif ecrit dans la boite. Il porte la MARQUE du lot, l ancre du geste
 *  et le jour joue : ce champ obligatoire devient ainsi la TRACE du geste dans
 *  le Verlauf et sur les cartes, et c est elle qui permet au tour suivant de
 *  RETROUVER son propre geste au lieu d en poser un second. */
const spurText = (text, anker) => {
  const kern = text == null || !String(text).trim()
    ? "Funktionsprüfung der Recette, keine fachliche Änderung gewollt."
    : String(text);
  return kern.includes(MARKE) ? `${kern} · ${anker || "ohne Anker"} · ${TAG}`
    : `${kern} · ${MARKE} · ${anker || "ohne Anker"} · ${TAG}`;
};

/** Pose des valeurs dans les champs de la boite, designes par leur RANG dans
 *  le DOM (le rang que `frageLesen` vient de rendre). Ces champs sont
 *  CONTROLES par React : `el.value = …` ne serait jamais vu — on passe par le
 *  setter natif du prototype puis un `input` qui bouillonne (meme geste que
 *  `feldSetzen` de `_rz-el-gemeinsam.mjs`). */
const frageFelderFuellen = (page, werte) => page.evaluate((werte) => {
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return { ok: false, grund: "la boite a disparu avant que ses champs soient remplis" };
  const felder = [...b.querySelectorAll("textarea.frage-voll, input.frage-voll")];
  const gesetzt = [];
  for (const { i, wert } of werte) {
    const el = felder[i];
    if (!el) return { ok: false, grund: `le champ n°${i + 1} de la boite est introuvable (la boite en rend ${felder.length})` };
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    gesetzt.push({ i, tag: el.tagName.toLowerCase(), wert: String(wert).slice(0, 80) });
  }
  return { ok: true, gesetzt };
}, werte);

/** Attend la boite `frage()`, remplit TOUT ce qu elle demande — le motif
 *  (`eingabe.pflicht` ferme sinon le bouton) ET le mot a taper quand elle en
 *  exige un —, puis clique son bouton principal. Rend
 *  { ok, boite, spur, gesetzt, grund } — `ok` faux si la boite ne s ouvre pas,
 *  si un de ses champs ne se laisse pas remplir, ou si son bouton RESTE FERME
 *  malgre tout : un geste arrete sur une question ne rend ni erreur ni compte,
 *  c est le 10e faux vert de la maison. On ne force JAMAIS un clic sur un
 *  bouton `disabled`, et on n appelle jamais la porte du magasin par-dessus
 *  l ecran : le champ reste vide et le titre du bouton ferme SE DISENT. */
async function frageBeantworten(page, text = null, { anker = null, sekunden = 10 } = {}) {
  const auf = await bis(() => frageLesen(page), (b) => !!b, sekunden, 300);
  if (!auf.ok) return { ok: false, grund: "la boite de confirmation (.frage-box) ne s'est pas ouverte", boite: null };

  const spur = spurText(text, anker);
  const werte = [];
  const gelassen = [];
  for (const f of (auf.lu.felder || [])) {
    if (f.art === "wort") {
      // Le mot a taper EST le `placeholder` du champ (`placeholder={wort}`), et
      // `wortStimmt` compare apres normalisation : le recopier suffit, et cela
      // ne depend d aucune langue. Sans placeholder, on ne devine pas un mot.
      if (!f.platzhalter) {
        gelassen.push(`le champ du MOT (${f.tag}, libelle « ${f.label || "sans libelle"} ») ne porte aucun placeholder : le mot exige ne se lit nulle part, il n'est pas devine`);
        continue;
      }
      werte.push({ i: f.i, wert: f.platzhalter });
      continue;
    }
    // Un champ de motif DEJA rempli est une valeur proposee par la maison
    // (`eingabe.vorgabe` — un Treffpunkt, un montant du) : quand l appelant
    // n a rien dicte, on ne l ecrase pas, on la laisse telle quelle.
    if (!f.leer && (text == null || !String(text).trim())) {
      gelassen.push(`le champ du MOTIF (${f.tag}) etait deja rempli par la maison (« ${f.wert.slice(0, 40)} ») et aucun texte n'etait dicte : laisse tel quel`);
      continue;
    }
    werte.push({ i: f.i, wert: spur });
  }

  let gesetzt = [];
  if (werte.length) {
    const pose = await frageFelderFuellen(page, werte);
    if (!pose.ok) {
      return { ok: false, boite: auf.lu, spur,
        grund: `les champs de la boite « ${auf.lu.titel || auf.lu.texte} » ne se laissent pas remplir : ${pose.grund}` };
    }
    gesetzt = pose.gesetzt;
    await warten(400);
  }

  const frei = await bis(() => frageLesen(page), (b) => b && b.okFrei, 6, 300);
  if (!frei.ok) {
    const nachher = (frei.lu && frei.lu.felder) || [];
    const leer = nachher.filter((f) => f.leer).map((f) =>
      `${f.art === "wort" ? "le champ du MOT" : "le champ du MOTIF"} « ${f.label || f.platzhalter || "sans libelle"} » (${f.tag})`);
    return { ok: false, boite: frei.lu, spur, gesetzt, gelassen,
      grund: `le bouton « ${(frei.lu && frei.lu.okWort) || "principal"} » de la boite « ${(frei.lu && frei.lu.titel) || ""} » RESTE FERME apres que tout ce qu'elle demande a ete rempli`
        + ` — titre du bouton ferme : « ${(frei.lu && frei.lu.okTitel) || "aucun"} »`
        + (leer.length ? ` · champ(s) reste(s) vide(s) : ${leer.join(", ")}` : " · aucun champ de la boite n'est reste vide")
        + (gelassen.length ? ` · non rempli par la recette : ${gelassen.join(" ; ")}` : "")
        + ` · boite : « ${(frei.lu && frei.lu.texte) || ""} »` };
  }

  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
    const el = b && b.querySelector(".m-actions button.btn-prim");
    if (!el || el.disabled) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click(); return true;
  });
  if (!clic) return { ok: false, boite: frei.lu, spur, gesetzt, grund: "le bouton principal de la boite n'a pas pu etre clique" };
  // La boite doit AVOIR DISPARU : tant qu'elle est la, rien n'est parti.
  const zu = await bis(() => frageLesen(page), (b) => !b, 10, 300);
  return { ok: true, boite: auf.lu, spur, gesetzt, gelassen, geschlossen: zu.ok };
}

// ------------------------------------------------------------
//  17.09.2026 — LA REPONSE DE LA PORTE SE RAMASSE PAR ELEMENT, PAS PAR REGARD.
//
//  Ce lot lisait le dernier toast VISIBLE au moment ou il appelait (un
//  `toastLesen` qui regardait `.toast` a l instant T). Or un toast vit 2,6 s
//  (App.jsx l.1920 les rend dans `.toasts`, chacun `data-testid="toast"` et
//  `data-typ` = ok | warn | err) et toutes les relectures l appelaient APRES
//  une attente de 20, 25, 30 ou 45 s : le refus etait toujours mort quand on
//  venait le lire. Six rouges du second tour disent « la ligne ne se relit
//  pas » sans une seule citation de la porte — alors que deux d entre eux
//  passent par `monatsTor`, qui REFUSE en toutes lettres sur un mois clos.
//
//  On arme donc une guette AVANT le clic (MutationObserver + WeakSet, patron
//  de be/unterkunft-2.mjs et be/mitarbeiter-4.mjs), et le refus se cite mot
//  pour mot. Rend le RANG a partir duquel lire — jamais un booleen.
// ------------------------------------------------------------

/** AUDIT DU 08.10.2026 (lot 1) · LE TITRE SE POSE DANS SON FORMULAIRE.
 *  `feld(page, "Titel", …)` cherchait « titel » en SOUS-CHAINE dans toute la
 *  page (label, placeholder, aria-label) : sur ALLE AUFGABEN la recherche de
 *  la barre de filtres porte le placeholder « Titel oder Beschreibung … »
 *  (TeamleiterBereich.jsx l.1016) ; l ordre du DOM la plaçait apres le
 *  formulaire, mais un ordre n est pas une garde. Le champ se vise dans SON
 *  formulaire (`.taa-form`, `.koo-form`) : le `input.inp` du label
 *  `.taa-breit` (« Titel * », l.544 et l.1303), le premier de ce label. */
const titelSetzen = (page, wurzel, wert) => page.evaluate(({ wurzel, wert }) => {
  const f = document.querySelector(wurzel);
  if (!f) return { ok: false, grund: `formulaire ${wurzel} absent` };
  const el = [...f.querySelectorAll("label.taa-breit > input.inp")].find((x) => !x.type || x.type === "text");
  if (!el) return { ok: false, grund: `aucun champ Titel (label.taa-breit > input.inp) dans ${wurzel}` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: el.value === String(wert) };
}, { wurzel, wert });
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__gf2ToastWache) return (window.__gf2Toasts || []).length;
      window.__gf2Toasts = [];
      window.__gf2ToastGesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll("[data-testid=toast]")) {
          if (window.__gf2ToastGesehen.has(t)) continue;
          const o = {
            typ: t.getAttribute("data-typ") || "",
            text: String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240),
            zeit: Date.now(),
          };
          if (!o.text) continue;
          window.__gf2ToastGesehen.add(t);
          window.__gf2Toasts.push(o);
        }
      };
      window.__gf2ToastWache = new MutationObserver(sammeln);
      window.__gf2ToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__gf2Toasts.length;
    });
  } catch { return null; }
}

/** Les toasts nes DEPUIS la marque. `null` = la guette n etait pas armee dans
 *  cette page (rechargement, page neuve) : un silence lu ainsi est un defaut
 *  d INSTRUMENT, et le motif le dit pour qu on ne l impute pas a l app. */
const toastsSeit = async (page, marke) => {
  if (marke == null) return null;
  try { return await page.evaluate((m) => (window.__gf2Toasts ? window.__gf2Toasts.slice(m) : null), marke); }
  catch { return null; }
};

/** Un refus de porte : le composant passe `e.message` avec le type « err »
 *  (et « warn » pour une garde d ecran, « Bitte zuerst den hochgeladenen
 *  Beleg öffnen »). Le TYPE est le seul fait que `tt()` ne traduit pas. */
const istRefus = (t) => !!t && (t.typ === "err" || t.typ === "warn");

// ------------------------------------------------------------
//  23.09.2026 — AUCUN VERDICT NE SE DECIDE SUR UN MOT ALLEMAND.
//
//  Ce lot jugeait SIX de ses gestes par EGALITE sur le mot de la pastille :
//  « geprueft », « erledigt », « unzureichend », « verfehlt », « erreicht »,
//  « genehmigt », « angenommen », « abgelehnt ». Or toutes les pastilles
//  passent par `tt()` — `{tt(st.label)}` dans SonstigeAntraegeBereich et dans
//  TeamleiterBereich, `{tt(stand.wort)}` dans StellungnahmeBereich,
//  `{tt(st.label)}` dans LeitstandAnfragen — et CHACUN de ces huit mots porte
//  ses cinq traductions dans `src/i18n.js` ou `src/i18n.auto.js` (mesure faite
//  fichier en main : « angenommen » est absent de i18n.auto.js mais PRESENT
//  dans i18n.js, ligne du bloc Kraftstoff, pour les cinq langues). Un profil
//  passe en francais aurait donc rendu cinq gestes BLOCKED sur un ecran juste,
//  et — plus grave — le tri d une carte deja tranchee serait tombe a cote.
//
//  On accepte donc les SIX langues, listees mot pour mot. Les deux seuls mots
//  qui restent des temoins nus sont « erfasst » et « Erfasst » : ni l un ni
//  l autre n est une cle de `src/i18n.js` ni de `src/i18n.auto.js` (verifie par
//  recherche des deux graphies dans les deux fichiers), donc `tt()` les rend
//  tels quels dans les six langues.
// ------------------------------------------------------------
const WORT = {
  geprueft:    ["geprüft", "contrôlé", "verified", "kontrol edildi", "sprawdzone", "verificat"],
  erledigt:    ["erledigt", "fait", "done", "bitti", "zrobione", "gata"],
  unzureichend:["unzureichend", "insuffisant", "insufficient", "yetersiz", "niewystarczające", "insuficient"],
  verfehlt:    ["verfehlt", "manqué", "missed", "kaçırdım", "przegapiłem", "ratat"],
  erreicht:    ["erreicht", "atteint", "achieved", "elde edildi", "osiągnięty", "realizat"],
  genehmigt:   ["genehmigt", "approuvé", "approved", "onaylandı", "zatwierdzono", "aprobat",
                "accordé", "zatwierdzone"],
  angenommen:  ["angenommen", "acceptée", "accepted", "kabul edildi", "zaakceptowany", "acceptată"],
  abgelehnt:   ["abgelehnt", "refusé", "rejected", "reddedildi", "odrzucono", "respins"],
  eingereicht: ["eingereicht", "soumis", "submitted", "gönderildi", "złożono", "trimis",
                "envoyé", "déposée", "przesłano", "złożony", "depusă"],
  // `tt("In Prüfung")` — la pastille du Nachtrag depuis le 17.09. La clef de
  // la machine (`pruefung`) reste acceptee : certains ecrans rendent encore
  // la clef nue. Le « i » turc majuscule donne « i̇ » en minuscules (i + point
  // combinant) : les deux graphies sont listees.
  in_pruefung: ["pruefung", "in prüfung", "in pruefung", "en vérification", "under review",
                "i̇ncelemede", "incelemede", "w weryfikacji", "în verificare"],
  abgerechnet: ["abgerechnet", "facturé", "billed", "faturalandırıldı", "naliczane", "facturat"],
  // `SCHULD_WORT` de notation/logic.js, rendu par `{tt(stand.wort)}`.
  schuld_offen:["schuldfrage offen", "responsabilité à trancher", "fault not yet decided",
                "kusur durumu açık", "wina nierozstrzygnieta", "vinovăție nedecisă"],
  verschuldet: ["verschulden festgestellt", "faute etablie", "fault established",
                "kusur tespit edildi", "stwierdzono winę", "vinovăție stabilită"],
  kein_verschulden: ["kein verschulden", "aucune faute", "no fault", "kusur yok",
                "brak winy", "fără vinovăție"],
};

/** Le mot d une pastille, mis a plat : un CSS met certaines pastilles en
 *  CAPITALES et les espaces s y multiplient. */
const nwort = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase();

/** La pastille dit-elle CE statut, dans l une des six langues ? Egalite —
 *  c est un mot d etat entier, pas un fragment. */
const istWort = (s, schluessel) => (WORT[schluessel] || [schluessel]).some((w) => nwort(s) === nwort(w));

/** Meme table, mais pour un TEXTE qui contient le mot (une ligne entiere). */
const enthaeltWort = (s, schluessel) => (WORT[schluessel] || [schluessel]).some((w) => nwort(s).includes(nwort(w)));

// ------------------------------------------------------------
//  17.09.2026 — L EFFET D UNE ECRITURE S ATTEND, IL NE SE DEVINE PAS.
//
//  Sous le balayage, huit profils ecrivent en meme temps : le magasin
//  serialise par cle (src/lib/storage.js, `sSeriell` l.1233-1265) et chaque
//  commande enchaine ses suites — une ligne de Verlauf sur `state:eventlog`
//  que tous se disputent, des cloches sur `state:notifv2`. Une attente de
//  20 s juge donc une ecriture ENCORE EN FILE, et le rouge accuse l ecran
//  d un fait pas encore ecrit.
//
//  Cette boucle surveille DEUX faits a la fois, dans le meme tour :
//   ① le fait, relu SANS rechargement — des qu il est la, c est fini ;
//   ② la reponse de la porte — un refus tranche tout de suite, il se cite.
//  A bout de course elle attend la FILE (`schreibungenAbwarten` compte
//  `window.__josanInFlight`, pose par le lanceur), puis relit une derniere
//  fois : une ecriture qui atterrit en retard n est pas une ecriture perdue.
//
//  Rend { ok, lu, refus, antwort, toasts, stumm, schreibungen, wartete_s,
//  wache_fehlt }. JAMAIS de rechargement : recharger par-dessus une ecriture
//  la coupe (constat du 11.09, LAUF 2).
// ------------------------------------------------------------
async function wirkungAbwarten(page, { marke, lesen, erfuellt, sekunden = 100, nachlauf = 40, pas = 600 }) {
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  const seit = () => Math.round((Date.now() - t0) / 100) / 10;
  let lu = null;
  let toasts = [];
  let wacheFehlt = false;
  const sammeln = async () => {
    const l = await toastsSeit(page, marke);
    if (l === null) { wacheFehlt = true; return; }
    toasts = l;
  };
  for (;;) {
    lu = await lesen();
    if (erfuellt(lu)) {
      await sammeln();
      return { ok: true, lu, toasts, refus: null, antwort: toasts[0] || null,
        stumm: !toasts.length, wache_fehlt: wacheFehlt, wartete_s: seit() };
    }
    await sammeln();
    const refus = (toasts.find(istRefus) || {}).text || null;
    if (refus) {
      // Un refus arrete tout : rien n a ete ecrit, il n y a rien a attendre.
      return { ok: false, lu, toasts, refus, antwort: toasts[0] || null,
        stumm: false, wache_fehlt: wacheFehlt, wartete_s: seit() };
    }
    if (Date.now() >= fin) break;
    await warten(pas);
  }
  // La page ecrit-elle ENCORE ? Le compte en vol le dit ; un releve qui
  // echoue n est pas un zero (schreibungenAbwarten le sait depuis le 11.09).
  const schreibungen = await schreibungenAbwarten(page, 180);
  const spaet = await bis(lesen, erfuellt, nachlauf, 800);
  await sammeln();
  const refus = (toasts.find(istRefus) || {}).text || null;
  return { ok: spaet.ok, lu: spaet.lu, toasts, refus, antwort: toasts[0] || null,
    stumm: !toasts.length, schreibungen, wache_fehlt: wacheFehlt, wartete_s: seit() };
}

/** Le mot d une reponse de porte, pour un `grund` : le refus cite, l accuse
 *  cite, ou le silence avec ce qui volait encore au bout de l attente. */
const wirkungWort = (r) => {
  if (!r) return "non mesuree";
  if (r.refus) return `la porte refuse : « ${r.refus} »`;
  if (!r.stumm && r.antwort) return `la porte a dit « ${r.antwort.text} » (${r.antwort.typ}, apres ${r.wartete_s} s)`;
  return `la porte n a rien dit en ${r.wartete_s} s`
    + (r.wache_fehlt ? " · la guette des toasts n etait pas armee dans la page (defaut d instrument, pas de l app)" : "")
    + (r.schreibungen
      ? ` · ecritures en vol a la fin de l attente : ${r.schreibungen.ok ? "aucune (retombees a zero)" : `${r.schreibungen.inFlight} apres ${r.schreibungen.sekunden} s`}`
      : "");
};

/** Clique, DANS la carte qui porte TOUS les fragments de `marke`, le premier
 *  bouton dont le texte contient `wort` (comparaison sans casse ni
 *  ponctuation). On vise la FEUILLE : un `button`, jamais son emballage.
 *
 *  `marke` accepte une LISTE parce qu un seul fragment ne designe pas toujours
 *  une carte : le Leitstand Kraftstoff porte trois demandes du meme homme sur
 *  la meme Baustelle. On nomme alors deux faits stables — le nom et l heure de
 *  depot — plutot qu un prefixe de texte qui change des que le statut change. */
const knopfInKarte = (page, { karteSel, marke, wort, btnSel = "button" }) => page.evaluate(
  ({ karteSel, marke, wort, btnSel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const nb = (s) => n(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();
    const teile = [].concat(marke).filter(Boolean).map(String);
    const karte = [...document.querySelectorAll(karteSel)].find((c) => teile.every((t) => n(c.innerText).includes(t)));
    if (!karte) return { ok: false, grund: "carte absente" };
    const btns = [...karte.querySelectorAll(btnSel)]
      .filter((b) => b.getBoundingClientRect().width > 0 && !b.disabled && b.getAttribute("aria-disabled") !== "true");
    const el = btns.find((b) => nb(b.innerText).includes(nb(wort)));
    if (!el) return { ok: false, grund: "bouton absent ou desactive", boutons: btns.map((b) => n(b.innerText)).slice(0, 14) };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return { ok: true };
  }, { karteSel, marke, wort, btnSel });

/** Pose une valeur dans un champ situe DANS la carte qui porte `marke`
 *  (meme regle de designation que `knopfInKarte`). */
const feldInKarte = (page, { karteSel, marke, feldSel, wert, nth = 0 }) => page.evaluate(
  ({ karteSel, marke, feldSel, wert, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const teile = [].concat(marke).filter(Boolean).map(String);
    const karte = [...document.querySelectorAll(karteSel)].find((c) => teile.every((t) => n(c.innerText).includes(t)));
    if (!karte) return { ok: false, grund: "carte absente" };
    const el = [...karte.querySelectorAll(feldSel)].filter((x) => x.getBoundingClientRect().width > 0)[nth];
    if (!el) return { ok: false, grund: `champ « ${feldSel} » absent de la carte` };
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
      : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { karteSel, marke, feldSel, wert, nth });

/** La premiere Baustelle du monde — son nom d affichage, jamais ecrit en dur. */
const B01 = baustelleName((DATENSATZ.baustellen || [{ key: "B01" }])[0].key);

// ============================================================
//  LA TABLE DES GESTES. L ORDRE COMPTE : ce qui CREE precede ce qui JUGE.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S45 · Alle Aufgaben › Aufgabe prüfen.
  //
  //  La fiche nomme DEUX issues sur une tache rendue « erledigt » :
  //  `unzureichend` (elle repart chez le porteur AVEC ce qui manque) et
  //  `geprueft` (elle se ferme, terminal). Les deux se jouent sur le MEME
  //  objet, dans cet ordre, parce que « unzureichend » compte encore comme
  //  ouverte (istOffen) et garde donc son bouton d Endabnahme.
  //
  //  PRECONDITION FABRIQUEE A L ECRAN : la Geschaeftsfuehrung se donne une
  //  tache par « ＋ Aufgabe zuweisen » puis la declare « ✓ Erledigt » — le pas
  //  du porteur, joue ici faute d une session d Abteilung. On ne touche AUCUNE
  //  tache du monde : une Endabnahme posee sur la tache d autrui la fermerait
  //  pour de bon.
  // ------------------------------------------------------------
  "chefin-aufgabe-pruefen": async (page, o, g) => {
    const titel = `${MARKE} · Aufgabe prüfen`;
    const nachbesserung = "Der Nachweis der Prüfung fehlt noch — bitte ergänzen (BE-Lauf).";
    const nav = await ecran(page, o, "KOORDINATION", "Alle Aufgaben");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Alle Aufgaben » (todosall) inatteignable : ${nav.grund}` };

    // La barre de filtres porte une recherche libre sur le titre : on ne lit
    // jamais « la premiere ligne de la liste », on lit LA NOTRE.
    await feld(page, "Suche", titel);
    await warten(1200);

    const zeileLesen = () => page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      // `bereit` — l ecran a-t-il FINI de se rendre ? Sans ce temoin, « aucune
      // ligne » se lit aussi bien sur une liste vide que sur un ecran encore
      // en route, et le lot fabriquerait une SECONDE Aufgabe a chaque tour.
      const bereit = !!document.querySelector(".taa-filter") && !document.querySelector(".skel-lade");
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n(x.innerText).includes(titel));
      if (!z) return { da: false, bereit, zeilen: [...document.querySelectorAll(".taa-zeile")].map((x) => n(x.innerText).slice(0, 80)).slice(0, 6) };
      const chip = z.querySelector(".w150.dchip .wchip");
      const pruef = z.querySelector(".taa-marken .kf-chip.gruen");
      const hint = z.querySelector(".hint.orange");
      return {
        da: true,
        bereit,
        status: chip ? n(chip.innerText) : null,
        // La CLASSE de la pastille (`WCHIP_FARBE[statusInfo(t.status).farbe]`)
        // ne passe par aucune traduction. Elle ne suffit pas seule — erledigt
        // et geprueft sont tous deux « gruen » — mais elle corrobore le mot
        // dans le rapport, et c est elle qu on relit quand on doute.
        statusKlasse: chip ? n(chip.className).replace("wchip", "").trim() : null,
        pruefer: pruef ? n(pruef.innerText) : null,
        nachzubessern: hint ? n(hint.innerText) : null,
        texte: n(z.innerText).slice(0, 320),
        boutons: [...z.querySelectorAll(".taa-akt button")].map((b) => n(b.innerText)).filter(Boolean).slice(0, 12),
      };
    }, titel);

    // Lecon E (17.09) : on ne conclut « rien a l ecran » que sur un ecran RENDU.
    const erst = await bis(zeileLesen, (x) => x.da || x.bereit, 30, 700);
    let lu = erst.lu;
    const vorbedingung = [];

    // ============================================================
    //  23.09.2026 — LE PASS DE COMPLAISANCE DU REJEU, ET SA PORTE DE RETOUR.
    //
    //  CE QUI ETAIT ECRIT. « Si la tache du lot est deja geprüft, le fait est
    //  acquis » — et le lot rendait PASS en relisant la pastille, en portant
    //  dans `issue_1_unzureichend_relue` l aveu que l autre issue du titre
    //  n avait PAS ete relue. Ce n etait pas un accident de rejeu : c etait
    //  GARANTI a tous les laufs suivants le premier. `todoStatus`
    //  (koordination/repository.js, chercher `nachbesserung: null,
    //  nachbesserungAm: null`) EFFACE `nachbesserung` pour tout statut autre
    //  que « unzureichend », et la ligne ne rend « ↩ Nachzubessern » que sous
    //  `t.status === "unzureichend"` (TeamleiterBereich.jsx, chercher
    //  `hint orange` + `Nachzubessern`). Sur une tache close, ce champ est
    //  donc TOUJOURS vide : le lot rendait vert la moitie du titre, a vie.
    //
    //  LA PORTE DE RETOUR EXISTE, ET ELLE EST A NOUS. `AufgabeZeile` rend sur
    //  une tache « geprueft » un « ↺ Prüfung » (chercher `pruefungOffen` /
    //  `pruefungAufheben`), en DEUX temps : le bouton ouvre un champ
    //  `Begründung`, puis un second « ↺ Prüfung » — ferme tant que le motif
    //  est vide — appelle `ko.todoPruefungAufheben`, qui repose la tache sur
    //  « erledigt ». L objet est celui que le lot a FABRIQUE, sous sa marque :
    //  le defaire lui est permis (ordre du 13.09), et les deux issues se
    //  rejouent ensuite entierement, pour finir dans l etat exact ou le tour
    //  precedent l avait laisse.
    //
    //  MAIS ON NE TOUCHE RIEN SANS AVOIR CONSTATE LA PORTE. Le bouton est
    //  releve SUR LA LIGNE, avant le moindre clic. S il manque — droit retire,
    //  Prüfer different, ecran plus ancien — rien n est joue et le verdict est
    //  BLOCKED, qui nomme la porte absente : jamais un PASS a demi preuve.
    // ============================================================
    let wiederEroeffnet = false;
    if (lu.da && istWort(lu.status, "geprueft")) {
      const tor = (lu.boutons || []).some((b) => /pr[üu]fung/i.test(b));
      if (!tor) {
        return { statut: "BLOCKED",
          lu: { ...lu, ausTourVorher: true,
            rueckstand: `une Aufgabe « ${titel} », close (geprüft), reste dans ALLE AUFGABEN` },
          grund: `la tache du lot « ${titel} » est deja close (« ${lu.status} », classe « ${lu.statusKlasse} ») et sa ligne n'offre PAS « ↺ Prüfung » (boutons vus : ${(lu.boutons || []).join(" | ") || "aucun"}). Sur une tache close, l'issue « ↩ Unzureichend » ne se relit plus — todoStatus efface le champ « nachbesserung » des que le statut n'est plus « unzureichend » — donc la moitie du titre ne peut pas etre mesuree a ce tour. Sans la porte de retour (pruefungAufheben, deux temps : le lien « ↺ Prüfung », un motif obligatoire, puis le bouton), rien n'est touche` };
      }
      // Deux temps : le lien ouvre le champ, le motif ouvre le bouton.
      const w0 = await toastWache(page);
      const auf = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Prüfung" });
      if (!auf.ok) {
        return { statut: "BLOCKED", lu: { ...lu, clic: auf },
          grund: `« ↺ Prüfung » est lu sur la ligne mais ne se clique pas (${auf.grund}) : l'Endabnahme du tour precedent ne se leve pas, et les deux issues du titre ne peuvent pas etre rejouees` };
      }
      await warten(600);
      const motif = await feldInKarte(page, { karteSel: ".taa-zeile", marke: titel,
        feldSel: ".taa-akt input.inp", wert: `${MARKE} · BE-Lauf 07.10 — Endabnahme aufgehoben, um die beiden Ausgänge der Prüfung erneut zu messen.` });
      if (!motif.ok) {
        return { statut: "BLOCKED", lu: { ...lu, champ: motif },
          grund: `le champ « Begründung » du second temps de « ↺ Prüfung » ne s'est pas ouvert (${motif.grund}) : sans motif le bouton reste ferme (garde « disabled={!pruefGrund.trim()} » dans AufgabeZeile) et l'Endabnahme ne se leve pas` };
      }
      await warten(300);
      const los = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Prüfung" });
      if (!los.ok) {
        return { statut: "BLOCKED", lu: { ...lu, clic: los },
          grund: `le bouton « ↺ Prüfung » du second temps reste ferme alors que le motif est saisi (${los.grund})` };
      }
      // La maison demande encore « Endabnahme dieser Aufgabe aufheben? ».
      const b0 = await frageBeantworten(page, null, { anker: "chefin-aufgabe-pruefen · Endabnahme aufheben" });
      if (!b0.ok) {
        return { statut: "BLOCKED", lu: { ...lu, boite: b0.boite },
          grund: `« Endabnahme dieser Aufgabe aufheben? » : ${b0.grund}` };
      }
      const zurueck = await wirkungAbwarten(page, { marke: w0, lesen: zeileLesen,
        erfuellt: (x) => x.da && !istWort(x.status, "geprueft") });
      if (!zurueck.ok) {
        return { statut: zurueck.refus ? "BLOCKED" : "FAIL",
          lu: { ...zurueck.lu, toasts: zurueck.toasts,
            rueckstand: `l'Aufgabe « ${titel} » du lot est restee close (geprüft) dans ALLE AUFGABEN` },
          grund: `la ligne ne quitte pas « geprüft » apres « ↺ Prüfung » (${zurueck.wartete_s} s) · ${wirkungWort(zurueck)}` };
      }
      lu = zurueck.lu;
      wiederEroeffnet = true;
      vorbedingung.push(`Endabnahme du lauf precedent levee par « ↺ Prüfung » (porte constatee sur la ligne AVANT le geste) — la tache est revenue a « ${lu.status} » et les deux issues se rejouent`);
    }

    /** Ce que le pupitre doit savoir des que la tache a ete ROUVERTE pour ce
     *  tour : tant que les deux issues n ont pas ete rejouees, elle n est plus
     *  dans l etat ou le tour precedent l avait laissee. */
    const offenerRueckstand = () => (wiederEroeffnet
      ? ` ⚠ L'Aufgabe « ${titel} » a ete ROUVERTE par ce tour (« ↺ Prüfung ») et n'a pas ete refermee : a clore au pupitre dans ALLE AUFGABEN par « ✓ Abschließen (geprüft) » sur sa ligne`
      : "");

    // 23.09.2026 — LE TEMOIN ETAIT LU, PAS APPLIQUE. `bereit` est releve depuis
    // le 17.09 pour ne pas confondre « aucune ligne » et « ecran pas encore
    // rendu », mais rien ne l ARRETAIT : sur un ecran lent le lot passait au
    // `if (!lu.da)` juste dessous et fabriquait une SECONDE Aufgabe a chaque
    // tour — exactement ce que le commentaire de `zeileLesen` promet d eviter.
    if (!lu.da && !lu.bereit) {
      return { statut: "BLOCKED", lu,
        grund: `l'ecran ALLE AUFGABEN ne s'est pas rendu en ${erst.wartete_s} s (ni la barre de filtres .taa-filter ni une ligne) : « aucune tache » ne se conclut pas la-dessus, et rien n'est fabrique tant que l'ecran n'a pas parle` };
    }

    // ① La tache — creee si elle manque.
    if (!lu.da) {
      if (!await klick(page, "Aufgabe zuweisen", { tag: "button" })) {
        return { statut: "BLOCKED", lu, grund: "le bouton « ＋ Aufgabe zuweisen » est absent de l'en-tete d'ALLE AUFGABEN : aucune tache ne peut etre fabriquee pour la Prüfung" };
      }
      await warten(900);
      // AUDIT DU 08.10.2026 (lot 1) : « An Abteilung » est une JosanWahl
      // (TeamleiterBereich.jsx l.531) ; la premiere Abteilung offerte est la
      // ligne de rang 1 (rang 0 = « — wählen — »), comme la premiere option a
      // valeur d avant. Le titre se pose ensuite dans SON formulaire.
      const abtWahl = await waehlen(page, null, { innerhalb: ".taa-form .fp-form", index: 0 }, 1, { marke: "taa-abteilung" });
      const abt = abtWahl.ok ? abtWahl.text : null;
      if (!abt) return { statut: "BLOCKED", lu, grund: `le formulaire « Aufgabe zuweisen » n'offre aucune Abteilung : ${abtWahl.grund}` };
      await warten(300);
      const tz = await titelSetzen(page, ".taa-form", titel);
      if (!tz.ok) return { statut: "BLOCKED", lu, grund: `le titre de la tache ne se pose pas : ${tz.grund || "valeur non relue"}` };
      await warten(200);
      const w0 = await toastWache(page);
      if (!await klick(page, "Zuweisen", { tag: ".taa-form-akt button" })) {
        return { statut: "FAIL", lu: { abteilung: abt }, grund: "le bouton « Zuweisen » du formulaire est introuvable ou desactive" };
      }
      const erschien = await wirkungAbwarten(page, { marke: w0, lesen: zeileLesen, erfuellt: (x) => x.da });
      if (!erschien.ok) {
        return { statut: erschien.refus ? "BLOCKED" : "FAIL", lu: { ...erschien.lu, toasts: erschien.toasts },
          grund: `la tache « ${titel} » ne se relit pas dans ALLE AUFGABEN (${erschien.wartete_s} s) · ${wirkungWort(erschien)}` };
      }
      lu = erschien.lu;
      vorbedingung.push(`Aufgabe fabriquee a l'ecran (Abteilung « ${abt} »)`);
    }

    // ② La Rückmeldung du porteur : « ✓ Erledigt ». C'est elle qui ouvre les
    //    deux issues de la Prüfung — sans elle, aucun des deux boutons n'existe.
    if (!istWort(lu.status, "erledigt") && !istWort(lu.status, "unzureichend")) {
      const w1 = await toastWache(page);
      const r = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Erledigt" });
      if (!r.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r }, grund: `le bouton « ✓ Erledigt » manque sur la ligne (${r.grund}) : la Prüfung n'a rien a juger` };
      // 17.09.2026 — LES 20 s JUGEAIENT UNE ECRITURE EN FILE. `todoStatus`
      // (koordination/repository.js l.265-310) ecrit `state:koord`, puis sa
      // ligne de Verlauf ; sous huit profils la suite prend plus d une minute.
      // On attend l EFFET et la REPONSE ensemble, et un refus se cite.
      const nach = await wirkungAbwarten(page, { marke: w1, lesen: zeileLesen,
        erfuellt: (x) => x.da && istWort(x.status, "erledigt") });
      if (!nach.ok) {
        return { statut: nach.refus ? "BLOCKED" : "FAIL",
          lu: { ...nach.lu, toasts: nach.toasts, rueckstand: offenerRueckstand() || "aucun" },
          grund: `la pastille de la ligne ne passe pas a « erledigt » (${nach.wartete_s} s) · ${wirkungWort(nach)}${offenerRueckstand()}` };
      }
      lu = nach.lu;
      vorbedingung.push("Rückmeldung du porteur posee a l'ecran (« ✓ Erledigt »)");
    }

    // ③ PREMIERE ISSUE — « ↩ Unzureichend » : la boite EXIGE le texte de ce
    //    qui manque (`aufgabeUnzureichendFrage`, eingabe.pflicht).
    const lu0 = lu;
    if (!istWort(lu.status, "unzureichend")) {
      // La guette s arme AVANT le geste : un toast qui nait pendant qu on
      // s arme est un toast perdu, et c est exactement le refus qu on cherche.
      const w2 = await toastWache(page);
      const r = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Unzureichend" });
      if (!r.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r }, grund: `le bouton « ↩ Unzureichend » manque sur une tache « erledigt » (${r.grund})` };
      const b = await frageBeantworten(page, nachbesserung, { anker: "chefin-aufgabe-pruefen · unzureichend" });
      if (!b.ok) return { statut: "FAIL", lu: { vorher: lu0, boite: b.boite, rueckstand: offenerRueckstand() || "aucun" }, grund: `renvoi « unzureichend » : ${b.grund}${offenerRueckstand()}` };
      const nach = await wirkungAbwarten(page, { marke: w2, lesen: zeileLesen,
        erfuellt: (x) => x.da && istWort(x.status, "unzureichend")
          && String(x.nachzubessern || "").includes(nachbesserung.slice(0, 24)) });
      if (!nach.ok) {
        return { statut: nach.refus ? "BLOCKED" : "FAIL",
          lu: { ...nach.lu, toasts: nach.toasts, rueckstand: offenerRueckstand() || "aucun" },
          grund: `la ligne ne relit ni la pastille « unzureichend » ni la ligne « ↩ Nachzubessern: … » (${nach.wartete_s} s) · ${wirkungWort(nach)}${offenerRueckstand()}` };
      }
      lu = nach.lu;
    }
    const luUnzureichend = lu;

    // ④ SECONDE ISSUE — « ✓ Abschließen (geprüft) » : terminal, pastille verte,
    //    et le jeton du verificateur (🔎 geprüftVon) que la ligne pose alors.
    const w3 = await toastWache(page);
    const r2 = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Abschließen" });
    if (!r2.ok) {
      return { statut: "BLOCKED", lu: { ...lu, clic: r2, rueckstand: offenerRueckstand() || "aucun" },
        grund: `le bouton « ✓ Abschließen (geprüft) » manque sur la tache rendue (${r2.grund})${offenerRueckstand()}` };
    }
    const nach2 = await wirkungAbwarten(page, { marke: w3, lesen: zeileLesen,
      erfuellt: (x) => x.da && istWort(x.status, "geprueft") });
    if (!nach2.ok) {
      return { statut: nach2.refus ? "BLOCKED" : "FAIL",
        lu: { unzureichend: luUnzureichend, danach: nach2.lu, toasts: nach2.toasts,
          rueckstand: offenerRueckstand() || "aucun" },
        grund: `la pastille de la ligne ne passe pas a « geprüft » (${nach2.wartete_s} s) · ${wirkungWort(nach2)}${offenerRueckstand()}` };
    }
    // ICI SEULEMENT le tour a REFERME ce qu il avait rouvert : les deux issues
    // ont ete jouees et relues, et la ligne est revenue dans l etat exact ou le
    // lauf precedent l avait laissee. C est ce qui autorise le PASS.
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune",
        rueckstand: `une Aufgabe « ${titel} », close (geprüft), reste dans ALLE AUFGABEN`,
        aufgabe: titel,
        wieder_eroeffnet: wiederEroeffnet,
        issue_1_unzureichend: { status: luUnzureichend.status, klasse: luUnzureichend.statusKlasse, nachzubessern: luUnzureichend.nachzubessern },
        issue_2_geprueft: { status: nach2.lu.status, klasse: nach2.lu.statusKlasse, pruefer_chip: nach2.lu.pruefer, texte: nach2.lu.texte },
        wartete_s: nach2.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S45 · Ziele › Ziel prüfen (jour/semaine).
  //
  //  ZIEL_URTEIL porte quatre mots ; la fiche en nomme deux — « erreicht » et
  //  « verfehlt ». On joue les DEUX sur le meme Tagesziel, en finissant sur
  //  « erreicht » (l ecran ecrit alors « ✓ erreicht am <jour> », la preuve
  //  demandee par S74). Le Ziel du jour se fabrique ici : `zieleDerPeriode`
  //  ne rend que les objectifs de l horloge courante (07.10.2026), et aucun
  //  objectif du monde ne porte cette date.
  // ------------------------------------------------------------
  "chefin-ziel-pruefen": async (page, o, g) => {
    const titel = `${MARKE} · Ziel prüfen`;
    const nav = await ecran(page, o, "KOORDINATION", "Ziele");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Ziele » inatteignable : ${nav.grund}` };

    const zielLesen = () => page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bloecke = [...document.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText));
      // Meme temoin que chez les Aufgaben : « pas de Ziel » ne se conclut que
      // sur un ecran RENDU — le bloc TAGESZIELE existe meme vide (il porte
      // alors « Noch keine Ziele in diesem Zeitraum. »).
      const bereit = bloecke.some((t) => /TAGESZIELE/i.test(t)) && !document.querySelector(".skel-lade");
      const k = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(titel));
      if (!k) return { da: false, bereit, bloecke: bloecke.slice(0, 6) };
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")];
      return {
        da: true,
        bereit,
        status: chips.length ? n(chips[chips.length - 1].innerText) : null,
        zeile: n(k.innerText).slice(0, 260),
        erreichtAm: /erreicht am/i.test(n(k.innerText)) ? n(k.innerText).split(/erreicht am/i)[1].trim().slice(0, 14) : null,
        boutons: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)).filter(Boolean),
      };
    }, titel);

    const erst = await bis(zielLesen, (x) => x.da || x.bereit, 30, 700);
    let lu = erst.lu;
    const vorbedingung = [];

    // 23.09.2026 — MEME TEMOIN, MEME OUBLI QUE CHEZ LES AUFGABEN : `bereit`
    // etait releve et jamais oppose a la fabrication. Un ecran lent faisait
    // semer un Tagesziel de plus a chaque tour.
    if (!lu.da && !lu.bereit) {
      return { statut: "BLOCKED", lu,
        grund: `l'ecran « ZIELE — TAG & WOCHE » ne s'est pas rendu en ${erst.wartete_s} s (aucun bloc TAGESZIELE) : « aucun Ziel » ne se conclut pas la-dessus, et rien n'est fabrique tant que l'ecran n'a pas parle` };
    }

    if (!lu.da) {
      if (!await klick(page, "Ziel anlegen", { tag: "button" })) {
        return { statut: "BLOCKED", lu, grund: "le bouton « ＋ Ziel anlegen » est absent de l'en-tete « ZIELE — TAG & WOCHE »" };
      }
      await warten(900);
      // Periode « Tag » et Datum du jour sont les valeurs de depart du
      // formulaire (LEER_ZIEL) : on ne pose que le titre (audit lot 1 : dans
      // SON formulaire, plus par sous-chaine dans la page).
      const tz = await titelSetzen(page, ".koo-form", titel);
      if (!tz.ok) return { statut: "BLOCKED", lu, grund: `le titre du Ziel ne se pose pas : ${tz.grund || "valeur non relue"}` };
      await warten(200);
      const w0 = await toastWache(page);
      if (!await klick(page, "Speichern", { tag: ".koo-form button" })) {
        return { statut: "FAIL", lu, grund: "le bouton « Speichern » du formulaire de Ziel est introuvable" };
      }
      // 17.09.2026 — `zielSpeichern` (koordination/repository.js l.596) ecrit
      // `state:koord` puis sa ligne de Verlauf ; 20 s jugeaient la file, pas
      // l ecran. On attend l EFFET et la REPONSE, et le refus se cite
      // (« Titel angeben », « Unbekannter Status » …).
      const erschien = await wirkungAbwarten(page, { marke: w0, lesen: zielLesen, erfuellt: (x) => x.da });
      if (!erschien.ok) {
        return { statut: erschien.refus ? "BLOCKED" : "FAIL", lu: { ...erschien.lu, toasts: erschien.toasts },
          grund: `le Ziel « ${titel} » ne se relit pas dans TAGESZIELE HEUTE (${erschien.wartete_s} s) · ${wirkungWort(erschien)}` };
      }
      lu = erschien.lu;
      vorbedingung.push("Tagesziel du 07.10 fabrique a l'ecran");
    }

    // ① « ✗ verfehlt » — le premier des deux jugements.
    const w1 = await toastWache(page);
    const r1 = await knopfInKarte(page, { karteSel: ".kf-item", marke: titel, wort: "verfehlt" });
    if (!r1.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r1 }, grund: `le bouton « ✗ verfehlt » manque sur la ligne du Ziel (${r1.grund})` };
    const nach1 = await wirkungAbwarten(page, { marke: w1, lesen: zielLesen,
      erfuellt: (x) => x.da && istWort(x.status, "verfehlt") });
    if (!nach1.ok) {
      return { statut: nach1.refus ? "BLOCKED" : "FAIL", lu: { ...nach1.lu, toasts: nach1.toasts },
        grund: `la pastille du Ziel ne passe pas a « verfehlt » (${nach1.wartete_s} s) · ${wirkungWort(nach1)}` };
    }

    // ② « ✓ erreicht » — le second, et l'etat dans lequel le Ziel reste.
    const w2 = await toastWache(page);
    const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke: titel, wort: "erreicht" });
    if (!r2.ok) return { statut: "FAIL", lu: { verfehlt: nach1.lu, clic: r2 }, grund: `le bouton « ✓ erreicht » manque apres un « verfehlt » (${r2.grund})` };
    const nach2 = await wirkungAbwarten(page, { marke: w2, lesen: zielLesen,
      erfuellt: (x) => x.da && istWort(x.status, "erreicht") });
    if (!nach2.ok) {
      return { statut: nach2.refus ? "BLOCKED" : "FAIL",
        lu: { verfehlt: nach1.lu, danach: nach2.lu, toasts: nach2.toasts },
        grund: `la pastille du Ziel ne passe pas a « erreicht » (${nach2.wartete_s} s) · ${wirkungWort(nach2)}` };
    }

    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune",
        rueckstand: `un Tagesziel « ${titel} » du 07.10, « erreicht », reste dans TAGESZIELE HEUTE`,
        ziel: titel,
        urteil_1_verfehlt: nach1.lu.status,
        urteil_2_erreicht: nach2.lu.status,
        erreicht_am: nach2.lu.erreichtAm,
        zeile: nach2.lu.zeile,
      },
    };
  },

  // ------------------------------------------------------------
  //  S45 · Überwachung › radar des escalades. LECTURE PURE.
  //
  //  DEFAUT DE DOCUMENT, PAS D APPLICATION (consigne dans le rapport) : la
  //  fiche range le radar sous « Überwachung », et `eskalationen()`
  //  (koordination/logic.js:952-1013) n est rendu que par `KoordCockpit`,
  //  c est-a-dire sous l entree « Koordination ». On relit donc les DEUX
  //  ecrans : les deux tableaux de l Überwachung, puis la section
  //  « ESKALATIONEN & RADAR » du cockpit, qui est l objet de la fiche.
  // ------------------------------------------------------------
  "chefin-ueberwachung": async (page, o, g) => {
    const navU = await ecran(page, o, "KOORDINATION", "Überwachung");
    if (!navU.ok) return { statut: "BLOCKED", lu: navU, grund: `ecran « Überwachung » (ueberwachung) inatteignable : ${navU.grund}` };

    const ueberwachung = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")];
      const titre = (s) => n(((s.querySelector(".sec-t") || {}).innerText) || "");
      const abt = secs.find((s) => /ÜBERWACHUNG — ALLE ABTEILUNGEN/i.test(titre(s)));
      const zug = secs.find((s) => /ÜBERWACHUNG — ZUGEWIESENE AUFGABEN/i.test(titre(s)));
      const zeilen = abt ? [...abt.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td.innerText))) : null;
      return {
        titel_abteilungen: abt ? titre(abt) : null,
        spalten: abt ? [...abt.querySelectorAll("thead th")].map((th) => n(th.innerText)) : null,
        zeilen: zeilen ? zeilen.slice(0, 16) : null,
        leer_abteilungen: abt ? /Noch keine Aufgaben in den Abteilungen/i.test(n(abt.innerText)) : null,
        titel_zugewiesen: zug ? titre(zug) : null,
        zugewiesene: zug ? [...zug.querySelectorAll(".kf-liste .kf-item")].map((k) => n(k.innerText).slice(0, 140)).slice(0, 8) : null,
        leer_zugewiesen: zug ? /Keine zugewiesenen Aufgaben/i.test(n(zug.innerText)) : null,
      };
    });
    if (!ueberwachung.titel_abteilungen && !ueberwachung.titel_zugewiesen) {
      return { statut: "FAIL", lu: ueberwachung, grund: "l'ecran Überwachung est atteint mais ne rend aucune de ses deux sections (ALLE ABTEILUNGEN / ZUGEWIESENE AUFGABEN)" };
    }

    // Le RADAR lui-meme — la section que `eskalationen()` construit.
    const navK = await ecran(page, o, "KOORDINATION", "Koordination");
    if (!navK.ok) {
      return { statut: "BLOCKED", lu: { ueberwachung, navK },
        grund: `les deux tableaux de l'Überwachung sont relus, mais l'ecran « Koordination » — le SEUL qui rende « ESKALATIONEN & RADAR » (koordination/logic.js, chercher « export function eskalationen », rendu par « KoordCockpit ») — est inatteignable : ${navK.grund}` };
    }
    const radar = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")];
      const titre = (s) => n(((s.querySelector(".sec-t") || {}).innerText) || "");
      const r = secs.find((s) => /ESKALATIONEN/i.test(titre(s)));
      if (!r) return { da: false, sektionen: secs.map(titre).slice(0, 8) };
      const lignes = [...r.querySelectorAll(".esk-liste .kf-item")].map((k) => ({
        text: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
        schwere: (k.className.match(/\b(rot|orange|gruen|grau|blau)\b/) || [null])[0],
        objekte: n((k.querySelector(".kf-item-g") || {}).innerText || "") || null,
        oeffnen: !!k.querySelector(".kf-item-h button"),
      }));
      const lage = secs.find((s) => /KOORDINATION — LAGE HEUTE/i.test(titre(s)));
      return {
        da: true,
        titel: titre(r),
        anzahl: lignes.length,
        zeilen: lignes.slice(0, 12),
        nichts_offen: /Keine Eskalation/i.test(n(r.innerText)),
        lage: lage ? n(lage.innerText).slice(0, 260) : null,
      };
    });
    if (!radar.da) {
      return { statut: "FAIL", lu: { ueberwachung, radar },
        grund: "l'ecran Koordination est atteint mais ne rend aucune section « ESKALATIONEN & RADAR »" };
    }
    return {
      statut: "PASS",
      lu: {
        bemerkung: "la fiche range le radar sous « Überwachung » ; l'application le rend sous « Koordination » (KoordCockpit). Les deux ecrans sont relus.",
        ueberwachung,
        radar,
      },
    };
  },

  // ------------------------------------------------------------
  //  S45 · Notation & Stellungnahme › Schuldfrage entscheiden.
  //
  //  « Verschuldet » EXIGE son motif (le bouton reste ferme sans lui) et pose
  //  un malus UNE fois pour toutes.
  //
  //  L AFFAIRE EST FABRIQUEE, MAIS L HOMME EST REEL. Le selecteur
  //  `.st-verursacher` ne liste que les Mitarbeiter VIVANTS de la campagne :
  //  nommer le premier et le declarer fautif pose `verursacherEreignis` (≈ −5)
  //  sur SA note interne, affiche le signalement partout ou la Disposition le
  //  planifie (`maStellungnahmeHinweise`) et nourrit son Dashboard. Le malus ne
  //  frappe pas l affaire, il frappe l homme.
  //
  //  LA DECISION SE MESURE, PUIS SE REPREND — ET LA REPRISE EST TENTEE QUEL QUE
  //  SOIT LE VERDICT. « ↺ Entscheidung zurücknehmen » (StellungnahmeBereich.jsx
  //  l.337-350) exige son motif et RETIRE l evenement de note
  //  (repository `schuldEntscheiden`, entscheidung « offen » : le malus de cette
  //  decision est filtre hors de `bewertungEreignisse`, aucun nouveau n est
  //  pose). Le PASS porte les DEUX lectures : la pastille « Verschulden
  //  festgestellt » avec son malus, puis le retour a « Schuldfrage offen » sans
  //  jeton negatif. Si la reprise echoue, le lot ne rend PAS la main en vert :
  //  il rend FAIL et NOMME le malus reste sur l homme.
  // ------------------------------------------------------------
  "chefin-schuldfrage": async (page, o, g) => {
    const betreff = `${MARKE} · Schuldfrage`;
    const begruendung = "BE-Lauf 07.10 — Verschulden zur Prüfung der Funktion festgestellt.";
    const nav = await ecran(page, o, "PLANUNG", "Notation & Stellungnahme", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Notation & Stellungnahme » inatteignable : ${nav.grund}` };

    const affaireLesen = () => page.evaluate((betreff) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      // `bereit` — `StellungnahmeBereich` rend un SQUELETTE tant que le module
      // charge (`if (no.laedt) return <NotationSkelett/>`, l.705) : « aucune
      // affaire » sur cet ecran-la ferait fabriquer une SECONDE Stellungnahme
      // a chaque tour, sur un homme reel.
      const bereit = [...document.querySelectorAll("section.sec .sec-t")]
        .some((t) => /STELLUNGNAHMEN|NOTEN-ÜBERSICHT/i.test(n(t.innerText))) && !document.querySelector(".skel-lade");
      const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n(x.innerText).includes(betreff));
      if (!k) return { da: false, bereit };
      const zeile = k.querySelector(".st-schuld");
      const chipEls = zeile ? [...zeile.querySelectorAll(".kf-chip")] : [];
      const chips = chipEls.map((c) => n(c.innerText));
      return {
        da: true,
        bereit,
        kopf: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
        name: zeile ? n((zeile.querySelector("b") || {}).innerText || "") : null,
        chips,
        schuldwort: chips[0] || null,
        // 23.09.2026 — LE MOT DE LA SCHULDFRAGE SE TRADUIT, SA COULEUR NON.
        // `SchuldZeile` calcule `farbe` AVANT tout tt() : verschuldet = rot,
        // kein_verschulden = gruen, offen = orange (chercher `const farbe =
        // stand.status === "verschuldet"` dans StellungnahmeBereich.jsx).
        // Les trois issues sont donc separees par la seule classe, et c est
        // elle qui tranche ici — le mot ne fait plus que corroborer.
        schuldKlasse: chipEls[0] ? n(chipEls[0].className).replace("kf-chip", "").trim() : null,
        zeile: zeile ? n(zeile.innerText).slice(0, 300) : null,
        boutons: zeile ? [...zeile.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean) : [],
      };
    }, betreff);

    const erst = await bis(affaireLesen, (x) => x.da || x.bereit, 40, 700);
    let lu = erst.lu;
    const vorbedingung = [];

    // 23.09.2026 — ICI L OUBLI COUTAIT LE PLUS CHER. `bereit` etait releve avec
    // un commentaire qui disait exactement le danger (« une SECONDE
    // Stellungnahme a chaque tour, sur un homme reel ») et rien ne l opposait
    // au `if (!lu.da)` d en dessous. Sur un ecran encore en squelette le lot
    // fabriquait une affaire de plus et nommait de nouveau un Mitarbeiter de
    // la campagne. On ne fabrique rien tant que l ecran n a pas parle.
    if (!lu.da && !lu.bereit) {
      return { statut: "BLOCKED", lu,
        grund: `l'ecran « Notation & Stellungnahme » ne s'est pas rendu en ${erst.wartete_s} s (ni section STELLUNGNAHMEN / NOTEN-ÜBERSICHT, le squelette de NotationSkelett tient encore la place) : « aucune affaire » ne se conclut pas la-dessus, et aucune Stellungnahme n'est fabriquee sur un homme reel tant que l'ecran n'a pas parle` };
    }

    /** LES TROIS ISSUES DE LA SCHULDFRAGE, JUGEES PAR LA COULEUR DE LEUR
     *  PASTILLE (le mot passe par tt(), la classe non). Le mot reste accepte
     *  dans les six langues comme second temoin, pour qu'un ecran ancien —
     *  rendu sans la classe — ne fasse pas rougir un lot juste. */
    const istOffen = (x) => String((x && x.schuldKlasse) || "").split(/\s+/).includes("orange")
      || istWort(x && x.schuldwort, "schuld_offen");
    const istVerschuldet = (x) => String((x && x.schuldKlasse) || "").split(/\s+/).includes("rot")
      || istWort(x && x.schuldwort, "verschuldet");

    /** La reprise de la decision — le geste qui rend ses points a l'homme.
     *  `ok` faux dit que le malus EST RESTE. Elle est appelee aussi bien apres
     *  une mesure reussie qu'apres un echec : une sonde qui pose un malus sur
     *  un homme reel ne rend jamais la main sans l'avoir retire, ou sans le
     *  dire en clair. */
    const zuruecknehmen = async () => {
      const jetzt = await affaireLesen();
      if (!jetzt.da) return { ok: false, grund: "l'affaire a disparu de STELLUNGNAHMEN : la reprise n'a plus de porte", lu: jetzt };
      if (istOffen(jetzt)) {
        return { ok: true, noetig: false, grund: "rien a reprendre : la question est deja ouverte", lu: jetzt };
      }
      const wz = await toastWache(page);
      const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, wort: "Entscheidung zurücknehmen" });
      if (!r.ok) return { ok: false, grund: `le bouton « ↺ Entscheidung zurücknehmen » manque sur l'affaire (${r.grund})`, lu: jetzt };
      const b = await frageBeantworten(page, "BE-Lauf 07.10 — Prüfung der Funktion beendet, die Feststellung wird zurückgenommen.",
        { anker: "chefin-schuldfrage · Entscheidung zurücknehmen" });
      if (!b.ok) return { ok: false, grund: `« Entscheidung zur Schuldfrage zurücknehmen? » : ${b.grund}`, lu: jetzt };
      // Deux faits, pas un : le mot revient a « offen » ET le jeton du malus
      // a disparu de la ligne (l'evenement de note a ete retire, pas masque).
      const zurueck = await wirkungAbwarten(page, { marke: wz, lesen: affaireLesen,
        erfuellt: (x) => x.da && istOffen(x)
          && !(x.chips || []).some((c) => /^[-−–]\d/.test(c)) });
      if (!zurueck.ok) {
        return { ok: false, lu: zurueck.lu, toasts: zurueck.toasts, refus: zurueck.refus,
          grund: `la ligne ne revient pas a « Schuldfrage offen » sans jeton negatif (${zurueck.wartete_s} s) · ${wirkungWort(zurueck)}` };
      }
      return { ok: true, noetig: true, lu: zurueck.lu, wartete_s: zurueck.wartete_s };
    };

    // ① L affaire — creee si elle manque, avec UN Mitarbeiter nomme.
    if (!lu.da) {
      if (!await klick(page, "Erfassen", { tag: "button" })) {
        return { statut: "BLOCKED", lu, grund: "le bouton « ＋ Erfassen » est absent de l'en-tete STELLUNGNAHMEN : aucune affaire ne peut etre fabriquee" };
      }
      await warten(900);
      const f = await page.evaluate(({ betreff, baustelle }) => {
        const form = document.querySelector(".st-formular");
        if (!form) return { ok: false, grund: "le formulaire .st-formular ne s'est pas ouvert" };
        const setI = (el, v) => {
          const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const inputs = [...form.querySelectorAll(".fp-form input.inp")];
        if (inputs.length < 2) return { ok: false, grund: "le formulaire ne porte pas ses deux champs (Baustelle, Betreff)" };
        setI(inputs[0], baustelle);
        setI(inputs[1], betreff);
        const ta = form.querySelector(".fp-form textarea.inp");
        if (ta) setI(ta, "BE-Lauf 07.10 — Vorfall zur Prüfung der Schuldfrage.");
        const sel = form.querySelector(".st-verursacher select");
        if (!sel) {
          // Audit lot 1 : la liste est une JosanWahl, choisie hors de cet appel.
          return form.querySelector(".st-verursacher .jw-knopf") ? { ok: true, hauswahl: true }
            : { ok: false, grund: "le selecteur des Mitarbeiter nommes est absent" };
        }
        const opt = [...sel.options].find((x) => x.value);
        if (!opt) return { ok: false, grund: "aucun Mitarbeiter a nommer dans le selecteur" };
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, mitarbeiter: opt.text };
      }, { betreff, baustelle: B01 });
      if (!f.ok) return { statut: "BLOCKED", lu, grund: `fabrication de l'affaire impossible : ${f.grund}` };
      await warten(400);
      // AUDIT DU 08.10.2026 (lot 1) : les Betroffene sont une JosanWahl
      // (StellungnahmeBereich.jsx l.86) dont la valeur reste « » : l option
      // AJOUTE une pastille `.st-chips .team-pill`. Le premier homme est le
      // rang 1 ; le choix se relit sur la PASTILLE.
      if (f.hauswahl) {
        const r = await waehlen(page, null, { innerhalb: ".st-formular .st-verursacher", index: 0 }, 1, { marke: "st-verursacher" });
        const nom = r.gewollt || r.text || null;
        await warten(400);
        const pille = nom ? await page.evaluate((nm) => {
          const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".st-formular .st-chips .team-pill")].some((b) => n2(b.innerText).includes(n2(nm)));
        }, nom) : false;
        if (!pille) return { statut: "BLOCKED", lu, grund: `aucun Mitarbeiter ne se nomme dans l'affaire : ${r.grund || "la pastille ne parait pas"}` };
        f.mitarbeiter = nom;
      }
      const w0 = await toastWache(page);
      if (!await klick(page, "Speichern", { tag: ".st-formular button" })) {
        return { statut: "FAIL", lu: f, grund: "le bouton « Speichern » du formulaire de Stellungnahme est introuvable" };
      }
      const erschien = await wirkungAbwarten(page, { marke: w0, lesen: affaireLesen, erfuellt: (x) => x.da });
      if (!erschien.ok) {
        return { statut: erschien.refus ? "BLOCKED" : "FAIL", lu: { ...erschien.lu, toasts: erschien.toasts },
          grund: `l'affaire « ${betreff} » ne se relit pas dans STELLUNGNAHMEN (${erschien.wartete_s} s) · ${wirkungWort(erschien)}` };
      }
      lu = erschien.lu;
      vorbedingung.push(`Stellungnahme fabriquee a l'ecran, ${f.mitarbeiter} nomme`);
    }

    // ② UN LAUF PRECEDENT A PU LAISSER SA DECISION. L'affaire porte notre
    //    marque : la reprendre, c'est defaire ce que le lot a fabrique, jamais
    //    une decision du monde. Sans cela le geste n'aurait rien a trancher.
    if (!istOffen(lu)) {
      const alt = await zuruecknehmen();
      if (!alt.ok) {
        return { statut: "BLOCKED", lu: { ...lu, ruecknahme: alt },
          grund: `l'affaire du lot porte encore la decision d'un lauf precedent et ne se rouvre pas : ${alt.grund}` };
      }
      if (alt.noetig) vorbedingung.push("decision du lauf precedent reprise (l'affaire porte la marque du lot)");
      lu = alt.lu;
    }
    const standVorher = { schuldwort: lu.schuldwort, klasse: lu.schuldKlasse, chips: lu.chips };

    // ③ « ⚖ Schuldfrage entscheiden » ouvre le champ du motif ; sans motif le
    //    bouton « ⚠ Verschulden festgestellt » RESTE FERME (n°203).
    //
    //    23.09.2026 — LA PORTE DE RETOUR EST CONSTATEE PAR CE CLIC-LA. Elle ne
    //    peut pas etre VUE avant le geste : « ↺ Entscheidung zurücknehmen » n est
    //    rendu que sous `stand.status !== "offen"` (SchuldZeile). Mais les deux
    //    boutons vivent dans le MEME `span.st-schuld-akt` du meme composant, et
    //    le retour n y porte AUCUNE garde de role — sa seule condition est que
    //    la question ne soit plus ouverte. Voir « ⚖ Schuldfrage entscheiden »
    //    prouve donc que la SchuldZeile est montee avec son `onEntscheiden`,
    //    c est-a-dire que le retour naitra a l instant meme ou la decision sera
    //    posee. Si le bouton manque : BLOCKED, et rien n est pose sur l homme.
    const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, wort: "Schuldfrage entscheiden" });
    if (!r.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r }, grund: `le bouton « ⚖ Schuldfrage entscheiden » manque sur l'affaire (${r.grund}) : la porte de retour « ↺ Entscheidung zurücknehmen » nait du meme composant, donc rien ne prouve qu'un Verschulden pose ici pourrait etre repris — aucun point n'est mis sur la note d'un homme` };
    await warten(500);
    const pose = await feldInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, feldSel: ".st-schuld input.inp", wert: begruendung });
    if (!pose.ok) return { statut: "FAIL", lu: { ...lu, champ: pose }, grund: `le champ « Begründung » de la Schuldfrage ne s'est pas ouvert : ${pose.grund}` };
    await warten(300);
    const wv = await toastWache(page);
    const r2 = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, wort: "Verschulden festgestellt" });
    if (!r2.ok) {
      // Le clic n'est pas parti : rien n'a ete pose, rien n'est a reprendre —
      // on le VERIFIE quand meme avant de rendre la main.
      const sauber = await zuruecknehmen();
      return { statut: "FAIL", lu: { ...lu, clic: r2, ruecknahme: sauber },
        grund: `le bouton « ⚠ Verschulden festgestellt » est absent ou ferme alors que le motif est saisi (${r2.grund})` };
    }

    // ④ PREMIERE LECTURE : la pastille de la ligne dit « Verschulden
    //    festgestellt », et le malus du bareme se lit a cote, en rouge.
    // 17.09.2026 — 25 s jugeaient la file, pas l ecran : `schuldEntscheiden`
    // (notation/repository.js) ecrit `state:notation`, RETIRE l ancien malus,
    // pose le neuf, journalise, puis previent. Sous huit profils la suite
    // depasse la minute. On attend l EFFET et la REPONSE, et le refus
    // (« Ohne Begründung kann kein Verschulden festgestellt werden ») se cite.
    const nach = await wirkungAbwarten(page, { marke: wv, lesen: affaireLesen,
      erfuellt: (x) => x.da && istVerschuldet(x) && !istWort(x.schuldwort, "kein_verschulden") });
    const malus = (nach.lu && (nach.lu.chips || []).find((c) => /^[-−–]\d/.test(c))) || null;

    // ⑤ SECONDE LECTURE, ET LA MAISON RENDUE. La reprise est tentee dans les
    //    DEUX cas : un timeout de relecture ne prouve pas que le malus n'a pas
    //    ete ecrit.
    let zurueck = await zuruecknehmen();
    if (!nach.ok && zurueck.noetig === false) {
      // La relecture a echoue et la ligne se dit « offen » : l'ecriture a-t-elle
      // atterri EN RETARD ? On laisse cinq secondes de plus avant de jurer que
      // rien n'est reste sur la note d'un homme.
      await warten(5000);
      zurueck = await zuruecknehmen();
    }

    if (!nach.ok) {
      return { statut: nach.refus ? "BLOCKED" : "FAIL",
        lu: { ...nach.lu, toasts: nach.toasts, ruecknahme: zurueck,
          rueckstand: !zurueck.ok
            ? `⚠ LE MALUS EST RESTE sur la note INTERNE de ${lu.name || "l'homme nomme"} — a reprendre au pupitre par « ↺ Entscheidung zurücknehmen » sur « ${betreff} » : ${zurueck.grund}`
            : (zurueck.noetig
              ? "la decision avait bien ete posee, en retard ; elle a ete reprise et la note est revenue ou elle etait"
              : "aucune decision ne se lit sur la ligne, meme cinq secondes plus tard : rien ne semble avoir ete ecrit sur la note") },
        grund: `la ligne ne relit pas « Verschulden festgestellt » (${nach.wartete_s} s) · ${wirkungWort(nach)}` };
    }
    if (!zurueck.ok) {
      return { statut: "FAIL",
        lu: { affaire: betreff, mitarbeiter: nach.lu.name, schuldwort: nach.lu.schuldwort, malus_chip: malus,
          ruecknahme: zurueck,
          rueckstand: `⚠ LE MALUS ${malus || "du bareme"} EST RESTE sur la note INTERNE de ${nach.lu.name} — a reprendre au pupitre par « ↺ Entscheidung zurücknehmen » sur « ${betreff} »` },
        grund: `la decision se lit bien, mais elle ne se REPREND pas : ${zurueck.grund}` };
    }
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune",
        // La maison est rendue : le malus a ete retire, la note de l'homme est
        // revenue ou elle etait. Reste la Stellungnahme que le lot a FABRIQUEE,
        // marquee, et que le lauf suivant reprendra au lieu d'en creer une
        // seconde.
        rueckstand: `une Stellungnahme « ${betreff} », question ouverte et sans malus, reste dans STELLUNGNAHMEN ; ${nach.lu.name} ne porte aucun point de ce lot`,
        affaire: betreff,
        mitarbeiter: nach.lu.name,
        stand_vorher: standVorher.schuldwort,
        stand_vorher_klasse: standVorher.klasse,
        urteil_1_verschuldet: nach.lu.schuldwort,
        // La classe de la pastille, qui ne passe par aucune traduction :
        // « rot » = Verschulden festgestellt, « orange » = Schuldfrage offen.
        urteil_1_klasse: nach.lu.schuldKlasse,
        malus_chip: malus,
        begruendung_relue: String(nach.lu.zeile || "").includes(begruendung.slice(0, 24)),
        urteil_2_zurueckgenommen: zurueck.lu.schuldwort,
        urteil_2_klasse: zurueck.lu.schuldKlasse,
        chips_nachher: zurueck.lu.chips,
        zeile: zurueck.lu.zeile,
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Notation & Stellungnahme › Note corriger (retirer un point).
  //
  //  `NotenPosten` ne rend son « ✎ Bearbeiten » que pour un role habilite
  //  (darfNoteKorrigieren) ET pour un Mitarbeiter qui porte DEJA des
  //  evenements de note. Le geste POSE donc d abord son propre point (un des
  //  boutons `objektivAktionen` de la carte), puis le REPREND avec son motif.
  //
  //  LE POINT EST POSE SUR UN HOMME REEL — la carte vient de NOTEN-ÜBERSICHT,
  //  qui ne liste que les Mitarbeiter de la campagne. Deux consequences, et
  //  elles commandent tout ce qui suit.
  //
  //  ① ON NE LE NOMME PAS PAR SON TEXTE. Une ligne `.noten-posten-z` s ecrit
  //     {delta} {quelle} {notiz} {jour} (StellungnahmeBereich.jsx l.436-448) :
  //     deux points de meme source poses le meme jour sont TEXTUELLEMENT
  //     IDENTIQUES, et une difference d ensembles rendrait `undefined`. Le
  //     magasin AJOUTE en fin de tableau (`bewertungHinzufuegen` :
  //     `[...S.bewertungEreignisse, neu]`) et `notationFuerMa` conserve cet
  //     ordre : le point que l on vient de poser est LA DERNIERE ligne de la
  //     carte. Le motif et le bouton visent ce MEME noeud — une seule
  //     designation pour les deux gestes, jamais une egalite ici et un prefixe
  //     de vingt-quatre signes la.
  //
  //  ② LA REPRISE EST TENTEE SUR TOUS LES CHEMINS DE SORTIE, y compris les
  //     FAIL et les timeouts : une sonde qui pose un malus sur un homme reel ne
  //     rend jamais la main sans l avoir retire. Quand elle echoue malgre tout,
  //     le rapport NOMME le point reste, en toutes lettres, dans `rueckstand`.
  //
  //  24.09.2026 — CE CORPS EST DEVENU LE « KERN » (`noteKorrekturKern`). En
  //  fin de fichier, `GESTE["chefin-note-korrektur"]` est reassigne a une
  //  enveloppe : quand NOTEN-ÜBERSICHT ne porte aucune carte « ✎ », elle ouvre
  //  la porte par la Schuldfrage du lot, fait jouer ce corps sur la carte ainsi
  //  nee, puis la referme sur tous les chemins.
  //
  //  24.09.2026 (apres le tour 5) — DEUX RETOUCHES, ET SEULEMENT DEUX.
  //   · « ✎ Bearbeiten » se clique par `notenBearbeitenKlicken`
  //     (_noten-karte.mjs) : la carte est designee par son titre DANS
  //     NOTEN-ÜBERSICHT. `knopfInKarte` prenait la premiere `.st-liste
  //     .kf-item` du DOCUMENT qui CONTIENT le nom — c est-a-dire l affaire
  //     « BE-GF2 · Schuldfrage » de STELLUNGNAHMEN, qui nomme M01 et ne porte
  //     aucun NotenPosten (tour 5, un seul essai : « boutons: [] »).
  //   · `kern.ziel` : derriere la porte, l enveloppe nomme l homme qu elle
  //     vient de noter ; le corps ne joue QUE sur sa carte, et ne seme jamais
  //     un point sur un homme de la campagne qui se trouvait deja note.
  // ------------------------------------------------------------
  "chefin-note-korrektur": async (page, o, g, kern = {}) => {
    const ziel = kern.ziel || null;
    const grund = "BE-Lauf 07.10 — Punkt versehentlich gesetzt, wird zurückgenommen.";
    const nav = await ecran(page, o, "PLANUNG", "Notation & Stellungnahme", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Notation & Stellungnahme » inatteignable : ${nav.grund}` };

    // ------------------------------------------------------------
    //  17.09.2026 — LA PORTE AVAIT UN OBJET, ET LE LOT REGARDAIT A COTE.
    //
    //  Le second tour rendait BLOCKED « aucune carte de Mitarbeiter dans
    //  NOTEN-ÜBERSICHT (« Noch keine Bewertungen. ») ». C'est vrai de la LISTE
    //  `.st-liste` : `noten` ne retient que les hommes qui portent DEJA un
    //  evenement de note (StellungnahmeBereich.jsx l.636 — `.filter((x) =>
    //  x.n.gesamt != null || x.n.objektiv != null)`). Mais la maison a une
    //  SECONDE porte, posee le 05.09 pour ce cas exact (S75, meme fichier
    //  l.856-882) : le bloc `.ma-ohne-note`, HORS de `.st-liste`, ou l'on
    //  pioche un Mitarbeiter sans note et ou les MEMES boutons
    //  `objektivAktionen` posent son PREMIER point. Le lot ne cherchait que
    //  dans `.st-liste` : il lisait une porte fermee la ou l'app en ouvre une.
    //
    //  LE LOT SEME DONC LUI-MEME, ET IL SEME EXACTEMENT CE QU'IL REPREND. Le
    //  premier point devient le point a retirer ; une fois retire, l'homme
    //  retourne dans `ohneNote` et sa carte quitte la liste — la maison est
    //  rendue telle quelle. Rien du monde n'est touche : le point est celui du
    //  lot, la reprise est tentee sur TOUS les chemins de sortie, et ce qui
    //  resterait est nomme en toutes lettres dans `rueckstand`.
    // ------------------------------------------------------------
    // La lecture vit dans `_noten-karte.mjs` : elle s execute dans la page,
    // ne reference rien hors d elle-meme, et le banc la joue contre l ecran
    // exact du tour 5. `ziel` = l homme que la porte a note, ou null.
    const uebersichtLesen = () => page.evaluate(notenUebersichtLesen, ziel);

    // Derriere la porte (`ziel`), c est la carte de CET homme qu on attend :
    // la porte du premier point ne conclut rien pour lui.
    const ueber = await bis(uebersichtLesen, (x) => x.bereit && (x.da || (!ziel && x.saat && x.saat.da)), 40, 700);
    const karte = ueber.lu;
    if (!karte.bereit) {
      return { statut: "BLOCKED", lu: karte,
        grund: `la porte de correction n'a aucun objet : ${karte.grund} (40 s accordees${karte.skelett ? ", le squelette de chargement est encore la" : ""})` };
    }
    if (ziel && !karte.da) {
      return { statut: "BLOCKED", lu: { karte, ziel, rueckstand: "aucun : la fiche n'a rien pose" },
        grund: `la carte que la porte vient d'ouvrir (${ziel}) ne se lit pas dans NOTEN-ÜBERSICHT avec ses boutons de notation (${ueber.wartete_s} s) : la fiche ne se joue que sur elle, et ne seme rien sur un autre homme` };
    }
    // Audit lot 1 : sur la JosanWahl le compte est inconnu (null) ; la liste
    // vide se constate alors au choix lui-meme (rang 1 absent de la feuille).
    if (!karte.da && !(karte.saat && karte.saat.da && (karte.saat.anzahl > 0 || karte.saat.anzahl === null))) {
      return { statut: "BLOCKED", lu: karte,
        grund: "NOTEN-ÜBERSICHT ne porte NI carte notee NI la porte du premier point : la liste est vide (« Noch keine Bewertungen. ») et le bloc `.ma-ohne-note` (StellungnahmeBereich.jsx, chercher `ohneNote.length > 0` et `Mitarbeiter auswählen`) n'offre aucun Mitarbeiter a choisir. Precondition a fabriquer par le pupitre : au moins un Mitarbeiter dans les Stammdaten" };
    }
    let marke = karte.name;
    /** Le mot du point que CE lot a seme, quand il a fallu semer. Il vaut
     *  `null` des que la carte existait deja : le lot pose alors son point par
     *  les boutons de la carte, comme avant. */
    let saatWort = null;

    const postenLesen = () => page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === marke);
      if (!k) return { da: false };
      const zeilen = [...k.querySelectorAll(".noten-posten-z")].map((z) => n(z.innerText));
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
      return {
        da: true,
        offen: !!k.querySelector(".noten-posten-z"),
        anzahl: zeilen.length,
        // La DERNIERE ligne est celle que le magasin vient d'ajouter : c'est
        // elle, et son rang, qui designent le point — jamais son texte.
        letzte: zeilen.length ? zeilen[zeilen.length - 1] : null,
        zeilen: zeilen.slice(0, 20),
        bearbeiten: n((k.querySelector(".noten-posten .linkbtn") || {}).innerText || "") || null,
        kopf_chips: chips,
      };
    }, marke);

    // ⓪ LA SEMENCE, quand la liste est vide : le PREMIER point d'un homme,
    //    par la porte que la maison a posee pour cela. C'est ce point-la que
    //    le geste de la fiche reprendra — rien d'autre n'est touche.
    const vorbedingung = [];
    if (!karte.da) {
      // ============================================================
      //  23.09.2026 — ON NE SEME PLUS SANS AVOIR VU LA PORTE DE RETOUR.
      //
      //  Le chemin de la carte deja notee CONSTATE sa porte avant de poser
      //  quoi que ce soit : il clique « ✎ Bearbeiten » d abord, et rend
      //  BLOCKED si le lien manque. Le chemin de la SEMENCE ne constatait
      //  rien du tout — et les deux portes ne sont pas gardees pareil : le
      //  bloc `.ma-ohne-note` s ouvre pour n importe quel profil qui voit
      //  l ecran, tandis que « ✎ Bearbeiten » ne nait que sous
      //  `darfNoteKorrigieren(drole)`. Un profil sans ce droit pouvait donc
      //  semer le PREMIER point de la note d un homme reel et n avoir
      //  ensuite AUCUN geste pour le retirer : le rapport le disait, mais le
      //  point restait — sur un homme de la campagne, pas sur un objet du lot.
      //
      //  Quand aucune carte de la section ne montre « ✎ Bearbeiten », rien ne
      //  prouve que ce profil sache reprendre : on ne seme pas, et le verdict
      //  nomme la porte manquante (ordre du 13.09 ; regle « aucun geste sans
      //  porte de retour constatee AVANT »).
      // ============================================================
      if (!karte.korrekturTor) {
        return { statut: "BLOCKED", lu: { karte, rueckstand: "aucun : rien n'a ete pose sur la note de personne" },
          grund: "la porte de retour n'est visible NULLE PART dans NOTEN-ÜBERSICHT : aucune carte ne porte « ✎ Bearbeiten » (NotenPosten, rendu sous `darfNoteKorrigieren(drole)`), et le bloc du premier point (.ma-ohne-note) s'ouvre pour tout le monde sans rien prouver. Semer le PREMIER point d'un Mitarbeiter de la campagne sans savoir le retirer laisserait un malus sur la note interne d'un homme reel. Precondition a fabriquer par le pupitre : au moins un Mitarbeiter DEJA note (sa carte rendra « ✎ Bearbeiten » et prouvera le droit), ou le droit de correction rendu a ce profil" };
      }
      // AUDIT DU 08.10.2026 (lot 1) : le choix est une JosanWahl
      // (StellungnahmeBereich.jsx l.879) : rang 0 « Mitarbeiter auswählen … »,
      // le premier homme sans note au rang 1, relu sur le bouton.
      const gewaehlt = await (async () => {
        const r = await waehlen(page, null, { innerhalb: ".ma-ohne-note", index: 0 }, 1, { marke: "ma-ohne-note" });
        return r.ok ? { ok: true, name: r.text, art: r.art }
          : { ok: false, grund: `le selecteur « Mitarbeiter auswählen … » de la porte du premier point ne rend aucun homme : ${r.grund}` };
      })();
      if (!gewaehlt.ok) {
        return { statut: "BLOCKED", lu: { karte, gewaehlt }, grund: `le point a reprendre ne peut pas etre seme : ${gewaehlt.grund}` };
      }
      await warten(600);
      const ws = await toastWache(page);
      const saat = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const tor = document.querySelector(".ma-ohne-note");
        // Audit lot 1 : le bouton de la liste de la maison vit dans la meme
        // rangee ; il n est pas un bouton de notation.
        const b = tor && [...tor.querySelectorAll(".kf-lt-akt.st-akt button:not(.jw-knopf)")]
          .filter((x) => !x.disabled && x.getBoundingClientRect().width > 0)[0];
        if (!b) return { ok: false, grund: "les boutons de notation de la porte restent fermes alors qu'un Mitarbeiter est choisi (`disabled={!ersterMa}`)" };
        const wort = n(b.innerText);
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, wort };
      });
      if (!saat.ok) {
        return { statut: "BLOCKED", lu: { karte, gewaehlt, saat }, grund: `le point a reprendre ne peut pas etre seme : ${saat.grund}` };
      }
      marke = gewaehlt.name;
      saatWort = saat.wort;
      // La carte de l'homme doit APPARAITRE : c'est la preuve que le point est
      // ecrit, et c'est elle qui porte la porte de correction.
      const kam = await wirkungAbwarten(page, { marke: ws, lesen: postenLesen, erfuellt: (x) => x.da });
      if (!kam.ok) {
        return { statut: kam.refus ? "BLOCKED" : "FAIL",
          lu: { mitarbeiter: marke, saat, toasts: kam.toasts,
            rueckstand: `⚠ un point « ${saatWort} » a PEUT-ETRE ete pose sur la note INTERNE de ${marke} sans que sa carte apparaisse — a verifier au pupitre dans NOTEN-ÜBERSICHT › ✎ Bearbeiten` },
          grund: `le premier point pose par la porte « ☆ Noch keine Bewertungen. » ne fait pas apparaitre la carte de ${marke} (${kam.wartete_s} s) · ${wirkungWort(kam)}` };
      }
      vorbedingung.push(`premier point « ${saatWort} » seme sur ${marke} par la porte S75 (.ma-ohne-note) — c'est LUI que le geste reprend`);
    }

    /** Ce que le pupitre doit savoir quand on sort AVANT d'avoir pu reprendre
     *  le point seme : la porte de retour n'est visible qu'une fois l'homme
     *  note, on ne peut donc pas la verifier avant de semer — mais on ne se
     *  tait jamais sur ce qui reste.
     *
     *  23.09.2026 — IL ETAIT DECLARE APRES LA PREMIERE SORTIE QUI EN AVAIT
     *  BESOIN. Le `return` de « la carte a disparu » juste dessous ne portait
     *  aucun `rueckstand` : quand le lot venait de SEMER un point sur un homme
     *  reel et que sa carte s evanouissait, le rapport se taisait sur le point
     *  reste. Le mot est desormais disponible AVANT cette sortie. */
    const saatRueckstand = () => (saatWort
      ? `⚠ LE POINT SEME « ${saatWort} » EST RESTE sur la note INTERNE de ${marke} — a reprendre au pupitre dans NOTEN-ÜBERSICHT › ✎ Bearbeiten › ↺ Zurücknehmen`
      : "aucun : le lot n'a rien seme");

    // ① Ouvrir la liste des points telle qu'elle est AVANT le geste.
    let avant = await postenLesen();
    if (!avant.da) {
      return { statut: "FAIL", lu: { marke, rueckstand: saatRueckstand() },
        grund: "la carte du Mitarbeiter a disparu entre la reconnaissance et la lecture" };
    }
    if (!avant.offen) {
      // 24.09.2026 (tour 5, 02:30 UTC) — `avant.bearbeiten` disait
      // « ✎ Bearbeiten (1) » et le clic rendait « bouton absent ou desactive »
      // (boutons: []). CE QUI A ETE MESURE, ET CE QUI NE L A PAS ETE : la
      // boucle de dix essais ci-dessous n existait pas encore a cette
      // heure-la (97952b08, 04:08 UTC), le tour 5 n a donc essaye QU UNE
      // fois ; les dix essais n ont jamais tourne.
      // Ce n etait pas une course de rendu, et dix essais n y auraient rien
      // change : `knopfInKarte` prend la premiere `.st-liste .kf-item` du
      // DOCUMENT dont le texte CONTIENT le nom — une designation
      // DETERMINISTE —, et l affaire « BE-GF2 · Schuldfrage »
      // (STELLUNGNAHMEN, rendue AVANT NOTEN-ÜBERSICHT) nomme l homme dans sa
      // SchuldZeile sans porter aucun NotenPosten. Tant que la porte est
      // ouverte, c est donc TOUJOURS elle que le find trouve.
      // `notenBearbeitenKlicken` designe la carte comme `postenLesen` et
      // comme la reprise : titre EGAL au nom, DANS NOTEN-ÜBERSICHT. Les dix
      // essais restent pour une carte qui vient de naitre et dont la mise en
      // page n est pas encore stabilisee.
      let r = { ok: false, grund: "pas encore essaye" };
      for (let essai = 0; essai < 10 && !r.ok; essai++) {
        if (essai) await warten(500);
        r = await page.evaluate(notenBearbeitenKlicken, marke);
      }
      if (!r.ok) {
        return { statut: "BLOCKED", lu: { marke, avant, clic: r, rueckstand: saatRueckstand() },
          grund: `la carte de ${marke} dans NOTEN-ÜBERSICHT n'offre pas « ✎ Bearbeiten » cliquable (NotenPosten, rendu sous darfNoteKorrigieren) : ${r.grund}` };
      }
      const auf = await bis(postenLesen, (x) => x.da && x.offen, 10);
      if (!auf.ok) {
        return { statut: "FAIL", lu: { ...auf.lu, rueckstand: saatRueckstand() },
          grund: "« ✎ Bearbeiten » ne deplie aucune ligne de points (.noten-posten-z)" };
      }
      avant = auf.lu;
    }
    const kopfVorher = avant.kopf_chips;
    // LE COMPTE D'AVANT NOTRE POINT. Zero quand c'est nous qui avons seme le
    // PREMIER point de cet homme : il n'etait alors meme pas dans la liste, et
    // reprendre ce point-la l'y fait disparaitre a nouveau.
    const vorherAnzahl = saatWort ? 0 : avant.anzahl;

    /** LA REPRISE DU POINT — le geste que la fiche nomme, et le seul chemin par
     *  lequel la note de l'homme revient ou elle etait.
     *
     *  Elle vise LA DERNIERE ligne de la carte, une seule fois, pour le motif
     *  comme pour le bouton : deux designations differentes choisiraient deux
     *  lignes des que deux points se ressemblent. Elle est idempotente — appelee
     *  une seconde fois alors que le compte est revenu a celui d'avant, elle ne
     *  touche a rien et le dit (`noetig: false`). */
    const zuruecknehmen = async () => {
      const jetzt = await postenLesen();
      if (!jetzt.da) {
        // La carte QUITTE la liste des que l'homme ne porte plus aucun point
        // (StellungnahmeBereich.jsx l.636, le filtre `n.gesamt != null`) :
        // quand c'est a ZERO que le compte devait revenir, cette disparition
        // EST le monde rendu tel quel, pas une carte perdue.
        if (vorherAnzahl === 0) {
          return { ok: true, noetig: false, lu: jetzt,
            grund: "rien a reprendre : l'homme ne porte plus aucun poste et sa carte a quitte NOTEN-ÜBERSICHT" };
        }
        return { ok: false, grund: `la carte de ${marke} a disparu de NOTEN-ÜBERSICHT`, lu: jetzt };
      }
      if (jetzt.anzahl <= vorherAnzahl) {
        return { ok: true, noetig: false, grund: "rien a reprendre : le compte des postes est celui d'avant le geste", lu: jetzt };
      }
      const zeile = jetzt.letzte;
      // Le motif est DEVANT le geste : le bouton « ↺ Zurücknehmen » de la ligne
      // reste ferme tant qu'il manque (`disabled={!clean(grund[e.id])}`).
      const motif = await page.evaluate(({ marke: m, zeile: z, grund: gr }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === m);
        const zeilen = k ? [...k.querySelectorAll(".noten-posten-z")] : [];
        const el = zeilen.length ? zeilen[zeilen.length - 1] : null;
        if (!el) return { ok: false, grund: "la carte ne deplie plus aucune ligne de points (.noten-posten-z)" };
        if (n(el.innerText) !== z) return { ok: false, grund: `la derniere ligne n'est plus celle du point pose (« ${n(el.innerText).slice(0, 60)} » au lieu de « ${String(z).slice(0, 60)} »)` };
        const feldEl = el.querySelector("input.inp");
        if (!feldEl) return { ok: false, grund: "la ligne ne porte pas son champ « Begründung »" };
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(feldEl, String(gr));
        feldEl.dispatchEvent(new Event("input", { bubbles: true }));
        feldEl.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, { marke, zeile, grund });
      if (!motif.ok) return { ok: false, grund: motif.grund, zeile, lu: jetzt };
      await warten(400);

      const klick2 = await page.evaluate(({ marke: m, zeile: z }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === m);
        const zeilen = k ? [...k.querySelectorAll(".noten-posten-z")] : [];
        const el = zeilen.length ? zeilen[zeilen.length - 1] : null;
        if (!el) return { ok: false, grund: "la ligne du point a disparu entre le motif et le clic" };
        // MEME designation qu'a la ligne du motif : egalite exacte sur le meme
        // rang. Le texte d'une ligne ne bouge pas quand on remplit son champ
        // (`notiz` vient du magasin, pas de l'input).
        if (n(el.innerText) !== z) {
          return { ok: false, grund: `la derniere ligne a change entre le motif et le clic (« ${n(el.innerText).slice(0, 60)} »)` };
        }
        // On vise la FEUILLE : le bouton lui-meme, jamais son emballage.
        const b = [...el.querySelectorAll("button")].find((x) => /zur[üu]cknehmen/i.test(n(x.innerText)));
        if (!b) return { ok: false, grund: "la ligne ne porte aucun bouton « ↺ Zurücknehmen »" };
        if (b.disabled) return { ok: false, grund: "le bouton « ↺ Zurücknehmen » reste ferme alors que le motif vient d'etre saisi (le champ n'a pas ete pris ?)" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, wort: n(b.innerText) };
      }, { marke, zeile });
      if (!klick2.ok) return { ok: false, grund: klick2.grund, zeile, lu: jetzt };

      const wr = await toastWache(page);
      const b = await frageBeantworten(page, null, { anker: "chefin-note-korrektur · Notenpunkt zurücknehmen" });
      if (!b.ok) return { ok: false, grund: `« Notenpunkt zurücknehmen? » : ${b.grund}`, zeile, boite: b.boite, lu: jetzt };

      // 17.09.2026 — 25 s jugeaient la file. `bewertungLoeschen` ecrit
      // `state:notation` puis sa ligne de Verlauf ; le refus de la porte
      // (« Ohne Begründung kann kein Notenpunkt zurückgenommen werden »,
      // notation/logic.js:557) se cite au lieu d'etre lu comme un silence.
      const zurueck = await wirkungAbwarten(page, { marke: wr, lesen: postenLesen,
        erfuellt: (x) => (!x.da && vorherAnzahl === 0) || (x.da && x.anzahl === vorherAnzahl) });
      if (!zurueck.ok) {
        return { ok: false, zeile, lu: zurueck.lu, toasts: zurueck.toasts, refus: zurueck.refus,
          grund: `le compte des postes de ${marke} ne revient pas a ${vorherAnzahl} (${zurueck.wartete_s} s) · ${wirkungWort(zurueck)}` };
      }
      return { ok: true, noetig: true, zeile, lu: zurueck.lu, wartete_s: zurueck.wartete_s };
    };

    /** Le mot qui dit au pupitre ce qu'il reste a faire, quel que soit le
     *  verdict — jamais un silence. */
    const rueckstandWort = (r) => {
      if (!r.ok) {
        return `⚠ LE POINT « ${r.zeile || "pose par la sonde"} » EST RESTE sur la note INTERNE de ${marke}`
          + ` — a reprendre au pupitre dans NOTEN-ÜBERSICHT › ✎ Bearbeiten › ↺ Zurücknehmen : ${r.grund}`;
      }
      return r.noetig === false
        ? `aucun : la carte de ${marke} ne porte aucun poste de plus qu'avant le geste`
        : `aucun : le point pose sur ${marke} a ete repris et le compte est revenu a ${vorherAnzahl}`;
    };

    // ② Poser NOTRE point — le dernier bouton de notation de la carte.
    //    Quand le lot a du SEMER le premier point de cet homme, ce point-la
    //    EST deja le point a reprendre : on ne double pas la sanction.
    const wp = saatWort ? null : await toastWache(page);
    const setzen = saatWort
      ? { ok: true, wort: saatWort, wie: "porte du premier point (.ma-ohne-note, S75)" }
      : await page.evaluate((marke) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === marke);
        const b = k && [...k.querySelectorAll(".kf-lt-akt.st-akt button")].filter((x) => !x.disabled && x.getBoundingClientRect().width > 0)[0];
        if (!b) return { ok: false, grund: "aucun bouton de notation (objektivAktionen) sur la carte" };
        const wort = n(b.innerText);
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, wort };
      }, marke);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { marke, avant, setzen }, grund: `le point a reprendre ne peut pas etre pose : ${setzen.grund}` };

    // A PARTIR D'ICI, UN POINT PEUT EXISTER SUR LA NOTE D'UN HOMME REEL :
    // aucun chemin de sortie ne rend la main sans avoir tente la reprise.
    const gesetzt = saatWort
      ? { ok: avant.anzahl === vorherAnzahl + 1, lu: avant, toasts: [], refus: null, wartete_s: 0 }
      : await wirkungAbwarten(page, { marke: wp, lesen: postenLesen,
        erfuellt: (x) => x.da && x.anzahl === vorherAnzahl + 1 });
    if (!gesetzt.ok) {
      // Un timeout de relecture ne prouve pas que rien n'a ete ecrit : on
      // tente la reprise avant de rendre le FAIL, et on laisse cinq secondes de
      // plus a une ecriture en retard avant de jurer que rien n'est reste.
      let notfall = await zuruecknehmen();
      if (notfall.noetig === false) {
        await warten(5000);
        notfall = await zuruecknehmen();
      }
      return { statut: gesetzt.refus ? "BLOCKED" : "FAIL",
        lu: { marke, avant, danach: gesetzt.lu, toasts: gesetzt.toasts, ruecknahme: notfall, rueckstand: rueckstandWort(notfall) },
        grund: `le point « ${setzen.wort} » ne se relit pas comme UN poste de plus dans la carte de ${marke} (${vorherAnzahl} avant, ${gesetzt.lu && gesetzt.lu.anzahl} apres, ${gesetzt.wartete_s} s) · ${wirkungWort(gesetzt)}` };
    }
    const neueZeile = gesetzt.lu.letzte;

    // ③ + ④ LE GESTE MESURE : motif, bouton, question, puis relecture du
    //    compte. C'est la fonction de la fiche, et c'est aussi ce qui rend la
    //    maison — les deux ne font qu'un.
    let ruecknahme = await zuruecknehmen();
    if (ruecknahme.ok && ruecknahme.noetig === false) {
      // Le poste a disparu sans que le geste ait ete joue : rien n'a ete
      // mesure, et un PASS ici serait le verdict qui ne mesure rien.
      return { statut: "FAIL",
        lu: { marke, avant, gesetzt: gesetzt.lu, neueZeile, danach: ruecknahme.lu,
          rueckstand: `aucun : le compte des postes de ${marke} est revenu a ${vorherAnzahl} de lui-meme` },
        grund: "le point pose a quitte la carte AVANT que « ↺ Zurücknehmen » ne soit clique : la fonction de la fiche n'a pas ete jouee" };
    }
    if (!ruecknahme.ok) {
      // Un second essai, parce qu'un echec ici laisse un malus sur un homme.
      const zweiter = await zuruecknehmen();
      if (!zweiter.ok) {
        return { statut: "FAIL",
          lu: { marke, avant, gesetzt: gesetzt.lu, neueZeile,
            erster_versuch: ruecknahme.grund, zweiter_versuch: zweiter,
            rueckstand: rueckstandWort(zweiter) },
          grund: `la reprise du point ne se relit pas a l'ecran, deux essais : ${ruecknahme.grund}` };
      }
      ruecknahme = { ...zweiter, zweiterVersuch: true, ersterGrund: ruecknahme.grund };
    }

    return {
      statut: "PASS",
      lu: {
        vorbedingung: [...vorbedingung, `point « ${setzen.wort} » pose a l'ecran pour avoir quelque chose a reprendre`].join(" ; "),
        rueckstand: saatWort
          ? `aucun : le point seme a ete repris et ${marke} a quitte NOTEN-ÜBERSICHT — il ne porte aucun point de ce lot`
          : "aucun : le point pose a ete repris, le compte des postes est celui d'avant le geste",
        mitarbeiter: marke,
        gesaet: !!saatWort,
        posten_vorher: vorherAnzahl,
        posten_nach_setzen: gesetzt.lu.anzahl,
        posten_nach_ruecknahme: ruecknahme.lu.da === false ? 0 : ruecknahme.lu.anzahl,
        zurueckgenommene_zeile: neueZeile,
        zweiter_versuch: !!ruecknahme.zweiterVersuch,
        note_chips_vorher: kopfVorher,
        // La carte peut avoir QUITTE la liste (l'homme ne porte plus rien) :
        // on ne lit pas des pastilles sur une carte absente.
        note_chips_nachher: (ruecknahme.lu && ruecknahme.lu.kopf_chips) || "carte partie (plus aucun poste)",
        wartete_s: ruecknahme.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Anträge › Vorschuss genehmigen / ablehnen.
  //
  //  `kannBearbeiten(chefin,"vorschuss")` est vrai : la carte porte ses
  //  boutons tant que le statut est beantragt / pruefung / rueckfrage.
  //
  //  UN BOUTON FERME N EST PAS UN BOUTON ABSENT. « ✓ Genehmigen » porte
  //  `disabled={!dateiGeprueft}` et `dateiGeprueft` part de `!a.dateiId`
  //  (SonstigeAntraegeBereich.jsx l.37 et l.192) : une demande accompagnee d un
  //  justificatif a son bouton ferme tant que la piece n est pas ouverte. La
  //  recette lit donc DEUX faits distincts — `hatGenehmigen` (presence) et
  //  `genehmigenFrei` (ouvert) — et ouvre la piece (`.antrag-upload-pruefung
  //  .linkbtn`) avant de declarer une carte indecidable.
  //
  //  ON NE ROUVRE AUCUNE DECISION DU MONDE, ET IL N Y A PLUS DE BRANCHE POUR LE
  //  FAIRE. `zurueckziehbar` (l.108) vaut pour « genehmigt » AUTANT que pour
  //  « abgelehnt » : rouvrir puis accorder retournerait le refus prononce sur un
  //  homme reel, ferait naitre une `abzugFaelligkeit` et une coupe au salaire du
  //  15 que l oracle du monde ne porte pas — et le `notiz` de la carte, garde
  //  entre les deux rendus, ecrirait le motif de la reouverture dans la
  //  `bearbeitungNotiz` de l Antrag. Quand aucune demande n est decidable :
  //  BLOCKED, en nommant ce qui manque.
  //
  //  L IDENTITE DE LA CARTE SE COMPTE, ELLE NE SE DEVINE PAS. En-tete (type +
  //  homme), jeton du montant et jour de depot (« 📅 », l.153) peuvent se
  //  repeter sur quatorze jours : on releve donc AVANT le geste le NOMBRE de
  //  cartes identiques deja « genehmigt », et on exige ce nombre PLUS UN apres.
  //  Un `some()` seul rendrait vert sur la demande du voisin.
  // ------------------------------------------------------------
  "chefin-vorschuss": async (page, o, g) => {
    const nav = await ecran(page, o, "KOMMUNIKATION", "Anträge", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Anträge » (antr) inatteignable : ${nav.grund}` };

    const kartenLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nb = (s) => n(s).toLowerCase();
      return [...document.querySelectorAll(".kf-item")]
        .filter((k) => /Vorschuss/i.test(n((k.querySelector(".kf-item-t") || {}).innerText || "")))
        .map((k, i) => {
          const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
          const sichtbar = [...k.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0);
          const gen = sichtbar.find((b) => nb(b.innerText).includes("genehmigen"));
          return {
            i,
            kopf: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
            // Le jour de DEPOT (« 📅 », `.kf-item-z`) entre dans l'identite : le
            // meme homme porte plusieurs Vorschüsse du meme montant.
            stempel: [...k.querySelectorAll(".kf-item-z span")]
              .map((s) => n(s.innerText)).find((t) => t.startsWith("📅")) || null,
            status: chips.length ? chips[chips.length - 1] : null,
            betrag: chips.length > 1 ? chips[0] : null,
            boutons: sichtbar.filter((b) => !b.disabled).map((b) => n(b.innerText)),
            // PRESENCE et OUVERTURE sont deux faits : « ✓ Genehmigen » existe
            // mais reste ferme tant que le justificatif n'a pas ete ouvert.
            hatGenehmigen: !!gen,
            genehmigenFrei: !!gen && !gen.disabled,
            belegKnopf: !!k.querySelector(".antrag-upload-pruefung .linkbtn"),
            belegZuOeffnen: /Vor der Entscheidung öffnen/i.test(n(k.innerText)),
            // 23.09.2026 — LA MARQUE DU LOT SE RELIT ICI. `bearbeitungNotiz`
            // est rendue « 📝 <texte> — <role> » dans une `.kf-item-g`
            // (SonstigeAntraegeBereich.jsx, juste avant .antrag-timeline) :
            // c'est le seul champ durable qu'un decideur ecrit sur la carte,
            // et donc la seule facon de reconnaitre NOTRE accord d'hier.
            notiz: [...k.querySelectorAll(".kf-item-g")].map((x) => n(x.innerText)).find((t) => t.startsWith("📝")) || null,
            texte: n(k.innerText).slice(0, 200),
          };
        });
    });

    // La notice que la chefin ecrit AVANT d'accorder : c'est elle qui rend
    // cette recette rejouable sur de l'argent (voir ⓪ juste dessous).
    const notiz = `${MARKE} · BE-Lauf 07.10 — Vorschuss genehmigt zur Prüfung der Funktion.`;

    let alle = await kartenLesen();
    if (!alle.length) {
      return { statut: "BLOCKED", lu: { karten: 0 },
        grund: "aucune carte « Vorschuss » sur l'ecran Anträge au 07.10 : la fonction n'a rien a trancher. Un Vorschuss se depose sous le compte d'un Mitarbeiter (rz-ma-vorschuss) — hors de portee de la Geschaeftsfuehrung" };
    }

    // ⓪ 23.09.2026 — REJOUER NE CONSOMME PAS UN SECOND VORSCHUSS (lecon E).
    //    Les deux soeurs du Kraftstoff ont recu ce garde-fou le 17.09 ; celle-ci
    //    ne l'a jamais eu, alors qu'elle deplace PLUS d'argent : un Vorschuss
    //    accorde fait naitre une `abzugFaelligkeit` et une coupe au salaire.
    //    Chaque tour en accordait donc un de plus, pris au monde. On relit
    //    desormais l'accord de ce lot et on rend PASS dessus.
    const ausTourVorher = alle.find((k) => String(k.notiz || "").includes(MARKE)
      && istWort(k.status, "genehmigt"));
    if (ausTourVorher) {
      return {
        statut: "PASS",
        lu: {
          ausTourVorher: true,
          vorbedingung: "aucune : l'accord de ce lot existait deja, pose a un tour precedent",
          rueckstand: `l'accord « ${ausTourVorher.kopf} · ${ausTourVorher.stempel} » du lot reste « genehmigt » — il n'est PAS repose`,
          karte: [ausTourVorher.kopf, ausTourVorher.betrag, ausTourVorher.stempel].filter(Boolean).join(" · "),
          status_nachher: ausTourVorher.status,
          betrag_chip: ausTourVorher.betrag,
          notiz_relue: ausTourVorher.notiz,
        },
      };
    }

    // ① LE JUSTIFICATIF S'OUVRE AVANT LA DECISION. Sans ce clic, « ✓ Genehmigen »
    //    reste ferme et une demande parfaitement decidable serait lue comme
    //    indecidable. Ouvrir une piece ne change rien au monde : on la lit.
    const vorbedingung = [];
    const zuOeffnen = alle.filter((k) => k.hatGenehmigen && !k.genehmigenFrei && k.belegKnopf);
    for (const k of zuOeffnen) {
      const m = [k.kopf, k.betrag, k.stempel].filter(Boolean);
      const clic = await page.evaluate((m2) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const c = [...document.querySelectorAll(".kf-item")].find((x) => m2.every((t) => n(x.innerText).includes(t)));
        const b = c && c.querySelector(".antrag-upload-pruefung .linkbtn");
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, m);
      if (!clic) continue;
      await warten(1200);
      await page.keyboard.press("Escape").catch(() => {});
      await warten(300);
      vorbedingung.push(`justificatif ouvert avant la decision (${k.kopf})`);
    }
    if (zuOeffnen.length) {
      await warten(500);
      alle = await kartenLesen();
    }

    const ziel = alle.find((k) => k.genehmigenFrei);
    if (!ziel) {
      const gefangen = alle.filter((k) => k.hatGenehmigen && !k.genehmigenFrei);
      return { statut: "BLOCKED", lu: { karten: alle },
        grund: gefangen.length
          ? `${gefangen.length} carte(s) Vorschuss portent « ✓ Genehmigen » ENCORE FERME apres l'ouverture du justificatif (« Vor der Entscheidung öffnen » toujours affiche ?) : la decision ne peut pas etre prise a l'ecran`
          : "aucune carte Vorschuss n'est decidable au 07.10 (aucune au statut beantragt / in Prüfung / Rückfrage). La recette NE ROUVRE PAS une decision deja prise : `zurueckziehbar` couvre le refus autant que l'accord, et rouvrir puis accorder retournerait le refus prononce sur un homme reel — une `abzugFaelligkeit` naitrait et la Lohnbuchhaltung verrait au 15 une coupe que l'oracle ne prevoit pas. Precondition a fabriquer par le pupitre : un Vorschuss depose sous un compte Mitarbeiter (rz-ma-vorschuss)" };
    }

    // ② L'identite se COMPTE : trois faits stables, et le nombre de cartes
    //    identiques deja « genehmigt » avant le geste.
    const marke = [ziel.kopf, ziel.betrag, ziel.stempel].filter(Boolean);
    const gleiche = (k) => k.kopf === ziel.kopf && k.betrag === ziel.betrag && k.stempel === ziel.stempel;
    const istGenehmigt = (k) => istWort(k.status, "genehmigt");
    const genehmigtVorher = alle.filter((k) => gleiche(k) && istGenehmigt(k)).length;
    const vorher = ziel;

    // La notice AVANT le geste : `wrap("genehmigt")` emporte l'etat `notiz` du
    // composant dans `bearbeitungNotiz`, et la carte tranchee la relit en clair
    // (« 📝 … »). Sans elle, le tour suivant ne reconnaitrait pas son propre
    // accord et en poserait un second sur un autre homme.
    const poseNotiz = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-akt textarea.inp.ta", wert: notiz });
    if (!poseNotiz.ok) {
      return { statut: "FAIL", lu: { vorher, champ: poseNotiz },
        grund: `le champ « Notiz (Dokumentation) » de la carte decidable est introuvable (${poseNotiz.grund}) : sans lui l'accord ne porterait aucune marque et le lot en reposerait un a chaque tour` };
    }
    await warten(300);

    const wg = await toastWache(page);
    const r = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Genehmigen" });
    if (!r.ok) return { statut: "FAIL", lu: { vorher, clic: r }, grund: `le bouton « ✓ Genehmigen » manque sur la carte (${r.grund})` };
    const b = await frageBeantworten(page, null, { anker: "chefin-vorschuss · Antrag genehmigen" });
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Diesen Antrag genehmigen? » : ${b.grund}` };

    // Meme regle que partout depuis le 17.09 : on ecoute la porte pendant
    // qu'on relit la carte, au lieu de chercher un toast mort apres 30 s.
    const nach = await wirkungAbwarten(page, { marke: wg, lesen: kartenLesen,
      // DEUX faits, pas un : le compte des cartes identiques « genehmigt »
      // augmente, ET l'une d'elles relit la marque du lot dans sa notice. Le
      // compte seul pouvait monter par la decision d'un autre profil qui
      // travaille en meme temps sur le meme ecran.
      erfuellt: (l) => l.filter((k) => gleiche(k) && istGenehmigt(k)).length > genehmigtVorher
        && l.some((k) => gleiche(k) && istGenehmigt(k) && String(k.notiz || "").includes(MARKE)) });
    if (!nach.ok) {
      return { statut: nach.refus ? "BLOCKED" : "FAIL",
        lu: { vorher, genehmigt_vorher: genehmigtVorher, danach: (nach.lu || []).filter(gleiche), toasts: nach.toasts, refus: nach.refus },
        grund: `le nombre de cartes « ${marke.join(" · ")} » au statut « genehmigt » n'a pas augmente (${genehmigtVorher} avant, autant apres, ${nach.wartete_s} s) · ${wirkungWort(nach)}` };
    }
    const karten = nach.lu.filter(gleiche);
    const karte = karten.find((k) => istGenehmigt(k) && String(k.notiz || "").includes(MARKE))
      || karten.find(istGenehmigt) || karten[0];
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : la demande etait ouverte et decidable",
        // On ne dit plus « aucun » : l'accord RESTE dans le monde, il porte la
        // marque du lot, et c'est lui que le tour suivant relira.
        rueckstand: `l'accord « ${marke.join(" · ")} » reste « genehmigt », sa notice porte « ${MARKE} » — le tour suivant le RELIT au lieu d'en accorder un second. La recette n'a rouvert aucune decision`,
        notiz_relue: karte.notiz,
        marke_in_notiz: String(karte.notiz || "").includes(MARKE),
        karte: marke.join(" · "),
        status_vorher: vorher.status,
        status_nachher: karte.status,
        genehmigt_vorher: genehmigtVorher,
        genehmigt_nachher: nach.lu.filter((k) => gleiche(k) && istGenehmigt(k)).length,
        betrag_chip: karte.betrag,
        texte: karte.texte,
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Kraftstoff › Anfrage freigeben (« Annehmen »).
  //
  //  La Geschaeftsfuehrung entre dans le domaine `kraftstoff` depuis le 08.08
  //  (SCHREIB_BEREICHE.kraftstoff = master, chefin, kraftstoff) : les deux
  //  boutons d argent lui sont donc offerts. Le « ✓ Annehmen » ne s ouvre
  //  qu apres ouverture de TOUS les justificatifs (dateiGeprueft) — la
  //  recette ouvre chaque piece jointe, puis referme l apercu par Échap.
  //
  //  SI AUCUNE ANFRAGE N EST « EINGEREICHT » : BLOCKED, et on n utilise PAS la
  //  reouverture d un refus comme precondition. Une Freigabe fait naitre une
  //  transaction, un Tankbeleg « fehlt » et parfois une Aufrechnung : elle
  //  ajoute au monde de l argent que le sol ne porte pas, et le sol fait foi
  //  (REZEPTE §8.10). Le pupitre fabrique alors la demande sous un compte
  //  Mitarbeiter (rz-ma-kraftstoff-anfrage).
  // ------------------------------------------------------------
  "chefin-fuel-annehmen": async (page, o, g) => {
    // 17.09.2026 — LA NOTICE PORTE LA MARQUE DU LOT, et c'est ce qui rend la
    // recette REJOUABLE sur de l'argent : `bearbeitungNotiz` se relit en clair
    // sur la carte tranchee (LeitstandAnfragen.jsx l.273, `.hint` « 📝 … »).
    // Un second tour retrouve donc SA propre Freigabe au lieu d'en consommer
    // une seconde sur une demande du monde (lecon E du 17.09).
    const notiz = `${MARKE} · BE-Lauf 07.10 — Freigabe zur Prüfung der Funktion, Betrag = Vorschlag.`;
    const nav = await ecran(page, o, "PLANUNG", "Kraftstoff", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Kraftstoff » (fuel) inatteignable : ${nav.grund}` };
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith("⛽"));
      if (b) b.click();
    });
    await warten(1500);

    const anfragenLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((k, i) => {
        const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
        const okBtn = k.querySelector(".kf-lt-akt .bst-ok");
        return {
          i,
          name: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
          // L'heure de DEPOT (tsLabel, `.kf-item-d`) ne bouge plus jamais : avec
          // le nom, elle designe UNE carte meme quand trois demandes du meme
          // homme se suivent. Un prefixe de texte, lui, change des que le
          // statut change — et on perdrait la carte apres la decision.
          stempel: n((k.querySelector(".kf-item-d") || {}).innerText || ""),
          status: chips[0] || null,
          schicht: n((k.querySelector(".kf-item-g") || {}).innerText || ""),
          offen: !!okBtn,
          annehmenFrei: !!okBtn && !okBtn.disabled,
          dateien: k.querySelectorAll(".kf-datei button.linkbtn").length,
          verrou: /Kein Schreibrecht/i.test(n(k.innerText)),
          betraege: n((k.querySelector(".kf-lt-betraege") || {}).innerText || ""),
          // La notice de traitement, telle qu'elle se relit sur une carte
          // tranchee : c'est elle qui porte la marque du lot.
          notiz: [...k.querySelectorAll(".hint")].map((h) => n(h.innerText)).find((t) => t.startsWith("📝")) || null,
          texte: n(k.innerText).slice(0, 260),
          // 24.09 : le texte ENTIER, ou se lit le jeton de chaine (Besonderheit).
          voll: n(k.textContent),
        };
      });
    });

    // La liste du Leitstand se charge a la demande : « aucune carte » sur un
    // ecran pas encore rendu ferait rendre BLOCKED a tort (lecon C).
    const bereitLesen = () => page.evaluate(() => ({
      karten: document.querySelectorAll(".kf-item").length,
      leer: /Keine Kraftstoff-Anfragen/i.test((document.body.innerText || "")),
      laedt: !!document.querySelector(".kf-laden, .skel-lade"),
    }));
    await bis(bereitLesen, (x) => !x.laedt && (x.karten > 0 || x.leer), 40, 700);

    const alle = await anfragenLesen();

    // ⓪ REJOUER NE CONSOMME PAS UNE SECONDE DEMANDE (lecon E, 17.09). Si le
    //    lot a DEJA libere une Anfrage a un tour precedent, sa notice porte
    //    la marque : on RELIT ce fait et on rend PASS dessus. Poser une
    //    seconde Freigabe ferait naitre une seconde transaction, un second
    //    Tankbeleg « fehlt » et peut-etre une Aufrechnung — de l'argent que
    //    le sol du monde ne porte pas.
    const ausTourVorher = alle.find((a) => String(a.notiz || "").includes(MARKE)
      && istWort(a.status, "angenommen") && gfKette(a, "GA"));
    if (ausTourVorher) {
      return {
        statut: "PASS",
        lu: {
          ausTourVorher: true,
          vorbedingung: "aucune : la Freigabe de ce lot existait deja, posee a un tour precedent",
          rueckstand: `la Freigabe « ${ausTourVorher.name} · ${ausTourVorher.stempel} » du lot reste « angenommen » — elle n'est PAS reposee`,
          anfrage: ausTourVorher.name,
          schicht: ausTourVorher.schicht,
          status_nachher: ausTourVorher.status,
          betrag_am_schirm: ausTourVorher.betraege,
          notiz_relue: ausTourVorher.notiz,
        },
      };
    }

    const offene = alle.filter((a) => a.offen);
    if (!offene.length) {
      const verrou = alle.some((a) => a.verrou);
      // 24.09.2026 — LE MEME PIEGE QUE CHEZ LA SOEUR, ET DU COTE LE PLUS CHER.
      // Si la semence « BE-KS1-GA-BELEG » est A L ECRAN, deja tranchee, le motif
      // generique envoie le pupitre « fabriquer une Anfrage » : ce serait une
      // SECONDE Freigabe, donc de l argent que le sol ne porte pas. On NOMME
      // alors la carte au lieu d accuser un semoir qui a fait son travail.
      // Le verrou garde sa priorite : c est un autre fait, et il se dit d abord.
      const sienne = alle.filter((a) => gfKette(a, "GA"));
      return {
        statut: "BLOCKED",
        lu: { karten: alle.length, statuts: alle.map((a) => a.status).slice(0, 20), verrou,
          chaine_ga: sienne.map((a) => `${a.name} · ${a.stempel} · ${a.status}`) },
        grund: verrou
          ? "les cartes portent « 🔒 Kein Schreibrecht „Kraftstoff“ » : le domaine kraftstoff a ete retire a ce compte au tableau des Schreibrechte"
          : sienne.length
            ? gfKetteFehlt("GA", alle, offene)
            : "aucune Anfrage au statut « EINGEREICHT » sur l'ecran Kraftstoff au 07.10 — les demandes du monde sont toutes tranchees. La recette ne rouvre PAS un refus pour s'en fabriquer une : une Freigabe fait naitre une transaction, un Tankbeleg « fehlt » et une eventuelle Aufrechnung, c'est-a-dire de l'argent que le sol du monde ne porte pas (REZEPTE §8.10). Precondition a fabriquer par le pupitre : une Anfrage deposee sous un compte Mitarbeiter (rz-ma-kraftstoff-anfrage)",
      };
    }

    // Le mois de la Schicht commande : `monatsTor` refuse une Freigabe sur un
    // mois clos (c'est un BORD de la fiche, pas un defaut). On note les mois
    // presents parmi les demandes ouvertes — si la porte refuse, le motif dira
    // quels mois etaient disponibles, et le pupitre saura lequel rouvrir.
    const monatVon = (a) => {
      const m = /(\d{2})\.(\d{4})/.exec(`${a.schicht} ${a.texte}`);
      return m ? `${m[2]}-${m[1]}` : null;
    };
    const monate = [...new Set(offene.map(monatVon).filter(Boolean))];
    // 24.09.2026 — LA SEULE CIBLE EST LA SEMENCE « BE-KS1-GA-BELEG ». Jamais
    // `offene[0]` : au tour 4, les demandes ouvertes etaient de SEPTEMBRE
    // (mois clos de la campagne), et liberer l une d elles, c est de l argent
    // que le sol ne porte pas.
    const ziel = offene.find((a) => gfKette(a, "GA"));
    if (!ziel) {
      return { statut: "BLOCKED", lu: { karten: alle.length, offene: offene.map((a) => `${a.name} · ${a.schicht}`).slice(0, 12), monate_der_offenen: monate },
        grund: gfKetteFehlt("GA", alle, offene) };
    }
    const marke = [ziel.name, ziel.stempel, ksKetteToken("GA")].filter(Boolean);
    const gleiche = (a) => marke.every((t) => (a.voll || a.texte).includes(t) || a.name === t || a.stempel === t);
    const vorher = ziel;

    // ① OUVRIR CHAQUE JUSTIFICATIF, ET RELIRE LA GARDE LEVEE.
    //
    // 24.09.2026, 14 h — LA BOUCLE TOURNAIT ZERO FOIS. `ziel.dateien` valait 0
    // sur une semence NUE : aucun clic, aucune piece vue, et pourtant
    // « ✓ Annehmen » etait ouvert — parce que `dateiGeprueft` est
    // `[].every(...)`, c est-a-dire VRAI quand il n y a rien a ouvrir
    // (LeitstandAnfragen.jsx l.77). Le PASS commentait donc une garde qui
    // n avait jamais mordu. La semence porte desormais son justificatif, et ce
    // geste EXIGE d en avoir ouvert au moins un : sans piece, BLOCKED qui
    // nomme la semence nue — jamais PASS. Le contrat ./_ks-beleg.mjs nomme
    // chaque bord (piece introuvable, apercu qui ne se ferme pas, garde qui ne
    // se leve pas) et remonte la carte par un changement de volet quand elle
    // est restee montee depuis un geste precedent.
    const beleg = await ksBelegeOeffnen(page, { teile: marke }, {
      sekunden: 240,
      // 24.09.2026 (correcteur) — LE REMONTAGE REND SON VERDICT : sans lui,
      // un changement de volet qui n aboutit pas (30 s) laissait la carte
      // telle quelle et le contrat ecrivait « LA GARDE NE MORD PAS » — un
      // FAIL au nom de l application pour un ecran que la recette n avait
      // pas su changer. Les deux bascules doivent aboutir.
      neuMontieren: async () => {
        const aus = await ksVoletWechsel(page, "🧾");
        if (!aus.ok) return { ok: false, grund: `aller au volet « 🧾 » : ${aus.grund}` };
        const zurueck = await ksVoletWechsel(page, "⛽");
        if (!zurueck.ok) return { ok: false, grund: `revenir au volet « ⛽ » : ${zurueck.grund}` };
        return { ok: true };
      },
    });
    if (!beleg.ok) {
      return { statut: beleg.statut, lu: { vorher, garde: beleg.lu },
        grund: beleg.ohneBeleg
          ? `${beleg.grund}. La semence « ${ksSaatMarke("GA")} » de « ${ziel.name} · ${ziel.stempel} » est NUE : elle a ete posee avant la decision de le propriétaire du 24.09, 14 h, ou son depot n a pas porte son justificatif. `
            + "Le semoir SAAT « kraftstoff-saat » de be/mitarbeiter-2.mjs en pose desormais une qui porte un PNG marque par la recette : c est lui qu il faut rejouer. "
            + "AUCUNE Freigabe n a ete posee ici : liberer de l argent sans avoir pu voir le justificatif est exactement ce que cette decision interdit"
          : beleg.grund };
    }

    // ② « ✓ Annehmen » ouvre le formulaire (montant + Notiz Pflicht).
    const r = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Annehmen", btnSel: ".kf-lt-akt .bst-ok" });
    if (!r.ok) {
      return { statut: "FAIL", lu: { vorher, clic: r, garde: beleg.beleg },
        grund: `les ${beleg.beleg.dateien} justificatif(s) de la semence ont ete ouverts et vus, la garde s est levee, et pourtant le bouton « ✓ Annehmen » est absent ou ferme (${r.grund})` };
    }
    await warten(600);

    // Le champ du montant est prerempli avec le Vorschlag : on le RELIT au
    // lieu de l'ecrire, un montant invente ferait diverger la Freigabe.
    const betragLu = await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")].find((x) => marke.every((t) => n(x.innerText).includes(t)));
      const el = k && k.querySelector("input.kf-betrag");
      return el ? el.value : null;
    }, marke);
    if (betragLu == null || betragLu === "") {
      return { statut: "BLOCKED", lu: { vorher, betrag: betragLu },
        grund: "le champ « Freigegeben » est vide et aucun Vorschlag n'est propose : la porte refuse explicitement un montant absent (un montant absent n'est PAS zero)" };
    }
    const pose = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-form textarea", wert: notiz });
    if (!pose.ok) return { statut: "FAIL", lu: { vorher, champ: pose }, grund: `le champ « Bearbeitungs-Notiz (Pflicht) » ne s'est pas ouvert : ${pose.grund}` };
    await warten(400);

    const wf = await toastWache(page);
    const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Annehmen", btnSel: ".kf-lt-form .bst-ok" });
    if (!r2.ok) return { statut: "FAIL", lu: { vorher, clic: r2 }, grund: `le bouton « ✓ Annehmen & senden » du formulaire est introuvable ou ferme (${r2.grund})` };
    const b = await frageBeantworten(page, null, { anker: "chefin-fuel-annehmen · Anfrage freigeben" });
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Anfrage freigeben? » : ${b.grund}` };

    // ③ RELECTURE : la pastille passe a « angenommen » et le montant libere
    //    se lit en clair sous « Freigegeben ».
    //
    //    17.09.2026 — LES 45 s NE DISAIENT PAS CE QUI S'ETAIT PASSE. `annehmen`
    //    (kraftstoff/repository.js l.962-1000) passe par `monatsTor` : sur un
    //    mois CLOS elle leve « Monat 20xx-xx ist abgeschlossen … », le
    //    composant la met en toast « err » (l.127) et RIEN n'est ecrit. Le lot
    //    lisait ce toast APRES 45 s, quand il n'existait plus (il vit 2,6 s) :
    //    le rouge accusait l'ecran d'un refus que la porte avait prononce tout
    //    haut. On ecoute donc la porte en meme temps qu'on relit la carte.
    //
    //    23.09.2026 — LE PASS AFFIRMAIT UNE NOTICE QU IL N AVAIT PAS LUE.
    //    Le predicat ne demandait que la pastille ; `marke_in_notiz` etait
    //    CALCULE puis jamais oppose, et le `rueckstand` ecrivait pourtant
    //    « sa notice porte BE-GF2 — le tour suivant la RELIT ». Or c est cette
    //    notice, et elle seule, qui empeche le tour suivant de consommer une
    //    SECONDE Anfrage du monde : `ausTourVorher` EXIGE `notiz.includes
    //    (MARKE)`. Sans elle, le prochain lauf libere une seconde transaction,
    //    un second Tankbeleg « fehlt » et une Aufrechnung possible — l argent
    //    que l en-tete de ce geste jure de ne pas depenser. La marque entre
    //    donc DANS le predicat, comme chez la soeur `chefin-fuel-ablehnen`
    //    (`motif.includes(grund.slice(0, 24))`) et chez `chefin-vorschuss`.
    const betragZahl = Number(String(betragLu).replace(",", "."));
    const istUnsere = (a) => gleiche(a) && istWort(a.status, "angenommen")
      && String(a.notiz || "").includes(MARKE);
    const nach = await wirkungAbwarten(page, { marke: wf, lesen: anfragenLesen,
      erfuellt: (l) => l.some(istUnsere) });
    if (!nach.ok) {
      // LA FREIGABE EST-ELLE PARTIE SANS SA NOTICE ? C est le cas le plus
      // dangereux : l argent EST sorti, et le tour suivant ne reconnaitra pas
      // son propre depot. On le nomme, on ne le confond pas avec un silence.
      const ohneNotiz = (nach.lu || []).find((a) => gleiche(a) && istWort(a.status, "angenommen"));
      if (ohneNotiz) {
        return { statut: "FAIL",
          lu: { vorher, danach: (nach.lu || []).filter(gleiche), toasts: nach.toasts,
            notiz_relue: ohneNotiz.notiz,
            rueckstand: `⚠ LA FREIGABE « ${ohneNotiz.name} · ${ohneNotiz.stempel} » EST POSEE (pastille « ${ohneNotiz.status} », ${ohneNotiz.betraege}) MAIS SA NOTICE NE PORTE PAS « ${MARKE} » : le prochain lauf ne la reconnaitra pas et liberera une SECONDE Anfrage. A reparer au pupitre dans PLANUNG > Kraftstoff, onglet « ⛽ Anfragen », en portant la marque du lot dans la Bearbeitungs-Notiz de cette carte — ou en notant la carte comme deja traitee par ce lot` },
          grund: `la Freigabe est bien relue « ${ohneNotiz.status} », mais la Bearbeitungs-Notiz ne relit pas « ${MARKE} » (elle dit « ${ohneNotiz.notiz || "rien"} ») : le seul garde-fou qui empeche ce lot de depenser une seconde fois n'est pas en place (${nach.wartete_s} s) · ${wirkungWort(nach)}` };
      }
      const monat = nach.refus && /abgeschlossen|abgerechnet|gesperrt/i.test(nach.refus);
      return { statut: nach.refus ? "BLOCKED" : "FAIL",
        lu: { vorher, danach: (nach.lu || []).filter(gleiche), toasts: nach.toasts, refus: nach.refus,
          monat_der_anfrage: monatVon(ziel), monate_der_offenen: monate },
        grund: `la carte ne relit pas la pastille « angenommen » (${nach.wartete_s} s) · ${wirkungWort(nach)}`
          + (monat
            ? ". C'est un BORD de la fiche, pas un defaut : « le mois de la Schicht ne doit pas etre clos (monatsTor) ». Le mois 2026-10 a ete ferme le 17.09 par une autre recette, sans pouvoir etre rouvert — la reouverture est en DEUX temps et la chefin en a le droit (roles.js, chercher `monat_wieder_oeffnen` ; MonatsAbschluss.jsx, chercher « Monat wieder öffnen » : un linkbtn, puis un motif OBLIGATOIRE et le bouton « Öffnen »). Geste a jouer au pupitre avant de rejouer ce lot"
            : "") };
    }
    const karte = nach.lu.find(istUnsere) || nach.lu.find((a) => gleiche(a));
    return {
      statut: "PASS",
      lu: {
        vorbedingung: "aucune : l'Anfrage etait « eingereicht »",
        rueckstand: `la Freigabe « ${karte.name} · ${karte.stempel} » (chaine ${ksKetteToken("GA")}, 0 €) reste posee, sa notice porte « ${MARKE} » — le tour suivant la RELIT au lieu d'en poser une seconde. Une Freigabe ne se rouvre pas (seul « ✎ Korrigieren » est offert) : la transaction a 0 € reste « Beleg fehlt » chez M01 (volet Belege), objet de la chaine GA, qu aucun geste de la chaine A/R/V ne vise`,
        kette: ksKetteToken("GA"),
        // 24.09.2026 — LA GARDE, MESUREE : ce que la carte portait, ce qui a
        // ete ouvert et vu, et l etat de la garde AVANT et APRES. Sans ces
        // trois-la, « ✓ Annehmen » ne dit rien de `dateiGeprueft`.
        dokumente_geoeffnet: beleg.beleg,
        anfrage: karte.name,
        schicht: karte.schicht,
        status_vorher: vorher.status,
        status_nachher: karte.status,
        betrag_freigegeben: betragLu,
        betrag_am_schirm: karte.betraege,
        betrag_relu: Number.isFinite(betragZahl) ? hatBetrag(karte.betraege, betragZahl) : null,
        // La notice se relit dans SON element (`.hint` « 📝 … ») et non dans
        // un texte de carte tronque a 260 signes : un format qui ne colle pas
        // se lirait comme une absence.
        notiz_relue: karte.notiz,
        // Oppose, et plus seulement calcule : le PASS ci-dessus ne sort que si
        // le predicat a relu cette marque sur la carte.
        marke_in_notiz: String(karte.notiz || "").includes(MARKE),
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Kraftstoff › Anfrage ablehnen.
  //
  //  Meme droit que la Freigabe ; le motif est OBLIGATOIRE et le Mitarbeiter
  //  le recoit.
  //
  //  17.09.2026 — LE CHEMIN DE SECOURS A ETE RETIRE, ET C EST UNE REGLE, PAS
  //  UN RENONCEMENT. Jusqu ici, faute de demande ouverte, la recette ROUVRAIT
  //  un refus deja pose du MONDE (« ↩ Entscheidung zurücknehmen ») pour le
  //  reposer ensuite avec son propre motif, en se payant d un « l Anfrage
  //  finit abgelehnt comme elle l etait ». C est exactement ce que l ordre du
  //  13.09 interdit : rouvrir, ecraser ou defaire ne se joue que sur un objet
  //  que la recette a FABRIQUE. Et la remise en place n etait garantie sur
  //  AUCUN chemin de FAIL — une reouverture reussie suivie d un refus qui
  //  echoue laisse dans le monde une demande « eingereicht » dont le refus
  //  prononce sur un homme reel a disparu, avec son motif. Sans demande
  //  ouverte, le verdict est BLOCKED et nomme sa precondition.
  //
  //  UN BOUTON FERME N EST PAS UN BOUTON ABSENT. `.bst-nein` porte
  //  `disabled={!dateiGeprueft}` (LeitstandAnfragen.jsx l.346) : une Anfrage
  //  « eingereicht » accompagnee d un Beleg — le cas normal — a son refus FERME
  //  tant que la piece n est pas ouverte. La carte se choisit donc sur la
  //  PRESENCE du bouton (`offen`), comme le fait la soeur `chefin-fuel-annehmen`,
  //  et son ouverture (`ablehnenFrei`) se relit APRES avoir ouvert les
  //  justificatifs. Confondre les deux lisait toute demande ouverte comme
  //  fermee et jetait la recette dans la reouverture d un refus du monde.
  // ------------------------------------------------------------
  "chefin-fuel-ablehnen": async (page, o, g) => {
    // Le motif porte la marque du lot : c'est lui qui rend la recette
    // rejouable (il se relit en clair dans `.kf-abl`, l.275 du composant).
    const grund = `${MARKE} · BE-Lauf 07.10 — nicht erstattungsfähig: keine Schicht rechtfertigt diese Fahrt.`;
    const nav = await ecran(page, o, "PLANUNG", "Kraftstoff", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Kraftstoff » (fuel) inatteignable : ${nav.grund}` };
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith("⛽"));
      if (b) b.click();
    });
    await warten(1500);

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((k, i) => {
        const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
        const nein = k.querySelector(".kf-lt-akt .bst-nein");
        return {
          i,
          name: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
          stempel: n((k.querySelector(".kf-item-d") || {}).innerText || ""),
          status: chips[0] || null,
          schicht: n((k.querySelector(".kf-item-g") || {}).innerText || ""),
          // PRESENCE, pas etat : `.bst-nein` porte `disabled={!dateiGeprueft}`
          // (LeitstandAnfragen.jsx l.346) et reste donc FERME tant que les
          // justificatifs ne sont pas ouverts. Confondre les deux faisait lire
          // toute Anfrage « eingereicht » AVEC beleg — le cas normal — comme
          // fermee, et jetait la recette dans la reouverture d'un refus.
          offen: !!nein,
          ablehnenFrei: !!nein && !nein.disabled,
          dateien: k.querySelectorAll(".kf-datei button.linkbtn").length,
          abgelehnt: !!k.querySelector(".kf-abl"),
          motif: n((k.querySelector(".kf-abl") || {}).innerText || "") || null,
          rueckweg: [...k.querySelectorAll(".kf-lt-akt button")].some((b) => /zur[üu]cknehmen/i.test(n(b.innerText))),
          // 24.09 : le retour se reconnait a son PICTOGRAMME (« ↩ », hors tt()).
          rueckwegPikto: [...k.querySelectorAll(".kf-lt-akt button")].some((b) => n(b.textContent).startsWith("↩")),
          // Les DEUX boutons de decision : rendus sous `darfEntscheiden`, le meme
          // droit que la porte de retour (`darfRevidieren = darfEntscheiden`,
          // LeitstandAnfragen.jsx). Les voir prouve que le retour sera offert.
          entscheidbar: !!k.querySelector(".kf-lt-akt .bst-ok") && !!nein,
          verrou: /Kein Schreibrecht/i.test(n(k.innerText)),
          texte: n(k.innerText).slice(0, 260),
          voll: n(k.textContent),
          revisionen: [...k.querySelectorAll(".hint")].map((h) => n(h.textContent)).filter((t) => t.startsWith("↩")),
        };
      });
    });

    // Meme patience que chez la soeur : « aucune carte » ne se conclut pas sur
    // un ecran encore en train de se peupler (lecon C).
    await bis(() => page.evaluate(() => ({
      karten: document.querySelectorAll(".kf-item").length,
      leer: /Keine Kraftstoff-Anfragen/i.test((document.body.innerText || "")),
      laedt: !!document.querySelector(".kf-laden, .skel-lade"),
    })), (x) => !x.laedt && (x.karten > 0 || x.leer), 40, 700);

    const alle = await lesen();
    if (!alle.length) return { statut: "BLOCKED", lu: { karten: 0 }, grund: "l'onglet « ⛽ Anfragen » du Leitstand ne rend aucune carte (.kf-item)" };

    // ⓪ REJOUER NE REFUSE PAS UNE SECONDE DEMANDE (lecon E, 17.09). Le motif
    //    du refus se relit en clair sur la carte (`.kf-abl`, LeitstandAnfragen
    //    .jsx l.275) : s'il porte la marque du lot, c'est NOTRE refus d'hier.
    //    On le RELIT et on rend PASS dessus — refuser une seconde demande du
    //    monde serait poser un fait de plus a chaque tour.
    const vorbedingung = [];
    const ausTourVorher = alle.find((a) => String(a.motif || "").includes(MARKE)
      && istWort(a.status, "abgelehnt") && gfKette(a, "GR"));
    if (ausTourVorher) {
      return {
        statut: "PASS",
        lu: {
          ausTourVorher: true,
          vorbedingung: "aucune : le refus de ce lot existait deja, pose a un tour precedent",
          rueckstand: `le refus « ${ausTourVorher.name} · ${ausTourVorher.stempel} » du lot reste pose — il n'est PAS repose`,
          anfrage: ausTourVorher.name,
          schicht: ausTourVorher.schicht,
          status_nachher: ausTourVorher.status,
          motif_relu: ausTourVorher.motif,
        },
      };
    }

    // 24.09.2026 — LA SEULE CIBLE EST LA SEMENCE « BE-KS1-GR-BELEG » (voir GF_KETTE).
    const ziel = alle.find((a) => a.offen && gfKette(a, "GR"));
    if (!ziel && alle.some((a) => a.offen && !a.verrou)) {
      const offene = alle.filter((a) => a.offen);
      return { statut: "BLOCKED", lu: { karten: alle.length, offene: offene.map((a) => `${a.name} · ${a.schicht}`).slice(0, 12) },
        grund: gfKetteFehlt("GR", alle, offene) };
    }
    if (!ziel) {
      // 24.09.2026 — LA CARTE GR PEUT ETRE LA, DEJA TRANCHEE, ET AUCUNE AUTRE
      // OUVERTE : ce n est pas « rien a refuser », c est SA chaine qui n est
      // plus ouverte. Le motif qui la NOMME vaut mieux que celui qui envoie au
      // pupitre fabriquer une semence deja posee. Le verrou garde sa priorite :
      // c est un autre fait, et il se dit d abord.
      const sienne = alle.filter((a) => gfKette(a, "GR"));
      return { statut: "BLOCKED",
        lu: { karten: alle.length, statuts: alle.map((a) => a.status).slice(0, 20),
          verrou: alle.some((a) => a.verrou), abgelehnte_mit_rueckweg: alle.filter((a) => a.abgelehnt && a.rueckweg).length,
          chaine_gr: sienne.map((a) => `${a.name} · ${a.stempel} · ${a.status}`) },
        grund: alle.some((a) => a.verrou)
          ? "les cartes portent « 🔒 Kein Schreibrecht „Kraftstoff“ » : le domaine kraftstoff a ete retire a ce compte au tableau des Schreibrechte"
          : sienne.length
            ? gfKetteFehlt("GR", alle, alle.filter((a) => a.offen))
            : "aucune Anfrage « eingereicht » sur l'ecran Kraftstoff au 07.10 : le geste n'a rien a refuser. Le lot NE ROUVRE PAS un refus du monde pour s'en fabriquer un — rouvrir efface un refus prononce sur un homme reel, avec son motif, et aucun chemin de FAIL ne garantit qu'il sera repose (ordre du 13.09). Precondition a fabriquer par le pupitre : une Anfrage deposee sous un compte Mitarbeiter (rz-ma-kraftstoff-anfrage)" };
    }

    const marke = [ziel.name, ziel.stempel, ksKetteToken("GR")].filter(Boolean);
    const gleiche = (a) => marke.every((t) => a.name === t || a.stempel === t || (a.voll || a.texte).includes(t));
    const vorher = ziel;

    // LA PORTE DE RETOUR, MESUREE AVANT DE POSER : les deux boutons de
    // decision sur la carte (`darfEntscheiden`) prouvent que « ↩ Entscheidung
    // zurücknehmen » sera offert sur le refus (`darfRevidieren =
    // darfEntscheiden`, LeitstandAnfragen.jsx). Sans eux, on ne refuse pas.
    if (!ziel.entscheidbar) {
      return { statut: "BLOCKED", lu: { vorher },
        grund: "la semence « BE-KS1-GR-BELEG » ne porte pas ses DEUX boutons de decision (« ✓ Annehmen » et « ✕ Ablehnen ») : le droit de decider (darfEntscheiden) — donc la porte de retour qui en depend — n est pas prouve ; on ne pose pas un refus qu on ne saurait reprendre" };
    }

    // LE REFUS AUSSI EXIGE D'AVOIR OUVERT LES JUSTIFICATIFS (24.09.2026, 14 h,
    // decision de le propriétaire). Comme chez la soeur `chefin-fuel-annehmen`, la
    // boucle d avant tournait ZERO fois sur une semence nue : `[].every(...)`
    // levait la garde d office et « ✕ Ablehnen » etait ouvert sans qu aucune
    // piece ait ete vue. Sans piece : BLOCKED qui nomme la semence — jamais
    // PASS, et aucun refus n est pose.
    const beleg = await ksBelegeOeffnen(page, { teile: marke }, {
      sekunden: 240,
      // 24.09.2026 (correcteur) — LE REMONTAGE REND SON VERDICT : sans lui,
      // un changement de volet qui n aboutit pas (30 s) laissait la carte
      // telle quelle et le contrat ecrivait « LA GARDE NE MORD PAS » — un
      // FAIL au nom de l application pour un ecran que la recette n avait
      // pas su changer. Les deux bascules doivent aboutir.
      neuMontieren: async () => {
        const aus = await ksVoletWechsel(page, "🧾");
        if (!aus.ok) return { ok: false, grund: `aller au volet « 🧾 » : ${aus.grund}` };
        const zurueck = await ksVoletWechsel(page, "⛽");
        if (!zurueck.ok) return { ok: false, grund: `revenir au volet « ⛽ » : ${zurueck.grund}` };
        return { ok: true };
      },
    });
    if (!beleg.ok) {
      return { statut: beleg.statut, lu: { vorher, garde: beleg.lu },
        grund: beleg.ohneBeleg
          ? `${beleg.grund}. La semence « ${ksSaatMarke("GR")} » de « ${ziel.name} · ${ziel.stempel} » est NUE : elle a ete posee avant la decision de le propriétaire du 24.09, 14 h, ou son depot n a pas porte son justificatif. `
            + "Le semoir SAAT « kraftstoff-saat » de be/mitarbeiter-2.mjs en pose desormais une qui porte un PNG marque par la recette : c est lui qu il faut rejouer. "
            + "AUCUN refus n a ete pose ici : le Mitarbeiter serait prevenu d une decision prise sans que le justificatif ait pu etre vu"
          : beleg.grund };
    }

    // Le bouton est-il OUVERT, maintenant que les pieces sont lues ? La
    // reponse separe un ecran qui refuse (garde non levee) d'un ecran qui
    // n'offre pas le geste.
    await warten(500);
    const bereit = (await lesen()).find(gleiche) || {};
    const r = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Ablehnen", btnSel: ".kf-lt-akt .bst-nein" });
    if (!r.ok) {
      return { statut: "FAIL", lu: { vorher, clic: r, ablehnen_frei: bereit.ablehnenFrei, garde: beleg.beleg },
        grund: `les ${beleg.beleg.dateien} justificatif(s) de la semence ont ete ouverts et vus, la garde s est levee, et pourtant « ✕ Ablehnen » `
          + (bereit.offen && bereit.ablehnenFrei === false ? "RESTE FERME" : `est absent de la carte (${r.grund})`) };
    }
    await warten(500);
    const pose = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-form textarea", wert: grund });
    if (!pose.ok) return { statut: "FAIL", lu: { vorher, champ: pose }, grund: `le champ « Ablehnungsgrund (Pflicht) » ne s'est pas ouvert : ${pose.grund}` };
    await warten(400);
    const wa = await toastWache(page);
    const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Ablehnen", btnSel: ".kf-lt-form .bst-nein" });
    if (!r2.ok) return { statut: "FAIL", lu: { vorher, clic: r2 }, grund: `le bouton « ✕ Ablehnen » du formulaire est introuvable ou ferme (${r2.grund})` };
    const b = await frageBeantworten(page, null, { anker: "chefin-fuel-ablehnen · Anfrage ablehnen" });
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Anfrage ablehnen? » : ${b.grund}` };

    // RELECTURE : la pastille dit « abgelehnt » ET la carte porte le motif
    // (`.kf-abl`) — un statut se lit dans sa pastille, jamais dans un bouton.
    // 17.09.2026 — comme la Freigabe, `ablehnen` passe par `monatsTor` : sur
    // un mois clos la porte refuse, le toast le dit, et 45 s de silence
    // n'etaient pas un silence de l'app mais une guette absente.
    const nach = await wirkungAbwarten(page, { marke: wa, lesen,
      erfuellt: (l) => l.some((a) => gleiche(a)
        && istWort(a.status, "abgelehnt")
        && String(a.motif || "").includes(grund.slice(0, 24))) });
    if (!nach.ok) {
      const monat = nach.refus && /abgeschlossen|abgerechnet|gesperrt/i.test(nach.refus);
      return { statut: nach.refus ? "BLOCKED" : "FAIL",
        lu: { vorher, danach: (nach.lu || []).filter(gleiche), toasts: nach.toasts, refus: nach.refus },
        grund: `la carte ne relit pas le refus avec son motif (${nach.wartete_s} s) · ${wirkungWort(nach)}`
          + (monat
            ? ". C'est un BORD de la fiche (« Mois clos → refusee par monatsTor comme l'acceptation »), pas un defaut : le mois 2026-10 a ete ferme le 17.09 par une autre recette. Reouverture au pupitre, en deux temps, par la chefin (MonatsAbschluss.jsx, chercher « Monat wieder öffnen »)"
            : "") };
    }
    // La carte RELUE est celle que le predicat a validee — statut ET motif —,
    // pas la premiere qui porte le nom : le `rueckstand` affirme ce motif.
    const karte = nach.lu.find((a) => gleiche(a) && istWort(a.status, "abgelehnt")
      && String(a.motif || "").includes(grund.slice(0, 24))) || nach.lu.find((a) => gleiche(a));

    // 24.09.2026 — LE RETOUR DE LA SEMENCE GR. Le refus est relu ; la chefin le
    // REPREND (« ↩ Entscheidung zurücknehmen », motif Pflicht, « ↩ Wieder
    // öffnen ») et la carte revient « eingereicht » : l objet du lot retrouve
    // l etat ou le semoir l a laisse. Le PASS depend de CETTE relecture. Si la
    // porte manque a l ecran malgre le droit mesure plus haut, le refus reste
    // pose sur l objet du lot (il n appartient a personne d autre) et le PASS
    // le dit.
    const revGrund = `${MARKE} · Rücknahme der eigenen Probe-Ablehnung (Kette GR) — Anfrage zurück in die Prüfung`;
    const rk = await page.evaluate((teile) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")].find((c) => teile.every((t) => n(c.textContent).includes(t)));
      if (!k) return { ok: false, grund: "carte absente" };
      const b = [...k.querySelectorAll(".kf-lt-akt button")].find((x) => n(x.textContent).startsWith("↩") && !x.disabled);
      if (!b) return { ok: false, fehlt: true, grund: "aucun bouton « ↩ » libre sur la carte refusee" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, marke);
    if (!rk.ok && rk.fehlt) {
      return { statut: "PASS", lu: { vorbedingung: vorbedingung.join(" ; ") || "aucune : la semence GR etait « eingereicht »",
        rueckstand: `le refus « ${karte.name} · ${karte.stempel} » (chaine ${ksKetteToken("GR")}, objet du lot) reste pose : la porte « ↩ Entscheidung zurücknehmen » n est pas offerte a l ecran ; son motif porte « ${MARKE} » et le tour suivant le RELIT`,
        kette: ksKetteToken("GR"), anfrage: karte.name, status_vorher: vorher.status, status_nachher: karte.status, motif_relu: karte.motif, wartete_s: nach.wartete_s } };
    }
    if (!rk.ok) return { statut: "FAIL", lu: { vorher, refus_relu: karte.motif, retour: rk }, grund: `le refus est relu, mais le retour « ↩ » ne se clique pas (${rk.grund}) : la semence GR reste refusee` };
    await warten(500);
    const rf = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-form textarea", wert: revGrund });
    if (!rf.ok) return { statut: "FAIL", lu: { vorher, retour: rf }, grund: `le champ « Grund (Pflicht) » du retour ne s est pas ouvert : ${rf.grund}` };
    await warten(400);
    const wr = await toastWache(page);
    const ro = await page.evaluate((teile) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")].find((c) => teile.every((t) => n(c.textContent).includes(t)));
      const b = k && k.querySelector(".kf-lt-form .bst-ok");
      if (!b) return { ok: false, grund: "bouton « ↩ Wieder öffnen » absent du formulaire" };
      if (b.disabled) return { ok: false, grund: `bouton « ↩ Wieder öffnen » ferme : ${b.getAttribute("title") || "sans motif"}` };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, marke);
    if (!ro.ok) return { statut: "FAIL", lu: { vorher, retour: ro }, grund: `retour de la semence GR : ${ro.grund}` };
    // Une boite de la maison, si la porte en gagne une un jour : on y repond.
    const rb = await bis(() => frageLesen(page), (x) => !!x, 3, 300);
    if (rb.ok) {
      const bb = await frageBeantworten(page, revGrund, { anker: "chefin-fuel-ablehnen · Entscheidung zurücknehmen" });
      if (!bb.ok) return { statut: "FAIL", lu: { vorher, boite: bb.boite }, grund: `boite du retour : ${bb.grund}` };
    }
    const zurueck = await wirkungAbwarten(page, { marke: wr, lesen,
      erfuellt: (l) => l.some((a) => gleiche(a) && istWort(a.status, "eingereicht") && !a.abgelehnt
        && (a.revisionen || []).some((t) => t.includes(MARKE))) });
    if (!zurueck.ok) {
      return { statut: zurueck.refus ? "BLOCKED" : "FAIL",
        lu: { vorher, refus_relu: karte.motif, danach: (zurueck.lu || []).filter(gleiche), toasts: zurueck.toasts, refus: zurueck.refus },
        grund: `le refus de la semence GR est relu, mais son RETOUR ne se relit pas (pastille « eingereicht » et revision « ↩ » portant « ${MARKE} ») : ${wirkungWort(zurueck)}` };
    }
    const wieder = zurueck.lu.find((a) => gleiche(a) && istWort(a.status, "eingereicht"));
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : la semence GR etait « eingereicht »",
        kette: ksKetteToken("GR"),
        // 24.09.2026 — la garde, mesuree : ce que la carte portait, ce qui a ete
        // ouvert et vu, et l etat de la garde AVANT et APRES le refus.
        dokumente_geoeffnet: beleg.beleg,
        refus_relu: karte.motif,
        status_apres_refus: karte.status,
        retour: { status: wieder && wieder.status, revision: wieder && (wieder.revisionen || []).find((t) => t.includes(MARKE)), wartete_s: zurueck.wartete_s },
        rueckstand: `la semence « ${karte.name} · ${karte.stempel} » (chaine ${ksKetteToken("GR")}) est revenue « eingereicht » : refus puis retour relus, deux lignes « ↩ » d historique sur la carte ; rien d autre ne reste`,
        anfrage: karte.name,
        schicht: karte.schicht,
        status_vorher: vorher.status,
        status_nachher: wieder ? wieder.status : null,
        motif_relu: karte.motif,
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S47 · Urlaub › Einsatz-Freigabe zurücknehmen.
  //
  //  L ECRAN N EST PAS CELUI QUE LA FICHE NOMME EN PREMIER : la file des
  //  Einsatz-Freigaben est rendue par `abwesenheit/components/
  //  AbwesenheitenView.jsx` (section « EINSATZ FREIGEBEN — … »), donc sous
  //  KOMMUNIKATION > Abwesenheiten ; `urlaubverw` (Verwaltung > Urlaub) ne la
  //  porte pas. La fiche nomme les deux, on prend celui qui existe.
  //
  //  La reprise n est offerte que sur une decision HUMAINE (freigegeben /
  //  abgelehnt) : ⊘ hinfällig et ⊘ entfallen ne sont la decision de personne.
  //
  //  23.09.2026 — ET ELLE NE SE JOUE QUE SUR LA DECISION DU LOT. La recette
  //  tranche d abord elle-meme, du cote « ✕ Ablehnen — Schicht bleibt » (ce
  //  cote-la ne sort AUCUN homme de ses Schichten : ni le plan ni la paie que
  //  l oracle attend ne bougent), avec un motif qui porte la marque du lot —
  //  puis elle reprend CETTE decision-la. Elle ne touche jamais une decision
  //  trouvee dans le monde : la reprise EFFACE le motif et le nom du decideur
  //  (`grund`, `entschiedenVon`, `entschiedenAm` remis a null) et rien ne les
  //  repose. Sans demande ouverte a trancher : BLOCKED, qui nomme sa
  //  precondition.
  // ------------------------------------------------------------
  "chefin-einsatzfreigabe-zurueck": async (page, o, g) => {
    const nav = await ecran(page, o, "KOMMUNIKATION", "Abwesenheiten", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Abwesenheiten » inatteignable : ${nav.grund}` };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /EINSATZ FREIGEBEN/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
      if (!sec) {
        return { da: false,
          // Lecon C : une section portee par un morceau a la demande n existe
          // pas encore juste apres la navigation — un squelette tient sa
          // place. On dit ce qu on VOIT, pour que le motif ne confonde pas
          // « pas encore rendu » et « pas rendu ».
          skelett: !!document.querySelector(".skel-lade, .skel"),
          sektionen: [...document.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText)).slice(0, 10) };
      }
      const offen = [...sec.querySelectorAll(".kf-item.orange")].map((k) => ({
        texte: n(k.innerText).slice(0, 220),
        kannEntscheiden: !!k.querySelector(".fakt .bst-nein"),
      }));
      const entschieden = [...sec.querySelectorAll(".abw-fg-entschieden")].map((z) => ({
        texte: n(z.innerText).slice(0, 220),
        rueckweg: [...z.querySelectorAll("button")].some((b) => /zur[üu]cknehmen/i.test(n(b.innerText))),
      }));
      return { da: true, titel: n(((sec.querySelector(".sec-t") || {}).innerText) || ""), offen, entschieden };
    });

    // 17.09.2026 — ON ATTEND LA SECTION AVANT DE JURER QU'ELLE MANQUE (lecon C) :
    // jusqu'a 40 s, et le motif dit si le squelette de chargement est encore la.
    const erst = await bis(lesen, (x) => x.da, 40, 800);
    let lu = erst.lu;
    if (!lu.da) {
      return { statut: "BLOCKED", lu,
        grund: ENTSCHEIDUNG_4 + ". la section « EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT » n'est pas rendue en 40 s"
          + (lu.skelett ? " (le squelette de chargement est encore a l'ecran)" : " (l'ecran est rendu, la section n'existe simplement pas)")
          + ". CE N'EST PAS UN DEFAUT : `EinsatzFreigaben` rend `null` tant qu'aucune Freigabe n'existe (AbwesenheitenView.jsx, chercher `if (!offen.length && !entschieden.length) return null`), et `urlaubFreigaben` est ECRIT par une seule porte — `einsatzFreigabeAnfordern` (verwaltung/repository.js), appelee depuis src/legacy/App.jsx a l endroit ou `freigabeAnfordern` lit `einsaetzeImZeitraum` (greppable par ces deux noms) quand un Urlaub-Antrag est GENEHMIGT pour un homme qui a des Schichten planifiees dans la periode (`einsaetzeImZeitraum`)."
          + " Ce lot ne l accorde que sur l objet du bloc (24.09, decision n°5) : l Urlaub du samedi 10.10 de m01 marque « BE-EL2 Freigabe-Probe », par son semoir SAAT « urlaub-samstag-genehmigen » — jamais un conge de la campagne. Si ce semoir est vert et la section absente, lire son registre SAAT-BE-gf.jsonl (la Schicht du samedi du moyeu manquait-elle a l accord ?)." };
    }

    const vorbedingung = [];

    // ============================================================
    //  23.09.2026 — ON NE REPREND QUE SA PROPRE DECISION.
    //
    //  Le lot visait « la premiere ligne tranchee qui porte ↩ Entscheidung
    //  zurücknehmen », c'est-a-dire, neuf fois sur dix, la decision d'un
    //  Einsatzleiter de la campagne. Or `einsatzFreigabeZurueckziehen`
    //  (verwaltung/repository.js, chercher `zurueckgenommenGrund`) ecrit
    //  `{ ...alt, status: "offen", grund: null, entschiedenVon: null,
    //  entschiedenAm: null }` : le motif ET le nom du decideur sont EFFACES,
    //  et aucun geste ne les repose a l'identique — re-trancher inscrirait la
    //  chefin et un autre motif. C'est la faute que le lot voisin
    //  `chefin-fuel-ablehnen` s'est vu retirer le 17.09 (④ de l'en-tete),
    //  restee ici : un geste qui DEFAIT ne se joue que sur ce que la recette
    //  a fabrique et marque (ordre du 13.09).
    //
    //  Le motif est rendu dans la ligne tranchee (` · „<grund>“`,
    //  AbwesenheitenView.jsx, bloc `.abw-fg-entschieden`) : la marque du lot
    //  s'y relit en clair. On vise donc UNIQUEMENT une ligne qui la porte —
    //  ce qui reprend aussi, et repare, la decision qu'un tour precedent
    //  aurait laissee derriere lui faute d'avoir pu la lever.
    // ============================================================
    const unser = (z) => z.rueckweg && String(z.texte || "").includes(MARKE);
    let ziel = (lu.entschieden || []).find(unser);

    // Precondition fabriquee a l'ecran, du cote qui ne bouge rien.
    if (!ziel) {
      // 24.09.2026 — SEUL LE CAS DU MOYEU SE TRANCHE (decision n°4 en attente) :
      // m01 sur une Schicht du Probekasten BE-EL2. Un conge de la campagne
      // n est jamais decide ici, meme « du cote qui ne bouge rien » : la
      // reprise efface le motif et le nom du decideur d origine.
      const istHubFall = (k) => String(k.texte || "").includes("Jonas Weber") && /BE-EL2/.test(String(k.texte || ""));
      const auf = (lu.offen || []).find((k) => k.kannEntscheiden && istHubFall(k));
      if (!auf) {
        const fremde = (lu.entschieden || []).filter((z) => z.rueckweg).length;
        const offeneFremde = (lu.offen || []).filter((k) => k.kannEntscheiden).length;
        return { statut: "BLOCKED", lu,
          grund: ENTSCHEIDUNG_4 + ". "
            + (offeneFremde ? `${offeneFremde} demande(s) ouverte(s) offrent leurs boutons, mais aucune n est celle du moyeu (M01 Jonas Weber sur une Schicht « BE-EL2 ») : des conges de la campagne, que ce lot ne tranche pas. ` : "")
            + "aucune demande ouverte du moyeu n'offre ses deux boutons de decision : le lot n'a rien a trancher, donc rien a reprendre."
            + (fremde
              ? ` ${fremde} decision(s) tranchee(s) portent bien « ↩ Entscheidung zurücknehmen », mais AUCUNE ne porte la marque « ${MARKE} » : ce sont des decisions du monde. Les reprendre effacerait leur motif et le nom de leur decideur (einsatzFreigabeZurueckziehen remet grund, entschiedenVon et entschiedenAm a null) sans qu'aucun geste puisse les reposer a l'identique — interdit du 13.09.`
              : "")
            + " Precondition : la Freigabe « offen » de la Freigabe-Probe (Urlaub de m01 le samedi 10.10, semoirs SAAT mitarbeiter:urlaub-samstag puis gf:urlaub-samstag-genehmigen). Si elle est deja tranchee par l Einsatzleitung (marque VT2609-BE-EL4), c est einsatzleiter-freigabe-zuruecknehmen qui la rend « offen » : le profil einsatzleiter joue avant la GF" };
      }
      // 17.09.2026 — LA PORTE DE RETOUR SE VERIFIE AVANT DE POSER LE FAIT.
      // `auf.kannEntscheiden` lit `.fakt .bst-nein`, rendu sous le MEME
      // `darfEntscheiden` que le « ↩ Entscheidung zurücknehmen » des lignes
      // tranchees (AbwesenheitenView.jsx l.207 et l.277) : voir les deux
      // boutons de decision PROUVE que le retour sera offert a ce profil. Sans
      // cette preuve on ne pose rien — une decision qu on ne peut pas reprendre
      // laisserait le monde change.
      const marke = auf.texte.slice(0, 40);
      const pose = await feldInKarte(page, { karteSel: ".kf-item.orange", marke, feldSel: "textarea.inp.ta", wert: `${MARKE} · BE-Lauf 07.10 — Schicht bleibt stehen, Baustelle hält ohne Ersatz nicht.` });
      if (!pose.ok) return { statut: "FAIL", lu: { auf, champ: pose }, grund: `le champ « Grund (bei Ablehnung Pflicht) » est introuvable : ${pose.grund}` };
      await warten(400);
      const wd = await toastWache(page);
      const r = await knopfInKarte(page, { karteSel: ".kf-item.orange", marke, wort: "Ablehnen", btnSel: ".fakt .bst-nein" });
      if (!r.ok) return { statut: "FAIL", lu: { auf, clic: r }, grund: `le bouton « ✕ Ablehnen — Schicht bleibt » reste ferme alors que le motif est saisi (${r.grund})` };
      const b = await frageBeantworten(page, null, { anker: "chefin-einsatzfreigabe-zurueck · Freigabe ablehnen" });
      if (!b.ok) return { statut: "FAIL", lu: { auf, boite: b.boite }, grund: `« Freigabe wirklich ablehnen? » : ${b.grund}` };
      // La ligne tranchee doit porter NOTRE marque : c'est la preuve que le
      // motif est bien parti avec la decision, et c'est le seul titre qui nous
      // autorise a la reprendre ensuite.
      const nach = await wirkungAbwarten(page, { marke: wd, lesen,
        erfuellt: (x) => x.da && (x.entschieden || []).some(unser) });
      if (!nach.ok) {
        return { statut: "BLOCKED", lu: { auf, danach: nach.lu, toasts: nach.toasts, refus: nach.refus },
          grund: `la decision ne se relit pas dans la liste des tranchees avec le motif du lot (${nach.wartete_s} s) · ${wirkungWort(nach)}` };
      }
      lu = nach.lu;
      ziel = (lu.entschieden || []).find(unser);
      if (!ziel) {
        return { statut: "FAIL",
          lu: { auf, danach: nach.lu,
            rueckstand: `⚠ LA DECISION DU LOT (« ✕ Ablehnen — Schicht bleibt ») A ETE POSEE puis n'a plus ete retrouvee sous la marque « ${MARKE} » : elle N'A PAS ete reprise. A lever au pupitre par « ↩ Entscheidung zurücknehmen » sur la ligne « ${String(auf.texte || "").slice(0, 60)} » dans KOMMUNIKATION > Abwesenheiten` },
          grund: `la ligne tranchee a ete relue une fois puis ne porte plus la marque « ${MARKE} » : le lot ne reprendrait pas SA decision mais celle d'un autre — il ne touche a rien` };
      }
      vorbedingung.push("Einsatz-Freigabe tranchee a l'ecran du cote « ✕ Ablehnen — Schicht bleibt » (le plan ne bouge pas) pour avoir une decision a reprendre");
    }

    const vorher = ziel;
    const marke = ziel.texte.slice(0, 40);
    /** Ce qui resterait si la reprise echouait. La decision visee est TOUJOURS
     *  celle du lot — posee a ce tour, ou laissee par un tour precedent — donc
     *  il n'y a plus de cas « c'etait celle du monde » a excuser. */
    const rueckstandWort = () => `⚠ LA DECISION DU LOT (« ✕ Ablehnen — Schicht bleibt », motif « ${MARKE} … ») EST RESTEE sur « ${vorher.texte.slice(0, 60)} »`
      + ` — a reprendre au pupitre par « ↩ Entscheidung zurücknehmen » dans KOMMUNIKATION > Abwesenheiten${vorbedingung.length ? " (elle vient d'etre posee par ce tour)" : " (elle datait d'un tour precedent)"}`;
    const wz = await toastWache(page);
    const r = await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".abw-fg-entschieden")].find((x) => n(x.innerText).startsWith(marke));
      const b = z && [...z.querySelectorAll("button")].find((x) => /zur[üu]cknehmen/i.test(n(x.innerText)) && !x.disabled);
      if (!b) return { ok: false, grund: "le bouton « ↩ Entscheidung zurücknehmen » est absent ou ferme sur la ligne" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, marke);
    if (!r.ok) return { statut: "BLOCKED", lu: { vorher, clic: r, rueckstand: rueckstandWort() }, grund: r.grund };

    // La boite EXIGE son motif (« Warum wird die Entscheidung zurückgenommen? »).
    const b = await frageBeantworten(page, "BE-Lauf 07.10 — Ersatz ist abgesprungen, der Konflikt muss erneut entschieden werden.",
      { anker: "chefin-einsatzfreigabe-zurueck · Entscheidung zurücknehmen" });
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite, rueckstand: rueckstandWort() }, grund: `« Entscheidung zurücknehmen — Grund ist Pflicht » : ${b.grund}` };

    // RELECTURE : la ligne tranchee a disparu, la demande est revenue au
    // groupe des OUVERTES (elle y reprend ses deux boutons de decision).
    const nach = await wirkungAbwarten(page, { marke: wz, lesen,
      erfuellt: (x) => x.da && !(x.entschieden || []).some((z) => z.texte.startsWith(marke.slice(0, 24)))
        && (x.offen || []).length > (lu.offen || []).length });
    if (!nach.ok) {
      // Deuxieme lecture, plus tolerante : la ligne a-t-elle au moins quitte
      // les tranchees ? Le compte des ouvertes peut se recalculer plus tard.
      const partie = !((nach.lu || {}).entschieden || []).some((z) => z.texte.startsWith(marke.slice(0, 24)));
      if (!partie) {
        return { statut: nach.refus ? "BLOCKED" : "FAIL",
          lu: { vorher, danach: nach.lu, toasts: nach.toasts, refus: nach.refus, rueckstand: rueckstandWort() },
          grund: `la decision se relit encore comme tranchee apres la reprise (${nach.wartete_s} s) · ${wirkungWort(nach)}` };
      }
      return { statut: "FAIL",
        lu: { vorher, danach: nach.lu, toasts: nach.toasts,
          // La reprise, elle, a bien eu lieu : la ligne a quitte les tranchees.
          // Ce qui manque est la RELECTURE du retour a « offen », pas le geste.
          rueckstand: "aucune decision du lot ne reste : la ligne a quitte les tranchees. Seul le retour de la demande dans les Freigaben OUVERTES ne se relit pas encore — a verifier au pupitre dans KOMMUNIKATION > Abwesenheiten" },
        grund: `la decision a quitte les tranchees mais la demande ne reparait pas dans les Freigaben OUVERTES : l'ecran ne redit pas « wieder offen » · ${wirkungWort(nach)}` };
    }
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ")
          || `aucune : une decision du lot (motif « ${MARKE} … ») attendait d'un tour precedent — elle vient d'etre levee`,
        // La Freigabe est revenue a « offen », son etat d'origine. Ce qui
        // demeure est la TRACE du geste (zurueckgenommenVon / -Grund dans
        // l'objet, une ligne de Verlauf, deux cloches) : elle ne se retire pas
        // et n'est pas censee se retirer.
        rueckstand: vorbedingung.length
          ? "aucun etat change : la Freigabe tranchee par le lot est revenue a « offen », comme elle l'etait. Restent la ligne de Verlauf et les cloches du couple decision/reprise"
          : "aucun etat change : la decision que le lot avait laissee a un tour precedent est levee, la Freigabe est « offen »",
        ecran: "KOMMUNIKATION > Abwesenheiten (la file vit dans AbwesenheitenView, pas dans urlaubverw)",
        zeile_vorher: vorher.texte,
        offene_vorher: (lu.offen || []).length,
        offene_nachher: (nach.lu.offen || []).length,
        offene_zeilen: (nach.lu.offen || []).map((k) => k.texte).slice(0, 4),
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S47 · Projekte › Nachtrag genehmigen / ablehnen.
  //
  //  §9.3 : « nur die Geschäftsführung entscheidet über einen Nachtrag », et
  //  NACHTRAG_UEBERGANG n autorise genehmigt/abgelehnt QUE depuis
  //  « eingereicht ». Les deux issues se jouent donc sur UN Nachtrag fabrique
  //  ici a 0,00 € : un Nachtrag genehmigt entre dans `nachtragErloesCt`, donc
  //  dans le Gewinn du Zahlen-Cockpit — a zero euro il exerce la porte sans
  //  ajouter un centime que l oracle du monde ne connait pas.
  //
  //  Le chemin joue : erfasst → pruefung → eingereicht → ABGELEHNT (motif
  //  obligatoire) → pruefung → eingereicht → GENEHMIGT. Les deux verdicts du
  //  titre, relus chacun dans sa pastille.
  // ------------------------------------------------------------
  "chefin-nachtrag": async (page, o, g) => {
    // ============================================================
    //  23.09.2026 — LA PASTILLE NE DIT PLUS LA CLEF DE LA MACHINE.
    //
    //  ProjekteBereich.jsx rendait `{n.status}` ; depuis le 17.09 elle rend
    //  `tt(NACHTRAG_STATUS_WORT[n.status])` (chercher NACHTRAG_STATUS_WORT
    //  dans projekte/nachtrag.js). La table dit `pruefung → « In Prüfung »`.
    //  Les six pas du circuit comparaient la pastille a la CLEF, par egalite :
    //  « in prüfung » n'est jamais egal a « pruefung », donc les deux passages
    //  par la Prüfung ne pouvaient PLUS se relire — le lot rendait BLOCKED
    //  « le circuit s'arrete avant la decision » sur un ecran parfaitement
    //  juste. Les quatre autres mots se confondent avec leur clef et masquaient
    //  la faute.
    //
    //  On accepte donc la clef ET le mot du concept, et — quand elle ne prete
    //  a aucune confusion — la CLASSE de la pastille (STATUS_CHIP), qui ne
    //  passe par aucune traduction. `pruefung` et `eingereicht` sont toutes
    //  deux orange : celles-la se lisent au mot.
    //
    //  23.09.2026 (second passage) — ET LE MOT SE TRADUIT AUSSI ICI. La
    //  pastille rend `tt(NACHTRAG_STATUS_WORT[n.status])` : « Eingereicht »,
    //  « Genehmigt », « Abgelehnt », « In Prüfung » et « Abgerechnet » ont
    //  toutes leurs cinq traductions dans src/i18n.js ou src/i18n.auto.js. On
    //  reprend donc la table des six langues du lot (WORT). Seul « Erfasst »
    //  n est cle d AUCUN des deux fichiers — ni en capitale ni en minuscule,
    //  verifie dans les deux — : tt() le rend tel quel partout, et c est
    //  pourquoi il reste un temoin nu.
    //
    //  ET SON REPLI PAR LA CLASSE EST RETIRE. `STATUS_CHIP[n.status] || "grau"`
    //  (ProjekteBereich.jsx) rend « grau » pour un statut que la maison ne
    //  connait pas : lire « erfasst » dans cette classe aurait fait passer un
    //  etat INCONNU pour un Nachtrag tout juste saisi, et fait jouer un pas de
    //  plus dessus. Le mot « erfasst » ne se confond avec aucun autre, il n a
    //  besoin d aucun repli.
    // ============================================================
    const STATUS_WORT = {
      erfasst: ["erfasst"],
      pruefung: WORT.in_pruefung,
      eingereicht: WORT.eingereicht,
      genehmigt: WORT.genehmigt,
      abgelehnt: WORT.abgelehnt,
      abgerechnet: WORT.abgerechnet,
    };
    const STATUS_KLASSE = { genehmigt: "gruen", abgelehnt: "rot", abgerechnet: "blau" };
    const istStatus = (zeile, schluessel) => {
      const s = nwort(zeile && zeile.status);
      if ((STATUS_WORT[schluessel] || [schluessel]).some((w) => nwort(w) === s)) return true;
      const k = STATUS_KLASSE[schluessel];
      return !!k && String((zeile && zeile.statusKlasse) || "").split(/\s+/).includes(k);
    };

    // Le temoin du lot porte le NUMERO DU LAUF : « genehmigt » est terminal
    // pour ce geste (NACHTRAG_UEBERGANG.genehmigt = ["abgerechnet"]), donc un
    // temoin a betreff fixe rendait tout rejeu impossible — voir ⓪ plus bas.
    const BETREFF_PRAEFIX = `${MARKE} · Nachtrag`;
    let betreff = `${BETREFF_PRAEFIX} ${LAUF}`;
    const nav = await ecran(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Projekte & Nachträge » (projekte) inatteignable : ${nav.grund}` };

    // ① Ouvrir un projet — l'etage 1 est une liste de cartes cliquables.
    //    `ProjekteBereich` est un morceau A LA DEMANDE (legacy/App.jsx:309) :
    //    juste apres la navigation, un squelette tient sa place. On attend la
    //    liste jusqu'a 40 s avant de dire qu'il n'y a pas de projet (lecon C).
    await bis(() => page.evaluate(() => ({
      karten: document.querySelectorAll(".kf-item.klickbar").length,
      laedt: !!document.querySelector(".skel-lade, .skel"),
      leer: /Noch kein Projekt/i.test(document.body.innerText || ""),
    })), (x) => x.karten > 0 || (x.leer && !x.laedt), 40, 800);
    const projekt = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item.klickbar")][0];
      if (!k) return { ok: false, grund: "aucune carte de projet a l'ecran (« Noch kein Projekt »)" };
      const titel = n((k.querySelector(".kf-item-t") || {}).innerText || "");
      k.scrollIntoView({ block: "center", behavior: "instant" }); k.click();
      return { ok: true, titel };
    });
    if (!projekt.ok) {
      return { statut: "BLOCKED", lu: projekt,
        grund: `${projekt.grund} : un Nachtrag ne peut exister sans projet. Precondition a fabriquer par le pupitre : un Projekt (« ➕ Neues Projekt », ou repris des numeros du plan)` };
    }
    await warten(2500);

    // `marke` designe la ligne : par defaut le betreff du temoin BE-GF2 (les
    // deux verdicts du titre), sinon la liste de fragments que le maillon de
    // service ⑦ lui passe (numero + betreff d un Nachtrag BE-PM). Meme regle
    // que `knopfInKarte` : tous les fragments doivent etre dans la ligne.
    const nachtragLesen = (marke = betreff) => page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const teile = [].concat(marke).filter(Boolean).map(String);
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
      if (!sec) return { sektion: false };
      const k = [...sec.querySelectorAll(".kf-liste .kf-item")].find((x) => teile.every((t) => n(x.innerText).includes(t)));
      if (!k) return { sektion: true, da: false, titel: n(((sec.querySelector(".sec-t") || {}).innerText) || "") };
      const chipEls = [...k.querySelectorAll(".kf-item-h .kf-chip")];
      const chips = chipEls.map((c) => n(c.innerText));
      return {
        sektion: true, da: true,
        nr: chips[0] || null,
        status: chips[1] || null,
        // La CLASSE de la pastille (STATUS_CHIP : eingereicht = orange,
        // genehmigt = gruen) : le mot se traduit, la classe non.
        statusKlasse: chipEls[1] ? n(chipEls[1].className).replace("kf-chip", "").trim() : null,
        boutons: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)).filter(Boolean),
        entscheidzeile: (() => { const f = [...k.querySelectorAll(".fns")].map((x) => n(x.innerText)).find((t) => /^⚖/.test(t)); return f || null; })(),
        texte: n(k.innerText).slice(0, 300),
      };
    }, marke);

    let lu = await nachtragLesen();
    if (!lu.sektion) {
      return { statut: "BLOCKED", lu: { projekt, lu },
        grund: `le projet « ${projekt.titel} » est ouvert mais sa section « NACHTRÄGE » n'est pas rendue` };
    }
    const vorbedingung = [];

    // ============================================================
    //  ⓪ 23.09.2026 — REJOUER NE POUVAIT PLUS RIEN JOUER.
    //
    //  Le temoin portait un betreff FIXE (« BE-GF2 · Nachtrag ») et la recette
    //  le laissait « genehmigt » — c'est ecrit dans son propre `rueckstand`.
    //  Or `NACHTRAG_UEBERGANG.genehmigt` ne mene plus qu a « abgerechnet »
    //  (projekte/nachtrag.js) : au second tour le lot retrouvait son temoin
    //  terminal, ne franchissait AUCUN des six pas, et tombait sur le garde
    //  « une seule des deux issues du titre a ete jouee » — FAIL garanti a
    //  chaque rejeu, sur une application qui a raison.
    //
    //  On cherche donc d abord un temoin du lot ENCORE JOUABLE (erfasst, en
    //  Prüfung, eingereicht, abgelehnt : un lauf coupe en chemin en laisse
    //  un), et on le reprend — c est la lecon E, et cela repare en passant ce
    //  qu un lauf interrompu a laisse. A defaut seulement, on en fabrique un,
    //  marque du numero du lauf pour qu il ne se confonde avec aucun autre.
    // ============================================================
    const lotZeilen = await page.evaluate((praefix) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
      if (!sec) return [];
      return [...sec.querySelectorAll(".kf-liste .kf-item")].map((k) => {
        const c = [...k.querySelectorAll(".kf-item-h .kf-chip")];
        return {
          betreff: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
          status: c[1] ? n(c[1].innerText) : null,
          statusKlasse: c[1] ? n(c[1].className).replace("kf-chip", "").trim() : null,
        };
      }).filter((z) => z.betreff.includes(praefix));
    }, BETREFF_PRAEFIX);
    const wieder = lotZeilen.find((z) => !istStatus(z, "genehmigt") && !istStatus(z, "abgerechnet"));
    if (wieder) {
      betreff = wieder.betreff;
      lu = await nachtragLesen();
      vorbedingung.push(`temoin d'un lauf precedent repris (« ${betreff} », pastille « ${wieder.status} ») au lieu d'en fabriquer un second`);
    }

    // ② Le Nachtrag — fabrique a 0,00 € s'il manque.
    if (!lu.da) {
      // « ➕ Nachtrag frei erfassen » — la saisie LIBRE, pour ce que la machine
      // ne detecte pas. Son absence signifie que le profil n'a pas le domaine
      // `nachtrag` (darfSchreiben), et alors rien de ce lot n'est jouable ici.
      if (!await klick(page, "Nachtrag frei erfassen", { tag: "button" })) {
        return { statut: "BLOCKED", lu: { projekt, lu },
          grund: "le bouton « ➕ Nachtrag frei erfassen » est absent de la section NACHTRÄGE : le droit d'ecriture `nachtrag` manque a ce profil, ou aucun Nachtrag ne peut etre fabrique" };
      }
      await warten(900);
      // ============================================================
      //  17.09.2026 — LE FORMULAIRE REMPLI N ETAIT PAS CELUI QU ON ENVOYAIT.
      //
      //  `[...document.querySelectorAll(".fgrid")].find(grille qui porte un
      //  bouton /Erfassen/i)` prenait la PREMIERE du document. Or l ecran d un
      //  projet en porte plusieurs, et celle de « NACHTRAG-KANDIDATEN — DIE
      //  MASCHINE ERKENNT, DER MENSCH ENTSCHEIDET » (ProjekteBereich.jsx:947)
      //  vient AVANT la section NACHTRÄGE (l.959) : son bouton « ⚖ Als
      //  Nachtrag erfassen » contient bien « erfassen », sans la casse. Des
      //  qu un candidat existe, le betreff partait donc dans la Begründung du
      //  CANDIDAT ; puis `klick("Erfassen", ".fgrid button")`, qui garde le
      //  texte le PLUS COURT, cliquait « ⚖ Erfassen » — le bon bouton, du
      //  formulaire LIBRE, reste VIDE. `nachtragErfassen` (projekte/repository
      //  .js:142) leve alors « Betreff angeben », le toast passe en « err »,
      //  rien n est ecrit, et le lot lisait « ne se relit pas en 25 s ».
      //
      //  On vise donc la grille QUI EST DANS la section NACHTRÄGE, et on
      //  clique SON bouton, jamais un homonyme deux sections plus haut.
      // ============================================================
      const f = await page.evaluate((betreff) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const setI = (el, v) => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(v));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
        if (!sec) return { ok: false, grund: "la section « NACHTRÄGE » n'est pas rendue" };
        // La section NACHTRÄGE ne porte QU'UNE grille : celle du volet libre
        // (ProjekteBereich.jsx:973-996). On la designe par sa PLACE, pas par
        // le mot de son bouton — un libelle passe par `tt()`, une structure non.
        const grid = sec.querySelector(".fgrid");
        if (!grid) {
          return { ok: false,
            grund: "le volet de saisie libre ne s'est pas ouvert DANS la section NACHTRÄGE (aucune .fgrid sous son en-tete)" };
        }
        const champs = [...grid.querySelectorAll("input.inp")];
        if (!champs.length) return { ok: false, grund: "le volet ne porte aucun champ" };
        setI(champs[0], betreff);                       // Betreff
        const betrag = grid.querySelector("input.w-betrag");
        if (betrag) setI(betrag, "0");                  // 0,00 € — aucun euro invente
        const letzte = champs[champs.length - 1];
        if (letzte !== champs[0]) setI(letzte, "BE-Lauf 07.10 — Prüfung der Entscheidungs-Tür (§9.3).");
        // Le champ est RELU : un `setI` sur la mauvaise grille se verrait ici.
        return { ok: true, felder: champs.length, betreff_gesetzt: champs[0].value };
      }, betreff);
      if (!f.ok) return { statut: "BLOCKED", lu: { projekt, f }, grund: `fabrication du Nachtrag impossible : ${f.grund}` };
      if (String(f.betreff_gesetzt || "") !== betreff) {
        return { statut: "FAIL", lu: { projekt, f },
          grund: `le champ « Betreff » du volet libre ne relit pas ce qu'on vient d'y poser (« ${f.betreff_gesetzt} ») : la porte refuserait « Betreff angeben »` };
      }
      await warten(400);
      const w0 = await toastWache(page);
      const abgeschickt = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
        // Le bouton d'envoi du volet libre est le `.btn-dark` de SA grille
        // (l.987) ; l'autre bouton de la grille est « Abbrechen »
        // (`.btn-ghost`). Une classe ne se traduit pas, un libelle si.
        const grid = sec && sec.querySelector(".fgrid");
        const b = grid && [...grid.querySelectorAll("button.btn-dark")].find((x) => !x.disabled);
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return n(b.innerText) || true;
      });
      if (!abgeschickt) {
        return { statut: "FAIL", lu: { projekt, f }, grund: "le bouton « ⚖ Erfassen » du volet libre de la section NACHTRÄGE est introuvable ou desactive" };
      }
      const erschien = await wirkungAbwarten(page, { marke: w0, lesen: nachtragLesen, erfuellt: (x) => x.da });
      if (!erschien.ok) {
        return { statut: erschien.refus ? "BLOCKED" : "FAIL", lu: { ...erschien.lu, toasts: erschien.toasts },
          grund: `le Nachtrag « ${betreff} » ne se relit pas dans la section NACHTRÄGE (${erschien.wartete_s} s) · ${wirkungWort(erschien)}` };
      }
      lu = erschien.lu;
      vorbedingung.push("Nachtrag fabrique a l'ecran, 0,00 € (l'Erlös du projet ne bouge pas)");
    }

    /** Un pas du circuit : le bouton « → <mot> », sa boite quand il tranche,
     *  puis la pastille relue. */
    const pas = async (wort, erwartet, notiz, marke = betreff) => {
      if (notiz) {
        const p = await feldInKarte(page, { karteSel: ".kf-liste .kf-item", marke, feldSel: "input.inp", wert: notiz });
        if (!p.ok) return { ok: false, grund: `le champ « Grund der Entscheidung » est introuvable : ${p.grund}` };
        await warten(300);
      }
      const w = await toastWache(page);
      const r = await knopfInKarte(page, { karteSel: ".kf-liste .kf-item", marke, wort });
      if (!r.ok) return { ok: false, grund: `le bouton « → ${wort} » manque sur le Nachtrag (${r.grund})`, clic: r };
      if (notiz) {
        const b = await frageBeantworten(page, null, { anker: `chefin-nachtrag · ${wort}` });
        if (!b.ok) return { ok: false, grund: `« Bist du sicher? » sur « ${wort} » : ${b.grund}`, boite: b.boite };
      }
      // 17.09.2026 — 30 s jugeaient la file. `nachtragStatus` ecrit
      // `state:nachtrag` puis sa ligne de Verlauf et sa cloche ; et son refus
      // (`nachtragUebergangFehler`, un pas hors du chemin) arrive en toast
      // « err » de 2,6 s, que le lot lisait apres coup, c'est-a-dire jamais.
      const nach = await wirkungAbwarten(page, { marke: w, lesen: () => nachtragLesen(marke),
        erfuellt: (x) => x.da && istStatus(x, erwartet) });
      if (!nach.ok) {
        return { ok: false, lu: nach.lu, toasts: nach.toasts, refus: nach.refus,
          grund: `la pastille du Nachtrag ne passe pas a « ${erwartet} » — elle dit « ${(nach.lu && nach.lu.status) || "rien"} » (classe « ${(nach.lu && nach.lu.statusKlasse) || "—"} », ${nach.wartete_s} s) · ${wirkungWort(nach)}` };
      }
      return { ok: true, lu: nach.lu };
    };

    const etappen = [];

    // ③ Jusqu'a « eingereicht » — les deux verdicts ne partent que de la.
    if (!istStatus(lu, "eingereicht") && !istStatus(lu, "genehmigt") && !istStatus(lu, "abgelehnt")) {
      if (istStatus(lu, "erfasst")) {
        const p = await pas("Prüfung", "pruefung", null);
        if (!p.ok) return { statut: "BLOCKED", lu: { etappen, ...p }, grund: `le circuit s'arrete avant la decision : ${p.grund}` };
        etappen.push({ nach: "pruefung", status: p.lu.status });
      }
      const p2 = await pas("einreichen", "eingereicht", null);
      if (!p2.ok) return { statut: "BLOCKED", lu: { etappen, ...p2 }, grund: `le circuit s'arrete avant la decision : ${p2.grund}` };
      etappen.push({ nach: "eingereicht", status: p2.lu.status });
      lu = p2.lu;
    }

    // ④ PREMIER VERDICT — « abgelehnt (Kunde) », motif obligatoire.
    if (istStatus(lu, "eingereicht")) {
      const p = await pas("abgelehnt", "abgelehnt", "BE-Lauf 07.10 — der Kunde erkennt den Nachtrag nicht an.");
      if (!p.ok) return { statut: "FAIL", lu: { etappen, ...p }, grund: p.grund };
      etappen.push({ nach: "abgelehnt", status: p.lu.status, zeile: p.lu.entscheidzeile });
      lu = p.lu;
    }

    // ⑤ Le refus se RETRAVAILLE (NACHTRAG_UEBERGANG.abgelehnt = ["pruefung"]).
    if (istStatus(lu, "abgelehnt")) {
      const p = await pas("Prüfung", "pruefung", null);
      if (!p.ok) return { statut: "FAIL", lu: { etappen, ...p }, grund: `un refus doit pouvoir repartir en Prüfung : ${p.grund}` };
      etappen.push({ nach: "pruefung", status: p.lu.status });
      const p2 = await pas("einreichen", "eingereicht", null);
      if (!p2.ok) return { statut: "FAIL", lu: { etappen, ...p2 }, grund: p2.grund };
      etappen.push({ nach: "eingereicht", status: p2.lu.status });
      lu = p2.lu;
    }

    // ⑥ SECOND VERDICT — « genehmigt (Kunde) ».
    if (istStatus(lu, "eingereicht")) {
      const p = await pas("genehmigt", "genehmigt", "BE-Lauf 07.10 — Kunde bestätigt, Auftragsnummer folgt.");
      if (!p.ok) return { statut: "FAIL", lu: { etappen, ...p }, grund: p.grund };
      etappen.push({ nach: "genehmigt", status: p.lu.status, zeile: p.lu.entscheidzeile });
      lu = p.lu;
    }

    const abgelehnt = etappen.find((e) => e.nach === "abgelehnt");
    const genehmigt = etappen.find((e) => e.nach === "genehmigt");
    if (!abgelehnt || !genehmigt) {
      return { statut: "FAIL", lu: { projekt, etappen, letzter: lu },
        grund: `une seule des deux issues du titre a ete jouee et relue (abgelehnt: ${!!abgelehnt}, genehmigt: ${!!genehmigt})` };
    }

    // ⑦ MAILLON DE SERVICE — la precondition de « pm-nachtrag-abrechnen ».
    //
    //  POURQUOI ICI. Le lot projektmanager-1 depose (pm-nachtrag-circuit) un
    //  Nachtrag « eingereicht » marque BE-PM, puis veut le facturer
    //  (pm-nachtrag-abrechnen) ; ce dernier pas ne part que de « genehmigt »,
    //  et accorder est reserve a la Geschäftsführung (SCHREIB_BEREICHE.
    //  nachtrag_entscheiden = master, chefin). Le compte projektmanager ne
    //  peut donc jamais fabriquer sa propre precondition : il reste BLOCKED.
    //  La chefin, elle, est deja sur cet ecran, avec ce droit. Elle accorde
    //  ici ce que le lot PM cherchera — et RIEN d autre.
    //
    //  CE QUI EST PRIS POUR CIBLE, ET CE QUI NE L EST PAS. Seule une ligne
    //  « eingereicht » dont la Begründung (« 💬 BE-PM <lauf> … ») ou le
    //  betreff porte « BE-PM », dans les projets dont le titre commence par
    //  « BE- » (BE_PREFIX du lot PM), les huit premiers : exactement la
    //  fenetre que pm-nachtrag-abrechnen ouvre. Les Nachträge de la campagne
    //  (sans marque) et le temoin BE-GF2 de cette recette (betreff
    //  « BE-GF2 · Nachtrag », Begründung « BE-Lauf 07.10 … ») ne portent pas
    //  « BE-PM » et ne sont donc jamais vises. pm-nachtrag-abrechnen
    //  reconnait sa cible par `begruendung.startsWith("BE-PM")` : on note
    //  pour chaque accord si CE critere est rempli (`abrechnen_findet`), pour
    //  que le pupitre sache d avance si le rejeu du lot PM la trouvera.
    //
    //  CE MAILLON NE JUGE PAS. Les deux verdicts du titre sont rendus plus
    //  haut ; ce qui echoue ici se consigne dans lu.pm_vorbereitet_fehler et
    //  ne devient ni un FAIL de la chefin ni un PASS de complaisance. Une
    //  exception ne fait pas tomber la recette : try/catch, consigne.
    //  Rejoue, il ne trouve plus rien d « eingereicht » (accorde hier, ou
    //  deja facture par le lot PM) et rend pm_vorbereitet = [].
    const PM_MARKE = "BE-PM";
    const PM_NOTIZ = "BE-Lauf 07.10 — Freigabe für pm-nachtrag-abrechnen (Vorbedingung)";
    const pmVorbereitet = [];
    const pmFehler = [];
    try {
      /** Toutes les lignes de la section NACHTRÄGE du projet ouvert ; null
       *  tant que la section n est pas rendue (etage 1, ou projet en cours
       *  d ouverture). Memes ancres que `nachtraegeLesen` du lot PM, pour
       *  que ce qu on accorde soit ce qu il relira. */
      const nachtraegeAlle = () => page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
        if (!sec) return null;
        return [...sec.querySelectorAll(".kf-liste .kf-item")].map((k) => {
          const chipEls = [...k.querySelectorAll(".kf-item-h .kf-chip")];
          return {
            nr: chipEls[0] ? n(chipEls[0].innerText) : null,
            status: chipEls[1] ? n(chipEls[1].innerText) : null,
            statusKlasse: chipEls[1] ? n(chipEls[1].className).replace("kf-chip", "").trim() : null,
            betreff: n((k.querySelector(".kf-item-t") || {}).innerText),
            // La Begründung, rendue « 💬 <texte> » dans la ligne meta
            // (ProjekteBereich.jsx) : la seule marque DURABLE du lot PM.
            begruendung: (() => {
              const s = [...k.querySelectorAll(".kf-item-z .fns")].map((x) => n(x.innerText)).find((t) => t.startsWith("💬"));
              return s ? s.replace(/^💬\s*/, "") : "";
            })(),
            // Le champ « Grund der Entscheidung » n est rendu QUE devant une
            // ligne d ou genehmigt/abgelehnt partent — « eingereicht », pour
            // un profil qui decide. Un temoin de STRUCTURE, qui ne se
            // traduit pas, la ou le mot de la pastille passe par tt().
            grundFeld: !!k.querySelector("label.lbl input.inp"),
            uebergaenge: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)).filter((t) => t.startsWith("→")),
          };
        });
      });
      // « eingereicht » : le mot de la pastille dans les SIX langues (un CSS
      // la met en capitales, `nwort` s en charge), OU la pastille orange avec
      // le champ de decision — un temoin de STRUCTURE, la ou le mot passe par
      // tt() ; `pruefung` est orange aussi, mais n a pas ce champ.
      const istEingereicht = (z) => istWort(z.status, "eingereicht")
        || (z.grundFeld && String(z.statusKlasse || "").split(/\s+/).includes("orange"));
      const traegtPM = (z) => String(z.begruendung || "").includes(PM_MARKE) || String(z.betreff || "").includes(PM_MARKE);

      /** L etage 1, la liste des projets — sans section NACHTRÄGE et avec
       *  des cartes cliquables. */
      const listeDa = () => page.evaluate(() => document.querySelectorAll(".kf-item.klickbar").length > 0
        && ![...document.querySelectorAll("section.sec .sec-t")].some((t) => /^NACHTR[ÄA]GE/i.test((t.innerText || "").replace(/\s+/g, " ").trim())));

      /** Retour a l etage 1 : le bouton « ← Alle Projekte » de l en-tete du
       *  projet (la fleche ne se traduit pas, le mot si). A defaut, sortir de
       *  la vue et y revenir REMONTE le composant (offenId repart a null),
       *  comme le fait `zurListe` du lot PM. */
      const zurListe = async () => {
        await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const b = [...document.querySelectorAll(".sec-act button")].find((x) => n(x.innerText).startsWith("←"));
          if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
        });
        let da = await bis(listeDa, (x) => x === true, 15, 400);
        if (!da.ok) {
          await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben", { vue: "todos" });
          await warten(600);
          await ecran(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", 1500);
          da = await bis(listeDa, (x) => x === true, 15, 400);
        }
        return da.ok;
      };

      /** Les titres des cartes du bloc BE, dans l ordre de l ecran — le meme
       *  filtre (`startsWith("BE-")`) que pm-nachtrag-abrechnen. */
      const beProjekte = () => page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return [...document.querySelectorAll(".kf-item.klickbar")]
          .map((k) => n((k.querySelector(".kf-item-t") || {}).innerText)).filter((t) => t.startsWith("BE-"));
      });

      /** Ouvre la carte au titre exact et attend la section NACHTRÄGE. */
      const oeffnen = async (titel) => {
        const ok = await page.evaluate((t) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const k = [...document.querySelectorAll(".kf-item.klickbar")]
            .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText) === t);
          if (!k) return false;
          k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); return true;
        }, titel);
        if (!ok) return { ok: false, grund: `aucune carte ne porte le titre « ${titel} »` };
        const auf = await bis(nachtraegeAlle, (x) => Array.isArray(x), 20, 400);
        return auf.ok ? { ok: true, zeilen: auf.lu }
          : { ok: false, grund: "la carte est cliquee mais la section NACHTRÄGE ne se rend pas (20 s)" };
      };

      if (!await zurListe()) {
        pmFehler.push({ schritt: "zur Liste",
          grund: "l etage 1 (liste des projets) ne se rend pas, ni apres « ← Alle Projekte » ni apres le detour par Meine Aufgaben" });
      } else {
        const fenster = (await beProjekte()).slice(0, 8);
        for (const titel of fenster) {
          const auf = await oeffnen(titel);
          if (!auf.ok) {
            pmFehler.push({ projekt: titel, schritt: "öffnen", grund: auf.grund });
            if (!await zurListe()) break;
            continue;
          }
          const ziele = auf.zeilen.filter((z) => istEingereicht(z) && traegtPM(z));
          for (const z of ziele) {
            // Le numero ET le betreff designent la ligne : le numero seul
            // repart a N-001 dans chaque projet, le betreff seul peut se
            // repeter d un lancement a l autre.
            const marke = [z.nr, z.betreff].filter(Boolean);
            const p = await pas("genehmigt", "genehmigt", PM_NOTIZ, marke);
            if (!p.ok) {
              pmFehler.push({ projekt: titel, nr: z.nr, betreff: z.betreff, schritt: "genehmigt", grund: p.grund });
              continue;
            }
            // La pastille relue deux fois : le MOT (par `pas`) et la CLASSE
            // verte de STATUS_CHIP.genehmigt — celle que le lot PM filtre.
            const nach = await bis(() => nachtragLesen(marke),
              (x) => x.da && String(x.statusKlasse || "").split(/\s+/).includes("gruen"), 15, 400);
            pmVorbereitet.push({
              projekt: titel, nr: z.nr, betreff: z.betreff, begruendung: z.begruendung,
              status_vorher: z.status,
              status_nachher: (nach.lu && nach.lu.status) || (p.lu && p.lu.status) || null,
              klasse_nachher: (nach.lu && nach.lu.statusKlasse) || null,
              pastille_gruen: nach.ok,
              abrechnen_findet: String(z.begruendung || "").startsWith(PM_MARKE),
              notiz: PM_NOTIZ,
            });
            if (!nach.ok) {
              pmFehler.push({ projekt: titel, nr: z.nr, schritt: "Pastille",
                grund: `le mot dit « ${nach.lu && nach.lu.status} » mais la classe « ${nach.lu && nach.lu.statusKlasse} » n est pas verte (15 s)` });
            }
          }
          if (!await zurListe()) {
            pmFehler.push({ projekt: titel, schritt: "zur Liste", grund: "retour a l etage 1 impossible apres ce projet" });
            break;
          }
        }
      }
    } catch (e) {
      pmFehler.push({ schritt: "Ausnahme", grund: String((e && e.message) || e).slice(0, 300) });
    }

    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : le Nachtrag du lot existait deja",
        // « genehmigt » est sans retour pour ce geste : le temoin reste, et le
        // lauf suivant en fabriquera un autre plutot que de rendre FAIL sur
        // celui-ci. Chacun vaut 0,00 € et n'ajoute rien a l'Erlös ni au Gewinn.
        rueckstand: `un Nachtrag « ${betreff} » a 0,00 € reste « genehmigt » sur le projet ${projekt.titel} — il n'ajoute aucun euro a l'Erlös, et il ne se defait pas (NACHTRAG_UEBERGANG.genehmigt = ["abgerechnet"]). Un temoin par lauf, au pupitre de les effacer s'ils genent`
          + (pmVorbereitet.length
            ? ` · ET ${pmVorbereitet.length} Nachtrag/Nachträge marques « ${PM_MARKE} » ont ete ACCORDES par le maillon de service ⑦ : c'est leur precondition, ils sont censes rester « genehmigt » jusqu'a ce que le lot projektmanager les facture (voir pm_vorbereitet pour le detail projet par projet)`
            : ""),
        projekt: projekt.titel,
        nachtrag: `${lu.nr || "?"} · ${betreff} · ${eur(0).trim()}`,
        urteil_1_abgelehnt: abgelehnt,
        urteil_2_genehmigt: genehmigt,
        etappen,
        texte: lu.texte,
        // ⑦ — ce que la chefin a accorde pour le lot PM ; [] quand rien
        // d « eingereicht » ne portait BE-PM. Les echecs du maillon, s il y
        // en a, sous pm_vorbereitet_fehler : jamais dans le verdict.
        pm_vorbereitet: pmVorbereitet,
        ...(pmFehler.length ? { pm_vorbereitet_fehler: pmFehler } : {}),
      },
    };
  },
};

// ============================================================
//  24.09.2026 — « ✎ BEARBEITEN » N EXISTE QUE SUR UN HOMME DEJA NOTE : LA
//  PORTE S OUVRE PAR LA SCHULDFRAGE DU LOT, ET SE REFERME SUR TOUS LES
//  CHEMINS (chefin-note-korrektur).
//
//  CE QUE LE TOUR 4 A MESURE (23.09, 21:00). NOTEN-ÜBERSICHT est vide
//  (« Noch keine Bewertungen. », seize hommes sous `.ma-ohne-note`) : aucune
//  carte, donc aucun « ✎ Bearbeiten » — NotenPosten ne se rend que pour un
//  homme qui porte deja un evenement de note. Le geste refusait, a raison
//  (⑭), de semer un PREMIER point sans avoir vu sa porte de retour.
//
//  LA PORTE QUI EXISTE DEJA. chefin-schuldfrage (PASS le 23.09) laisse dans
//  STELLUNGNAHMEN l affaire du lot « BE-GF2 · Schuldfrage », question
//  ouverte, sans malus, M01 nomme. « ⚠ Verschulden festgestellt » y pose UN
//  evenement de note (verursacherEreignis, source « stellungnahme ») : la
//  carte de M01 parait dans NOTEN-ÜBERSICHT avec « ✎ Bearbeiten » pour ce
//  profil (darfNoteKorrigieren : master, chefin, teamleiter, einsatzleiter).
//  « ↺ Entscheidung zurücknehmen » le retire (schuldEntscheiden « offen »
//  filtre le malus de CETTE affaire, et de nul autre). La porte de retour de
//  cette porte-la est constatee AVANT de poser : « ⚖ Schuldfrage
//  entscheiden » et « ↺ Entscheidung zurücknehmen » vivent dans le meme
//  composant (SchuldZeile), sans garde de role — le meme argument que
//  chefin-schuldfrage, qui a ete PASS dessus.
//
//  LA FICHE SE JOUE ALORS TELLE QUE LE GESTE LA JOUAIT DEJA sur une carte
//  notee : un point objectif pose par les boutons de la carte, puis repris
//  par « ✎ Bearbeiten › motif › ↺ Zurücknehmen » (bewertungLoeschen). La
//  Schuldfrage n ouvre que la porte : le point repris est celui de la
//  recette, jamais le malus de l affaire.
//
//  PUIS LA PORTE SE REFERME, QUEL QUE SOIT LE VERDICT DE LA FICHE, exception
//  comprise : « ↺ Entscheidung zurücknehmen » avec son motif, relu (pastille
//  orange, aucun jeton negatif), puis la carte de l homme relue ABSENTE de
//  NOTEN-ÜBERSICHT (il ne portait rien avant). Un PASS exige la fiche ET la
//  fermeture ; une fermeture ratee est un FAIL qui nomme le malus reste.
//
//  CE QUE L HOMME RECOIT, ET CE QUI RESTE. La note est interne (Wortlaut 32) :
//  M01 ne voit aucun chiffre. `schuldEntscheiden` lui envoie « Stellungnahme
//  abgeschlossen » a la decision, la RETIRE a la reprise et lui repose la
//  demande de version (bitteUmStellungnahme) — ce que chefin-schuldfrage
//  fait deja a chaque tour. Restent au Verlauf deux lignes
//  « schuldfrage_entschieden » et une « bewertung_geloescht ».
//
//  Le geste d avant est garde (`noteKorrekturKern`) : quand le monde porte
//  deja une carte « ✎ » et que l affaire du lot est ouverte, la porte ne
//  s ouvre pas et il joue seul, comme avant. Derriere la porte, il recoit
//  `{ ziel: tuer.name }` et ne joue que sur la carte de cet homme.
// ============================================================
const SCHULD_BETREFF = `${MARKE} · Schuldfrage`;
const TUER_SPUR = "chefin-note-korrektur · Tür";
const TUER_BEGRUENDUNG = `${MARKE} · ${TUER_SPUR} — Verschulden nur gesetzt, damit ✎ Bearbeiten erscheint; wird im selben Geste zurückgenommen.`;
const hatKlasse = (x, k) => String((x && x.klasse) || "").split(/\s+/).includes(k);
const malusChip = (x) => ((x && x.chips) || []).find((c) => /^[-−–]\d/.test(c)) || null;

/** L affaire du lot (section STELLUNGNAHMEN) et les cartes de NOTEN-ÜBERSICHT,
 *  lues ensemble : la porte se juge sur les deux. `bereit` est faux tant que
 *  le squelette de NotationSkelett tient la place des deux sections. */
const tuerLage = (page) => page.evaluate((betreff) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const titel = (s) => n(((s.querySelector(".sec-t") || {}).innerText) || "");
  const secs = [...document.querySelectorAll("section.sec")];
  const stell = secs.find((s) => /STELLUNGNAHMEN/i.test(titel(s)));
  const noten = secs.find((s) => /NOTEN-ÜBERSICHT/i.test(titel(s)));
  const bereit = !!(stell && noten) && !document.querySelector(".skel-lade");
  const k = stell ? [...stell.querySelectorAll(".st-liste .kf-item")].find((x) => n(x.innerText).includes(betreff)) : null;
  const zeile = k ? k.querySelector(".st-schuld") : null;
  const chipEls = zeile ? [...zeile.querySelectorAll(".kf-chip")] : [];
  const karten = noten ? [...noten.querySelectorAll(".st-liste .kf-item")].map((c) => ({
    name: n((c.querySelector(".kf-item-t") || {}).innerText),
    bearbeiten: !!c.querySelector(".noten-posten .linkbtn, .noten-posten-z"),
  })) : [];
  return {
    bereit,
    affaire: k ? {
      name: zeile ? n((zeile.querySelector("b") || {}).innerText) : null,
      // SchuldZeile : rot = Verschulden festgestellt, orange = offen,
      // gruen = kein Verschulden. La classe ne passe par aucune traduction.
      klasse: chipEls[0] ? n(chipEls[0].className).replace("kf-chip", "").trim() : null,
      wort: chipEls[0] ? n(chipEls[0].innerText) : null,
      chips: chipEls.map((c) => n(c.innerText)),
      zeile: zeile ? n(zeile.innerText).slice(0, 400) : null,
    } : null,
    karten,
    korrekturTor: karten.some((c) => c.bearbeiten),
  };
}, SCHULD_BETREFF);

/** Ouvre la porte : « ⚖ Schuldfrage entscheiden », le motif marque, puis
 *  « ⚠ Verschulden festgestellt » ; relu quand l affaire est rouge ET que la
 *  carte de l homme porte « ✎ Bearbeiten ». `gesetzt` dit si le clic qui
 *  pose le malus est parti : a partir de la, la fermeture est due. */
async function schuldTuerOeffnen(page, lage) {
  const a = lage.affaire;
  const name = a.name;
  const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: SCHULD_BETREFF, wort: "Schuldfrage entscheiden" });
  if (!r.ok) {
    return { ok: false, gesetzt: false, statut: "BLOCKED", lu: { lage, clic: r },
      grund: `le bouton « ⚖ Schuldfrage entscheiden » manque sur « ${SCHULD_BETREFF} » (${r.grund}) : « ↺ Entscheidung zurücknehmen » nait du meme composant, rien ne prouve qu il serait offert — aucun malus n est pose` };
  }
  await warten(500);
  const pose = await feldInKarte(page, { karteSel: ".st-liste .kf-item", marke: SCHULD_BETREFF, feldSel: ".st-schuld input.inp", wert: TUER_BEGRUENDUNG });
  if (!pose.ok) {
    return { ok: false, gesetzt: false, statut: "FAIL", lu: { lage, champ: pose },
      grund: `le champ « Begründung » de la Schuldfrage ne s est pas ouvert : ${pose.grund} — aucun malus n est pose` };
  }
  await warten(300);
  const wv = await toastWache(page);
  const r2 = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: SCHULD_BETREFF, wort: "Verschulden festgestellt" });
  if (!r2.ok) {
    return { ok: false, gesetzt: false, statut: "FAIL", lu: { lage, clic: r2 },
      grund: `le bouton « ⚠ Verschulden festgestellt » est absent ou ferme alors que le motif est saisi (${r2.grund}) — aucun malus n est pose` };
  }
  const auf = await wirkungAbwarten(page, { marke: wv, lesen: () => tuerLage(page),
    erfuellt: (x) => !!x.affaire && hatKlasse(x.affaire, "rot") && x.karten.some((c) => c.name === name && c.bearbeiten) });
  if (!auf.ok) {
    return { ok: false, gesetzt: true, statut: auf.refus ? "BLOCKED" : "FAIL", lu: { lage: auf.lu, toasts: auf.toasts },
      grund: `la porte ne s ouvre pas : « ${SCHULD_BETREFF} » ne se relit pas « Verschulden festgestellt » avec la carte « ✎ Bearbeiten » de ${name} dans NOTEN-ÜBERSICHT (${auf.wartete_s} s) · ${wirkungWort(auf)}` };
  }
  return { ok: true, gesetzt: true, name, lage: auf.lu, wartete_s: auf.wartete_s, malus: malusChip(auf.lu.affaire) };
}

/** Referme la porte : « ↺ Entscheidung zurücknehmen » (motif obligatoire),
 *  relu orange et sans jeton negatif ; puis la carte de l homme relue
 *  ABSENTE. Rend { schuldZu, karteWeg, ok, noetig, grund }. */
async function schuldTuerSchliessen(page, o, name) {
  let lage = (await bis(() => tuerLage(page), (x) => x.bereit, 15, 700)).lu;
  if (!lage.bereit) {
    const nav = await ecran(page, o, "PLANUNG", "Notation & Stellungnahme", 3000);
    if (!nav.ok) return { ok: false, schuldZu: false, karteWeg: false, grund: `ecran « Notation & Stellungnahme » inatteignable pour refermer la porte : ${nav.grund}` };
    lage = (await bis(() => tuerLage(page), (x) => x.bereit, 40, 700)).lu;
    if (!lage.bereit) return { ok: false, schuldZu: false, karteWeg: false, grund: "l ecran Notation ne se rend pas (squelette) : la porte n a pas pu etre refermee" };
  }
  const a = lage.affaire;
  if (!a) return { ok: false, schuldZu: false, karteWeg: false, lu: lage, grund: `l affaire « ${SCHULD_BETREFF} » a disparu de STELLUNGNAHMEN : la reprise n a plus de porte` };
  const offen = (x) => !!x.affaire && hatKlasse(x.affaire, "orange") && !malusChip(x.affaire);
  let noetig = false;
  let wartete = 0;
  if (!offen(lage)) {
    noetig = true;
    const wz = await toastWache(page);
    const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: SCHULD_BETREFF, wort: "Entscheidung zurücknehmen" });
    if (!r.ok) return { ok: false, schuldZu: false, karteWeg: false, noetig, lu: lage, grund: `le bouton « ↺ Entscheidung zurücknehmen » manque sur l affaire (${r.grund})` };
    const b = await frageBeantworten(page, "BE-Lauf 07.10 — Korrektur-Tür geschlossen, die Feststellung wird zurückgenommen.",
      { anker: `${TUER_SPUR} · schließen` });
    if (!b.ok) return { ok: false, schuldZu: false, karteWeg: false, noetig, lu: lage, grund: `« Entscheidung zur Schuldfrage zurücknehmen? » : ${b.grund}` };
    const zu = await wirkungAbwarten(page, { marke: wz, lesen: () => tuerLage(page), erfuellt: offen });
    if (!zu.ok) {
      return { ok: false, schuldZu: false, karteWeg: false, noetig, lu: zu.lu, toasts: zu.toasts,
        grund: `l affaire ne revient pas a « Schuldfrage offen » sans jeton negatif (${zu.wartete_s} s) · ${wirkungWort(zu)}` };
    }
    lage = zu.lu;
    wartete = zu.wartete_s;
  }
  // L homme ne portait RIEN avant la porte : sa carte doit quitter la liste.
  const weg = await bis(() => tuerLage(page), (x) => x.bereit && !x.karten.some((c) => c.name === name), 60, 800);
  return { ok: weg.ok, schuldZu: true, karteWeg: weg.ok, noetig, wartete_s: wartete,
    lu: { affaire: (weg.lu && weg.lu.affaire) || lage.affaire, karten: ((weg.lu && weg.lu.karten) || []).map((c) => c.name).slice(0, 8) },
    grund: weg.ok ? "" : `l affaire est rouverte sans malus, mais la carte de ${name} reste dans NOTEN-ÜBERSICHT : il porte encore un point (celui de la fiche ?)` };
}

const noteKorrekturKern = GESTE["chefin-note-korrektur"];

GESTE["chefin-note-korrektur"] = async (page, o, g) => {
  const nav = await ecran(page, o, "PLANUNG", "Notation & Stellungnahme", 3000);
  if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Notation & Stellungnahme » inatteignable : ${nav.grund}` };
  const erst = await bis(() => tuerLage(page), (x) => x.bereit, 40, 700);
  const lage0 = erst.lu;
  if (!lage0.bereit) {
    return { statut: "BLOCKED", lu: lage0,
      grund: `l ecran « Notation & Stellungnahme » ne se rend pas en ${erst.wartete_s} s (ni STELLUNGNAHMEN ni NOTEN-ÜBERSICHT) : rien n est pose tant que l ecran n a pas parle` };
  }
  const aff0 = lage0.affaire;
  const rotAmAnfang = !!aff0 && hatKlasse(aff0, "rot");

  // ① Le monde porte deja une carte « ✎ », et l affaire du lot est ouverte :
  //    pas de porte a ouvrir, le geste d avant joue seul.
  if (lage0.korrekturTor && !rotAmAnfang) {
    const r = (await noteKorrekturKern(page, o, g)) || {};
    return { ...r, lu: { ...(r.lu || {}), tuer: "non ouverte : une carte « ✎ Bearbeiten » existait deja dans NOTEN-ÜBERSICHT" } };
  }

  // ② La porte. Une affaire du lot deja ROUGE a l arrivee est une porte
  //    laissee ouverte (par ce geste, ou par chefin-schuldfrage) : elle est
  //    reprise telle quelle, et refermee a la fin comme les autres.
  let tuer;
  if (rotAmAnfang) {
    tuer = { ok: true, gesetzt: true, geerbt: true, name: aff0.name, lage: lage0, malus: malusChip(aff0),
      von: String(aff0.zeile || "").includes(TUER_SPUR) ? "ce geste, a un tour precedent" : "chefin-schuldfrage, a un tour precedent" };
  } else if (!aff0) {
    return { statut: "BLOCKED", lu: { lage: lage0, rueckstand: "aucun : rien n a ete pose sur la note de personne" },
      grund: `NOTEN-ÜBERSICHT ne porte aucune carte « ✎ Bearbeiten », et l affaire du lot « ${SCHULD_BETREFF} » n est pas dans STELLUNGNAHMEN : c est elle, fabriquee et laissee ouverte par chefin-schuldfrage, qui ouvre la porte de correction. Precondition : rejouer chefin-schuldfrage (be-lauf --profil gf --anker chefin-schuldfrage --register-nur PASS). Rien n a ete pose` };
  } else if (!aff0.name) {
    return { statut: "BLOCKED", lu: { lage: lage0, rueckstand: "aucun : rien n a ete pose sur la note de personne" },
      grund: `l affaire « ${SCHULD_BETREFF} » ne nomme aucun Mitarbeiter : « Verschulden festgestellt » n aurait personne a noter, la porte ne peut pas s ouvrir` };
  } else if (!hatKlasse(aff0, "orange")) {
    return { statut: "BLOCKED", lu: { lage: lage0, rueckstand: "aucun : rien n a ete pose sur la note de personne" },
      grund: `l affaire « ${SCHULD_BETREFF} » porte « ${aff0.wort} » (classe « ${aff0.klasse} ») : ni ouverte ni rouge, la porte ne s ouvre pas depuis cet etat` };
  } else {
    tuer = await schuldTuerOeffnen(page, lage0);
  }

  // ③ La fiche, seulement derriere une porte ouverte et relue.
  let r = null;
  if (tuer.ok) {
    try { r = (await noteKorrekturKern(page, o, g, { ziel: tuer.name })) || {}; }
    catch (e) { r = { statut: "FAIL", lu: null, grund: `exception pendant la fiche : ${String((e && e.message) || e).slice(0, 200)}` }; }
  }

  // ④ La porte se referme sur TOUS les chemins ou le malus a pu etre pose.
  let zu = { ok: true, schuldZu: true, karteWeg: true, noetig: false, grund: "" };
  if (tuer.gesetzt) {
    try { zu = await schuldTuerSchliessen(page, o, tuer.name); }
    catch (e) { zu = { ok: false, schuldZu: false, karteWeg: false, grund: `exception pendant la fermeture : ${String((e && e.message) || e).slice(0, 200)}` }; }
    if (!zu.schuldZu) {
      // Un second essai : un echec ici laisse un malus sur un homme reel.
      await warten(5000);
      try { const z2 = await schuldTuerSchliessen(page, o, tuer.name); zu = { ...z2, ersterGrund: zu.grund, zweiterVersuch: true }; }
      catch (e) { zu = { ...zu, zweiterGrund: String((e && e.message) || e).slice(0, 200) }; }
    }
  }
  const tuerRueckstand = !tuer.gesetzt ? "aucun : la porte ne s est pas ouverte, rien n a ete pose"
    : !zu.schuldZu ? `⚠ LE MALUS ${tuer.malus || "de la Schuldfrage"} EST RESTE sur la note INTERNE de ${tuer.name} — a reprendre au pupitre par « ↺ Entscheidung zurücknehmen » sur « ${SCHULD_BETREFF} » : ${zu.grund}`
      : !zu.karteWeg ? `la Schuldfrage est rouverte sans malus, mais ${tuer.name} reste dans NOTEN-ÜBERSICHT : ${zu.grund}`
        : `aucun : « ${SCHULD_BETREFF} » est revenue a « Schuldfrage offen », sans malus, et ${tuer.name} a quitte NOTEN-ÜBERSICHT`;
  const tuerLu = {
    geoeffnet: !!tuer.gesetzt, geerbt: !!tuer.geerbt, von: tuer.von || "ce geste", mitarbeiter: tuer.name || null,
    malus: tuer.malus || null, oeffnen_s: tuer.wartete_s == null ? null : tuer.wartete_s,
    schliessen: { schuld_zu: zu.schuldZu, karte_weg: zu.karteWeg, noetig: zu.noetig, zweiter_versuch: !!zu.zweiterVersuch, grund: zu.grund || "" },
  };

  if (!tuer.ok) {
    return { statut: tuer.statut || "FAIL", lu: { ...(tuer.lu || {}), tuer: tuerLu, rueckstand: tuerRueckstand }, grund: tuer.grund };
  }
  const kernLu = r.lu || {};
  const kernRueckstand = kernLu.rueckstand || "";
  if (r.statut !== "PASS") {
    return { statut: r.statut || "FAIL", lu: { ...kernLu, tuer: tuerLu, rueckstand: [kernRueckstand, tuerRueckstand].filter(Boolean).join(" · ") },
      grund: r.grund || "la fiche n a rendu aucun statut" };
  }
  if (kernLu.mitarbeiter && kernLu.mitarbeiter !== tuer.name) {
    return { statut: "FAIL", lu: { ...kernLu, tuer: tuerLu, rueckstand: [kernRueckstand, tuerRueckstand].filter(Boolean).join(" · ") },
      grund: `la fiche a ete jouee sur la carte de ${kernLu.mitarbeiter}, pas sur celle que la porte a ouverte (${tuer.name}) : le point pose et repris n est pas celui que ce geste promettait` };
  }
  if (!zu.ok) {
    return { statut: "FAIL", lu: { ...kernLu, tuer: tuerLu, rueckstand: [kernRueckstand, tuerRueckstand].filter(Boolean).join(" · ") },
      grund: `la fiche est jouee et relue (point pose puis repris sur ${tuer.name}), mais la porte ne se referme pas : ${zu.grund}` };
  }
  return { statut: "PASS", lu: {
    ...kernLu,
    vorbedingung: [tuer.geerbt ? `porte laissee ouverte par ${tuer.von}, reprise` : `porte ouverte par « ${SCHULD_BETREFF} » : Verschulden festgestellt sur ${tuer.name} (motif « ${TUER_SPUR} »), carte « ✎ Bearbeiten » relue`,
      kernLu.vorbedingung].filter(Boolean).join(" ; "),
    tuer: tuerLu,
    rueckstand: [kernRueckstand, tuerRueckstand].filter(Boolean).join(" · "),
  } };
};

// ============================================================
//  24.09.2026 — LA FREIGABE-PROBE, COTE GESCHAEFTSFUEHRUNG (decision n°5 :
//  « fais tout pour avoir 100 % », variante SANS PAIE).
//
//  CE QUE LES QUATRE CONSOMMATEURS ATTENDENT. einsatzleiter-freigabe-decider,
//  einsatzleiter-freigabe-zuruecknehmen (einsatzleiter-4), chefin-einsatz-
//  freigabe-zurueck (ce lot) et einsatzleiter-unbest-fall-erledigt
//  (einsatzleiter-3) veulent une Einsatz-Freigabe « offen » nee d un Urlaub
//  GENEHMIGT de m01 sur une Schicht du moyeu, et le Planungs-Fall que le
//  meme conge fait naitre sur une Zuweisung deja confirmee.
//
//  POURQUOI LE SAMEDI, LU DANS LE CODE (et pas suppose) :
//   · le formulaire du Mitarbeiter accepte un samedi : AntragModal.ok
//     (App.jsx:15406-15453) ne juge que la presence et la FORME de la date
//     (`abwesenheitDatumFehler`, abwesenheit/logic.js:539-548, `istTagesDatum`)
//     et le chevauchement de meme type ; `submit` (App.jsx:13504-13611) et la
//     porte `abwesenheitTor.erfassen` (abwesenheit/repository.js:92-117) ne
//     jugent rien d autre. Aucun jour de la semaine n est refuse ;
//   · accorder ne decompte rien : `urlaubVerbuchen` sort sur
//     `!(urlaubstage(von, bis) > 0)` (verwaltung/repository.js:1811) et
//     `urlaubstage` ne compte que les jours ouvres (verwaltung/logic.js:
//     974-985) ; le Nachweis non plus (`jeTag` saute samedi et dimanche,
//     lohn/nachweis.js:1133-1141) ;
//   · la Freigabe s ouvre quand meme : la promesse de `urlaubVerbuchen` se
//     RESOUT ({ tage: 0 }), et son `.then` appelle `freigabeAnfordern`
//     (App.jsx:8182-8188), qui lit `einsaetzeImZeitraum` (woche.js:535-575 :
//     un filtre de DATE sur les sept jours de `weekEinsaetze`, woche.js:384)
//     puis `einsatzFreigabeAnfordern` (verwaltung/repository.js:1864-1907),
//     sans aucune garde de jour ;
//   · le Planungs-Fall nait a la lecture du Wochenplan par un profil qui
//     l ecrit (App.jsx:4380-4393 → `abwesenheitAbgleichen`,
//     bestaetigung/repository.js:653-706) quand la Zuweisung du samedi est
//     VERTE et que m01 est absent ce jour-la (`buildAbsences`, woche.js:712 :
//     tous les jours de la periode, samedi compris) ;
//   · le retour existe : `urlaubStornieren` rend « hinfällig » une Freigabe
//     encore « offen » d un conge qui n a rien decompte — c est le cas ecrit
//     en toutes lettres (« un congé posé sur un week-end », verwaltung/
//     repository.js:2317-2358) —, avec une cloche a m01.
//
//  LES DEUX GESTES DE CE LOT :
//   « urlaub-samstag-genehmigen » (nach-vorspiel, APRES be-hub et le depot de
//     m01, AVANT le profil einsatzleiter) : la chefin accorde LA demande de
//     m01 marquee « BE-EL2 Freigabe-Probe » pour le 10.10, relit la Freigabe
//     « offen », fait naitre le Planungs-Fall par une lecture du plan, puis
//     un rechargement et la relecture des deux faits.
//   « urlaub-samstag-storno » (fin de tour, RETRAIT, seulement quand les
//     quatre consommateurs sont PASS) : remet d abord « offen » une decision
//     de Freigabe qui porte NOTRE marque (EL4 ou GF2 — jamais une autre),
//     storne la demande (« → stornieren », motif obligatoire), relit la
//     demande « storniert » et la Freigabe « ⊘ hinfällig ».
//  Jamais un conge de la campagne : chaque lecture exige m01, la marque et le
//  10.10 dans la MEME ligne.
// ============================================================
const FP_MARKE = "BE-EL2 Freigabe-Probe";
const FP_TAG = "2026-10-10";
/** Le meme jour tel que `dateLabel` l ecrit dans la file des Freigaben
 *  (toLocaleDateString, jour, mois, annee a deux chiffres) : « 10.10.26 » en
 *  allemand, « 10/10/26 » ailleurs. Des chiffres, jamais un mot. */
const FP_TAG_ANZEIGE = "(^|[^0-9])10[./-]10[./-](20)?26([^0-9]|$)";
const FP_M01 = BE_HUB.m01;
/** L ordre des six groupes de l ecran Anträge (App.jsx:8468) : des CLEFS de
 *  la machine, jamais les mots traduits des titres. Le groupe d une ligne est
 *  la section de rang i qui suit la section « ☎ » de la saisie bureau. */
const FP_REIHE = ["eingereicht", "in_pruefung", "rueckfrage", "genehmigt", "abgelehnt", "storniert"];
const FP_OFFEN = ["eingereicht", "in_pruefung", "rueckfrage"];
/** Les seules decisions de Freigabe que ce lot a le droit de reprendre : les
 *  siennes et celles de l ancre einsatzleiter-freigabe-decider. */
const FP_EIGENE_MARKEN = ["VT2609-BE-EL4", MARKE];
const FP_SEK = 240;

const fpN = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Les lignes d Anträge de la Freigabe-Probe : m01 dans le titre, la marque
 *  dans le detail, le 10.10 (ISO) dans la ligne de dates — les trois dans la
 *  MEME ligne. Le statut est le RANG de la section, pas un mot. */
const fpAntraegeLesen = (page) => page.evaluate(({ marke, tag, name, reihe }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const secs = [...document.querySelectorAll("section.sec")];
  const tel = secs.findIndex((s) => n((s.querySelector(".sec-n") || {}).innerText) === "☎");
  if (tel < 0) return { da: false, zeilen: [], sektionen: secs.map((s) => n((s.querySelector(".sec-n") || {}).innerText)).slice(0, 12) };
  const gruppen = secs.slice(tel + 1, tel + 1 + reihe.length);
  const zeilen = [];
  gruppen.forEach((s, gi) => {
    for (const r of s.querySelectorAll(".antrag-row")) {
      const titel = n((r.querySelector(".antrag-t") || {}).innerText);
      const detail = n((r.querySelector(".antrag-d") || {}).innerText);
      const meta = n((r.querySelector(".antrag-m") || {}).innerText);
      if (!titel.includes(name) || !detail.includes(marke) || !meta.includes(tag)) continue;
      const btns = r.querySelector(".antrag-btns");
      const ok = btns ? btns.querySelector("button.ok") : null;
      zeilen.push({
        status: reihe[gi] || null, titel, detail: detail.slice(0, 200), meta,
        ok: !!ok, okAus: !!(ok && ok.disabled), no: !!(btns && btns.querySelector("button.no")),
        pille: String(((btns && btns.querySelector(".stpill")) || {}).className || ""),
        links: btns ? btns.querySelectorAll("span.no-print button.linkbtn").length : 0,
      });
    }
  });
  return { da: true, gruppen: gruppen.length, zeilen };
}, { marke: FP_MARKE, tag: FP_TAG, name: FP_M01, reihe: FP_REIHE });

/** Clique, dans LA ligne de la Freigabe-Probe au statut donne, la porte
 *  `art` : « ok » (Genehmigen), « storno » (le 2e des trois liens d une ligne
 *  accordee : → ablehnen, → stornieren, → offen — App.jsx:8581-8602 ; la
 *  boite qui suit le confirme par sa STRUCTURE), « offen » (le dernier lien).
 *  Le clic se mesure : dans la fenetre, et non recouvert. */
const fpKnopf = (page, status, art) => page.evaluate(({ marke, tag, name, reihe, status, art }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const secs = [...document.querySelectorAll("section.sec")];
  const tel = secs.findIndex((s) => n((s.querySelector(".sec-n") || {}).innerText) === "☎");
  const gi = reihe.indexOf(status);
  const s = tel >= 0 && gi >= 0 ? secs[tel + 1 + gi] : null;
  if (!s) return { ok: false, grund: `la section du groupe « ${status} » est introuvable` };
  const r = [...s.querySelectorAll(".antrag-row")].find((x) => n((x.querySelector(".antrag-t") || {}).innerText).includes(name)
    && n((x.querySelector(".antrag-d") || {}).innerText).includes(marke) && n((x.querySelector(".antrag-m") || {}).innerText).includes(tag));
  if (!r) return { ok: false, grund: `aucune ligne de la Freigabe-Probe dans le groupe « ${status} »` };
  const btns = r.querySelector(".antrag-btns");
  const links = btns ? [...btns.querySelectorAll("span.no-print button.linkbtn")] : [];
  let b = null;
  if (art === "ok") b = btns ? btns.querySelector("button.ok") : null;
  else if (art === "storno") b = links.length === 3 ? links[1] : null;
  else if (art === "offen") b = links[links.length - 1] || null;
  if (!b) return { ok: false, grund: `la ligne n offre pas la porte « ${art} » (${links.length} lien(s))` };
  if (b.disabled) return { ok: false, grund: `la porte « ${art} » est fermee${b.title ? ` (« ${b.title} »)` : ""}` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const q = b.getBoundingClientRect();
  const cx = Math.round(q.left + q.width / 2), cy = Math.round(q.top + q.height / 2);
  if (!(q.width > 0 && q.height > 0) || cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) {
    return { ok: false, grund: `la porte « ${art} » tombe hors de la fenetre (${cx},${cy})` };
  }
  const dessus = document.elementFromPoint(cx, cy);
  if (!dessus || !(dessus === b || b.contains(dessus))) return { ok: false, grund: `la porte « ${art} » est recouverte en ${cx},${cy}` };
  b.click();
  return { ok: true, text: n(b.innerText) };
}, { marke: FP_MARKE, tag: FP_TAG, name: FP_M01, reihe: FP_REIHE, status, art });

/** La file « ⚖ EINSATZ FREIGEBEN » (AbwesenheitenView.jsx:181-289), pour m01
 *  au 10.10 seulement : les cas « offen » (`.kf-item.orange`, qui portent la
 *  puce du Kasten « BE-EL2 … ») et les lignes tranchees (`.abw-fg-entschieden`,
 *  signe ✓ ✕ ⊘ en tete — FREIGABE_ZEICHEN, abwesenheit/logic.js:386-394). */
const fpFreigabeLesen = (page) => page.evaluate(({ name, tagRe, marken }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const re = new RegExp(tagRe);
  const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⚖");
  if (!sec) return { da: false, skelett: !!document.querySelector(".skel-lade, .skel"), offen: [], entschieden: [] };
  const offen = [...sec.querySelectorAll(".kf-item.orange")].map((k) => n(k.innerText))
    .filter((t) => t.includes(name) && re.test(t) && /BE-EL2/.test(t)).map((t) => ({ texte: t.slice(0, 320) }));
  const entschieden = [...sec.querySelectorAll(".abw-fg-entschieden")]
    .map((z) => ({ t: n(z.innerText), rueckweg: !!z.querySelector("button") }))
    .filter((z) => z.t.includes(name) && re.test(z.t))
    .map((z) => ({ texte: z.t.slice(0, 260), zeichen: [...z.t][0] || "", rueckweg: z.rueckweg, unser: marken.some((m) => z.t.includes(m)) }));
  return { da: true, offen, entschieden };
}, { name: FP_M01, tagRe: FP_TAG_ANZEIGE, marken: FP_EIGENE_MARKEN });

/** Les Planungs-Fälle ouverts (UnbestaetigtBoard.jsx:550-565) de m01 au
 *  10.10 sur un Kasten « BE-EL2 » : la description est ecrite par la maison
 *  (`abwesenheitFallText`, bestaetigung/absenz.js:40-43), la date en ISO. */
const fpFallLesen = (page) => page.evaluate(({ name, tag }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const faelle = [...document.querySelectorAll(".ub-fall")].map((f) => ({
    kopf: n((f.querySelector(".ub-fall-t b") || {}).innerText), text: n((f.querySelector(".ub-fall-b") || {}).innerText).slice(0, 260) }));
  return { da: !!document.querySelector(".ub"), anzahl: faelle.length,
    unser: faelle.filter((f) => f.kopf === name && f.text.includes(tag) && /BE-EL2/.test(f.text)) };
}, { name: FP_M01, tag: FP_TAG });

/** Le samedi du moyeu sur le Wochenplan : la carte « BE-EL2 Probekasten … »
 *  de la colonne du samedi, m01 dessus, et SA couleur (classe bst-nm-*). */
async function fpSamstag(page, o, g) {
  const d = BE_HUB.samstag(g);
  if (d == null) return { ok: false, grund: `le jour du geste (${(g && g.tag) || "?"}) ne laisse pas de samedi au moyeu` };
  const w = await arbeitsWoche(page, o, g);
  if (!w.ok) return { ok: false, grund: `semaine du geste : ${w.grund}` };
  const titel = BE_HUB.titel(g);
  const r = await bis(async () => (await eigeneKarten(page, titel)).find((k) => k.d === d) || null, (k) => !!k, 60, 800);
  if (!r.ok) return { ok: false, grund: `aucune carte « ${titel} » dans la colonne du samedi (n° ${d}) en ${r.wartete_s} s` };
  const karte = r.lu;
  if (!(karte.namen || []).some((x) => fpN(x) === fpN(FP_M01))) return { ok: false, grund: `la carte « ${titel} » du samedi ne porte pas ${FP_M01} (${(karte.namen || []).join(", ") || "personne"})` };
  const f = await farbeAufKarte(page, d, titel, FP_M01);
  return { ok: true, d, titel, namen: karte.namen, farbe: (f && f.farbe) || "" };
}

/** Attend un fait (lecture rendue par `lesen`) en ecoutant la porte : un
 *  toast « err » tranche tout de suite et se cite. Les « warn » se gardent
 *  sans trancher — l accord d un conge sur une Schicht planifiee en pose un,
 *  « ⚠ 1 geplante Schicht(en) … », qui est justement l effet attendu. */
async function fpAbwarten(page, marke, lesen, erfuellt, sekunden = FP_SEK) {
  const t0 = Date.now();
  let lu = null;
  let toasts = [];
  for (;;) {
    try { lu = await lesen(); } catch { lu = null; }
    toasts = (await toastsSeit(page, marke)) || toasts;
    if (lu && erfuellt(lu)) return { ok: true, lu, toasts, wartete_s: Math.round((Date.now() - t0) / 1000) };
    const err = toasts.find((t) => t.typ === "err");
    if (err) return { ok: false, lu, toasts, refus: err.text, wartete_s: Math.round((Date.now() - t0) / 1000) };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, lu, toasts, refus: null, wartete_s: Math.round((Date.now() - t0) / 1000) };
    await warten(1000);
  }
}

/** Un rechargement, UN SEUL, apres que la page a fini d ecrire : puis la
 *  barre laterale doit revenir. */
async function fpNeuLaden(page) {
  const schreib = await schreibungenAbwarten(page, FP_SEK);
  if (!schreib.ok) return { ok: false, schreib, grund: `${schreib.inFlight} ecriture(s) encore en vol apres ${FP_SEK} s : on ne recharge pas par-dessus` };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { return { ok: false, schreib, grund: `rechargement : ${String((e && e.message) || e).slice(0, 120)}` }; }
  const nav = await bis(() => page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false), (x) => x === true, 60, 500);
  return nav.ok ? { ok: true, schreib } : { ok: false, schreib, grund: "aucune barre laterale 60 s apres le rechargement" };
}

const fpAntr = (page, o) => naviZu(page, o, "KOMMUNIKATION", "Anträge", { vue: "antr" });
const fpAbw = (page, o) => naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten", { vue: "abwesenheiten" });
const fpUnbest = (page, o) => naviZu(page, o, "KOMMUNIKATION", "Bestätigungen", { vue: "unbest" });

/** La demande de m01 accordee (genehmigt), relue apres un geste d accord. */
async function fpGenehmigen(page, o, offen) {
  // LA PORTE DE RETOUR SE MESURE AVANT DE POSER. « ✓ Genehmigen » et
  // « Ablehnen » ne sont rendus que sous `darfEntscheiden(a.typ)`
  // (App.jsx:8554-8561) ; « → stornieren » d une demande accordee l est sous
  // la MEME condition (App.jsx:8567, 8586-8601). Voir les deux premiers, sur
  // CETTE ligne, prouve que le troisieme sera offert a ce compte.
  if (!offen.ok || !offen.no || offen.okAus) {
    return { ok: false, statut: "BLOCKED", grund: `la demande de la Freigabe-Probe (« ${offen.status} ») ne porte pas ses deux portes de decision (Genehmigen ${offen.ok ? (offen.okAus ? "fermee" : "ouverte") : "absente"}, Ablehnen ${offen.no ? "presente" : "absente"}) : sans elles, rien ne prouve que « → stornieren » sera offert — on n accorde rien` };
  }
  const wache = await toastWache(page);
  const k = await fpKnopf(page, offen.status, "ok");
  if (!k.ok) return { ok: false, statut: "FAIL", grund: `« Genehmigen » ne se clique pas : ${k.grund}` };
  const nach = await fpAbwarten(page, wache, () => fpAntraegeLesen(page), (x) => x.da && x.zeilen.some((z) => z.status === "genehmigt"));
  if (!nach.ok) {
    return { ok: false, statut: nach.refus ? "BLOCKED" : "FAIL", toasts: nach.toasts,
      grund: nach.refus ? `la porte refuse l accord : « ${nach.refus} »` : `la demande ne se relit pas dans le groupe « genehmigt » ${nach.wartete_s} s apres « Genehmigen »` };
  }
  return { ok: true, toasts: nach.toasts, wartete_s: nach.wartete_s };
}

export const SAAT = {
  // ----------------------------------------------------------
  //  L ACCORD — la chefin accorde l Urlaub du samedi de m01, et relit ce qui
  //  en nait : la Freigabe « offen » (et, si la Zuweisung du samedi etait
  //  verte, le Planungs-Fall). Idempotent : une demande deja accordee se
  //  relit ; une demande accordee SANS Freigabe (le samedi manquait a
  //  l accord) est remise « → offen » puis reaccordee, une seule fois.
  // ----------------------------------------------------------
  "urlaub-samstag-genehmigen": async (page, o, g) => {
    const lu = { marke: FP_MARKE, tag: FP_TAG, m01: FP_M01 };
    const sa = await fpSamstag(page, o, g);
    lu.samstag_vorher = sa;
    if (!sa.ok) return { statut: "BLOCKED", lu, grund: `${sa.grund} — precondition : le semoir SAAT einsatzleiter:be-hub (samedi du Probekasten, m01 seul), joue avant celui-ci` };

    const nav = await fpAntr(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: `ecran Anträge inatteignable : ${nav.grund}` };
    const erst = await bis(() => fpAntraegeLesen(page), (x) => x.da && x.zeilen.length > 0, 60, 800);
    lu.vorher = erst.lu;
    if (!erst.lu || !erst.lu.da) return { statut: "BLOCKED", lu, grund: "l ecran Anträge ne rend pas la section « ☎ » ni ses groupes : ce n est pas la vue de decision" };
    let zeilen = erst.lu.zeilen;
    const offen = zeilen.find((z) => FP_OFFEN.includes(z.status)) || null;
    const schon = zeilen.find((z) => z.status === "genehmigt") || null;
    if (!offen && !schon) {
      return { statut: "BLOCKED", lu, grund: `aucune demande de ${FP_M01} marquee « ${FP_MARKE} » pour le ${FP_TAG}, ni ouverte ni accordee (${zeilen.length} ligne(s) de la marque : ${zeilen.map((z) => z.status).join(", ") || "aucune"}) — precondition : le semoir SAAT mitarbeiter:urlaub-samstag, joue sous m01 avant celui-ci` };
    }
    if (!schon) {
      const r = await fpGenehmigen(page, o, offen);
      lu.accord = r;
      if (!r.ok) return { statut: r.statut, lu, grund: r.grund };
    } else {
      lu.accord = "deja accordee par un tour precedent : relue, rien n est repose";
    }

    // La Freigabe « offen » (ou deja tranchee par un consommateur, au rejeu).
    const freigabe = async () => {
      const n = await fpAbw(page, o);
      if (!n.ok) return { ok: false, grund: `ecran Abwesenheiten inatteignable : ${n.grund}` };
      const f = await bis(() => fpFreigabeLesen(page), (x) => x.da && (x.offen.length > 0 || x.entschieden.some((z) => z.zeichen !== "⊘")), FP_SEK, 1500);
      return f.ok ? { ok: true, lu: f.lu, wartete_s: f.wartete_s } : { ok: false, lu: f.lu, grund: `aucune Freigabe « offen » ni tranchee de ${FP_M01} au 10.10 dans « ⚖ » ${f.wartete_s} s apres l accord` };
    };
    let fg = await freigabe();
    if (!fg.ok && schon) {
      // Accordee SANS Freigabe : le samedi du moyeu manquait a l accord d un
      // tour precedent. Le retour de NOTRE accord est « → offen » (App.jsx:
      // 8602 ; sur un Urlaub accorde, `setStatus` appelle `urlaubStornieren`,
      // qui ne rend rien puisque rien n etait decompte), puis on reaccorde.
      lu.reprise = { grund: fg.grund };
      const n1 = await fpAntr(page, o);
      if (!n1.ok) return { statut: "BLOCKED", lu, grund: `ecran Anträge inatteignable : ${n1.grund}` };
      const wache = await toastWache(page);
      const k = await fpKnopf(page, "genehmigt", "offen");
      if (!k.ok) return { statut: "FAIL", lu, grund: `la demande accordee n a pas de Freigabe et « → offen » ne se clique pas : ${k.grund}` };
      const zur = await fpAbwarten(page, wache, () => fpAntraegeLesen(page), (x) => x.da && x.zeilen.some((z) => z.status === "eingereicht") && !x.zeilen.some((z) => z.status === "genehmigt"));
      if (!zur.ok) return { statut: zur.refus ? "BLOCKED" : "FAIL", lu, grund: zur.refus ? `« → offen » refuse : « ${zur.refus} »` : `la demande ne revient pas « eingereicht » en ${zur.wartete_s} s` };
      const wieder = zur.lu.zeilen.find((z) => z.status === "eingereicht");
      const r2 = await fpGenehmigen(page, o, wieder);
      lu.reprise.accord = r2;
      if (!r2.ok) return { statut: r2.statut, lu, grund: `reaccord : ${r2.grund}` };
      fg = await freigabe();
    }
    lu.freigabe = fg.lu;
    if (!fg.ok) return { statut: "FAIL", lu, grund: `${fg.grund} : l accord est relu, mais \`freigabeAnfordern\` (App.jsx:8168-8181) n a rien ouvert — la Schicht du samedi etait-elle au plan ?` };

    // Le Planungs-Fall : il ne nait que sur une Zuweisung VERTE. Il se fait
    // naitre ICI, par la lecture du plan (le rapprochement tourne a la
    // lecture, App.jsx:4380-4393), puis se relit sur le board.
    if (sa.farbe === "gruen") {
      const w = await arbeitsWoche(page, o, g);
      const orange = w.ok ? await bis(() => farbeAufKarte(page, sa.d, sa.titel, FP_M01), (f) => !!f && f.farbe && f.farbe !== "gruen", FP_SEK, 2000) : { ok: false, wartete_s: 0 };
      lu.samstag_nachher = orange.lu || null;
      const nu = await fpUnbest(page, o);
      const fall = nu.ok ? await bis(() => fpFallLesen(page), (x) => x.unser.length > 0, FP_SEK, 1500) : { ok: false, lu: null, wartete_s: 0 };
      lu.planungsfall = fall.lu;
      if (!fall.ok) {
        return { statut: "FAIL", lu,
          grund: `la Zuweisung du samedi etait VERTE avant l accord, et aucun Planungs-Fall de ${FP_M01} au ${FP_TAG} sur « BE-EL2 » ne se relit sur le board ${fall.wartete_s} s apres la lecture du plan (couleur relue : « ${(orange.lu && orange.lu.farbe) || "?"} ») : \`abwesenheitAbgleichen\` (bestaetigung/repository.js:653) n a pas ecrit` };
      }
    } else {
      lu.planungsfall = `non attendu : la Zuweisung du samedi n etait pas verte avant ce geste (« ${sa.farbe || "illisible"} ») — rouge, le moyeu la confirmera au prochain passage ; orange, le rapprochement a deja eu lieu (un tour precedent)`;
    }

    // UN rechargement, puis les deux faits relus.
    const neu = await fpNeuLaden(page);
    lu.neuladen = neu;
    if (!neu.ok) return { statut: "BLOCKED", lu, grund: neu.grund };
    const n2 = await fpAntr(page, o);
    const a2 = n2.ok ? await bis(() => fpAntraegeLesen(page), (x) => x.da && x.zeilen.some((z) => z.status === "genehmigt"), FP_SEK, 1500) : { ok: false, lu: null };
    lu.nachher = a2.lu;
    if (!a2.ok) return { statut: "FAIL", lu, grund: `apres le rechargement, la demande de la Freigabe-Probe ne se relit plus « genehmigt »` };
    const f2 = await freigabe();
    lu.freigabe_nach_neuladen = f2.lu;
    if (!f2.ok) return { statut: "FAIL", lu, grund: `apres le rechargement : ${f2.grund}` };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  LE RETRAIT — joue par be-treiben en FIN de tour, une fois par pose, et
  //  seulement quand les quatre consommateurs sont PASS (BE-SEMOIRE.json,
  //  « abbauVon »). La Freigabe doit etre « offen » pour que le storno la
  //  rende « hinfällig » (`urlaubStornieren`, verwaltung/repository.js:2317 :
  //  une Freigabe tranchee d un conge sans jour decompte n est pas touchee) :
  //  une decision qui porte NOTRE marque est donc d abord reprise ; une
  //  decision sans elle n est pas a nous, et le retrait s arrete (BLOCKED).
  // ----------------------------------------------------------
  "urlaub-samstag-storno": async (page, o) => {
    const lu = { marke: FP_MARKE, tag: FP_TAG, m01: FP_M01 };
    const n0 = await fpAbw(page, o);
    if (!n0.ok) return { statut: "BLOCKED", lu, grund: `ecran Abwesenheiten inatteignable : ${n0.grund}` };
    const f0 = await bis(() => fpFreigabeLesen(page), (x) => x.da, 60, 1000);
    lu.freigabe_vorher = f0.lu;
    const nav = await fpAntr(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: `ecran Anträge inatteignable : ${nav.grund}` };
    const a0 = await bis(() => fpAntraegeLesen(page), (x) => x.da && x.zeilen.length > 0, 60, 800);
    lu.antraege_vorher = a0.lu;
    const genehmigt = a0.lu && a0.lu.zeilen.find((z) => z.status === "genehmigt");
    if (!genehmigt) {
      const storniert = a0.lu && a0.lu.zeilen.some((z) => z.status === "storniert");
      const offen = f0.lu && f0.lu.offen.length;
      if (storniert && !offen) return { statut: "PASS", lu: { ...lu, hinweis: "deja stornee par un retrait precedent : la demande se relit « storniert » et aucune Freigabe de la Freigabe-Probe n est « offen »" } };
      return { statut: "BLOCKED", lu, grund: `aucune demande accordee de la Freigabe-Probe a storner (${((a0.lu && a0.lu.zeilen) || []).map((z) => z.status).join(", ") || "aucune ligne"})` };
    }

    // ① La Freigabe doit etre « offen ». Une decision a NOUS se reprend.
    let fg = f0.lu || { offen: [], entschieden: [] };
    if (!fg.offen.length) {
      const nochNicht = (fg.entschieden || []).filter((z) => z.zeichen !== "⊘" && z.rueckweg);
      const unsere = nochNicht.filter((z) => z.unser);
      if (nochNicht.length && !unsere.length) {
        return { statut: "BLOCKED", lu, grund: `la Freigabe de ${FP_M01} au 10.10 est tranchee sans aucune de nos marques (${FP_EIGENE_MARKEN.join(", ")}) : ce n est pas une decision du bloc, on ne la reprend pas, et storner laisserait une Freigabe tranchee sur un conge annule` };
      }
      if (unsere.length) {
        const n1 = await fpAbw(page, o);
        if (!n1.ok) return { statut: "BLOCKED", lu, grund: `ecran Abwesenheiten inatteignable : ${n1.grund}` };
        const wache = await toastWache(page);
        const ziel = unsere[0].texte.slice(0, 40);
        const klick1 = await page.evaluate((ziel) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const z = [...document.querySelectorAll(".abw-fg-entschieden")].find((x) => n(x.innerText).startsWith(ziel));
          const b = z && z.querySelector("button");
          if (!b || b.disabled) return { ok: false, grund: "la ligne tranchee n offre pas « ↩ Entscheidung zurücknehmen »" };
          b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
          return { ok: true };
        }, ziel);
        if (!klick1.ok) return { statut: "BLOCKED", lu, grund: klick1.grund };
        const box = await frageBeantworten(page, `${MARKE} · ${FP_MARKE} · Rücknahme vor dem Storno — die Probe endet`, { anker: "urlaub-samstag-storno · Entscheidung zurücknehmen" });
        if (!box.ok) return { statut: "FAIL", lu: { ...lu, boite: box.boite }, grund: `« Entscheidung zurücknehmen » : ${box.grund}` };
        const auf = await fpAbwarten(page, wache, () => fpFreigabeLesen(page), (x) => x.da && x.offen.length > 0);
        lu.reprise = { ligne: unsere[0].texte, wartete_s: auf.wartete_s, toasts: auf.toasts };
        if (!auf.ok) return { statut: auf.refus ? "BLOCKED" : "FAIL", lu, grund: auf.refus ? `la reprise est refusee : « ${auf.refus} »` : `la Freigabe ne revient pas « offen » ${auf.wartete_s} s apres la reprise` };
        fg = auf.lu;
      }
    }
    const hinfaelligVorher = (fg.entschieden || []).filter((z) => z.zeichen === "⊘").length;
    if (!fg.offen.length) {
      return { statut: "BLOCKED", lu, grund: `aucune Freigabe « offen » de ${FP_M01} au 10.10 a rendre « hinfällig » : storner maintenant laisserait la file sans trace du retour` };
    }

    // ② « → stornieren » sur la demande accordee, boite a motif obligatoire.
    const n2 = await fpAntr(page, o);
    if (!n2.ok) return { statut: "BLOCKED", lu, grund: `ecran Anträge inatteignable : ${n2.grund}` };
    const wache = await toastWache(page);
    const k = await fpKnopf(page, "genehmigt", "storno");
    if (!k.ok) return { statut: "BLOCKED", lu, grund: `« → stornieren » : ${k.grund}` };
    // La boite du storno a UN champ de motif sur une ligne (`eingabe` sans
    // `mehrzeilig`, App.jsx:8599) ; celle du refus un textarea (App.jsx:8331).
    // C est la STRUCTURE qui dit qu on a clique le bon lien, jamais un mot.
    const boite = await bis(() => frageLesen(page), (b) => !!b, 10, 300);
    const felder = (boite.lu && boite.lu.felder) || [];
    const istStorno = felder.some((f) => f.art === "grund" && f.tag === "input") && !felder.some((f) => f.tag === "textarea");
    if (!boite.ok || !istStorno) {
      await page.evaluate(() => { const b = document.querySelector(".modal.frage-box .m-actions button.btn-ghost"); if (b) b.click(); });
      return { statut: "BLOCKED", lu: { ...lu, boite: boite.lu }, grund: "la boite ouverte n a pas la forme de celle du storno (un seul champ de motif sur une ligne) : elle est refermee sans rien confirmer" };
    }
    const b = await frageBeantworten(page, `${MARKE} · ${FP_MARKE} · Storno nach den Verbrauchern — die Probe endet, kein Urlaubstag betroffen`, { anker: "urlaub-samstag-storno" });
    if (!b.ok) return { statut: "FAIL", lu: { ...lu, boite: b.boite }, grund: `« Genehmigten Antrag stornieren? » : ${b.grund}` };
    const st = await fpAbwarten(page, wache, () => fpAntraegeLesen(page), (x) => x.da && x.zeilen.some((z) => z.status === "storniert" && z.links === 1) && !x.zeilen.some((z) => z.status === "genehmigt"));
    lu.storno = { toasts: st.toasts, wartete_s: st.wartete_s };
    if (!st.ok) return { statut: st.refus ? "BLOCKED" : "FAIL", lu, grund: st.refus ? `le storno est refuse : « ${st.refus} »` : `la demande ne se relit pas « storniert » ${st.wartete_s} s apres la boite` };

    // ③ La Freigabe « ⊘ hinfällig », et plus « offen ».
    const n3 = await fpAbw(page, o);
    if (!n3.ok) return { statut: "BLOCKED", lu, grund: `ecran Abwesenheiten inatteignable : ${n3.grund}` };
    const hin = await bis(() => fpFreigabeLesen(page), (x) => x.da && !x.offen.length && x.entschieden.filter((z) => z.zeichen === "⊘").length > hinfaelligVorher, FP_SEK, 1500);
    lu.freigabe_nachher = hin.lu;
    if (!hin.ok) return { statut: "FAIL", lu, grund: `le storno est relu, mais la Freigabe de ${FP_M01} au 10.10 ne passe pas « ⊘ hinfällig » en ${hin.wartete_s} s (verwaltung/repository.js:2317-2358)` };

    // ④ UN rechargement, et les deux faits relus.
    const neu = await fpNeuLaden(page);
    lu.neuladen = neu;
    if (!neu.ok) return { statut: "BLOCKED", lu, grund: neu.grund };
    const n4 = await fpAntr(page, o);
    const a4 = n4.ok ? await bis(() => fpAntraegeLesen(page), (x) => x.da && x.zeilen.some((z) => z.status === "storniert") && !x.zeilen.some((z) => z.status === "genehmigt"), FP_SEK, 1500) : { ok: false, lu: null };
    if (!a4.ok) return { statut: "FAIL", lu, grund: "apres le rechargement, la demande ne se relit plus « storniert »" };
    const n5 = await fpAbw(page, o);
    const f5 = n5.ok ? await bis(() => fpFreigabeLesen(page), (x) => x.da && !x.offen.length && x.entschieden.filter((z) => z.zeichen === "⊘").length > hinfaelligVorher, FP_SEK, 1500) : { ok: false, lu: null };
    lu.freigabe_nach_neuladen = f5.lu;
    if (!f5.ok) return { statut: "FAIL", lu, grund: "apres le rechargement, la Freigabe ne se relit plus « ⊘ hinfällig »" };
    lu.rueckstand = "aucun etat de paie change : l Urlaub du samedi est « storniert » (0 jour, rien n avait ete decompte), sa Freigabe « hinfällig », une cloche « Urlaub storniert » chez m01. Restent les lignes de Verlauf et les cloches du couple accord/storno, et la Zuweisung du samedi en « pendeln » sur le Probekasten, que be-hub-abbau emporte";
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) :
//  chefin-vorschuss ACCORDE LE VORSCHUSS NEUF DE LA FENETRE — ET, A DEFAUT,
//  REOUVRE UNE DECISION DU MONDE PUIS LA REPREND.
//
//  CE QUE LE TOUR 5 A MESURE (24.09, 02:30). L ecran Anträge porte UNE carte
//  Vorschuss — « 💶 Vorschuss — M01 Jonas Weber · 137,00 € · GENEHMIGT »,
//  deposee par une recette Mitarbeiter (motif « BE-VORSCH-… ») — et aucune
//  carte decidable. Hors fenetre, la recette ne rouvre pas une decision prise :
//  rouvrir puis accorder ecraserait `entschiedenVon/Am` et la notice de
//  l accord, et ferait renaitre une `abzugFaelligkeit`.
//
//  LE CHEMIN DE LA FENETRE : mitarbeiter-vorschuss (rang 29, mitarbeiter-3)
//  depose sous la variable un Vorschuss NEUF ; le Kern de cette ancre (rang
//  30) le trouve decidable et l accorde. L enveloppe pose d abord la garde
//  d hote, puis laisse jouer le Kern.
//
//  LE REPLI, DANS LA FENETRE SEULEMENT : photo A → restauration de A,
//  `state:sonstige_antraege` (STATE_KEYS) est rendu tel qu il etait : la
//  reouverture ne coute plus rien. Sur le BLOCKED de conception du Kern
//  (aucune carte decidable : le depot du rang 29 n a pas eu lieu), elle :
//   ① choisit une carte Vorschuss TRANCHEE qui offre « ↩ » (la porte
//     `zurueckziehbar` de SonstigeAntraegeBereich.jsx : genehmigt ou
//     abgelehnt, sans coupe deja ecrite), un accord de preference a un refus,
//     et seulement si son identite (en-tete, montant, jour de depot) est
//     UNIQUE a l ecran ;
//   ② tape le motif obligatoire dans le champ de la carte, arme la guette,
//     clique « ↩ » (le pictogramme, jamais le mot), et attend que la pastille
//     QUITTE le statut d avant (240 s) ;
//   ③ rejoue le Kern, qui trouve alors une carte decidable et joue la fonction
//     de la fiche entiere : sa notice marquee « BE-GF2 », « ✓ Genehmigen »,
//     la boite, et le PASS sur le compte des cartes « genehmigt » relu.
//  Ecrit : state:sonstige_antraege (genehmigungZuruecknehmen : status
//  « pruefung », motif ; puis l accord : status « genehmigt »,
//  bearbeitungNotiz, entschiedenVon/Am, abzugFaelligkeit), state:notifv2
//  (cloches au Mitarbeiter), state:eventlog. Tout est rendu par la
//  restauration. ORDRE : AVANT lohn-abzuege-vorschuss (rang 31), qui coupe au
//  15 le Vorschuss que cet accord rend « genehmigt ».
// ============================================================
const vorschussKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")]
    .filter((k) => {
      const t = n((k.querySelector(".kf-item-t") || {}).innerText || "");
      return t.startsWith("💶") || /Vorschuss/i.test(t);
    })
    .map((k) => {
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
      const rueck = [...k.querySelectorAll(".kf-lt-akt button")]
        .find((b) => b.getBoundingClientRect().width > 0 && n(b.innerText).startsWith("↩"));
      return {
        kopf: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
        stempel: [...k.querySelectorAll(".kf-item-z span")].map((s) => n(s.innerText)).find((t) => t.startsWith("📅")) || null,
        status: chips.length ? chips[chips.length - 1] : null,
        betrag: chips.length > 1 ? chips[0] : null,
        rueckDa: !!rueck, rueckZu: !!(rueck && rueck.disabled),
        feld: !!k.querySelector(".kf-lt-akt textarea"),
      };
    });
});

const kernVorschuss = GESTE["chefin-vorschuss"];
GESTE["chefin-vorschuss"] = async (page, o, g) => {
  if (SCHLUSS_PHASE !== "spielen") return kernVorschuss(page, o, g);
  const schluss = {
    phase: SCHLUSS_PHASE,
    schreibt: "state:sonstige_antraege (accord : status, bearbeitungNotiz, entschiedenVon/Am, abzugFaelligkeit ; repli : decision reprise avant l accord), state:notifv2 (cloches au Mitarbeiter), state:eventlog",
    backup_keys: ["state:sonstige_antraege", "state:notifv2", "state:eventlog"],
    retrait: "aucun dans la recette : la restauration de la photo A rend l etat d avant (le Vorschuss neuf du rang 29 disparait, une decision reprise redevient celle d origine)",
    nicht_rueckgaengig: "rien du magasin",
  };
  const w = stagingWache(page);
  if (!w.ok) return { statut: "BLOCKED", lu: { schluss: { ...schluss, wache: w } }, grund: `chefin-vorschuss · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
  // Le miroir serveur (`v2:write_to` = « tables ») ecrirait des lignes que la
  // restauration du magasin ne rend pas : on refuse avant tout clic.
  const schreibZiel = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
  if (schreibZiel === "tables") {
    return { statut: "BLOCKED", lu: { schluss: { ...schluss, wache: w, write_to: schreibZiel } },
      grund: "chefin-vorschuss · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ce profil Chrome ecrit aussi dans les tables serveur (localStorage v2:write_to = « tables ») — ces lignes ne seraient pas rendues par la restauration de la photo A" };
  }
  const kern = await kernVorschuss(page, o, g);
  if (!kern || kern.statut !== "BLOCKED") return kern ? { ...kern, lu: { ...(kern.lu || {}), schluss } } : kern;
  const nav = await ecran(page, o, "KOMMUNIKATION", "Anträge", 3000);
  if (!nav.ok) return { statut: "BLOCKED", lu: { kern, schluss }, grund: `SEQUENCE FINALE · ecran « Anträge » inatteignable : ${nav.grund}` };
  const karten = await vorschussKarten(page);
  const ident = (k) => [k.kopf, k.betrag, k.stempel].join(" ¦ ");
  const einzig = (k) => karten.filter((x) => ident(x) === ident(k)).length === 1;
  const offen = karten.filter((k) => k.rueckDa && k.feld && einzig(k));
  const ziel = offen.find((k) => istWort(k.status, "genehmigt")) || offen.find((k) => istWort(k.status, "abgelehnt")) || null;
  if (!ziel) {
    return { statut: "BLOCKED", lu: { kern, karten, schluss },
      grund: `SEQUENCE FINALE · aucune carte Vorschuss tranchee n offre « ↩ » avec une identite unique (${karten.length} carte(s) lues) : ni decision a reprendre, ni carte decidable. Precondition : un Vorschuss depose sous un compte Mitarbeiter (mitarbeiter-vorschuss)` };
  }
  const marke = [ziel.kopf, ziel.betrag, ziel.stempel].filter(Boolean);
  const motif = `${MARKE} · Schlusssequenz ${LAUF} — Entscheidung zurückgenommen, um die Genehmigung an der Oberfläche zu spielen.`;
  const pose = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-akt textarea", wert: motif });
  if (!pose.ok) return { statut: "FAIL", lu: { kern, ziel, schluss }, grund: `SEQUENCE FINALE · le champ « Grund (Pflicht) » de la carte tranchee est introuvable : ${pose.grund}` };
  await warten(400);
  const wg = await toastWache(page);
  const clic = await page.evaluate((teile) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karte = [...document.querySelectorAll(".kf-item")].find((c) => teile.every((t) => n(c.innerText).includes(t)));
    const b = karte && [...karte.querySelectorAll(".kf-lt-akt button")]
      .find((x) => x.getBoundingClientRect().width > 0 && n(x.innerText).startsWith("↩"));
    if (!b) return { ok: false, grund: "le bouton « ↩ » a disparu de la carte" };
    if (b.disabled) return { ok: false, grund: `le bouton « ↩ » est ferme : ${b.title || "sans titre"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, marke);
  if (!clic.ok) return { statut: "FAIL", lu: { kern, ziel, schluss }, grund: `SEQUENCE FINALE · ${clic.grund}` };
  const offenNach = await wirkungAbwarten(page, { marke: wg, lesen: () => vorschussKarten(page),
    erfuellt: (l) => (l || []).some((k) => ident(k) === ident(ziel) && k.status !== ziel.status), sekunden: 240 });
  const wiedergeoeffnet = { karte: marke.join(" · "), status_vorher: ziel.status, motif, knopf: clic.label,
    status_nachher: ((offenNach.lu || []).find((k) => ident(k) === ident(ziel)) || {}).status || null, wartete_s: offenNach.wartete_s };
  if (!offenNach.ok) {
    return { statut: offenNach.refus ? "BLOCKED" : "FAIL", lu: { kern, wiedergeoeffnet, schluss },
      grund: `SEQUENCE FINALE · la decision de « ${marke.join(" · ")} » ne se relit pas reprise : ${wirkungWort(offenNach)}` };
  }
  const r = (await kernVorschuss(page, o, g)) || {};
  return { ...r, lu: { ...(r.lu || {}), vorbedingung_schluss: "decision du monde reprise dans la fenetre par « ↩ », motif marque — rendue par la restauration", wiedergeoeffnet, kern_vorher: kern.grund, schluss },
    grund: r.statut === "PASS" ? (r.grund || "") : `SEQUENCE FINALE · la decision a ete reprise (la carte reste « ${wiedergeoeffnet.status_nachher} » jusqu a la restauration), puis : ${r.grund || "aucun statut"}` };
};
