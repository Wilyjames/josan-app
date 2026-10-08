// ============================================================
//  BLOC BE · lnb · lot 3 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S170  lnb-rechnung-abgleich  Rechnung › Bestätigen & RE setzen / Ablehnen / Wiederherstellen
//   S170  lnb-rechnung-manuel-zeitraum-anr  Rechnung › Zuordnen manuell / par Leistungszeitraum / par A-Nummer / aufheben
//   S170  lnb-tankbeleg  Tankbelege › Zuordnen (manuell / Zeitraum / A-Nr), freigeben / verwerfen, löschen
//   S171  lnb-postfach-dokument  Baustellen-Postfach › Dokument hinzufügen (LN / Rechnung / Tankbeleg unifié)
//   S171  lnb-sakra-qualitaet  Leistungsnachweise › Sakra-Qualität (taux de rejet, lecture)
// ============================================================
//
//  DEUX ECRANS, ET LE SECOND EST LA CLEF DU PREMIER.
//
//  Quatre ancres sur cinq vivent dans « PLANUNG › Leistungsnachweise »
//  (LnManagementView.jsx), dont la barre `.plan-toolbar .seg2.wrap` porte dix
//  onglets DANS UN ORDRE FIXE, ecrit dans le JSX (l.956-971) :
//     0 Ohne LN (Zeitraum) · 1 Nach Tag · 2 Präsenz · 3 Rechnungen ·
//     4 Tankbelege · 5 Sakra-Kanal · 6 Sakra-Qualität · 7 Dateien ·
//     8 Verlauf · (9 Klassisch).
//  Leurs LIBELLES passent tous par `tt()` — donc traduits des que le poste
//  change de langue (`josan:anzeige`, Wortlaut n°208). Ce lot ne clique donc
//  JAMAIS un onglet par son mot : il clique le RANG, puis il verifie que
//  l ecran attendu est bien la par le SIGNE de sa section (`.sec-n`), qu aucune
//  langue ne traduit : 🎯/€/✕/✋/✓/○ pour les Rechnungen, ⛽/🛠 pour les
//  Tankbelege, ★ pour la Sakra-Qualität, 💾 pour les Dateien, ⟲ pour le Verlauf.
//  La cinquieme ancre vit dans « PLANUNG › Baustellen-Postfach »
//  (BaustellenPostfach.jsx), ou le panneau d ajout porte le signe ➕ et ses
//  quatre onglets commencent par ✅ / 🧾 / ⛽ / 📷.
//
//  LA CASSE SE PERD EN CHEMIN. Le lauf du 11.09 a relu, dans la section
//  ZUGEORDNET, « VT2609-B05 Darmstadt NR. RE-VT2609-9005 21000,00 € » : la
//  pastille `.wchip` est mise en CAPITALES par le CSS et `innerText` rend la
//  transformation. Tout ce lot compare donc en minuscules, et lit les montants
//  par `hatBetrag()` (espace insecable d `eur()`).
//
//  CE QUE LE MONDE PORTE AU MOMENT DU LAUF, ET CE QU IL NE FAUT PAS CASSER.
//  La campagne des quatorze jours est JOUEE JUSQU AU BOUT : les sept
//  Baustellen portent deja leur Rechnung, et l oracle relit ces montants. Une
//  recette qui rattache une facture ailleurs deplace de l argent que personne
//  ne lui a demande de deplacer. D ou les quatre regles de ce lot :
//   ① AUCUNE ZUORDNUNG DE RECHNUNG NE SE JOUE SUR UN OBJET DE LA CAMPAGNE.
//     Ce n est plus « on repose ce qu on a retire » : on a mesure ce que le
//     REPOSER ecrit, et il ecrit du neuf. `bestaetigen`, `zeitraumZuordnen` et
//     `ablehnen` ne marquent pas la fiche d audit du Kasten, elles la
//     REMPLACENT (acteur de la sonde, `ts` du jour) ; `vorschlagWieder-
//     herstellen` l EFFACE ; et `aufheben`, la seule porte qui pourrait
//     l enlever, RECOIT desormais son `grund` de la boite de la maison (mise a
//     jour du 17.09) — elle ne jette donc plus, mais elle ne rend pas davantage
//     a la campagne la fiche d audit que le refaire a remplacee. Un refaire
//     qui ecrit des donnees neuves n est pas un retour, c est une destruction,
//     et le BLOCKED de ces trois ancres TIENT pour cette raison-la seule.
//     Les trois ancres concernees (`lnb-rechnung-abgleich`,
//     `lnb-rechnung-manuel-zeitraum-anr`, la porte 🧾 de
//     `lnb-postfach-dokument`) exigent donc un Kasten marque `BE-EL2` et
//     rendent BLOCKED sinon, AVANT le premier clic, en nommant (a) ce que le
//     refaire ecrirait, (b) la precondition, (c) qui la poserait. Le detail
//     complet est a la section « LE SEUL KASTEN QU ON A LE DROIT D ECRIRE ».
//   ② LE CHEMIN JOUE RESTE ECRIT, ET IL N EST PAS MORT : le jour ou la
//     precondition existe, les trois modes de Zuordnung ne touchent qu UN
//     chantier, celui qui porte DEJA la facture jouee. Pour « A-Nummer », la
//     clef ne designe qu un chantier et l ecran l annonce avant le clic. Pour
//     « Leistungszeitraum », le lot BORNE Von/Bis a UN JOUR ou l ecran
//     n annonce qu UNE Baustelle, et il REFUSE de cliquer sinon : la
//     couverture d un mode ne vaut pas le deplacement de six factures. La
//     remise vit dans la SORTIE de l ancre (`schluss`), pas au bout du chemin
//     heureux : un FAIL ou un BLOCKED remet la facture comme un PASS le fait.
//   ③ Un Tankbeleg du monde n est jamais deplace ni efface. Le lot FABRIQUE
//     le sien au Baustellen-Postfach (`tankbelegDirektAnlegen`), joue sur lui
//     les gestes de l ancre, et le retire ensuite par le 🗑 du dossier — le
//     seul geste d ecran qui defait les TROIS choses a la fois (Papierkorb du
//     Beleg, piece jointe detachee, Zuordnung coupee).
//   ④ Un Leistungsnachweis n est PAS depose. La porte existe et le droit est
//     la, mais `lnHochladen` fait un `setRec` COMPLET et `boxManuellZuordnen`
//     REECRIT la box du chantier ; et la seule porte de retour de l ecran
//     (« 🗑 LN entfernen » : BaustellenPostfach.jsx, chercher `delLn` et `Ja, LN entfernen`) efface les LN de
//     TOUS les jours du chantier. Un depot ne se defait donc pas : l ancre
//     `lnb-postfach-dokument` rend BLOCKED en nommant ce qui manque.
//
//  LE CLIC VISE LA FEUILLE, ET LE SIGNE DIT LEQUEL. Dans une carte
//  `.rg-card`, les trois boutons commencent par « ✓ », « ↔ » et « ✕ » ; dans
//  une carte refusee par « € » et « ↩ » ; sur une ligne ZUGEORDNET le retrait
//  est un `button.linkbtn.del`. Ce lot vise le bouton PAR SON SIGNE a
//  l interieur de SA carte, jamais par un texte cherche dans toute la page :
//  « ✕ Zuordnung aufheben » et « ✕ Vorschlag ablehnen » se ressemblent trop.
//
//  UNE QUESTION N EST PAS UN CLIC. `rechnungAufheben`, `tankbelegAufheben` et
//  — depuis le 17.09 — `rechnungVorschlagAblehnen` (src/modules/ln/hooks.js)
//  posent la question de la maison AVANT d ecrire : `frage()` rend une boite
//  `.modal.frage-box` dont le bouton de confirmation est
//  `.m-actions button.btn-prim` (Bestaetigen.jsx). Un geste qui s arrete sur
//  cette boite ne rend ni erreur ni compte. Chaque retrait de ce lot confirme
//  donc la boite PUIS relit la liste.
//
//  ET CETTE QUESTION EXIGE MAINTENANT UN MOTIF. Les trois portes ci-dessus
//  passent `eingabe: { label: tt("Grund"), pflicht: true }` : le bouton
//  primaire NAIT FERME (`textOk = !eingabe.pflicht || !!freitext.trim()`), et
//  attendre son ouverture sans rien ecrire, c est attendre pour rien. Le lot
//  remplit donc ce champ avant de confirmer (`frageFelderFuellen`), et il y
//  ecrit SA marque — prefixe du lot, ancre, jour joue. Le champ obligatoire
//  devient ainsi une trace : le Verlauf et les cartes disent ensuite quel
//  geste de quelle ancre a retire quoi, et un rejeu du meme jour reconnait sa
//  propre ecriture. Le champ du MOT (`wort`) porte la meme classe que celui du
//  motif : il s en distingue par sa structure, jamais par sa langue (voir
//  `frageLesen`).
//
//  LA NOTE NE SURVIT PAS AU RETRAIT, LE MONTANT SI. `tankbelegAufheben`
//  (managementRepository.js l.880-888) EFFACE le rec de Zuordnung en entier, et
//  la note VIT sur ce rec (`tankbelegDateien`, management.js l.848 : `note: z ?
//  z.note : ""`). La carte « ohne Kasten » ne rend d ailleurs sa note que
//  `b.zugeordnet && b.note` (LnManagementView.jsx l.1315). Chercher la piece
//  d essai par sa note apres un « ✕ aufheben » ne pouvait donc QUE rendre FAIL.
//  Le lot identifie sa piece par son MONTANT — `0,07 €`, affiche assigne ou non
//  (l.1302 et l.1353) — et se sert de la note seulement comme PREUVE qu un mode
//  a ecrit (chaque mode pose la sienne). Le montant est verifie UNIQUE a
//  l arrivee : deux pieces a 0,07 € = un lauf precedent a laisse un debris, et
//  le lot le dit au lieu de deviner laquelle est la sienne.
//
//  TROIS PORTES DE LA FICHE NE SE JOUENT PAS, ET LE VERDICT LES NOMME
//  (24.09.2026 : HORS de la fenetre de la sequence finale — dans la fenetre,
//  la section 7 les joue ; voir aussi e95109a4 pour les deux boutons) :
//   ① `tankbelegZuordnungFreigeben` et ② `tankbelegZuordnungVerwerfen`
//     (src/modules/ln/managementRepository.js, chercher `tankbelegZuordnungFreigeben` et `tankbelegZuordnungVerwerfen`) n ont AUCUN bouton : `grep` ne les
//     trouve que dans le magasin et dans un banc. Elles ne s appliquent qu a
//     une Zuordnung portant `automatisch: true` — et aucune porte de l app
//     n ecrit jamais ce drapeau (`tankbelegZuordnen` et
//     `tankbelegMehrfachZuordnen` posent un geste HUMAIN, qui vaut tout de
//     suite). La « proposition machine a liberer » decrite par la fiche n a
//     donc, aujourd hui, ni producteur ni ecran.
//   ③ « 🗑 Datei löschen » (`tankbelegDateiLoeschen`) est offert, LUI, mais il
//     rend la piece INJOIGNABLE : sans fichier elle quitte la liste du
//     LN-Management (`tankbelegDateien` filtre `b.dateiId`, management.js
//     l.828), et sans Zuordnung elle a deja quitte le dossier (logic.js
//     l.244-248). Le lot ne pourrait alors plus la retirer, et chaque rejeu
//     ajouterait un Beleg orphelin dans `state:fuelreq`. Il ne le joue donc pas
//     sur sa propre piece et l ancre rend BLOCKED en le disant. Le retrait
//     complet par le dossier appelle la MEME porte en deuxieme maillon
//     (BaustellenPostfach.jsx, chercher tankbelegDateiLoeschen) — mais lui laisse la maison propre.
//
//  TROIS PIEGES DU SECOND TOUR (17.09), ET CE QUI LES A LEVES.
//   ① UN KASTEN PAR HOMME. Le plan de la campagne ouvre un Kasten par
//     (semaine, Baustelle, homme) — kalender.js l.102-114, `bk =
//     ${tag}|${bName}|${maId}`. Sept chantiers font donc, chaque semaine,
//     quinze a vingt Kästen qui portent le MEME titre et la MEME A-Nummer.
//     Trois consequences, que ce lot mesure au lieu de les subir :
//      · `rechnungAbgleich` compte, par facture, les Kästen que sa ligne du
//        registre touche (A-Nr ou nom, rechnung.js l.144-156 `nrTreffer`) ;
//        des qu il y en a deux, la facture est « multi » (l.155-156), sort
//        des candidats valides (l.162) et le Kasten tombe en file manuelle
//        « Sammelrechnung (mehrere Baustellen) » (l.218-219) — jamais en
//        « vorschlag » (l.206-213). Retirer B07 ou B05 ne rendait donc AUCUN
//        Vorschlag ; l ancre `lnb-rechnung-abgleich` lit maintenant, dans le
//        panneau 🎯, combien de Kästen portent l A-Nummer et le titre AVANT de
//        retirer quoi que ce soit (`kaestenZaehlen`), et ne retire que si la
//        reponse est UN ; sinon elle nomme la regle.
//      · le selecteur 🗂 du Baustellen-Postfach liste un Kasten par semaine
//        ET par homme, trie par premier jour TOUTES SEMAINES CONFONDUES
//        (dateien/logic.js l.178-179, BaustellenPostfach.jsx l.1027) : les
//        huit ou dix premieres options sont celles de la KW39, et le 07.10 vit
//        en KW41 — le lot n essayait jamais la bonne semaine, d ou les deux
//        BLOCKED « aucun des 8 (puis 10) chantiers essayes n a de jour
//        d Einsatz le 07.10 ». Les candidats sont desormais RANGES par la date
//        que l option affiche (`postfachKandidaten`) : d abord ceux dont le
//        premier jour EST le jour du lauf, puis les autres de sa semaine, et
//        JAMAIS ceux d une autre semaine — un bloc ne traverse pas la sienne
//        (ses jours sont `b.days[0..6]` d UNE semaine, logic.js l.168-176),
//        donc aucun d eux ne peut porter ce jour-la.
//      · la fiche « 🛠 Tankbeleg zuordnen » offre ses Kästen par leur CLE
//        (`<option value={k.key}>`, LnManagementView.jsx l.1301-1304), la
//        meme que celle du selecteur 🗂 (`${week.tag}|${bi}`). Deux Kästen du
//        meme titre ne se distinguent que par elle : le lot choisit le
//        Kasten d essai par sa VALEUR, jamais par son titre, sinon le menage
//        rerattachait la piece au Kasten d un autre homme et ne la retrouvait
//        plus dans le dossier ou il l avait posee.
//   ② UN 🎯 QUI N EST PAS LE PANNEAU. `LnPruefPanel.jsx` l.119-124 rend, sur
//     TOUS les onglets du LN-Management et des qu il a quelque chose a dire,
//     une section dont le signe est 🎯 (« WOMIT ANFANGEN »). `zeichenDa("🎯")`
//     la prenait pour l onglet Rechnungen et `panelModus` pour le panneau de
//     commande — qui, lui, contient un `.ln-panel` (RechnungAbgleich.jsx
//     l.174-176). Tout ce lot ne reconnait donc le panneau 🎯 qu a son
//     `.ln-panel`, et l onglet Rechnungen qu a ce panneau-la.
//   ③ UN TITRE NE DESIGNE PLUS UN KASTEN. Le mode Manuell du 🎯 liste UN
//     Kasten par ligne, avec « · Nr. <n> » sur celui qui porte deja la facture
//     (RechnungAbgleich.jsx l.207-213). Le lot exige desormais le titre ET ce
//     numero dans l option choisie : poser la facture sur le premier Kasten du
//     meme titre, c etait la poser sur le Kasten d un autre homme (n°274,
//     partage pro-rata).
//   ④ UNE DUREE DEVINEE JUGE UNE ECRITURE EN FILE. Sous le balayage, huit
//     profils ecrivent a la fois ; le magasin serialise par cle
//     (src/lib/storage.js, `sSeriell` l.1233-1265) et chaque commande enchaine
//     ses suites — le Verlauf sur `state:eventlog`, les cloches sur
//     `state:notifv2`. Les attentes de 20, 25 et 30 s de ce lot pouvaient donc
//     conclure « l ecran ne relit pas » sur une ecriture pas encore partie.
//     Tout geste d ecriture passe desormais par `schreibgeste` : la guette a
//     toasts armee AVANT le clic, la REPONSE de la porte attendue (un « err »
//     ou un « warn » est un REFUS, cite mot pour mot), puis le fait relu sans
//     rechargement avec le cap `FAKT_S`. Voir la section « 0 bis ».
//   ⑤ REJOUER NE DUPLIQUE PAS. L ordre des candidats du Postfach etant
//     deterministe, la piece d essai d un tour precedent se retrouve dans le
//     MEME dossier : les deux ancres du Postfach la RELISENT (`ausTourVorher`)
//     au lieu d en deposer une seconde, et deux pieces au meme montant sont
//     dites comme un debris au lieu d etre demelees au hasard.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · LnPruefPanel.jsx l.119-124 (la section 🎯 qui n est PAS le panneau),
//     kalender.js l.102-114 (un Kasten par homme), rechnung.js l.144-156 et
//     l.206-226 (les classes, et pourquoi « multi » gagne), LnManagementView.jsx
//     l.1301-1304 (les Kästen de la fiche Tankbeleg par leur cle),
//     dateien/logic.js l.144-180 (le selecteur 🗂 et son tri).
//   · RechnungAbgleich.jsx l.174-311 (le panneau 🎯 et ses trois modes),
//     l.324-347 (la carte Vorschlag et ses trois boutons), l.378-400 (la carte
//     refusee et « ↩ Wieder als Vorschlag »), l.403-422 (la file manuelle),
//     l.425-451 (la ligne ZUGEORDNET, sa pastille Nr., son montant, « RE ✓ »
//     ou « RE fehlt », et son « ✕ aufheben »), l.469-484 (le panneau de choix).
//   · ln/hooks.js l.816-944 (les sept portes Rechnung) et l.721-800 (les cinq
//     portes Tankbeleg) : qui pose une question, qui ecrit directement.
//   · ln/rechnung.js l.131-236 (les cinq classes d une Baustelle) : apres un
//     « aufheben », une Baustelle avec UN seul candidat valide redevient
//     « vorschlag » — avec DEUX candidats (le Nachtrag de B03) elle tombe en
//     « manuell ». Le lot le verifie au lieu de l esperer.
//   · LnManagementView.jsx l.1179-1364 (l onglet Tankbelege, ses deux
//     sections, la fiche de Zuordnung et ses trois modes).
//   · BaustellenPostfach.jsx l.62-64 (DARF_LN / DARF_RECH / DARF_TANK portent
//     « lnb » ; DARF_FOTO ne le porte pas), l.289-340 (les trois portes
//     d ajout), l.379-500 (le panneau ➕ et ses champs), l.943-990 (le 🗑 du
//     Tankbeleg et sa boite), l.1072-1166 (les deux sections qui RELISENT).
//   · Bestaetigen.jsx l.69-150 : `.modal.frage-box`, `.m-actions .btn-prim`.
//   · App.jsx l.2028-2032 : le selecteur de semaine est `.wp select`, ses
//     options portent `weekLabel()` = « KW NN · JJ.MM-JJ.MM.AA ».
// ============================================================
import { warten, hatBetrag, eur, baustelleName, DATENSATZ, schreibungenAbwarten, tagLabelsVon } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
// 24.09.2026 — LA FAMILLE lnb ET LA FENETRE DE LA SEQUENCE FINALE (section 7).
// Le contrat des boxes (semoir « lnb-boxen » d einsatzleiter-2) ; la fenetre
// (JOSAN_V10_SCHLUSSSEQUENZ=spielen, staging, photo A) ; le Leitstand
// Kraftstoff (proposition machine d un Tankbeleg) ; SheetJS pour ecrire le
// Rechnungsausgang refait (dossier temporaire du systeme, jamais le depot).
import * as XLSX from "xlsx";
import { LNB_ROLLE, LNB_RECHNUNG, LNB_POSTFACH_RECHNUNG, LNB_SPALTE_TOUR, LNB_SPALTE_RECHNUNG,
  lnbTitel, istLnbBox, istLnbKasten, lnbVoraussetzung } from "./_lnb-boxen.mjs";
import { fensterPruefen } from "./_schluss-fenster.mjs";
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache } from "./_master-gemeinsam.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix (un <select> natif ou une JosanWahl), joue le geste de cette forme,
// et NOMME dans son verdict a laquelle il a parle.
import { waehlen, wahlFinden, lireWahl, wahlOptionenLesen,
  wocheLesen as hwWocheLesen, wocheSetzen } from "../_hauswahl.mjs";
import {
  zumLeitstand as ksZumLeitstand, volet as ksVolet, VOLET as KS_VOLET, belegeLesen as ksBelegeLesen,
  monatDerKarte as ksMonatDerKarte, pruefungWiederOeffnenTun as ksPruefungWiederOeffnenTun,
  pruefungSchliessenTun as ksPruefungSchliessenTun,
} from "./kraftstoff-1.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot ecrit porte le prefixe
//  `BE-LNB3` et le jour du lauf : deux laufs de jours differents ne se
//  marchent pas dessus, et un rejeu du meme jour reconnait sa propre trace
//  au lieu d en fabriquer une seconde (REZEPTE §7.17).
// ------------------------------------------------------------
const PRAEFIX = "BE-LNB3";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
const notiz = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)}`;

/** LA MARQUE DU LOT DANS LES BOITES DE CONFIRMATION.
 *  Depuis que chaque geste destructeur exige un `Grund` (Bestaetigen.jsx, bloc
 *  `eingabe` : `textOk = !eingabe.pflicht || !!freitext.trim()`), ce champ
 *  n est pas une corvee a remplir, c est une TRACE a poser. Le motif porte
 *  exactement la forme des notes de ce lot — prefixe, ancre en cours, jour
 *  joue — si bien que le Verlauf et les cartes disent ensuite QUI a retire
 *  quoi, et qu un rejeu du meme jour reconnait SON propre geste au lieu d en
 *  poser un second (la meme idempotence que `notiz()`, REZEPTE §7.17).
 *  L ancre se pose en une ligne a l entree de chaque fonction de GESTE : un
 *  motif qui ne nommerait que le lot ne distinguerait pas les cinq. */
let LAUF_ANKER = "";
let LAUF_TAG = STANDARD_TAG;
const markeSetzen = (anker, g) => { LAUF_ANKER = anker; LAUF_TAG = tagVon(g); };
const frageGrund = (was) => `${PRAEFIX} ${LAUF_ANKER || "frage"} ${was} ${LAUF_TAG}`;

/** LE MONTANT DE LA PIECE D ESSAI, ET POURQUOI IL N EST PAS NUL.
 *  Le montant est la SEULE marque d un Tankbeleg que l ecran rende toujours,
 *  rattache ou non (`Beleg {eur(b.belegBetrag)}`, LnManagementView.jsx l.1302 ;
 *  la ligne « pro Kasten » l.1353 ; la ligne du dossier, BaustellenPostfach.jsx
 *  l.1147). La note, elle, meurt avec la Zuordnung. 0,07 € est assez petit pour
 *  ne rien dire de faux sur la rentabilite d un chantier, et assez singulier
 *  pour ne se confondre avec aucun ticket du monde — et la piece repart de
 *  toute facon a la fin. Le motif de recherche exige une frontiere a gauche :
 *  sans elle, « 10,07 € » repondrait pour « 0,07 € ». */
const TB_BETRAG_FELD = "0,07";
const TB_BETRAG_MUSTER = "(^|[^0-9.,])0[.,]07\\s?€";
const istTestBeleg = (txt) => new RegExp(TB_BETRAG_MUSTER).test(norm(txt));

/** Les onglets du LN-Management, par leur RANG (le libelle est traduit) et
 *  par le SIGNE de la section qui prouve qu on y est arrive.
 *  `innen` : ce que la section doit CONTENIR pour compter. Le signe 🎯 ne
 *  suffit pas a l onglet Rechnungen — LnPruefPanel.jsx l.119-124 rend le meme
 *  signe sur tous les onglets ; seul le panneau de commande porte un
 *  `.ln-panel` (RechnungAbgleich.jsx l.174-176). */
const REITER = {
  zeitraum:  { i: 0, zeichen: "06", name: "Ohne LN (Zeitraum)" },
  nachTag:   { i: 1, zeichen: "07", name: "Nach Tag" },
  rechnung:  { i: 3, zeichen: "🎯", innen: ".ln-panel", name: "Rechnungen" },
  tankbeleg: { i: 4, zeichen: "⛽", name: "Tankbelege" },
  qualitaet: { i: 6, zeichen: "★", name: "Sakra-Qualität" },
  dateien:   { i: 7, zeichen: "💾", name: "Dateien" },
  verlauf:   { i: 8, zeichen: "⟲", name: "Verlauf" },
};

/** Le monde joue : quelle Rechnung appartient a quelle Baustelle, et quelle
 *  Baustelle en porte PLUSIEURS (B03 et son Nachtrag) — celle-la ne redevient
 *  jamais un « Vorschlag » apres un retrait, elle tombe en file manuelle. */
const WELT_RECHNUNGEN = (DATENSATZ.rechnungen || []).map((r) => ({
  nr: String(r.nr), key: r.baustelle, titel: baustelleName(r.baustelle), betrag: r.betrag,
}));
const ANZAHL_RECHNUNGEN = WELT_RECHNUNGEN.reduce((m, r) => ({ ...m, [r.key]: (m[r.key] || 0) + 1 }), {});
const ANR_VON_BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || []).map((b) => [b.key, b.anr]));
/** Le titre d une Baustelle du monde n a qu UNE facture : candidat sur pour un
 *  aller-retour « aufheben → Vorschlag → bestätigen ». */
const EINDEUTIGE_TITEL = new Set(WELT_RECHNUNGEN.filter((r) => ANZAHL_RECHNUNGEN[r.key] === 1).map((r) => r.titel.toLowerCase()));

/** ------------------------------------------------------------
 *  LE SEUL KASTEN QU ON A LE DROIT D ECRIRE — ET POURQUOI IL N EN EXISTE
 *  AUCUN POUR LES RECHNUNGEN.
 *
 *  UN « REFAIRE » QUI ECRIT DES DONNEES NEUVES N EST PAS UN RETOUR, C EST
 *  UNE DESTRUCTION. Les trois portes de Zuordnung du module Rechnung ne
 *  MARQUENT pas la fiche d audit du Kasten, elles la REMPLACENT
 *  (src/modules/ln/rechnungRepository.js) :
 *   . `async bestaetigen(` compose un rec neuf et ecrit
 *     `const neu = { ...(z || {}), [key]: rec }`, ou rec porte
 *     `von: akteur || "LN-Management"` — l acteur de la SONDE — et
 *     `ts: new Date().toISOString()` — le jour du lauf ;
 *   . `async zeitraumZuordnen(` fait la meme chose avec `manuell: true` et
 *     `zeitraum: true` (ou `anr`), et appelle `meldeZuordnung` : deux cloches
 *     partent a la chefin et au projektmanager, signees de la sonde ;
 *   . `async ablehnen(` remplace la fiche ENTIERE par un rec
 *     `abgelehnt: true` avec `abgelehnt_von` / `abgelehnt_am` / `von` / `ts`
 *     de la sonde.
 *  Ce que ces trois portes ecrasent, c est la memoire de la campagne :
 *  `bestaetigt`, l acteur qui avait tranche, son `ts`, et selon le cas
 *  `manuell`, `zeitraum`, `zr_von`, `zr_bis`, `anr`.
 *
 *  ET LA PORTE QUI DEVRAIT REPOSER N EN REPOSE AUCUNE. `async
 *  vorschlagWiederherstellen(` fait `delete neu[key]` : elle EFFACE. Et
 *  `async aufheben(` commence par
 *  `if (!clean(grund)) throw new Error("Grund ist Pflicht")` alors qu AUCUN
 *  de ses quatre appelants ne lui passe de grund (grep
 *  `rechnungRepository.aufheben` : deux appels dans src/legacy/App.jsx, un
 *  dans src/modules/dateien/components/BaustellenPostfach.jsx, un dans
 *  src/modules/ln/hooks.js a l ancre `const rechnungAufheben`). La fiche
 *  d audit est donc INDELEBILE depuis l ecran : tout ce que la sonde y ecrit
 *  y reste. C est un defaut de l app a porter au pupitre, et c est la raison
 *  pour laquelle les gestes d ecriture Rechnung de ce lot ne se jouent que
 *  sur un Kasten fabrique et marque par les lots BE.
 *
 *  LA TRACE SE VOIT A L ECRAN, ce n est pas une deduction de fichier : la
 *  ligne ZUGEORDNET rend « · bestätigt|manuell · <acteur> » des que
 *  `e.bestaetigt && e.zrec` (src/modules/ln/components/RechnungAbgleich.jsx,
 *  meme ancre). Le NOM, lui, ne passe pas par tt() — seul le mot qui le
 *  precede est traduit. Les ancres rendent donc la ligne entiere dans `lu` :
 *  on y lit, avant tout geste, ce que le geste detruirait.
 *
 *  LE SEUL OBJET ECRIVABLE : le Kasten « BE-EL2 Probekasten <jour> » que le
 *  lot einsatzleiter-2 pose le jeudi de la semaine ouverte, sans LN. Il sert
 *  deja de precondition a lnb-1 et lnb-2, et son titre porte `BE-EL2`. */
const EIGENE_BOX = "BE-EL2";
const EL2_LOT = "einsatzleiter-2";
/** 24.09.2026 — LE CONTRAT DU MOYEU : trois Kästen portent « BE-EL2 » (Probe-,
 *  Ziel- et Anforderungskasten) et chacun a son role ; une Rechnung de ce lot
 *  ne se rattache qu au Probekasten. Le Zielkasten doit rester vide pour
 *  lnb-box-neu-zuordnen, et l Anforderungskasten reste a
 *  teamleiter-ln-anfordern (et a la carte Finanzen de statistiker-3). */
const EIGENE_QUELLE = "BE-EL2 Probekasten";
const istEigenerKasten = (titel) => nl(titel).includes(nl(EIGENE_QUELLE));

/** Les points (b) et (c) du motif, identiques pour les trois portes qui
 *  ecrivent une Zuordnung de Rechnung : ce qu il faudrait pour que le geste
 *  soit jouable, et qui le poserait. Ils sont ici en UN seul endroit pour que
 *  le jour ou la precondition existe, elle se corrige en un seul point. */
const VORAUSSETZUNG_RECHNUNG =
  `(b) PRECONDITION QUI RENDRAIT LE GESTE JOUABLE — un Kasten fabrique et marque par les lots BE (titre portant « ${EIGENE_BOX} »), `
  + `ET une ligne du Rechnungsausgang qui ne touche QUE lui, par son A-Nummer ou par son titre exact. Les deux ensemble, sans quoi l ecran n offre pas le geste : `
  + `src/modules/ln/rechnung.js ne classe un Kasten « vorschlag » que si « valide.length === 1 » (branche « klasse: "vorschlag" »), et « const istMultiChantier » ecarte toute facture dont la ligne du registre touche deux Kästen ; `
  + `sans aucune ligne au registre le Kasten tombe en « offen » et n offre aucun des trois boutons. `
  + `(c) QUI LA POSE (24.09.2026) — le Kasten : « ${EIGENE_BOX} LNB-Rechnung <jour> », seul le dimanche de la semaine du geste, A-Nummer ${LNB_RECHNUNG.anr}, pose par le semoir SAAT « lnb-boxen » du lot ${EL2_LOT}. `
  + `La ligne du registre (${LNB_RECHNUNG.nr}) : dans la FENETRE de la sequence finale seulement (fragment docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/lnb.json, compte chefin, JOSAN_V10_SCHLUSSSEQUENZ=spielen) — la seule porte qui ecrit « state:rechnreg » est le televersement du Rechnungsausgang (src/legacy/App.jsx, ancre « const upReg »), et elle REMPLACE le registre entier (« setRechnreg({ stand: ..., rows }) » apres « parseRegister ») ; hors fenetre elle effacerait celui de la campagne, dans la fenetre la restauration de la photo A le rend.`;

/** Une image minuscule, ECRITE ICI, jamais un fichier du depot. */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pieceSchreiben(was) {
  const p = join(tmpdir(), `vt2609-belnb3-${was}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

const norm = (t) => String(t || "").replace(/[\s  ]+/g, " ").trim();
const nl = (t) => norm(t).toLowerCase();

/** Relit `lire()` jusqu a ce que `passt()` reponde vrai, ou jusqu au cap.
 *  Doctrine B : une ecriture peut mettre plusieurs secondes a se relire ; on
 *  attend le FAIT, jamais une duree devinee (REZEPTE §7.7). */
async function abwarten(lire, passt, sekunden = 12, pas = 500) {
  const t0 = Date.now();
  let dernier = null;
  for (;;) {
    try { dernier = await lire(); } catch (e) { dernier = { fehler: String((e && e.message) || e).slice(0, 160) }; }
    if (passt(dernier)) return { ok: true, wert: dernier, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: dernier, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

// ============================================================
//  0 bis. LA REPONSE DE LA PORTE — ET POURQUOI UNE DUREE NE SE DEVINE PLUS
//
//  SOUS LE BALAYAGE, UNE ECRITURE MET UNE A TROIS MINUTES. Huit profils
//  ecrivent en meme temps ; le magasin serialise par cle (src/lib/storage.js,
//  `sSeriell` l.1233-1265) et chaque commande enchaine ses suites — une ligne
//  de Verlauf sur `state:eventlog` que tous se disputent, des cloches sur
//  `state:notifv2`. Les attentes de 20, 25 et 30 s de ce lot jugeaient donc
//  une ecriture ENCORE EN FILE, et le rouge accusait l ecran d un fait qui
//  n etait pas encore ecrit. Deux choses changent :
//   ① le cap d un fait relu passe a `FAKT_S` (90 s), et la page est
//     interrogee sur ce qu elle ECRIT ENCORE (`schreibungenAbwarten`, qui
//     compte `window.__josanInFlight` pose par le lanceur) avant de conclure ;
//   ② on n attend plus une duree en aveugle : on attend la REPONSE de la
//     porte, c est-a-dire son toast.
//
//  UN TOAST « ok » NE VIT QUE 2,6 s (TOAST_MS, App.jsx l.2292) : lu par
//  sondage il tombe entre deux releves. On le retient donc A SA NAISSANCE
//  (MutationObserver) et par IDENTITE de noeud (WeakSet) — deux toasts au meme
//  texte a deux instants comptent pour deux. Chaque toast porte son propre
//  `data-testid="toast"` et son `data-typ` (App.jsx l.1920) ; le TYPE est le
//  seul fait que `tt()` ne traduise pas : « err » et « warn » sont des REFUS,
//  et un refus se cite MOT POUR MOT au lieu de se lire comme une absence.
//  Un rechargement efface la guette : chaque geste la rearme AVANT de cliquer.
// ============================================================

/** Le cap d un FAIT relu apres une ecriture (cf. ci-dessus). */
const FAKT_S = 90;

/** Arme (ou retrouve) la guette a toasts. Rend la MARQUE : le nombre de
 *  toasts deja retenus, pour ne lire ensuite que les siens. */
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__lnb3Wache) return (window.__lnb3Toasts || []).length;
      window.__lnb3Toasts = [];
      window.__lnb3Gesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll("[data-testid=toast]")) {
          if (window.__lnb3Gesehen.has(t)) continue;
          const txt = String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240);
          window.__lnb3Gesehen.add(t);
          if (!txt) continue;
          window.__lnb3Toasts.push({ typ: t.getAttribute("data-typ") || "", text: txt, zeit: Date.now() });
        }
      };
      window.__lnb3Wache = new MutationObserver(sammeln);
      window.__lnb3Wache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__lnb3Toasts.length;
    });
  } catch { return 0; }
}

/** Un refus de porte : le composant passe `e.message` avec le type « err »
 *  (et « warn » pour un champ vide ou une cible absente). */
const istRefus = (t) => !!t && (t.typ === "err" || t.typ === "warn");

/** La reponse de la porte : le premier toast ne apres la marque. Si rien ne
 *  vient, on regarde si la page ECRIT ENCORE et on attend la fin des ecritures
 *  en vol, puis `nachlauf` s de plus pour le toast qui les suit. `wache_fehlt`
 *  dit qu aucune guette n etait armee : un silence lu ainsi est un defaut
 *  d INSTRUMENT, et le motif le nomme pour qu on ne l impute pas a l app. */
async function antwortAbwarten(page, marke, { sekunden = 120, nachlauf = 20 } = {}) {
  const t0 = Date.now();
  let wacheFehlt = false;
  const lesen = async () => {
    try {
      const r = await page.evaluate((m) => (window.__lnb3Toasts ? window.__lnb3Toasts.slice(m) : null), marke);
      if (r === null) { wacheFehlt = true; return []; }
      return r;
    } catch { return []; }
  };
  const fertig = (ts, extra) => {
    const refus = ts.find(istRefus);
    return { toasts: ts, antwort: (ts[0] || {}).text || null, refus: refus ? refus.text : null,
      stumm: !ts.length, wache_fehlt: wacheFehlt, ...extra,
      nach_s: Math.round((Date.now() - t0) / 100) / 10 };
  };
  for (;;) {
    const ts = await lesen();
    if (ts.length) return fertig(ts, {});
    if (Date.now() - t0 > sekunden * 1000) break;
    await warten(500);
  }
  // Rien n est venu au cap : la page ecrit-elle encore ? On attend la fin des
  // ecritures EN VOL, puis un dernier repit pour le toast qui les suit.
  const schreibungen = await schreibungenAbwarten(page, 120);
  const t1 = Date.now();
  for (;;) {
    const ts = await lesen();
    if (ts.length) return fertig(ts, { schreibungen });
    if (Date.now() - t1 > nachlauf * 1000) return fertig([], { schreibungen });
    await warten(500);
  }
}

/** Ce que la porte a dit, en une phrase — pour le motif d un rouge. */
const antwortWort = (a) => !a ? "aucune reponse mesuree"
  : a.refus ? `la porte a REFUSE, mot pour mot : « ${a.refus} »`
  : a.antwort ? `la porte a repondu « ${a.antwort} » apres ${a.nach_s} s`
  : a.wache_fehlt ? "aucune guette de toast n etait armee : ce silence est un defaut d INSTRUMENT de la recette, pas de l app"
  : `la porte n a RIEN dit en ${a.nach_s} s, et ${(a.schreibungen || {}).ok ? "plus rien n ecrivait a ce moment-la" : `la page ecrivait ENCORE au cap (${((a.schreibungen || {}).inFlight)} ecriture(s) en vol)`}`;

/** ------------------------------------------------------------
 *  UN GESTE D ECRITURE, MESURE COMME IL FAUT.
 *   ① la guette armee AVANT le clic (sinon le toast nait sans temoin) ;
 *   ② la REPONSE de la porte attendue — un refus est cite et arrete tout ;
 *   ③ le FAIT relu SANS rechargement, avec le cap `FAKT_S`.
 *  Rend { ok, klick, antwort, wert, dauer_s } ou { ok:false, phase, grund }.
 *  ------------------------------------------------------------ */
async function schreibgeste(page, { klicken, lesen, passt, was, sekunden = FAKT_S }) {
  const marke = await toastWache(page);
  const k = await klicken();
  if (!k || !k.ok) return { ok: false, phase: "klick", klick: k || null, grund: `${was} : ${(k && k.grund) || "le geste n a pas pu etre pose"}` };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) {
    return { ok: false, phase: "porte", klick: k, antwort,
      grund: `${was} : ${antwortWort(antwort)}` };
  }
  const f = await abwarten(lesen, passt, sekunden);
  if (!f.ok) {
    return { ok: false, phase: "fait", klick: k, antwort, wert: f.wert,
      grund: `${was} : « ${k.text} » clique et ${antwortWort(antwort)}, mais l ecran ne relit pas le fait ${sekunden} s apres` };
  }
  return { ok: true, klick: k, antwort, wert: f.wert, dauer_s: f.sekunden };
}

// ============================================================
//  1. LA BOITE DE LA MAISON (frage) — mesurer l EFFET, jamais le clic
// ============================================================

/** Ce que la boite `.modal.frage-box` dit en ce moment (null : aucune boite).
 *
 *  LES CHAMPS QU ELLE EXIGE, ET COMMENT ON LES DISTINGUE SANS PARLER ALLEMAND.
 *  Deux blocs `.frage-blk` peuvent porter un champ `.inp.frage-voll`
 *  (Bestaetigen.jsx) : celui du MOTIF (`eingabe`) puis celui du MOT (`wort`),
 *  dans cet ordre. Leur classe est la MEME, et leur libelle passe par `tt()` —
 *  la maison parle six langues, un mot allemand ne discrimine rien. Le seul
 *  signe stable est structurel : le champ du mot est toujours un `<input>`
 *  portant `autocapitalize="characters"` ; le champ du motif est un
 *  `<textarea>` (quand `eingabe.mehrzeilig`), ou un `<input>` SANS cet
 *  attribut. Le champ du secret (`geheimnis`) n a, lui, que la classe `inp` et
 *  reste donc hors de cette liste — il est en outre `readOnly`. */
const frageLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ok = m.querySelector(".m-actions button.btn-prim");
  const felder = [...m.querySelectorAll(".frage-blk .inp.frage-voll")].map((el) => ({
    art: (el.tagName === "INPUT"
      && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters") ? "wort" : "motiv",
    element: el.tagName.toLowerCase(),
    label: n(el.getAttribute("aria-label")),
    erwartet: n(el.getAttribute("placeholder")),
    leer: !String(el.value || "").trim(),
  }));
  return {
    titel: n((m.querySelector(".modal-h b") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 240),
    felder,
    okText: ok ? n(ok.innerText) : null,
    // Le bouton ferme DIT ce qui manque (Bestaetigen.jsx, defaut n°55 : le
    // `title` nomme soit le mot attendu, soit le champ obligatoire vide).
    okTitel: ok ? n(ok.getAttribute("title")) : null,
    okAus: ok ? !!ok.disabled : true,
  };
});

/** Remplit CE QUE LA BOITE DEMANDE, et rien d autre. Les champs sont des
 *  champs React CONTROLES : poser `.value` ne suffit pas, React ne le voit
 *  pas — il faut le setter natif du prototype puis un `input` qui bouillonne
 *  (le meme geste que `feldSetzen`, scripts/v10/schirm/proben/_rz-el-
 *  gemeinsam.mjs). Un motif deja rempli par la boite (`eingabe.vorgabe` : le
 *  Treffpunkt actuel, le montant du) n est JAMAIS ecrase : il satisfait deja
 *  l obligation, et le remplacer degraderait la donnee. */
const frageFelderFuellen = (page, motiv) => page.evaluate((motiv) => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return { ok: false, gefuellt: [], grund: "aucune boite a remplir" };
  const setzen = (el, wert) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value || "");
  };
  const gefuellt = [];
  for (const el of [...m.querySelectorAll(".frage-blk .inp.frage-voll")]) {
    if (el.readOnly || el.disabled) { gefuellt.push({ art: "unbeschreibbar", ok: false }); continue; }
    const istWort = el.tagName === "INPUT"
      && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    if (istWort) {
      // Le mot attendu est le placeholder du champ (`placeholder={wort}`) :
      // il ne passe par aucune traduction, c est le mot lui-meme.
      const wort = String(el.getAttribute("placeholder") || "").trim();
      if (!wort) { gefuellt.push({ art: "wort", ok: false, grund: "le champ du mot ne porte aucun placeholder : le mot exige est illisible" }); continue; }
      const nach = setzen(el, wort);
      gefuellt.push({ art: "wort", wert: nach, ok: nach === wort });
      continue;
    }
    if (String(el.value || "").trim()) {
      gefuellt.push({ art: "motiv", ok: true, vorgabe: true, wert: String(el.value).slice(0, 120) });
      continue;
    }
    const nach = setzen(el, motiv);
    gefuellt.push({ art: "motiv", wert: nach.slice(0, 120), ok: nach === String(motiv) });
  }
  return { ok: true, gefuellt };
}, motiv);

/** Ce qui manque encore, dit avec les FAITS de la boite (jamais avec un mot
 *  allemand) : quel champ est reste vide, et ce que le bouton ferme annonce. */
const frageMangel = (f) => {
  if (!f) return "aucune boite";
  const leer = (f.felder || []).filter((c) => c.leer);
  const teile = [];
  if (leer.length) {
    teile.push(`le(s) champ(s) ${leer.map((c) => `« ${c.art} » (${c.element}, aria-label « ${c.label || "—"} »${c.art === "wort" && c.erwartet ? `, mot attendu « ${c.erwartet} »` : ""})`).join(" et ")} reste(nt) VIDE(s) apres remplissage`);
  } else {
    teile.push("tous les champs de la boite sont remplis, et le bouton reste pourtant ferme");
  }
  teile.push(`le bouton de confirmation « ${f.okText || "—"} » annonce : « ${f.okTitel || "aucun motif"} »`);
  return teile.join(" ; ");
};

/** Confirme la boite par son bouton primaire (jamais par son libelle, qui est
 *  traduit). Rend ce que la boite disait — la preuve que la question a bien ete
 *  posee, et laquelle.
 *
 *  LE BOUTON NAIT DESORMAIS FERME. Avant, on attendait qu il s ouvre : c etait
 *  vrai tant qu une boite ne demandait rien. Depuis que les gestes destructeurs
 *  exigent un motif, attendre l ouverture d un bouton que rien n ouvrira est
 *  une recette plantee. On REMPLIT donc d abord ce que la boite demande — le
 *  motif porte la marque du lot (`frageGrund`), le mot est recopie de son
 *  placeholder — puis on attend l ouverture, et seulement alors on clique.
 *  On ne force JAMAIS un clic sur un bouton `disabled`, et on n appelle jamais
 *  la porte du magasin par-dessus l ecran : un bouton qui reste ferme apres
 *  qu on a tout rempli est un FAIT, et le motif le nomme champ par champ. */
async function frageBestaetigen(page, sekunden = 10, was = "geste") {
  // ① la boite doit d abord EXISTER. Son bouton, lui, peut rester ferme.
  const da = await abwarten(() => frageLesen(page), (f) => !!f, sekunden, 300);
  let gefuellt = null;
  if (da.ok) {
    const r = await frageFelderFuellen(page, frageGrund(was));
    gefuellt = (r && r.gefuellt) || null;
    await warten(250);
  }
  // ② le bouton s ouvre-t-il, maintenant que la boite a ce qu elle exige ?
  const w = da.ok
    ? await abwarten(() => frageLesen(page), (f) => !!f && !f.okAus, 10, 300)
    : { ok: false, wert: da.wert };
  if (!w.ok) {
    // ON NE LAISSE PAS LA BOITE OUVERTE. Une `.modal.frage-box` restee a
    // l ecran est un voile : l ancre suivante — et surtout le MENAGE de la
    // piece d essai — verrait ses clics avaler par elle, et un debris resterait
    // dans le monde pour un defaut d instrument. On referme par le bouton qui
    // n est PAS le primaire (la structure, jamais le libelle, qui est traduit),
    // et le resultat de cette fermeture est rendu au rapport.
    let geschlossen = null;
    if (w.wert) {
      await page.evaluate(() => {
        const m = document.querySelector(".modal.frage-box");
        if (!m) return;
        const b = [...m.querySelectorAll(".m-actions button")].find((x) => !x.classList.contains("btn-prim"));
        if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      });
      geschlossen = (await abwarten(() => frageLesen(page), (f) => !f, 5, 300)).ok;
    }
    return { ok: false, frage: w.wert || null, geschlossen, gefuellt,
      grund: w.wert
        ? `la boite « ${w.wert.titel} » garde son bouton de confirmation ferme APRES que la recette a rempli tout ce qu elle demande (${frageMangel(w.wert)})${geschlossen === false ? " ET elle reste OUVERTE a l ecran : le voile avalera les clics qui suivent" : " (elle a ete refermee par son bouton secondaire, pour ne pas laisser de voile)"}`
        : "aucune boite « .modal.frage-box » ne s est ouverte apres le clic" };
  }
  await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions button.btn-prim");
    if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
  });
  const zu = await abwarten(() => frageLesen(page), (f) => !f, 10, 300);
  return { ok: true, frage: w.wert, geschlossen: zu.ok, gefuellt,
    grundText: (gefuellt || []).some((c) => c.art === "motiv") ? frageGrund(was) : null };
}

// ============================================================
//  2. ATTEINDRE L ECRAN, L ONGLET, LA SEMAINE
// ============================================================

/** La barre d onglets du LN-Management est-elle rendue ? (dix boutons au
 *  moins huit : le Wochenplan a lui aussi une `.plan-toolbar`, mais pas cette
 *  barre-la.) */
const lnDa = (page) => page.evaluate(() =>
  document.querySelectorAll(".plan-toolbar .seg2.wrap button").length >= 8);

async function zumLnManagement(page, o) {
  if (await lnDa(page)) return { ok: true, wie: "deja a l ecran" };
  const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  if (!nav.ok) return { ok: false, grund: `ecran « Leistungsnachweise » inatteignable : ${nav.grund}` };
  const w = await abwarten(() => lnDa(page), (x) => x === true, 20);
  if (!w.ok) return { ok: false, grund: "l entree « Leistungsnachweise » est active mais la barre « .plan-toolbar .seg2.wrap » (les dix onglets du LN-Management) ne se rend pas" };
  return { ok: true, wie: `menu PLANUNG (${nav.aktiv})` };
}

/** Une section portant ce signe est-elle rendue ? Avec `innen`, elle ne compte
 *  que si elle contient aussi cet element : c est ce qui distingue le panneau
 *  🎯 des Rechnungen du 🎯 « WOMIT ANFANGEN » de LnPruefPanel. */
const zeichenDa = (page, zeichen, innen = null) => page.evaluate(({ z, innen }) =>
  [...document.querySelectorAll("section.sec")]
    .some((s) => String(((s.querySelector(".sec-n") || {}).innerText) || "").replace(/\s+/g, " ").trim() === z
      && (!innen || !!s.querySelector(innen))), { z: zeichen, innen });

/** Ouvre l onglet par son RANG, et ne rend vrai que si la SECTION attendue est
 *  la. Un onglet clique n est pas un onglet ouvert. */
async function reiter(page, cle) {
  const r = REITER[cle];
  if (await zeichenDa(page, r.zeichen, r.innen)) {
    const actif = await page.evaluate((i) => {
      const bs = [...document.querySelectorAll(".plan-toolbar .seg2.wrap button")];
      return bs[i] ? bs[i].classList.contains("on") : null;
    }, r.i);
    if (actif) return { ok: true, wie: "deja ouvert", name: r.name };
  }
  const k = await page.evaluate((i) => {
    const bs = [...document.querySelectorAll(".plan-toolbar .seg2.wrap button")];
    const b = bs[i];
    if (!b) return { ok: false, anzahl: bs.length, texte: bs.map((x) => String(x.innerText || "").replace(/\s+/g, " ").trim()) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, anzahl: bs.length, text: String(b.innerText || "").replace(/\s+/g, " ").trim() };
  }, r.i);
  if (!k.ok) {
    return { ok: false, grund: `la barre du LN-Management ne porte pas de ${r.i + 1}e onglet (attendu « ${r.name} ») : ${k.anzahl} boutons, ${JSON.stringify(k.texte || []).slice(0, 200)}` };
  }
  const w = await abwarten(() => zeichenDa(page, r.zeichen, r.innen), (x) => x === true, 15);
  if (!w.ok) return { ok: false, grund: `l onglet n° ${r.i + 1} (« ${k.text} », attendu « ${r.name} ») a ete clique, mais aucune section « ${r.zeichen} »${r.innen ? ` portant « ${r.innen} »` : ""} ne se rend 15 s apres` };
  return { ok: true, wie: `onglet n° ${r.i + 1} « ${k.text} »`, name: r.name };
}

/** Le selecteur de semaine, tel que l ecran le rend. CLAUSE 459 — `.wp select`
 *  est une JosanWahl (App.jsx l.3339) : les semaines n existent dans le DOM
 *  qu une fois la feuille ouverte, et leur VALEUR n y est pas. `wert` vaut
 *  donc null sur cette forme, et le RANG (`i`) est la clef — ce qui ne change
 *  aucun calcul ici, puisque les options portaient `value={i}`. */
async function wochenLesen(page) {
  const w = await hwWocheLesen(page);
  if (!w.da) return { da: false, grund: w.grund };
  return { da: true, art: w.art, gewaehlt: w.gewaehlt, aktuell: w.aktuell,
    optionen: w.optionen.map((op, i) => ({ i, wert: op.wert, text: op.text })) };
}

/** « KW 41 · 05.10-11.10.26 » couvre-t-il ce jour-la ? Le libelle est lu
 *  (weekLabel, lib/dates.js l.42-44), jamais devine. */
function wocheDeckt(text, tagISO) {
  const m = String(text || "").match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
  if (!m) return null;
  const [, jd, jm, ed, em, ey] = m;
  const endeJahr = 2000 + Number(ey);
  const startJahr = Number(jm) > Number(em) ? endeJahr - 1 : endeJahr;
  const debut = new Date(startJahr, Number(jm) - 1, Number(jd), 0, 0, 0);
  const fin = new Date(endeJahr, Number(em) - 1, Number(ed), 23, 59, 59);
  const cible = new Date(String(tagISO) + "T12:00:00");
  return cible >= debut && cible <= fin;
}

/** Amene l ecran sur la semaine qui couvre `tagISO`. Le `<select>` est vise par
 *  sa CLASSE (`.wp`) : son `aria-label` passe par `tt()`. */
async function wocheWaehlen(page, tagISO) {
  const av = await wochenLesen(page);
  if (!av.da) return { ok: false, grund: `le selecteur de semaine « .wp » n est pas lisible : ${av.grund}` };
  if (wocheDeckt(av.aktuell, tagISO)) return { ok: true, woche: av.aktuell, wie: "deja affichee" };
  const ziel = av.optionen.find((op) => wocheDeckt(op.text, tagISO));
  if (!ziel) {
    return { ok: false, grund: `aucune option du selecteur ne couvre le ${tagISO} (${av.optionen.length} semaines, de « ${(av.optionen[0] || {}).text} » a « ${(av.optionen[av.optionen.length - 1] || {}).text} »)` };
  }
  // CLAUSE 459 — par le RANG : il vaut sous les deux formes, et il est ici le
  // meme nombre que l ancienne valeur.
  const posee = await wocheSetzen(page, ziel.i);
  if (!posee.ok) return { ok: false, grund: `le selecteur de semaine refuse « ${ziel.text} » : ${posee.grund}` };
  const w = await abwarten(() => wochenLesen(page), (x) => x && x.da && wocheDeckt(x.aktuell, tagISO), 15);
  if (!w.ok) return { ok: false, grund: `le selecteur n a pas pris la semaine « ${ziel.text} » (il affiche « ${w.wert && w.wert.aktuell} »)` };
  return { ok: true, woche: w.wert.aktuell, wie: `selecteur, option ${ziel.i}` };
}

// ============================================================
//  2 bis. LE VERLAUF — LA MARQUE QUE SEUL LE GESTE POSE
//
//  Relire « le chantier porte la facture N » apres avoir clique n a aucune
//  valeur quand c est justement ce qui a servi a CHOISIR la cible : la
//  premiere lecture repond oui, avant meme qu une ecriture ait pu partir. Les
//  trois modes de Zuordnung ecrivent en revanche, chacun, une ligne au
//  journal de la maison — `rechnung_manuell_zugeordnet`,
//  `rechnung_anr_zugeordnet`, `rechnung_zeitraum_zugeordnet`
//  (rechnungRepository.js l.95 et l.123, VERLAUF_LABEL management.js
//  l.889-896) — et le hook rafraichit la liste juste apres (hooks.js, chaque
//  porte finit par `verlaufQ.refetch()`).
//
//  CE QUI SE COMPARE, ET CE QUI NE SE COMPARE PAS. Le LIBELLE de la ligne
//  passe par `tt()` : il est traduit, on ne le lit pas. Ce qui se compare est
//  le NOMBRE de lignes et le texte de la premiere — qui porte l acteur et
//  l horodatage a la seconde (`v.akteur · toLocaleString`,
//  LnManagementView.jsx l.1138). Une ligne de plus, ou une premiere ligne
//  differente : une ecriture a eu lieu pendant le geste. Rien de tout cela ne
//  peut etre vrai AVANT le clic.
// ============================================================

const verlaufLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⟲");
  if (!sec) return null;
  const zeilen = [...sec.querySelectorAll(".ln-verlauf .ln-vrow")].map((x) => n(x.innerText).slice(0, 200));
  return { anzahl: zeilen.length, oben: zeilen.slice(0, 5) };
});

/** L etat du journal AVANT un geste (l onglet ⟲ reste ouvert a la sortie). */
async function verlaufFoto(page) {
  const r = await reiter(page, "verlauf");
  if (!r.ok) return { ok: false, grund: `onglet ⟲ Verlauf : ${r.grund}` };
  const w = await abwarten(() => verlaufLesen(page), (x) => !!x, 15);
  if (!w.ok || !w.wert) return { ok: false, grund: "l onglet ⟲ Verlauf est ouvert mais sa section ne rend aucune liste" };
  return { ok: true, anzahl: w.wert.anzahl, oben: w.wert.oben };
}

/** Le journal a-t-il gagne une ligne depuis `vorher` ? Rend aussi la photo
 *  nouvelle, qui sert de reference au geste suivant. */
async function verlaufNeu(page, vorher, sekunden = FAKT_S) {
  const r = await reiter(page, "verlauf");
  if (!r.ok) return { ok: false, grund: `onglet ⟲ Verlauf : ${r.grund}` };
  const w = await abwarten(() => verlaufLesen(page),
    (x) => !!x && (x.anzahl > vorher.anzahl || String((x.oben || [])[0] || "") !== String((vorher.oben || [])[0] || "")),
    sekunden);
  if (!w.ok) {
    return { ok: false, foto: w.wert || null,
      grund: `le Verlauf du LN-Management ne porte aucune ligne neuve ${sekunden} s apres le clic (${(w.wert || {}).anzahl} lignes avant comme apres, meme premiere ligne « ${((vorher.oben || [])[0] || "").slice(0, 90)} ») : rien n a ete ecrit` };
  }
  return { ok: true, anzahl: w.wert.anzahl, vorher: vorher.anzahl, oben: w.wert.oben,
    neueste: (w.wert.oben || [])[0] || "", dauer_s: w.sekunden };
}

// ============================================================
//  3. L ONGLET « RECHNUNGEN » — LIRE, PUIS AGIR
// ============================================================

/** Tout ce que l onglet Rechnungen montre, section par section, par le SIGNE
 *  de chaque section. Les numeros sont rendus en minuscules (la pastille est
 *  mise en capitales par le CSS, et `innerText` rend la transformation). */
const abgleichLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  // La pastille est ecrite `{tt("Nr.")} {e.rechnr}` (RechnungAbgleich.jsx,
  // ancre `className="rg-num"`) : le LIBELLE passe par tt() — le NUMERO, lui,
  // ne se traduit pas. On enleve donc le prefixe.
  //
  // ET LA CLASSE DE LETTRES ETAIT TROP ETROITE. `tt("Nr.")` rend « Hayır. »
  // en turc (src/i18n.auto.js, ligne `"Nr.": "Hayır."`) : CINQ lettres, dont
  // un « ı » (U+0131) absent de [A-Za-zÄÖÜäöü]. Le prefixe restait colle, `nr`
  // valait « hayır. re-2026-0142 », et `pickWaehlen` — qui cherche
  // « Nr. <nr> » dans le panneau de choix — ne retrouvait plus la facture :
  // la REMISE EN ETAT echouait, sous un compte turc seulement. Les quatre
  // autres langues passaient (« Non. », « No. », « Nie. », « Nu. »).
  // On depouille donc 1 a 8 LETTRES au sens Unicode suivies d un separateur,
  // jamais autre chose : « RE-2026-0142 » nu reste intact (le « - » n est pas
  // un separateur, et aucun chiffre n est admis dans le prefixe).
  const nrAus = (s) => n(s).replace(/^\p{L}{1,8}\s*[.°:]\s*/u, "");
  const sec = (z) => [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z) || null;
  const karten = (klasse) => [...document.querySelectorAll(".rg-card." + klasse)].map((c) => ({
    titel: n((c.querySelector(".rg-t") || {}).innerText).replace(/^🏗\s*/, ""),
    nr: nrAus((c.querySelector(".rg-num") || {}).innerText),
    chips: [...c.querySelectorAll(".wchip")].map((x) => n(x.innerText)),
    knopfe: [...c.querySelectorAll(".rg-actions button")].map((b) => n(b.innerText)),
    // Le motif de la file manuelle, tel que l app l ecrit (`.rg-man`,
    // RechnungAbgleich.jsx l.414). Traduit, donc jamais compare : il est
    // RENDU dans le verdict pour que le rapport dise la regle de l app.
    grund: n((c.querySelector(".rg-man") || {}).innerText).replace(/^⚠\s*/, ""),
    txt: n(c.innerText).slice(0, 320),
  }));
  // Le panneau de commande est la section 🎯 qui CONTIENT un `.ln-panel` —
  // LnPruefPanel.jsx l.119-124 rend un autre 🎯, sans panneau.
  const panelSec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯" && s.querySelector(".ln-panel")) || null;
  const zSec = sec("✓");
  const zugeordnet = zSec ? [...zSec.querySelectorAll(".drow")].map((d) => ({
    titel: n((d.querySelector(".b.w150") || {}).innerText),
    nr: nrAus((d.querySelector(".wchip") || {}).innerText),
    // LE HAKEN RE SE LIT A LA COULEUR, PAS AU MOT. La ligne ZUGEORDNET rend
    // `{tt("RE ✓")}` en `wchip green` ou `{tt("RE fehlt")}` en `wchip amber`
    // (RechnungAbgleich.jsx, chercher `RE fehlt`) : le texte passe par tt() et
    // les comptes de la campagne parlent six langues, la CLASSE non. Et
    // `amber` n apparait nulle part ailleurs sur cette ligne — la Nr. est
    // verte, le doublon n°274 est rouge. Le texte reste rendu comme preuve.
    re: !d.querySelector(".wchip.amber"),
    re_beleg: n(([...d.querySelectorAll(".wchip")].pop() || {}).innerText),
    txt: n(d.innerText).slice(0, 320),
  })) : null;
  const oSec = sec("○");
  const offen = oSec ? [...oSec.querySelectorAll(".drow")].map((d) => ({
    titel: n((d.querySelector(".b.w150") || {}).innerText), txt: n(d.innerText).slice(0, 200),
  })) : [];
  const kpi = {};
  for (const k of document.querySelectorAll(".kpis .kpi")) {
    const l = n((k.querySelector(".kl") || {}).innerText);
    if (l) kpi[l] = n((k.querySelector(".kv") || {}).innerText);
  }
  // ------------------------------------------------------------
  //  « PAS DE REGISTRE » SE LIT A LA STRUCTURE, PLUS AU MOT ALLEMAND.
  //  Les deux libelles passent par tt() (RechnungAbgleich.jsx, ancres
  //  `Noch kein Rechnungsausgang geladen` et `Kein Rechnungsausgang
  //  geladen`) et src/i18n.auto.js les rend dans les cinq autres langues —
  //  cinq lignes chacun, verifiees. Un compte turc, polonais ou roumain
  //  aurait donc lu « registre present » sur un ecran qui n en a aucun.
  //  Le temoin de structure : le bloc ① du panneau 🎯 rend un `<select>`
  //  quand le registre porte des lignes, et un `.hint` a sa place sinon. Le
  //  « ① » est ecrit EN DUR dans le JSX, hors tt() — c est le seul signe sur
  //  lequel on s appuie, et le texte du `.hint` n est RENDU que comme preuve.
  //  (L autre etat — aucun `rechnreg.stand` du tout — remplace TOUT le rendu
  //  du composant par un seul `.hint` : il n y a alors plus de panneau 🎯,
  //  donc `da:false`, et c est `rechnungenBereit` qui le nomme.)
  // ------------------------------------------------------------
  const t1 = panelSec
    ? [...panelSec.querySelectorAll(".ln-panel-t")].find((x) => n(x.innerText).startsWith("①"))
    : null;
  const nach1 = t1 ? t1.nextElementSibling : null;
  return {
    da: !!panelSec,
    ausgangFehlt: panelSec ? !(nach1 && nach1.tagName === "SELECT") : null,
    ausgangHinweis: nach1 && nach1.tagName !== "SELECT" ? n(nach1.innerText).slice(0, 180) : null,
    vorschlag: karten("vorschlag"), abgelehnt: karten("abgelehnt"), manuell: karten("manuell"),
    zugeordnet, offen, kpi,
  };
});

/** Clique, DANS la carte qui porte ce titre, le bouton qui commence par ce
 *  signe. Le signe distingue « ✕ Vorschlag ablehnen » de « ✓ Bestätigen »
 *  sans jamais lire un mot traduit. */
const karteKnopf = (page, klasse, titel, zeichen) => page.evaluate(({ klasse, titel, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const c = [...document.querySelectorAll(".rg-card." + klasse)]
    .find((x) => nl2((x.querySelector(".rg-t") || {}).innerText).includes(nl2(titel)));
  if (!c) return { ok: false, grund: `aucune carte « .rg-card.${klasse} » ne porte « ${titel} »` };
  const knopfe = [...c.querySelectorAll(".rg-actions button")];
  const b = knopfe.find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `la carte « ${titel} » n offre aucun bouton commencant par « ${zeichen} »`, knopfe: knopfe.map((x) => n(x.innerText)) };
  if (b.disabled || b.getAttribute("aria-disabled") === "true") return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive`, knopfe: knopfe.map((x) => n(x.innerText)) };
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${n(b.innerText)} » n a aucune surface (${Math.round(r.width)}x${Math.round(r.height)})` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, { klasse, titel, zeichen });

/** Le « ✕ aufheben » d une ligne de la section ZUGEORDNET (un `.linkbtn.del`
 *  au bout de la ligne, pas un bouton de carte). */
const zugeordnetAufhebenKlick = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
  if (!sec) return { ok: false, grund: "la section ZUGEORDNET (signe ✓) n est pas rendue" };
  const d = [...sec.querySelectorAll(".drow")]
    .find((x) => nl2((x.querySelector(".b.w150") || {}).innerText) === nl2(titel));
  if (!d) return { ok: false, grund: `aucune ligne ZUGEORDNET ne porte « ${titel} »` };
  const b = d.querySelector("button.linkbtn.del");
  if (!b || b.disabled) return { ok: false, grund: `la ligne « ${titel} » n offre pas son bouton de retrait` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, titel);

/** Le panneau de choix (`renderPick`) ouvert pour cette Baustelle : il se
 *  reconnait a son titre « € Rechnung für <titre> wählen » (`.ln-panel-t`),
 *  seul point commun aux quatre endroits ou il peut s ouvrir. */
const pickWaehlen = (page, titel, nr) => page.evaluate(({ titel, nr }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const panel = [...document.querySelectorAll(".ln-panel")]
    .find((p) => p.querySelector(".rg-pick") && nl2((p.querySelector(".ln-panel-t") || {}).innerText).includes(nl2(titel)));
  if (!panel) return { ok: false, grund: `aucun panneau « Rechnung für ${titel} wählen » n est ouvert` };
  const sel = panel.querySelector(".rg-pick select");
  if (!sel) return { ok: false, grund: "le panneau de choix n a pas de selecteur de Rechnung" };
  // Audit lot 1 : l option s ecrit « Nr. <nr> · <netto> · … » (RechnungAbgleich.jsx
  // l.163) ; elle se reconnait par ce DEBUT, jamais par une inclusion (« Nr. X1 »
  // est dans « Nr. X10 »).
  const opt = [...sel.options].find((op) => nl2(op.text).startsWith(nl2("Nr. " + nr + " ·")));
  if (!opt) return { ok: false, grund: `« Nr. ${nr} » absente du selecteur du panneau`, optionen: [...sel.options].map((op) => n(op.text)).slice(0, 12) };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(opt.text) };
}, { titel, nr });

const pickSenden = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const panel = [...document.querySelectorAll(".ln-panel")]
    .find((p) => p.querySelector(".rg-pick") && nl2((p.querySelector(".ln-panel-t") || {}).innerText).includes(nl2(titel)));
  if (!panel) return { ok: false, grund: "le panneau de choix s est referme avant l envoi" };
  const b = panel.querySelector(".rg-pick button.btn-mini");
  if (!b || b.disabled) return { ok: false, grund: "le bouton « Zuordnen & RE setzen » du panneau est absent ou desactive" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, titel);

/** Remet une Baustelle a son numero, par le panneau de choix, quel que soit
 *  l endroit ou sa carte a atterri (vorschlag / abgelehnt / manuell / offen /
 *  zugeordnet avec le MAUVAIS numero, ce que le mode Leistungszeitraum
 *  fabrique sur les chantiers voisins).
 *  C est la porte de retour de toutes les ancres Rechnung de ce lot.
 *
 *  LE BOUTON QUI OUVRE LE PANNEAU N EST PAS LE MEME PARTOUT : sur une carte
 *  Vorschlag c est « ↔ Andere Rechnung wählen », sur une carte refusee ou
 *  manuelle c est « € Rechnung zuordnen … », et dans « OHNE RECHNUNG » c est
 *  un `.linkbtn` qui commence lui aussi par « € » (RechnungAbgleich.jsx
 *  l.342, l.394, l.416, l.461). Un seul signe pour les quatre aurait rate
 *  justement le cas le plus frequent. */
const PICK_OEFFNER = { vorschlag: "↔", abgelehnt: "€", manuell: "€" };
async function wiederZuordnen(page, titel, nr) {
  let etat = await abgleichLesen(page);
  const schon = (etat.zugeordnet || []).find((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr));
  // `re` est RENDU dans les deux branches : une remise en etat qui ramene le
  // numero sans ramener les hakens RE n est pas une remise en etat — « ✕
  // aufheben » retire les deux (la boite de la maison le dit mot pour mot),
  // et l argent d un chantier ne compte que par ses jours coches.
  if (schon) return { ok: true, wie: "rien a refaire, la ligne est deja la", zeile: schon.txt, re: schon.re };
  // Deja rattachee, mais au MAUVAIS numero : il faut d abord defaire.
  const falsch = (etat.zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
  let vorher = null;
  if (falsch) {
    const weg = await schreibgeste(page, {
      was: `« ✕ aufheben » sur « ${titel} », qui porte « ${falsch.nr} » au lieu de « ${nr} »`,
      klicken: async () => {
        const k = await zugeordnetAufhebenKlick(page, titel);
        if (!k.ok) return { ok: false, grund: `son retrait est indisponible : ${k.grund}` };
        const f = await frageBestaetigen(page, 10, `retrait de ${falsch.nr} sur ${titel}`);
        if (!f.ok) return { ok: false, grund: `la question du retrait ne s est pas laissee confirmer : ${f.grund}` };
        return { ok: true, text: k.text };
      },
      lesen: () => abgleichLesen(page),
      passt: (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel)),
    });
    if (!weg.ok) return { ok: false, grund: weg.grund };
    vorher = falsch.nr;
    etat = weg.wert;
  }
  let ouvert = null;
  for (const klasse of ["vorschlag", "abgelehnt", "manuell"]) {
    const k = await karteKnopf(page, klasse, titel, PICK_OEFFNER[klasse]);
    if (k.ok) { ouvert = klasse; break; }
  }
  if (!ouvert) {
    // La section « OHNE RECHNUNG IM REGISTER » offre le meme panneau par un
    // `.linkbtn` qui commence lui aussi par « € ».
    const k = await page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nl2 = (s) => n(s).toLowerCase();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "○");
      if (!sec) return { ok: false, grund: "la section OHNE RECHNUNG (signe ○) n est pas rendue" };
      const d = [...sec.querySelectorAll(".drow")]
        .find((x) => nl2((x.querySelector(".b.w150") || {}).innerText) === nl2(titel));
      if (!d) return { ok: false, grund: `« ${titel} » n est pas non plus dans OHNE RECHNUNG` };
      const b = [...d.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("€"));
      if (!b) return { ok: false, grund: "la ligne OHNE RECHNUNG n offre pas « € manuell zuordnen … »" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, titel);
    if (!k.ok) return { ok: false, grund: `impossible de rouvrir un panneau de choix pour « ${titel} » : ${k.grund}` };
    ouvert = "offen";
  }
  await warten(500);
  const w = await pickWaehlen(page, titel, nr);
  if (!w.ok) return { ok: false, grund: `${w.grund} (panneau ouvert depuis la file « ${ouvert} »)` };
  const f = await schreibgeste(page, {
    was: `remise de « ${nr} » sur « ${titel} » par le panneau de choix`,
    klicken: () => pickSenden(page, titel),
    lesen: () => abgleichLesen(page),
    passt: (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)),
  });
  if (!f.ok) return { ok: false, grund: f.grund };
  const zeile = (f.wert.zugeordnet || []).find((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr));
  return { ok: true, wie: `panneau de choix (file « ${ouvert} »)${vorher ? `, apres avoir defait « ${vorher} »` : ""}`,
    zeile: zeile.txt, re: zeile.re };
}

/** Ramene l ecran sur l onglet Rechnungen de la semaine du lauf. Sert apres
 *  chaque detour (dossier du Postfach, onglet ⟲ Verlauf) : les deux font
 *  remonter un autre composant, et le panneau 🎯 repart a vide. */
async function zumAbgleich(page, o, g) {
  const ecran = await zumLnManagement(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const w = await wocheWaehlen(page, tagVon(g));
  if (!w.ok) return { ok: false, grund: w.grund };
  const r = await reiter(page, "rechnung");
  if (!r.ok) return { ok: false, grund: r.grund };
  return { ok: true, woche: w.woche };
}

/** Prepare l onglet Rechnungen : ecran, onglet, semaine, registre. */
async function rechnungenBereit(page, o, g) {
  const w = await zumAbgleich(page, o, g);
  if (!w.ok) return { ok: false, grund: w.grund };
  const etat = await abgleichLesen(page);
  // L ORDRE COMPTE : sans panneau, `ausgangFehlt` ne veut plus rien dire (il
  // vaut null). On nomme donc d abord l absence du panneau, en disant sa cause
  // la plus probable au lieu de la deviner a un mot traduit.
  if (!etat.da) {
    return { ok: false, grund: "l onglet Rechnungen est ouvert mais le panneau de commande (la section 🎯 qui porte un `.ln-panel`) ne se rend pas. RechnungAbgleich remplace TOUT son rendu par un seul `.hint` quand le Rechnungsausgang n a jamais ete importe (src/modules/ln/components/RechnungAbgleich.jsx, ancre `if (!rechnreg || !rechnreg.stand)`) : c est la cause la plus probable, et le profil lnb n a pas acces a l ecran « Kosten & Erlöse » qui l importe (Wortlaut §90, la Nr est TOUJOURS reprise du registre)." };
  }
  if (etat.ausgangFehlt) {
    return { ok: false, grund: `le panneau 🎯 se rend, mais son bloc ① « Rechnung aus dem Ausgang » n offre PAS de <select> : le registre est charge et ne propose aucune ligne (RechnungAbgleich.jsx, ancre \`— Rechnungs-Nr. aus dem Ausgang —\`, dont la branche « sinon » rend un \`.hint\`). L ecran ecrit a cette place : « ${etat.ausgangHinweis || "—"} ». Sans ligne au registre, aucune Nr ne peut etre reprise (Wortlaut §90) et aucune remise en etat ne serait possible : le lot ne touche a rien.` };
  }
  return { ok: true, woche: w.woche, etat };
}

// ============================================================
//  4. LE PANNEAU DE COMMANDE 🎯 (les trois modes de Zuordnung)
// ============================================================

/** Ce que le panneau 🎯 montre : la Rechnung retenue, le mode actif, les
 *  selecteurs visibles, les Baustellen annoncees comme touchees, et l etat du
 *  bouton d action. Le mode actif se lit sur la classe `green` du bouton de
 *  mode (RechnungAbgleich.jsx l.194-199), jamais sur un mot. */
const panelLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯" && s.querySelector(".ln-panel"));
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { da: false };
  const alle = [...p.querySelectorAll("button.btn-mini")];
  const modi = alle.filter((b) => /^[🏗🔑🗓]/.test(n(b.innerText)));
  const aktion = alle.find((b) => n(b.innerText).startsWith("✓")) || null;
  // CLAUSE 459 — une liste de choix du panneau est un <select> OU le bouton
  // d une JosanWahl (RechnungAbgleich.jsx l.181-292 : les six listes du 🎯
  // sont des JosanWahl depuis le 08.10). CE RELEVE N OUVRE RIEN : une sonde
  // qui ouvrirait six feuilles pour compter des options changerait l ecran
  // qu elle decrit. Sur une hauswahl il lit donc la LIGNE AFFICHEE, et
  // `anzahl` vaut null — un null qui DIT qu il ne sait pas, au lieu d un zero
  // qui se lirait comme « aucune option ».
  const selects = [...p.querySelectorAll("select, .jw-knopf")].filter((s) => s.getBoundingClientRect().width > 0)
    .map((s, i) => (s.tagName === "SELECT"
      ? { i, art: "nativ", wert: s.value, gewaehlt: n((s.options[s.selectedIndex] || {}).text), anzahl: s.options.length }
      : { i, art: "hauswahl", wert: null, gewaehlt: n((s.querySelector(".jw-wert") || s).innerText), anzahl: null }));
  return {
    da: true,
    modus: (modi.find((b) => b.classList.contains("green")) || {}).innerText ? n(modi.find((b) => b.classList.contains("green")).innerText) : null,
    modiTexte: modi.map((b) => n(b.innerText)),
    selects,
    betroffene: [...p.querySelectorAll(".wchip.blue")].map((x) => n(x.innerText)),
    aktion: aktion ? { text: n(aktion.innerText), aus: !!aktion.disabled, titel: n(aktion.getAttribute("title")) } : null,
    hinweise: [...p.querySelectorAll(".fns, .hint")].map((x) => n(x.innerText)).filter(Boolean).slice(0, 8),
  };
});

const panelModus = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯" && s.querySelector(".ln-panel"));
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const b = [...p.querySelectorAll("button.btn-mini")].find((x) => n(x.innerText).startsWith(z));
  if (!b) return { ok: false, grund: `aucun bouton de mode « ${z} » dans le panneau 🎯` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, zeichen);

/** LE CONTENEUR DES LISTES DU PANNEAU 🎯. La section n a pas d ancre : elle
 *  se reconnait au SIGNE de son onglet (`.sec-n` = 🎯), qu aucune langue ne
 *  traduit, et les listes vivent dans le `.ln-panel` qu elle porte. */
const PANEL_WURZEL = { sel: "section.sec", hat: ".ln-panel", textSel: ".sec-n", text: "🎯", innen: ".ln-panel" };

/** Choisit, dans la n-ieme liste de choix VISIBLE du panneau 🎯, l option qui
 *  contient `teil` — ou TOUS les fragments quand `teil` est une liste. Les
 *  selecteurs sont positionnels : leur ORDRE est ecrit dans le JSX, leurs
 *  libelles sont traduits. La liste sert au mode Manuell : plusieurs Kästen
 *  portent le meme titre (un par homme), seul celui qui porte deja la facture
 *  affiche « · Nr. <n> » (RechnungAbgleich.jsx l.211).
 *
 *  CLAUSE 459 — les six listes du 🎯 sont des JosanWahl depuis le 08.10
 *  (RechnungAbgleich.jsx l.181, 208, 236, 248, 251, 289, 292) : aucune
 *  d elles ne porte d ancre, et leurs options n existent dans le DOM qu une
 *  fois la feuille ouverte. Le geste passe donc par `waehlen`, qui lit la
 *  forme et joue celle qu il trouve ; le rang, lui, ne change pas. */
const panelSelect = async (page, idx, teil) => {
  const r = await waehlen(page, null, { innerhalb: PANEL_WURZEL, index: idx }, [].concat(teil));
  if (!r.ok) {
    return { ok: false, art: r.art || null, optionen: r.optionen || null,
      grund: `${idx + 1}e liste du panneau 🎯 : ${r.grund}` };
  }
  return { ok: true, art: r.art, gewaehlt: r.text, treffer: r.treffer };
};

/** Les options de la n-ieme liste VISIBLE du panneau 🎯.
 *  Le mode « Leistungszeitraum » offre Von (1) et Bis (2), dont les options
 *  sont les jours de la semaine (`value={t.d}`, RechnungAbgleich.jsx
 *  l.288-293) : leur LIBELLE est traduit (« Mo 05.10.26 »), leur VALEUR non.
 *  Et depuis la clause 459 leur valeur n est PAS LISIBLE du tout : la feuille
 *  d une JosanWahl ne porte que des libelles. `wert` vaut donc null sur cette
 *  forme, et le RANG (`i`) devient la seule clef qui vaille des deux cotes. */
const panelSelectOptionen = async (page, idx) => {
  const r = await wahlOptionenLesen(page, { innerhalb: PANEL_WURZEL, index: idx });
  if (!r.ok) return { ok: false, art: r.art || null, grund: `${idx + 1}e liste du panneau 🎯 : ${r.grund}` };
  return { ok: true, art: r.art, optionen: r.optionen.map((o, i) => ({ i, wert: o.wert, text: o.text, gesperrt: o.gesperrt })) };
};

/** Choisit par le RANG dans la n-ieme liste visible du 🎯. Remplace l ancien
 *  `panelSelectWert` : une VALEUR ne se cherche plus, puisque la feuille de la
 *  maison ne la porte pas. Le rang se prend sur `panelSelectOptionen`, lu
 *  juste avant, et il vaut sous les deux formes. */
const panelSelectRang = async (page, idx, rang) => {
  const r = await waehlen(page, null, { innerhalb: PANEL_WURZEL, index: idx }, rang);
  if (!r.ok) return { ok: false, art: r.art || null, grund: `${idx + 1}e liste du panneau 🎯, rang ${rang} : ${r.grund}` };
  return { ok: true, art: r.art, gewaehlt: r.text };
};

const panelAktion = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯" && s.querySelector(".ln-panel"));
  const p = sec ? sec.querySelector(".ln-panel") : null;
  if (!p) return { ok: false, grund: "le panneau 🎯 n est pas rendu" };
  const b = [...p.querySelectorAll("button.btn-mini")].find((x) => n(x.innerText).startsWith("✓"));
  if (!b) return { ok: false, grund: "le panneau 🎯 n offre aucun bouton d action « ✓ … »" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est DESACTIVE : ${n(b.getAttribute("title")) || "sans motif affiche"}` };
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${n(b.innerText)} » n a aucune surface` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
});

/** ------------------------------------------------------------
 *  COMBIEN DE KÄSTEN PORTENT CETTE A-NUMMER, CE TITRE — LU AVANT DE RETIRER.
 *
 *  Un retrait ne rend un Vorschlag que si la ligne du registre ne touche
 *  qu UN Kasten de la semaine (rechnung.js l.144-156 : `nrTreffer` compte les
 *  Kästen atteints par A-Nr OU par nom ; deux, et la facture est « multi »
 *  l.155-156, sort des candidats valides l.162, et le Kasten tombe en file
 *  manuelle l.218-219). Le plan de la campagne ouvre un Kasten par homme
 *  (kalender.js l.102-114) : la question n est donc jamais oiseuse.
 *  L ecran repond sans qu on ecrive rien : le mode 🔑 du panneau 🎯 affiche
 *  « 🔑 <A-Nr> · N Baustellen » (anrDerWoche, rechnung.js l.302-313,
 *  RechnungAbgleich.jsx l.237-238) et le mode 🏗 liste UN « 🏗 <titre> … »
 *  par Kasten (l.209-212). Les mots sont traduits, les NOMBRES non.
 *  Rend { ok, anr: {A-Nr: N}, titel: {titre minuscule: N}, nrVon: {titre: [Nr]} }.
 *  ------------------------------------------------------------ */
async function kaestenZaehlen(page) {
  const m1 = await panelModus(page, "🔑");
  if (!m1.ok) return { ok: false, grund: `mode 🔑 du panneau 🎯 : ${m1.grund}` };
  await warten(400);
  const anrOpts = await panelSelectOptionen(page, 1);
  if (!anrOpts.ok) return { ok: false, grund: `selecteur des A-Nummern : ${anrOpts.grund}` };
  const anr = {};
  for (const op of anrOpts.optionen) {
    const m = norm(op.text).match(/^🔑\s*(.+?)\s*·\s*(\d+)/);
    if (m) anr[m[1]] = Number(m[2]);
  }
  const m2 = await panelModus(page, "🏗");
  if (!m2.ok) return { ok: false, grund: `mode 🏗 du panneau 🎯 : ${m2.grund}` };
  await warten(400);
  const bstOpts = await panelSelectOptionen(page, 1);
  if (!bstOpts.ok) return { ok: false, grund: `selecteur des Baustellen : ${bstOpts.grund}` };
  const titel = {}, nrVon = {};
  for (const op of bstOpts.optionen) {
    const t = norm(op.text);
    if (!t.startsWith("🏗")) continue;
    const teile = t.replace(/^🏗\s*/, "").split(" · ");
    const k = nl(teile[0]);
    titel[k] = (titel[k] || 0) + 1;
    const nr = teile.find((x) => /^nr\.?\s/i.test(x));
    if (nr) (nrVon[k] = nrVon[k] || []).push(nr.replace(/^nr\.?\s*/i, ""));
  }
  return { ok: true, anr, titel, nrVon, anzahlKaesten: Object.values(titel).reduce((s, x) => s + x, 0) };
}

// ============================================================
//  5. L ONGLET « TANKBELEGE »
// ============================================================

const tankbelegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = (z) => [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z) || null;
  const karte = (c) => {
    const chips = [...(c.querySelector(".ln-card-h") || c).querySelectorAll(".wchip")].map((x) => n(x.innerText));
    return {
      name: n((c.querySelector(".ln-card-t") || {}).innerText),
      chips,
      zugeordnet: chips.some((t) => t.startsWith("🛠")),
      zielChips: [...c.querySelectorAll(".ln-card-z .wchip")].map((x) => n(x.innerText)),
      notiz: [...c.querySelectorAll(".ln-card-z")].map((x) => n(x.innerText)).find((t) => t.startsWith("📝")) || "",
      knopfe: [...c.querySelectorAll(".ln-card-actions button")].map((b) => n(b.innerText)),
      txt: n(c.innerText).slice(0, 420),
    };
  };
  const offenSec = sec("⛽");
  const proSec = sec("🛠");
  const kpi = {};
  for (const k of document.querySelectorAll(".kpis .kpi")) {
    const l = n((k.querySelector(".kl") || {}).innerText);
    if (l) kpi[l] = n((k.querySelector(".kv") || {}).innerText);
  }
  return {
    da: !!offenSec,
    kpi,
    ohneKasten: offenSec ? [...offenSec.querySelectorAll(":scope > .sec-b > .ln-card")].map(karte) : [],
    proKasten: proSec ? [...proSec.querySelectorAll(":scope > .sec-b > .ln-card")].map((grp) => ({
      baustelle: n((grp.querySelector(".ln-card-t") || {}).innerText),
      zeilen: [...grp.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 300)),
    })) : [],
  };
});

/** Clique un bouton d une carte de Tankbeleg (section « ohne Kasten »).
 *  LA CARTE SE RECONNAIT PAR SON MONTANT, jamais par sa note : la note
 *  disparait avec la Zuordnung (`b.zugeordnet && b.note`, LnManagementView.jsx
 *  l.1315), le montant reste. `muster` est la source d une expression, `text`
 *  un fragment brut ; l un des deux suffit, et les deux se cumulent. */
const tbKarteKnopf = (page, such, zeichen) => page.evaluate(({ such, zeichen }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const passt = (t) => {
    if (such.muster && !new RegExp(such.muster).test(n(t))) return false;
    if (such.text && !nl2(t).includes(nl2(such.text))) return false;
    return !!(such.muster || such.text);
  };
  const karten = [...document.querySelectorAll("section.sec .ln-card")].filter((x) => x.querySelector(".ln-card-actions"));
  const treffer = karten.filter((x) => passt(x.innerText));
  if (!treffer.length) return { ok: false, grund: `aucune carte de Tankbeleg ne repond a « ${such.text || such.muster} »` };
  if (treffer.length > 1) {
    return { ok: false, grund: `${treffer.length} cartes de Tankbeleg repondent a « ${such.text || such.muster} » : le lot ne devine pas laquelle est la sienne`,
      karten: treffer.map((x) => n(x.innerText).slice(0, 140)) };
  }
  const c = treffer[0];
  const knopfe = [...c.querySelectorAll(".ln-card-actions button")];
  const b = knopfe.find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `la carte ne porte aucun bouton « ${zeichen} … »`, knopfe: knopfe.map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText), karte: n(c.innerText).slice(0, 200) };
}, { such, zeichen });

/** Le meme geste sur une LIGNE de la section « pro Baustellenkasten »
 *  (`.drow`, dont les boutons sont des `.linkbtn` : « ✎ », « ⬇ », « ✕ »).
 *  Une piece rattachee a plusieurs Kästen a une ligne PAR Kasten : le geste
 *  vaut pour le Beleg entier, on prend donc la premiere ligne qui repond. */
const tbZeileKnopf = (page, such, zeichen) => page.evaluate(({ such, zeichen }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const passt = (t) => {
    if (such.muster && !new RegExp(such.muster).test(n(t))) return false;
    if (such.text && !nl2(t).includes(nl2(such.text))) return false;
    return !!(such.muster || such.text);
  };
  const d = [...document.querySelectorAll("section.sec .ln-card .drow")].find((x) => passt(x.innerText));
  if (!d) return { ok: false, grund: `aucune ligne « pro Baustellenkasten » ne repond a « ${such.text || such.muster} »` };
  const b = [...d.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `la ligne ne porte aucun bouton « ${zeichen} … »`, knopfe: [...d.querySelectorAll("button")].map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText), zeile: n(d.innerText).slice(0, 200) };
}, { such, zeichen });

/** La fiche de Zuordnung (`PickPanel`) ouverte pour le Beleg : elle porte le
 *  titre « 🛠 Tankbeleg zuordnen » et vit DANS la carte ou la ligne. */
const tbFicheLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const p = [...document.querySelectorAll(".ln-panel")]
    .find((x) => n((x.querySelector(".ln-panel-t") || {}).innerText).startsWith("🛠") && x.querySelector("textarea"));
  if (!p) return { da: false };
  const alle = [...p.querySelectorAll("button.btn-mini")];
  const modi = alle.filter((b) => /^[🛠🗓🔑]/.test(n(b.innerText)));
  const senden = alle.find((b) => !/^[🛠🗓🔑]/.test(n(b.innerText))) || null;
  return {
    da: true,
    modus: modi.find((b) => b.classList.contains("green")) ? n(modi.find((b) => b.classList.contains("green")).innerText) : null,
    // CLAUSE 459 — les listes de la fiche sont des JosanWahl
    // (LnManagementView.jsx l.1529-1567). Ce releve n ouvre aucune feuille :
    // `anzahl` vaut donc null sur cette forme, et non zero.
    selects: [...p.querySelectorAll("select, .jw-knopf")].filter((s) => s.getBoundingClientRect().width > 0)
      .map((s, i) => (s.tagName === "SELECT"
        ? { i, art: "nativ", gewaehlt: n((s.options[s.selectedIndex] || {}).text), anzahl: s.options.length }
        : { i, art: "hauswahl", gewaehlt: n((s.querySelector(".jw-wert") || s).innerText), anzahl: null })),
    betroffene: [...p.querySelectorAll(".wchip.blue")].map((x) => n(x.innerText)),
    sendenText: senden ? n(senden.innerText) : null,
    sendenAus: senden ? !!senden.disabled : true,
  };
});

/** LE CONTENEUR DE LA FICHE « 🛠 Tankbeleg zuordnen » : aucun nom, aucune
 *  ancre — elle se reconnait au SIGNE de son titre et au champ de note
 *  qu elle porte (deux `.ln-panel` peuvent vivre a l ecran). */
const TB_FICHE_WURZEL = { sel: ".ln-panel", hat: "textarea", textSel: ".ln-panel-t", text: "🛠", genau: false };

/** CLAUSE 459 — les listes de la fiche sont des JosanWahl sans ancre
 *  (LnManagementView.jsx l.1529, 1536, 1539, 1553, 1564, 1567). Le geste de
 *  choix sort donc de l evaluate et passe par `waehlen`, qui lit la forme.
 *  `arg` : { idx, rang } (le rang, la seule clef qui vaille des deux cotes),
 *  { idx, teil } (un fragment du libelle), ou { idx, wert } quand le geste
 *  EXIGE la cle.
 *
 *  ET IL REFUSE, AU LIEU DE DEVINER. Deux gestes de ce lot designent le
 *  Kasten PAR SA CLE et non par son titre, parce que le plan ouvre un Kasten
 *  par HOMME et que deux d entre eux portent le meme titre : viser le titre
 *  rattacherait la piece au dossier d un autre, ou le menage ne la
 *  retrouverait plus (l.1998-2007 et l.4046-4055, garde ecrite avant le
 *  08.10). La feuille d une JosanWahl ne porte PAS la valeur de ses options :
 *  JosanWahl la garde dans son etat React. Sur cette forme, un geste qui
 *  demande une cle est donc REFUSE, avec son motif et la dette qu il nomme —
 *  l option doit porter sa valeur dans le DOM. Convertir ce geste en un
 *  choix par titre serait contourner une garde, pas la servir
 *  ([[une-garde-se-respecte-elle-ne-se-contourne-pas]]). */
const tbFicheSelect = async (page, arg) => {
  const f = await wahlFinden(page, { innerhalb: TB_FICHE_WURZEL, index: arg.idx });
  if (!f.ok) {
    return { ok: false, art: f.art || null,
      grund: `${arg.idx + 1}e liste de la fiche « 🛠 Tankbeleg zuordnen » : ${f.grund}` };
  }
  if (arg.wert !== undefined && arg.wert !== null && arg.wert !== "" && f.art === "hauswahl") {
    return { ok: false, art: "hauswahl", perWert: false, gewaehlt: f.text,
      grund: `ce geste exige la CLE de l option (« ${arg.wert} ») et la ${arg.idx + 1}e liste de la fiche est une JosanWahl (clause 459) : la feuille de la maison ne porte que des libelles, la valeur d une option n existe pas dans le DOM. Le lot ne choisit pas par le titre « ${arg.teil || ""} » — deux Kästen du meme titre, un par homme, et la piece finirait dans le dossier d un autre. DETTE : l option de JosanWahl doit porter sa valeur (p. ex. data-wert) pour que ce geste redevienne jouable` };
  }
  const cle = arg.rang !== undefined && arg.rang !== null ? arg.rang
    : (arg.wert !== undefined && arg.wert !== null && arg.wert !== "" ? { wert: arg.wert, text: arg.teil } : arg.teil);
  if (cle === undefined || cle === null) {
    return { ok: false, art: f.art, grund: `tbFicheSelect sans clef : ni rang, ni valeur, ni fragment de libelle (${JSON.stringify(arg)})` };
  }
  const r = await waehlen(page, null, { innerhalb: TB_FICHE_WURZEL, index: arg.idx }, cle);
  if (!r.ok) {
    return { ok: false, art: r.art || null, optionen: r.optionen || null,
      grund: `${arg.idx + 1}e liste de la fiche « 🛠 Tankbeleg zuordnen » : ${r.grund}` };
  }
  return { ok: true, art: r.art, gewaehlt: r.text, wert: r.wert, treffer: r.treffer,
    perWert: r.art === "nativ" && r.treffer === "wert" };
};

/** Les options de la n-ieme liste de la fiche. `wert` vaut null sur une
 *  hauswahl : le RANG (`i`) est alors la seule clef. */
const tbFicheOptionen = async (page, idx) => {
  const r = await wahlOptionenLesen(page, { innerhalb: TB_FICHE_WURZEL, index: idx });
  if (!r.ok) return { ok: false, art: r.art || null, grund: `${idx + 1}e liste de la fiche « 🛠 » : ${r.grund}` };
  return { ok: true, art: r.art, optionen: r.optionen.map((o, i) => ({ i, wert: o.wert, text: o.text, gesperrt: o.gesperrt })) };
};

const tbFicheGeste = (page, was, arg) => (was === "select" ? tbFicheSelect(page, arg) : page.evaluate(({ was, arg }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const p = [...document.querySelectorAll(".ln-panel")]
    .find((x) => n((x.querySelector(".ln-panel-t") || {}).innerText).startsWith("🛠") && x.querySelector("textarea"));
  if (!p) return { ok: false, grund: "la fiche « 🛠 Tankbeleg zuordnen » n est pas ouverte" };
  const alle = [...p.querySelectorAll("button.btn-mini")];
  if (was === "modus") {
    const b = alle.find((x) => n(x.innerText).startsWith(arg));
    if (!b) return { ok: false, grund: `la fiche n offre pas le mode « ${arg} »`, modi: alle.map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: n(b.innerText) };
  }
  if (was === "notiz") {
    const t = p.querySelector("textarea");
    if (!t) return { ok: false, grund: "la fiche n a pas de champ de note" };
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    setter.call(t, String(arg));
    t.dispatchEvent(new Event("input", { bubbles: true }));
    t.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, text: String(arg) };
  }
  // envoyer : le seul `.btn-mini` qui n est pas un bouton de mode
  const b = alle.find((x) => !/^[🛠🗓🔑]/.test(n(x.innerText)));
  if (!b) return { ok: false, grund: "la fiche n offre pas son bouton « Zuordnen »" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » de la fiche est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText) };
}, { was, arg }));

/** 01.10.2026 (clause 310, PLAN-42 fiche 14) : une pastille « 🛠 <titre> · N
 *  Tage » de la fiche designe-t-elle une box du lot ? La famille lnb (semoir
 *  lnb-boxen, `istLnbKasten`) ou le Kasten de la piece d essai, jamais un
 *  chantier de la campagne. Pur, pour le banc. */
export const tbKastenTitel = (chip) => String(chip || "").replace(/^[^\p{L}\p{N}]+/u, "").split(" · ")[0].trim();
export const tbKastenDesLots = (chip, eigener) => {
  const t = tbKastenTitel(chip);
  return !!t && (istLnbKasten(t) || (!!eigener && nl(t) === nl(eigener)));
};
/** Les paires (Von, Bis) a essayer, des plus courtes aux plus longues, sur
 *  les CLEFS d option du selecteur. Jusqu au 08.10 ces clefs etaient les
 *  valeurs (`value={t.d}`, les jours 0 a 6) ; depuis la clause 459 la feuille
 *  de la maison ne porte pas de valeur, et la clef est le RANG. La fonction
 *  ne change pas : elle paire des clefs, quelles qu elles soient. Pur, pour
 *  le banc. */
export function zeitraumPaare(werte) {
  const w = [...werte];
  const paare = [];
  for (let laenge = 1; laenge <= w.length; laenge++) {
    for (let i = 0; i + laenge - 1 < w.length; i++) paare.push([w[i], w[i + laenge - 1]]);
  }
  return paare;
}
/** Pose Von/Bis sur la premiere periode dont tous les Kästen annonces sont du
 *  lot, deux au moins ; relit la fiche apres chaque pose (le FAIT : les
 *  pastilles stables deux lectures de suite). Rend { ok, grund, lu }. */
async function tbZeitraumWaehlen(page, eigener) {
  // CLAUSE 459 — les deux listes Von/Bis de la fiche sont des JosanWahl
  // (LnManagementView.jsx l.1536-1539). Les jours se lisent donc par leur
  // libelle et se posent par leur RANG ; et le lot EXIGE les deux listes :
  // n en trouver qu une est un motif, pas une absence.
  const zwei = await tbFicheOptionen(page, 1);
  const erste = await tbFicheOptionen(page, 0);
  if (!erste.ok || !zwei.ok) {
    return { ok: false, grund: `la fiche n offre pas les deux selecteurs Von/Bis : ${erste.grund || zwei.grund}`, lu: { optionen: null } };
  }
  const optionen = erste.optionen;
  if (!optionen.length) return { ok: false, grund: "le selecteur « Von » de la fiche n offre aucun jour", lu: { optionen } };
  const versuche = [];
  for (const [von, bis] of zeitraumPaare(optionen.map((x) => x.i))) {
    const a = await tbFicheGeste(page, "select", { idx: 0, rang: von });
    const b = await tbFicheGeste(page, "select", { idx: 1, rang: bis });
    if (!a.ok || !b.ok) { versuche.push(`${von}-${bis} : ${a.grund || b.grund}`); continue; }
    let vorige = null;
    const stabil = await abwarten(() => tbFicheLesen(page), (f) => {
      const k = f && f.da ? JSON.stringify(f.betroffene || []) : null;
      const gut = k !== null && k === vorige;
      vorige = k;
      return gut;
    }, 8, 400);
    const chips = (stabil.wert && stabil.wert.betroffene) || [];
    const fremd = chips.filter((c) => !tbKastenDesLots(c, eigener));
    versuche.push(`${a.gewaehlt}–${b.gewaehlt} → ${chips.length} Kasten/Kästen${fremd.length ? `, dont ${fremd.length} hors du lot` : ""}`);
    if (stabil.ok && chips.length >= 2 && !fremd.length) {
      return { ok: true, lu: { von: a.gewaehlt, bis: b.gewaehlt, betroffene: chips.map(tbKastenTitel), versuche } };
    }
  }
  return { ok: false, lu: { versuche, optionen: optionen.map((x) => x.text) },
    grund: `aucune periode de la semaine n annonce deux Kästen ou plus qui soient TOUS du lot (famille lnb ou « ${eigener} ») : le mode ne se jouerait qu en repartissant le recu sur des chantiers de la campagne, ce que le lot s interdit. Periodes essayees : ${versuche.slice(0, 12).join(" | ")}` };
}

// ============================================================
//  6. LE BAUSTELLEN-POSTFACH
// ============================================================

const postfachDa = (page) => page.evaluate(() =>
  [...document.querySelectorAll("section.sec .sec-n")]
    .some((s) => String(s.innerText || "").trim() === "✅"));

async function zumPostfach(page, o) {
  if (await postfachDa(page)) return { ok: true, wie: "deja a l ecran" };
  const nav = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
  if (!nav.ok) return { ok: false, grund: `ecran « Baustellen-Postfach » inatteignable : ${nav.grund}` };
  const w = await abwarten(() => postfachDa(page), (x) => x === true, 20);
  if (!w.ok) return { ok: false, grund: "l entree « Baustellen-Postfach » est active mais la section « ✅ LEISTUNGSNACHWEISE & RECHNUNG » ne se rend pas" };
  return { ok: true, wie: `menu PLANUNG (${nav.aktiv})` };
}

/** Le selecteur de chantier du dossier : le `label` « 🗂 Baustelle » et la
 *  liste qu il entoure (BaustellenPostfach.jsx l.1055-1056). CLAUSE 459 —
 *  c est une JosanWahl sans ancre : elle se trouve par le texte de son
 *  `label`, et ses options se lisent feuille ouverte, par leur LIBELLE. Leur
 *  valeur (la cle du Postfach) n est pas dans le DOM : `wert` vaut donc null
 *  sur cette forme, et le RANG (`i`) est la clef qui vaut des deux cotes. */
const POSTFACH_BST_WURZEL = { sel: "label", hat: "select, .jw-knopf", text: "Baustelle", genau: false, selbst: true };

async function postfachBaustellen(page) {
  const lu = await lireWahl(page, { innerhalb: POSTFACH_BST_WURZEL, index: 0 });
  if (!lu.ok) return { da: false, grund: lu.grund };
  const alle = await wahlOptionenLesen(page, { innerhalb: POSTFACH_BST_WURZEL, index: 0 });
  if (!alle.ok) return { da: false, grund: alle.grund };
  return { da: true, art: lu.art, gewaehlt: lu.wert, aktuell: lu.text,
    optionen: alle.optionen.map((op, i) => ({ i, wert: op.wert, text: op.text }))
      .filter((op) => (lu.art === "nativ" ? !!op.wert : !!op.text)) };
}

/** `ziel` est le RANG de l option (un nombre), son LIBELLE, ou { wert, text }.
 *  Un appel qui ne donne qu une valeur sur une JosanWahl est refuse par
 *  `waehlen`, avec son motif : la valeur n existe pas dans la feuille. */
async function postfachBaustelleWaehlen(page, ziel) {
  const r = await waehlen(page, null, { innerhalb: POSTFACH_BST_WURZEL, index: 0 }, ziel);
  if (!r.ok) {
    return { ok: false, art: r.art || null,
      grund: `le selecteur de chantier du Postfach n a pas pris « ${typeof ziel === "object" ? JSON.stringify(ziel) : ziel} » : ${r.grund}` };
  }
  await warten(1600);
  return { ok: true, art: r.art, gewaehlt: r.text };
}

/** Le dossier ouvert : ses jours d Einsatz (LN / RE / fichier), ses Rechnungen,
 *  ses Tankbelege. C est ce que RELISENT les gestes du Postfach. */
const dossierLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = (z) => [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === z) || null;
  const lnSec = sec("✅");
  const tage = lnSec ? [...lnSec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
    return { tag: td[0] || "", anr: td[1] || "", status: td[2] || "", ln: td[3] === "✓", re: td[4] === "✓",
      datei: !!(td[5] && td[5] !== "—"), herkunft: td[6] || "" };
  }) : [];
  const rechnungen = lnSec ? [...lnSec.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 240)) : [];
  const tbSec = sec("⛽");
  const tankbelege = tbSec ? [...tbSec.querySelectorAll(".drow")].map((d) => n(d.innerText).slice(0, 300)) : [];
  const kopf = document.querySelector(".ln-card");
  return {
    titel: kopf ? n((kopf.querySelector(".ln-card-t") || {}).innerText).replace(/^🛠\s*/, "") : "",
    kopfChips: kopf ? [...kopf.querySelectorAll(".wchip")].map((x) => n(x.innerText)) : [],
    tage, rechnungen, tankbelege,
    hatPanel: !!sec("➕"),
  };
});

/** ------------------------------------------------------------
 *  CE QUE LE DOSSIER DIT DE L ARGENT D UN CHANTIER.
 *
 *  « Un refus n attribue RIEN » ne se prouve pas en constatant que la carte
 *  est dans la file des refuses : `rechnungAbgleich` teste `o.rechnr` AVANT
 *  la branche « abgelehnt » (rechnung.js l.165-168 puis l.190), donc les deux
 *  files s excluent par construction et le controle est vrai d avance.
 *  La preuve se lit sur un AUTRE ecran, qui relit le meme fait : l en-tete du
 *  dossier ne porte sa pastille « 🧾 <Nr> » que si le Kasten a un numero
 *  (BaustellenPostfach.jsx l.1027), et la colonne RE du tableau des
 *  Einsatztage dit jour par jour si le haken est pose (l.1085).
 *  ------------------------------------------------------------ */
async function dossierGeldLesen(page, o, titel) {
  const ecran = await zumPostfach(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const liste = await postfachBaustellen(page);
  if (!liste.da) return { ok: false, grund: "le Baustellen-Postfach n offre pas son selecteur « 🗂 Baustelle »" };
  const op = (liste.optionen || []).find((x) => nl(x.text).includes(nl(titel)));
  if (!op) return { ok: false, grund: `« ${titel} » n est pas dans le selecteur du Baustellen-Postfach` };
  const s = await postfachBaustelleWaehlen(page, op.i);  // CLAUSE 459 : le rang, la valeur n est plus dans le DOM
  if (!s.ok) return { ok: false, grund: s.grund };
  const w = await abwarten(() => dossierLesen(page), (d) => d && nl(d.titel).includes(nl(titel)), 20);
  if (!w.ok) return { ok: false, grund: `le dossier de « ${titel} » ne se rend pas (en-tete lu : « ${(w.wert || {}).titel} »)` };
  const d = w.wert;
  const chip = (d.kopfChips || []).map((c) => norm(c)).find((c) => c.startsWith("🧾"));
  return { ok: true, titel: d.titel, kopf: d.kopfChips,
    nr: chip ? chip.replace(/^🧾\s*/, "").trim() : "",
    re_tage: (d.tage || []).filter((t) => t.re).map((t) => t.tag) };
}

/** Le panneau ➕ « Dokument hinzufügen » : choix du type par son SIGNE
 *  (✅ / 🧾 / ⛽ / 📷), jamais par son mot. */
const postfachTyp = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { ok: false, grund: "le panneau « ➕ DOKUMENT HINZUFÜGEN » n est pas rendu (droit d ecriture absent ?)" };
  const b = [...sec.querySelectorAll(".seg button")].find((x) => n(x.innerText).startsWith(z));
  if (!b) return { ok: false, grund: `le panneau ➕ n offre pas l onglet « ${z} »`, onglets: [...sec.querySelectorAll(".seg button")].map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `l onglet « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, zeichen);

const postfachPanelLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { da: false };
  const chip = [...sec.querySelectorAll(".wchip")].find((x) => n(x.innerText).startsWith("🎯"));
  return {
    da: true,
    typ: (() => { const b = [...sec.querySelectorAll(".seg button")].find((x) => x.classList.contains("on")); return b ? n(b.innerText) : null; })(),
    ziele: chip ? n(chip.innerText) : null,
    zieleAnzahl: chip ? Number((n(chip.innerText).match(/(\d+)/) || [])[1] || 0) : null,
    zieleTitel: chip ? n(chip.getAttribute("title")) : null,
    // CLAUSE 459 — les listes du panneau ➕ sont des JosanWahl
    // (BaustellenPostfach.jsx l.423, 430, 477). Releve sans ouvrir : `anzahl`
    // vaut null sur cette forme, pas zero.
    selects: [...sec.querySelectorAll("select, .jw-knopf")].map((s) => (s.tagName === "SELECT"
      ? { art: "nativ", gewaehlt: n((s.options[s.selectedIndex] || {}).text), anzahl: s.options.length }
      : { art: "hauswahl", gewaehlt: n((s.querySelector(".jw-wert") || s).innerText), anzahl: null })),
    daten: [...sec.querySelectorAll("input[type=date]")].map((i) => i.value),
    hinweise: [...sec.querySelectorAll(".fns")].map((x) => n(x.innerText)).filter(Boolean).slice(0, 6),
  };
});

/** Pose une valeur dans un champ du panneau ➕, repere par son rang dans son
 *  genre (selects : 0 = Baustelle (Name), 1 = A-Nummer ; dates : 0 = von, 1 = bis). */
/** LE CONTENEUR DU PANNEAU ➕ : la section dont l onglet dit ➕. */
const POSTFACH_PLUS_WURZEL = { sel: "section.sec", textSel: ".sec-n", text: "➕" };

/** Choisit dans la n-ieme liste du panneau ➕, par un fragment de libelle.
 *  CLAUSE 459 — ces listes sont des JosanWahl (BaustellenPostfach.jsx l.423,
 *  430, 477) : le geste passe par `waehlen`, qui lit la forme. Le filtre de
 *  VISIBILITE est ici explicite (`sichtbar`), comme l etait le rang d avant :
 *  le panneau ne monte que les champs du type actif. */
const postfachSelect = async (page, idx, wert) => {
  const r = await waehlen(page, null, { innerhalb: POSTFACH_PLUS_WURZEL, index: idx, sichtbar: true }, String(wert));
  if (!r.ok) {
    return { ok: false, art: r.art || null, optionen: r.optionen || null,
      grund: `${idx + 1}e liste du panneau ➕ : ${r.grund}` };
  }
  return { ok: true, art: r.art, gewaehlt: r.text, treffer: r.treffer };
};

const postfachFeld = (page, art, idx, wert) => (art === "select" ? postfachSelect(page, idx, wert) : page.evaluate(({ art, idx, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { ok: false, grund: "le panneau ➕ n est pas rendu" };
  const liste = art === "datum" ? [...sec.querySelectorAll("input[type=date]")]
    : [...sec.querySelectorAll("input.inp")].filter((i) => i.type !== "date" && i.type !== "file");
  const el = liste[idx];
  if (!el) return { ok: false, grund: `le panneau ➕ n a pas de ${idx + 1}e champ « ${art} »` };
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, wert: el.value };
}, { art, idx, wert }));

/** Attache la piece au seul `input[type=file]` rendu par le panneau ➕ : le JSX
 *  n en monte qu UN a la fois (celui du type actif). */
async function postfachDateiLegen(page, pfad) {
  const alle = await page.$$("input[type=file]");
  if (!alle.length) return { ok: false, grund: "aucun input[type=file] a l ecran du Baustellen-Postfach" };
  const imPanel = [];
  for (const h of alle) {
    const dedans = await h.evaluate((el) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = el.closest("section.sec");
      return !!s && n((s.querySelector(".sec-n") || {}).innerText) === "➕";
    });
    if (dedans) imPanel.push(h);
  }
  if (!imPanel.length) {
    return { ok: false, grund: `${alle.length} champ(s) de fichier a l ecran, aucun dans le panneau « ➕ DOKUMENT HINZUFÜGEN » : l onglet actif n en offre pas` };
  }
  if (imPanel.length > 1) {
    return { ok: false, grund: `le panneau ➕ rend ${imPanel.length} champs de fichier a la fois : le lot ne devine pas lequel appartient a l onglet actif (le JSX n en monte qu UN a la fois : src/modules/dateien/components/BaustellenPostfach.jsx, chercher les champs de fichier gardes par typ === "ln" / "rechnung" / "tankbeleg")` };
  }
  await imPanel[0].uploadFile(pfad);
  return { ok: true, anzahl: alle.length };
}

/** Le 🗑 d un Tankbeleg dans le dossier (section ⛽), repere par son MONTANT
 *  (la ligne du dossier le rend toujours, BaustellenPostfach.jsx l.1147). */
const postfachTankbelegLoeschen = (page, such) => page.evaluate(({ such }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const passt = (t) => {
    if (such.muster && !new RegExp(such.muster).test(n(t))) return false;
    if (such.text && !nl2(t).includes(nl2(such.text))) return false;
    return !!(such.muster || such.text);
  };
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⛽");
  if (!sec) return { ok: false, grund: "la section « ⛽ KRAFTSTOFF & TANKBELEGE » n est pas rendue" };
  const treffer = [...sec.querySelectorAll(".drow")].filter((x) => passt(x.innerText));
  if (!treffer.length) return { ok: false, grund: `aucune ligne de Tankbeleg ne repond a « ${such.text || such.muster} »` };
  if (treffer.length > 1) {
    return { ok: false, grund: `${treffer.length} lignes du dossier repondent a « ${such.text || such.muster} » : le lot ne devine pas laquelle est la sienne`,
      zeilen: treffer.map((x) => n(x.innerText).slice(0, 140)) };
  }
  const b = [...treffer[0].querySelectorAll("button")].find((x) => n(x.innerText).startsWith("🗑"));
  if (!b) return { ok: false, grund: "la ligne n offre pas son 🗑 (droit d ecriture absent ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, zeile: n(treffer[0].innerText).slice(0, 200) };
}, { such });

/** ------------------------------------------------------------
 *  QUELS DOSSIERS PEUVENT PORTER LE JOUR DU LAUF — ET DANS QUEL ORDRE.
 *
 *  LES DEUX BLOCKED DU SECOND TOUR VENAIENT D ICI. « aucun des 8 (puis 10)
 *  chantiers essayes n a de jour d Einsatz le 07.10.2026 » alors que la
 *  campagne a bel et bien des Schichten ce jour-la : ce n est ni la clef de
 *  comparaison ni la date qui etaient fausses — le tableau du dossier rend
 *  « Mi 07.10.26 » (BaustellenPostfach.jsx l.1101, `dateLabel` = JJ.MM.AA,
 *  lib/dates.js l.9) et `tagLabelsVon` porte justement « 07.10.26 ». C est la
 *  LISTE des candidats qui l etait : le lot prenait « les huit premieres
 *  entrees » d un selecteur trie par PREMIER JOUR ACTIF, toutes semaines
 *  confondues (dateien/logic.js l.178-179 : `sort((a,b) => a.von - b.von ||
 *  title)`). Les premieres entrees sont donc celles de la KW39 (24.09), la
 *  premiere semaine de la campagne — et le jour du lauf vit en KW41. Le lot
 *  n essayait jamais la bonne semaine.
 *
 *  ET IL Y EN A BEAUCOUP : le selecteur liste UN Kasten par (semaine, bloc)
 *  — `key: ${week.tag}|${bi}` (logic.js l.164) — et le plan de la campagne
 *  ouvre un bloc PAR HOMME (kalender.js l.102-114). Sept chantiers font
 *  quinze a vingt entrees par semaine, toutes du meme titre.
 *
 *  UN BLOC NE TRAVERSE PAS SA SEMAINE. Ses jours sont `b.days[0..6]` d UNE
 *  semaine et son premier jour est `dayDate(week.monday, tage[0])`
 *  (logic.js l.168-176). Un Kasten qui couvre le jour du lauf a donc
 *  FORCEMENT son premier jour dans la semaine de ce jour-la, et jamais apres
 *  lui. Tout le reste est impossible : le lot ne l essaie plus, ce qui lui
 *  rend le budget d essais qu il gaspillait sur la KW39.
 *
 *  L option affiche « <titre> · JJ.MM.AA · <Kunde> » (BaustellenPostfach.jsx
 *  l.1027) : la date se lit dans le 2e morceau, jamais par une expression
 *  lachee dans toute la ligne (un titre peut porter des chiffres).
 *  Rend { kandidaten, gesamt, imLauf, inWoche, beispiele } — de quoi NOMMER,
 *  quand rien ne convient, ce que le selecteur offrait vraiment.
 *  ------------------------------------------------------------ */
function postfachKandidaten(optionen, tagISO) {
  const labels = tagLabelsVon(tagISO);
  const tag = new Date(String(tagISO) + "T12:00:00");
  const montag = (() => {
    const d = new Date(tag); const wt = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - wt); d.setHours(0, 0, 0, 0); return d;
  })();
  const datumVon = (text) => {
    for (const st of norm(text).split(" · ").slice(1)) {
      const m = st.match(/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{2,4})$/);
      if (!m) continue;
      const jahr = m[3].length <= 2 ? 2000 + Number(m[3]) : Number(m[3]);
      return new Date(jahr, Number(m[2]) - 1, Number(m[1]), 12, 0, 0);
    }
    return null;
  };
  const gleicherTag = (d) => !!d && d.getFullYear() === tag.getFullYear()
    && d.getMonth() === tag.getMonth() && d.getDate() === tag.getDate();
  const bewertet = optionen.map((op) => {
    const d = datumVon(op.text);
    // Deux lectures du meme fait : la date decodee, et le libelle tel que
    // `dateLabel` l ecrit (`tagLabelsVon`). Si l une des deux dit « c est le
    // jour du lauf », l option passe en tete — un format qui ne colle pas ne
    // doit pas se lire comme une absence (lecon du 17.09).
    const amLauftag = gleicherTag(d) || labels.some((l) => norm(op.text).includes(l));
    const inWoche = amLauftag || (!!d && d >= montag && d <= tag);
    return { ...op, datum: d, amLauftag, inWoche,
      kampagne: /VT2609-B\d+/i.test(op.text),
      rang: amLauftag ? 0 : inWoche ? 1 : 9 };
  });
  const kandidaten = bewertet.filter((x) => x.rang < 9).sort((a, b) =>
    a.rang - b.rang
    || (b.kampagne ? 1 : 0) - (a.kampagne ? 1 : 0)
    || ((b.datum && b.datum.getTime()) || 0) - ((a.datum && a.datum.getTime()) || 0)
    || a.text.localeCompare(b.text));
  return { kandidaten, gesamt: optionen.length,
    imLauf: bewertet.filter((x) => x.amLauftag).length,
    inWoche: bewertet.filter((x) => x.inWoche).length,
    beispiele: bewertet.slice(0, 4).map((x) => x.text).concat(bewertet.slice(-2).map((x) => x.text)) };
}

/** ------------------------------------------------------------
 *  FABRIQUER UN TANKBELEG A L ECRAN, ET RIEN QU A L ECRAN.
 *
 *  Le profil lnb ne peut pas deposer un Tankbeleg depuis le LN-Management (le
 *  ticket arrive du Kraftstoff). Il le peut depuis le Baustellen-Postfach
 *  (DARF_TANK porte « lnb »), qui appelle `tankbelegDirektAnlegen` puis
 *  `tankbelegMehrfachZuordnen` : la piece existe alors DEJA rattachee a un
 *  Kasten. Montant 0,07 € : assez petit pour ne rien dire de faux sur la
 *  rentabilite d un chantier, assez singulier pour rester reconnaissable
 *  quand la note aura ete effacee par le premier « aufheben ».
 *  Rend { ok, notiz, baustelle, kastenWert, grund }.
 *  ------------------------------------------------------------ */
async function tankbelegAnlegen(page, o, g, marke) {
  const ecran = await zumPostfach(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const liste = await postfachBaustellen(page);
  if (!liste.da || !liste.optionen.length) return { ok: false, grund: "le dossier n offre aucun chantier dans son selecteur" };
  const tag = tagVon(g);
  const labels = tagLabelsVon(tag);
  const note = notiz(g, marke);
  // Un chantier du monde, ACTIF le jour du lauf : sans jour actif dans le
  // Zeitraum, le panneau annonce « 🎯 0 Baustelle » et n ecrit rien. Les
  // candidats sont RANGES (cf. `postfachKandidaten`) : un Kasten qui couvre le
  // jour du lauf a son premier jour dans la semaine de ce jour-la, jamais
  // ailleurs — les entrees des autres semaines ne sont plus essayees du tout.
  const kand = postfachKandidaten(liste.optionen, tag);
  if (!kand.kandidaten.length) {
    return { ok: false, grund: `le selecteur « 🗂 Baustelle » offre ${kand.gesamt} Kasten, dont AUCUN dont le premier jour tombe dans la semaine du ${tag} (un bloc ne traverse pas sa semaine : src/modules/dateien/logic.js, ancre « export function zielBefund », qui borne ses jours a UNE semaine) : la semaine du lauf n a aucune Baustelle au Postfach. Echantillon des libelles lus : ${JSON.stringify(kand.beispiele).slice(0, 220)}` };
  }
  const versuche = kand.kandidaten.slice(0, 24);
  let gewaehlt = null, dossier = null;
  const gesehen = [];
  for (const op of versuche) {
    const s = await postfachBaustelleWaehlen(page, op.i);  // CLAUSE 459 : le rang, la valeur n est plus dans le DOM
    if (!s.ok) continue;
    const d = await dossierLesen(page);
    if (!d.hatPanel) return { ok: false, grund: "le dossier se rend mais SANS le panneau « ➕ DOKUMENT HINZUFÜGEN » : le profil n a pas le droit d ecriture « Dateien & Postfach »" };
    gesehen.push(`${op.text} → ${(d.tage || []).length} jour(s)`);
    if ((d.tage || []).some((t) => labels.some((l) => t.tag.includes(l)))) { gewaehlt = op; dossier = d; break; }
  }
  if (!gewaehlt) {
    return { ok: false, grund: `aucun des ${versuche.length} Kästen de la semaine du ${tag} (${labels[1]}) n a de jour d Einsatz ce jour-la : le panneau ➕ annoncerait « 0 Baustelle ». Le selecteur en offrait ${kand.gesamt} en tout, dont ${kand.imLauf} dont le PREMIER jour est le ${labels[1]} et ${kand.inWoche} dans la semaine. Dossiers ouverts : ${gesehen.join(" | ").slice(0, 400)}` };
  }

  // REJOUER NE DUPLIQUE PAS (REZEPTE §7.17). L ordre des candidats est
  // deterministe : le dossier retenu est celui ou un tour precedent a depose,
  // s il en reste quelque chose. Une piece d essai deja la se RELIT, elle ne
  // se double pas — et deux pieces au meme montant disent un debris que le lot
  // ne saurait pas demeler, donc il le NOMME au lieu d en ajouter une.
  const schonDa = (dossier.tankbelege || []).filter((t) => istTestBeleg(t));
  if (schonDa.length > 1) {
    return { ok: false, grund: `le dossier de « ${dossier.titel} » porte DEJA ${schonDa.length} Tankbelege a ${eur(0.07)} : un lauf precedent a laisse un debris et le lot ne devine pas lequel est le sien. A reprendre au pupitre (Kraftstoff › Belege). Lignes lues : ${JSON.stringify(schonDa).slice(0, 300)}` };
  }
  if (schonDa.length === 1) {
    return { ok: true, ausTourVorher: true, notiz: note, baustelle: dossier.titel, kastenWert: gewaehlt.wert, kastenRang: gewaehlt.i,
      ziele: null, zielTitel: null, betragOk: true, zeile: schonDa[0], dauer_s: 0,
      wie: `piece d essai du tour precedent RELUE dans le dossier de « ${dossier.titel} » (${eur(0.07)}), au lieu d en deposer une seconde` };
  }

  const typ = await postfachTyp(page, "⛽");
  if (!typ.ok) return { ok: false, grund: typ.grund };
  await warten(400);
  // La cible : ce chantier-la, et lui seul. Nom + A-Nummer + un seul jour.
  const nom = await postfachFeld(page, "select", 0, dossier.titel);
  if (!nom.ok) return { ok: false, grund: `cible du panneau ➕ : ${nom.grund}` };
  await warten(300);
  await postfachFeld(page, "datum", 0, tag);
  await postfachFeld(page, "datum", 1, tag);
  await warten(600);
  const betragOk = await postfachFeld(page, "text", 0, TB_BETRAG_FELD);
  const notizOk = await postfachFeld(page, "text", 1, note);
  if (!notizOk.ok) return { ok: false, grund: `champ « Notiz » du panneau ➕ : ${notizOk.grund}` };
  await warten(300);
  const panel = await postfachPanelLesen(page);
  if (!panel.da || !panel.zieleAnzahl) {
    return { ok: false, grund: `le panneau ➕ annonce « ${panel.ziele || "aucune cible"} » : rien ne serait ecrit (${(panel.hinweise || []).join(" · ").slice(0, 160)})` };
  }
  // LE DEPOT EST UNE ECRITURE : la guette armee AVANT, la reponse de la porte
  // attendue, le fait relu ensuite (cf. « 0 bis »). Le choix du fichier DECLENCHE
  // `addTankbeleg` (l input est un `onChange`, BaustellenPostfach.jsx l.500-501) :
  // c est lui, le clic.
  const pfad = pieceSchreiben(marke);
  const geste = await schreibgeste(page, {
    was: `depot du Tankbeleg d essai « ${note} » au dossier de « ${dossier.titel} »`,
    klicken: async () => {
      const leg = await postfachDateiLegen(page, pfad);
      return leg.ok ? { ok: true, text: "📎 piece jointe au panneau ➕" } : leg;
    },
    lesen: () => dossierLesen(page),
    passt: (d) => (d.tankbelege || []).some((t) => nl(t).includes(nl(note))),
  });
  if (!geste.ok) {
    return { ok: false, grund: `${geste.grund} (${(((geste.wert || {}).tankbelege) || []).length} ligne(s) de Tankbeleg a l ecran)` };
  }
  const f = { wert: geste.wert, sekunden: geste.dauer_s };
  const zeile = (f.wert.tankbelege || []).find((t) => nl(t).includes(nl(note)));
  if (!istTestBeleg(zeile)) {
    return { ok: false, grund: `la ligne du Tankbeleg d essai ne relit pas son montant ${eur(0.07)} — le champ « Betrag » du panneau ➕ n a pas pris « ${TB_BETRAG_FELD} » (lu : « ${zeile} »). Sans ce montant la piece n est plus reconnaissable des que sa note est effacee : le lot refuse de jouer sur une piece qu il ne saurait pas retrouver.` };
  }
  return { ok: true, notiz: note, baustelle: dossier.titel, kastenWert: gewaehlt.wert, kastenRang: gewaehlt.i,
    ziele: panel.zieleAnzahl, zielTitel: panel.zieleTitel, betragOk: betragOk.ok, zeile, dauer_s: f.sekunden };
}

/** ------------------------------------------------------------
 *  RETIRER LA PIECE D ESSAI — ET NE JAMAIS DIRE « FAIT » SANS L AVOIR FAIT.
 *
 *  Le 🗑 du dossier (`delTankbeleg`, BaustellenPostfach.jsx l.946-983) est le
 *  SEUL geste d ecran qui defait les trois choses a la fois : le Beleg entre
 *  au Papierkorb des Tankbelege, sa piece jointe est detachee, et la Zuordnung
 *  est coupee en dernier. Mais il n est offert que sur une ligne du dossier —
 *  donc seulement tant que la piece est RATTACHEE a ce Kasten (logic.js
 *  l.244-248 : sans Zuordnung, pas de ligne).
 *
 *  L ANCIENNE VERSION RENDAIT « ok » SUR UNE ABSENCE. Des que l ancre avait
 *  joue son « ✕ Zuordnung aufheben », la piece quittait le dossier : le menage
 *  concluait « la ligne n est plus dans le dossier ouvert » et le rapport
 *  disait le monde propre, pendant que la piece restait entiere dans
 *  `state:fuelreq.belege`. Un debris de plus a chaque rejeu.
 *
 *  DESORMAIS : si la ligne manque au dossier, on va la RECHERCHER a l onglet
 *  Tankbelege du LN-Management (par son montant, la seule marque qui survit),
 *  on la rerattache au Kasten d essai, et on revient la supprimer. Et si rien
 *  de tout cela n aboutit, on rend `ok:false` en NOMMANT le debris.
 *  ------------------------------------------------------------ */
async function tankbelegAufraeumen(page, o, g, stueck) {
  const such = { muster: TB_BETRAG_MUSTER };
  const imDossier = async () => {
    const ecran = await zumPostfach(page, o);
    if (!ecran.ok) return { ok: false, grund: ecran.grund };
    if (stueck.kastenRang !== undefined && stueck.kastenRang !== null) await postfachBaustelleWaehlen(page, stueck.kastenRang);
    const d = await dossierLesen(page);
    return { ok: true, da: (d.tankbelege || []).some((t) => istTestBeleg(t)), dossier: d };
  };
  const loeschen = async (wie) => {
    let frage = null, zeile = null;
    const g2 = await schreibgeste(page, {
      was: `🗑 du Tankbeleg d essai (${eur(0.07)}) dans le dossier`,
      klicken: async () => {
        const k = await postfachTankbelegLoeschen(page, such);
        if (!k.ok) return { ok: false, grund: `🗑 du dossier : ${k.grund}` };
        zeile = k.zeile;
        const b = await frageBestaetigen(page, 10, "menage du Tankbeleg d essai au dossier");
        if (!b.ok) return { ok: false, grund: `la question du 🗑 ne s est pas laissee confirmer : ${b.grund}` };
        frage = b.frage;
        return { ok: true, text: k.text || "🗑" };
      },
      lesen: () => dossierLesen(page),
      passt: (d) => !(d.tankbelege || []).some((t) => istTestBeleg(t)),
    });
    return g2.ok ? { ok: true, wie, frage: frage && frage.titel, zeile, antwort: g2.antwort }
      : { ok: false, grund: g2.grund };
  };

  const erste = await imDossier();
  if (!erste.ok) return { ok: false, grund: `la piece d essai n a PAS ete retiree : ${erste.grund}` };
  if (erste.da) return loeschen("🗑 du dossier, question confirmee");

  // La piece n est plus rattachee : la reprendre au LN-Management.
  const zurueck = await (async () => {
    const ecran = await zumLnManagement(page, o);
    if (!ecran.ok) return { ok: false, grund: ecran.grund };
    const w = await wocheWaehlen(page, tagVon(g));
    if (!w.ok) return { ok: false, grund: w.grund };
    const r = await reiter(page, "tankbeleg");
    if (!r.ok) return { ok: false, grund: r.grund };
    const jetzt = await tankbelegeLesen(page);
    const karte = (jetzt.ohneKasten || []).find((c) => istTestBeleg(c.txt));
    if (!karte) {
      return { ok: false, grund: `la piece d essai (${eur(0.07)}) n est ni dans le dossier ni dans « TANKBELEGE OHNE KASTEN » : elle n a plus aucune porte d ecran (sans fichier elle quitte aussi la liste du LN-Management)` };
    }
    const oeff = await tbKarteKnopf(page, such, karte.zugeordnet ? "✎" : "🛠");
    if (!oeff.ok) return { ok: false, grund: `la fiche de Zuordnung ne s ouvre pas : ${oeff.grund}` };
    await warten(600);
    const m = await tbFicheGeste(page, "modus", "🛠");
    if (!m.ok) return { ok: false, grund: `mode « Ein Kasten » : ${m.grund}` };
    await warten(400);
    // LE KASTEN SE DESIGNE PAR SA CLE, JAMAIS PAR SON TITRE. La fiche rend ses
    // Kästen en `<option value={k.key}>{k.title}</option>` (LnManagementView.jsx
    // l.1301-1304) et la cle est celle du Postfach (`${week.tag}|${bi}`,
    // management.js l.669 = dateien/logic.js l.164). Le plan ouvre un Kasten par
    // HOMME : viser le titre rerattachait la piece au Kasten d un autre, et le
    // menage ne la retrouvait plus dans le dossier ou il l avait posee.
    const ziel = await tbFicheGeste(page, "select", { idx: 0, wert: stueck.kastenWert, teil: stueck.baustelle });
    if (!ziel.ok) return { ok: false, grund: `le Kasten « ${stueck.baustelle} » (cle « ${stueck.kastenWert} ») n est pas offert par la fiche : ${ziel.grund}` };
    if (stueck.kastenWert && !ziel.perWert) {
      return { ok: false, grund: `la fiche n offre pas le Kasten par sa cle « ${stueck.kastenWert} » et le lot ne rattache pas la piece au Kasten d un autre homme du meme titre : elle ne reparaitrait pas dans le dossier ou elle a ete posee (option retenue par defaut : « ${ziel.gewaehlt} »)` };
    }
    await tbFicheGeste(page, "notiz", `${stueck.notiz} aufraeumen`);
    // On attend la marque que SEUL ce geste pose (« … aufraeumen ») : « une
    // piece a 0,07 € est dans un Kasten » pourrait etre vrai d une autre.
    const c = await schreibgeste(page, {
      was: `re-attribution de la piece d essai au Kasten « ${stueck.baustelle} » pour pouvoir la retirer`,
      klicken: () => tbFicheGeste(page, "senden"),
      lesen: () => tankbelegeLesen(page),
      passt: (t) => (t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${stueck.notiz} aufraeumen`)))),
    });
    return c.ok ? { ok: true } : { ok: false, grund: c.grund };
  })();
  if (!zurueck.ok) {
    return { ok: false, debris: true,
      grund: `la piece d essai (Tankbeleg ${eur(0.07)}, note « ${stueck.notiz} », chantier « ${stueck.baustelle} ») est RESTEE dans le monde : ${zurueck.grund}. A reprendre au pupitre (Kraftstoff › Belege).` };
  }
  const nochmal = await imDossier();
  if (!nochmal.ok || !nochmal.da) {
    return { ok: false, debris: true,
      grund: `la piece d essai a ete rerattachee a « ${stueck.baustelle} » mais ne reparait pas dans le dossier : elle est RESTEE dans le monde. A reprendre au pupitre.` };
  }
  return loeschen("rerattachee au Kasten d essai, puis 🗑 du dossier confirme");
}

// ============================================================
//  7. LA FENETRE DE LA SEQUENCE FINALE (24.09.2026) — CE QU UN TOUR NE PEUT
//     PAS POSER SANS DETRUIRE, ET QUI SE POSE LA.
//
//  Trois preconditions de ce lot s ecrivent hors de toute porte de retour :
//   ① la ligne du Rechnungsausgang de la box « BE-EL2 LNB-Rechnung <jour> »
//     (et celle de la box « BE-EL2 LNB-Postfach <jour> ») : la seule porte qui
//     ecrit `state:rechnreg` est le televersement de « Kosten & Erlöse ›
//     Stammdaten » (src/legacy/App.jsx, ancre « const upReg »), et elle
//     REMPLACE le registre entier (« setRechnreg({stand: …, rows}) ») ;
//   ② la proposition MACHINE d un Tankbeleg (`automatisch: true`, statut
//     « vorschlag ») : seule `belegPruefen` l ecrit (src/modules/kraftstoff/
//     repository.js, ancre « async function belegAutoZuordnen »), sur un Beleg
//     SANS Zuordnung dont l Anfrage porte une Schicht ; c est elle que
//     « ✓ freigeben » / « ✕ verwerfen » tranchent (LnManagementView.jsx,
//     `b.vorschlagOffen && darfFreigeben`) ;
//   ③ « 🗑 Datei löschen » de la piece d essai, qui la rend injoignable
//     (sans fichier elle quitte la liste du LN-Management).
//  Ces gestes ne se jouent QUE dans la fenetre : fragment
//  docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/lnb.json, compte « chefin » (seul
//  profil qui porte a la fois « Kosten & Erlöse », le Leitstand Kraftstoff et
//  le LN-Management, roles.js DISPO_ALLOW), JOSAN_V10_SCHLUSSSEQUENZ=spielen,
//  la page sur le staging (`stagingWache`) et la photo A relue
//  (`fensterPruefen`) AVANT tout clic. Le retour est la restauration de la
//  photo A : state:rechnreg, state:rechnungzuordnung, state:tankbelegzuordnung,
//  state:fuelreq, state:ln, state:notifv2, state:eventlog et plan:week:* sont
//  dans BACKUP_KEYS (src/lib/backup.js, STATE_KEYS).
//
//  LE REGISTRE REMPLACE N EFFACE RIEN DE LA CAMPAGNE PENDANT LA FENETRE : il
//  est reconstruit a partir des lignes que l ecran tient deja (prop
//  « rechnreg » de l ecran ouvert, lue sans rien ecrire), dates rendues dans
//  le fuseau de la page, et seules les deux lignes BE-LNB s y ajoutent. Le
//  fichier est ecrit dans le dossier temporaire du systeme, jamais au depot.
//  Si l ecran ne rend pas ces lignes, RIEN n est televerse.
// ============================================================
const reBoxTitel = (g) => lnbTitel(LNB_ROLLE.RECHNUNG, tagVon(g));
const pfBoxTitel = (g) => lnbTitel(LNB_ROLLE.POSTFACH, tagVon(g));
const istReBox = (titel) => istLnbBox(titel, LNB_ROLLE.RECHNUNG);
/** Un Kasten dont les gestes Rechnung de ce lot ont le droit d ecrire : la box
 *  Rechnung de la famille lnb (semoir lnb-boxen), ou le Probekasten du moyeu. */
const istRechnungsKasten = (titel) => istReBox(titel) || istEigenerKasten(titel);

const isoPlus = (iso, n) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
/** Le jour ISO de la colonne `spalte` (lundi = 0) de la semaine du geste. */
const spalteIso = (g, spalte) => {
  const t = tagVon(g);
  const wt = (new Date(`${t}T12:00:00`).getDay() + 6) % 7;
  return isoPlus(t, spalte - wt);
};
const deDatum = (iso) => { const [y, m, d] = String(iso).split("-"); return `${d}.${m}.${y}`; };

/** La fenetre est-elle demandee, et ouverte pour CETTE page ? `armiert:false`
 *  : tour ordinaire, le chemin d aujourd hui. `armiert:true, ok:false` : la
 *  variable est la mais une garde refuse — BLOCKED, rien n est touche. */
function fensterLnb(page) {
  if (SCHLUSS_PHASE !== "spielen") return { armiert: false, ok: false };
  const w = stagingWache(page);
  if (!w.ok) return { armiert: true, ok: false, grund: w.grund };
  const f = fensterPruefen(page);
  if (!f.ok) return { armiert: true, ok: false, grund: f.grund };
  return { armiert: true, ok: true, host: w.host, photo: String(f.sha || "").slice(0, 16), alter_h: f.alter_h };
}

/** LE RECHNUNGSAUSGANG TEL QUE L ECRAN LE TIENT. La prop « rechnreg » de
 *  l ecran ouvert (FinanzenView ou RechnungAbgleich, src/legacy/App.jsx et
 *  src/modules/ln/components/RechnungAbgleich.jsx), lue en remontant l arbre
 *  React depuis un element de la page : une LECTURE, rien n est ecrit. Les
 *  dates du Leistungszeitraum sont rendues « JJ.MM.AAAA » dans le fuseau de la
 *  page — la forme exacte que `parseZeitraum` (src/lib/excel.js) relit en
 *  dates locales ; « Datum » et « Fälligkeit » gardent leur ISO, que
 *  `revDate` relit a l identique. */
const registerLesen = (page) => page.evaluate(() => {
  const p2 = (x) => String(x).padStart(2, "0");
  const lokal = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`;
  };
  // 01.10.2026 (clause 310, PLAN-42 fiche 13) : d abord le champ .xlsx de la
  // section « 🗄 » (celui-la meme qui recevra le fichier, son composant porte
  // `rechnreg`), puis les autres ancres de la page.
  const n0 = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec0 = [...document.querySelectorAll("section.sec")].find((s) => n0((s.querySelector(".sec-n") || {}).innerText) === "🗄");
  const feld0 = sec0 ? sec0.querySelector("input[type=file][accept='.xlsx']") : null;
  const anker = [...(feld0 ? [feld0] : []), ...document.querySelectorAll("input[type=file], .ln-mgmt, section.sec, main, #root > *")];
  for (const el of anker) {
    const k = Object.keys(el).find((x) => x.startsWith("__reactFiber$"));
    if (!k) continue;
    let f = el[k];
    for (let t = 0; f && t < 120; t++, f = f.return) {
      const pr = f.memoizedProps;
      if (!pr || typeof pr !== "object" || !pr.rechnreg || !Array.isArray(pr.rechnreg.rows)) continue;
      const rr = pr.rechnreg;
      return {
        ok: true, stand: rr.stand || "", anzahl: rr.rows.length,
        felder_erste_zeile: rr.rows[0] ? Object.keys(rr.rows[0]).slice(0, 24) : [],
        ohne_nr: rr.rows.filter((r) => r.nr == null || String(r.nr).trim() === "").length,
        zeilen: rr.rows.map((r) => ({
          nr: r.nr == null ? "" : String(r.nr), anr: r.anr || "", baustelle: r.baustelle || "", kunde: r.kunde || "",
          netto: r.netto == null ? null : Number(r.netto), brutto: r.brutto == null ? null : Number(r.brutto),
          eingB: r.eingB == null ? null : Number(r.eingB), status: r.status || "",
          offen: r.offen == null ? null : Number(r.offen), jahr: r.jahr == null ? null : Number(r.jahr),
          zeitraum: r.von ? ((r.bis && lokal(r.bis) !== lokal(r.von)) ? `${lokal(r.von)} - ${lokal(r.bis)}` : lokal(r.von)) : "",
          datum: r.datum || "", faellig: r.faellig || "",
        })),
      };
    }
  }
  return { ok: false, grund: "aucune prop « rechnreg » lisible dans l arbre React de l ecran ouvert" };
});

/** 01.10.2026 (clause 310, PLAN-42 fiche 13) : LE COMPTE QUE L ECRAN AFFICHE.
 *  Le sous-titre de la section « 🗄 » dit « · N Zeilen geladen »
 *  (App.jsx, `Sec n="🗄"` de FinanzenView : `${(rechnreg.rows||[]).length}
 *  Zeilen geladen`, phrase non traduite). C est le meme chiffre que la porte
 *  annoncera « (vorher N) » au televersement. */
const registerAnzeigeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄");
  if (!sec) return { da: false, zahl: null };
  const sub = n((sec.querySelector(".sec-sub") || {}).textContent);
  const m = sub.match(/(\d+)\s+Zeilen geladen/);
  return { da: true, zahl: m ? Number(m[1]) : (/Noch keine Datenbank/.test(sub) ? 0 : null), sub: sub.slice(-160) };
});

/** LE FICHIER CONSTRUIT, RELU AVANT DE LE PRESENTER, PAR LA LECTURE MEME DE
 *  L APPLICATION (`leseWorkbook` puis `parseRegister`, src/lib/excel.js) :
 *  autant de lignes que le registre compose, et chaque numero present.
 *  MESURE (fenetres du 25 et du 26.09) : la porte a repondu « Register
 *  geladen: 2 Rechnungen (vorher 8) » ; le registre de la campagne a ete
 *  remplace par les deux lignes du lot. `parseRegister` saute toute ligne sans
 *  numero, ou sans netto ni Baustelle : un registre mal relu a l ecran devient
 *  un fichier qui efface. Pur cote fichier, pour le banc. Rend
 *  { ok, gelesen, erwartet, fehlen } ; `fehlen` ne porte que des numeros. */
export async function registerDateiPruefen(pfad, zeilen) {
  const { leseWorkbook, parseRegister } = await import("../../../../../src/lib/excel.js");
  const { readFileSync } = await import("node:fs");
  const buf = readFileSync(pfad);
  const rows = parseRegister(leseWorkbook(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  const da = new Set(rows.map((r) => nl(r.nr)));
  const fehlen = zeilen.filter((z) => !da.has(nl(z.nr))).map((z) => String(z.nr || "(sans numero)"));
  return { ok: rows.length === zeilen.length && !fehlen.length, gelesen: rows.length, erwartet: zeilen.length, fehlen };
}

/** Les deux lignes de la famille lnb. Montant symbolique, statut « offen »,
 *  rien d encaisse ; chacune ne touche QUE sa box (A-Nummer a elle pour la
 *  box Rechnung, titre exact pour la box Postfach). */
const registerZusatz = (g) => [
  { nr: LNB_RECHNUNG.nr, anr: LNB_RECHNUNG.anr, baustelle: reBoxTitel(g), kunde: LNB_RECHNUNG.kunde,
    netto: LNB_RECHNUNG.netto, brutto: LNB_RECHNUNG.brutto, eingB: 0, status: LNB_RECHNUNG.status,
    zeitraum: deDatum(spalteIso(g, LNB_SPALTE_RECHNUNG)), datum: "", faellig: "", jahr: Number(tagVon(g).slice(0, 4)), offen: LNB_RECHNUNG.brutto },
  { nr: LNB_POSTFACH_RECHNUNG.nr, anr: "", baustelle: pfBoxTitel(g), kunde: LNB_POSTFACH_RECHNUNG.kunde,
    netto: LNB_POSTFACH_RECHNUNG.netto, brutto: LNB_POSTFACH_RECHNUNG.brutto, eingB: 0, status: LNB_POSTFACH_RECHNUNG.status,
    zeitraum: deDatum(spalteIso(g, LNB_SPALTE_TOUR)), datum: "", faellig: "", jahr: Number(tagVon(g).slice(0, 4)), offen: LNB_POSTFACH_RECHNUNG.brutto },
];

/** Le fichier .xlsx que `parseRegister` (src/lib/excel.js) relit : une ligne
 *  d en-tete aux noms qu il cherche (nummer, netto, baustelle/objekt, …),
 *  puis une ligne par facture. Ecrit dans le dossier temporaire du systeme. */
function registerDateiBauen(zeilen) {
  const zahl = (x) => (x == null || Number.isNaN(Number(x)) ? null : Number(x));
  const aoa = [["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto", "Eingegangenes Brutto", "Status",
    "Leistungszeitraum", "Datum", "Fälligkeit", "Jahr", "Offen"]];
  for (const r of zeilen) {
    aoa.push([r.nr, r.anr || "", r.baustelle || "", r.kunde || "", zahl(r.netto), zahl(r.brutto), zahl(r.eingB),
      r.status || "", r.zeitraum || "", r.datum || "", r.faellig || "", zahl(r.jahr), zahl(r.offen)]);
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), "Rechnungsausgang");
  const pfad = join(tmpdir(), `vt2609-belnb3-rechnungsausgang-${Date.now()}.xlsx`);
  writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
  return pfad;
}

/** Le champ de televersement du Rechnungsausgang (section « 🗄 » de l onglet
 *  « Stammdaten » de Kosten & Erlöse) est-il a l ecran ? */
const registerFeldDa = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄");
  return !!(sec && sec.querySelector("input[type=file][accept='.xlsx']"));
});

/** « Kosten & Erlöse » (data-view « finanzen », groupe STEUERUNG) puis son
 *  sixieme onglet « Stammdaten » (TABS de FinanzenView : l ordre est ecrit
 *  dans le JSX, le libelle passe par tt()). */
async function zuRegisterDaten(page, o) {
  if (await registerFeldDa(page)) return { ok: true, wie: "deja a l ecran" };
  const k = await page.evaluate(() => {
    const b = document.querySelector('.side-grp:not(.mvs-grp) .side-grp-items button[data-view="finanzen"]');
    if (!b) return false;
    const grp = b.closest(".side-grp");
    const h = grp ? grp.querySelector(".side-grp-h") : null;
    if (h && !b.getClientRects().length) h.click();
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!k) {
    const nav = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    if (!nav.ok) return { ok: false, grund: `« Kosten & Erlöse » inatteignable (ni data-view « finanzen », ni le menu) : ${nav.grund}. Le compte joue doit porter la vue « finanzen » (chefin, master)` };
  }
  const leiste = await abwarten(() => page.evaluate(() => [...document.querySelectorAll(".seg2")]
    .filter((s) => s.querySelectorAll(":scope > button").length === 6).length), (x) => x > 0, 40);
  if (!leiste.ok) return { ok: false, grund: "« Kosten & Erlöse » est ouvert mais sa barre de six onglets (.seg2) ne se rend pas en 40 s" };
  await page.evaluate(() => {
    const s = [...document.querySelectorAll(".seg2")].find((x) => x.querySelectorAll(":scope > button").length === 6);
    const b = s ? s.querySelectorAll(":scope > button")[5] : null;
    if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
  });
  const w = await abwarten(() => registerFeldDa(page), (x) => x === true, 30);
  if (!w.ok) return { ok: false, grund: "l onglet « Stammdaten » de Kosten & Erlöse ne rend pas la section « 🗄 RECHNUNGSAUSGANG » et son champ .xlsx en 30 s" };
  return { ok: true, wie: "Kosten & Erlöse › Stammdaten" };
}

/** LA LIGNE DU REGISTRE DES BOXES lnb, idempotente : si les deux numeros sont
 *  deja au Rechnungsausgang, rien n est televerse. Sinon le registre est
 *  REFAIT : les lignes de l ecran + les deux lignes BE-LNB, televerse par le
 *  champ .xlsx de l ecran (l evenement `change` appelle `upReg`), puis relu :
 *  le compte attendu, les deux numeros, et AUCUNE ligne de la campagne perdue. */
async function lnbRegisterSichern(page, o, g) {
  const zusatz = registerZusatz(g);
  const r = { zusatz: zusatz.map((z) => `${z.nr} → ${z.baustelle} (${z.zeitraum})`) };
  const nav = await zuRegisterDaten(page, o);
  if (!nav.ok) return { ...r, ok: false, grund: nav.grund };
  const vor = await abwarten(() => registerLesen(page), (x) => !!x && x.ok, 20);
  if (!vor.ok) {
    return { ...r, ok: false, grund: `le Rechnungsausgang de l ecran ne se lit pas (${(vor.wert || {}).grund || "?"}) : sans les lignes de la campagne, le televersement les effacerait — rien n est televerse` };
  }
  const alt = vor.wert;
  r.vorher = { anzahl: alt.anzahl, stand: alt.stand, ohne_nr: alt.ohne_nr, felder_erste_zeile: alt.felder_erste_zeile };
  const fehlt = zusatz.filter((z) => !alt.zeilen.some((x) => nl(x.nr) === nl(z.nr)));
  if (!fehlt.length) return { ...r, ok: true, schon: true, wie: "les deux lignes BE-LNB sont deja au Rechnungsausgang : rien n est televerse" };
  // 01.10.2026 (clause 310, PLAN-42 fiche 13) : TROIS VERROUS AVANT DE
  // TELEVERSER, chacun refuse sans rien toucher.
  //  ① le registre relu porte autant de lignes que l ecran en AFFICHE ;
  const anzeige = await registerAnzeigeLesen(page);
  r.anzeige = anzeige;
  if (anzeige.zahl == null || anzeige.zahl !== alt.anzahl) {
    return { ...r, ok: false,
      grund: `le registre relu porte ${alt.anzahl} ligne(s), l ecran en affiche ${anzeige.zahl == null ? "un nombre illisible" : anzeige.zahl} (section « 🗄 », « Zeilen geladen ») : la lecture n est pas celle de l ecran, le televersement remplacerait le registre par un autre — rien n est televerse` };
  }
  //  ② chaque ligne relue porte son numero (sans lui, parseRegister la saute) ;
  if (alt.ohne_nr) {
    return { ...r, ok: false,
      grund: `${alt.ohne_nr} ligne(s) du registre relu n ont pas de numero (champs lus : ${(alt.felder_erste_zeile || []).join(", ") || "aucun"}) : le fichier construit les perdrait — rien n est televerse` };
  }
  const neu = [...alt.zeilen.filter((x) => !zusatz.some((z) => nl(z.nr) === nl(x.nr))), ...zusatz];
  const pfad = registerDateiBauen(neu);
  r.datei = basename(pfad);
  //  ③ le fichier construit, relu par la lecture de l application, rend
  //    toutes ses lignes et tous ses numeros.
  let probe;
  try { probe = await registerDateiPruefen(pfad, neu); }
  catch (e) { probe = { ok: false, gelesen: null, erwartet: neu.length, fehlen: [], fehler: String((e && e.message) || e).slice(0, 160) }; }
  r.datei_geprueft = probe;
  if (!probe.ok) {
    return { ...r, ok: false,
      grund: `le fichier construit ne se relit pas entier par parseRegister (${probe.gelesen ?? "?"} ligne(s) sur ${probe.erwartet}${probe.fehlen.length ? ` ; manquent : ${probe.fehlen.slice(0, 8).join(", ")}` : ""}${probe.fehler ? ` ; ${probe.fehler}` : ""}) : le televerser remplacerait le registre de la campagne par un registre ampute — rien n est televerse` };
  }
  const handle = await page.evaluateHandle(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄");
    return sec ? sec.querySelector("input[type=file][accept='.xlsx']") : null;
  });
  const feld = handle.asElement();
  if (!feld) return { ...r, ok: false, grund: "le champ .xlsx de la section « 🗄 » a disparu avant le televersement" };
  const marke = await toastWache(page);
  await feld.uploadFile(pfad);
  const antwort = await antwortAbwarten(page, marke, { sekunden: 90 });
  r.antwort = antwort.antwort;
  if (antwort.refus) return { ...r, ok: false, grund: `le televersement du Rechnungsausgang a ete refuse : ${antwortWort(antwort)}` };
  const soll = alt.anzahl + fehlt.length;
  const nach = await abwarten(() => registerLesen(page),
    (x) => !!x && x.ok && x.anzahl === soll && zusatz.every((z) => x.zeilen.some((y) => nl(y.nr) === nl(z.nr))), FAKT_S);
  r.nachher = nach.wert && nach.wert.ok ? { anzahl: nach.wert.anzahl, stand: nach.wert.stand } : null;
  if (!nach.ok) {
    return { ...r, ok: false, fatal: !!(nach.wert && nach.wert.ok && nach.wert.stand !== alt.stand),
      grund: `le Rechnungsausgang televerse ne se relit pas avec ${soll} lignes dont ${zusatz.map((z) => z.nr).join(" et ")} en ${FAKT_S} s (${antwortWort(antwort)} ; lu : ${nach.wert && nach.wert.ok ? `${nach.wert.anzahl} ligne(s), stand ${nach.wert.stand}` : "illisible"})` };
  }
  const verloren = alt.zeilen.filter((x) => !nach.wert.zeilen.some((y) => nl(y.nr) === nl(x.nr))).map((x) => x.nr);
  if (verloren.length) {
    return { ...r, ok: false, fatal: true,
      grund: `le Rechnungsausgang televerse a PERDU ${verloren.length} ligne(s) de la campagne (${verloren.slice(0, 8).join(", ")}) : parseRegister ne relit pas la forme ecrite. La restauration de la photo A les rend` };
  }
  r.schreibungen = await schreibungenAbwarten(page, 120);
  return { ...r, ok: true, schon: false, wie: `Rechnungsausgang refait : ${alt.anzahl} ligne(s) de la campagne relues a l ecran + ${fehlt.length} ligne(s) BE-LNB, relu ${nach.wert.anzahl} ligne(s)` };
}

/** LES QUATRE GESTES DE lnb-rechnung-manuel-zeitraum-anr SUR LA BOX Rechnung
 *  (fenetre seulement). Chaque mode ne prouve qu il a ECRIT que par une ligne
 *  neuve au ⟲ Verlauf — et les deux portes rendent AVANT `logEreignis` quand
 *  la fiche d audit du Kasten porte deja ce numero (`bestaetigen` : garde
 *  « altBest.bestaetigt » meme nr et meme montant ; `zeitraumZuordnen` :
 *  « alleDa », src/modules/ln/rechnungRepository.js). Enchaines sur une box
 *  deja ZUGEORDNET, ② et ③ ne pourraient donc rien prouver. L ordre joue ici
 *  est celui ou chaque geste ecrit pour de vrai : ④ « ✕ Zuordnung aufheben »
 *  (la fiche disparait, `delete neu[key]`), ① Manuell, ✕, ② A-Nummer, ✕,
 *  ③ Leistungszeitraum borne au DIMANCHE — le seul jour ou la box vit, seule.
 *  Chaque mode exige que le panneau n annonce QUE la box ; la box finit
 *  ZUGEORDNET a BE-LNB-RE1 avec son haken RE, jusqu a la restauration. */
async function rechnungModiFensterSpielen(page, o, g, fensterLu) {
  const titel = reBoxTitel(g);
  const nr = LNB_RECHNUNG.nr;
  const anr = LNB_RECHNUNG.anr;
  const schritte = {};
  const lu = { fenster: fensterLu, baustelle: titel, rechnung: nr, a_nummer: anr, schritte };
  const istZu = (e) => (e.zugeordnet || []).some((z) => istReBox(z.titel) && nl(z.nr) === nl(nr));
  const heim = async () => { const h = await zumAbgleich(page, o, g); return h; };

  const aufheben = async (was) => {
    const foto = await verlaufFoto(page);
    if (!foto.ok) return { ok: false, statut: "BLOCKED", grund: `${was} : ${foto.grund}` };
    const h = await heim();
    if (!h.ok) return { ok: false, statut: "BLOCKED", grund: `${was} : ${h.grund}` };
    let frage = null;
    const gA = await schreibgeste(page, {
      was: `${was} : « ✕ Zuordnung aufheben » sur « ${titel} »`,
      klicken: async () => {
        const k = await zugeordnetAufhebenKlick(page, titel);
        if (!k.ok) return k;
        const fr = await frageBestaetigen(page, 10, `${was} (${titel})`);
        if (!fr.ok) return { ok: false, grund: fr.grund };
        frage = fr.frage;
        return { ok: true, text: k.text };
      },
      lesen: () => abgleichLesen(page),
      passt: (e) => !istZu(e),
    });
    if (!gA.ok) return { ok: false, statut: gA.phase === "klick" ? "BLOCKED" : "FAIL", grund: gA.grund };
    const vl = await verlaufNeu(page, foto);
    if (!vl.ok) return { ok: false, statut: "FAIL", grund: `${was} : la ligne a quitte ZUGEORDNET mais ${vl.grund}` };
    return { ok: true, knopf: gA.klick.text, frage: frage && frage.titel, verlauf_neu: vl.neueste, dauer_s: gA.dauer_s };
  };

  const modus = async (zeichen, name, auswaehlen) => {
    const foto = await verlaufFoto(page);
    if (!foto.ok) return { ok: false, statut: "BLOCKED", grund: `mode « ${name} » : ${foto.grund}` };
    const h = await heim();
    if (!h.ok) return { ok: false, statut: "BLOCKED", grund: `mode « ${name} » : ${h.grund}` };
    const m = await panelModus(page, zeichen);
    if (!m.ok) return { ok: false, statut: "BLOCKED", grund: `mode « ${name} » : ${m.grund}` };
    await warten(400);
    const rn = await panelSelect(page, 0, `Nr. ${nr}`);
    if (!rn.ok) return { ok: false, statut: "BLOCKED", grund: `mode « ${name} » : « Nr. ${nr} » absente du selecteur ① : ${rn.grund}` };
    await warten(400);
    const aw = await auswaehlen();
    if (!aw.ok) return { ok: false, statut: "BLOCKED", grund: `mode « ${name} » : ${aw.grund}` };
    await warten(600);
    const panel = await panelLesen(page);
    const beruehrt = (panel.betroffene || []).map((c) => norm(c).replace(/^🏗\s*/, "").split(" · ")[0]);
    if (aw.zaehlt && !(beruehrt.length === 1 && istReBox(beruehrt[0]))) {
      return { ok: false, statut: "BLOCKED", panel,
        grund: `mode « ${name} » : le panneau annonce ${beruehrt.length} Baustelle(s) (« ${beruehrt.join(" · ") || "aucune"} ») au lieu de la seule box « ${titel} » — le lot ne pose pas ${nr} sur un voisin` };
    }
    const gM = await schreibgeste(page, {
      was: `mode « ${name} » (${nr} → « ${titel} »)`,
      klicken: () => panelAktion(page),
      lesen: () => abgleichLesen(page),
      passt: (e) => istZu(e),
    });
    if (!gM.ok) return { ok: false, statut: gM.phase === "klick" ? "BLOCKED" : "FAIL", panel, grund: gM.grund };
    const zeile = (gM.wert.zugeordnet || []).find((z) => istReBox(z.titel));
    const vl = await verlaufNeu(page, foto);
    if (!vl.ok) return { ok: false, statut: "FAIL", panel, grund: `mode « ${name} » : la box relit ${nr}, mais ${vl.grund}` };
    return { ok: true, knopf: gM.klick.text, auswahl: aw.gewaehlt || null, angekuendigt: panel.betroffene, zeile: zeile && zeile.txt, re: zeile && zeile.re,
      toasts: ((gM.antwort || {}).toasts || []).map((t) => t.text), verlauf_neu: vl.neueste, dauer_s: gM.dauer_s };
  };

  const h0 = await heim();
  if (!h0.ok) return { statut: "BLOCKED", lu, grund: h0.grund };
  const e0 = await abgleichLesen(page);
  if (istZu(e0)) {
    const a0 = await aufheben("④ Zuordnung aufheben (depart)");
    schritte.aufheben = a0;
    if (!a0.ok) return { statut: a0.statut, lu, grund: a0.grund };
  } else if (!(e0.vorschlag || []).some((v) => istReBox(v.titel))) {
    return { statut: "BLOCKED", lu, grund: `la box « ${titel} » n est ni ZUGEORDNET ni offerte en Vorschlag a l onglet Rechnungen : la ligne ${nr} du registre manque — ${lnbVoraussetzung(LNB_ROLLE.RECHNUNG, tagVon(g))}` };
  }
  const s1 = await modus("🏗", "Manuell", async () => {
    const r = await panelSelect(page, 1, titel);
    return r.ok ? { ok: true, gewaehlt: r.gewaehlt, zaehlt: false } : r;
  });
  schritte.manuell = s1;
  if (!s1.ok) return { statut: s1.statut, lu, grund: s1.grund };
  const breit = (s1.toasts || []).map((t) => { const m = norm(t).match(/→\s*(\d+)/); return m ? Number(m[1]) : null; }).find((x) => x != null && x > 1);
  if (breit) return { statut: "FAIL", lu, grund: `le mode Manuell annonce avoir touche ${breit} chantiers (« ${s1.toasts.join(" | ")} ») au lieu de la seule box « ${titel} »` };
  const a1 = await aufheben("④ Zuordnung aufheben (entre ① et ②)");
  schritte.aufheben_1 = a1;
  if (!a1.ok) return { statut: a1.statut, lu, grund: a1.grund };
  if (!schritte.aufheben) schritte.aufheben = a1;
  const s2 = await modus("🔑", "Nach A-Nummer", async () => {
    const r = await panelSelect(page, 1, anr);
    return r.ok ? { ok: true, gewaehlt: r.gewaehlt, zaehlt: true } : r;
  });
  schritte.anr = s2;
  if (!s2.ok) return { statut: s2.statut, lu, grund: s2.grund };
  const a2 = await aufheben("④ Zuordnung aufheben (entre ② et ③)");
  schritte.aufheben_2 = a2;
  if (!a2.ok) return { statut: a2.statut, lu, grund: a2.grund };
  const s3 = await modus("🗓", "Leistungszeitraum", async () => {
    // CLAUSE 459 — Von et Bis sont des JosanWahl : la VALEUR d une option
    // (`value={t.d}`, le rang du jour dans la semaine) n existe plus dans le
    // DOM. Le dimanche se retrouve donc par la DATE que son libelle porte
    // (`dateLabel(t.dd)`, RechnungAbgleich.jsx l.289), sous les quatre
    // ecritures que `tagLabelsVon` connait ; puis par son RANG, qui vaut sous
    // les deux formes. Chercher le libelle « So » serait chercher un mot
    // traduit ([[sonde-libelle-par-ancre-pas-par-mot]]).
    const iso = spalteIso(g, LNB_SPALTE_RECHNUNG);
    const tage = await panelSelectOptionen(page, 1);
    if (!tage.ok) return tage;
    const marken = tagLabelsVon(iso).map((x) => nl(x));
    const tag = tage.optionen.find((op) => marken.some((m) => nl(op.text).includes(m)));
    if (!tag) {
      return { ok: false, grund: `le selecteur « Von » du mode Leistungszeitraum n offre aucun jour qui porte la date du dimanche ${iso} (ecritures cherchees : ${tagLabelsVon(iso).join(" | ")}) — options lues : ${tage.optionen.map((op) => op.text).join(" | ")}` };
    }
    const v = await panelSelectRang(page, 1, tag.i);
    if (!v.ok) return v;
    const b = await panelSelectRang(page, 2, tag.i);
    return b.ok ? { ok: true, gewaehlt: `${v.gewaehlt} → ${b.gewaehlt}`, zaehlt: true } : b;
  });
  schritte.zeitraum = s3;
  if (!s3.ok) return { statut: s3.statut, lu, grund: s3.grund };
  if (!s3.re) return { statut: "FAIL", lu, grund: `le mode Leistungszeitraum a pose ${nr} sur « ${titel} » mais la ligne porte « RE fehlt » : le haken RE du dimanche manque` };
  lu.rueckweg = `la box « ${titel} » finit ZUGEORDNET a ${nr} (fiche d audit « zeitraum », haken RE du dimanche) ; la restauration de la photo A la rend sans numero, et le registre sans ${nr}`;
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  LA PROPOSITION MACHINE D UN TANKBELEG (fenetre seulement).
//
//  L onglet Tankbelege du LN-Management rend « ⏳ » et « ✓ freigeben » /
//  « ✕ verwerfen » sur une ligne « pro Baustellenkasten » dont la Zuordnung
//  est une proposition de la machine. Si la fenetre en offre deja, on les
//  prend (la restauration rend la campagne). Sinon on en FAIT NAITRE une, par
//  les gestes de l app, sur un Beleg de la campagne du mois ouvert :
//   ⓐ l homme et le montant se lisent sur la ligne, puis la carte du MEME
//     homme au MEME montant est cherchee au Leitstand › Belege, du mois de
//     l horloge, controlee (« ✓ » + « ↩ ») ou Prüfung ouverte — sinon on passe
//     au Beleg suivant SANS avoir rien ecrit ;
//   ⓑ « ✕ Zuordnung aufheben » sur la ligne (la boite exige un Grund) : le
//     Beleg n a plus de Zuordnung ;
//   ⓒ au Leitstand : « ↩ Prüfung wieder öffnen » (si controle), puis « ✓
//     Eingabe behalten » (`belegPruefen` → `belegAutoZuordnen`, depuis la
//     Schicht de son Anfrage) ;
//   ⓓ la ligne revient au LN-Management, sous son Kasten, avec « ⏳ ».
// ------------------------------------------------------------
const tbVorschlagZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🛠");
  if (!sec) return [];
  const betrag = (t) => {
    const m = n(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    return m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : null;
  };
  const out = [];
  [...sec.querySelectorAll(":scope > .sec-b > .ln-card")].forEach((grp, gi) => {
    const kasten = n((grp.querySelector(".ln-card-t") || {}).innerText).replace(/^🛠\s*/, "");
    [...grp.querySelectorAll(".drow")].forEach((d, di) => {
      const spans = [...d.querySelectorAll(":scope > span")];
      const knoepfe = [...d.querySelectorAll("button")].map((b) => n(b.innerText));
      out.push({ gi, di, kasten,
        name: n((d.querySelector(".b.w150") || {}).innerText).replace(/^⛽\s*/, ""),
        betrag: spans[1] ? betrag(spans[1].innerText) : null,
        vorschlag: !!d.querySelector(".wchip.amber") && knoepfe.some((t) => t.startsWith("✓")),
        knoepfe, txt: n(d.innerText).slice(0, 240) });
    });
  });
  return out;
});

/** Clique, sur la ligne (gi, di) de la section « 🛠 », le bouton `welcher` :
 *  « freigeben » (le « ✓ »), « verwerfen » (le PREMIER « ✕ » d une ligne qui
 *  porte un « ✓ ») ou « aufheben » (le DERNIER « ✕ »). Les signes, jamais les
 *  mots (traduits). La ligne est reverifiee par son homme et son montant. */
const tbZeileGeste = (page, z, welcher) => page.evaluate(({ z, welcher }) => {
  const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🛠");
  const grp = sec ? [...sec.querySelectorAll(":scope > .sec-b > .ln-card")][z.gi] : null;
  const d = grp ? [...grp.querySelectorAll(".drow")][z.di] : null;
  if (!d) return { ok: false, grund: "la ligne n est plus a sa place dans la section « 🛠 »" };
  if (n((d.querySelector(".b.w150") || {}).innerText).replace(/^⛽\s*/, "") !== z.name) return { ok: false, grund: `la ligne a change d homme (« ${n(d.innerText).slice(0, 80)} »)` };
  const bs = [...d.querySelectorAll("button")];
  const kreuz = bs.filter((b) => n(b.innerText).startsWith("✕"));
  const b = welcher === "freigeben" ? bs.find((x) => n(x.innerText).startsWith("✓"))
    : welcher === "verwerfen" ? (bs.some((x) => n(x.innerText).startsWith("✓")) && kreuz.length >= 2 ? kreuz[0] : null)
      : kreuz[kreuz.length - 1];
  if (!b) return { ok: false, grund: `la ligne n offre pas le bouton « ${welcher} » (${bs.map((x) => n(x.innerText)).join(" · ")})` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, { z, welcher });

const gleicheTbZeile = (a, b) => !!a && !!b && a.name === b.name && a.betrag != null && b.betrag != null
  && Math.abs(a.betrag - b.betrag) < 0.005 && nl(a.kasten) === nl(b.kasten);
/** Le premier montant « 12,34 » d un texte d ecran (la carte « ohne Kasten »
 *  rend « Beleg 12,34 € » en premier montant ; l espace insecable d eur() et
 *  les capitales du CSS n y touchent pas). */
const betragImText = (t) => {
  const m = norm(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
  return m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : null;
};
const gleicherBetrag = (a, b) => a != null && b != null && Math.abs(a - b) < 0.005;

async function zumTankbelegReiter(page, o, g) {
  const ecran = await zumLnManagement(page, o);
  if (!ecran.ok) return { ok: false, grund: ecran.grund };
  const w = await wocheWaehlen(page, tagVon(g));
  if (!w.ok) return { ok: false, grund: w.grund };
  const r = await reiter(page, "tankbeleg");
  return r.ok ? { ok: true } : { ok: false, grund: r.grund };
}

async function tbMaschinenVorschlagErzeugen(page, o, g, { ausser = [] } = {}) {
  const versuche = [];
  const monat = tagVon(g).slice(0, 7);
  const t1 = await zumTankbelegReiter(page, o, g);
  if (!t1.ok) return { ok: false, grund: t1.grund, versuche };
  const zeilen = (await tbVorschlagZeilen(page))
    .filter((z) => !z.vorschlag && z.betrag != null && !istTestBeleg(z.txt) && !istLnbKasten(z.kasten)
      && !ausser.some((a) => gleicheTbZeile(a, z)) && z.knoepfe.some((t) => t.startsWith("✕")));
  if (!zeilen.length) return { ok: false, grund: "l onglet Tankbelege n offre aucune ligne « pro Baustellenkasten » d un Beleg de la campagne a proposer de nouveau", versuche };
  for (const z of zeilen.slice(0, 8)) {
    // ⓐ au Leitstand, SANS rien ecrire : la carte du meme homme au meme montant, du mois ouvert.
    const ls = await ksZumLeitstand(page, o);
    if (!ls.ok) return { ok: false, grund: `Leitstand Kraftstoff : ${ls.grund}`, versuche };
    const v = await ksVolet(page, KS_VOLET.belege);
    if (!v.ok) return { ok: false, grund: `volet Belege du Leitstand : ${v.grund}`, versuche };
    const karten = (await ksBelegeLesen(page)).filter((c) => c.name === z.name && c.belegBetrag != null
      && Math.abs(c.belegBetrag - z.betrag) < 0.005 && ksMonatDerKarte(c) === monat
      // une Anfrage de Schicht (« 🛠 <Baustelle> ») : une « ⭐ Besonderheit » n a pas de
      // Kasten, et belegAutoZuordnen ne proposerait rien (schichtId absent)
      && String(c.gruppe || "").startsWith("🛠")
      && (c.pruefungOffen || (c.phase === "abgeschlossen" && (c.bloecke || []).some((b) => b.zeichen === "✓"
        && (b.revKnopf || []).some((t) => String(t).startsWith("↩"))))));
    if (karten.length !== 1) {
      versuche.push(`${z.name} ${eur(z.betrag)} (${z.kasten}) : ${karten.length} carte(s) du Leitstand au meme homme, meme montant, mois ${monat} — ${karten.length ? "ambigu" : "aucune"}, rien n est ecrit`);
      continue;
    }
    const karte = karten[0];
    // ⓑ la Zuordnung humaine de la campagne est levee (Grund obligatoire).
    const t2 = await zumTankbelegReiter(page, o, g);
    if (!t2.ok) return { ok: false, grund: t2.grund, versuche };
    const hier = (await tbVorschlagZeilen(page)).find((x) => gleicheTbZeile(x, z));
    if (!hier) { versuche.push(`${z.name} : la ligne a disparu entre deux lectures`); continue; }
    const auf = await schreibgeste(page, {
      was: `ⓑ « ✕ Zuordnung aufheben » sur le Beleg de ${z.name} (${eur(z.betrag)}, ${z.kasten})`,
      klicken: async () => {
        const k = await tbZeileGeste(page, hier, "aufheben");
        if (!k.ok) return k;
        const fr = await frageBestaetigen(page, 10, `fenetre : Zuordnung levee pour faire naitre une proposition machine (${z.name})`);
        return fr.ok ? { ok: true, text: k.text } : { ok: false, grund: fr.grund };
      },
      lesen: () => tankbelegeLesen(page),
      passt: (t) => (t.ohneKasten || []).some((c) => nl(c.name).includes(nl(z.name)) && gleicherBetrag(betragImText(c.txt), z.betrag)),
    });
    if (!auf.ok) { versuche.push(`${z.name} : ${auf.grund}`); if (auf.phase !== "klick") return { ok: false, grund: auf.grund, versuche }; continue; }
    // ⓒ le controle, rouvert puis ferme : `belegPruefen` range le Beleg lui-meme.
    const ls2 = await ksZumLeitstand(page, o);
    if (!ls2.ok) return { ok: false, grund: `Leitstand Kraftstoff : ${ls2.grund}`, versuche };
    await ksVolet(page, KS_VOLET.belege);
    if (!karte.pruefungOffen) {
      const auf2 = await ksPruefungWiederOeffnenTun(page, karte.schluessel, frageGrund(`Pruefung wieder geoeffnet, Vorschlag der Maschine (${z.name})`));
      if (!auf2.ok) return { ok: false, grund: `ⓒ « ↩ Prüfung wieder öffnen » : ${auf2.grund}`, versuche };
    }
    const zu = await ksPruefungSchliessenTun(page, o, karte.schluessel);
    if (!zu.ok) return { ok: false, grund: `ⓒ « ✓ Eingabe behalten » : ${zu.grund}`, versuche };
    // ⓓ la proposition, relue au LN-Management.
    const t3 = await zumTankbelegReiter(page, o, g);
    if (!t3.ok) return { ok: false, grund: t3.grund, versuche };
    const da = await abwarten(() => tbVorschlagZeilen(page),
      (l) => (l || []).some((x) => x.vorschlag && x.name === z.name && x.betrag != null && Math.abs(x.betrag - z.betrag) < 0.005), FAKT_S);
    if (!da.ok) {
      return { ok: false, versuche,
        grund: `le controle de « ${z.name} » (${eur(z.betrag)}) est ferme, mais aucune ligne « ⏳ » ne parait a l onglet Tankbelege en ${FAKT_S} s : belegAutoZuordnen n a rien propose (Anfrage sans Schicht, ou Zuordnung deja revenue)` };
    }
    const neu = da.wert.find((x) => x.vorschlag && x.name === z.name && Math.abs(x.betrag - z.betrag) < 0.005);
    return { ok: true, zeile: neu, herkunft: { leitstand: karte.txt.slice(0, 200), war_geprueft: !karte.pruefungOffen, saldo: zu.saldo }, versuche };
  }
  return { ok: false, grund: `aucun Beleg de la campagne ne s est laisse reproposer : ${versuche.join(" | ").slice(0, 700)}`, versuche };
}

/** ✓ freigeben, puis ✕ verwerfen, chacun sur SA proposition machine. */
async function tbFreigebenVerwerfen(page, o, g) {
  const r = { erzeugt: [] };
  const holen = async (ausser) => {
    const t = await zumTankbelegReiter(page, o, g);
    if (!t.ok) return { ok: false, grund: t.grund };
    const da = (await tbVorschlagZeilen(page)).filter((z) => z.vorschlag && !ausser.some((a) => gleicheTbZeile(a, z)));
    if (da.length) return { ok: true, zeile: da[0], wie: "proposition deja offerte par l ecran" };
    const e = await tbMaschinenVorschlagErzeugen(page, o, g, { ausser });
    if (e.ok) r.erzeugt.push({ zeile: e.zeile.txt, herkunft: e.herkunft });
    return e.ok ? { ok: true, zeile: e.zeile, wie: "proposition fabriquee (ⓐ-ⓓ)", versuche: e.versuche } : e;
  };
  const eins = await holen([]);
  if (!eins.ok) return { ...r, ok: false, grund: `aucune proposition machine a « freigeben » : ${eins.grund}` };
  const a = eins.zeile;
  const g1 = await schreibgeste(page, {
    was: `« ✓ freigeben » sur la proposition de ${a.name} (${eur(a.betrag)} → ${a.kasten})`,
    klicken: () => tbZeileGeste(page, a, "freigeben"),
    lesen: () => tbVorschlagZeilen(page),
    passt: (l) => (l || []).some((x) => !x.vorschlag && x.name === a.name && Math.abs(x.betrag - a.betrag) < 0.005 && nl(x.kasten) === nl(a.kasten)),
  });
  r.freigeben = { zeile_vorher: a.txt, wie: eins.wie, ok: g1.ok, antwort: g1.antwort && g1.antwort.antwort, grund: g1.ok ? null : g1.grund, dauer_s: g1.dauer_s };
  if (!g1.ok) return { ...r, ok: false, statut: g1.phase === "klick" ? "BLOCKED" : "FAIL", grund: g1.grund };
  const zwei = await holen([a]);
  if (!zwei.ok) return { ...r, ok: false, grund: `« freigeben » est pose et relu ; aucune seconde proposition a « verwerfen » : ${zwei.grund}` };
  const b = zwei.zeile;
  let frageV = null;
  const g2 = await schreibgeste(page, {
    was: `« ✕ verwerfen » sur la proposition de ${b.name} (${eur(b.betrag)} → ${b.kasten})`,
    klicken: async () => {
      const k = await tbZeileGeste(page, b, "verwerfen");
      if (!k.ok) return k;
      const fr = await frageBestaetigen(page, 10, `fenetre : proposition machine ecartee (${b.name})`);
      if (!fr.ok) return { ok: false, grund: fr.grund };
      frageV = fr.frage;
      return { ok: true, text: k.text };
    },
    lesen: () => tankbelegeLesen(page),
    passt: (t) => (t.ohneKasten || []).some((c) => nl(c.name).includes(nl(b.name)) && gleicherBetrag(betragImText(c.txt), b.betrag)),
  });
  r.verwerfen = { zeile_vorher: b.txt, wie: zwei.wie, frage: frageV && frageV.titel, ok: g2.ok, grund: g2.ok ? null : g2.grund, dauer_s: g2.dauer_s };
  if (!g2.ok) return { ...r, ok: false, statut: g2.phase === "klick" ? "BLOCKED" : "FAIL", grund: g2.grund };
  return { ...r, ok: true };
}

/** « 🗑 Datei löschen » sur la piece d essai « ohne Kasten » : la boite exige
 *  un Grund ; relu, la piece quitte l onglet (plus de fichier = plus de ligne,
 *  management.js `tankbelegDateien` filtre `b.dateiId`). Le Beleg sans fichier
 *  reste dans state:fuelreq jusqu a la restauration de la photo A. */
async function tbDateiLoeschenFenster(page, such) {
  let frage = null;
  const gD = await schreibgeste(page, {
    was: `« 🗑 Datei löschen » sur la piece d essai (${eur(0.07)})`,
    klicken: async () => {
      const k = await tbKarteKnopf(page, such, "🗑");
      if (!k.ok) return k;
      const fr = await frageBestaetigen(page, 10, "fenetre : fichier de la piece d essai retire");
      if (!fr.ok) return { ok: false, grund: fr.grund };
      frage = fr.frage;
      return { ok: true, text: k.text };
    },
    lesen: () => tankbelegeLesen(page),
    passt: (t) => !(t.ohneKasten || []).some((c) => istTestBeleg(c.txt))
      && !(t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z))),
  });
  return gD.ok ? { ok: true, knopf: gD.klick.text, frage: frage && frage.titel, frage_details: frage && frage.details, dauer_s: gD.dauer_s }
    : { ok: false, statut: gD.phase === "klick" ? "BLOCKED" : "FAIL", grund: gD.grund };
}

/** LES TROIS PORTES DU POSTFACH SUR LA BOX « BE-EL2 LNB-Postfach <jour> »
 *  (fenetre seulement). Le depot LN, le numero BE-LNB-RE2 et la piece d essai
 *  s ecrivent sur un Kasten de la famille, vierge, que le semoir pose et
 *  qu aucun tour ne touche ; la restauration de la photo A le rend vierge. */
// AUDIT DU 08.10.2026 (lot 1) : le numero de Rechnung du panneau ➕ est une
// JosanWahl (BaustellenPostfach.jsx l.477, options « Nr. <nr> · … », invite
// « Rechnungs-Nr. aus Ausgangstabelle wählen… ») : `select` ne la voyait
// plus. Le bouton de CETTE liste se reconnait au texte qu il montre (l invite
// ou un « Nr. ») et recoit un repere ; l option se retrouve par le DEBUT
// « Nr. <nr> » suivi d une fin ou de « · », jamais par une inclusion (Nr. 7
// est dans Nr. 70).
async function postfachNrWaehlen(page, nr) {
  const da = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
    if (!sec) return { sec: false };
    if (sec.querySelector("select")) return { sec: true, nativ: true };
    document.querySelectorAll("[data-be-ziel=\"pf-nr\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    const k = [...sec.querySelectorAll(".jw-knopf")].find((x) => /^(Rechnungs-Nr\.|Nr\. )/.test(n((x.querySelector(".jw-wert") || {}).innerText)));
    if (!k) return { sec: true, hauswahl: false };
    k.setAttribute("data-be-ziel", "pf-nr");
    return { sec: true, hauswahl: true };
  });
  if (!da.sec) return { ok: false, grund: "le panneau ➕ n est pas rendu" };
  if (da.nativ) return postfachNrWaehlenRoh(page, nr);
  if (!da.hauswahl) return { ok: false, grund: `aucune liste du panneau ➕ n offre de numero de Rechnung (le Rechnungsausgang ne porte pas cette ligne)` };
  const W = "[data-be-ziel=\"pf-nr\"]";
  const o = await wahlOptionenLesen(page, W);
  if (!o.ok) return { ok: false, grund: `la liste des numeros ne se lit pas : ${o.grund}` };
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const kopf = nn(`Nr. ${nr}`);
  const rang = o.optionen.findIndex((x) => { const t = nn(x.text); return t === kopf || t.startsWith(kopf + " ·"); });
  if (rang < 0) return { ok: false, grund: `aucun selecteur du panneau ➕ n offre « Nr. ${nr} » (le Rechnungsausgang ne porte pas cette ligne)`, optionen: o.optionen.map((x) => x.text).slice(0, 12) };
  const r = await waehlen(page, null, W, rang, { marke: "pf-rechnung-nr" });
  return r.ok ? { ok: true, gewaehlt: r.text, art: r.art } : { ok: false, grund: r.grund };
}

const postfachNrWaehlenRoh = (page, nr) => page.evaluate((nr) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nl2 = (s) => n(s).toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { ok: false, grund: "le panneau ➕ n est pas rendu" };
  const sel = [...sec.querySelectorAll("select")].find((s) => [...s.options].some((op) => nl2(op.text).startsWith(nl2(`Nr. ${nr}`))));
  if (!sel) return { ok: false, grund: `aucun selecteur du panneau ➕ n offre « Nr. ${nr} » (le Rechnungsausgang ne porte pas cette ligne)` };
  const opt = [...sel.options].find((op) => nl2(op.text).startsWith(nl2(`Nr. ${nr}`)));
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(opt.text) };
}, nr);

const postfachKnopf = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sec) return { ok: false, grund: "le panneau ➕ n est pas rendu" };
  const b = [...sec.querySelectorAll("button")].filter((x) => !x.closest(".seg")).find((x) => n(x.innerText).startsWith(z));
  if (!b) return { ok: false, grund: `le panneau ➕ n offre aucun bouton « ${z} … »` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » est desactive (${n(b.getAttribute("title")) || "sans motif"})` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, zeichen);

async function postfachFensterSpielen(page, o, g, fenster) {
  const titel = pfBoxTitel(g);
  const lu = { fenster: { host: fenster.host, photo: fenster.photo }, dossier: titel };
  const reg = await lnbRegisterSichern(page, o, g);
  lu.register = reg;
  if (!reg.ok) return { statut: reg.fatal ? "FAIL" : "BLOCKED", lu, grund: `precondition de la fenetre non posee — ${reg.grund}` };
  const ecran = await zumPostfach(page, o);
  if (!ecran.ok) return { statut: "BLOCKED", lu, grund: ecran.grund };
  const liste = await postfachBaustellen(page);
  const op = ((liste && liste.optionen) || []).find((x) => nl(x.text).includes(nl(titel)));
  if (!op) return { statut: "BLOCKED", lu, grund: `la box « ${titel} » n est pas dans le selecteur « 🗂 Baustelle » du Postfach — ${lnbVoraussetzung(LNB_ROLLE.POSTFACH, tagVon(g))}` };
  const s = await postfachBaustelleWaehlen(page, op.i);  // CLAUSE 459 : le rang, la valeur n est plus dans le DOM
  if (!s.ok) return { statut: "BLOCKED", lu, grund: s.grund };
  const d0 = await abwarten(() => dossierLesen(page), (d) => !!d && nl(d.titel).includes(nl(titel)), 20);
  if (!d0.ok) return { statut: "BLOCKED", lu, grund: `le dossier de « ${titel} » ne se rend pas` };
  const dossier = d0.wert;
  if (!dossier.hatPanel) return { statut: "BLOCKED", lu, grund: "le dossier se rend SANS le panneau « ➕ DOKUMENT HINZUFÜGEN » : le compte joue n a pas le droit d ecriture « Dateien & Postfach »" };
  const vierge = (t) => !t.ln && !t.re && !t.datei && (!norm(t.herkunft) || norm(t.herkunft) === "—");
  const tagObj = (dossier.tage || [])[0] || null;
  lu.tage_vorher = dossier.tage;
  if (!tagObj || !vierge(tagObj)) {
    return { statut: "BLOCKED", lu, grund: `le jour de « ${titel} » n est pas vierge (ou absent) : ${JSON.stringify(dossier.tage || []).slice(0, 240)} — la box a ete consommee avant la photo A. ${lnbVoraussetzung(LNB_ROLLE.POSTFACH, tagVon(g))}` };
  }
  const tagIso = spalteIso(g, LNB_SPALTE_TOUR);
  const schritte = {};
  const panelZiel = async (zeichen) => {
    const t = await postfachTyp(page, zeichen);
    if (!t.ok) return t;
    await warten(400);
    const nom = await postfachFeld(page, "select", 0, titel);
    if (!nom.ok) return { ok: false, grund: `cible du panneau ➕ : ${nom.grund}` };
    await warten(300);
    await postfachFeld(page, "datum", 0, tagIso);
    await postfachFeld(page, "datum", 1, tagIso);
    await warten(600);
    const p = await postfachPanelLesen(page);
    if (p.zieleAnzahl !== 1) return { ok: false, grund: `le panneau ➕ annonce « ${p.ziele || "aucune cible"} » au lieu d UNE Baustelle (${p.zieleTitel || "—"}) : le lot n ecrit que sur sa box` };
    return { ok: true, text: t.text, panel: p };
  };
  // ✅ LEISTUNGSNACHWEIS — le depot, sur le jour vierge de la box.
  const p1 = await panelZiel("✅");
  if (!p1.ok) return { statut: "BLOCKED", lu: { ...lu, schritte }, grund: `✅ : ${p1.grund}` };
  const g1 = await schreibgeste(page, {
    was: `✅ depot d un LN temoin sur « ${titel} »`,
    klicken: async () => {
      const leg = await postfachDateiLegen(page, pieceSchreiben("ln"));
      return leg.ok ? { ok: true, text: "📎 LN temoin joint au panneau ➕" } : leg;
    },
    lesen: () => dossierLesen(page),
    passt: (d) => (d.tage || []).some((t) => t.tag === tagObj.tag && (t.ln || t.datei)),
  });
  if (!g1.ok) return { statut: g1.phase === "klick" ? "BLOCKED" : "FAIL", lu: { ...lu, schritte }, grund: `✅ : ${g1.grund}` };
  schritte.leistungsnachweis = { gespielt: true, onglet: p1.text, ziele: p1.panel.ziele,
    tag: (g1.wert.tage || []).find((t) => t.tag === tagObj.tag), dauer_s: g1.dauer_s };
  // 🧾 RECHNUNG — le numero BE-LNB-RE2 du Rechnungsausgang, sur la meme box.
  const p2 = await panelZiel("🧾");
  if (!p2.ok) return { statut: "BLOCKED", lu: { ...lu, schritte }, grund: `🧾 : ${p2.grund}` };
  const nrW = await postfachNrWaehlen(page, LNB_POSTFACH_RECHNUNG.nr);
  if (!nrW.ok) return { statut: "BLOCKED", lu: { ...lu, schritte }, grund: `🧾 : ${nrW.grund}` };
  await warten(400);
  const g2 = await schreibgeste(page, {
    was: `🧾 « Rechnung zuordnen » ${LNB_POSTFACH_RECHNUNG.nr} sur « ${titel} »`,
    klicken: () => postfachKnopf(page, "🧾"),
    lesen: () => dossierLesen(page),
    passt: (d) => (d.kopfChips || []).some((c) => nl(c).includes(nl(LNB_POSTFACH_RECHNUNG.nr)))
      && (d.tage || []).some((t) => t.tag === tagObj.tag && t.re),
  });
  if (!g2.ok) return { statut: g2.phase === "klick" ? "BLOCKED" : "FAIL", lu: { ...lu, schritte }, grund: `🧾 : ${g2.grund}` };
  schritte.rechnung = { gespielt: true, onglet: p2.text, nr: nrW.gewaehlt, kopf: g2.wert.kopfChips, dauer_s: g2.dauer_s };
  // ⛽ TANKBELEG — la piece d essai a 0,07 €, puis le 🗑 du dossier.
  const note = notiz(g, "POSTFACH");
  const p3 = await panelZiel("⛽");
  if (!p3.ok) return { statut: "BLOCKED", lu: { ...lu, schritte }, grund: `⛽ : ${p3.grund}` };
  await postfachFeld(page, "text", 0, TB_BETRAG_FELD);
  const tbNotiz = await postfachFeld(page, "text", 1, note);
  if (!tbNotiz.ok) return { statut: "BLOCKED", lu: { ...lu, schritte }, grund: `⛽ : champ « Notiz » : ${tbNotiz.grund}` };
  await warten(300);
  const g3 = await schreibgeste(page, {
    was: `⛽ depot du Tankbeleg d essai « ${note} » sur « ${titel} »`,
    klicken: async () => {
      const leg = await postfachDateiLegen(page, pieceSchreiben("tb"));
      return leg.ok ? { ok: true, text: "📎 piece jointe au panneau ➕" } : leg;
    },
    lesen: () => dossierLesen(page),
    passt: (d) => (d.tankbelege || []).some((t) => nl(t).includes(nl(note))),
  });
  if (!g3.ok) return { statut: g3.phase === "klick" ? "BLOCKED" : "FAIL", lu: { ...lu, schritte }, grund: `⛽ : ${g3.grund}` };
  schritte.tankbeleg = { gespielt: true, onglet: p3.text, notiz: note, zeile: (g3.wert.tankbelege || []).find((t) => nl(t).includes(nl(note))), dauer_s: g3.dauer_s };
  await schreibungenAbwarten(page, 60);
  const putz = await tankbelegAufraeumen(page, o, g, { notiz: note, baustelle: titel, kastenWert: op.wert, kastenRang: op.i });
  lu.aufgeraeumt = putz.ok ? (putz.wie || "piece d essai retiree") : `NON RETIREE : ${putz.grund}`;
  lu.schritte = schritte;
  lu.rueckweg = "le LN temoin, le numero BE-LNB-RE2 (rechnr, haken RE, fiche d audit, deux cloches) et la ligne du Rechnungsausgang vivent sur la box de la famille jusqu a la restauration de la photo A, qui les retire ; la piece d essai est deja repartie par le 🗑 du dossier";
  if (!putz.ok) return { statut: "BLOCKED", lu, grund: `les trois portes sont jouees et relues, mais la piece d essai ne se retire pas : ${putz.grund} (la restauration de la photo A la retirera)` };
  return { statut: "PASS", lu };
}

// ============================================================
//  LES CINQ GESTES
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S170 · Rechnung › ✓ Bestätigen & RE setzen / ✕ Vorschlag ablehnen /
  //         ↩ Wieder als Vorschlag
  //
  //  LES TROIS BOUTONS VIVENT SUR LA MEME CARTE, ET ILS SE SUIVENT. Refuser
  //  un Vorschlag n attribue RIEN : la carte passe dans « ABGELEHNTE
  //  VORSCHLÄGE » avec sa pastille « abgelehnt ». « ↩ Wieder als Vorschlag »
  //  retire cette trace et la carte redevient un Vorschlag. « ✓ Bestätigen &
  //  RE setzen » pose alors la Nr. au Kasten ET le haken RE : la Baustelle
  //  quitte les cartes pour la section ZUGEORDNET, ou la ligne porte le
  //  numero, le montant et la pastille « RE ✓ ».
  //
  //  ET CE N EST PAS UN CHEMIN QU ON A LE DROIT DE JOUER SUR LA CAMPAGNE.
  //  Le premier ecrit prenait le Vorschlag qui passait, ou fabriquait sa
  //  precondition en retirant la facture d un chantier de la campagne, puis
  //  « remettait en etat » par « Bestätigen ». Or ce refaire ECRIT DU NEUF :
  //  `ablehnen` REMPLACE la fiche d audit du Kasten, `vorschlagWiederher-
  //  stellen` l EFFACE (`delete neu[key]`), `bestaetigen` en ecrit une
  //  troisieme avec l acteur de la sonde et le `ts` du jour. `aufheben` — la
  //  seule porte qui pourrait l enlever — a cesse de jeter le 17.09 : la boite
  //  de la maison lui fournit son `grund`. Cela ne change RIEN ici : retirer
  //  n est pas remettre. La memoire de la campagne (qui a tranche, quand,
  //  comment) serait remplacee par celle de la sonde, sans retour.
  //  Le detail, fichier par fichier et champ par champ, est en tete de ce
  //  fichier, section « LE SEUL KASTEN QU ON A LE DROIT D ECRIRE ».
  //
  //  L ANCRE NE CHERCHE DONC PLUS QU UN KASTEN MARQUE `BE-EL2` — celui que
  //  le lot einsatzleiter-2 fabrique. Tant qu aucune ligne du Rechnungsausgang
  //  ne le designe, aucun des trois boutons ne lui est offert et l ancre rend
  //  BLOCKED, AVANT le premier clic, en nommant (a) ce que le refaire
  //  ecrirait, (b) la precondition, (c) qui la poserait. Un BLOCKED honnete
  //  vaut mieux qu un vert paye par la memoire d une donnee reelle.
  //
  //  LE RESTE DU CHEMIN EST CONSERVE, ET IL N EST PAS MORT : il se joue
  //  entierement le jour ou la precondition existe — sur un Kasten marque,
  //  la porte de retour se constate d abord, la remise vit dans `schluss(...)`
  //  (l unique sortie), et toute dette envers le monde y est rejouee puis
  //  NOMMEE si elle tient encore.
  //
  //  ET « UN REFUS N ATTRIBUE RIEN » SE MESURE AILLEURS. Le controle « le
  //  chantier refuse n est pas aussi dans ZUGEORDNET » ne pouvait jamais
  //  echouer : `rechnungAbgleich` classe par `o.rechnr` AVANT de regarder le
  //  refus (rechnung.js l.165 puis l.190), les deux files s excluent par
  //  construction. Le fait se relit donc au Baustellen-Postfach, qui montre
  //  l argent du chantier sans rien savoir de ces files : pas de pastille
  //  « 🧾 <Nr> » a l en-tete, aucun haken RE dans la colonne des Einsatztage.
  // ------------------------------------------------------------
  "lnb-rechnung-abgleich": async (page, o, g) => {
    markeSetzen("lnb-rechnung-abgleich", g);
    // 24.09.2026 — LA FENETRE (section 7) : la ligne du Rechnungsausgang de la
    // box « BE-EL2 LNB-Rechnung <jour> » se pose ICI, avant tout, et l ancre
    // joue ensuite sur ce Vorschlag marque comme sur tout autre. Hors fenetre,
    // rien ne change : BLOCKED tant que la box n a pas sa ligne.
    const fenster = fensterLnb(page);
    let fensterLu = null;
    if (fenster.armiert) {
      if (!fenster.ok) return { statut: "BLOCKED", lu: { fenster }, grund: `sequence finale demandee, mais la fenetre n est pas ouverte pour cette page : ${fenster.grund}. Rien n a ete touche` };
      const reg = await lnbRegisterSichern(page, o, g);
      fensterLu = { host: fenster.host, photo: fenster.photo, register: reg };
      if (!reg.ok) return { statut: reg.fatal ? "FAIL" : "BLOCKED", lu: { fenster: fensterLu }, grund: `precondition de la fenetre non posee — ${reg.grund}` };
    }
    const bereit = await rechnungenBereit(page, o, g);
    if (!bereit.ok) return { statut: "BLOCKED", lu: fensterLu ? { fenster: fensterLu } : undefined, grund: bereit.grund };
    const av = bereit.etat;
    // La ligne ZUGEORDNET est rendue ENTIERE : elle porte la trace d audit du
    // monde (« · bestätigt · <acteur> ») — c est elle que le refus remplace,
    // et c est la preuve, lue a l ecran, de ce que le geste detruirait.
    const protokoll = { woche: bereit.woche,
      zugeordnet_vorher: (av.zugeordnet || []).map((z) => `${z.titel} · ${z.nr}${z.re ? " · RE ✓" : ""}`),
      zugeordnet_mit_pruefspur: (av.zugeordnet || []).map((z) => z.txt) };
    if (fensterLu) protokoll.fenster = fensterLu;

    // ------------------------------------------------------------
    //  LE GESTE NE SE JOUE PAS SUR UN OBJET DE LA CAMPAGNE.
    //
    //  Voir la section « LE SEUL KASTEN QU ON A LE DROIT D ECRIRE » en tete
    //  de fichier : les trois boutons de cette ancre ne marquent pas la fiche
    //  d audit du Kasten, ils la REMPLACENT, et aucune porte d ecran ne la
    //  repose. Defaire puis refaire n est donc pas un retour ici, c est une
    //  substitution de memoire. Le controle se fait AVANT tout, meme avant
    //  d interroger le panneau : rien n est touche, pas meme le mode affiche.
    // ------------------------------------------------------------
    const eigeneVorschlaege = (av.vorschlag || []).filter((v) => istRechnungsKasten(v.titel));
    const eigeneZugeordnet = (av.zugeordnet || []).filter((z) => istRechnungsKasten(z.titel) && z.nr);
    if (!eigeneVorschlaege.length && !eigeneZugeordnet.length) {
      return { statut: "BLOCKED",
        lu: { ...protokoll,
          vorschlaege: (av.vorschlag || []).map((v) => v.txt),
          abgelehnte: (av.abgelehnt || []).map((v) => v.txt),
          manuelle_liste: (av.manuell || []).map((c) => `${c.titel} : ${c.grund}`),
          kpi: av.kpi,
          eigene_kaesten: [] },
        grund: `aucun Kasten marque « ${EIGENE_BOX} » n est offert a l onglet Rechnungen de la semaine ${bereit.woche} — ni comme Vorschlag, ni comme ligne ZUGEORDNET — et les trois boutons de l ancre `
          + `(« ✕ Vorschlag ablehnen », « ↩ Wieder als Vorschlag », « ✓ Bestätigen & RE setzen ») ne se jouent PAS sur un chantier de la campagne. `
          + `(a) CE QUE LE REFAIRE ECRIRAIT DE NEUF, champ par champ : « ✕ Vorschlag ablehnen » (src/modules/ln/rechnungRepository.js, ancre « async ablehnen( ») ne marque pas la fiche du Kasten, elle la REMPLACE — « const neu = { ...(z || {}), [key]: rec } » — par un rec qui porte « abgelehnt_von », « abgelehnt_am », « von » et « ts » de la SONDE ; `
          + `« ↩ Wieder als Vorschlag » (ancre « async vorschlagWiederherstellen( ») ne repose rien, elle fait « delete neu[key] » ; `
          + `et « ✓ Bestätigen & RE setzen » (ancre « async bestaetigen( ») ecrit un rec neuf avec « von: akteur || "LN-Management" » et « ts: new Date().toISOString() ». `
          + `Ce qui disparait est la memoire de la campagne sur ce Kasten : « bestaetigt », l acteur qui avait tranche, son « ts », et selon le cas « manuell », « zeitraum », « zr_von », « zr_bis », « anr ». `
          + `Et rien ne la repose : « async aufheben( » commence par « if (!clean(grund)) throw new Error("Grund ist Pflicht") » et aucun de ses quatre appelants ne lui passe de grund (grep « rechnungRepository.aufheben »), donc la fiche d audit est indelebile depuis l ecran. `
          + `La destruction se VERRAIT a l ecran : la ligne ZUGEORDNET rend « · bestätigt · <acteur> » (src/modules/ln/components/RechnungAbgleich.jsx, ancre « e.bestaetigt && e.zrec ») et lit aujourd hui : ${(av.zugeordnet || []).map((z) => `« ${z.txt} »`).join(" | ") || "section ZUGEORDNET vide"}. `
          + VORAUSSETZUNG_RECHNUNG };
    }

    // ------------------------------------------------------------
    //  ON COMPTE AVANT DE RETIRER (le rouge du second tour venait d ici).
    //
    //  « B07 : retire, mais reclasse manuell au lieu de vorschlag » n etait pas
    //  un defaut de l app : `rechnungAbgleich` compte, par facture, les Kästen
    //  que sa ligne du registre touche — par A-Nr OU par nom (rechnung.js
    //  l.144-156, `nrTreffer` / `matchtBaustelle`). Des qu il y en a DEUX, la
    //  facture est « multi » (l.155-156), sort des candidats valides (l.162) et
    //  le Kasten tombe en file manuelle (l.218-219) : il ne peut PAS devenir un
    //  « vorschlag » (l.206-213, qui exige `valide.length === 1`). Et le plan de
    //  la campagne ouvre un Kasten par (semaine, Baustelle, HOMME) — kalender.js
    //  l.102-114 — donc plusieurs Kästen portent le meme titre et la meme A-Nr.
    //  Retirer une facture pour « fabriquer » un Vorschlag etait donc un pari
    //  perdu d avance, joue sur l argent de la campagne.
    //
    //  L ECRAN REPOND SANS QU ON ECRIVE RIEN : le mode 🔑 du panneau 🎯 affiche
    //  « 🔑 <A-Nr> · N Baustellen » (anrDerWoche, rechnung.js l.302-313 ;
    //  RechnungAbgleich.jsx l.237-238) et le mode 🏗 liste UN « 🏗 <titre> … »
    //  par Kasten (l.209-212). Le lot lit ces deux nombres AVANT tout geste et
    //  ne retire une facture que si les deux valent UN. Sinon il ne touche a
    //  rien et NOMME la regle : un doute ne se joue pas sur le monde.
    // ------------------------------------------------------------
    const zaehl = await kaestenZaehlen(page);
    if (!zaehl.ok) {
      return { statut: "BLOCKED", lu: protokoll,
        grund: `le panneau 🎯 ne se laisse pas interroger sur le nombre de Kästen de la semaine (${zaehl.grund}) : sans ce nombre, retirer une facture serait un pari sur l argent de la campagne — le lot ne le prend pas` };
    }
    protokoll.kaesten_der_woche = { gesamt: zaehl.anzahlKaesten, pro_titel: zaehl.titel, pro_a_nummer: zaehl.anr };
    // L ecran a change de mode : on revient au panneau des Rechnungen tel que
    // les cartes l attendent.
    const heimZaehl = await zumAbgleich(page, o, g);
    if (!heimZaehl.ok) return { statut: "BLOCKED", lu: protokoll, grund: `apres la lecture des Kästen, l onglet Rechnungen ne se rouvre pas : ${heimZaehl.grund}` };

    // 1) Trouver (ou fabriquer) un Vorschlag — PARMI LES KÄSTEN MARQUES.
    //    Le premier ecrit prenait `av.vorschlag[0]`, c est-a-dire n importe
    //    quel chantier de la campagne : « ✓ Bestätigen » y posait une fiche
    //    d audit signee de la sonde que plus rien ne retire.
    let cible = eigeneVorschlaege[0] || null;
    let vorbedingung = "aucune : un Vorschlag 1:1 marque par les lots BE attendait deja d etre tranche";
    let zurueck = null;   // le chantier dont la facture sera reposee a la sortie

    // ------------------------------------------------------------
    //  LES DETTES — ET POURQUOI `zurueck` SEUL NE SUFFISAIT PAS.
    //
    //  La boucle des candidats essaie jusqu a TROIS chantiers. Pour chacun
    //  elle retire la facture, regarde ou la carte retombe, et remet en place
    //  si ce n est pas un Vorschlag. Quand cette remise ECHOUE, le chantier
    //  reste sans sa facture : c est une DETTE envers le monde de la campagne.
    //  Le premier ecrit ne gardait qu une seule case, `zurueck`, et le
    //  candidat suivant l ECRASAIT (le `zurueck = { titel, nr }` de la boucle).
    //  La dette du premier disparaissait alors du code ET du rapport — la
    //  chaine `erklaerung` n etait jointe QUE sur la sortie « aucun candidat »
    //  — et l ancre pouvait rendre PASS avec un chantier de la campagne prive
    //  de sa Rechnung et de ses hakens RE, sans un mot. C est exactement la
    //  faute qui a casse le monde le 17.09, et un vert ne la commente pas.
    //
    //  Desormais : toute dette est retenue ici, `schluss` la REJOUE, et si
    //  elle tient encore, le statut tombe a FAIL et le motif nomme chaque
    //  chantier, sa facture, et le geste qui la repose a la main.
    // ------------------------------------------------------------
    const schulden = [];
    const versuche = [];   // ce que chaque candidat a donne — rendu TOUJOURS

    /** L UNIQUE porte de sortie : elle repose la facture retiree pour
     *  fabriquer la precondition ET solde les dettes de la boucle. Aucun
     *  statut ne survit a une remise en etat ratee : il tombe a FAIL. */
    const schluss = async (statut, grund, extra = {}) => {
      const lu = { ...protokoll, vorbedingung, versuche, ...extra };
      const offen = [];
      let heimGrund = null;
      const zuLoesen = zurueck ? [zurueck, ...schulden] : schulden.slice();
      if (zuLoesen.length) {
        const heim = await zumAbgleich(page, o, g);   // la remise se joue sur SON ecran
        if (!heim.ok) {
          heimGrund = heim.grund;
          for (const d of zuLoesen) offen.push({ titel: d.titel, nr: d.nr,
            was: `est SANS sa facture ${d.nr} et sans ses hakens RE`,
            grund: `l onglet Rechnungen ne se rouvre pas (${heim.grund})` });
        } else {
          for (const d of zuLoesen) {
            const rz = await wiederZuordnen(page, d.titel, d.nr);
            if (!rz.ok) {
              offen.push({ titel: d.titel, nr: d.nr, grund: rz.grund,
                was: `est SANS sa facture ${d.nr} et sans ses hakens RE` });
            } else if (rz.re === false) {
              // LE NUMERO SEUL N EST PAS LE MONDE D AVANT. « ✕ aufheben »
              // retire la Nr ET les hakens RE des jours (la boite de la maison
              // le dit : « Die Rechnungsnummer und die RE-Häkchen … werden
              // entfernt »). Une ligne qui revient en « RE fehlt » — lu a la
              // classe `amber`, jamais au mot — laisse l erloes hors de la
              // rentabilite du chantier : c est une dette, pas une remise.
              offen.push({ titel: d.titel, nr: d.nr,
                grund: "la ligne est revenue mais porte la pastille « RE fehlt »",
                was: `a retrouve sa facture ${d.nr} mais PAS ses hakens RE` });
            } else {
              (lu.wiederhergestellt = lu.wiederhergestellt || [])
                .push({ baustelle: d.titel, nr: d.nr, wie: rz.wie, zeile: rz.zeile, re: rz.re });
            }
          }
        }
      }
      if (!offen.length) return grund == null ? { statut, lu } : { statut, grund, lu };
      lu.nicht_wiederhergestellt = offen.map((d) => ({ baustelle: d.titel, nr: d.nr, was: d.was, grund: d.grund }));
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund || "les gestes de l ancre sont poses et relus"} — ET LE MONDE RESTE AMPUTE : `
          + `${offen.map((d) => `« ${d.titel} » ${d.was} (${d.grund})`).join(" | ")}. `
          + `A REPRENDRE AU PUPITRE, chantier par chantier : LN-Management › onglet Rechnungen › semaine ${bereit.woche} › la carte du chantier (file manuelle, ou la section OHNE RECHNUNG ; si la ligne est deja dans ZUGEORDNET, d abord « ✕ aufheben » sur elle) › le bouton qui commence par « € » › choisir l option « Nr. <la facture citee ci-dessus> » › « Zuordnen & RE setzen », qui repose la Nr ET les hakens RE`
          + `${heimGrund ? ` — la sonde n a meme pas pu rouvrir l onglet pour essayer : ${heimGrund}` : ""}.` };
    };

    if (!cible) {
      // Un candidat n est sur QUE si trois choses tiennent ensemble : le monde
      // ne connait qu UNE facture a ce titre (sinon deux candidats valides →
      // « mehrere »), UN SEUL Kasten de la semaine porte ce titre, et UN SEUL
      // porte son A-Nummer (sinon « multi »). Les deux derniers se lisent a
      // l ecran, ils ne se supposent pas.
      const gewogen = eigeneZugeordnet
        .filter((z) => !WELT_RECHNUNGEN.some((r) => nl(r.titel) === nl(z.titel)) || EINDEUTIGE_TITEL.has(nl(z.titel)))
        .map((z) => {
          const w = WELT_RECHNUNGEN.find((r) => nl(r.nr) === nl(z.nr) && nl(r.titel) === nl(z.titel));
          const a = w ? ANR_VON_BAUSTELLE[w.key] : null;
          return { ...z, anr: a || null,
            kaesten: zaehl.titel[nl(z.titel)] != null ? zaehl.titel[nl(z.titel)] : null,
            anrKaesten: a && zaehl.anr[a] != null ? zaehl.anr[a] : null };
        });
      const kandidaten = gewogen.filter((k) => k.kaesten === 1 && (k.anrKaesten == null || k.anrKaesten === 1));
      if (!kandidaten.length) {
        const gelesen = gewogen.map((k) => `${k.titel} · ${k.nr} → ${k.kaesten == null ? "titre absent du selecteur 🏗" : `${k.kaesten} Kasten du meme titre`}${k.anr ? `, A-Nr ${k.anr} sur ${k.anrKaesten} Baustelle(n)` : ", A-Nummer inconnue du monde"}`);
        return { statut: "BLOCKED",
          lu: { ...protokoll, kandidaten_gewogen: gelesen,
            manuelle_liste: (av.manuell || []).map((c) => `${c.titel} : ${c.grund}`) },
          grund: gewogen.length
            ? `aucun Vorschlag 1:1 marque « ${EIGENE_BOX} » a l ecran, et aucun Kasten marque de la semaine ${bereit.woche} ne peut en redevenir un : un retrait ne rend un « vorschlag » que si la ligne du registre ne touche qu UN Kasten (src/modules/ln/rechnung.js, ancres « const nrTreffer » et « const istMultiChantier », puis la branche « klasse: "vorschlag" » qui exige « valide.length === 1 ») ; des deux, la facture est « multi », sort des candidats valides et le Kasten tombe en file manuelle (meme fichier, ancre « manuellGrund: "multi" »). Le plan de la campagne ouvre un Kasten par (semaine, Baustelle, HOMME) — src/modules/kalender.js, un bloc par Baustelle ET par homme — et l ecran en compte ${zaehl.anzahlKaesten} pour cette semaine. Lu, chantier par chantier : ${gelesen.join(" | ")}. Le lot n a donc RIEN retire : le monde est intact. ${VORAUSSETZUNG_RECHNUNG}`
            : `aucun Vorschlag 1:1 marque « ${EIGENE_BOX} » a l ecran, et aucune ligne ZUGEORDNET marquee ne peut servir de point de depart. ${VORAUSSETZUNG_RECHNUNG}` };
      }
      for (const k of kandidaten.slice(0, 3)) {
        // LA PORTE DE RETOUR SE CONSTATE AVANT LE RETRAIT (lecon du 17.09).
        // Retirer d abord et decouvrir ensuite que rien ne remet, c est le
        // geste qui a laisse le mois de paie ferme et un Storno pose. La
        // remise passe TOUJOURS par le panneau de choix, dont le selecteur
        // est bati sur le Rechnungsausgang : si le registre n offre pas
        // « Nr. <nr> », la facture ne pourra PAS revenir. On le lit d abord,
        // sur le panneau 🎯 (meme registre, `optionsFor` / le selecteur ①
        // de RechnungAbgleich.jsx, `— Rechnungs-Nr. aus dem Ausgang —`), et
        // on ne touche a rien si la reponse manque.
        // Le ① du panneau 🎯 est le PREMIER selecteur visible, rendu quel que
        // soit le mode (RechnungAbgleich.jsx : `① Rechnung aus dem Ausgang`,
        // au-dessus de `② Zuordnungs-Modus`). On le LIT sans rien changer :
        // pas de clic de mode avant un retrait, l etat de l ecran reste celui
        // que la carte attend.
        const imRegister = await panelSelectOptionen(page, 0);
        const bietet = imRegister.ok
          && (imRegister.optionen || []).some((op) => nl(op.text).includes(nl(`Nr. ${k.nr}`)));
        if (!bietet) {
          versuche.push(`${k.titel} : RIEN RETIRE — la porte de retour n est pas constatee : le selecteur ① du panneau 🎯 (le Rechnungsausgang, d ou le panneau de choix tire ses options) n offre pas « Nr. ${k.nr} » (${imRegister.ok ? `${(imRegister.optionen || []).length} option(s) lues` : imRegister.grund}), donc la facture ne pourrait PAS etre reposee apres le retrait`);
          continue;
        }
        // ------------------------------------------------------------
        //  LE RETRAIT EST UNE ECRITURE — ET IL PEUT ETRE REFUSE.
        //  C etait le seul point d ecriture du lot joue sans `schreibgeste` :
        //  pas de guette armee, pas de reponse de porte lue. Or
        //  `rechnungAufheben` (src/modules/ln/hooks.js, ancre
        //  `const rechnungAufheben`) passe par une garde de droit
        //  (src/modules/ln/rechnungRepository.js, ancre `wache: torWache("ln"`,
        //  avec `je: { aufheben: "dateien" }`) et par le verrou du mois de
        //  paie. Quand elle refuse, RIEN n est retire : l ancre attendait
        //  FAKT_S pour rien, puis ecrivait « retire, mais reclasse offen »
        //  et « (remis en place) » — deux faits FAUX dans le motif d un
        //  verdict qui parle de l argent d un chantier.
        //  Desormais : la porte est ecoutee, et `zurueck` — la dette envers
        //  le monde — n est posee QUE lorsque la ligne a vraiment quitte la
        //  section ZUGEORDNET. Un refus ne cree aucune dette, et le dit.
        // ------------------------------------------------------------
        const marke = await toastWache(page);
        const klick = await zugeordnetAufhebenKlick(page, k.titel);
        if (!klick.ok) { versuche.push(`${k.titel} : RIEN RETIRE — ${klick.grund}`); continue; }
        const frage = await frageBestaetigen(page, 10, `retrait prealable de ${k.nr} sur ${k.titel}`);
        if (!frage.ok) { versuche.push(`${k.titel} : RIEN RETIRE — ${frage.grund}`); continue; }
        const antwort = await antwortAbwarten(page, marke);
        if (antwort.refus) {
          versuche.push(`${k.titel} : RIEN RETIRE — ${antwortWort(antwort)}. Le chantier garde sa facture ${k.nr} et ses hakens RE : le monde est intact, et le lot ne se doit rien.`);
          continue;
        }
        const weg = await abwarten(() => abgleichLesen(page),
          (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(k.titel)), FAKT_S);
        if (!weg.ok) {
          versuche.push(`${k.titel} : RIEN RETIRE — « ${klick.text} » clique, la question « ${frage.frage.titel} » confirmee, ${antwortWort(antwort)}, et la ligne se relit ENCORE dans la section ZUGEORDNET ${FAKT_S} s apres. Le chantier garde sa facture ${k.nr} : aucune dette n est ouverte.`);
          continue;
        }
        // A PARTIR D ICI SEULEMENT le monde nous doit quelque chose.
        zurueck = { titel: k.titel, nr: k.nr };
        const f = await abwarten(() => abgleichLesen(page),
          (e) => (e.vorschlag || []).some((v) => nl(v.titel) === nl(k.titel))
            || (e.manuell || []).some((v) => nl(v.titel) === nl(k.titel))
            || (e.offen || []).some((v) => nl(v.titel) === nl(k.titel)), FAKT_S);
        const neu = f.wert || await abgleichLesen(page);
        const alsVorschlag = (neu.vorschlag || []).find((v) => nl(v.titel) === nl(k.titel));
        if (alsVorschlag) {
          cible = alsVorschlag;
          vorbedingung = `la facture ${k.nr} de « ${k.titel} » a ete retiree par « ✕ aufheben » (question « ${frage.frage.titel} » confirmee) : le chantier est redevenu un Vorschlag 1:1, qui sera reconfirme a la fin du geste`;
          break;
        }
        // Reclasse ailleurs : on le remet tout de suite et on essaie le suivant.
        // Le MOTIF est celui que l app ecrit elle-meme sur la carte (`.rg-man`,
        // RechnungAbgleich.jsx l.414) : le rapport dit la regle de l app, il ne
        // la reinvente pas.
        const karteMan = (neu.manuell || []).find((v) => nl(v.titel) === nl(k.titel));
        const rz = await wiederZuordnen(page, k.titel, k.nr);
        versuche.push(`${k.titel} : retire, mais reclasse « ${karteMan ? "manuell" : "offen"} » au lieu de « vorschlag »${karteMan && karteMan.grund ? ` — motif ecrit par l app : « ${karteMan.grund} »` : ""}${rz.ok ? " (remis en place)" : ` — ET NON REMIS : ${rz.grund}`}`);
        // Remis ou non, ce candidat ne sert plus de `zurueck` : le suivant
        // ecraserait la case et la dette disparaitrait. Elle part donc dans
        // `schulden`, que `schluss` rejoue avant de rendre son verdict.
        zurueck = null;
        if (!rz.ok) schulden.push({ titel: k.titel, nr: k.nr, grund: rz.grund });
      }
      if (!cible) {
        return schluss("BLOCKED",
          `impossible de fabriquer un Vorschlag 1:1 a l ecran : ${versuche.join(" | ") || "aucun candidat"}`);
      }
    }

    const titel = cible.titel;
    const nr = cible.nr || (zurueck && zurueck.nr) || "";
    const weltBetrag = (WELT_RECHNUNGEN.find((r) => nl(r.nr) === nl(nr)) || {}).betrag;

    // ------------------------------------------------------------
    //  LA PORTE DE RETOUR, CONSTATEE AVANT LES TROIS BOUTONS.
    //
    //  La boucle des candidats la constate deja avant CHAQUE retrait. Mais
    //  quand un Vorschlag attendait deja a l ecran, aucune boucle ne tourne —
    //  et l ancre allait quand meme poser une facture sur un Kasten qui n en
    //  portait AUCUNE : la branche « klasse: "vorschlag" » de
    //  `rechnungAbgleich` (src/modules/ln/rechnung.js) n est atteinte que si
    //  `o.rechnr` est vide. Ce n est pas un retour en arriere, c est une
    //  ecriture neuve sur le monde de la campagne, et elle doit pouvoir se
    //  defaire : « ✕ aufheben » sur la ligne ZUGEORDNET, puis le panneau de
    //  choix qui repose le numero. Ce panneau tire ses options du
    //  Rechnungsausgang, exactement comme le selecteur ① du panneau 🎯
    //  (RechnungAbgleich.jsx, ancres `optionsFor` et `— Rechnungs-Nr. aus dem
    //  Ausgang —`). Sans « Nr. <nr> » a ce selecteur, rien ne pourrait etre
    //  repose : le lot ne joue alors AUCUN des trois boutons.
    //  On le lit sans rien changer — pas de clic de mode, l etat de l ecran
    //  reste celui que la carte attend.
    // ------------------------------------------------------------
    const tuer = await panelSelectOptionen(page, 0);
    const tuerOffen = !!nr && tuer.ok
      && (tuer.optionen || []).some((op) => nl(op.text).includes(nl(`Nr. ${nr}`)));
    if (!tuerOffen) {
      return schluss("BLOCKED",
        `la porte de retour n est pas constatee pour « ${titel} », et le lot ne joue donc aucun des trois boutons : ${nr
          ? `le selecteur ① du panneau 🎯 — le Rechnungsausgang, d ou le panneau de choix tire ses options — n offre pas « Nr. ${nr} » (${tuer.ok ? `${(tuer.optionen || []).length} option(s) lues` : tuer.grund}). « ✓ Bestätigen & RE setzen » poserait une facture que le pupitre ne pourrait plus reposer s il devait la retirer`
          : `la carte de « ${titel} » ne porte aucun numero lisible dans sa pastille « .rg-num », et toute remise en etat de ce lot passe par « Nr. <numero> » dans le panneau de choix`}`,
        { karte: cible.txt, selecteur_ausgang: (tuer.optionen || []).map((op) => op.text).slice(0, 12) });
    }

    // 2) ✕ Vorschlag ablehnen — rien ne doit etre attribue.
    //
    //  LE CLIC N AGIT PLUS DIRECTEMENT : il OUVRE UNE QUESTION. Le refus
    //  passe desormais par la boite de la maison (src/modules/ln/hooks.js,
    //  ancre `const rechnungVorschlagAblehnen` : `frage({ titel: tt("Vorschlag
    //  ablehnen?"), eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } })`,
    //  dont le texte part ensuite a `rechnungRepository.ablehnen({ … grund })`).
    //  Une recette qui cliquerait et attendrait l effet resterait plantee sur
    //  le voile — et son rouge accuserait le chantier au lieu de dire qu elle
    //  n a pas repondu. Elle repond donc, et le motif qu elle ecrit porte la
    //  marque du lot : le refus se reconnait ensuite dans le Verlauf.
    //  (La « PISTE » que ce lot joignait a ses rouges — la porte exige un
    //  `grund`, l appelant n en passait aucun — est desormais SANS OBJET : la
    //  boite est ce qui le fournit. Elle reste citee en dessous pour le cas ou
    //  le rouge survivrait au changement, car alors la cause serait ailleurs.)
    let frageAb = null;
    const gAb = await schreibgeste(page, {
      was: `« ✕ Vorschlag ablehnen » sur « ${titel} »`,
      klicken: async () => {
        const k = await karteKnopf(page, "vorschlag", titel, "✕");
        if (!k.ok) return k;
        const fr = await frageBestaetigen(page, 10, `refus du Vorschlag de ${titel}`);
        if (!fr.ok) return { ok: false, grund: `la question du refus ne s est pas laissee confirmer : ${fr.grund}` };
        frageAb = fr.frage;
        return { ok: true, text: k.text, frage: fr.frage && fr.frage.titel, grund_geschrieben: fr.grundText };
      },
      lesen: () => abgleichLesen(page),
      passt: (e) => (e.abgelehnt || []).some((v) => nl(v.titel) === nl(titel)),
    });
    if (gAb.phase === "klick") {
      // Deux echecs distincts vivent dans cette phase, et ils ne portent pas
      // le meme verdict : le bouton ABSENT de la carte est un geste que
      // l ecran n offre pas (BLOCKED) ; la question OUVERTE dont le bouton
      // reste ferme alors que la recette a rempli motif et mot est un ecran
      // qui se contredit (FAIL), et le motif nomme le champ reste vide.
      const ausFrage = /question du refus/.test(String((gAb.klick || {}).grund || ""));
      return schluss(ausFrage ? "FAIL" : "BLOCKED",
        ausFrage
          ? `« ✕ Vorschlag ablehnen » sur « ${titel} » : ${(gAb.klick || {}).grund}`
          : `« ✕ Vorschlag ablehnen » indisponible sur la carte « ${titel} » : ${(gAb.klick || {}).grund}`,
        { karte: cible.txt, frage: frageAb });
    }
    // LA PISTE D HIER EST FERMEE, ET CE QU ELLE DEVIENT.
    // Le lot joignait a ce rouge une piste : la porte du refus exige un motif
    // (src/modules/ln/rechnungRepository.js, ancre `async ablehnen(`, premiere
    // ligne `if (!clean(grund)) throw`) et l appelant ne lui en passait aucun.
    // C est desormais la BOITE qui le fournit (src/modules/ln/hooks.js, ancre
    // `const rechnungVorschlagAblehnen` : `eingabe: { label: tt("Grund
    // (Pflicht)"), pflicht: true }`, puis `grund: String(a.text || "").trim()`).
    // La recette ecrit ce motif elle-meme, et le cite. Si le rouge survit
    // malgre un motif ECRIT, la cause n est plus celle-la : c est ce que dit
    // la piste ci-dessous, qui ne tranche toujours pas a la place du pupitre.
    const pisteAblehnen = " — PISTE A VERIFIER, PAS UN VERDICT : le refus passe par la boite de la maison, qui exige un Grund et le transmet a la porte (src/modules/ln/hooks.js, ancre « const rechnungVorschlagAblehnen » ; src/modules/ln/rechnungRepository.js, ancre « async ablehnen( », premiere ligne « if (!clean(grund)) throw »). La recette a rempli ce champ et la boite s est laissee confirmer : le refus est donc parti AVEC son motif, et ce rouge ne s explique plus par un motif manquant. Reste a lire ce que la porte a repondu, cite au-dessus.";
    if (!gAb.ok) return schluss("FAIL", `${gAb.grund}${pisteAblehnen}`, { karte: cible.txt, toasts: (gAb.antwort || {}).toasts });
    const ab = gAb.klick;
    const karteAb = (gAb.wert.abgelehnt || []).find((v) => nl(v.titel) === nl(titel));
    // LA PREUVE DU REFUS SE LIT AILLEURS (cf. en-tete) : le dossier du
    // chantier, qui ne connait ni file ni classe, ne doit montrer NI numero de
    // facture a son en-tete NI haken RE sur ses jours.
    const geld = await dossierGeldLesen(page, o, titel);
    const zurueckZumAbgleich = await zumAbgleich(page, o, g);
    if (!geld.ok) {
      return schluss("BLOCKED",
        `le refus est pose, mais le dossier du Baustellen-Postfach ne se laisse pas relire pour prouver qu il n a RIEN attribue : ${geld.grund}`,
        { karte_abgelehnt: karteAb.txt });
    }
    if (geld.nr || geld.re_tage.length) {
      return schluss("FAIL",
        // Le motif nommait « rechnungRepository.js l.141-156 » : ces lignes-la
        // sont celles de `zeitraumZuordnen`, pas du refus — et un numero de
        // ligne est faux dans l heure. L ancre greppable est `async ablehnen(`.
        `« ${titel} » est refuse et le dossier lui compte pourtant de l argent : en-tete « 🧾 ${geld.nr || "—"} », haken RE sur ${geld.re_tage.length} jour(s) (${geld.re_tage.join(", ") || "—"}). Un refus ne doit RIEN attribuer : la porte du refus (src/modules/ln/rechnungRepository.js, ancre « async ablehnen( ») ne pose qu un rec « abgelehnt: true », et son appelant (src/modules/ln/hooks.js, ancre « const rechnungVorschlagAblehnen ») ne touche jamais a « setRechnung » — ni rechnr, ni haken RE.`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }
    if (!zurueckZumAbgleich.ok) {
      return schluss("BLOCKED",
        `le refus est pose et le dossier prouve que rien n a ete attribue, mais l onglet Rechnungen ne se rouvre pas pour la suite : ${zurueckZumAbgleich.grund}`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }

    // 3) ↩ Wieder als Vorschlag — la trace de refus disparait.
    const gWieder = await schreibgeste(page, {
      was: `« ↩ Wieder als Vorschlag » sur « ${titel} »`,
      klicken: () => karteKnopf(page, "abgelehnt", titel, "↩"),
      lesen: () => abgleichLesen(page),
      passt: (e) => (e.vorschlag || []).some((v) => nl(v.titel) === nl(titel)),
    });
    if (gWieder.phase === "klick") {
      return schluss("BLOCKED", `« ↩ Wieder als Vorschlag » indisponible sur la carte refusee de « ${titel} » : ${(gWieder.klick || {}).grund}`,
        { karte_abgelehnt: karteAb.txt, dossier: geld });
    }
    if (!gWieder.ok) {
      return schluss("FAIL", gWieder.grund, { karte_abgelehnt: karteAb.txt, dossier: geld, toasts: (gWieder.antwort || {}).toasts });
    }
    const wieder = gWieder.klick;
    const karteVor = (gWieder.wert.vorschlag || []).find((v) => nl(v.titel) === nl(titel));
    const nochAbgelehnt = (gWieder.wert.abgelehnt || []).some((v) => nl(v.titel) === nl(titel));

    // 4) ✓ Bestätigen & RE setzen — la Nr et le haken RE se posent.
    const gBest = await schreibgeste(page, {
      was: `« ✓ Bestätigen & RE setzen » sur « ${titel} »`,
      klicken: () => karteKnopf(page, "vorschlag", titel, "✓"),
      lesen: () => abgleichLesen(page),
      passt: (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && (!nr || nl(z.nr) === nl(nr))),
    });
    if (gBest.phase === "klick") {
      return schluss("BLOCKED", `« ✓ Bestätigen & RE setzen » indisponible sur la carte « ${titel} » : ${(gBest.klick || {}).grund}`,
        { dossier: geld });
    }
    if (!gBest.ok) {
      return schluss("FAIL", `${gBest.grund} — le chantier reste SANS sa facture ${nr}`,
        { karte_vorschlag: karteVor.txt, dossier: geld, toasts: (gBest.antwort || {}).toasts });
    }
    const best = gBest.klick;
    const nachBest = { wert: gBest.wert, sekunden: gBest.dauer_s };
    const zeile = (gBest.wert.zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
    if (nr && nl(zeile.nr) !== nl(nr)) {
      return schluss("FAIL", `« ${titel} » est bien dans ZUGEORDNET mais avec « ${zeile.nr} » au lieu de « ${nr} »`,
        { zeile: zeile.txt, dossier: geld });
    }
    const betragOk = weltBetrag == null ? null : hatBetrag(zeile.txt, weltBetrag);
    if (betragOk === false) {
      return schluss("FAIL", `la ligne ZUGEORDNET de « ${titel} · ${nr} » ne relit pas ${eur(weltBetrag)} : « ${zeile.txt} »`,
        { zeile: zeile.txt, erwartet: eur(weltBetrag), dossier: geld });
    }
    if (!zeile.re) {
      return schluss("FAIL",
        `« Bestätigen & RE setzen » a pose la Nr mais la ligne porte « RE fehlt » : le haken RE n a pas ete mis (src/modules/ln/components/RechnungAbgleich.jsx, ancre « RE fehlt » : la pastille passe en classe amber)`,
        { zeile: zeile.txt, dossier: geld });
    }

    return schluss("PASS", undefined, {
      baustelle: titel, rechnung: nr, betrag: weltBetrag == null ? null : eur(weltBetrag),
      abgelehnt: { knopf: ab.text, frage: frageAb && frageAb.titel,
        frage_text: frageAb && frageAb.text, bestaetigt_mit: frageAb && frageAb.okText,
        grund_geschrieben: ab.grund_geschrieben, karte: karteAb.txt, chips: karteAb.chips,
        nichts_zugeordnet_laut_dossier: { nr: geld.nr || "—", re_tage: geld.re_tage, kopf: geld.kopf } },
      wiederhergestellt_als_vorschlag: { knopf: wieder.text, karte: karteVor.txt, spur_weg: !nochAbgelehnt },
      bestaetigt: { knopf: best.text, zeile: zeile.txt, re: zeile.re, dauer_s: nachBest.sekunden },
      kpi: (nachBest.wert || {}).kpi,
      // LE WELTNOTIZ NE DIT QUE CE QUI A ETE MESURE. Le second cas affirmait
      // « aucun chantier du monde n a ete touche » alors que l ancre venait de
      // poser une Nr et des hakens RE sur un Kasten qui n en portait AUCUN :
      // un Vorschlag, par construction, est un Kasten sans `rechnr`
      // (src/modules/ln/rechnung.js, la branche `klasse: "vorschlag"`).
      weltnotiz: zurueck
        ? `la facture ${nr} de « ${titel} » a ete retiree puis REPOSEE par « Bestätigen » : le chantier retrouve son numero et son haken RE, seul le sidecar d audit passe de « manuell » a « bestätigt » (src/modules/ln/rechnungRepository.js, ancre « async bestaetigen( »). La remise est verifiee une seconde fois a la sortie de l ancre.`
        : `le lot n a RIEN retire — le Vorschlag attendait deja — mais il a TRANCHE, et le monde a bouge : « ${titel} » ne portait aucune Rechnungs-Nr. avant l ancre (c est ce qui fait d un Kasten un « vorschlag », src/modules/ln/rechnung.js, branche « klasse: "vorschlag" », atteinte seulement quand « o.rechnr » est vide) et il porte maintenant ${nr} avec ses hakens RE. C est le geste meme que l ancre couvre, et il est REVERSIBLE : la porte de retour a ete constatee AVANT le premier bouton (« Nr. ${nr} » offerte par le selecteur ① du panneau 🎯). Pour le defaire au pupitre : LN-Management › Rechnungen › semaine ${bereit.woche} › la ligne « ${titel} » de la section ZUGEORDNET › « ✕ aufheben ».`,
    });
  },

  // ------------------------------------------------------------
  //  S170 · Rechnung › Zuordnen manuell / par Leistungszeitraum / par
  //         A-Nummer / aufheben
  //
  //  QUATRE FAITS, UN SEUL PANNEAU (le 🎯, tout en haut). La Rechnung est
  //  TOUJOURS reprise de l Ausgangstabelle (§90) ; le mode change ce que le
  //  numero touche : UNE Baustelle (§133), toutes celles de la periode (§88),
  //  ou toutes celles qui portent l A-Nummer (§139). « ✕ Zuordnung aufheben »
  //  defait, apres la question de la maison.
  //
  //  L ORDRE EST CHOISI POUR NE PAS DEPLACER D ARGENT.
  //   ① MANUELL sur le chantier qui porte DEJA cette facture.
  //   ② A-NUMMER avec l A-Nummer de ce chantier : `baustellenNachAnr` filtre
  //     jour par jour sur `days[d].anr`, donc une seule cible — l ecran
  //     l annonce avant le clic (« Betroffene Baustellen (1) ») et le lot
  //     REFUSE de cliquer si le compte n est pas 1.
  //   ③ ZEITRAUM, celui qui peut toucher plusieurs chantiers : sur la semaine
  //     pre-remplie ils sont SEPT. Le lot ne joue pas ce mode-la sur le monde
  //     trouve : il BORNE Von et Bis a UN MEME JOUR, essaie les jours de la
  //     semaine jusqu a en trouver un ou l ecran n annonce QU UNE Baustelle —
  //     la sienne — et rend BLOCKED si aucun jour ne le permet. Un mode dont
  //     la couverture ne se prouve qu en deplacant six factures de la
  //     campagne n est pas un mode qu une recette a le droit de jouer.
  //   ④ AUFHEBEN sur le chantier de depart, puis remise en place.
  //
  //  ET CHAQUE MODE DOIT PROUVER QU IL A ECRIT. Les trois relisaient « le
  //  chantier porte la facture N » — c est-a-dire EXACTEMENT le critere qui
  //  avait servi a choisir la cible, donc une phrase deja vraie avant le clic :
  //  `abwarten` repondait oui a la premiere lecture, `dauer_s: 0`, et un toast
  //  d avertissement a la place de l ecriture aurait ete enregistre PASS. Le
  //  lot photographie donc le ⟲ Verlauf AVANT chaque clic et exige APRES une
  //  ligne neuve (cf. la section « 2 bis »). L aller-retour vers l onglet ⟲
  //  remonte le composant et vide le panneau 🎯 : la Rechnung est reprise au
  //  selecteur ① avant chaque mode, ce que `modusVorbereiten` fait.
  //
  //  ET C EST CETTE EXIGENCE-LA QUI A TRANCHE LE SORT DE L ANCRE. Exiger une
  //  ligne neuve au Verlauf, c est exiger que la fiche d audit ait ete
  //  REECRITE : les deux portes rendent avant `logEreignis` quand rien ne
  //  change. Sur un chantier de la campagne, ce vert se paierait donc de la
  //  memoire de la campagne — qui a tranche cette facture, quand, comment — et
  //  aucune porte d ecran ne la repose. L ancre ne joue donc ses quatre gestes
  //  que sur un Kasten marque `BE-EL2` ; sinon elle rend BLOCKED avant le
  //  premier clic, avec (a) ce que le refaire ecrirait, (b) la precondition,
  //  (c) qui la poserait. Le chemin ci-dessous reste entier pour ce jour-la.
  // ------------------------------------------------------------
  "lnb-rechnung-manuel-zeitraum-anr": async (page, o, g) => {
    markeSetzen("lnb-rechnung-manuel-zeitraum-anr", g);
    // 24.09.2026 — LA FENETRE (section 7) : le registre porte la ligne de la
    // box « BE-EL2 LNB-Rechnung <jour> » (posee par lnb-rechnung-abgleich, ou
    // ici si l etape est jouee seule), et les quatre gestes se jouent sur elle
    // seule, dans l ordre ou chacun ECRIT (`rechnungModiFensterSpielen`).
    // Hors fenetre, le chemin d aujourd hui : BLOCKED sans ligne marquee.
    const fenster = fensterLnb(page);
    if (fenster.armiert) {
      if (!fenster.ok) return { statut: "BLOCKED", lu: { fenster }, grund: `sequence finale demandee, mais la fenetre n est pas ouverte pour cette page : ${fenster.grund}. Rien n a ete touche` };
      const reg = await lnbRegisterSichern(page, o, g);
      const fensterLu = { host: fenster.host, photo: fenster.photo, register: reg };
      if (!reg.ok) return { statut: reg.fatal ? "FAIL" : "BLOCKED", lu: { fenster: fensterLu }, grund: `precondition de la fenetre non posee — ${reg.grund}` };
      const bereitF = await rechnungenBereit(page, o, g);
      if (!bereitF.ok) return { statut: "BLOCKED", lu: { fenster: fensterLu }, grund: bereitF.grund };
      return await rechnungModiFensterSpielen(page, o, g, fensterLu);
    }
    const bereit = await rechnungenBereit(page, o, g);
    if (!bereit.ok) return { statut: "BLOCKED", grund: bereit.grund };
    const av = bereit.etat;
    const vorher = new Map((av.zugeordnet || []).map((z) => [nl(z.titel), z]));
    const protokoll = { woche: bereit.woche,
      zugeordnet_vorher: [...vorher.values()].map((z) => `${z.titel} · ${z.nr}`),
      zugeordnet_mit_pruefspur: (av.zugeordnet || []).map((z) => z.txt) };

    // ------------------------------------------------------------
    //  LES QUATRE GESTES NE SE JOUENT PAS SUR UN OBJET DE LA CAMPAGNE.
    //
    //  Les trois modes de Zuordnung passent par `rechnungManuellZuordnen` ou
    //  `zeitraumZuordnen` : chacun REMPLACE la fiche d audit du Kasten par un
    //  rec neuf (`manuell: true`, `von` = l acteur de la sonde, `ts` = le jour
    //  du lauf), et les deux derniers envoient en plus une cloche a la chefin
    //  et au projektmanager (`meldeZuordnung`). Le mode ① pose par surcroit le
    //  haken RE sur TOUS les jours zählenden du Kasten (src/modules/ln/hooks.js,
    //  ancre `const setRechnung`), y compris ceux qui n en portaient pas.
    //
    //  ET LA PREUVE QUE CETTE ANCRE EXIGE EST LA PREUVE DE LA DESTRUCTION :
    //  elle n accepte un mode que s il a laisse une ligne NEUVE au ⟲ Verlauf
    //  (`verlaufNeu`). Or les deux portes rendent AVANT `logEreignis` quand
    //  rien n a change — `bestaetigen` par sa garde « altBest && altBest.
    //  bestaetigt » (meme nr, meme betrag), `zeitraumZuordnen` par « alleDa ».
    //  Exiger la ligne neuve, c est exiger que la fiche ait ete reecrite.
    //
    //  Le geste ④ n en sort pas mieux : `rechnungAufheben` ecrit la semaine
    //  (`setRechnung(e, "", false)`) PUIS appelle `aufheben`, qui jette faute
    //  de `grund` — la fiche d audit reste, desynchronisee, sur un Kasten qui
    //  ne porte plus son numero, et la remise repose le haken RE sur TOUS les
    //  jours. Le controle est donc AVANT le premier clic.
    // ------------------------------------------------------------
    const eigene = (av.zugeordnet || []).filter((z) => istRechnungsKasten(z.titel) && z.nr);
    if (!eigene.length) {
      return { statut: "BLOCKED",
        lu: { ...protokoll, kpi: av.kpi, eigene_kaesten: [] },
        grund: `aucune ligne ZUGEORDNET marquee « ${EIGENE_BOX} » a l onglet Rechnungen de la semaine ${bereit.woche} : les quatre gestes de l ancre `
          + `(Manuell, Leistungszeitraum, A-Nummer, « ✕ Zuordnung aufheben ») ne se jouent PAS sur un chantier de la campagne. `
          + `(a) CE QUE LE REFAIRE ECRIRAIT DE NEUF, champ par champ : le mode Manuell passe par « const rechnungManuellZuordnen » (src/modules/ln/hooks.js) qui appelle « async bestaetigen( » (src/modules/ln/rechnungRepository.js) — celle-ci compose un rec neuf « manuell: true, von: akteur || "LN-Management", ts: new Date().toISOString() » et ecrit « const neu = { ...(z || {}), [key]: rec } » : « bestaetigt », l acteur de la campagne, son « ts » et ses champs « zeitraum » / « zr_von » / « zr_bis » / « anr » sont perdus ; `
          + `les modes A-Nummer et Leistungszeitraum passent par « async zeitraumZuordnen( », qui ecrit le meme rec neuf et appelle « meldeZuordnung » : deux cloches partent a la chefin et au projektmanager, signees de la sonde. `
          + `Le mode Manuell pose en outre le haken RE sur TOUS les jours zählenden du Kasten (src/modules/ln/hooks.js, ancre « const setRechnung »), ceux qui n en portaient pas compris. `
          + `Et « ✕ Zuordnung aufheben » ne defait pas cela : « const rechnungAufheben » ecrit la semaine puis appelle « async aufheben( », qui commence par « if (!clean(grund)) throw new Error("Grund ist Pflicht") » alors qu aucun de ses quatre appelants ne lui passe de grund — la fiche d audit est indelebile depuis l ecran. `
          + `La destruction se VERRAIT : la ligne ZUGEORDNET rend « · bestätigt|manuell · <acteur> » (src/modules/ln/components/RechnungAbgleich.jsx, ancre « e.bestaetigt && e.zrec ») et lit aujourd hui : ${(av.zugeordnet || []).map((z) => `« ${z.txt} »`).join(" | ") || "section ZUGEORDNET vide"}. `
          + VORAUSSETZUNG_RECHNUNG };
    }

    // Le chantier de travail : une ligne ZUGEORDNET MARQUEE dont on connait la
    // facture ET l A-Nummer (sans quoi le mode ③ n a pas de clef a saisir).
    // NOTE POUR LE JOUR OU LA PRECONDITION EXISTERA : l A-Nummer est prise ici
    // dans le jeu de donnees de la campagne ; un Kasten marque, lui, portera la
    // sienne, qu il faudra lire au selecteur 🔑 du panneau et non dans DATENSATZ.
    // 24.09.2026 — la box Rechnung de la famille lnb ne passe pas par ce chemin :
    // dans la fenetre, `rechnungModiFensterSpielen` (section 7) joue sur elle.
    const kandidat = eigene
      .map((z) => {
        const w = WELT_RECHNUNGEN.find((r) => nl(r.nr) === nl(z.nr) && nl(r.titel) === nl(z.titel));
        return w ? { ...z, key: w.key, anr: ANR_VON_BAUSTELLE[w.key], betrag: w.betrag } : null;
      })
      .filter((z) => z && z.anr && ANZAHL_RECHNUNGEN[z.key] === 1)[0];
    if (!kandidat) {
      return { statut: "BLOCKED", lu: protokoll,
        grund: `des lignes ZUGEORDNET marquees « ${EIGENE_BOX} » sont bien la (${eigene.map((z) => `${z.titel} · ${z.nr}`).join(" | ")}), mais aucune ne porte une A-Nummer connue avec une seule facture : les trois modes n auraient alors que des cibles inventees. ${VORAUSSETZUNG_RECHNUNG}` };
    }
    const titel = kandidat.titel, nr = kandidat.nr, anr = kandidat.anr;
    // COMBIEN DE KÄSTEN PORTENT CE TITRE, CETTE A-NUMMER ? Lu a l ecran, sans
    // rien ecrire (cf. `kaestenZaehlen`) : c est ce nombre qui dit si le mode
    // Manuell vise un Kasten parmi plusieurs freres, et combien de chantiers
    // un elargissement toucherait. L ecran repond avant le geste.
    const zaehl = await kaestenZaehlen(page);
    if (!zaehl.ok) {
      return { statut: "BLOCKED", lu: protokoll,
        grund: `le panneau 🎯 ne se laisse pas interroger sur les Kästen de la semaine (${zaehl.grund}) : sans ce nombre, le mode Manuell viserait un Kasten au hasard parmi ceux du meme titre (un par homme, src/modules/kalender.js, la construction d un bloc par Baustelle ET par homme)` };
    }
    const kaestenTitel = zaehl.titel[nl(titel)] != null ? zaehl.titel[nl(titel)] : null;
    const kaestenAnr = anr && zaehl.anr[anr] != null ? zaehl.anr[anr] : null;
    // ------------------------------------------------------------
    //  LES FRERES DU MEME CHANTIER — CE QUI A ETE VERIFIE, ET CE QUI RESTE
    //  SURVEILLE A L ECRAN.
    //
    //  Le soupcon, serieux, etait celui-ci : `rechnungManuellZuordnen`
    //  (src/modules/ln/hooks.js, ancre `const rechnungManuellZuordnen`) finit
    //  par `reAufGleicheBaustellen(e)`, qui appelle
    //  `gleicheBaustellenZuordnen({ feld: "re" })` → `boxenGleicherBaustelle`
    //  (src/modules/ln/management.js, ancre `export function
    //  boxenGleicherBaustelle`) : cette derniere balaie TOUTES les semaines et
    //  pose `days[d].re = "X"` sur chaque Kasten de MEME titre et MEME
    //  A-Nummer. Les freres — les autres hommes du meme chantier — auraient
    //  recu des hakens RE que rien ne retire, et qu aucun filet ne voit (ils
    //  restent en « OHNE RECHNUNG », sans numero).
    //
    //  CE SOUPCON NE TIENT PAS, ET VOICI LA PREUVE, EN TROIS FICHIERS.
    //  `reAufGleicheBaustellen` commence par
    //    const anr = clean(e && (e.anr || ((e.tage || []).find((t) => t && t.anr) || {}).anr));
    //    if (!anr || !e || !e.title) return { boxen: [], wochen: 0 };
    //  Or l objet `e` qu il recoit est un eintrag de `rechnungAbgleich`
    //  (src/modules/ln/rechnung.js, ancre `const eintraege = bst.map`), bati
    //  sur `baustellenDerWoche` (meme fichier, ancre
    //  `export function baustellenDerWoche`), qui rend
    //  `{ bi, key, title, anrs, kunden, tage, rechnr, reGesetzt }`. Donc :
    //   . `e.anr` N EXISTE PAS (le champ s appelle `anrs`, au pluriel) ;
    //   . `e.tage` est une liste d INDICES de jours (des nombres 0..6), pas
    //     d objets : `t.anr` y vaut toujours undefined.
    //  `clean(undefined)` rend "" (src/lib/format.js, ancre `export const
    //  clean`), donc le `if (!anr)` sort TOUJOURS : la propagation est inerte
    //  pour toutes les Rechnungen. C est d ailleurs un defaut de l app a
    //  porter au pupitre — le Wortlaut 24.07 veut cette propagation et elle
    //  n a jamais lieu — mais ce n est pas un danger pour ce lot.
    //  Et le troisieme chemin, `RechnungAbgleich.jsx` (ancre `const
    //  sendManuell`), passe bien `zrBstEintrag`, pris dans `alleBaustellen`,
    //  c est-a-dire dans ces memes `eintraege`.
    //
    //  ON NE S EN REMET PAS AU CODE SEUL. src/ est reecrit en permanence : si
    //  la propagation redevenait vivante, l ECRAN le dirait — le toast de
    //  `rechnungManuellZuordnen` s ecrit « … ${nr} → N Baustellen ✓ » des que
    //  `gm.boxen.length > 1`. La fleche et le NOMBRE ne passent pas par tt()
    //  (seul le mot « Baustellen » est traduit), donc le temoin vaut dans les
    //  six langues. Le lot le lit apres le mode ① et rend FAIL si N > 1.
    // ------------------------------------------------------------
    protokoll.kaesten_der_woche = { gesamt: zaehl.anzahlKaesten,
      dieses_titels: kaestenTitel, dieser_a_nummer: kaestenAnr,
      geschwister_moeglich: (kaestenTitel != null && kaestenTitel > 1) && (kaestenAnr != null && kaestenAnr > 1),
      wache: "toast du mode Manuell surveille : « → N Baustellen » avec N > 1 = un elargissement aux freres, donc FAIL" };
    const schritte = {};
    const zurueckgestellt = [];

    /** Avant chaque mode : photographier le Verlauf, revenir a l onglet
     *  Rechnungen, y reprendre la Rechnung (le selecteur ① repart a vide
     *  apres chaque aller-retour) et choisir le mode. */
    const modusVorbereiten = async (zeichen, name) => {
      const foto = await verlaufFoto(page);
      if (!foto.ok) return { ok: false, grund: `mode « ${name} » : ${foto.grund}` };
      const heim = await zumAbgleich(page, o, g);
      if (!heim.ok) return { ok: false, grund: `mode « ${name} » : ${heim.grund}` };
      const m = await panelModus(page, zeichen);
      if (!m.ok) return { ok: false, grund: `mode « ${name} » : ${m.grund}` };
      await warten(400);
      const rn = await panelSelect(page, 0, `Nr. ${nr}`);
      if (!rn.ok) {
        return { ok: false, panel: await panelLesen(page),
          grund: `« Nr. ${nr} » absente du selecteur « Rechnung aus dem Ausgang » (mode « ${name} ») : ${rn.grund}` };
      }
      await warten(400);
      return { ok: true, foto, rechnung: rn.gewaehlt, modus: m.text };
    };

    // ---- ① MANUELL (une Baustelle, sans Leistungszeitraum) -------------
    const v1 = await modusVorbereiten("🏗", "Manuell");
    if (!v1.ok) return { statut: "BLOCKED", lu: { ...protokoll, panel: v1.panel }, grund: v1.grund };
    const mNr = { gewaehlt: v1.rechnung };
    // UN TITRE NE DESIGNE PLUS UN KASTEN. Le selecteur du mode Manuell liste UN
    // Kasten PAR LIGNE — `🏗 <titre> · Nr. <n> · N Tage`, l option portant
    // `value={e.bi}` (RechnungAbgleich.jsx l.207-213) — et le plan de la
    // campagne en ouvre un par HOMME (kalender.js l.102-114). Prendre le
    // premier du meme titre, c etait poser la facture sur le Kasten d un autre
    // homme, et declencher le partage pro-rata du n°274. Le lot exige donc le
    // titre ET le numero que ce Kasten porte DEJA : c est le seul de son titre
    // a l afficher.
    const mBst = await panelSelect(page, 1, [titel, `Nr. ${nr}`]);
    if (!mBst.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, panel: await panelLesen(page), kaesten_der_woche: (zaehl.titel || {})[nl(titel)] },
        grund: `le selecteur de Baustelle du mode Manuell n offre aucune ligne portant a la fois « ${titel} » ET « Nr. ${nr} » : ${mBst.grund}. Le lot ne pose PAS la facture sur un autre Kasten du meme titre — la semaine en compte ${(zaehl.titel || {})[nl(titel)] || "?"} (un par homme), et la poser au mauvais declencherait le partage pro-rata (n°274).` };
    }
    await warten(300);
    const panel1 = await panelLesen(page);
    const g1 = await schreibgeste(page, {
      was: "mode Manuell",
      klicken: () => panelAktion(page),
      lesen: () => abgleichLesen(page),
      passt: (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)),
    });
    if (g1.phase === "klick") return { statut: "BLOCKED", lu: { ...protokoll, panel: panel1 }, grund: g1.grund };
    if (!g1.ok) {
      return { statut: "FAIL", lu: { ...protokoll, panel: panel1, knopf: (g1.klick || {}).text, toasts: (g1.antwort || {}).toasts },
        grund: `${g1.grund} (ligne lue : « ${((((g1.wert || {}).zugeordnet) || []).find((z) => nl(z.titel) === nl(titel)) || {}).txt || "aucune"} »)` };
    }
    const a1 = g1.klick;
    const f1 = { sekunden: g1.dauer_s };
    const z1 = (g1.wert.zugeordnet || []).find((z) => nl(z.titel) === nl(titel));

    // ------------------------------------------------------------
    //  LA GUETTE DES FRERES (cf. le long commentaire plus haut).
    //  Le toast du mode Manuell ne porte « → N » que lorsque la propagation
    //  a touche PLUSIEURS Kästen. La fleche et le chiffre sont ecrits hors
    //  tt() : le temoin vaut dans les six langues. On ne conclut rien d un
    //  toast ABSENT — un toast se manque — mais un toast PRESENT qui annonce
    //  plusieurs chantiers est un elargissement, et alors le lot ne rend pas
    //  vert : les freres gardent des hakens RE que rien ne retire et
    //  qu aucun filet ne voit, puisqu ils restent sans numero.
    // ------------------------------------------------------------
    const toasts1 = ((g1.antwort || {}).toasts || []).map((t) => norm(t.text));
    const breit1 = toasts1
      .map((t) => { const m = t.match(/→\s*(\d+)/); return m ? Number(m[1]) : null; })
      .find((x) => x != null && x > 1) || null;
    if (breit1) {
      return { statut: "FAIL", lu: { ...protokoll, panel: panel1, knopf: a1.text, zeile: z1 && z1.txt, toasts: toasts1 },
        grund: `le mode Manuell annonce lui-meme avoir touche ${breit1} chantiers (« ${toasts1.join(" | ")} ») alors qu il ne devait en viser QU UN : « ${titel} · Nr. ${nr} ». La propagation de `
          + `reAufGleicheBaustellen (src/modules/ln/hooks.js, ancre « const reAufGleicheBaustellen ») est donc redevenue vivante, et elle pose des hakens RE sur les Kästen freres — les autres hommes du meme chantier, meme titre et meme A-Nummer ${anr}, ${kaestenTitel == null ? "nombre inconnu" : `${kaestenTitel} Kasten de ce titre`} cette semaine. `
          + `AUCUN filet du lot ne les voit : sans numero, ils restent dans « OHNE RECHNUNG ». A REPRENDRE AU PUPITRE, chantier par chantier : Wochenboard › semaine ${bereit.woche} › les Kästen intitules « ${titel} » › decocher la colonne RE des jours qui n en portaient pas. Le lot n a plus rien ecrit apres ce constat.` };
    }
    schritte.geschwister_wache = { toasts: toasts1, breite: breit1 || 1,
      grund: "le toast du mode Manuell n annonce qu un chantier : la propagation aux Kästen freres n a pas eu lieu" };
    // La ligne ZUGEORDNET etait deja vraie avant le clic : la PREUVE de
    // l ecriture est la ligne neuve du journal.
    const vl1 = await verlaufNeu(page, v1.foto);
    if (!vl1.ok) {
      return { statut: "FAIL", lu: { ...protokoll, panel: panel1, knopf: a1.text, zeile: z1.txt, verlauf: vl1.foto },
        grund: `mode Manuell : ${vl1.grund}. La ligne « ${titel} · ${nr} » se relit, mais elle se relisait deja AVANT le clic (c est elle qui a servi a choisir la cible) : sans ligne au Verlauf, rien ne prouve que « ${a1.text} » ait ecrit quoi que ce soit.` };
    }
    schritte.manuell = { knopf: a1.text, rechnung: mNr.gewaehlt, baustelle: mBst.gewaehlt,
      zeile: z1.txt, re: z1.re, montant_relu: kandidat.betrag == null ? null : hatBetrag(z1.txt, kandidat.betrag),
      verlauf_neu: vl1.neueste, verlauf_zeilen: `${vl1.vorher} → ${vl1.anzahl}`, dauer_s: f1.sekunden };

    // ---- ② PAR A-NUMMER (clef universelle, une seule cible ici) ---------
    const v2 = await modusVorbereiten("🔑", "Nach A-Nummer");
    if (!v2.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: v2.panel }, grund: v2.grund };
    const aNr = await panelSelect(page, 1, anr);
    if (!aNr.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: await panelLesen(page) },
        grund: `l A-Nummer « ${anr} » de « ${titel} » est absente du selecteur du mode A-Nummer : ${aNr.grund}` };
    }
    await warten(600);
    const panel2 = await panelLesen(page);
    const zahl2 = Number(((panel2.aktion || {}).text || "").match(/\((\d+)\)/) ? ((panel2.aktion || {}).text || "").match(/\((\d+)\)/)[1] : NaN);
    if (!(zahl2 === 1) || (panel2.betroffene || []).length !== 1 || !nl((panel2.betroffene || [])[0] || "").includes(nl(titel))) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panel2 },
        grund: `le mode A-Nummer annonce ${panel2.betroffene.length} chantier(s) touche(s) (« ${(panel2.betroffene || []).join(" · ")} », bouton « ${(panel2.aktion || {}).text} ») : le lot ne pose une facture que sur le chantier qui la porte deja, jamais sur un voisin` };
    }
    const g2 = await schreibgeste(page, {
      was: "mode A-Nummer",
      klicken: () => panelAktion(page),
      lesen: () => abgleichLesen(page),
      passt: (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)),
    });
    if (g2.phase === "klick") return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panel2 }, grund: g2.grund };
    if (!g2.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panel2, knopf: (g2.klick || {}).text, toasts: (g2.antwort || {}).toasts },
        grund: g2.grund };
    }
    const a2 = g2.klick;
    const f2 = { sekunden: g2.dauer_s };
    const z2 = (g2.wert.zugeordnet || []).find((z) => nl(z.titel) === nl(titel));
    const vl2 = await verlaufNeu(page, v2.foto);
    if (!vl2.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panel2, knopf: a2.text, zeile: z2.txt, verlauf: vl2.foto },
        grund: `mode A-Nummer : ${vl2.grund}. La ligne « ${titel} · ${nr} » se relisait deja avant le clic : sans ligne au Verlauf, rien ne prouve que « ${a2.text} » ait ecrit.` };
    }
    schritte.anr = { knopf: a2.text, a_nummer: aNr.gewaehlt, betroffene: panel2.betroffene, zeile: z2.txt, re: z2.re,
      verlauf_neu: vl2.neueste, verlauf_zeilen: `${vl2.vorher} → ${vl2.anzahl}`, dauer_s: f2.sekunden };

    // ---- ③ PAR LEISTUNGSZEITRAUM, BORNE A UN SEUL CHANTIER -------------
    //  Le Von/Bis pre-rempli couvre la semaine entiere : sept Baustellen de la
    //  campagne recevraient une facture qui n est pas la leur, et la remise ne
    //  ramenerait que le NUMERO (l audit reecrit, les cloches parties, les
    //  hakens RE poses restent). On cherche donc un JOUR ou l ecran n annonce
    //  qu une seule Baustelle, la notre, et on refuse de cliquer sinon.
    const v3 = await modusVorbereiten("🗓", "Leistungszeitraum");
    if (!v3.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: v3.panel }, grund: v3.grund };
    await warten(400);
    const tage3 = await panelSelectOptionen(page, 1);   // le selecteur « Von »
    if (!tage3.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: await panelLesen(page) },
        grund: `mode Leistungszeitraum : ${tage3.grund} — sans Von/Bis, le lot ne peut pas borner la periode a un seul chantier` };
    }
    let panel3 = null, tag3 = null;
    const versuche3 = [];
    for (const opt of tage3.optionen) {
      const sv = await panelSelectRang(page, 1, opt.i);
      const sb = await panelSelectRang(page, 2, opt.i);
      if (!sv.ok || !sb.ok) { versuche3.push(`${opt.text} : ${(sv.grund || sb.grund)}`); continue; }
      await warten(700);
      const p = await panelLesen(page);
      const ziele = (p.betroffene || []).map((c) => norm(c).replace(/^🏗\s*/, "").split(" · ")[0]);
      versuche3.push(`${opt.text} → ${ziele.length} (${ziele.join(", ") || "aucune"})`);
      if (ziele.length === 1 && nl(ziele[0]) === nl(titel)) { panel3 = p; tag3 = opt; break; }
    }
    if (!tag3) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, versuche: versuche3 },
        grund: `aucun jour de la semaine ${bereit.woche} ne couvre « ${titel} » SEUL : le mode Leistungszeitraum ne pourrait donc se jouer qu en posant ${nr} sur des chantiers voisins de la campagne VT2609 — ce que le lot s interdit (l argent d un chantier ne se deplace pas pour une preuve d ecran). Jours essayes : ${versuche3.join(" | ")}` };
    }
    const cibles3 = [titel];

    // ------------------------------------------------------------
    //  LE FILET : ET SI L ECRAN AVAIT TOUCHE PLUS QU IL N ANNONCAIT ?
    //  Le mode ③ est borne a un seul chantier, annonce avant le clic — mais
    //  une annonce n est pas une garantie. On compare donc la section
    //  ZUGEORDNET d AVANT a celle d APRES et on remet tout chantier dont le
    //  numero a bouge. Deux cas, et le second est celui qu on oublie : un
    //  chantier qui portait UNE AUTRE facture doit la retrouver ; un chantier
    //  qui n en portait AUCUNE (file « OHNE RECHNUNG IM REGISTER ») doit
    //  redevenir vide, sans quoi le lot laisse de l argent sur un chantier qui
    //  n en avait pas. Le retrait passe par la question de la maison.
    //
    //  ET IL SE JOUE SUR TOUTES LES SORTIES QUI SUIVENT LE CLIC. Le premier
    //  ecrit ne le posait qu apres la lecture du Verlauf : un refus de porte,
    //  ou un Verlauf muet, rendait FAIL en LAISSANT la facture sur les voisins
    //  — un rouge honnete, mais un monde casse et un motif qui n en disait
    //  rien. Le filet est donc une fonction, appelee avant chaque return qui
    //  suit le clic du mode ③, et ce qu il n a pas pu remettre est NOMME.
    // ------------------------------------------------------------
    const netzZeitraum = async (nach) => {
      const beruehrt = (nach.zugeordnet || [])
        .filter((z) => nl(z.titel) !== nl(titel))
        .filter((z) => { const alt = vorher.get(nl(z.titel)); return !alt || nl(alt.nr) !== nl(z.nr); })
        .map((z) => z.titel);
      for (const c of beruehrt) {
        const alt = vorher.get(nl(c));
        const jetzt = (nach.zugeordnet || []).find((z) => nl(z.titel) === nl(c));
        if (!jetzt) continue;
        if (alt && nl(jetzt.nr) === nl(alt.nr)) continue;
        if (alt) {
          const rz = await wiederZuordnen(page, c, alt.nr);
          // Le numero SEUL ne remet pas le voisin en etat : « ✕ aufheben »
          // lui avait aussi retire ses hakens RE. Une ligne qui revient en
          // « RE fehlt » (classe `amber`, jamais le mot) reste une dette.
          zurueckgestellt.push({ baustelle: c, zurueck_auf: alt.nr,
            ok: rz.ok && rz.re !== false, re: rz.re,
            wie: rz.ok && rz.re === false
              ? `numero repose, mais la ligne porte « RE fehlt » : les hakens RE ne sont pas revenus (${rz.wie})`
              : (rz.wie || rz.grund) });
          continue;
        }
        // Ce chantier ne portait AUCUNE facture avant le geste : on la retire.
        const k = await zugeordnetAufhebenKlick(page, c);
        if (!k.ok) { zurueckgestellt.push({ baustelle: c, zurueck_auf: "aucune facture", ok: false, wie: k.grund }); continue; }
        const fr = await frageBestaetigen(page, 10, `remise en etat de ${c} (aucune facture avant le geste)`);
        if (!fr.ok) { zurueckgestellt.push({ baustelle: c, zurueck_auf: "aucune facture", ok: false, wie: fr.grund }); continue; }
        const weg = await abwarten(() => abgleichLesen(page),
          (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(c)), FAKT_S);
        zurueckgestellt.push({ baustelle: c, zurueck_auf: "aucune facture (etat d avant : file OHNE RECHNUNG)",
          ok: weg.ok, wie: weg.ok ? "« ✕ aufheben » confirme" : `la ligne « ${c} » se relit encore ${FAKT_S} s apres le retrait confirme` });
      }
      return zurueckgestellt.filter((r) => !r.ok);
    };
    /** Le motif d un rouge qui suit le clic du mode ③ : il dit d abord le
     *  defaut, puis ce que le filet n a PAS pu remettre, nomme. */
    const mitNetz = async (grund, extra = {}) => {
      const nachJetzt = await abgleichLesen(page);
      const offen = await netzZeitraum(nachJetzt);
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt, ...extra },
        grund: offen.length
          ? `${grund} — ET LE MONDE RESTE TOUCHE : ${offen.map((r) => `« ${r.baustelle} » devrait porter ${r.zurueck_auf} (${r.wie})`).join(" | ")}. A REPRENDRE AU PUPITRE : LN-Management › Rechnungen › semaine ${bereit.woche} › la ligne du chantier › « ✕ aufheben », puis le bouton « € » de sa carte pour reposer le numero cite.`
          : `${grund}. Le filet a repasse la section ZUGEORDNET : aucun chantier voisin ne garde ${nr}.` };
    };

    const g3 = await schreibgeste(page, {
      was: "mode Leistungszeitraum",
      klicken: () => panelAktion(page),
      lesen: () => abgleichLesen(page),
      passt: (e) => (e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)),
    });
    if (g3.phase === "klick") return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panel3 }, grund: g3.grund };
    if (g3.phase === "porte") {
      // Un refus de porte n ECRIT normalement rien — mais « normalement » ne
      // se mesure pas : le filet repasse la section avant de rendre le rouge.
      return await mitNetz(g3.grund, { panel: panel3, toasts: (g3.antwort || {}).toasts });
    }
    const a3 = g3.klick;
    const f3 = { sekunden: g3.dauer_s };
    const nach3 = g3.wert || await abgleichLesen(page);
    const gesetzt3 = cibles3.filter((c) => (nach3.zugeordnet || []).some((z) => nl(z.titel) === nl(c) && nl(z.nr) === nl(nr)));
    const vl3 = await verlaufNeu(page, v3.foto);
    if (!vl3.ok) {
      // La lecture du Verlauf a change d onglet : le filet se joue sur celui
      // des Rechnungen, il faut y revenir avant de mesurer quoi que ce soit.
      const heimVl = await zumAbgleich(page, o, g);
      const motif = `mode Leistungszeitraum : ${vl3.grund}. La ligne « ${titel} · ${nr} » se relisait deja avant le clic : sans ligne au Verlauf, rien ne prouve que « ${a3.text} » ait ecrit.`;
      if (!heimVl.ok) {
        return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panel3, knopf: a3.text, verlauf: vl3.foto, zurueckgestellt },
          grund: `${motif} ET LE FILET N A PAS PU S EXECUTER : l onglet Rechnungen ne se rouvre pas (${heimVl.grund}) — si le mode a touche un chantier voisin, il le garde. A VERIFIER AU PUPITRE : LN-Management › Rechnungen › semaine ${bereit.woche} › aucun chantier autre que « ${titel} » ne doit porter ${nr}.` };
      }
      return await mitNetz(motif, { panel: panel3, knopf: a3.text, verlauf: vl3.foto });
    }
    schritte.zeitraum = { knopf: a3.text, zeitraum: `${tag3.text} → ${tag3.text}`,
      angekuendigt: panel3.betroffene, gesetzt: gesetzt3,
      zeilen: (nach3.zugeordnet || []).filter((z) => cibles3.some((c) => nl(c) === nl(z.titel))).map((z) => z.txt),
      verlauf_neu: vl3.neueste, verlauf_zeilen: `${vl3.vorher} → ${vl3.anzahl}`,
      versuche: versuche3, dauer_s: f3.sekunden };

    // La lecture du Verlauf a laisse l ecran sur l onglet ⟲ : le filet et le
    // geste ④ se jouent dans la section ZUGEORDNET, il faut y revenir.
    const heim3 = await zumAbgleich(page, o, g);
    if (!heim3.ok) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte },
        grund: `les trois modes sont poses et relus, mais l onglet Rechnungen ne se rouvre pas pour le geste « ✕ aufheben » : ${heim3.grund}` };
    }

    // ------------------------------------------------------------
    //  LE FILET (defini plus haut, joue aussi sur les rouges qui precedent) :
    //  la section ZUGEORDNET d avant contre celle d apres, et tout chantier
    //  dont le numero a bouge revient a son etat.
    //
    //  IL SE JOUE SUR UNE LECTURE FRAICHE, comme celui des rouges. Il partait
    //  de `nach3`, la photo rendue par `schreibgeste` — or depuis cette photo
    //  il y a eu un aller-retour vers l onglet ⟲ puis le retour ici, et sous
    //  le balayage une ecriture met une a trois minutes a rendre la main. Une
    //  ecriture arrivee pendant ce temps echappait au filet du chemin heureux
    //  alors que celui des rouges (`mitNetz`, qui relit) l aurait vue : le
    //  chemin VERT etait le moins bien garde des deux. On relit donc, sans
    //  recharger, et on garde `nach3` pour dire ce que le clic avait rendu.
    // ------------------------------------------------------------
    const nachFrisch = await abgleichLesen(page);
    const nichtZurueck = await netzZeitraum(nachFrisch);
    if (nichtZurueck.length) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `le mode Leistungszeitraum a pose ${nr} sur ${gesetzt3.length} chantier(s) et ${nichtZurueck.length} n a PAS pu etre remis a son numero d origine : ${nichtZurueck.map((r) => `${r.baustelle} → ${r.zurueck_auf} (${r.wie})`).join(" | ")}` };
    }
    // Meme lecture fraiche pour compter les cibles atteintes : `gesetzt3`
    // vient de la photo du clic, celle-ci de l ecran tel qu il est.
    const gesetztJetzt = cibles3.filter((c) => (nachFrisch.zugeordnet || []).some((z) => nl(z.titel) === nl(c) && nl(z.nr) === nl(nr)));
    schritte.zeitraum.gesetzt_nachgelesen = gesetztJetzt;
    if (gesetztJetzt.length !== cibles3.length) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `le mode Leistungszeitraum annoncait ${cibles3.length} chantier(s) (« ${cibles3.join(" · ")} ») et seuls ${gesetztJetzt.length} portent ${nr} a la relecture qui suit le clic` };
    }

    // ------------------------------------------------------------
    //  ④ ✕ ZUORDNUNG AUFHEBEN — LA PORTE DE RETOUR D ABORD (lecon du 17.09).
    //  Ce geste RETIRE au chantier de travail son numero ET ses hakens RE. Il ne
    //  se joue que si la remise est possible, et la remise passe par le
    //  panneau de choix, dont les options viennent du Rechnungsausgang, comme
    //  le selecteur ① du panneau 🎯 (RechnungAbgleich.jsx, ancres `optionsFor`
    //  et `— Rechnungs-Nr. aus dem Ausgang —`). Les trois `modusVorbereiten`
    //  y ont deja trouve « Nr. <nr> », mais c etait avant trois ecritures et
    //  deux allers-retours d onglet : on le relit ICI, juste avant de defaire.
    // ------------------------------------------------------------
    const tuer4 = await panelSelectOptionen(page, 0);
    if (!(tuer4.ok && (tuer4.optionen || []).some((op) => nl(op.text).includes(nl(`Nr. ${nr}`))))) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, zurueckgestellt,
        selecteur_ausgang: (tuer4.optionen || []).map((op) => op.text).slice(0, 12) },
        grund: `les trois modes sont poses et relus, mais le lot ne joue PAS « ✕ Zuordnung aufheben » : la porte de retour n est plus constatee. Le selecteur ① du panneau 🎯 — le Rechnungsausgang, d ou le panneau de choix tire ses options — n offre pas « Nr. ${nr} » (${tuer4.ok ? `${(tuer4.optionen || []).length} option(s) lues` : tuer4.grund}). Retirer sans pouvoir reposer laisserait « ${titel} » sans sa facture et sans ses hakens RE, et son erloes hors de sa rentabilite. PRECONDITION MANQUANTE : la ligne « ${nr} » presente au Rechnungsausgang de la semaine ${bereit.woche}.` };
    }

    let auf = null, frage = null;
    const g4 = await schreibgeste(page, {
      was: `« ✕ Zuordnung aufheben » sur « ${titel} »`,
      klicken: async () => {
        auf = await zugeordnetAufhebenKlick(page, titel);
        if (!auf.ok) return { ok: false, grund: `bouton indisponible sur la ligne : ${auf.grund}` };
        frage = await frageBestaetigen(page, 10, `retrait de la Zuordnung de ${titel}`);
        if (!frage.ok) return { ok: false, grund: `la question de la maison ne s est pas laissee confirmer : ${frage.grund}` };
        frage = frage.frage;
        return { ok: true, text: auf.text };
      },
      lesen: () => abgleichLesen(page),
      passt: (e) => !(e.zugeordnet || []).some((z) => nl(z.titel) === nl(titel) && nl(z.nr) === nl(nr)),
    });
    if (g4.phase === "klick") {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, zurueckgestellt }, grund: g4.grund };
    }
    if (!g4.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt, frage, toasts: (g4.antwort || {}).toasts },
        grund: `${g4.grund} — « ${titel} · ${nr} » se relit ENCORE dans ZUGEORDNET` };
    }
    const f4 = { sekunden: g4.dauer_s };
    schritte.aufheben = { knopf: auf.text, frage: frage.titel, frage_text: frage.text,
      frage_details: frage.details, bestaetigt_mit: frage.okText, dauer_s: f4.sekunden };

    // Remise du chantier de travail.
    const rzEnd = await wiederZuordnen(page, titel, nr);
    zurueckgestellt.push({ baustelle: titel, zurueck_auf: nr, ok: rzEnd.ok, re: rzEnd.re, wie: rzEnd.wie || rzEnd.grund });
    if (!rzEnd.ok) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `les quatre gestes sont poses et relus, mais « ${titel} » n a PAS pu retrouver sa facture ${nr} : ${rzEnd.grund}. Le chantier reste SANS Rechnung et sans ses hakens RE — son erloes ne compte plus dans sa rentabilite. A REPRENDRE AU PUPITRE : LN-Management › onglet Rechnungen › semaine ${bereit.woche} › la carte de « ${titel} » (file manuelle, ou la section OHNE RECHNUNG) › le bouton qui commence par « € » › l option « Nr. ${nr} » › « Zuordnen & RE setzen ».` };
    }
    // LE NUMERO SEUL N EST PAS LE MONDE D AVANT. Le geste ④ retire la Nr ET
    // les hakens RE des jours (la boite de la maison le dit mot pour mot). Une
    // ligne qui revient en « RE fehlt » — lu a la classe `amber`, jamais au
    // mot — laisse l erloes hors de la rentabilite du chantier : le lot ne
    // rend pas vert sur une remise en etat a moitie faite.
    if (rzEnd.re === false) {
      return { statut: "FAIL", lu: { ...protokoll, schritte, zurueckgestellt },
        grund: `les quatre gestes sont poses et relus, et « ${titel} » a bien retrouve sa facture ${nr} — mais sa ligne porte la pastille « RE fehlt » : les hakens RE que « ✕ Zuordnung aufheben » avait retires ne sont PAS revenus (${rzEnd.wie}). L erloes du chantier ne compte plus dans sa rentabilite tant que les jours ne sont pas coches. A REPRENDRE AU PUPITRE : LN-Management › onglet Rechnungen › semaine ${bereit.woche} › la ligne « ${titel} » de la section ZUGEORDNET › « ✕ aufheben » › puis, sur sa carte, le bouton qui commence par « € » › l option « Nr. ${nr} » › « Zuordnen & RE setzen », qui repose la Nr ET les hakens.` };
    }

    return { statut: "PASS", lu: {
      ...protokoll,
      baustelle: titel, rechnung: nr, a_nummer: anr,
      schritte,
      zurueckgestellt,
      // LE WELTNOTIZ NE PROMET QUE CE QUI A ETE MESURE. « AUCUN chantier
      // voisin n a ete touche » etait une affirmation, pas une mesure : le
      // filet ne regarde que la section ZUGEORDNET, et un Kasten frere qui
      // recevrait des hakens RE sans numero resterait en « OHNE RECHNUNG »,
      // donc invisible pour lui. On dit donc ce qui a ete regarde, et par
      // quel temoin — la guette des toasts du mode ① pour les freres, le
      // filet pour les numeros des voisins.
      weltnotiz: `le chantier de travail retrouve son etat : « ${titel} » porte de nouveau ${nr} avec son haken RE (${rzEnd.wie}). CE QUI A ETE MESURE, et rien de plus : ① les trois modes ont ete joues sur le seul chantier qui portait deja cette facture — le mode A-Nummer n a ete clique que parce que l ecran annoncait « 1 Baustelle », le mode Leistungszeitraum borne au ${tag3.text} pour la meme raison ; ② le filet a compare la section ZUGEORDNET d avant et d apres sur une lecture FRAICHE — ${zurueckgestellt.length ? `${zurueckgestellt.length} chantier(s) remis` : "aucun voisin n a change de numero"} ; ③ le toast du mode Manuell n a annonce qu un chantier, ce qui exclut l elargissement aux Kästen freres (meme titre, meme A-Nummer ${anr} : la semaine en compte ${kaestenTitel == null ? "un nombre inconnu" : kaestenTitel} de ce titre et ${kaestenAnr == null ? "un nombre inconnu" : kaestenAnr} de cette A-Nummer). CE QUE LE LOT NE SAIT PAS DIRE : un haken RE pose sur un Kasten frere SANS numero resterait dans la file « OHNE RECHNUNG », que le filet ne lit pas — seul le toast l aurait dit. Deux nuances restent, et elles ne s effacent pas : le sidecar d audit de « ${titel} » est reecrit « manuell » avec l acteur de la sonde (src/modules/ln/rechnungRepository.js, ancre « async bestaetigen( »), et la remise passe par « Zuordnen & RE setzen », qui pose le haken RE sur TOUS les jours du Kasten (src/modules/ln/hooks.js, ancre « const setRechnung »), la ou le Leistungszeitraum ne l avait pose que sur les jours couverts — le chantier peut donc ressortir avec un RE de plus qu avant, jamais avec un de moins.`,
    } };
  },

  // ------------------------------------------------------------
  //  S170 · Tankbelege › Zuordnen (manuell / Zeitraum / A-Nr), freigeben /
  //         verwerfen, löschen
  //
  //  LE LOT FABRIQUE SA PROPRE PIECE, ET NE TOUCHE AUCUNE PIECE DU MONDE.
  //  Le profil lnb ne depose pas de Tankbeleg depuis le LN-Management (il
  //  arrive du Kraftstoff), mais il le peut depuis le Baustellen-Postfach
  //  (DARF_TANK porte « lnb »). On y cree donc un Tankbeleg a 0,07 € — assez
  //  petit pour ne rien dire de faux sur la rentabilite d un chantier, assez
  //  singulier pour rester reconnaissable — et c est sur LUI que les gestes se
  //  jouent, avant qu il reparte a la corbeille.
  //
  //  L ENCHAINEMENT SUIT LA VIE DE LA PIECE :
  //    a. creee au Postfach, donc DEJA rattachee (Zeitraum d un jour) ;
  //    b. « ✕ Zuordnung aufheben » sur sa ligne : elle tombe dans
  //       « TANKBELEGE OHNE KASTEN » (⛽) — c est la premiere preuve ;
  //    c. « 🛠 Ein Kasten » + note : la ligne porte « 🛠 <Baustelle> » et la
  //       note « … manuell » ;
  //    d. « 🗓 Leistungszeitraum » : la note devient « … zeitraum » ;
  //    e. « 🔑 Nach A-Nummer » : la note devient « … anr » ;
  //    f. retrait final, puis retour de la piece a la corbeille par le 🗑 du
  //       dossier.
  //
  //  APRES LE PREMIER RETRAIT, LA PIECE N A PLUS DE NOM. `tankbelegAufheben`
  //  efface le rec de Zuordnung, et la note vit sur ce rec : la carte « ohne
  //  Kasten » ne rend d ailleurs sa note que `b.zugeordnet && b.note`. Les
  //  quatre reperages par la note ne pouvaient donc QUE rendre FAIL. La piece
  //  se reconnait desormais a son montant ; la note reste la PREUVE qu un mode
  //  a ecrit (chaque mode pose la sienne, et le verdict l exige).
  //
  //  LE PAS « … zeitraum » N EST PAS UN PAS DE PLUS, C EST UN AUTRE FAIT. Se
  //  contenter de « la piece est dans au moins un Kasten » apres le mode ③
  //  revient a relire une phrase deja vraie depuis le mode ② : c est la NOTE
  //  neuve qu il faut exiger, et un mode « plusieurs Kästen » qui n en annonce
  //  qu un ne prouve pas ce que la fiche promet — le lot rend alors BLOCKED.
  //
  //  TROIS PORTES DE LA FICHE NE SE JOUENT PAS, ET LE VERDICT LES NOMME (voir
  //  l en-tete du fichier) : `freigeben` et `verwerfen` n ont ni producteur ni
  //  bouton ; « 🗑 Datei löschen » est offert mais rendrait la piece d essai
  //  injoignable — plus de fichier, donc plus de carte au LN-Management ; plus
  //  de Zuordnung, donc plus de ligne au dossier — et le lot ne pourrait plus
  //  la retirer. L ancre rend donc BLOCKED en le disant, avec les quatre
  //  gestes joues et relus dans `lu`.
  // ------------------------------------------------------------
  "lnb-tankbeleg": async (page, o, g) => {
    markeSetzen("lnb-tankbeleg", g);
    // 24.09.2026 — LA FENETRE (section 7) : « freigeben », « verwerfen » (sur
    // une proposition machine, offerte ou fabriquee ⓐ-ⓓ) et « 🗑 Datei
    // löschen » sur la piece d essai ne se jouent que la. Garde AVANT tout clic.
    const fenster = fensterLnb(page);
    if (fenster.armiert && !fenster.ok) {
      return { statut: "BLOCKED", lu: { fenster }, grund: `sequence finale demandee, mais la fenetre n est pas ouverte pour cette page : ${fenster.grund}. Rien n a ete touche` };
    }
    const neu = await tankbelegAnlegen(page, o, g, "TB");
    if (!neu.ok) return { statut: "BLOCKED", grund: `impossible de fabriquer le Tankbeleg d essai au Baustellen-Postfach : ${neu.grund}` };
    const note = neu.notiz;
    const stueck = { notiz: note, baustelle: neu.baustelle, kastenWert: neu.kastenWert };
    const such = { muster: TB_BETRAG_MUSTER };
    const schritte = { vorbedingung: neu.ausTourVorher
      // REJOUER NE DUPLIQUE PAS : la piece du tour precedent est RELUE, pas
      // doublee, et le verdict le dit au lieu de faire comme si de rien n etait.
      ? `${neu.wie} — aucune seconde piece n a ete deposee`
      : `Tankbeleg d essai cree au Baustellen-Postfach de « ${neu.baustelle} » (${eur(0.07)}, note « ${note} », ${neu.ziele} cible(s)) : ${neu.zeile}`,
      aus_tour_vorher: !!neu.ausTourVorher };
    /** Quoi qu il arrive ensuite, la piece d essai repart — et si elle ne
     *  repart pas, le rapport NOMME le debris au lieu de dire « retiree ». */
    const schluss = async (statut, grund, extra = {}) => {
      // Dans la fenetre, apres « 🗑 Datei löschen », la piece n a plus de porte
      // d ecran : c est la restauration de la photo A qui la retire.
      const putz = stueck.fensterWeg
        ? { ok: true, wie: "fichier retire par « 🗑 Datei löschen » dans la fenetre ; le Beleg sans fichier reste dans state:fuelreq jusqu a la restauration de la photo A, qui le retire" }
        : await tankbelegAufraeumen(page, o, g, stueck);
      const lu = { ...schritte, ...extra,
        aufgeraeumt: putz.ok ? (putz.wie || "retiree") : `NON RETIREE : ${putz.grund}` };
      if (putz.ok) return { statut, grund, lu };
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund || "les gestes de l ancre sont poses et relus"} — ET la piece d essai n a PAS ete retiree : ${putz.grund}` };
    };

    const ecran = await zumLnManagement(page, o);
    if (!ecran.ok) return schluss("BLOCKED", ecran.grund);
    const w = await wocheWaehlen(page, tagVon(g));
    if (!w.ok) return schluss("BLOCKED", w.grund);
    const r = await reiter(page, "tankbeleg");
    if (!r.ok) return schluss("BLOCKED", r.grund);
    schritte.woche = w.woche;

    const av = await tankbelegeLesen(page);
    schritte.kpi_vorher = av.kpi;
    const imKasten = (av.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z)));
    const ohne = (av.ohneKasten || []).some((c) => istTestBeleg(c.txt));
    if (!imKasten && !ohne) {
      return schluss("BLOCKED",
        `le Tankbeleg d essai « ${note} » a ete relu au Postfach mais l onglet Tankbelege de la semaine ${w.woche} ne le montre ni dans « ohne Kasten » ni « pro Baustellenkasten »`,
        { onglet: { ohneKasten: (av.ohneKasten || []).length, proKasten: (av.proKasten || []).map((x) => x.baustelle) } });
    }
    // LE MONTANT DOIT DESIGNER UNE SEULE PIECE. S il en designe deux, un lauf
    // precedent a laisse un debris : le lot ne devine pas laquelle est la
    // sienne, il le dit (et nomme ce qu il a vu).
    // (Une piece RATTACHEE a plusieurs Kästen a une ligne par Kasten : les
    //  groupes ne se comptent donc pas, seule leur presence compte.)
    const gleicheKarten = (av.ohneKasten || []).filter((c) => istTestBeleg(c.txt)).map((c) => c.txt);
    const gleicheZeilen = [...new Set((av.proKasten || []).flatMap((grp) => grp.zeilen).filter((z) => istTestBeleg(z)))];
    if (gleicheKarten.length > 1 || (gleicheKarten.length >= 1 && gleicheZeilen.length >= 1)) {
      return schluss("BLOCKED",
        `l onglet Tankbelege montre plus d une piece a ${eur(0.07)} : le lot ne devine pas laquelle est la sienne. Un lauf precedent a laisse un debris — a reprendre au pupitre (Kraftstoff › Belege).`,
        { gefunden: { ohne_kasten: gleicheKarten, pro_kasten: gleicheZeilen } });
    }

    // ---- b. ✕ Zuordnung aufheben (depuis la ligne « pro Kasten ») -------
    if (imKasten) {
      let frageB = null;
      // LA NOTE EST MORTE AVEC LA ZUORDNUNG : la carte se cherche au montant.
      const gB = await schreibgeste(page, {
        was: `« ✕ Zuordnung aufheben » sur la ligne du Tankbeleg d essai (${eur(0.07)})`,
        klicken: async () => {
          const k = await tbZeileKnopf(page, such, "✕");
          if (!k.ok) return { ok: false, grund: `bouton indisponible sur la ligne : ${k.grund}` };
          const fr = await frageBestaetigen(page, 10, "retrait de la Zuordnung du Tankbeleg d essai");
          if (!fr.ok) return { ok: false, grund: `la question de la maison ne s est pas laissee confirmer : ${fr.grund}` };
          frageB = fr.frage;
          return { ok: true, text: k.text };
        },
        lesen: () => tankbelegeLesen(page),
        passt: (t) => (t.ohneKasten || []).some((c) => istTestBeleg(c.txt)),
      });
      if (gB.phase === "klick") return schluss("BLOCKED", gB.grund);
      if (!gB.ok) {
        return schluss("FAIL", `${gB.grund} — la piece n apparait pas dans « TANKBELEGE OHNE KASTEN »`,
          { frage: frageB, toasts: (gB.antwort || {}).toasts });
      }
      const karteWeg = (gB.wert.ohneKasten || []).find((c) => istTestBeleg(c.txt)) || {};
      schritte.aufheben = { knopf: gB.klick.text, frage: frageB && frageB.titel, frage_details: frageB && frageB.details,
        bestaetigt_mit: frageB && frageB.okText, karte: karteWeg.txt,
        notiz_weg: !nl(karteWeg.txt || "").includes(nl(note)), dauer_s: gB.dauer_s };
    } else {
      schritte.aufheben = { uebersprungen: "la piece etait deja « ohne Kasten » a l arrivee sur l onglet" };
    }

    // Les Kästen offerts par la fiche (ceux de la semaine affichee).
    const karteJetzt = (await tankbelegeLesen(page)).ohneKasten.find((c) => istTestBeleg(c.txt));
    if (!karteJetzt) return schluss("FAIL", `la carte du Tankbeleg d essai (${eur(0.07)}) a disparu de « ohne Kasten » avant la Zuordnung`);
    schritte.knopfe_der_karte = karteJetzt.knopfe;
    // La fiche annonce-t-elle une liberation a donner ? (cf. en-tete, ①②)
    //
    //  ATTENTION : CETTE LIGNE EST UN INDICE, JAMAIS UN VERDICT. Les libelles
    //  de l app passent tous par tt() (src/legacy/App.jsx, ancre
    //  `const toastText`, et src/i18n.auto.js pour les cinq autres langues) :
    //  sous un compte turc ou polonais, « freigeb »/« verwerf » ne sortiraient
    //  pas, et une absence lue ainsi ne prouverait rien. La preuve du BLOCKED
    //  de l ancre est ailleurs, et elle est structurelle : un grep de
    //  `tankbelegZuordnungFreigeben` sur src/ ne rend que
    //  src/modules/ln/managementRepository.js, son test unitaire et
    //  src/diagnose/gate-sweep.json — AUCUN composant ne l appelle. C est ce
    //  grep qui est cite dans le motif ; ce champ-ci n est RENDU que pour
    //  montrer ce que la carte offrait au moment du passage.
    schritte.freigabe_knopf_indiz = (karteJetzt.knopfe || []).find((t) => /freigeb|verwerf/i.test(t)) || null;
    schritte.karte_knopfe = karteJetzt.knopfe || [];

    // ---- c. 🛠 Ein Kasten (manuell) -------------------------------------
    const oeff1 = await tbKarteKnopf(page, such, karteJetzt.zugeordnet ? "✎" : "🛠");
    if (!oeff1.ok) return schluss("BLOCKED", `la fiche de Zuordnung ne s ouvre pas : ${oeff1.grund}`);
    await warten(600);
    const m1 = await tbFicheGeste(page, "modus", "🛠");
    if (!m1.ok) return schluss("BLOCKED", `mode « Ein Kasten » : ${m1.grund}`);
    await warten(400);
    // LE KASTEN SE CHOISIT PAR SA CLE. La fiche rend `<option value={k.key}>
    // {k.title}</option>` (LnManagementView.jsx l.1301-1304) : deux Kästen du
    // meme titre — un par homme (kalender.js l.102-114) — ne se distinguent que
    // par elle, et c est la MEME cle que celle du dossier du Postfach
    // (management.js l.669 = dateien/logic.js l.164). Viser le titre remettait
    // la piece chez un autre homme, et le menage ne la retrouvait plus.
    const ziel1 = await tbFicheGeste(page, "select", { idx: 0, wert: neu.kastenWert, teil: neu.baustelle });
    if (!ziel1.ok) return schluss("BLOCKED", `le Baustellenkasten « ${neu.baustelle} » (cle « ${neu.kastenWert} ») n est pas offert par la fiche : ${ziel1.grund}`);
    if (neu.kastenWert && !ziel1.perWert) {
      return schluss("BLOCKED", `la fiche n offre pas le Kasten d essai par sa cle « ${neu.kastenWert} » (option retenue par defaut : « ${ziel1.gewaehlt} ») : le lot ne rattache pas sa piece au Kasten d un autre homme du meme titre — elle ne reparaitrait pas dans le dossier ou elle a ete posee, et le menage ne pourrait plus la retirer`);
    }
    await tbFicheGeste(page, "notiz", `${note} manuell`);
    await warten(300);
    const fiche1 = await tbFicheLesen(page);
    const c1 = await schreibgeste(page, {
      was: "mode « Ein Kasten » de la fiche de Zuordnung",
      klicken: () => tbFicheGeste(page, "senden"),
      lesen: () => tankbelegeLesen(page),
      passt: (t) => (t.proKasten || []).some((grp) => nl(grp.baustelle).includes(nl(neu.baustelle))
        && grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${note} manuell`)))),
    });
    if (c1.phase === "klick") return schluss("BLOCKED", c1.grund, { fiche: fiche1 });
    if (!c1.ok) {
      return schluss("FAIL", `${c1.grund} — la piece ne se relit pas sous « 🛠 ${neu.baustelle} » avec sa note « ${note} manuell »`,
        { fiche: fiche1, toasts: (c1.antwort || {}).toasts });
    }
    const s1 = c1.klick;
    const grp1 = c1.wert.proKasten.find((grp) => nl(grp.baustelle).includes(nl(neu.baustelle)));
    schritte.manuell = { knopf: s1.text, kasten: ziel1.gewaehlt, kasten_cle: neu.kastenWert, notiz: `${note} manuell`,
      zeile: grp1.zeilen.find((z) => istTestBeleg(z)), dauer_s: c1.dauer_s };

    // ---- d. 🗓 Leistungszeitraum ----------------------------------------
    //  CE QUI SE MESURE ICI EST LA NOTE, PAS LA PRESENCE. « la piece est dans
    //  au moins un Kasten » est vrai depuis le pas c : la condition serait
    //  remplie a la premiere lecture, `dauer_s: 0`, sans qu aucune ecriture
    //  n ait eu lieu. Seule la note « … zeitraum » est posee par CE geste.
    //  Et un mode « plusieurs Kästen » qui n en annonce qu un ne prouve pas ce
    //  que la fiche promet : le lot rend alors BLOCKED en le nommant.
    const oeff2 = await tbZeileKnopf(page, such, "✎");
    if (!oeff2.ok) return schluss("BLOCKED", `« ✎ ändern » indisponible sur la ligne du Tankbeleg d essai : ${oeff2.grund}`);
    await warten(600);
    const m2 = await tbFicheGeste(page, "modus", "🗓");
    if (!m2.ok) return schluss("BLOCKED", `mode « Leistungszeitraum » : ${m2.grund}`);
    await warten(700);
    // 01.10.2026 (clause 310, PLAN-42 fiche 14) : LE VON/BIS BORNE AUX BOXES DU
    // LOT. Le pre-rempli couvre la semaine entiere (« Mo 05.10.26 » a « So
    // 11.10.26 ») : le 01.10 la porte a reparti le recu d essai sur 43
    // chantiers de la campagne (« Tankbeleg per Zeitraum → 43 Baustellen ✓ »),
    // puis l ecran ne l a pas relu en 90 s. On cherche une periode dont TOUS
    // les Kästen annonces (pastilles `.wchip.blue`, LnManagementView.jsx,
    // `kaestenImZeitraum`) sont des boxes du lot : la famille lnb
    // (`istLnbKasten`, semoir lnb-boxen) ou le Kasten de la piece d essai. Au
    // moins deux, puisque la fiche promet « plusieurs Kästen ». Sinon rien
    // n est clique.
    const zr = await tbZeitraumWaehlen(page, neu.baustelle);
    schritte.zeitraum_wahl = zr.lu;
    if (!zr.ok) return schluss("BLOCKED", `mode « Leistungszeitraum » : ${zr.grund}`, { zeitraum_wahl: zr.lu });
    const fiche2 = await tbFicheLesen(page);
    if (!fiche2.da || !(fiche2.betroffene || []).length) {
      return schluss("BLOCKED", `le mode Leistungszeitraum de la fiche n annonce aucun Kasten pour le Von/Bis pre-rempli : rien ne serait ecrit (src/modules/ln/components/LnManagementView.jsx, la fiche de Zuordnung d un Tankbeleg et son compte de Kästen vises)`, { fiche: fiche2 });
    }
    if (!(fiche2.betroffene || []).every((c) => tbKastenDesLots(c, neu.baustelle))) {
      return schluss("BLOCKED", `la periode choisie annonce, au moment de cliquer, un Kasten qui n est pas du lot (« ${(fiche2.betroffene || []).join(" · ")} ») : rien n est clique`, { fiche: fiche2 });
    }
    if ((fiche2.betroffene || []).length < 2) {
      return schluss("BLOCKED",
        `le mode Leistungszeitraum n annonce qu UN Kasten (« ${(fiche2.betroffene || []).join(" · ")} ») pour le Von/Bis pre-rempli : le joue ne dirait rien de plus que le mode « Ein Kasten » deja pose, et la fiche promet « plusieurs Kästen » (Wortlaut §131). Il manque une semaine ou au moins deux chantiers sont actifs sur la periode.`,
        { fiche: fiche2 });
    }
    await tbFicheGeste(page, "notiz", `${note} zeitraum`);
    const c2 = await schreibgeste(page, {
      was: "mode « Leistungszeitraum » de la fiche de Zuordnung",
      klicken: () => tbFicheGeste(page, "senden"),
      lesen: () => tankbelegeLesen(page),
      passt: (t) => (t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${note} zeitraum`)))),
    });
    if (c2.phase === "klick") return schluss("BLOCKED", c2.grund, { fiche: fiche2 });
    const nach2 = c2.wert || await tankbelegeLesen(page);
    const gruppen2 = (nach2.proKasten || []).filter((grp) => grp.zeilen.some((z) => istTestBeleg(z)));
    const zeile2 = gruppen2.flatMap((x) => x.zeilen).find((z) => istTestBeleg(z));
    if (!c2.ok) {
      return schluss("FAIL",
        `${c2.grund} — aucune ligne du Tankbeleg d essai ne relit sa nouvelle note « ${note} zeitraum » (lue : « ${zeile2 || "aucune"} », ${gruppen2.length} Kasten/Kästen)`,
        { fiche: fiche2, toasts: (c2.antwort || {}).toasts });
    }
    const s2 = c2.klick;
    schritte.zeitraum = { knopf: s2.text, angekuendigt: fiche2.betroffene, kaesten: gruppen2.map((x) => x.baustelle),
      notiz: `${note} zeitraum`, zeile: zeile2, dauer_s: c2.dauer_s };

    // ---- e. 🔑 Nach A-Nummer --------------------------------------------
    const oeff3 = await tbZeileKnopf(page, such, "✎");
    if (!oeff3.ok) return schluss("BLOCKED", `« ✎ ändern » indisponible avant le mode A-Nummer : ${oeff3.grund}`);
    await warten(600);
    const m3 = await tbFicheGeste(page, "modus", "🔑");
    if (!m3.ok) return schluss("BLOCKED", `mode « Nach A-Nummer » : ${m3.grund}`);
    await warten(700);
    let fiche3 = await tbFicheLesen(page);
    // Choisir une A-Nummer : celle du chantier d essai si elle est offerte.
    const weltKey = (DATENSATZ.baustellen || []).find((b) => nl(baustelleName(b.key)) === nl(neu.baustelle));
    const anrWunsch = weltKey ? ANR_VON_BAUSTELLE[weltKey.key] : null;
    let anrGewaehlt = null;
    if (anrWunsch) {
      const a = await tbFicheGeste(page, "select", { idx: 0, teil: anrWunsch });
      if (a.ok) anrGewaehlt = a.gewaehlt;
    }
    if (!anrGewaehlt) {
      const a = await tbFicheGeste(page, "select", { idx: 0, teil: "A-" });
      if (!a.ok) {
        return schluss("BLOCKED", `le mode A-Nummer n offre aucune A-Nummer a choisir (${a.grund})`, { fiche: fiche3 });
      }
      anrGewaehlt = a.gewaehlt;
    }
    await warten(700);
    fiche3 = await tbFicheLesen(page);
    if (!(fiche3.betroffene || []).length) {
      return schluss("BLOCKED", `le mode A-Nummer annonce « ${(fiche3.betroffene || []).join(" · ") || "aucune Baustelle"} » pour « ${anrGewaehlt} » : rien ne serait ecrit`, { fiche: fiche3 });
    }
    await tbFicheGeste(page, "notiz", `${note} anr`);
    const c3 = await schreibgeste(page, {
      was: "mode « Nach A-Nummer » de la fiche de Zuordnung",
      klicken: () => tbFicheGeste(page, "senden"),
      lesen: () => tankbelegeLesen(page),
      passt: (t) => (t.proKasten || []).some((grp) => grp.zeilen.some((z) => istTestBeleg(z) && nl(z).includes(nl(`${note} anr`))))
        || (t.ohneKasten || []).some((c) => istTestBeleg(c.txt) && nl(c.txt).includes(nl(`${note} anr`))),
    });
    if (c3.phase === "klick") return schluss("BLOCKED", c3.grund, { fiche: fiche3 });
    const nach3 = c3.wert || await tankbelegeLesen(page);
    const gruppen3 = (nach3.proKasten || []).filter((grp) => grp.zeilen.some((z) => istTestBeleg(z)));
    const zeile3 = gruppen3.flatMap((x) => x.zeilen).find((z) => istTestBeleg(z));
    if (!c3.ok || !zeile3 || !nl(zeile3).includes(nl(`${note} anr`))) {
      return schluss("FAIL", `${c3.ok ? `mode « Nach A-Nummer » : « ${(c3.klick || {}).text} » clique` : c3.grund} — la ligne du Tankbeleg d essai ne relit pas sa nouvelle note « ${note} anr » (lue : « ${zeile3 || "aucune"} »)`,
        { fiche: fiche3, toasts: (c3.antwort || {}).toasts });
    }
    const s3 = c3.klick;
    schritte.anr = { knopf: s3.text, a_nummer: anrGewaehlt, angekuendigt: fiche3.betroffene,
      kaesten: gruppen3.map((x) => x.baustelle), zeile: zeile3, dauer_s: c3.dauer_s };

    // ---- f. retrait final -----------------------------------------------
    let frage4 = null;
    const g5 = await schreibgeste(page, {
      was: `retrait final « ✕ aufheben » du Tankbeleg d essai (${eur(0.07)})`,
      klicken: async () => {
        const k4 = await tbZeileKnopf(page, such, "✕");
        if (!k4.ok) return { ok: false, grund: `bouton indisponible : ${k4.grund}` };
        const fr = await frageBestaetigen(page, 10, "retrait final du Tankbeleg d essai");
        if (!fr.ok) return { ok: false, grund: `la question du retrait ne s est pas laissee confirmer : ${fr.grund}` };
        frage4 = fr.frage;
        return { ok: true, text: k4.text };
      },
      lesen: () => tankbelegeLesen(page),
      passt: (t) => (t.ohneKasten || []).some((c) => istTestBeleg(c.txt)),
    });
    if (g5.phase === "klick") return schluss("BLOCKED", g5.grund);
    if (!g5.ok) return schluss("FAIL", `${g5.grund} — la piece n apparait pas dans « TANKBELEGE OHNE KASTEN »`, { toasts: (g5.antwort || {}).toasts });
    schritte.retrait_final = { knopf: g5.klick.text, frage: frage4 && frage4.titel, dauer_s: g5.dauer_s };

    // ---- g. LA FENETRE : freigeben, verwerfen, puis 🗑 Datei löschen ------
    if (fenster.ok) {
      schritte.fenster = { host: fenster.host, photo: fenster.photo };
      const fv = await tbFreigebenVerwerfen(page, o, g);
      schritte.freigeben_verwerfen = fv;
      if (!fv.ok) return schluss(fv.statut || "BLOCKED", `quatre gestes poses et relus, mais dans la fenetre : ${fv.grund}`);
      const zur = await zumTankbelegReiter(page, o, g);
      if (!zur.ok) return schluss("BLOCKED", `« freigeben » et « verwerfen » sont poses et relus, mais l onglet Tankbelege ne se rouvre pas pour « 🗑 Datei löschen » : ${zur.grund}`);
      const del = await tbDateiLoeschenFenster(page, such);
      schritte.datei_loeschen = { gespielt: del.ok, ...del };
      if (!del.ok) return schluss(del.statut || "BLOCKED", `six gestes poses et relus, mais « 🗑 Datei löschen » : ${del.grund}`);
      stueck.fensterWeg = true;
      await schreibungenAbwarten(page, 60);
      return schluss("PASS", undefined, {
        rueckweg: "la proposition liberee, celle ecartee, le Beleg de la campagne dont la Zuordnung a ete levee puis reproposee et le Beleg d essai sans fichier vivent jusqu a la restauration de la photo A (state:tankbelegzuordnung, state:fuelreq, state:eventlog, state:notifv2 : BACKUP_KEYS), qui les rend",
      });
    }

    // ---- « 🗑 Datei löschen » : offert, et pourtant NON JOUE --------------
    //  Le bouton existe sur la carte (LnManagementView.jsx l.1320) et le lot
    //  pourrait le cliquer : c est sa propre piece. Mais `tankbelegDateien`
    //  ne garde que les Belege portant un fichier (management.js l.828) et le
    //  dossier ne liste que ceux qui ont une Zuordnung (logic.js l.244-248) —
    //  la piece n aurait plus AUCUNE porte d ecran, et resterait pour toujours
    //  dans `state:fuelreq`, une de plus a chaque rejeu. Le lot refuse : une
    //  couverture d ecran ne vaut pas un debris dans le monde joue.
    const delKnopf = (await tankbelegeLesen(page)).ohneKasten.find((c) => istTestBeleg(c.txt));
    schritte.datei_loeschen = {
      gespielt: false,
      knopf_am_bildschirm: (delKnopf && (delKnopf.knopfe || []).find((t) => t.startsWith("🗑"))) || null,
      grund: "joue sur la piece d essai, « 🗑 Datei löschen » la rendrait injoignable (sans fichier elle quitte la liste du LN-Management, sans Zuordnung elle a deja quitte le dossier) : le lot ne pourrait plus la retirer et laisserait un Beleg orphelin dans state:fuelreq a chaque rejeu. Le retrait complet par le 🗑 du dossier appelle la MEME porte tankbelegDateiLoeschen en deuxieme maillon (BaustellenPostfach.jsx, chercher tankbelegDateiLoeschen), mais lui laisse la maison propre.",
    };

    // Le Verlauf du LN-Management doit porter la trace des gestes poses.
    const v = await reiter(page, "verlauf");
    if (v.ok) {
      schritte.verlauf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⟲");
        if (!sec) return null;
        return [...sec.querySelectorAll(".ln-verlauf > *")].slice(0, 6).map((x) => n(x.innerText).slice(0, 160));
      });
    }

    await schreibungenAbwarten(page, 60);
    return schluss("BLOCKED",
      `quatre gestes de la fiche sont poses et relus (aufheben, Ein Kasten, Leistungszeitraum, Nach A-Nummer, chacun sur sa propre marque) ; TROIS ne se jouent pas HORS de la fenetre de la sequence finale, et l ancre ne se declare donc pas verte en tour ordinaire. ① « ✓ freigeben » et ② « ✕ verwerfen » (LnManagementView.jsx, « b.vorschlagOffen && darfFreigeben », depuis e95109a4) ne s offrent que sur une proposition MACHINE, que seule « belegPruefen » ecrit (src/modules/kraftstoff/repository.js, ancre « async function belegAutoZuordnen ») sur un Beleg sans Zuordnung : la faire naitre leve la Zuordnung d un Beleg de la campagne et rouvre sa Prüfung. ③ « 🗑 Datei löschen » rendrait la piece d essai injoignable. Les trois se jouent dans la fenetre (docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/lnb.json, compte chefin, JOSAN_V10_SCHLUSSSEQUENZ=spielen), ou la restauration de la photo A est le retour.`,
      {
        freigeben_verwerfen: {
          // 24.09.2026 : les deux boutons existent depuis e95109a4, sur une
          // proposition machine seulement ; la fenetre (section 7) les joue.
          am_bildschirm: "seulement sur une ligne « ⏳ » (proposition machine), jamais sur la piece d essai",
          beweis: "src/modules/ln/components/LnManagementView.jsx : « b.vorschlagOffen && darfFreigeben » ; src/modules/kraftstoff/repository.js : belegAutoZuordnen (automatisch: true, status « vorschlag »), appelee par belegPruefen",
          indiz_wortsuche: "« freigeb » / « verwerf » cherches dans les boutons de la carte — INDICE seulement, les libelles passent par tt()",
          knopfe_der_karte: schritte.karte_knopfe,
          gefunden: schritte.freigabe_knopf_indiz,
          grund: "la proposition machine ne nait que de « ✓ Eingabe behalten » au Leitstand Kraftstoff, sur un Beleg sans Zuordnung dont l Anfrage porte une Schicht : la fabriquer touche un Beleg de la campagne, donc seulement dans la fenetre (BE-SCHLUSS.d/lnb.json)",
        },
      });
  },

  // ------------------------------------------------------------
  //  S171 · Baustellen-Postfach › Dokument hinzufügen (LN / Rechnung /
  //         Tankbeleg unifié)
  //
  //  TROIS ONGLETS, TROIS VRAIS MOTEURS. Le Postfach n est pas un magasin :
  //  chaque ajout appelle la porte deja decrite ailleurs (lnHochladen +
  //  boxManuellZuordnen, rechnungRepository.zeitraumZuordnen,
  //  tankbelegDirektAnlegen + tankbelegMehrfachZuordnen). Les trois sont
  //  offerts a lnb (DARF_LN / DARF_RECH / DARF_TANK, l.62-64) ; la PHOTO ne
  //  l est pas (DARF_FOTO, l.70), et le lot le VERIFIE au lieu de le croire.
  //
  //  LE LEISTUNGSNACHWEIS NE SE DEPOSE PAS, ET VOICI POURQUOI.
  //  Trois ecritures partent d un seul depot (`addLn`, BaustellenPostfach.jsx
  //  l.255-282), et AUCUNE des trois ne se defait a l ecran :
  //   ① `lnHochladen` construit un rec NEUF et `setRec` remplace la cle en
  //     entier (managementRepository.js l.648-663 et l.71-76). Un jour dont le
  //     LN a ete DEMANDE (`st:"angefordert"`), REFUSE (`st:"abgelehnt"` + son
  //     motif et son Sakra) ou dont la piece attend au `dateiPapierkorb` perd
  //     tout cela en silence — et le binaire garde devient irrecuperable.
  //   ② `boxManuellZuordnen` REECRIT la box du chantier (`${tag}|${bi}|box`,
  //     l.534-547) : le Leistungszeitraum pose par la campagne est remplace.
  //   ③ `updateWeek` coche `days[d].ln` sur tous les jours vises.
  //  Et la seule porte de retour de l ecran, « 🗑 LN entfernen » (l.864-886),
  //  efface les LN de TOUS les jours du chantier et decoche TOUS les hakens :
  //  elle ne defait pas le depot, elle detruit le dossier.
  //
  //  UN JOUR « LIBRE » NE SE LIT PAS SUR DEUX COLONNES. La colonne LN ne dit
  //  que le haken (`isX(D.ln) || st ∈ {geprueft, akzeptiert}`, logic.js l.197)
  //  et la colonne Datei que `rec.fileId` : un rec « angefordert » ou
  //  « abgelehnt » passe les deux. La colonne « Zugeordnet von » est, elle, le
  //  temoin direct du rec (`herkunftText(rec)`, l.213) — le lot la lit, avec la
  //  colonne Status, et ne retient un jour que si les QUATRE sont vides.
  //  Meme alors il ne depose rien : il NOMME le jour retenu et rend BLOCKED.
  //
  //  CE QUI SE JOUE QUAND MEME. La Rechnung : le lot repose le numero que le
  //  chantier porte DEJA, sur un seul jour et un seul chantier (le panneau
  //  l annonce, et le lot refuse si la cible n est pas unique). Le Tankbeleg :
  //  le lot fabrique le sien a 0,07 € et le retire par le 🗑 du dossier.
  //  Les deux sont reels et reversibles ; le verdict de l ancre reste BLOCKED
  //  tant que la porte LN n a pas de quoi se jouer sans detruire.
  // ------------------------------------------------------------
  "lnb-postfach-dokument": async (page, o, g) => {
    markeSetzen("lnb-postfach-dokument", g);
    // 24.09.2026 — LA FENETRE (section 7) : les trois portes se jouent sur la
    // box « BE-EL2 LNB-Postfach <jour> » (vierge, aucune ancre du tour ne la
    // touche), dont le registre porte BE-LNB-RE2. Hors fenetre : le chemin
    // d aujourd hui, qui ne depose rien sur la campagne.
    const fenster = fensterLnb(page);
    if (fenster.armiert) {
      if (!fenster.ok) return { statut: "BLOCKED", lu: { fenster }, grund: `sequence finale demandee, mais la fenetre n est pas ouverte pour cette page : ${fenster.grund}. Rien n a ete touche` };
      return await postfachFensterSpielen(page, o, g, fenster);
    }
    const ecran = await zumPostfach(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const liste = await postfachBaustellen(page);
    if (!liste.da || !liste.optionen.length) {
      return { statut: "BLOCKED", grund: "le Baustellen-Postfach n offre aucun chantier dans son selecteur « 🗂 Baustelle »" };
    }
    const tag = tagVon(g);
    const labels = tagLabelsVon(tag);
    // LES CANDIDATS SE RANGENT, ILS NE SE COUPENT PAS AUX DIX PREMIERS. Le
    // selecteur 🗂 trie par premier jour actif TOUTES SEMAINES CONFONDUES
    // (dateien/logic.js l.178-179) : ses dix premieres entrees sont celles de
    // la KW39, et le jour du lauf vit en KW41. Voir `postfachKandidaten`.
    const kand = postfachKandidaten(liste.optionen, tag);
    if (!kand.kandidaten.length) {
      return { statut: "BLOCKED", lu: { selecteur: kand.beispiele },
        grund: `le selecteur « 🗂 Baustelle » offre ${kand.gesamt} Kasten, dont AUCUN dont le premier jour tombe dans la semaine du ${tag} : un bloc ne traverse pas sa semaine (src/modules/dateien/logic.js, ancre « export function zielBefund »), donc aucun ne peut porter ce jour-la. PRECONDITION MANQUANTE — au moins une Baustelle planifiee dans la semaine du ${tag} au Wochenboard.` };
    }
    const versuche = kand.kandidaten.slice(0, 24);

    // Un jour est « vierge » quand les QUATRE colonnes du tableau se taisent :
    // pas de haken LN, pas de piece, pas de Status, et surtout pas de
    // « Zugeordnet von » — cette derniere est le temoin direct d un rec
    // `state:ln` a cette cle (herkunftText, logic.js l.213).
    const vierge = (t) => !t.ln && !t.datei
      && (!norm(t.status) || norm(t.status) === "—")
      && (!norm(t.herkunft) || norm(t.herkunft) === "—");

    // Un dossier qui porte le jour du lauf ET un jour vierge (pour l onglet ✅).
    let gewaehlt = null, dossier = null, freierTag = null, mitTag = null;
    const gesehen = [];
    for (const op of versuche) {
      const s = await postfachBaustelleWaehlen(page, op.i);  // CLAUSE 459 : le rang, la valeur n est plus dans le DOM
      if (!s.ok) continue;
      const d = await dossierLesen(page);
      gesehen.push({ titel: d.titel, tage: (d.tage || []).length,
        ohne_ln: (d.tage || []).filter((t) => !t.ln).length,
        unberuehrt: (d.tage || []).filter(vierge).map((t) => t.tag) });
      if (!d.hatPanel) {
        return { statut: "BLOCKED", lu: { dossier: d.titel },
          grund: "le dossier se rend SANS le panneau « ➕ DOKUMENT HINZUFÜGEN » : le profil n a pas le droit d ecriture « Dateien & Postfach » (src/modules/dateien/components/BaustellenPostfach.jsx, ancre « DOKUMENT HINZUFÜGEN » et la garde de droit qui la monte)" };
      }
      const auTag = (d.tage || []).find((t) => labels.some((l) => t.tag.includes(l)));
      const libre = (d.tage || []).find(vierge);
      if (auTag && libre) { gewaehlt = op; dossier = d; mitTag = auTag; freierTag = libre; break; }
      if (auTag && !gewaehlt) { gewaehlt = op; dossier = d; mitTag = auTag; }
    }
    if (!gewaehlt) {
      return { statut: "BLOCKED", lu: { gesehen, selecteur: { gesamt: kand.gesamt, am_lauftag: kand.imLauf, in_der_woche: kand.inWoche } },
        grund: `aucun des ${versuche.length} Kästen de la semaine du ${tag} (${labels[1]}) n a de jour d Einsatz ce jour-la : le panneau ➕ annoncerait « 0 Baustelle » et n ecrirait rien. Le selecteur en offrait ${kand.gesamt} en tout, dont ${kand.imLauf} dont le PREMIER jour est le ${labels[1]} et ${kand.inWoche} dans la semaine du lauf — tous ouverts et lus, aucun ne porte ce jour.` };
    }
    if (!freierTag) {
      await postfachBaustelleWaehlen(page, gewaehlt.i);  // CLAUSE 459 : par le rang
      dossier = await dossierLesen(page);
      freierTag = (dossier.tage || []).find(vierge) || null;
    }
    const protokoll = { dossier: dossier.titel, kopf: dossier.kopfChips, tag_des_laufs: mitTag ? mitTag.tag : null,
      tage_ohne_ln: (dossier.tage || []).filter((t) => !t.ln).map((t) => t.tag),
      tage_unberuehrt: (dossier.tage || []).filter(vierge).map((t) => t.tag) };
    const schritte = {};

    // ---- le droit : trois onglets oui, la photo non ---------------------
    const onglets = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "➕");
      return sec ? [...sec.querySelectorAll(".seg button")].map((b) => n(b.innerText)) : null;
    });
    schritte.onglets = onglets;
    for (const z of ["✅", "🧾", "⛽"]) {
      if (!(onglets || []).some((t) => t.startsWith(z))) {
        return { statut: "BLOCKED", lu: { ...protokoll, schritte },
          grund: `le panneau ➕ n offre pas l onglet « ${z} » : les trois portes de l ancre (LN, Rechnung, Tankbeleg) ne sont pas toutes ouvertes a ce profil (onglets lus : ${JSON.stringify(onglets)})` };
      }
    }
    schritte.foto_nicht_erlaubt = !(onglets || []).some((t) => t.startsWith("📷"));

    // ---- ① LEISTUNGSNACHWEIS — REGARDE, JAMAIS DEPOSE -------------------
    //  L onglet ✅ s ouvre, sa cible et son Zeitraum se lisent : le lot va
    //  jusqu au bord du geste et s arrete AVANT la piece, parce qu aucune des
    //  trois ecritures du depot ne se defait a l ecran (cf. l en-tete).
    //  Ce qui manque pour jouer cette porte est nomme dans `lu.leistungsnachweis`.
    const tagIso = freierTag ? (() => {
      const m = String(freierTag.tag).match(/(\d{2})\.(\d{2})\.(\d{2,4})/);
      if (!m) return null;
      const jahr = m[3].length === 2 ? "20" + m[3] : m[3];
      return `${jahr}-${m[2]}-${m[1]}`;
    })() : null;
    const tLn = await postfachTyp(page, "✅");
    if (!tLn.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: tLn.grund };
    await warten(400);
    const lnName = await postfachFeld(page, "select", 0, dossier.titel);
    if (!lnName.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: `cible du LN : ${lnName.grund}` };
    await warten(300);
    if (tagIso) {
      await postfachFeld(page, "datum", 0, tagIso);
      await postfachFeld(page, "datum", 1, tagIso);
      await warten(700);
    }
    const panelLn = await postfachPanelLesen(page);
    const lnDateiFeld = (await page.$$("input[type=file]")).length;
    schritte.leistungsnachweis = {
      gespielt: false,
      onglet: tLn.text, ziel: lnName.gewaehlt,
      tag_unberuehrt: freierTag ? freierTag.tag : null, zeitraum: tagIso,
      panel: { ziele: panelLn.ziele, zieleAnzahl: panelLn.zieleAnzahl, zieleTitel: panelLn.zieleTitel,
        hinweise: panelLn.hinweise, datei_feld_da: lnDateiFeld > 0 },
      grund: freierTag
        ? `le jour ${freierTag.tag} de « ${dossier.titel} » est vierge (ni haken LN, ni piece, ni Status, ni « Zugeordnet von ») et le panneau annonce « ${panelLn.ziele} » : le depot ECRIRAIT. Il ne se defait pourtant pas — « 🗑 LN entfernen » (BaustellenPostfach.jsx, chercher delLn) efface les LN de TOUS les jours du chantier et decoche TOUS les hakens, et rien ne ramene la box reecrite par boxManuellZuordnen. Un LN d essai (PNG de 1 pixel, quelle « ln_manager ») resterait donc dans la campagne VT2609, compte par la Sakra-Qualität, la Wochenbilanz et la facturation.`
        : `aucun jour d Einsatz de « ${dossier.titel} » n est vierge : tous portent deja un haken LN, une piece, un Status ou une provenance. Deposer la ecraserait le rec du jour en entier (lnHochladen fait un setRec complet : src/modules/ln/managementRepository.js, ancres « lnHochladen » et « setRec ») — statut, motif de refus, nom du Sakra et pointeur dateiPapierkorb compris.`,
      was_fehlt: `un chantier jetable (hors campagne VT2609) avec au moins un jour d Einsatz — c est la box « ${pfBoxTitel(g)} » (semoir lnb-boxen, vierge, qu aucun tour ne touche) ; les trois portes s y jouent dans la fenetre de la sequence finale (BE-SCHLUSS.d/lnb.json), ou la restauration de la photo A retire le depot. Hors fenetre, la seule porte d ecran qui retire un Leistungsnachweis les efface tous.`,
    };
    if (panelLn.zieleAnzahl && panelLn.zieleAnzahl > 1) {
      schritte.leistungsnachweis.zusatz = `le panneau vise ${panelLn.zieleAnzahl} chantiers a la fois (« ${panelLn.zieleTitel} ») : un depot en toucherait plusieurs d un coup.`;
    }

    // ---- ② RECHNUNG (le numero que le chantier porte deja) --------------
    const dossierJetzt = await dossierLesen(page);
    const nrAusKopf = (dossierJetzt.kopfChips || []).map((c) => norm(c)).find((c) => c.startsWith("🧾"));
    let nr = nrAusKopf ? nrAusKopf.replace(/^🧾\s*/, "") : null;
    if (!nr) {
      const w = WELT_RECHNUNGEN.find((r) => nl(r.titel) === nl(dossierJetzt.titel));
      nr = w ? w.nr : null;
    }
    // ------------------------------------------------------------
    //  LA PORTE 🧾 NE SE CLIQUE PAS — ET VOICI CE QU ELLE ECRIRAIT.
    //
    //  Le premier ecrit la cliquait sur le chantier de la campagne qui portait
    //  DEJA ce numero, un seul jour vise, un jour qui portait DEJA son haken
    //  RE : l ecriture de la SEMAINE etait bien identique a l etat d avant
    //  (`addRechnung`, src/modules/dateien/components/BaustellenPostfach.jsx,
    //  pose `b.rechnr = n` puis `z.tage.forEach((d) => b.days[d].re = "X")`,
    //  et `zielBefund` — src/modules/dateien/logic.js — borne `z.tage` au
    //  Zeitraum saisi). Mais ce n est pas tout ce que la porte ecrit :
    //  `addRechnung` appelle ensuite `rechnungRepository.zeitraumZuordnen`,
    //  qui REMPLACE la fiche d audit du Kasten par un rec neuf (`manuell`,
    //  `zeitraum`, `von` = l acteur de la sonde, `ts` = le jour du lauf) et
    //  fait sonner `meldeZuordnung` chez la chefin et le projektmanager. Le
    //  weltnotiz du premier ecrit le disait lui-meme et ajoutait « ne s efface
    //  pas » : c est la definition d une destruction, pas d une remise.
    //
    //  ET LA GARDE D IDEMPOTENCE NE SAUVE RIEN D ICI. `zeitraumZuordnen` rend
    //  avant d ecrire quand `alleDa` est vrai, mais cette fiche ne se lit PAS
    //  au Postfach : la trace « · bestätigt · <acteur> » vit sur la ligne
    //  ZUGEORDNET du LN-Management, et un titre ne designe pas un Kasten (le
    //  plan en ouvre un par homme). Le lot ne peut donc pas mesurer, d ici, si
    //  le clic ecrirait — et un geste dont on ne sait pas s il detruit ne se
    //  joue pas.
    //
    //  ON VA QUAND MEME JUSQU AU BORD : l onglet s ouvre, la cible se choisit,
    //  le panneau s annonce. Ce sont des champs de formulaire ; rien n est
    //  ecrit tant que le bouton n est pas clique, et il ne l est pas.
    // ------------------------------------------------------------
    const tRe = await postfachTyp(page, "🧾");
    if (!tRe.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: tRe.grund };
    await warten(500);
    const reZiel = await postfachFeld(page, "select", 0, dossierJetzt.titel);
    await warten(400);
    const tageMitRe = (dossierJetzt.tage || []).filter((t) => t.re);
    const tagReObj = tageMitRe.find((t) => mitTag && t.tag === mitTag.tag) || tageMitRe[0] || null;
    const tagRe = tagReObj ? tagReObj.tag : null;
    const panelRe = await postfachPanelLesen(page);
    schritte.rechnung = {
      gespielt: false,
      onglet: tRe.text, ziel: reZiel.ok ? reZiel.gewaehlt : `cible non retenue : ${reZiel.grund}`,
      ziele: panelRe.ziele, zieleAnzahl: panelRe.zieleAnzahl,
      eigener_kasten: istEigenerKasten(dossierJetzt.titel),
      nummer_am_kopf: nr, tag_mit_re: tagRe,
      tage: (dossierJetzt.tage || []).map((t) => `${t.tag}${t.re ? " · RE ✓" : ""}`),
      grund: `la porte 🧾 s ouvre et annonce « ${panelRe.ziele} », mais le lot ne la CLIQUE pas : « ${dossierJetzt.titel} » est un objet de la campagne`
        + `${nr ? ` (son en-tete porte « 🧾 ${nr} »)` : " et ne porte aucune Rechnungs-Nr. a son en-tete"}, pas un Kasten marque « ${EIGENE_BOX} ». `
        + `(a) CE QUE LE CLIC ECRIRAIT DE NEUF, champ par champ : « const addRechnung » appelle « rechnungRepository.zeitraumZuordnen » (src/modules/ln/rechnungRepository.js, ancre « async zeitraumZuordnen( »), qui ecrit « neu[key] = { nr, betrag, bestaetigt: true, manuell: true, zeitraum: true, von: akteur || "LN-Management", ts } » : l acteur de la SONDE et le jour du lauf remplacent l acteur et la date de la campagne, et les champs que la fiche portait (« zr_von », « zr_bis », « anr », ou l absence de « manuell ») disparaissent. `
        + `Puis « meldeZuordnung » envoie DEUX cloches, a la chefin et au projektmanager, signees de la sonde. `
        + `La garde « alleDa » ne rend avant d ecrire que si la cle du Kasten porte deja ce numero « bestaetigt » — et cette fiche ne se lit pas depuis le Postfach : sa trace (« · bestätigt · <acteur> », src/modules/ln/components/RechnungAbgleich.jsx, ancre « e.bestaetigt && e.zrec ») vit sur la ligne ZUGEORDNET du LN-Management, ou un titre ne designe pas un Kasten. `
        + `Rien ne defait cela ensuite : « async aufheben( » commence par « if (!clean(grund)) throw new Error("Grund ist Pflicht") » et aucun de ses quatre appelants ne lui passe de grund.`,
      was_fehlt: `${VORAUSSETZUNG_RECHNUNG} Ici la meme precondition se lit au Postfach : un dossier dont le titre porte « ${EIGENE_BOX} » ET une Rechnungs-Nr. a lui, avec au moins un jour d Einsatz portant deja son haken RE.`,
    };
    // Le jour qui bornera le Zeitraum de la piece d essai du pas ③. Il n a plus
    // a porter un haken RE — on n ecrit plus de Rechnung — mais il doit exister,
    // sans quoi le panneau ➕ ne viserait aucun Einsatz.
    const tagFuerZeitraum = tagRe || (mitTag ? mitTag.tag : null);
    const tagReIso = (() => {
      const m = String(tagFuerZeitraum || "").match(/(\d{2})\.(\d{2})\.(\d{2,4})/);
      if (!m) return tagIso;
      const jahr = m[3].length === 2 ? "20" + m[3] : m[3];
      return `${jahr}-${m[2]}-${m[1]}`;
    })();
    if (!tagReIso) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte },
        grund: `le dossier de « ${dossierJetzt.titel} » n offre aucun jour datable (ni le jour du lauf, ni un jour vierge, ni un jour portant un haken RE) : le panneau ➕ ne pourrait borner aucun Einsatzzeitraum, et le lot ne depose donc pas sa piece d essai` };
    }

    // ---- ③ TANKBELEG ----------------------------------------------------
    const note = notiz(g, "POSTFACH");
    // REJOUER NE DUPLIQUE PAS (REZEPTE §7.17). Si le tour precedent a laisse sa
    // piece dans ce dossier, on la RELIT : deux pieces au meme montant, et le
    // menage ne saurait plus laquelle est la sienne — c est justement ce qui
    // fabrique les debris qu on retrouve ensuite au pupitre.
    const vorTb = await dossierLesen(page);
    const schonTb = (vorTb.tankbelege || []).filter((t) => istTestBeleg(t));
    if (schonTb.length > 1) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, gefunden: schonTb },
        grund: `le dossier de « ${dossierJetzt.titel} » porte DEJA ${schonTb.length} Tankbelege a ${eur(0.07)} : un lauf precedent a laisse un debris que le lot ne saurait pas demeler, et il n en depose pas un de plus. A reprendre au pupitre (Kraftstoff › Belege).` };
    }
    if (schonTb.length === 1) {
      schritte.tankbeleg = { aus_tour_vorher: true, zeile: schonTb[0],
        grund: `la piece d essai du tour precedent (${eur(0.07)}) est encore au dossier de « ${dossierJetzt.titel} » : elle a ete RELUE, pas doublee, et c est elle que le menage retire a la sortie` };
    } else {
    const tTb = await postfachTyp(page, "⛽");
    if (!tTb.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: tTb.grund };
    await warten(400);
    await postfachFeld(page, "select", 0, dossierJetzt.titel);
    await warten(300);
    await postfachFeld(page, "datum", 0, tagReIso);
    await postfachFeld(page, "datum", 1, tagReIso);
    await warten(500);
    await postfachFeld(page, "text", 0, TB_BETRAG_FELD);
    const tbNotiz = await postfachFeld(page, "text", 1, note);
    if (!tbNotiz.ok) return { statut: "BLOCKED", lu: { ...protokoll, schritte }, grund: `champ « Notiz » du Tankbeleg : ${tbNotiz.grund}` };
    await warten(300);
    const panelTb = await postfachPanelLesen(page);
    if (!panelTb.zieleAnzahl) {
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panelTb },
        grund: `le panneau ➕ annonce « ${panelTb.ziele} » pour le Tankbeleg : rien ne serait ecrit` };
    }
    const gTb = await schreibgeste(page, {
      was: `onglet ⛽ du panneau ➕ : depot du Tankbeleg d essai « ${note} »`,
      klicken: async () => {
        const leg = await postfachDateiLegen(page, pieceSchreiben("tb"));
        return leg.ok ? { ok: true, text: "📎 piece jointe au panneau ➕" } : leg;
      },
      lesen: () => dossierLesen(page),
      passt: (d) => (d.tankbelege || []).some((t) => nl(t).includes(nl(note))),
    });
    if (gTb.phase === "klick") {
      // La piece n a jamais ete jointe au panneau : rien n a ete depose, et
      // appeler le menage ici ferait croire a un debris qui n existe pas.
      return { statut: "BLOCKED", lu: { ...protokoll, schritte, panel: panelTb,
        aufgeraeumt: "rien a retirer : la piece n a pas ete jointe au panneau ➕, donc rien n a ete depose" },
        grund: gTb.grund };
    }
    if (!gTb.ok) {
      // CHAQUE ANCRE RETIRE CE QU ELLE A POSE, MEME QUAND ELLE ECHOUE. Ce
      // rouge rendait la main SANS menage : si le depot avait abouti sans que
      // le dossier le relise dans le cap, la piece a 0,07 € restait dans
      // `state:fuelreq` et le rapport n en disait pas un mot. Le menage passe
      // donc AVANT le verdict, et ce qu il trouve est NOMME — y compris qu il
      // n a rien trouve, ce qui se dit aussi.
      const putzF = await tankbelegAufraeumen(page, o, g,
        { notiz: note, baustelle: dossierJetzt.titel, kastenWert: gewaehlt.wert, kastenRang: gewaehlt.i });
      return { statut: "FAIL", lu: { ...protokoll, schritte, panel: panelTb,
        tankbelege: ((gTb.wert || {}).tankbelege || []).slice(0, 4), toasts: (gTb.antwort || {}).toasts,
        aufgeraeumt: putzF.ok ? (putzF.wie || "piece d essai retiree") : `menage sans effet : ${putzF.grund}` },
        grund: `${gTb.grund} — la section « ⛽ KRAFTSTOFF & TANKBELEGE » du dossier ne relit pas la piece. `
          + (putzF.ok
            ? `Le menage l a pourtant retrouvee et retiree (${putzF.wie}) : elle avait donc bien ete deposee, et c est la RELECTURE du dossier qui a manque.`
            : `Le menage ne l a pas retrouvee : ${putzF.grund} Soit rien n a ete depose, soit la piece est hors d atteinte de l ecran — dans ce second cas elle reste dans « state:fuelreq » et se reprend au pupitre (Kraftstoff › Belege, Tankbeleg a ${eur(0.07)}, note « ${note} »).`) };
    }
    schritte.tankbeleg = { onglet: tTb.text, notiz: note, ziele: panelTb.ziele,
      zeile: (gTb.wert.tankbelege || []).find((t) => nl(t).includes(nl(note))), dauer_s: gTb.dauer_s };
    }

    // La piece d essai repart : le 🗑 du dossier (les trois portes a la fois).
    await schreibungenAbwarten(page, 60);
    const putz = await tankbelegAufraeumen(page, o, g,
      { notiz: note, baustelle: dossierJetzt.titel, kastenWert: gewaehlt.wert, kastenRang: gewaehlt.i });

    const lu = {
      ...protokoll,
      schritte,
      aufgeraeumt: putz.ok ? (putz.wie || "Tankbeleg d essai retire du dossier") : `NON RETIRE : ${putz.grund}`,
      // LE WELTNOTIZ NE DIT QUE CE QUI A ETE FAIT. Le premier ecrit se vantait
      // d une porte 🧾 « cliquee pour de vrai » tout en avouant, deux phrases
      // plus loin, que la fiche d audit se reecrivait a l acteur de la sonde
      // et que deux cloches partaient. C etait une destruction annoncee sous
      // un vert. La porte est desormais lue, pas cliquee.
      weltnotiz: `AUCUN OBJET DE LA CAMPAGNE N A ETE ECRIT PAR CETTE ANCRE. La porte 🧾 a ete ouverte, sa cible choisie et son panneau relu, mais PAS cliquee : le clic aurait remplace la fiche d audit du Kasten par un rec de la sonde et fait sonner deux cloches (le detail, champ par champ, est dans « lu.schritte.rechnung.grund »). La seule ecriture jouee est le depot du Tankbeleg d essai (${eur(0.07)}, note « ${note} ») — un objet que le lot fabrique lui-meme — et il est reparti par le 🗑 du dossier, qui defait les trois choses a la fois. AUCUN Leistungsnachweis n a ete depose : le lot ne joue pas une porte dont l ecran ne defait pas l ecriture.`,
    };
    if (!putz.ok) {
      return { statut: "FAIL", lu,
        grund: `la porte ⛽ est jouee et relue, mais la piece d essai n a PAS ete retiree : ${putz.grund}` };
    }
    return { statut: "BLOCKED", lu,
      grund: `UNE des trois portes de l ancre est posee et relue — ⛽ Tankbeleg, sur une piece que le lot a fabriquee et reprise. Les DEUX autres ne se jouent pas, et chacune nomme ce qu elle ecrirait de neuf. `
        + `✅ LEISTUNGSNACHWEIS : son depot ecrit trois fois (rec du jour remplace par setRec, box du chantier reecrite par boxManuellZuordnen, hakens LN coches) et l ecran n en defait AUCUNE — « 🗑 LN entfernen » efface les LN de TOUS les jours du chantier. ${schritte.leistungsnachweis.grund} Ce qu il manque : ${schritte.leistungsnachweis.was_fehlt} `
        + `🧾 RECHNUNG : ${schritte.rechnung.grund} Ce qu il manque : ${schritte.rechnung.was_fehlt}`,
    };
  },

  // ------------------------------------------------------------
  //  S171 · Leistungsnachweise › Sakra-Qualität (taux de rejet, lecture)
  //
  //  UNE LECTURE SE JOUE COMME UN GESTE : on va a l ecran, et on RELIT ce que
  //  la fiche annonce. `sakraQualitaet` (management.js l.783-807) rend, par
  //  Sakra : total, acceptes, en attente, refuses, taux de rejet — et le taux
  //  se calcule sur les LN DEJA TRANCHES (refuses / (acceptes + refuses)),
  //  correction du 12.08 apres une mesure en production ou un LN accepte
  //  comptait encore 100 % de rejet. Le lot REFAIT ce calcul sur les colonnes
  //  lues : un tableau qui s affiche sans que ses chiffres se tiennent n est
  //  pas un ecran juste. L en-tete « ALLE WOCHEN » dit que la semaine
  //  affichee n entre pas dans le calcul : le lot le verifie en changeant de
  //  semaine et en relisant le meme tableau.
  // ------------------------------------------------------------
  "lnb-sakra-qualitaet": async (page, o, g) => {
    markeSetzen("lnb-sakra-qualitaet", g);
    const ecran = await zumLnManagement(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const w = await wocheWaehlen(page, tagVon(g));
    if (!w.ok) return { statut: "BLOCKED", grund: w.grund };
    const r = await reiter(page, "qualitaet");
    if (!r.ok) return { statut: "BLOCKED", grund: r.grund };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "★");
      if (!sec) return { da: false };
      const t = sec.querySelector("table.tbl");
      const titel = n((sec.querySelector(".sec-t") || {}).innerText);
      const sub = n((sec.querySelector(".sec-sub") || {}).innerText);
      if (!t) return { da: true, titel, sub, tabelle: false, leer: n(sec.innerText).slice(0, 200) };
      const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText));
      const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td.innerText)));
      return { da: true, titel, sub, tabelle: true, kopf, zeilen };
    });

    const tab = await abwarten(lesen, (x) => x && x.da, 15);
    if (!tab.ok || !tab.wert.da) {
      return { statut: "BLOCKED", grund: "l onglet Sakra-Qualität est ouvert mais aucune section « ★ » ne se rend" };
    }
    const q = tab.wert;
    if (!q.tabelle) {
      return { statut: "FAIL", lu: { titel: q.titel, sub: q.sub, leer: q.leer },
        grund: `la section « ${q.titel} » ne rend aucun tableau : « ${q.leer} ». Le monde joue porte quatorze jours de Leistungsnachweise ; un ecran qui n en compte aucun contredit les autres onglets du meme module.` };
    }
    if (!q.zeilen.length) {
      return { statut: "FAIL", lu: { titel: q.titel, kopf: q.kopf },
        grund: "le tableau de la Sakra-Qualität se rend avec son en-tete mais sans une seule ligne, alors que le monde joue porte quatorze jours de Leistungsnachweise" };
    }

    // Le taux de rejet se recalcule sur les colonnes lues : gesamt, akzeptiert,
    // offen/eingereicht, abgelehnt, Ablehnquote (l ordre est celui du JSX).
    const zahl = (s) => { const m = String(s || "").match(/-?\d+/); return m ? Number(m[0]) : null; };
    const geprueft = q.zeilen.map((z) => {
      const gesamt = zahl(z[1]), akz = zahl(z[2]), offen = zahl(z[3]), abg = zahl(z[4]), quote = zahl(z[5]);
      const getroffen = akz != null && abg != null ? (akz + abg) : null;
      const soll = getroffen ? Math.round((abg / getroffen) * 100) : 0;
      return { sakra: z[0], gesamt, akzeptiert: akz, offen, abgelehnt: abg, quote,
        summe_stimmt: gesamt != null && akz != null && offen != null && abg != null ? (akz + offen + abg) === gesamt : null,
        quote_stimmt: quote != null ? quote === soll : null, erwartete_quote: soll };
    });
    const falscheQuote = geprueft.filter((x) => x.quote_stimmt === false);
    const falscheSumme = geprueft.filter((x) => x.summe_stimmt === false);
    if (falscheQuote.length) {
      return { statut: "FAIL", lu: { titel: q.titel, kopf: q.kopf, zeilen: geprueft },
        grund: `le taux de rejet affiche ne se deduit pas des colonnes de la meme ligne (refuses / (acceptes + refuses) : src/modules/ln/management.js, ancre « export function sakraQualitaet ») : ${falscheQuote.map((x) => `${x.sakra} affiche ${x.quote} % pour ${x.abgelehnt}/${x.akzeptiert + x.abgelehnt} soit ${x.erwartete_quote} %`).join(" | ")}` };
    }
    if (falscheSumme.length) {
      return { statut: "FAIL", lu: { titel: q.titel, kopf: q.kopf, zeilen: geprueft },
        grund: `« LN gesamt » ne vaut pas acceptes + en attente + refuses : ${falscheSumme.map((x) => `${x.sakra} : ${x.gesamt} ≠ ${x.akzeptiert} + ${x.offen} + ${x.abgelehnt}`).join(" | ")}` };
    }

    // « ALLE WOCHEN » : le tableau ne doit pas bouger quand la semaine change.
    let wochenProbe = { versucht: false };
    const wl = await wochenLesen(page);
    if (wl.da && wl.optionen.length > 1) {
      const andere = wl.optionen.find((op) => op.i !== wl.gewaehlt);
      // CLAUSE 459 — par le RANG.
      await wocheSetzen(page, andere.i);
      await warten(1600);
      // LA SEMAINE A-T-ELLE VRAIMENT CHANGE ? Sans ce controle, un selecteur
      // absent ou un `change` avale laissait le tableau se comparer A
      // LUI-MEME : `gleich` valait vrai d avance et le lot rendait PASS en
      // pretendant avoir prouve « ALLE WOCHEN ». On relit donc le selecteur.
      const wl2 = await wochenLesen(page);
      const gewechselt = !!(wl2.da && wl2.gewaehlt !== wl.gewaehlt);
      const r2 = gewechselt ? await reiter(page, "qualitaet") : { ok: false, grund: "la semaine n a pas change" };
      const q2 = r2.ok ? await lesen() : null;
      const gleich = !!(q2 && q2.tabelle && JSON.stringify(q2.zeilen) === JSON.stringify(q.zeilen));
      // On revient sur la semaine du lauf : l ecran doit rester ou on l a pris.
      const heim = await wocheWaehlen(page, tagVon(g));
      const heimR = await reiter(page, "qualitaet");
      wochenProbe = { versucht: true, gewechselt, andere_woche: andere.text,
        semaine_lue_apres_le_changement: wl2.da ? wl2.aktuell : null,
        gleich: gewechselt ? gleich : null,
        zeilen_dort: q2 && q2.tabelle ? q2.zeilen.length : null,
        zurueck_auf_der_lauf_woche: heim.ok && heimR.ok ? (heim.woche || true) : `NON : ${heim.grund || heimR.grund}` };
      if (!gewechselt) {
        // On ne conclut rien d une epreuve qui n a pas eu lieu, et on ne la
        // maquille pas en preuve : l invariance « ALLE WOCHEN » reste non
        // mesuree, et le verdict le dit au lieu de s en prevaloir.
        wochenProbe.grund = `le selecteur de semaine n a pas bouge apres le change (lu : « ${wl2.da ? wl2.aktuell : "aucun selecteur .wp"} ») : l invariance « ALLE WOCHEN » n a PAS ete mesuree par ce tour, et le lot ne s en prevaut pas`;
      } else if (!gleich) {
        return { statut: "FAIL", lu: { titel: q.titel, zeilen: geprueft, wochenProbe },
          grund: `l en-tete annonce « ALLE WOCHEN » mais le tableau change avec la semaine affichee (« ${wl.aktuell} » puis « ${andere.text} »)` };
      }
    }

    const gesamt = geprueft.reduce((s, x) => s + (x.gesamt || 0), 0);
    return { statut: "PASS", lu: {
      woche: w.woche, titel: q.titel, untertitel: q.sub, spalten: q.kopf,
      sakras: geprueft.length, ln_gesamt: gesamt,
      zeilen: geprueft,
      schlechtester: geprueft[0] ? `${geprueft[0].sakra} · ${geprueft[0].quote} %` : null,
      quote_nachgerechnet: "refuses / (acceptes + refuses), sur chaque ligne",
      alle_wochen: wochenProbe,
    } };
  },
};
