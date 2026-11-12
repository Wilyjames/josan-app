// ============================================================
//  BLOC BE · verwaltung · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S87  verwaltung-abwesenheit-telefonisch  Anträge › « ☎ Abwesenheit erfassen » — un appel téléphonique reçu
//   S87  verwaltung-kosten-erfassen  Kosten › « ＋ Kostenposition »
//   S87  verwaltung-verpflegung-baustelle  Kosten › « ＋ » — Verpflegung je Baustelle
//   S87  verwaltung-kosten-loeschen-retour  Kosten › 🗑 entfernen et ↩ wiederherstellen
//   S88  verwaltung-medizinisch-hochladen  Medizinische Unterlagen › « ＋ Hochladen »
//   S88  verwaltung-medizinisch-oeffnen  Medizinische Unterlagen › « 🔓 Öffnen (protokolliert) »
//   S88  verwaltung-medizinisch-loeschen  Medizinische Unterlagen › « 🗑 löschen »
//   S88  verwaltung-psa-artikel  PSA & Kleidung › « ＋ PSA-Artikel » et sa corbeille
//   S89  verwaltung-psa-bestellung-anlegen  PSA & Kleidung › « ＋ » — commander
//   S89  verwaltung-psa-livraison  PSA & Kleidung › « ✓ Buchen » et « ↩ zurücknehmen » — la livraison
// ============================================================
//
//  CE QUI A ETE LU AVANT D ECRIRE, ET CE QUE CELA A CHANGE.
//
//  ① LE STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. La ligne d une
//    PSA-Bestellung porte a la fois le bouton « 📦 geliefert » (rendu tant que
//    la commande n est PAS livree — chercher `📦` et `psaStatusInfo` dans
//    VerwaltungBereich.jsx, le numero de ligne serait faux dans l heure) et, quand elle
//    l est, la pastille « geliefert » en vert. Chercher le mot « geliefert »
//    dans le texte de la ligne attrape le BOUTON qui propose l acte, c est a
//    dire l inverse du fait. Cette recette lit donc la CLASSE de la pastille du
//    td « Status » (kf-chip gruen / blau / orange, psaStatusInfo) et rien d autre.
//
//  ② LES LIBELLES SONT TRADUITS, LES PICTOGRAMMES NE LE SONT PAS. Les titres de
//    section passent par tt() ; les emoji de `.sec-n` (💶 Kosten, 🔒 Medizinische
//    Unterlagen, 📋 Zugriffsprotokoll, 🦺 PSA-Bestand, 🛒 Bestellungen, ⚠ radar)
//    ne passent nulle part. On repere donc chaque section par son pictogramme, et
//    chaque bouton de ligne par le sien (🗑, ✎, 🔓, 📦). Les boutons de retour
//    (RueckwegKnopf) se visent par leur `data-testid`, qu aucune langue ne touche.
//    LA MEME REGLE VAUT POUR DEUX ENDROITS QUE LA PREMIERE ECRITURE AVAIT
//    OUBLIES. ① Les `<summary>` des corbeilles : « 🗑 {tt("Papierkorb — …")} »
//    et « 🗃 {tt("Archivierte Dokumente")} » — le mot passe par tt(), le
//    pictogramme non. On ouvre donc par 🗑 et par 🗃. Un `<details>` reste
//    ferme si on vise le mot, ses `.kf-item` mesurent 0×0, et la recette
//    conclurait a l absence de la piece que l app a parfaitement archivee.
//    ② Les OPTIONS des listes deroulantes : `tt(kostenKategorieLabel(k))`,
//    `tt(verteilungLabel(v))`, « 🤒 {tt("Krankmeldung (AU)")} ». On y passe
//    donc la VALEUR de l option (« ausbildung », « direkt », « krank »), que
//    `setzeWert` reconnait par son dernier repli et qu aucune langue ne touche.
//
//  ③ LE FORMAT DE DATE DE CET ECRAN EST A DEUX CHIFFRES D ANNEE, ET IL CHANGE
//    DE SEPARATEUR AVEC LA LANGUE. `tag()` de VerwaltungBereich.jsx appelle
//    `dateLabel` (chercher `export function dateLabel` dans src/lib/dates.js),
//    qui demande `year: "2-digit"` ET passe par `activeLocale()` : l ecran
//    ecrit « 07.10.26 » en allemand et « 07/10/26 » en français. Chercher la
//    forme longue, ou la seule forme a points, se lirait comme une absence.
//    `tagLabelsVon` rend les QUATRE graphies (`07.10.2026`, `07.10.26`,
//    `07/10/2026`, `07/10/26`), et la date n est jamais seule a trancher.
//    23.09 — LA COUVERTURE EST COMPLETE, ET C EST VERIFIE, PAS SUPPOSE.
//    `LOCALES` (src/i18n.js, chercher `const LOCALES=`) fait correspondre
//    de→de-DE, fr→fr-FR, en→en-GB, tr→tr-TR, pl→pl-PL, ro→ro-RO. Les six
//    rendent le JOUR EN PREMIER : points pour de/tr/pl/ro, barres obliques
//    pour fr et en-GB. Aucune des six n ecrit « 10/07/26 » — il aurait fallu
//    `en-US`, que cette table ne sert jamais. Un contre-verificateur a soupconne
//    l inverse le 23.09 ; la mesure le refute.
//
//  ④ LES MONTANTS PORTENT LEUR ESPACE, ET LEUR FRONTIERE GAUCHE. `euro()`
//    ecrit « 12,34 € » avec un blanc insecable : on lit la virgule allemande
//    quel que soit ce blanc. Mais un montant se lit AUSSI par sa gauche :
//    « 112,34 € » contient « 12,34 € », et « 130,47 € » contient « 0,47 € ».
//    Tous les montants de ce lot passent donc par `betragGenau`, jamais par
//    `hatBetrag` du helper commun, qui n a pas cette ancre (voir ⑫ ②).
//
//  ⑤ UN GESTE QUI PASSE PAR UNE QUESTION N EST PAS FINI AU CLIC. Retrait d une
//    Kostenposition, retrait d un PSA-Artikel, retour d une livraison, suppression
//    d un document medical : tous passent par la `frage()` de la maison. La
//    recette repond DANS la boite (motif obligatoire, ou mot « LÖSCHEN » a
//    retaper) puis relit la liste. Un clic sur 🗑 sans reponse ne fait rien, et
//    ne rend aucune erreur.
//
//  ⑥ CHAQUE GESTE FABRIQUE SA PROPRE PRECONDITION A L ECRAN. Le lanceur classe
//    les fonctions par page (be-lauf.mjs), mais aucune ancre ne suppose qu une
//    autre a deja tourne : celle qui doit supprimer commence par creer, celle qui
//    doit livrer commence par commander. Rien n est jamais seme par la base.
//
//  ⑦ UNE PIECE TROUVEE NE SE DEFAIT JAMAIS. Le staging porte la campagne des
//    quatorze jours. Ce lot n a le droit de retirer, d archiver ou de rendre
//    que ce qu il a FABRIQUE LUI-MEME, et il doit pouvoir le prouver ligne par
//    ligne. Deux gestes n avaient aucune preuve de ce genre, et sont refaits :
//      · « 🗑 löschen » d une piece MEDICALE reprenait la carte trouvee qui
//        portait l echeance d essai. Le formulaire medical n offre AUCUN champ
//        libre (Mitarbeiter, Dokumenttyp, Ausgestellt am, Ablaufdatum) : la
//        seule marque possible est l ECHEANCE. Le geste choisit donc, dans une
//        serie connue (07 au 31 octobre 2028), la premiere echeance que
//        PERSONNE ne porte encore, depose SA carte dessus, et ne clique 🗑 que
//        sur celle-la. Si la serie entiere est prise, il rend BLOCKED : une
//        piece medicale trouvee ne se supprime pas, jamais, pour aucune preuve.
//      · « ＋ Verpflegung » ecrit un vrai montant sur un vrai chantier du
//        cahier (kategorie verpflegung, direkt, rentabilite du Statistiker).
//        Le geste ne peut pas s en passer : c est la fonction meme. Il le pose
//        donc sous un montant propre a CE lauf (0,11 a 0,99 €), le relit, PUIS
//        LE RETIRE — sur tous les chemins de sortie, FAIL compris. Si le
//        retrait echoue, le verdict le dit en toutes lettres au lieu de rendre
//        un PASS qui laisserait de l argent derriere lui.
//
//  ⑧ UNE LISTE TRIEE PAR DATE REND LA PIECE DU PREMIER LAUF. Les Kosten et les
//    Bestellungen se trient `localeCompare` sur `datum`, et tous les laufs
//    ecrivent le meme jour : `zeilen[0]` est la ligne du PREMIER passage, pas
//    celle qu on vient de poser. La mesure devenait vraie AVANT le geste. Tout
//    ce que ce lot pose et relit porte donc `LAUF`, un jeton pris a l horloge
//    au chargement du module : suffixe de la designation pour la Kostenposition,
//    nom du Lieferant pour la Bestellung, montant pour la Verpflegung. La
//    relecture cherche CE jeton, jamais le nom de famille de la piece.
//
//  ⑨ CE QUE CE LOT LAISSE DERRIERE LUI, EXACTEMENT. Il faut le lire comme une
//    dette, pas comme une propriete :
//      · une Kostenposition « VT2609-BE Ausbildung … #<lauf> » de 12,34 €,
//        globale (aucun chantier, aucun vehicule), datee du jour du lauf ;
//      · un article PSA « VT2609-BE Schutzhandschuhe » et un « VT2609-BE
//        Warnweste », et les Bestellungen posees sur eux (Lieferant
//        « VT2609-BE Lieferant <lauf> ») ;
//      · une piece medicale sur M15 par lauf, d echeance en octobre 2027 pour
//        « hochladen » ; et, pour « löschen », une piece d octobre 2028
//        aussitot archivee. Ces deux-la ne portent AUCUNE marque de texte :
//        le formulaire n en offre pas. C est leur ECHEANCE qui les nomme, et
//        c est par elle que le pupitre les retrouvera.
//      · une saisie telephonique par lauf, hors des quatorze jours (16.11.2026).
//    Aucune Schicht, aucun jour de paie, aucune rentabilite de chantier du
//    cahier n est deplacee de façon durable : la seule ecriture qui touchait la
//    rentabilite (Verpflegung) est reprise avant la fin du geste.
//
//  ⑩ 17.09.2026 — LES CINQ ROUGES DU SECOND TOUR ONT UNE SEULE FAMILLE : LA
//    RECETTE NE LISAIT PAS LA REPONSE DE LA PORTE, ET ELLE JUGEAIT TROP TOT.
//
//    ① ON N ENTENDAIT PAS LE REFUS. `toasts(page)` ne releve que ce qui est a
//      l ecran AU MOMENT DU RELEVE ; un toast vit 2,6 s et la recette relevait
//      45 a 60 s apres le clic. Le rapport le prouve : `toasts_storno: []`
//      avec `schreibungen.inFlight = 0` — plus rien n ecrivait, donc la porte
//      avait deja refuse, et son mot etait perdu. Chaque geste d ecriture arme
//      desormais une guette (`toastWache`, MutationObserver + WeakSet) AVANT
//      le clic et cite le refus MOT POUR MOT. Ce qui etait un FAIL contre
//      l ecran devient un BLOCKED qui nomme la garde.
//
//    ② ON JUGEAIT UNE ECRITURE ENCORE EN FILE. Les attentes de 45 s des trois
//      gestes medicaux sortaient rouges alors que le depot ETAIT arrive : le
//      geste suivant trouvait l echeance 2027-10-07 deja prise. Les attentes
//      passent a 180 s par `faktAbwarten`, qui sonde, laisse la file du
//      magasin retomber a zero (`schreibungenAbwarten`), puis sonde encore.
//      Jamais de rechargement : une page qui ecrit encore perd son ecriture.
//
//    ③ ON POSAIT UN FAIT SANS VERIFIER SA PORTE DE RETOUR, ET LE MONDE EST
//      RESTE CASSE (regle F de le propriétaire). `kostenWiederherstellen`
//      (repository.js:2479) et `psaLieferungStornieren` (repository.js:2713)
//      passent par `monatsWache` sur la DATE DE LA PIECE ; le mois 2026-10 a
//      ete clos par un autre lot PENDANT le balayage, entre l aller et le
//      retour. La Kostenposition d essai est restee au Papierkorb, la
//      livraison est restee « geliefert » avec 99 € dans un mois clos. Les
//      pieces qu un geste devra defaire se datent donc au 16.11.2026
//      (`RUECK_TAG`), hors des mois que la campagne cloture — et comme
//      `kostenSpeichern` (l.2390) et `psaBestellungLiefern` (l.2670)
//      franchissent DEJA la meme garde a l aller, un aller reussi vaut preuve
//      que le retour est ouvert.
//
//    ④ ON NE RECONNAISSAIT PAS SON PROPRE DEPOT D HIER (regle E). Chaque tour
//      qui lisait sa piece medicale « absente » a 45 s en reposait une au tour
//      suivant : trois dossiers Art. 9 de plus sur M15. La reparation du 17.09
//      faisait RELIRE « la sienne » (porteur + echeance de la serie d essai)
//      et rendre PASS dessus ; le 23.09 l a DEFAITE — voir ⑫ ① : ce couple ne
//      distingue pas une carte de la sonde d une carte du monde. Les deux
//      gestes a corbeille, eux, reprennent bien le residu du tour precedent
//      et le NOMMENT quand la porte refuse encore : la, la piece porte une
//      marque de texte que la sonde a ecrite elle-meme.
//
//  ⑪ 23.09.2026 — CONTRE-VERIFICATION DE CETTE REPARATION. Elle etait juste
//    sur les cinq rouges qu elle visait (verifie dans src : `kostenSpeichern`,
//    `kostenLoeschen` et `kostenWiederherstellen` franchissent la MEME
//    `monatsWache` sur la date de la PIECE ; `psaBestellungLiefern` la franchit
//    sur `b.datum` et pose sa Kostenposition a cette date, que
//    `psaLieferungStornieren` relit ensuite : dater au 16.11 fait donc de
//    l aller la preuve du retour). Cinq choses lui manquaient :
//     ① « verwaltung-verpflegung-baustelle » n ecoutait la porte NULLE PART —
//       et c est le seul geste qui pose de l argent sur un chantier du cahier,
//       date au jour de l horloge de test donc dans un mois que la campagne
//       cloture. Guette armee aux deux clics ; refus cite ; et la PASTILLE du
//       chantier, qui etait relevee sans jamais etre jugee, doit maintenant
//       revenir a sa valeur d avant, sinon FAIL qui nomme l argent reste.
//     ② « verwaltung-medizinisch-loeschen » SUPPRIMAIT une carte trouvee des
//       lors que M15 portait une echeance de la serie d essai. Rien ne
//       distingue une telle carte d un G25 du monde. Le geste depose de
//       nouveau TOUJOURS la sienne, et il vise par `data-dokument` — l identite
//       que l ecran donne depuis le 17.09 et que la sonde jetait.
//     ③ quatre gestes rendaient FAIL sur un refus CITE. Un refus qui nomme un
//       mois est une cloture que ce lot ne peut pas lever : BLOCKED, mois nomme.
//     ④ le controle de la Kostenposition apres un storno s effaçait quand
//       l ecran Kosten n etait pas atteignable (court-circuit booleen) : c est
//       un BLOCKED, pas un PASS, et l etat d AVANT est desormais exige avant
//       de livrer quoi que ce soit.
//     ⑤ deux motifs envoyaient le pupitre a
//       « src/modules/lohn/components/MonatsAbschluss.jsx:419-433 » : ce
//       fichier N EXISTE PAS (le composant vit dans `src/modules/abschluss`).
//
//  ⑫ 23.09.2026 — TROISIEME TOUR : LE LOT SE CONTREDISAIT, ET LA
//    CONTRADICTION TOMBAIT DU COTE DU VERT. Six reparations, dans cet ordre
//    de gravite.
//     ① LE PASS SUR UNE CARTE TROUVEE EST SUPPRIME. « medizinisch-hochladen »
//       rendait PASS sur une carte medicale reconnue au SEUL couple porteur +
//       echeance de la serie d essai, pendant que « medizinisch-loeschen »
//       declarait ce meme predicat insuffisant et refusait pour cela de
//       toucher la carte. La carte n affiche que 🔒 type, 👤 porteur et
//       ⏳ echeance : un G25 du monde expirant en octobre 2027 rendait donc
//       PASS a un geste qui n avait rien ecrit. Le chemin est retire ; la
//       carte trouvee est NOMMEE, et le geste juge sur la sienne.
//     ② LE SEUL 🗑 QUI TOMBE SUR DE L ARGENT DU CAHIER NE VISE PLUS PAR UNE
//       SOUS-CHAINE. `auch: ["0,47"]` est un `includes` : « 130,47 € » le
//       satisfait. Une position de Verpflegung du monde sur B01 pouvait
//       devenir la cible UNIQUE et partir au Papierkorb. Voir `betragRe` et
//       `auchRe` : frontiere gauche exigee, et le verdict juge par
//       `betragGenau` parce que `hatBetrag` du helper commun a le meme trou.
//     ③ LA PORTE DE RETOUR SE CONSTATE AVANT DE POSER, ET PAS SEULEMENT SA
//       GARDE DE MOIS. Le 17.09 avait prouve que `kostenSpeichern` et
//       `psaBestellungLiefern` franchissent la meme `monatsWache` que leurs
//       retours : vrai, mais incomplet. `rueckwegRolleWache` n est appelee
//       QUE par `kostenWiederherstellen` et `psaLieferungStornieren`
//       (chercher ces trois noms dans src/modules/verwaltung/repository.js) :
//       la garde de ROLE du retour n est franchie par AUCUN aller. « ＋
//       Verpflegung » et « psa-livraison » lisent donc a l ecran, AVANT de
//       poser, qu un bouton de retour leur est rendu ; sinon BLOCKED, rien
//       n est ecrit. C est d autant plus vrai pour la livraison que sa
//       Kostenposition nait `verteilungsregel: "pro_kopf_tag"` et
//       `baustelle: null` (chercher `psaBestellungLiefern`) : elle se repand
//       sur toute la campagne, ce n est pas un objet isole.
//     ④ UN MOIS DANS UN REFUS N EST PLUS UNE DATE COMPLETE. `\b` apres « 11 »
//       est satisfait par le tiret : « 2026-11-16 » se lisait « 2026-11 », et
//       ce lot ECRIT des pieces au 16.11.2026. Un refus citant une date
//       complete aurait fait passer quatre gestes de FAIL a BLOCKED. Le motif
//       exige maintenant qu aucun chiffre ne suive le mois.
//     ⑤ LE REPLI DE LA PREUVE D ARCHIVAGE NE DEMANDE PLUS UNE DATE QUE
//       L ARCHIVE N ECRIT PAS. La carte archivee ne rend que 🗃 type, la
//       pastille « entfernt · <date de retrait> » et son bouton de retour
//       (chercher `data-archiv=`) : exiger l echeance dans son texte rendait
//       FAIL a coup sur, en accusant l app d une destruction imaginaire.
//     ⑥ UN RETOUR RATE RESTE FAIL MEME QUAND L ECRAN DE PREUVE MANQUE, et
//       chaque sortie qui laisse une piece derriere elle la NOMME avec le
//       geste qui la repare a la main.
//
//  ⑬ 23.09.2026 — QUATRIEME TOUR : UN ECHEC RANGE DANS `lu` EST UN ECHEC
//    CACHE, ET UN INSTRUMENT MUET REND UN GESTE INJOUABLE. Cinq reparations.
//
//     ① LE RESIDU DE LA LIVRAISON PSA GOUVERNE LE VERDICT. Quand un tour
//       precedent laissait une commande « geliefert » et que la reprise de ce
//       tour-ci echouait, l echec allait dans `lu.rueckstand` et le geste
//       continuait jusqu au PASS. Le pupitre lit un statut, pas un champ de
//       trace. Et ce residu-la n est PAS « son propre objet d essai » : la
//       commande et le stock portent la marque du lot, mais la Kostenposition
//       que `psaBestellungLiefern` pose avec elle nait
//       « verteilungsregel: pro_kopf_tag » et « baustelle: null » — 99 €
//       repandus sur TOUTE la campagne, dans la rentabilite du Statistiker.
//       Remise en etat ratee au sens plein : FAIL, motif qui nomme chaque
//       Lieferant, le montant, la date et le geste manuel — et surtout, sortie
//       AVANT de booker quoi que ce soit, sinon on empile un second residu.
//       Les residus sont desormais TOUS repris et TOUS nommes, plus seulement
//       `rest[0]`.
//
//     ② LE RETOUR DES KOSTEN NE S EMPILE PLUS. Meme forme, gravite moindre :
//       une piece du Papierkorb est INERTE (`kostenPapierkorb` est un tableau
//       separe ; `kostenSumme(vw.kostenPositionen)` et le Statistiker
//       — `(vw.kostenPositionen || []).map(ausVerwaltung)`, statistik/hooks.js —
//       ne lisent que l autre). Aucun euro du cahier n est faux : ce n est
//       donc pas un FAIL. Mais reposer une piece a chaque tour pour la
//       retirer faisait grossir la corbeille d une ligne par tour. Le geste
//       reprend chaque residu par son `data-testid` (identite, jamais rang),
//       et s il en reste un il rend BLOCKED sans rien poser, en disant ce que
//       rejouer ECRIRAIT, la precondition, et qui la pose.
//
//     ③ LA SUPPRESSION MEDICALE NE POUVAIT PAS ABOUTIR, ET ELLE DEPOSAIT UNE
//       PIECE ART. 9 PAR TOUR SANS JAMAIS LA REPRENDRE. `frageWort` ecrivait
//       le mot dans le PREMIER `.frage-voll` de la boite ; or `Bestaetigen.jsx`
//       rend le bloc `eingabe` AVANT le bloc `wort` et les deux champs
//       partagent cette classe. Le mot tombait dans le Grund, le bouton
//       restait ferme, et le motif accusait « la confirmation forte » — qui
//       marche tres bien. Le mot va maintenant dans le bloc qui porte un <b>,
//       le motif dans l autre, et les deux verrous de `frei` tombent ensemble.
//       C est la seule ancre du lot qui ne retirait pas ce qu elle posait.
//
//     ④ HUIT BOUTONS SE VISAIENT PAR UN MOT QUE tt() TRADUIT. « Speichern »,
//       « Abbrechen », « Erfassen », « Kostenposition », « PSA-Artikel »,
//       « Bestellung », « Hochladen », « Abwesenheit erfassen » : tous
//       traduits dans les cinq autres langues, donc tous ces gestes sortaient
//       BLOCKED hors allemand, en accusant une app qui rendait le bouton. Ce
//       n est jamais un faux vert, mais c est un faux rouge : le tableau
//       `WORTE` liste les six graphies, tirees de src/i18n.auto.js, l allemand
//       d abord.
//
//     ④bis LA SEULE EXCEPTION ASSUMEE A « CHAQUE ANCRE RETIRE CE QU ELLE A
//       POSE », ECRITE ICI POUR QU ON N AIT PLUS A LA REDECOUVRIR. Les deux
//       ancres medicales de LECTURE (« hochladen », et « oeffnen » quand M15
//       ne porte aucune piece) laissent leur carte derriere elles. Ce n est
//       PAS une delegation a une autre ancre — « medizinisch-loeschen »
//       depose et retire la SIENNE, il ne ramasse jamais celle des voisines.
//       C est une dette declaree, et elle est preferable au retrait : retirer
//       une piece medicale, c est l ARCHIVER (`dokumentLoeschen` pose
//       `deletedAt`) et sonner le salarie une fois de plus par tour, pour
//       prouver un fait qui est deja prouve par la relecture. La serie de
//       vingt-cinq echeances borne la dette et rend BLOCKED en appelant le
//       pupitre quand elle s epuise. Les ancres qui posent de l ARGENT, elles,
//       reprennent toutes ce qu elles ont pose, sans exception.
//
//     ⑤ DEUX JUSTIFICATIONS FAUSSES DONT LA CONCLUSION TENAIT. `null >= 0`
//       vaut TRUE : ce n est pas ce test qui ferme la porte de l essai a vide
//       (voir le geste de Verpflegung pour la vraie raison, mesuree des deux
//       cotes). Et le temoin du 🗑 releve avant de poser est une CEINTURE, pas
//       la porte : le 🗑 des Kosten est rendu sans aucune condition de role.
//       Se croire garde par ce qui ne garde rien, c est etre expose le jour ou
//       le vrai verrou bouge.
//
//  ⑭ 24.09.2026 — LES TROIS ROUGES MEDICAUX N ETAIENT PAS DANS L APP, ET LE
//    LOT NE RETIRAIT PAS CE QU IL POSAIT. Quatre reparations.
//
//     ① LA CARTE ETAIT LA, EN CAPITALES. Le tour 4 (23.09, 21 h 13) a rendu
//       FAIL « ne se relit pas apres 180 s » alors que la porte avait dit
//       « ✓ Medizinisches Dokument gespeichert » en 4 s — et le geste SUIVANT
//       trouvait deja l echeance prise (`echeances_prises` de « oeffnen » :
//       2027-10-09, celle que « hochladen » venait de poser). La carte porte
//       le porteur dans `<span className="kf-chip grau">👤 {d.maName}</span>`
//       (VerwaltungBereich.jsx, chercher `data-dokument=`), et `.kf-chip` est
//       peint `text-transform:uppercase` (src/styles.js, chercher
//       `.kf-chip{font-size`). `innerText` rend ce qui est PEINT :
//       « 👤 M15 BURAK ŞAHIN », que « M15 Burak Şahin » ne contient pas. Le
//       filtre `auch: [maName]` rejetait donc TOUTES les cartes de M15, et
//       « oeffnen » lisait `karten_des_traegers: 0` sur six cartes presentes.
//       C est la lecon « un format qui ne colle pas se lit comme une
//       absence », en capitales. La relecture medicale compare desormais aussi
//       le `textContent` (le texte du DOM, que le CSS ne transforme pas) : le
//       drapeau `roh` de `op()`, pose par les seuls appels medicaux — les
//       lignes de Kosten et de PSA gardent exactement leur lecture d hier.
//     ② CHAQUE ANCRE MEDICALE RETIRE SA PIECE, ET RELIT LE RETRAIT. Le ④bis
//       ci-dessus (« la seule exception assumee ») est REVOQUE : un PASS
//       depend de la relecture de son retrait. La piece de CE lauf repart par
//       les deux portes de la maison, dans l ordre qu elles exigent — « 🗑 »
//       (`dokumentLoeschen`, mot LÖSCHEN + motif, archive) puis, dans
//       « 🗃 Archivierte Dokumente » du dossier, « 🗑 Endgültig löschen »
//       (`dokumentEndgueltigLoeschen`, motif, Art. 17 : la Personalakte, le
//       binaire et sa ligne d index partent). Les deux se visent par
//       l IDENTITE (`data-dokument` puis `data-archiv`, le meme id), jamais par
//       une date. « oeffnen » ne vise plus une carte TROUVEE : ouvrir la
//       piece d un homme du monde ecrit une ligne Art. 9 que rien ne reprend ;
//       il depose la sienne, l ouvre, la retire.
//     ③ LA PORTE DE RETOUR SE MESURE AVANT DE POSER. La purge juge
//       `monatsWache(alt.deletedAt)`, c est-a-dire le mois COURANT : chaque
//       geste lit d abord les mois clos a l ecran « Monat & Statistik »
//       (`monatOffen`, module partage) et ne depose RIEN si le mois de
//       l horloge est clos ou illisible.
//     ④ LES SIX PIECES LAISSEES PAR LES TOURS DU 17.09 ET DU 23.09 SONT
//       REPRISES, PAR LEUR ECHEANCE NOMMEE AU REGISTRE. `MED_REST_BEKANNT`
//       liste les six echeances que BEWEIS-BE-verwaltung.jsonl nomme comme
//       deposees par ce lot (toutes « Psychologische Untersuchung », toutes
//       sur M15) ; aucune n existe dans le monde seme (WELT-D0-DUMP et
//       WELT-VOLL-DUMP : les pieces medicales de M15 expirent le 31.12.2027).
//       Une echeance portee par DEUX cartes, ou par une carte d un autre
//       type, n est pas touchee : elle est nommee.
//    Ce qui reste au monde apres un tour vert : les lignes de Verlauf
//    (`dokument_erfasst`, `dokument_geloescht`, `dokument_endgueltig_geloescht`,
//    `medizinisch_geoeffnet`), la ligne du ZUGRIFFSPROTOKOLL (Art. 9 : le
//    journal d un acces survit a la piece, c est son objet), et les cloches
//    que les deux portes sonnent (« Dokument aus deiner Personalakte
//    entfernt » et « Dokument endgültig gelöscht » chez M15, une chez
//    dispo:verwaltung) — chacune porte le motif marque du lot.
// ============================================================
import { monatOffen, dateiInFeld } from "./_verwaltung-gemeinsam.mjs";
import {
  // `hatBetrag` n est plus importe : il n ancre pas le montant a gauche
  // (voir `betragGenau` plus bas), et un lot qui garde les deux finit par
  // rappeler le mauvais.
  warten, tagLabelsVon, zahl, eur,
  maName, baustelleName, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// ---------- les pieces que ce lot pose, toutes marquees ----------
const MARKE = "VT2609-BE";

/** LE JETON DE CE LAUF (point ⑧ de l en-tete). Il est pris une fois, au
 *  chargement du module, a l horloge du poste — jamais a celle de la page, que
 *  la campagne deplace. Tout ce que ce lot pose et doit RELIRE le porte :
 *  sans lui, la relecture d une liste triee par date rend la piece du premier
 *  lauf et la mesure est vraie avant meme le geste. */
const LAUF = String(Date.now()).slice(-9);

const KOST_BEZ = `${MARKE} Ausbildung (Kostenposition)`;
const KOST_BEZ_LAUF = `${KOST_BEZ} #${LAUF}`;        // ce que CE lauf ecrit et relit
const KOST_BETRAG = 12.34;
const KORB_BEZ = `${MARKE} Kostenposition zum Entfernen`;
const KORB_BEZ_LAUF = `${KORB_BEZ} #${LAUF}`;        // la piece que CE lauf retire puis ramene
const KORB_BETRAG = 9.99;

/** LE JOUR DES PIECES QU IL FAUDRA DEFAIRE (17.09.2026, apres l accident).
 *
 *  MESURE. Au second tour, deux gestes de ce lot ont DEFAIT ce qu ils venaient
 *  de poser et la porte a REFUSE le retour : la Kostenposition d essai est
 *  restee au Papierkorb, la livraison PSA est restee « geliefert » avec ses
 *  99 € dans la rentabilite d octobre. Cause exacte, et elle n est pas dans
 *  l ecran : `kostenWiederherstellen` (repository.js:2479) et
 *  `psaLieferungStornieren` (repository.js:2713) appellent tous deux
 *  `monatsWache` sur la DATE DE LA PIECE, et le mois 2026-10 a ete clos par un
 *  autre lot PENDANT le balayage — entre le retrait (12,5 s, passe) et le
 *  retour (refuse). Le retrait, lui, avait franchi la meme garde une minute
 *  plus tot : la fenetre etait ouverte a l aller, fermee au retour.
 *
 *  DECISION (regle F : verifier la porte de RETOUR avant de poser). Une piece
 *  que le geste devra defaire ne se date plus dans un mois que la campagne
 *  peut clore sous elle. Elle se date au 16.11.2026 — hors des quatorze jours
 *  du cahier, hors des mois que le Lohn cloture (2026-09, 2026-10), le meme
 *  jour que la saisie telephonique de ce lot. Et le controle est GRATUIT :
 *  `kostenSpeichern` (repository.js:2390) et `psaBestellungLiefern`
 *  (repository.js:2670) passent DEJA par `monatsWache` sur cette date — si le
 *  mois etait clos, l ALLER serait refuse et rien ne serait pose. Poser reussi
 *  vaut donc preuve que la porte de retour est ouverte. */
const RUECK_TAG = "2026-11-16";
/** Le montant de Verpflegung est la SEULE marque possible de cette ligne : sa
 *  designation (« Verpflegung <chantier> ») est fabriquee par l app, pas par
 *  nous. Il tient sous l euro, et il est propre a ce lauf — c est par lui que
 *  le geste retrouve SA position pour la reprendre. */
const VPF_BETRAG = Number((0.11 + (Number(LAUF) % 89) / 100).toFixed(2));
const VPF_CENT = VPF_BETRAG.toFixed(2).replace(".", ",");  // « 0,47 », tel que l ecrit euro()

/** L EXPRESSION ANCREE DU MONTANT, ET POURQUOI ELLE REMPLACE LE TEXTE NU.
 *
 *  MESURE (23.09). Le seul 🗑 de ce lot qui tombe sur de l argent du cahier
 *  visait sa ligne par `auch: [VPF_CENT]`, c est a dire par la sous-chaine
 *  « 0,47 » cherchee avec `includes`. « 10,47 € », « 20,47 € » et
 *  « 130,47 € » la contiennent toutes : sur le chantier B01 du cahier, une
 *  position de Verpflegung du monde a l un de ces montants devenait la cible
 *  UNIQUE tant que la ligne du lauf n etait pas arrivee, et partait au
 *  Papierkorb avec un motif signe de la sonde. Un montant se lit avec sa
 *  frontiere gauche, jamais autrement.
 *
 *  `hatBetrag` du helper commun (_vt2609-gemeinsam.mjs, chercher
 *  `export const hatBetrag`) souffre du meme defaut d ancre a gauche : son
 *  motif est « 0,47[espaces]*€ », que « 10,47 € » satisfait. Le helper est
 *  partage et ne se touche pas depuis ici ; ce lot juge donc ses propres
 *  montants avec `betragGenau`, qui exige qu aucun chiffre, point ni virgule
 *  ne precede le nombre. */
const betragRe = (n) => `(^|[^0-9.,])${Number(n).toFixed(2).replace(".", ",")}\\s*€`;
const betragGenau = (txt, n) => new RegExp(betragRe(n)).test(String(txt || "").replace(/\s+/g, " "));
const VPF_RE = betragRe(VPF_BETRAG);
const ART_KORB = `${MARKE} Schutzhandschuhe`;        // l article du geste « corbeille »
const ART_LIEFER = `${MARKE} Warnweste`;             // l article du geste « livraison »
const LIEFERANT = `${MARKE} Lieferant ${LAUF}`;      // la marque de la commande de CE lauf
const BEST_BETRAG = 55.5;                            // la commande simple
const LIEFER_MENGE = 5;
const LIEFER_BETRAG = 99;
const MED_MA = "m15";                                // le porteur des pieces medicales d essai

/** LES DEUX SERIES D ECHEANCES D ESSAI (point ⑦). Le formulaire medical n offre
 *  aucun champ libre : l echeance est la seule marque qu une piece puisse
 *  porter. Les gestes prennent dans leur serie la premiere date que PERSONNE ne
 *  porte encore ; quand la serie est epuisee, ils rendent BLOCKED plutot que de
 *  reprendre une carte trouvee. Vingt-cinq jours d octobre : la borne est aussi
 *  un signal au pupitre (« viens ramasser les pieces d essai de M15 »). */
const ablaufReihe = (jahr) => Array.from({ length: 25 }, (_, i) => `${jahr}-10-${String(7 + i).padStart(2, "0")}`);
const MED_REIHE_LESEN = ablaufReihe(2027);           // les pieces qu on depose et qu on ouvre
const MED_REIHE_LOESCHEN = ablaufReihe(2028);        // la piece qu on retire (elle part a l archive)
const ABW_MA = "m15";
const ABW_START = "2026-11-16";                      // hors des quatorze jours du cahier

// Les pictogrammes de section : le seul nom qu aucune traduction ne touche.
const Z_KOSTEN = { zeichen: "💶" };
const Z_KOSTEN_FORM = { zeichen: "💶", inneres: ".kf-item.blau" };
const Z_MED = { zeichen: "🔒" };
const Z_MED_FORM = { zeichen: "🔒", inneres: ".kf-item.blau" };
const Z_PROTOKOLL = { zeichen: "📋" };
const Z_RADAR = { zeichen: "⚠" };
const Z_BESTAND = { zeichen: "🦺" };
const Z_BESTAND_FORM = { zeichen: "🦺", inneres: ".kf-item.blau" };
const Z_BESTELL = { zeichen: "🛒" };
const Z_BESTELL_FORM = { zeichen: "🛒", inneres: ".kf-item.blau" };
const Z_TELEFON = { zeichen: "☎" };
// L Unterlagenkasten (ecran « Dokumente & Scheine ») : son titre est
// `tt("UNTERLAGENKASTEN — JE MITARBEITER")`, donc traduit ; son pictogramme,
// non (VerwaltungBereich.jsx l.241). C est la que l archive se lit.
const Z_KASTEN = { zeichen: "🗄️" };

// ============================================================
//  L OUTIL : UN SEUL POINT D ENTREE DANS LA PAGE.
//
//  Toutes les mesures et tous les gestes passent par `op()`. Ecrire dix
//  `page.evaluate` recopiant chacun son resolveur de section, c est dix
//  occasions de les ecrire differemment ; la maison a deja paye ce prix
//  ailleurs (RueckwegKnopf, en tete de son fichier). Un seul aiguillage, lu
//  une fois, et chaque commande nomme ce qu elle n a pas trouve.
// ============================================================
function op(page, b) {
  return page.evaluate((b) => {
    const N = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

    /** La racine d une commande : un selecteur CSS, ou la section reperee par
     *  le pictogramme de son en-tete (`.sec-n`), eventuellement restreinte a
     *  un descendant (`inneres`). */
    // Un pictogramme peut porter un selecteur de variante (U+FE0F : « 🗄️ »
    // contre « 🗄 ») selon la police et le systeme. Il se compare sans lui.
    const Z = (s) => N(s).replace(/️/g, "");
    const wurzel = (spec) => {
      const s = spec || {};
      if (s.sel) return document.querySelector(s.sel);
      const sections = [...document.querySelectorAll("section.sec")];
      const sec = sections.find((x) => {
        const z = x.querySelector(".sec-n");
        const t = x.querySelector(".sec-t");
        if (s.zeichen && Z(z && z.innerText) === Z(s.zeichen)) return true;
        if (s.titel && N(t && t.innerText).toUpperCase().includes(String(s.titel).toUpperCase())) return true;
        return false;
      });
      if (!sec) return null;
      return s.inneres ? sec.querySelector(s.inneres) : sec;
    };

    const sektionsListe = () => [...document.querySelectorAll("section.sec")].map((x) => ({
      zeichen: N((x.querySelector(".sec-n") || {}).innerText),
      titel: N((x.querySelector(".sec-t") || {}).innerText).slice(0, 60),
    })).slice(0, 40);

    /** Les pastilles d un element : leur CLASSE porte le statut, pas leur mot. */
    const chipsVon = (e) => [...e.querySelectorAll(".kf-chip")].map((c) => ({
      klasse: N(c.className).replace(/^kf-chip\s*/, "").replace(/\s*tnum\s*/, " ").trim(),
      text: N(c.innerText).slice(0, 60),
    }));

    const zeileVon = (e) => ({
      text: N(e.innerText).slice(0, 320),
      // 24.09 — le texte du DOM, que le CSS ne met pas en capitales (⑭ ①).
      roh: N(e.textContent).slice(0, 320),
      // L IDENTITE de la ligne quand le magasin la donne : la carte du
      // Papierkorb porte `data-papierkorb`, celle de l archive `data-archiv`.
      // Un identifiant ne se traduit pas, ne se trie pas et ne se confond pas
      // avec la carte voisine du meme type — c est par lui qu on prouve qu une
      // piece NEUVE est arrivee la, et non qu il y en avait deja une.
      // 23.09 — LA CARTE MEDICALE PORTE SON IDENTITE DEPUIS LE 17.09, ET ON LA
      // JETAIT. `data-dokument={d.id}` a ete ajoute a la carte de la section 🔒
      // (VerwaltungBereich.jsx, chercher `data-dokument=`) exactement pour ce
      // probleme : « deux pieces du meme type, sur le meme homme, avec la meme
      // echeance etaient indiscernables — et c est sur elles qu on clique
      // löschen ». La carte archivee porte `data-archiv` avec LE MEME id : la
      // preuve d archivage se fait donc sur une identite, plus sur une date.
      datenId: e.getAttribute ? (e.getAttribute("data-archiv") || e.getAttribute("data-papierkorb") || e.getAttribute("data-dokument") || null) : null,
      // Le titre de la ligne : le nom de la carte (`.kf-item-t`) ou la première
      // cellule. C est lui qui nomme la pièce quand le reste de la ligne
      // porte des pastilles et des boutons.
      titel: N(((e.querySelector(".kf-item-t") || e.querySelector("td") || {}).innerText) || "")
        .replace(/^[^\p{L}\p{N}]+/u, "").slice(0, 80),
      // 23.09 — LE STOCK SE LIT DANS SA CELLULE, PAS DANS LE TEXTE DE LA
      // LIGNE. La cellule « Bestand » s ecrit `{a.bestand} {a.einheit}`
      // (VerwaltungBereich.jsx, chercher `data-lbl={tt("Bestand")}`) : l unite
      // est une DONNEE, elle ne passe par aucun tt(), et un article cree
      // ailleurs qu ici peut porter « Set » ou « Stk ». Un motif a unites
      // figees (« Stück|Paar|St. ») rendrait alors « aucun chiffre lisible »
      // sur une ligne parfaitement lisible. Cette cellule est la seule du
      // tableau a porter a la fois `mono` et `b` — le nom de l article n a que
      // `b`, le minimum n a que `r mono`.
      bestandZelle: (() => {
        const td = e.querySelector ? e.querySelector("td.mono.b") : null;
        return td ? N(td.innerText).slice(0, 40) : null;
      })(),
      knoepfe: [...e.querySelectorAll("button")].filter(sichtbar).map((b2) => N(b2.innerText).slice(0, 40)),
      testids: [...e.querySelectorAll("[data-testid]")].map((b2) => b2.getAttribute("data-testid")),
      chips: chipsVon(e),
      statusChip: (() => {
        const td = [...e.querySelectorAll("td")].find((x) => x.querySelector(".kf-chip"));
        const alle = [...e.querySelectorAll("td .kf-chip")];
        const c = alle.length ? alle[alle.length - 1] : (td ? td.querySelector(".kf-chip") : null);
        return c ? { klasse: N(c.className).replace(/^kf-chip\s*/, "").trim(), text: N(c.innerText) } : null;
      })(),
    });

    const zeilenVon = (w, sel) => [...w.querySelectorAll(sel || "tbody tr")].filter(sichtbar);

    /** LE FILTRE D UNE LIGNE : le texte principal, ET les temoins qu on exige
     *  EN PLUS. Une cible choisie sur deux criteres doit se relire sur les
     *  deux : chercher « l echeance seule » dans une liste qui rend les pieces
     *  de TOUS les salaries tient un geste rouge pour la carte d un voisin.
     *
     *  23.09 — UN TEMOIN DE TEXTE NU EST UNE SOUS-CHAINE, ET CELA A FAILLI
     *  COUTER UNE LIGNE D ARGENT DU CAHIER. `auch: ["0,47"]` servait a viser
     *  la position de Verpflegung de CE lauf pour la 🗑 ; or `includes` ne
     *  connait aucune frontiere : « 10,47 € », « 20,47 € » et « 130,47 € » la
     *  satisfont toutes. Quand la position du lauf n est pas encore arrivee,
     *  une ligne du monde a « 130,47 € » devenait la cible UNIQUE et partait
     *  au Papierkorb. `auchRe` existe pour cela : le temoin s y ecrit comme
     *  une EXPRESSION ancree, jamais comme un morceau de texte. */
    //  24.09 — `b.roh` : le texte du DOM EN PLUS du texte peint. Une pastille
    //  `.kf-chip` est peinte en capitales (styles.js) : son `innerText` ne
    //  contient plus « M15 Burak Şahin ». Seuls les appels medicaux posent ce
    //  drapeau (voir ⑭ ① en tete) ; les montants (`auchRe`) restent jugés sur
    //  le texte peint, ancre a gauche, comme avant.
    const passt = (e, treffer, auch, auchRe) => {
      const t = N(e.innerText);
      const roh = b.roh ? N(e.textContent) : "";
      const hat = (x) => t.includes(x) || (!!b.roh && roh.includes(x));
      if (treffer && !hat(treffer)) return false;
      if (!(auch || []).every((a) => hat(a))) return false;
      return (auchRe || []).every((r) => { try { return new RegExp(r).test(t); } catch { return false; } });
    };

    /** VISER UNE PIECE PAR SON IDENTITE, PAS PAR SON TEXTE. Le seul argument
     *  qui prouve qu une carte est CELLE QUE LA SONDE VIENT DE DEPOSER est son
     *  identifiant : aucune langue ne le touche, aucune homonymie ne le
     *  partage, et la carte archivee le reprend sous `data-archiv`. */
    const identVon = (e) => (e.getAttribute
      ? (e.getAttribute("data-dokument") || e.getAttribute("data-archiv") || e.getAttribute("data-papierkorb") || null)
      : null);

    /** Le clic vise la FEUILLE, jamais l emballage, et jamais un bouton ferme. */
    const klickFeuille = (kandidaten) => {
      const feuilles = kandidaten.filter((e) => !kandidaten.some((o) => o !== e && e.contains(o)));
      const el = (feuilles.length ? feuilles : kandidaten)
        .sort((a, c) => N(a.innerText).length - N(c.innerText).length)[0];
      if (!el) return null;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const r = el.getBoundingClientRect();
      // Un element hors de la fenetre reste « clique » sans effet : on mesure
      // ou tombe le clic avant de conclure quoi que ce soit.
      el.click();
      return { text: N(el.innerText).slice(0, 60), rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    };

    const boutons = (w) => [...w.querySelectorAll("button, a[role=button], .linkbtn")]
      .filter((e) => sichtbar(e) && !(e.disabled || e.getAttribute("aria-disabled") === "true"));

    const setzeWert = (el, wert) => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      if (el.tagName === "SELECT") {
        const opts = [...el.options];
        const o = opts.find((x) => N(x.text) === N(wert))
          || opts.find((x) => N(x.text).toLowerCase().includes(String(wert).toLowerCase()))
          || opts.find((x) => x.value === String(wert));
        if (!o) return { ok: false, grund: `option « ${wert} » absente`, offert: opts.map((x) => N(x.text)).slice(0, 20) };
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, o.value);
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, gewaehlt: N(o.text) };
      }
      if (el.type === "checkbox" || el.type === "radio") {
        if (!!el.checked !== !!wert) el.click();
        return { ok: true, gewaehlt: !!el.checked };
      }
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, gelesen: el.value };
    };

    const frageBox = () => document.querySelector(".frage-box");

    switch (b.op) {
      // ---------- lectures ----------
      case "sektionen":
        return sektionsListe();

      case "sektion": {
        const w = wurzel(b.spec);
        if (!w) return { da: false, sektionen: sektionsListe() };
        return { da: true, titel: N((w.querySelector(".sec-t") || {}).innerText), text: N(w.innerText).slice(0, b.max || 2000) };
      }

      case "zeilen": {
        const w = wurzel(b.spec);
        if (!w) return { da: false, grund: "section absente", sektionen: sektionsListe() };
        let zs = zeilenVon(w, b.zeilenSel);
        // Le compte se fait DANS la page, avant toute troncature : `n` est le
        // nombre reel de lignes qui repondent, `zeilen` n en est qu un extrait.
        // Compter sur un extrait ferait lire une absence la ou la liste est
        // seulement plus longue que le plafond.
        if (b.treffer || (b.auch || []).length || (b.auchRe || []).length) zs = zs.filter((e) => passt(e, b.treffer, b.auch, b.auchRe));
        if (b.ident) zs = zs.filter((e) => identVon(e) === b.ident);
        return { da: true, n: zs.length, zeilen: zs.map(zeileVon).slice(0, b.max || 12) };
      }

      case "labels": {
        const w = wurzel(b.spec);
        if (!w) return { da: false };
        return {
          da: true,
          labels: [...w.querySelectorAll("label")].map((l) => N(l.innerText).slice(0, 48)),
          felder: [...w.querySelectorAll("input, textarea, select")].filter(sichtbar).length,
          knoepfe: boutons(w).map((x) => N(x.innerText).slice(0, 40)),
          gesperrt: [...w.querySelectorAll("button")].filter((x) => x.disabled)
            .map((x) => ({ text: N(x.innerText).slice(0, 40), titel: N(x.getAttribute("title")) })),
        };
      }

      case "frageLesen": {
        const f = frageBox();
        if (!f) return { da: false };
        const wortB = [...f.querySelectorAll(".frage-lbl b")].map((x) => N(x.innerText)).filter(Boolean);
        const ok = f.querySelector(".m-actions button.btn-prim");
        return {
          da: true, text: N(f.innerText).slice(0, 700),
          wort: wortB[0] || null,
          hatEingabe: !!f.querySelector(".frage-voll"),
          knoepfe: [...f.querySelectorAll(".m-actions button")].map((x) => N(x.innerText)),
          okOffen: !!ok && !ok.disabled,
        };
      }

      case "toasts":
        return [...document.querySelectorAll('[data-testid="toast"]')]
          .map((t) => ({ text: N(t.innerText).slice(0, 200), typ: t.getAttribute("data-typ") || "" }));

      // ---------- gestes ----------
      case "knopf": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "section absente", sektionen: sektionsListe() };
        const tous = boutons(w);
        const kand = tous.filter((e) => (b.genau ? N(e.innerText) === b.txt : N(e.innerText).includes(b.txt)));
        const r = klickFeuille(kand);
        if (!r) return { ok: false, grund: `aucun bouton actif « ${b.txt} »`, gesehen: tous.map((x) => N(x.innerText).slice(0, 40)).slice(0, 30) };
        return { ok: true, ...r };
      }

      case "zeileKnopf": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "section absente", sektionen: sektionsListe() };
        let zs = zeilenVon(w, b.zeilenSel).filter((e) => passt(e, b.treffer, b.auch, b.auchRe));
        // L IDENTITE PASSE AVANT LE TEXTE : quand la sonde sait QUELLE piece
        // elle vise, aucune homonymie ne peut plus deplacer le clic.
        if (b.ident) zs = zs.filter((e) => identVon(e) === b.ident);
        if (!zs.length) return { ok: false, grund: `aucune ligne ne porte ${b.ident ? `l identifiant « ${b.ident} »` : `« ${[b.treffer, ...(b.auch || []), ...(b.auchRe || [])].filter(Boolean).join(" » et « ")} »`}`, gesehen: zeilenVon(w, b.zeilenSel).map((e) => N(e.innerText).slice(0, 90)).slice(0, 12) };
        // Deux corbeilles voisines peuvent porter le même nom d article (celle
        // des PSA-Artikel et celle des Bestellungen) : quand la cible se nomme
        // par son `data-testid`, seules les lignes qui le portent comptent.
        if (b.testidPraefix && zs.length > 1) {
          const mitId = zs.filter((e) => [...e.querySelectorAll("[data-testid]")]
            .some((x) => String(x.getAttribute("data-testid") || "").startsWith(b.testidPraefix)));
          if (mitId.length) zs = mitId;
        }
        if (zs.length > 1 && !b.mehrfachOk) return { ok: false, grund: `${zs.length} lignes portent « ${[b.treffer, ...(b.auch || []), ...(b.auchRe || [])].filter(Boolean).join(" » et « ")} » : la cible n est pas unique`, gesehen: zs.map((e) => N(e.innerText).slice(0, 90)) };
        const z = zs[0];
        const tous = boutons(z);
        const kand = b.testidPraefix
          ? tous.filter((e) => String(e.getAttribute("data-testid") || "").startsWith(b.testidPraefix))
          : tous.filter((e) => (b.genau ? N(e.innerText) === b.txt : N(e.innerText).includes(b.txt)));
        const r = klickFeuille(kand);
        if (!r) return { ok: false, grund: `la ligne n offre pas « ${b.testidPraefix || b.txt} »`, knoepfe: tous.map((x) => N(x.innerText).slice(0, 40)), testids: tous.map((x) => x.getAttribute("data-testid")).filter(Boolean), zeile: N(z.innerText).slice(0, 200) };
        return { ok: true, ...r, zeile: N(z.innerText).slice(0, 200) };
      }

      case "feld": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "formulaire absent", sektionen: sektionsListe() };
        const labs = [...w.querySelectorAll("label")];
        const lab = labs.find((l) => N(l.innerText).toLowerCase().startsWith(String(b.label).toLowerCase()));
        // 09.10.2026, audit lot 1 : une liste de la maison (JosanWahl, clause
        // 459) est un BOUTON `.jw-knopf`. La chercher comme « input, textarea,
        // select » la manquait, et le repli par position, qui ne comptait
        // pas les listes, tombait sur le champ SUIVANT : « ausbildung »
        // s ecrivait dans la Bezeichnung. Les deux voies comptent desormais
        // `.jw-knopf`, et une liste trouvee recoit un repere ; le choix se
        // fait hors de cet appel (`feld` plus bas).
        const markieren = (k) => {
          document.querySelectorAll("[data-be-ziel=\"vw3-feld\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
          (k.closest("label") || k.parentElement).setAttribute("data-be-ziel", "vw3-feld");
          return { ok: false, hauswahl: true, grund: "liste de la maison : choix par la feuille" };
        };
        let el = lab ? lab.querySelector("input, textarea, select, .jw-knopf") : null;
        let wegen = "label";
        if (!el && b.nth != null) {
          // La langue de l ecran n est pas toujours l allemand : quand le
          // libelle ne repond pas, on prend le champ a SA PLACE dans le
          // formulaire, et on le DIT.
          el = [...w.querySelectorAll("input, textarea, select, .jw-knopf")].filter(sichtbar)[b.nth] || null;
          wegen = "position";
        }
        if (!el) return { ok: false, grund: `champ « ${b.label} » absent`, labels: labs.map((l) => N(l.innerText).slice(0, 48)) };
        if (el.classList.contains("jw-knopf")) return { ...markieren(el), wegen };
        return { ...setzeWert(el, b.wert), wegen };
      }

      case "feldSel": {
        const w = wurzel(b.spec);
        if (!w) return { ok: false, grund: "section absente" };
        // 09.10.2026 : « select… » vise aussi la liste de la maison de memes
        // classes (`select.w-text` → `.jw.w-text > .jw-knopf`).
        const q = /^select/.test(b.sel) ? `${b.sel}, ${b.sel.replace(/^select/, ".jw")} > .jw-knopf` : b.sel;
        const el = [...w.querySelectorAll(q)].filter(sichtbar)[b.nth || 0];
        if (!el) return { ok: false, grund: `aucun champ « ${b.sel} » dans la section` };
        if (el.classList.contains("jw-knopf")) {
          document.querySelectorAll("[data-be-ziel=\"vw3-feld\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
          (el.closest("label") || el.parentElement).setAttribute("data-be-ziel", "vw3-feld");
          return { ok: false, hauswahl: true, grund: "liste de la maison : choix par la feuille" };
        }
        return setzeWert(el, b.wert);
      }

      case "detailsAuf": {
        const w = wurzel(b.spec) || document;
        const ds = [...w.querySelectorAll("details")];
        const ziel = b.treffer ? ds.filter((d) => N((d.querySelector("summary") || {}).innerText).includes(b.treffer)) : ds;
        for (const d of ziel) d.open = true;
        return { n: ziel.length, summaries: ds.map((d) => N((d.querySelector("summary") || {}).innerText).slice(0, 80)) };
      }

      case "frageGrund": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte de question n est ouverte" };
        const el = f.querySelector(".frage-voll");
        if (!el) return { ok: false, grund: "la boîte n offre pas de champ (.frage-voll)", text: N(f.innerText).slice(0, 300) };
        setzeWert(el, b.wert);
        return { ok: true, gelesen: el.value };
      }

      // 23.09, QUATRIEME TOUR — LE MOT PARTAIT DANS LE CHAMP DU MOTIF, ET
      // « medizinisch-loeschen » NE POUVAIT PAS ABOUTIR.
      //
      // MESURE. `src/components/Bestaetigen.jsx` rend le bloc `eingabe` AVANT
      // le bloc `wort`, et les DEUX champs portent la meme classe
      // `.frage-voll` (chercher `className="inp frage-voll"` : il y en a trois
      // occurrences, textarea comprise). La suppression d une piece medicale
      // passe `wort: tt("LÖSCHEN")` ET `eingabe: { label: tt("Grund"),
      // pflicht: true }` (VerwaltungBereich.jsx, chercher
      // `Medizinisches Dokument löschen?`) : `querySelector(".frage-voll")`
      // rendait donc le champ du MOTIF. Le mot y tombait, `wortEingabe`
      // restait vide, `const frei = wortStimmt(wort, wortEingabe) && textOk`
      // gardait le bouton ferme, et le geste sortait BLOCKED « la confirmation
      // forte n a pas abouti » — en accusant une confirmation qui fonctionne
      // parfaitement. Consequence invisible : chaque tour deposait une piece
      // Art. 9 de plus sur M15 sans jamais la reprendre.
      //
      // CE QUI VISE JUSTE. Le bloc du mot est le SEUL dont le `.frage-lbl`
      // porte un <b> (« Zum Bestätigen dieses Wort eingeben: <b>LÖSCHEN</b> » ;
      // le libelle du motif, lui, ne reçoit qu un « * » de `labelZusatz`). On
      // remplit ce champ-la avec le mot, et le champ de l autre bloc avec le
      // motif : les deux verrous de `frei` tombent ensemble ou pas du tout.
      case "frageWort": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte de question n est ouverte" };
        const bloecke = [...f.querySelectorAll(".frage-blk")].filter((bl) => bl.querySelector(".frage-voll"));
        const wortBlk = bloecke.find((bl) => bl.querySelector(".frage-lbl b"));
        const wortB = wortBlk ? N(wortBlk.querySelector(".frage-lbl b").innerText) : null;
        if (!wortB) return { ok: false, grund: "la boîte ne demande aucun mot de sécurité", text: N(f.innerText).slice(0, 300) };
        const el = wortBlk.querySelector(".frage-voll");
        if (!el) return { ok: false, grund: "la boîte demande un mot mais n offre aucun champ" };
        // Le motif obligatoire ferme le bouton tout autant que le mot absent.
        const grundBlk = bloecke.find((bl) => bl !== wortBlk);
        let grundFeld = null;
        if (grundBlk && b.grund) {
          const gEl = grundBlk.querySelector(".frage-voll");
          if (gEl) { setzeWert(gEl, b.grund); grundFeld = gEl.value; }
        }
        setzeWert(el, wortB);
        return { ok: true, wort: wortB, gelesen: el.value,
          grundFeld, felder: bloecke.length, grundVerlangt: !!grundBlk };
      }

      case "frageOk": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte de question n est ouverte" };
        const btn = f.querySelector(".m-actions button.btn-prim");
        if (!btn) return { ok: false, grund: "la boîte n offre pas de bouton de validation" };
        if (btn.disabled) return { ok: false, grund: `le bouton de validation reste fermé : ${N(btn.getAttribute("title")) || "sans motif affiché"}`, text: N(f.innerText).slice(0, 300) };
        btn.scrollIntoView({ block: "center", behavior: "instant" });
        btn.click();
        return { ok: true, label: N(btn.innerText) };
      }

      case "frageAbbrechen": {
        const f = frageBox();
        if (!f) return { ok: false, grund: "aucune boîte ouverte" };
        const btn = f.querySelector(".m-actions button.btn-ghost");
        if (btn) btn.click();
        return { ok: !!btn };
      }

      // ---------- le bloc « Verpflegung je Baustelle », qui n a pas de <label> ----------
      case "vpfZeilen":
        return [...document.querySelectorAll(".kos-vpf-z")].map((z) => {
          const chip = z.querySelector(".kf-chip");
          const inp = z.querySelector("input");
          return {
            name: N((z.querySelector(".kos-vpf-n") || {}).innerText),
            chip: chip ? N(chip.innerText) : null,
            wert: inp ? inp.value : null,
          };
        });

      case "vpfSetzen": {
        const z = [...document.querySelectorAll(".kos-vpf-z")]
          .find((x) => N((x.querySelector(".kos-vpf-n") || {}).innerText) === b.name);
        if (!z) return { ok: false, grund: `aucune ligne de chantier « ${b.name} »` };
        const inp = z.querySelector("input");
        if (!inp) return { ok: false, grund: "la ligne n offre pas de champ de montant" };
        return setzeWert(inp, b.wert);
      }

      case "vpfKnopf": {
        const z = [...document.querySelectorAll(".kos-vpf-z")]
          .find((x) => N((x.querySelector(".kos-vpf-n") || {}).innerText) === b.name);
        if (!z) return { ok: false, grund: `aucune ligne de chantier « ${b.name} »` };
        const kand = [...z.querySelectorAll("button")].filter((e) => sichtbar(e) && !e.disabled);
        const r = klickFeuille(kand);
        return r ? { ok: true, ...r } : { ok: false, grund: "la ligne n offre aucun bouton actif" };
      }

      // ---------- l ecran Anträge (legacy) ----------
      case "antragZeilen": {
        const zs = [...document.querySelectorAll(".antrag-row")];
        const ziel = b.treffer ? zs.filter((z) => N(z.innerText).includes(b.treffer)) : zs;
        return {
          n_gesamt: zs.length,
          n: ziel.length,
          zeilen: ziel.slice(0, 6).map((z) => {
            const sec = z.closest("section.sec");
            return {
              text: N(z.innerText).slice(0, 300),
              gruppeZeichen: sec ? N((sec.querySelector(".sec-n") || {}).innerText) : null,
              gruppeTitel: sec ? N((sec.querySelector(".sec-t") || {}).innerText) : null,
            };
          }),
          gruppen: [...document.querySelectorAll("section.sec")]
            .filter((s) => s.querySelector(".antrag-row") || /\(\d+\)\s*$/.test(N((s.querySelector(".sec-t") || {}).innerText)))
            .map((s) => ({ zeichen: N((s.querySelector(".sec-n") || {}).innerText), titel: N((s.querySelector(".sec-t") || {}).innerText) }))
            .slice(0, 10),
        };
      }

      default:
        return { ok: false, grund: `commande inconnue « ${b.op} »` };
    }
  }, b);
}

// ---------- les petits noms, pour que les gestes se lisent ----------
const sektion = (page, spec, max) => op(page, { op: "sektion", spec, max });
const sektionen = (page) => op(page, { op: "sektionen" });
const zeilen = (page, spec, treffer, zeilenSel, max, auch, auchRe) => op(page, { op: "zeilen", spec, treffer, zeilenSel, max, auch, auchRe });
// Le raccourci `knopf` a disparu au profit de `knopfWort` (voir le tableau
// WORTE plus bas) : garder les deux, c est rappeler le mauvais un jour de
// fatigue et rendre BLOCKED sur un écran qui parlait français.
const zeileKnopf = (page, spec, treffer, txt, extra) => op(page, { op: "zeileKnopf", spec, treffer, txt, ...(extra || {}) });
// 09.10.2026, audit lot 1 : LES LISTES DE LA MAISON. Quand `op` rend
// `hauswahl`, la liste reperee (`vw3-feld`) se choisit ici, par la feuille.
// Les valeurs ne sont plus dans le DOM : pour une liste a libelle traduit,
// le RANG de la valeur dans le catalogue de l app (copie, source citee) ;
// pour une liste de noms (Mitarbeiter, Artikel), le nom exact, « » valant
// le rang 0 (l option vide). « __erste__ » prend la premiere option qui ne
// commence pas par un tiret long, comme la voie native.
const VW3_KATALOG = {
  // verwaltung/logic.js l.1276 et l.1277
  kategorie: ["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "unterkunft", "frei"],
  verteilung: ["direkt", "pro_kopf_tag", "umsatzanteil"],
  // VerwaltungBereich.jsx l.2543 et l.2544
  status: ["offen", "bestellt"],
  // App.jsx l.12974 et l.12975 (formulaire ☎)
  art: ["krank", "urlaub"],
};
const VW3_FELD = { innerhalb: "[data-be-ziel=\"vw3-feld\"]", index: 0 };
async function vw3Waehlen(page, label, wert) {
  const katalog = VW3_KATALOG[String(label || "").toLowerCase()];
  const w = String(wert);
  if (katalog && katalog.includes(w)) {
    const r = await waehlen(page, null, VW3_FELD, katalog.indexOf(w), { marke: `vw3-${label}` });
    return r.ok ? { ok: true, gewaehlt: r.text, art: "hauswahl" } : { ok: false, grund: r.grund };
  }
  const alle = await wahlOptionenLesen(page, VW3_FELD);
  if (!alle.ok) return { ok: false, grund: alle.grund };
  const texte = (alle.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim());
  let i;
  if (w === "") i = 0;
  else if (w === "__erste__") i = texte.findIndex((t) => t && !/^—/.test(t));
  else i = texte.indexOf(w.replace(/\s+/g, " ").trim());
  if (i < 0) return { ok: false, grund: `option « ${w} » absente`, offert: texte.slice(0, 20) };
  const r = await waehlen(page, null, VW3_FELD, i, { marke: `vw3-${label}` });
  return r.ok ? { ok: true, gewaehlt: r.text, art: "hauswahl" } : { ok: false, grund: r.grund, offert: texte.slice(0, 20) };
}
const feld = async (page, spec, label, wert, nth) => {
  const r = await op(page, { op: "feld", spec, label, wert, nth });
  if (!r || !r.hauswahl) return r;
  return { ...(await vw3Waehlen(page, label, wert)), wegen: r.wegen };
};
const labels = (page, spec) => op(page, { op: "labels", spec });
const detailsAuf = (page, spec, treffer) => op(page, { op: "detailsAuf", spec, treffer });
const frageLesen = (page) => op(page, { op: "frageLesen" });
const frageOk = (page) => op(page, { op: "frageOk" });
const toasts = (page) => op(page, { op: "toasts" });

// ============================================================
//  LES HUIT LIBELLES DE BOUTON, DANS LES SIX LANGUES.
//
//  POURQUOI CE TABLEAU EXISTE (23.09, quatrième tour). L en-tête ② dit qu un
//  bouton se vise par son pictogramme et non par son mot, et c est vrai des
//  boutons de LIGNE (🗑, ✎, 🔓, 📦) et des boutons de RETOUR (data-testid).
//  Restaient huit boutons de formulaire ou de section qui n ont ni l un ni
//  l autre : « Speichern », « Abbrechen », « Erfassen », « Kostenposition »,
//  « PSA-Artikel », « Bestellung », « Hochladen », « Abwesenheit erfassen ».
//  Ils passent tous par `tt()` à l écran (VerwaltungBereich.jsx, chercher
//  `>{tt("Speichern")}` et `＋ {tt("PSA-Artikel")}`) et les cinq langues les
//  traduisent toutes : hors allemand, chacun de ces gestes sortait BLOCKED
//  « l écran n offre pas … » en accusant une app qui rendait parfaitement le
//  bouton. Ce n est jamais un faux vert, mais c est un faux rouge, et la
//  règle offrait la troisième voie : LISTER LES SIX GRAPHIES.
//
//  LES VALEURS SORTENT DE src/i18n.auto.js, pas d une traduction faite ici.
//  L allemand reste essayé EN PREMIER : sur un écran allemand, rien ne change
//  et aucun appel de plus n est fait. `gesehen` du dernier essai est conservé
//  pour que le motif dise ce que la section rendait vraiment.
// ============================================================
const WORTE = {
  "Speichern": ["Enregistrer", "Save", "Kaydet", "Zapisz", "Salvează"],
  "Abbrechen": ["Annuler", "Cancel", "İptal", "Anuluj", "Anulează"],
  "Erfassen": ["Capturer", "Capture", "Yakala", "Przechwytywanie", "Captură"],
  "Kostenposition": ["Élément de coût", "Cost item", "Maliyet kalemi", "Pozycja kosztowa", "Element de cost"],
  "PSA-Artikel": ["Articles EPI", "PPE items", "KKD öğeleri", "Artykuły ochrony osobistej", "articole EIP"],
  "Bestellung": ["Commande", "Order", "Sipariş", "Zamów", "Comanda"],
  "Hochladen": ["Télécharger", "Upload", "Yükle", "Prześlij", "Încărcați"],
  "Abwesenheit erfassen": ["Enregistrer les absences", "Record absence", "Devamsızlığı kaydet", "Rekordowa nieobecność", "Înregistrează absența"],
};

/** Clique un bouton par son libellé, dans n importe laquelle des six langues.
 *  Rend la graphie qui a répondu (`wort`) : le pupitre voit dans quelle langue
 *  l écran parlait, et un motif d échec cite les six. */
async function knopfWort(page, spec, wort, extra) {
  const varianten = [wort, ...(WORTE[wort] || [])];
  let letzte = null;
  for (const v of varianten) {
    // `op` directement : passer par `knopf` ferait de ce helper son propre
    // appelant le jour où l on renommerait les points d appel.
    const r = await op(page, { op: "knopf", spec, txt: v, ...(extra || {}) });
    if (r.ok) return { ...r, wort: v };
    letzte = r;
  }
  return { ok: false, wort: null,
    grund: `aucun bouton actif parmi les ${varianten.length} graphies de « ${wort} » (${varianten.join(" / ")})`
      + ((letzte && letzte.grund) ? ` · dernier essai : ${letzte.grund}` : ""),
    gesehen: (letzte && letzte.gesehen) || null };
}

/** Repond a la `frage()` de la maison : le motif d abord, la validation ensuite.
 *  Un motif obligatoire laisse le bouton FERME tant qu il est vide ; le refus
 *  nomme alors ce qui manque, au lieu de dire « rien ne s est passé ». */
async function frageMitGrund(page, grund) {
  const box = await frageLesen(page);
  if (!box.da) return { ok: false, grund: "aucune boîte de question ne s est ouverte après le clic" };
  const pose = await op(page, { op: "frageGrund", wert: grund });
  if (!pose.ok) return { ok: false, grund: pose.grund, box };
  await warten(250);
  const ok = await frageOk(page);
  return { ok: ok.ok, grund: ok.grund || "", box, okLabel: ok.label };
}

/** Repond a une `frage()` protegee par un MOT a retaper (« LÖSCHEN »). Le mot
 *  se LIT dans la boite : il est traduit avec elle (« SİL » en turc).
 *
 *  23.09 — ET LE MOTIF PART AVEC LUI. La boite de la suppression medicale
 *  demande les DEUX (`wort` + `eingabe.pflicht`) : `frei` n ouvre le bouton
 *  que lorsque le mot est juste ET le motif rempli. Repondre au mot seul
 *  laissait le bouton ferme et la recette concluait a une confirmation qui
 *  « n aboutit pas ». */
async function frageMitWort(page, grund) {
  const box = await frageLesen(page);
  if (!box.da) return { ok: false, grund: "aucune boîte de question ne s est ouverte après le clic" };
  const pose = await op(page, { op: "frageWort", grund });
  if (!pose.ok) return { ok: false, grund: pose.grund, box };
  await warten(250);
  const ok = await frageOk(page);
  return { ok: ok.ok, grund: ok.grund || "", box, wort: pose.wort,
    grundFeld: pose.grundFeld, grundVerlangt: pose.grundVerlangt };
}

/** Attend un FAIT, jamais une duree : `lire()` doit rendre une valeur vraie.
 *  Le temps reellement attendu fait partie de la preuve. */
async function bisFakt(lire, sekunden = 30, pas = 800) {
  const t0 = Date.now();
  for (;;) {
    let w = null;
    try { w = await lire(); } catch { w = null; }
    if (w) return { ok: true, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

// ============================================================
//  LA REPONSE DE LA PORTE, RAMASSEE PAR ELEMENT.
//
//  POURQUOI CE BLOC EXISTE (mesure du 17.09, second tour). Les cinq rouges de
//  ce lot accusaient l ECRAN, et dans les cinq cas la porte avait REPONDU :
//  on ne l ecoutait pas. `toasts(page)` ne releve que ce qui est a l ecran AU
//  MOMENT DU RELEVE ; un toast vit 2,6 s et la recette relevait 45 a 60 s
//  apres le clic. Le rapport le dit noir sur blanc : `toasts_storno: []` avec
//  `schreibungen.inFlight = 0` — plus rien n ecrivait, donc la porte avait
//  deja refuse, et son mot etait perdu.
//
//  La guette s arme AVANT le clic et retient chaque toast PAR IDENTITE DE
//  NOEUD (MutationObserver + WeakSet) : deux toasts au meme texte a deux
//  instants comptent pour deux. Ce que rend `toastWache` est la MARQUE — le
//  nombre de toasts deja retenus — et on ne lit ensuite que ceux d apres.
//  (Patron de be/unterkunft-2.mjs l.206 et be/mitarbeiter-4.mjs ; le magasin
//  de la page porte ici un nom propre au lot pour ne pas se melanger.)
// ============================================================
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__vw3ToastWache) return (window.__vw3Toasts || []).length;
      window.__vw3Toasts = [];
      window.__vw3ToastGesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll("[data-testid=toast]")) {
          if (window.__vw3ToastGesehen.has(t)) continue;
          const txt = String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240);
          if (!txt) continue;
          window.__vw3ToastGesehen.add(t);
          window.__vw3Toasts.push({ typ: t.getAttribute("data-typ") || "", text: txt, zeit: Date.now() });
        }
      };
      window.__vw3ToastWache = new MutationObserver(sammeln);
      window.__vw3ToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__vw3Toasts.length;
    });
  } catch { return 0; }
}

/** UN REFUS SE RECONNAIT A SON TYPE, PAS A SON TEXTE. Le composant passe
 *  `e.message` avec « err » (chercher `toast(` dans RueckwegKnopf.jsx, et
 *  `Medizinisches Dokument gespeichert` dans VerwaltungBereich.jsx),
 *  et « warn » pour un champ obligatoire vide : le TYPE est le seul fait que
 *  `tt()` ne traduit pas. */
const istRefus = (t) => !!t && (t.typ === "err" || t.typ === "warn");

/** LE MOIS CLOS SE RECONNAIT A SON MOIS, PAS A UN MOT D ALLEMAND (23.09).
 *
 *  POURQUOI CE TEST EXISTE. Quatre gestes de ce lot rendaient FAIL quand la
 *  porte avait REFUSE en toutes lettres : accuser l ecran d un fait que la
 *  maison a explicitement refuse de poser est exactement le faux rouge que le
 *  17.09 devait clore, et il restait dans « kosten-erfassen »,
 *  « medizinisch-hochladen », « psa-artikel » et « psa-bestellung-anlegen ».
 *
 *  COMMENT ON LE RECONNAIT SANS PARLER ALLEMAND. `monatsWache` (chercher
 *  `async function monatsWache` dans src/modules/verwaltung/repository.js) est
 *  la SEULE porte de ce domaine dont le refus porte un mois « AAAA-MM », et
 *  ce mois est interpole DANS la phrase : la phrase passe par tt() et change
 *  de langue, le mois non. Un refus qui nomme un mois est une cloture que ce
 *  lot ne peut pas lever — donc BLOCKED, et le mois est nomme au pupitre.
 *  Tout AUTRE refus reste FAIL, mot pour mot : un verdict ne se ramollit pas.
 *
 *  23.09 — UN MOIS N EST PAS UNE DATE COMPLETE, ET LE `\b` NE LE SAVAIT PAS.
 *  Dans « 2026-11-16 », la frontiere de mot apres « 11 » est satisfaite par
 *  le tiret : la regex rendait « 2026-11 ». Ce lot ECRIT des pieces au
 *  16.11.2026 (`RUECK_TAG`) ; un refus qui citerait cette date aurait ete
 *  classe cloture de mois, et quatre gestes seraient passes de FAIL a
 *  BLOCKED — un verdict ramolli par une virgule de regex. Le mois ne compte
 *  donc que si aucun chiffre ne le suit, avec ou sans tiret. */
const monatAus = (t) => (String(t || "").match(/\b\d{4}-(?:0[1-9]|1[0-2])(?!-?\d)/) || [])[0] || null;
const istMonatsWache = (t) => !!monatAus(t);

/** Le geste qui rouvre un mois, nomme par une ANCRE et non par un numero de
 *  ligne (leçon I). Les deux motifs du lot envoyaient le pupitre a
 *  « src/modules/lohn/components/MonatsAbschluss.jsx:419-433 » : CE FICHIER
 *  N EXISTE PAS — le composant vit dans le module `abschluss`. */
const MONAT_OEFFNEN = "sa réouverture est un geste de la Geschäftsführung sur « Monatsabschluss » : "
  + "src/modules/abschluss/components/MonatsAbschluss.jsx, lien « Monat wieder öffnen » puis bouton « Öffnen » "
  + "(deux temps, motif obligatoire — chercher `const oeffnen = async` et `abschlussRepository.oeffnen`)";

/** Le verdict d un refus CITE. Une cloture de mois est une garde que ce lot ne
 *  peut pas lever : l ecran n offre pas le geste, donc BLOCKED, le mois nomme.
 *  Tout autre refus reste FAIL — un verdict ne se ramollit pas sous pretexte
 *  que la porte a parle. */
const refusVerdikt = (refus) => (istMonatsWache(refus) ? "BLOCKED" : "FAIL");
const refusWort = (refus) => (istMonatsWache(refus)
  ? ` — le mois ${monatAus(refus)} est clos et ce lot ne peut pas lever cette garde (monatsWache) ; ${MONAT_OEFFNEN}. La garde passe AVANT l écriture : rien n a été posé, donc rien à reprendre`
  : "");

/** Ce que la porte a dit apres la marque. On attend `sekunden` ; si rien ne
 *  vient, on regarde si la page ECRIT ENCORE (la file du magasin serialise par
 *  cle, et huit profils se disputent state:verwaltung), puis on laisse
 *  `nachlauf` secondes de plus au toast qui suit la derniere ecriture. */
async function antwortAbwarten(page, marke, { sekunden = 120, nachlauf = 25 } = {}) {
  const t0 = Date.now();
  let wacheFehlt = false;
  const lesen = async () => {
    try {
      const r = await page.evaluate((m) => (window.__vw3Toasts ? window.__vw3Toasts.slice(m) : null), marke);
      if (r === null) { wacheFehlt = true; return []; }
      return r;
    } catch { return []; }
  };
  const bisToast = async (s) => {
    const fin = Date.now() + s * 1000;
    for (;;) {
      const l = await lesen();
      if (l && l.length) return l;
      if (Date.now() > fin) return l || [];
      await warten(400);
    }
  };
  let toasts = await bisToast(sekunden);
  let schreibungen = null;
  if (!toasts.length) {
    schreibungen = await schreibungenAbwarten(page, 240);
    toasts = await bisToast(nachlauf);
  }
  const antwort = toasts[0] || null;
  return { antwort, toasts, refus: istRefus(antwort) ? antwort.text : null, stumm: !antwort,
    nach_s: Math.round((Date.now() - t0) / 1000), schreibungen, wache_fehlt: wacheFehlt };
}

/** Le mot d une reponse, pour un `grund` : l accuse cite, ou le silence nomme
 *  avec ce qui volait encore — un silence lu sans guette armee est un defaut
 *  d INSTRUMENT, et le motif doit le dire pour qu on ne l impute pas a l app. */
const antwortWort = (a) => (!a || a.stumm)
  ? `la porte n a rien dit en ${a ? a.nach_s : "?"} s (ni accusé « ok », ni refus « err/warn »)`
    + (a && a.wache_fehlt ? " · la guette des toasts n était pas armée dans la page (défaut d instrument, pas de l app)" : "")
    + (a && a.schreibungen ? ` · écritures en vol à la fin de l attente : ${a.schreibungen.ok ? "aucune (retombées à zéro)" : `${a.schreibungen.inFlight} après ${a.schreibungen.sekunden} s`}` : "")
  : `la porte a dit « ${a.antwort.text} » (${a.antwort.typ}, après ${a.nach_s} s)`;

/** ATTENDRE UN FAIT LONGTEMPS, SANS RECHARGER (leçon B du 17.09).
 *
 *  Les attentes de 45 et 60 s de ce lot jugeaient une ecriture ENCORE EN FILE :
 *  la preuve est que la piece medicale deposee par « hochladen » a 45,1 s
 *  ETAIT LA quand le geste suivant a cherche son echeance (`echeances_prises:
 *  ["2027-10-07"]` du rapport). On sonde donc court, puis on laisse la file du
 *  magasin retomber a zero, puis on sonde encore — et le temps reellement
 *  attendu reste dans la preuve. Jamais de rechargement : une page qui ecrit
 *  encore perd son ecriture au rechargement. */
async function faktAbwarten(page, lire, sekunden = 180) {
  const erst = await bisFakt(lire, Math.min(45, sekunden), 900);
  if (erst.ok) return erst;
  const schreibungen = await schreibungenAbwarten(page, 240);
  const rest = sekunden - erst.sekunden;
  if (rest <= 0) return { ...erst, schreibungen };
  const zweit = await bisFakt(lire, rest, 1500);
  return { ok: zweit.ok, wert: zweit.wert, schreibungen,
    sekunden: Math.round((erst.sekunden + zweit.sekunden) * 10) / 10 };
}

/** Atteint un ecran par le menu lateral, PUIS attend que sa section se rende.
 *  Une navigation pendant une lecture tue la mesure : on ne mesure rien tant
 *  que la page n est pas posee. */
async function zumSchirm(page, o, gruppe, eintrag, spec) {
  const n = await naviZu(page, o, gruppe, eintrag);
  if (!n.ok) return { ok: false, grund: `écran « ${eintrag} » hors d atteinte : ${n.grund || "entrée active : " + n.aktiv}` };
  const da = await bisFakt(async () => ((await sektion(page, spec, 1)).da ? true : null), 25, 600);
  if (!da.ok) return { ok: false, grund: `« ${eintrag} » est l entrée active, mais sa section ${spec.zeichen || spec.titel} ne se rend pas en 25 s`, sektionen: await sektionen(page) };
  return { ok: true, sekunden: da.sekunden };
}

/** Les deux graphies de date que cet ecran peut ecrire (l annee y tient sur
 *  DEUX chiffres : `dateLabel`, lib/dates.js). */
const datumDrin = (txt, iso) => tagLabelsVon(iso).some((l) => String(txt || "").includes(l));

/** Le texte d une ligne (ou null) : ce que la liste redit apres le geste.
 *
 *  ATTENTION, ET C EST LE PIEGE DE TOUT CE LOT : cette fonction rend la
 *  PREMIERE ligne qui repond, et les deux grandes listes de l ecran (Kosten,
 *  Bestellungen) se trient par date decroissante. Tous les laufs ecrivant le
 *  meme jour, la premiere ligne est celle du PREMIER passage. Elle ne sert
 *  donc qu a deux choses : chercher une piece dont on sait qu elle est UNIQUE
 *  (le jeton `LAUF` la rend telle), ou constater une presence dont l identite
 *  n entre pas dans le verdict. Jamais a prouver qu on vient d ecrire. */
async function zeileSuchen(page, spec, treffer, zeilenSel, auch, auchRe) {
  const r = await zeilen(page, spec, treffer, zeilenSel, 12, auch, auchRe);
  return r.da && r.n ? r.zeilen[0] : null;
}

// ============================================================
//  LES PIECES D APPUI : elles se FABRIQUENT a l ecran, jamais par la base.
// ============================================================

/** Ouvre le formulaire « ＋ Kostenposition », le remplit, l enregistre, et rend
 *  la ligne relue dans le tableau (ou null). Sert a la saisie ET aux deux
 *  gestes qui ont besoin d une position a eux. */
async function kostenAnlegen(page, { bezeichnung, betrag, datum }) {
  const spur = { bezeichnung, betrag };
  const ouvre = await knopfWort(page, Z_KOSTEN, "Kostenposition");
  if (!ouvre.ok) return { ok: false, grund: `l écran n offre pas « ＋ Kostenposition » : ${ouvre.grund}`, spur, gesehen: ouvre.gesehen };
  await warten(700);
  spur.formular = await labels(page, Z_KOSTEN_FORM);
  // LES DEUX LISTES DEROULANTES PRENNENT LEUR VALEUR, PAS LEUR LIBELLE. Les
  // options s ecrivent `tt(kostenKategorieLabel(k))` et `tt(verteilungLabel(v))` :
  // « Ausbildung » et « Direkt (Baustelle/global) » n existent qu en allemand,
  // et le dernier repli de `setzeWert` (`option.value`) ne rattrape rien quand
  // on lui a passe un libelle. Les valeurs, elles, sont « ausbildung » et
  // « direkt » dans les six langues (logic.js, KOSTEN_KATEGORIEN/_VERTEILUNG).
  spur.felder = {
    kategorie: await feld(page, Z_KOSTEN_FORM, "Kategorie", "ausbildung", 0),
    bezeichnung: await feld(page, Z_KOSTEN_FORM, "Bezeichnung", bezeichnung, 1),
    betrag: await feld(page, Z_KOSTEN_FORM, "Betrag", String(betrag), 2),
    datum: await feld(page, Z_KOSTEN_FORM, "Datum", datum, 3),
    verteilung: await feld(page, Z_KOSTEN_FORM, "Verteilung", "direkt", 4),
  };
  spur.gewaehlt = { kategorie: spur.felder.kategorie.gewaehlt || null, verteilung: spur.felder.verteilung.gewaehlt || null };
  const fehlt = Object.entries(spur.felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
  if (fehlt.length) return { ok: false, grund: `le formulaire de coût n a pas reçu : ${fehlt.join(" ; ")}`, spur };
  await warten(300);
  // LA GUETTE S ARME AVANT LE CLIC. `kostenSpeichern` passe par `monatsWache`
  // (repository.js:2390) : un mois clos refuse ici, et le refus ne vit que
  // 2,6 s a l ecran. Sans la guette, la recette lisait « aucun toast » une
  // minute plus tard et accusait le tableau de ne pas rendre la ligne.
  const marke = await toastWache(page);
  const speichern = await knopfWort(page, Z_KOSTEN_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, grund: `le formulaire n offre pas « Speichern » : ${speichern.grund}`, spur };
  const antwort = await antwortAbwarten(page, marke);
  spur.antwort = { text: antwort.antwort && antwort.antwort.text, typ: antwort.antwort && antwort.antwort.typ, nach_s: antwort.nach_s };
  if (antwort.refus) return { ok: false, refus: antwort.refus, spur, grund: `la porte refuse la saisie du coût, mot pour mot : « ${antwort.refus} »` };
  const attente = await faktAbwarten(page, () => zeileSuchen(page, Z_KOSTEN, bezeichnung), 180);
  spur.sekunden = attente.sekunden;
  spur.schreibungen = attente.schreibungen || null;
  if (!attente.ok) return { ok: false, grund: `la ligne « ${bezeichnung} » ne se relit pas dans le tableau des coûts après ${attente.sekunden} s · ${antwortWort(antwort)}`, spur };
  return { ok: true, zeile: attente.wert, spur };
}

/** REPREND LA POSITION DE VERPFLEGUNG QUE CE GESTE VIENT DE POSER.
 *
 *  POURQUOI CE RETRAIT EXISTE. `vpfSpeichern` (chercher `const vpfSpeichern`
 *  dans src/modules/verwaltung/components/VerwaltungBereich.jsx — un numero de
 *  ligne serait faux dans l heure, ce fichier est reecrit en permanence)
 *  ecrit une vraie Kostenposition, kategorie « verpflegung », verteilung
 *  « direkt », SUR UN CHANTIER DU CAHIER : l argent entre dans la rentabilite
 *  que le Statistiker calcule, et chaque rejeu en rajoutait. La designation
 *  (« Verpflegung <chantier> ») est fabriquee par l app : le lot ne peut pas y
 *  glisser sa marque, et la date est `heuteIso()`, pas `g.tag`.
 *
 *  COMMENT LA CIBLE EST SURE. On exige le chantier ET le montant du lauf, et
 *  `zeileKnopf` refuse de lui-meme une cible non unique. Si deux lignes
 *  repondent — un rejeu tombe sur le meme centime — la recette ne touche a
 *  RIEN et le dit : mieux vaut un residu nomme qu une ligne d argent trouvee
 *  qui part a la corbeille. */
async function verpflegungZuruecknehmen(page, name, v0) {
  const treffer = `Verpflegung ${name}`;
  const chipJetzt = async () => {
    const r = (await op(page, { op: "vpfZeilen" })).find((x) => x.name === name) || {};
    return { chip: r.chip || null, wert: zahl(r.chip) || 0 };
  };
  // Rien a reprendre, rien a dire : quand la porte a refuse (montant vide,
  // erreur de la maison), le tableau ne porte aucune ligne au montant du lauf.
  // On l ecrit APRES avoir laissé les ecritures en vol se poser, sinon une
  // absence lue trop tot ferait sortir la sonde en laissant la piece arriver.
  const vorher = await zeilen(page, Z_KOSTEN, treffer, null, 6, null, [VPF_RE]);
  if (vorher.da && vorher.n === 0) {
    // 23.09 — « RIEN A REPRENDRE » NE SE DECLARE PAS SUR UN FILTRE DE TEXTE.
    // La pastille du chantier est la LECTURE D ARGENT de cet ecran
    // (`vpfSumme`, somme des Kostenpositionen « verpflegung » de la Baustelle) :
    // si elle a monte, la position EST dans la rentabilite, meme quand la
    // ligne echappe au filtre « Verpflegung <chantier> · 0,47 € ». Sans ce
    // controle, la sonde rendait « rien a reprendre » puis PASS, et laissait
    // l argent sur un chantier du cahier — la faute la plus grave du chantier.
    const c = await chipJetzt();
    if (Math.abs(c.wert - v0) < 0.005) return { ok: true, nichts: true, chip: c.chip, grund: "" };
    return { ok: false, chip: c.chip,
      grund: `aucune ligne « ${treffer} · ${VPF_CENT} € » au tableau des coûts, MAIS la pastille du chantier lit « ${c.chip} » au lieu de ${eur(v0)} : ${eur(c.wert - v0)} sont entrés dans la rentabilité de « ${name} » et la sonde ne sait plus quelle ligne les porte. À reprendre à la main : écran Kosten, ligne « ${treffer} », 🗑 avec motif` };
  }
  // LE CLIC DESTRUCTIF VISE PAR UNE EXPRESSION ANCREE, JAMAIS PAR UNE
  // SOUS-CHAINE (23.09). Voir `betragRe` : « 0,47 » cherche avec `includes`
  // attrapait « 130,47 € », donc une position du monde sur un chantier du
  // cahier. Le montant se lit desormais avec sa frontiere gauche et son €.
  const klick = await zeileKnopf(page, Z_KOSTEN, treffer, "🗑", { auchRe: [VPF_RE] });
  if (!klick.ok) return { ok: false, klick, grund: `la ligne « ${treffer} · ${VPF_CENT} € » ne se laisse pas viser : ${klick.grund}` };
  await warten(700);
  // LA GUETTE AVANT LA CONFIRMATION. `kostenLoeschen` franchit `monatsWache`
  // sur la DATE DE LA PIECE, et `vpfSpeichern` date au jour de l horloge de
  // test (VerwaltungBereich.jsx, `vpfSpeichern` → `datum: heuteIso()`) : la
  // reprise tombe donc dans le mois que la campagne cloture. Un refus vit
  // 2,6 s ; sans guette, la sonde concluait « la position est encore au
  // tableau » et accusait l ecran d un retrait que la porte avait refuse.
  const marke = await toastWache(page);
  const antwort = await frageMitGrund(page, `${MARKE} reprise de la position posée par la sonde (verwaltung-verpflegung-baustelle, lauf ${LAUF})`);
  if (!antwort.ok) return { ok: false, box: antwort.box, grund: `la question du retrait n a pas abouti : ${antwort.grund}` };
  const rep = await antwortAbwarten(page, marke, { sekunden: 90 });
  if (rep.refus) return { ok: false, refus: rep.refus,
    grund: `la porte refuse la reprise, mot pour mot : « ${rep.refus} »`
      + (istMonatsWache(rep.refus) ? ` — le mois ${monatAus(rep.refus)} est clos et ${MONAT_OEFFNEN}` : "") };
  // Le fait de la reprise se lit DES DEUX COTES : la ligne a quitté le tableau
  // ET la pastille du chantier est redescendue à sa valeur d avant le geste.
  const weg = await faktAbwarten(page, async () => {
    const r = await zeilen(page, Z_KOSTEN, treffer, null, 6, null, [VPF_RE]);
    if (!(r.da && r.n === 0)) return null;
    const c = await chipJetzt();
    return Math.abs(c.wert - v0) < 0.005 ? c : null;
  }, 120);
  const c = await chipJetzt();
  return weg.ok
    ? { ok: true, sekunden: weg.sekunden, chip: c.chip }
    : { ok: false, sekunden: weg.sekunden, chip: c.chip,
      grund: `${weg.sekunden} s après le retrait confirmé, le chantier « ${name} » lit encore la pastille « ${c.chip} » au lieu de ${eur(v0)} (ligne « ${treffer} · ${VPF_CENT} € ») · ${antwortWort(rep)}` };
}

/** L article PSA `name` existe-t-il au stock ? Sinon on le cree a l ecran. */
async function psaArtikelSichern(page, name, { bestand, mindest }) {
  const da = await zeileSuchen(page, Z_BESTAND, name);
  if (da) return { ok: true, zeile: da, schon_da: true };
  const ouvre = await knopfWort(page, Z_BESTAND, "PSA-Artikel");
  if (!ouvre.ok) return { ok: false, grund: `l écran n offre pas « ＋ PSA-Artikel » : ${ouvre.grund}`, gesehen: ouvre.gesehen };
  await warten(700);
  const form = await labels(page, Z_BESTAND_FORM);
  const felder = {
    bezeichnung: await feld(page, Z_BESTAND_FORM, "Bezeichnung", name, 0),
    groesse: await feld(page, Z_BESTAND_FORM, "Größe", "L", 1),
    einheit: await feld(page, Z_BESTAND_FORM, "Einheit", "Stück", 2),
    bestand: await feld(page, Z_BESTAND_FORM, "Bestand", String(bestand), 3),
    mindest: mindest == null ? { ok: true, gelesen: "" } : await feld(page, Z_BESTAND_FORM, "Mindestbestand", String(mindest), 4),
  };
  const fehlt = Object.entries(felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
  if (fehlt.length) return { ok: false, grund: `le formulaire d article n a pas reçu : ${fehlt.join(" ; ")}`, form, felder };
  await warten(300);
  const marke = await toastWache(page);
  const speichern = await knopfWort(page, Z_BESTAND_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, grund: `le formulaire d article n offre pas « Speichern » : ${speichern.grund}`, form };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) return { ok: false, refus: antwort.refus, form, felder, grund: `la porte refuse l article PSA, mot pour mot : « ${antwort.refus} »` };
  const attente = await faktAbwarten(page, () => zeileSuchen(page, Z_BESTAND, name), 180);
  if (!attente.ok) return { ok: false, grund: `l article « ${name} » ne se relit pas au stock après ${attente.sekunden} s · ${antwortWort(antwort)}`, form, felder };
  return { ok: true, zeile: attente.wert, sekunden: attente.sekunden, form, felder, antwort: antwort.antwort };
}

/** Le nombre nu d une cellule de stock (« 8 Stück » → 8). */
/** LE STOCK D UNE LIGNE D ARTICLE : sa CELLULE d abord, son texte ensuite.
 *  La cellule ne porte que le chiffre et l unite, donc le premier nombre y est
 *  le stock a coup sur. Le repli par le texte reste pour les listes qui ne
 *  rendent pas de cellule (corbeilles en `.kf-item`), et il garde les unites
 *  que ce lot ecrit lui-meme. Un nombre pris dans le texte entier serait faux :
 *  « VT2609-BE Warnweste » commence par un nombre. */
const bestandVon = (zeile) => {
  const zelle = String((zeile && zeile.bestandZelle) || "").match(/(\d+)/);
  if (zelle) return Number(zelle[1]);
  const m = String((zeile && zeile.text) || "").match(/(\d+)\s*(Stück|Paar|St\.)/);
  return m ? Number(m[1]) : null;
};

/** Ouvre le formulaire de commande, le remplit, l enregistre, et rend la ligne. */
async function bestellungAnlegen(page, { artikel, menge, lieferant, betrag, datum }) {
  const ouvre = await knopfWort(page, Z_BESTELL, "Bestellung");
  if (!ouvre.ok) return { ok: false, grund: `l écran n offre pas « ＋ Bestellung » : ${ouvre.grund}`, gesehen: ouvre.gesehen };
  await warten(700);
  const form = await labels(page, Z_BESTELL_FORM);
  // Le formulaire de commande et celui de l article sont DEUX boîtes bleues sur
  // le même écran : on vérifie qu on tient bien celle qui porte « Menge » avant
  // d y écrire quoi que ce soit.
  const nachMenge = (form.labels || []).some((l) => l.toLowerCase().startsWith("menge"));
  if (!nachMenge && (form.felder || 0) < 6)
    return { ok: false, grund: `la boîte ouverte sous 🛒 ne ressemble pas au formulaire de commande : ${form.felder} champ(s), libellés lus « ${(form.labels || []).join(", ")} »`, form };
  const felder = {
    artikel: await feld(page, Z_BESTELL_FORM, "Artikel", artikel, 0),
    menge: await feld(page, Z_BESTELL_FORM, "Menge", String(menge), 1),
    lieferant: await feld(page, Z_BESTELL_FORM, "Lieferant", lieferant, 2),
    betrag: await feld(page, Z_BESTELL_FORM, "Betrag", String(betrag), 3),
    datum: await feld(page, Z_BESTELL_FORM, "Datum", datum, 4),
    status: await feld(page, Z_BESTELL_FORM, "Status", "bestellt", 5),
  };
  const fehlt = Object.entries(felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
  if (fehlt.length) return { ok: false, grund: `le formulaire de commande n a pas reçu : ${fehlt.join(" ; ")}`, form, felder };
  await warten(300);
  const marke = await toastWache(page);
  const speichern = await knopfWort(page, Z_BESTELL_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, grund: `le formulaire de commande n offre pas « Speichern » : ${speichern.grund}`, form };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) return { ok: false, refus: antwort.refus, form, felder, grund: `la porte refuse la commande, mot pour mot : « ${antwort.refus} »` };
  // LA RELECTURE CHERCHE LA COMMANDE DE CE LAUF, PAS UNE COMMANDE DU MEME NOM.
  // `bestRows` se trie `localeCompare` sur `datum` et tous les laufs ecrivent
  // le meme jour : chercher l article rendait la ligne du PREMIER passage — une
  // mesure deja vraie AVANT le clic, et un statut relu sur une ligne que le
  // geste n a pas creee. Le Lieferant, lui, porte le jeton du lauf : aucune
  // autre ligne de la maison ne peut l ecrire.
  const attente = await faktAbwarten(page, async () => {
    const r = await zeilen(page, Z_BESTELL, lieferant, null, 6, [artikel]);
    const z = r.da && r.n === 1 ? r.zeilen[0] : null;
    return z && betragGenau(z.text, betrag) ? z : null;
  }, 180);
  if (!attente.ok) return { ok: false, grund: `la commande « ${artikel} · ${lieferant} · ${eur(betrag)} » ne se relit pas dans la liste après ${attente.sekunden} s · ${antwortWort(antwort)}`, form, felder };
  return { ok: true, zeile: attente.wert, sekunden: attente.sekunden, form, felder, antwort: antwort.antwort };
}

/** LES CARTES MEDICALES QUI PORTENT CETTE ECHEANCE, COMPTEES DANS LA PAGE.
 *
 *  Deux raisons de ne pas relever la liste puis de la filtrer ici. ① Le compte
 *  doit preceder la troncature : au-dela du plafond, un filtre applique apres
 *  coup lit une absence la ou la liste est seulement plus longue. ② La section
 *  🔒 rend les pieces medicales de TOUS les salaries (`docs` ne filtre que sur
 *  la categorie — chercher `const docs =` dans VerwaltungBereich.jsx) : deux hommes peuvent
 *  porter la meme echeance, et `auch` sert a exiger le porteur EN PLUS.
 *  L ecran date sur deux chiffres d annee : on essaie les deux graphies. */
async function medKartenMitDatum(page, ablauf, auch) {
  let da = false, n = 0, gefunden = [];
  for (const l of tagLabelsVon(ablauf)) {
    // 24.09 — `roh` : le porteur vit dans une pastille peinte en capitales
    // (⑭ ① en tete) ; sans lui, `auch: [maName]` ne trouvait AUCUNE carte.
    const r = await op(page, { op: "zeilen", spec: Z_MED, treffer: l, zeilenSel: ".kf-liste > .kf-item", max: 6, auch, roh: true });
    if (!r.da) continue;
    da = true;
    if (r.n > n) { n = r.n; gefunden = r.zeilen || []; }
  }
  return { da, n, zeilen: gefunden };
}

/** LA PREMIERE ECHEANCE DE LA SERIE QUE PERSONNE NE PORTE ENCORE.
 *
 *  Le formulaire medical n offre aucun champ libre : l echeance est la seule
 *  marque qu une piece d essai puisse porter. Reprendre la carte TROUVEE qui
 *  porte deja la date d essai, c est archiver un G25 ou un Bahnarzt du monde —
 *  et rendre M15 nicht planbar sans que rien ne le dise. On prend donc une date
 *  que la liste entiere ignore, ou on ne prend rien du tout. */
async function freieAblauf(page, reihe) {
  const belegt = [];
  for (const iso of reihe) {
    const r = await medKartenMitDatum(page, iso);
    if (!r.da) return { ok: false, belegt, grund: "la section 🔒 MEDIZINISCHE UNTERLAGEN ne se rend pas" };
    if (!r.n) return { ok: true, ablauf: iso, belegt };
    belegt.push(iso);
  }
  return { ok: false, belegt,
    grund: `les ${reihe.length} échéances d essai (${reihe[0]} à ${reihe[reihe.length - 1]}) sont toutes portées par une pièce déjà présente. Une pièce médicale TROUVÉE ne se supprime pas et ne se réutilise pas : il faut que le pupitre ramasse les pièces d essai de ${maName(MED_MA)} avant de rejouer` };
}

/** LA PIECE QUE CE LOT A DEPOSEE A UN TOUR PRECEDENT (leçon E du 17.09).
 *
 *  POURQUOI. Ce lot rejoue sur LE MEME monde. Le second tour a depose trois
 *  documents Art. 9 de plus sur M15 — 2027-10-07, 2027-10-08, 2028-10-07 —
 *  parce que chaque geste, voyant son propre depot « absent » a 45 s, en
 *  reposait un au tour suivant sur l echeance libre d apres. Un dossier
 *  medical n est pas un bac a sable : on cherche d abord LA NOTRE.
 *
 *  COMMENT ELLE SE RECONNAIT. Le formulaire medical n offre aucun champ libre
 *  (Mitarbeiter, Dokumenttyp, Ausgestellt am, Ablaufdatum) : la seule marque
 *  possible est le couple PORTEUR + ECHEANCE DE LA SERIE D ESSAI. Une piece du
 *  monde ne porte pas une echeance d octobre 2027/2028 choisie ici, et si deux
 *  cartes repondent a la meme echeance la fonction le DIT au lieu de choisir. */
async function unsereMedKarte(page, reihe) {
  for (const iso of reihe) {
    const r = await medKartenMitDatum(page, iso, [maName(MED_MA)]);
    if (!r.da) return { ok: false, grund: "la section 🔒 MEDIZINISCHE UNTERLAGEN ne se rend pas" };
    if (r.n === 1) return { ok: true, ablauf: iso, karte: r.zeilen[0] };
    if (r.n > 1) return { ok: false, mehrdeutig: true, ablauf: iso, n: r.n,
      grund: `${r.n} cartes de ${maName(MED_MA)} portent l échéance d essai ${iso} : la sonde ne peut plus dire laquelle est la sienne` };
  }
  return { ok: false, keine: true };
}

/** Depose un document medical sur M15 avec l echeance donnee, et rend la carte
 *  relue. Le formulaire s ouvre VIDE depuis S21 : Mitarbeiter et Dokumenttyp
 *  doivent etre explicitement choisis, sinon la porte refuse avant d ecrire.
 *
 *  24.09.2026 — LA CARTE SE RECONNAIT A SON IDENTITE NEUVE. On releve les
 *  `data-dokument` de la section AVANT d ouvrir le formulaire ; la carte de ce
 *  depot est l UNIQUE identite neuve qui nomme M15 (texte du DOM, ⑭ ①) et,
 *  quand une echeance est posee, qui la porte. C est cette identite que les
 *  deux portes de retrait visent ensuite. `datei` (un chemin) joint un temoin
 *  au formulaire (« 📎 Datei anhängen ») : c est la SEULE porte de la
 *  Personalakte qui accepte un fichier, donc un NOM que le Datencenter
 *  affiche (S90, lot 4). `ablauf` peut etre nul : la piece est alors
 *  « unbefristet », hors de tout radar d echeance. */
async function medDokumentAnlegen(page, { ablauf = null, datum, datei = null }) {
  const spur = {};
  const vorher = await medKarten(page);
  if (!vorher.da) return { ok: false, blockiert: true, spur,
    grund: "la section 🔒 MEDIZINISCHE UNTERLAGEN ne se lit pas AVANT le depot : sans les identites d avant, la carte neuve ne se designe pas, et on ne depose rien a l aveugle" };
  spur.ids_vorher = vorher.ids.size;
  const ouvre = await knopfWort(page, Z_MED, "Hochladen");
  if (!ouvre.ok) {
    const s = await sektion(page, Z_MED, 1200);
    return { ok: false, blockiert: true, spur: { ...spur, sektion: s },
      grund: `l écran n offre pas « ＋ Hochladen » : ${ouvre.grund}. Le bouton n existe que si un Dokumenttyp de catégorie « medizinisch » est enregistré (VerwaltungBereich.jsx, medTypen.length > 0)` };
  }
  await warten(800);
  spur.formular = await labels(page, Z_MED_FORM);
  // La garde S21/S38 se LIT : tant que Mitarbeiter et Typ manquent, le bouton
  // « Speichern » est fermé et son `title` nomme celui des deux qui manque.
  spur.garde_vor_wahl = (spur.formular.gesperrt || []).filter((x) => /speichern/i.test(x.text) || x.titel);
  const ma = await feld(page, Z_MED_FORM, "Mitarbeiter", maName(MED_MA), 0);
  if (!ma.ok) return { ok: false, spur, grund: `le choix du Mitarbeiter a échoué : ${ma.grund}${ma.offert ? " — offert : " + ma.offert.join(", ") : ""}` };
  await warten(250);
  // Le type medical n est pas devine : on prend le premier que l ecran OFFRE.
  const typ = await op(page, { op: "feldSel", spec: Z_MED_FORM, sel: "select", nth: 1, wert: "__erste__" });
  let typWahl = typ;
  if (typ && typ.hauswahl) {
    // Sous la JosanWahl : la premiere option qui n est pas « — wählen — ».
    typWahl = await vw3Waehlen(page, "typ", "__erste__");
    if (!typWahl.ok) {
      if (/absente/.test(String(typWahl.grund))) return { ok: false, blockiert: true, spur, grund: "le sélecteur « Dokumenttyp (medizinisch) » n offre aucun type : aucun Dokumenttyp de catégorie « medizinisch » n est enregistré" };
      return { ok: false, spur, grund: `le choix du Dokumenttyp a échoué : ${typWahl.grund}` };
    }
  } else if (!typ.ok) {
    const offert = (typ.offert || []).filter((t) => t && !/^—/.test(t));
    if (!offert.length) return { ok: false, blockiert: true, spur, grund: "le sélecteur « Dokumenttyp (medizinisch) » n offre aucun type : aucun Dokumenttyp de catégorie « medizinisch » n est enregistré" };
    typWahl = await op(page, { op: "feldSel", spec: Z_MED_FORM, sel: "select", nth: 1, wert: offert[0] });
    if (!typWahl.ok) return { ok: false, spur, grund: `le choix du Dokumenttyp a échoué : ${typWahl.grund}` };
  }
  spur.typ = typWahl.gewaehlt || null;
  await feld(page, Z_MED_FORM, "Ausgestellt am", datum, 2);
  // Une echeance nulle ne s ecrit pas : poser la chaine « null » dans un champ
  // de date le viderait peut-etre, peut-etre pas — on ne le laisse pas au hasard.
  if (ablauf) await feld(page, Z_MED_FORM, "Ablaufdatum", ablauf, 3);
  await warten(300);
  // LE TEMOIN, QUAND IL Y EN A UN. `onFile` (MedizinischTab) compresse, ecrit
  // le binaire (`saveFile`), puis pose `dateiId` et `fname` dans le formulaire
  // — le bouton 📎 porte alors le nom du fichier. On attend CE nom avant
  // « Speichern » : enregistrer pendant `busy` partirait sans la piece jointe.
  if (datei) {
    const name = String(datei).split(/[\\/]/).pop();
    spur.datei = name;
    const hoch = await dateiInFeld(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "🔒");
      return sec ? sec.querySelector(".kf-item.blau input[type=file]") : null;
    }, null, datei);
    if (!hoch.ok) return { ok: false, spur, grund: `le temoin ne se joint pas au formulaire medical : ${hoch.grund}` };
    const angehaengt = await bisFakt(() => page.evaluate((nm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "🔒");
      const form = sec && sec.querySelector(".kf-item.blau");
      if (!form) return null;
      const b = [...form.querySelectorAll("button")].find((x) => n(x.textContent).startsWith("📎"));
      return b && !b.disabled && n(b.textContent).includes(nm) ? n(b.textContent) : null;
    }, name), 60, 700);
    spur.datei_angehaengt = angehaengt.ok ? angehaengt.wert : null;
    if (!angehaengt.ok) return { ok: false, spur,
      grund: `le formulaire ne porte pas le temoin « ${name} » ${angehaengt.sekunden} s apres le depot du fichier (le bouton 📎 ne l affiche pas) : RIEN n a ete enregistre` };
  }
  spur.garde_nach_wahl = (await labels(page, Z_MED_FORM)).gesperrt;
  // LA GUETTE AVANT LE CLIC. `speichern` (chercher
  // `Medizinisches Dokument gespeichert` dans VerwaltungBereich.jsx)
  // accuse « ✓ Medizinisches Dokument gespeichert » des que la porte a rendu,
  // et rend le refus tel quel en « err ». C est ce mot-la qui manquait : le
  // second tour a rendu trois FAIL a 45 s avec `toasts: []`, alors que le
  // depot etait bien arrive (le geste suivant a trouve l echeance 2027-10-07
  // deja prise). On ecoute la porte, puis on laisse l ecran venir.
  const marke = await toastWache(page);
  const speichern = await knopfWort(page, Z_MED_FORM, "Speichern");
  if (!speichern.ok) return { ok: false, spur, grund: `« Speichern » reste hors d atteinte après un choix complet : ${speichern.grund}` };
  const antwort = await antwortAbwarten(page, marke);
  spur.antwort = { text: antwort.antwort && antwort.antwort.text, typ: antwort.antwort && antwort.antwort.typ, nach_s: antwort.nach_s };
  if (antwort.refus) return { ok: false, refus: antwort.refus, spur, grund: `la porte refuse le dépôt médical, mot pour mot : « ${antwort.refus} »` };
  // La carte se reconnait a son IDENTITE NEUVE, puis au porteur et a
  // l echeance : M15 porte deja d autres pieces medicales.
  const attente = await faktAbwarten(page, async () => {
    const k = await medKarten(page);
    const neu = k.zeilen.filter((z) => z.datenId && !vorher.ids.has(z.datenId)
      && String(z.roh || z.text || "").includes(maName(MED_MA))
      && (!ablauf || datumDrin(z.roh || z.text, ablauf)));
    if (neu.length > 1) return { mehrere: neu.map((z) => z.datenId) };
    return neu.length === 1 ? neu[0] : null;
  }, 180);
  spur.sekunden = attente.sekunden;
  spur.schreibungen = attente.schreibungen || null;
  if (attente.ok && attente.wert && attente.wert.mehrere) return { ok: false, spur, gespeichert: true, mehrere: attente.wert.mehrere,
    grund: `${attente.wert.mehrere.length} cartes NEUVES de ${maName(MED_MA)} apres un seul depot (${attente.wert.mehrere.join(", ")}) : la sonde ne sait plus laquelle est la sienne, et elle ne retire rien` };
  if (!attente.ok) return { ok: false, spur, gespeichert: !!(antwort.antwort && antwort.antwort.typ === "ok"),
    grund: `la pièce médicale de ${maName(MED_MA)} (échéance ${ablauf || "aucune"}) ne se relit pas dans « MEDIZINISCHE UNTERLAGEN » après ${attente.sekunden} s · ${antwortWort(antwort)}` };
  return { ok: true, karte: attente.wert, spur };
}

/** OUVRE L ARCHIVE DU DOSSIER DE M15, sur l ecran « Dokumente & Scheine ».
 *
 *  Deux pieges y sont tendus, et les deux avaient ete pris. ① La section se
 *  nommait par son TITRE, `tt("UNTERLAGENKASTEN — JE MITARBEITER")` : traduit
 *  comme le reste, donc introuvable hors allemand — et la recette rendait
 *  alors FAIL, c est a dire qu elle accusait l app d un defaut d archivage pour
 *  une porte d entree que la sonde n avait pas su ouvrir. On vise le
 *  pictogramme (VerwaltungBereich.jsx l.241). ② Le `<summary>` de l archive
 *  s ecrit « 🗃 {tt("Archivierte Dokumente")} » : meme regle, on vise 🗃. */
async function archivOeffnen(page, o) {
  const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen", Z_KASTEN);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let wahl = await op(page, { op: "feldSel", spec: Z_KASTEN, sel: "select.w-text", wert: maName(MED_MA) });
  // 09.10.2026 : sous la JosanWahl (`verwaltung.ma-wahl`), l homme se
  // choisit par son nom exact dans la feuille.
  if (wahl && wahl.hauswahl) wahl = await vw3Waehlen(page, "Mitarbeiter", maName(MED_MA));
  if (!wahl.ok) return { ok: false, wahl, grund: `le tiroir de ${maName(MED_MA)} ne se choisit pas dans l Unterlagenkasten : ${wahl.grund}` };
  await warten(1500);
  const auf = await detailsAuf(page, Z_KASTEN, "🗃");
  await warten(500);
  return { ok: true, wahl, auf };
}

/** Les cartes de l archive du dossier ouvert : leur IDENTITE (`data-archiv`)
 *  et leur texte. Le `<details>` se rouvre a chaque lecture — un rendu de React
 *  le referme, et un `details` ferme rend ses cartes a 0×0, donc invisibles. */
async function archivZeilen(page) {
  await detailsAuf(page, Z_KASTEN, "🗃");
  const r = await zeilen(page, Z_KASTEN, null, "details .kf-item[data-archiv]", 200);
  return { da: !!r.da, n: r.da ? r.n : 0, zeilen: r.zeilen || [],
    ids: (r.zeilen || []).map((z) => z.datenId).filter(Boolean) };
}

/** LES TEMOINS DE LA PORTE DE RETOUR, LUS A L ECRAN (regle F, 23.09).
 *
 *  POURQUOI CETTE LECTURE EXISTE. La reparation du 17.09 tenait un aller
 *  reussi pour la preuve que le retour est ouvert. C est vrai de la garde de
 *  MOIS — `kostenSpeichern` et `psaBestellungLiefern` franchissent la meme
 *  `monatsWache` que `kostenWiederherstellen` et `psaLieferungStornieren` —
 *  et FAUX de la garde de ROLE : `rueckwegRolleWache` (chercher ce nom dans
 *  src/modules/verwaltung/repository.js) n est appelee QUE par les deux
 *  retours. Aucun aller ne la franchit, donc aucun aller ne la prouve.
 *
 *  CE QU ON LIT A LA PLACE. `RueckwegKnopf` ne rend RIEN hors de
 *  VERWALTUNG_RUECKWEG_ROLLEN : la simple PRESENCE d un de ses `data-testid`
 *  sur une ligne quelconque de l ecran prouve que ce profil a le droit du
 *  retour. Les trois testids sortent du meme composant et du meme jeu de
 *  roles, donc n importe lequel vaut temoin. Un `data-testid` ne se traduit
 *  pas : aucune langue ne deplace cette mesure. */
const RUECKWEG_TESTIDS = /^(psa-lieferung-zurueck-|psa-artikel-zurueck-|kosten-zurueck-)/;
async function rueckwegZeugen(page, spec, sel) {
  const r = await zeilen(page, spec, null, sel, 60);
  return (r.zeilen || []).flatMap((z) => z.testids || [])
    .filter((t) => RUECKWEG_TESTIDS.test(String(t || "")));
}

// ============================================================
//  24.09.2026 — LA PIECE MEDICALE DE LA RECETTE, DE BOUT EN BOUT (⑭ en tete).
//
//  Poser, relire, RETIRER, relire le retrait. Les quatre pas partagent une
//  seule identite : le `data-dokument` de la carte, que la carte archivee
//  reprend sous `data-archiv` (VerwaltungBereich.jsx, chercher `data-archiv=`).
//  Ces outils sont EXPORTES : S90 (lot 4) seme sa piece du Datencenter par la
//  meme porte, et la retire par les memes deux gestes.
// ============================================================

/** Toutes les cartes de la section 🔒, avec leur identite et leur texte BRUT.
 *  Le plafond est large : la maison porte plusieurs dizaines de pieces
 *  medicales, et un releve tronque lirait une absence. */
async function medKarten(page) {
  const r = await op(page, { op: "zeilen", spec: Z_MED, zeilenSel: ".kf-liste > .kf-item", max: 500, roh: true });
  return { da: !!r.da, zeilen: r.zeilen || [],
    ids: new Set((r.zeilen || []).map((z) => z.datenId).filter(Boolean)) };
}

/** LE PREMIER GESTE DU RETRAIT : « 🗑 » sur la carte, mot LÖSCHEN et motif
 *  (`dokumentLoeschen` pose `deletedAt` : la piece est ARCHIVEE). Le fait se
 *  relit : la carte de CETTE identite a quitte la section 🔒. */
async function medArchivieren(page, o, { id, grund }) {
  const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
  if (!nav.ok) return { ok: false, stufe: "archiv", grund: nav.grund };
  const klick = await zeileKnopf(page, Z_MED, null, "🗑", { zeilenSel: ".kf-liste > .kf-item", ident: id });
  if (!klick.ok) return { ok: false, stufe: "archiv", grund: `la carte ${id} n offre pas 🗑 : ${klick.grund}` };
  await warten(700);
  const marke = await toastWache(page);
  const antwort = await frageMitWort(page, grund);
  if (!antwort.ok) return { ok: false, stufe: "archiv", box: antwort.box,
    grund: `la confirmation forte du retrait n a pas abouti : ${antwort.grund}` };
  const rep = await antwortAbwarten(page, marke);
  if (rep.refus) return { ok: false, stufe: "archiv", refus: rep.refus,
    grund: `la porte refuse le retrait de la piece ${id}, mot pour mot : « ${rep.refus} »` };
  const weg = await faktAbwarten(page, async () => {
    const r = await op(page, { op: "zeilen", spec: Z_MED, zeilenSel: ".kf-liste > .kf-item", max: 6, ident: id });
    return r.da && r.n === 0 ? r : null;
  }, 180);
  if (!weg.ok) return { ok: false, stufe: "archiv",
    grund: `la carte ${id} est encore dans « MEDIZINISCHE UNTERLAGEN » ${weg.sekunden} s apres le retrait confirme · ${antwortWort(rep)}` };
  return { ok: true, sekunden: weg.sekunden, wort: antwort.wort, antwort: rep.antwort };
}

/** LE SECOND GESTE : « 🗑 Endgültig löschen » dans « 🗃 Archivierte Dokumente »
 *  du dossier de M15 (`dokumentEndgueltigLoeschen`, motif, Art. 17 : la
 *  Personalakte, le binaire et sa ligne d index partent). Le bouton se vise
 *  par la ligne d identite `data-archiv` et par le PREFIXE de son
 *  `data-testid` (`dok-endgueltig-`), jamais par un mot. Le fait se relit :
 *  l identite a quitte l archive. */
async function medPurgieren(page, o, { id, grund }) {
  const auf = await archivOeffnen(page, o);
  if (!auf.ok) return { ok: false, stufe: "purge", grund: `l archive du dossier de ${maName(MED_MA)} ne s ouvre pas : ${auf.grund}` };
  const da = await faktAbwarten(page, async () => {
    const a = await archivZeilen(page);
    return a.ids.includes(id) ? a : null;
  }, 120);
  if (!da.ok) return { ok: false, stufe: "purge",
    grund: `la piece ${id} ne se relit pas dans « 🗃 Archivierte Dokumente » ${da.sekunden} s apres son retrait : ni purge ni retour ne peuvent la viser` };
  await detailsAuf(page, Z_KASTEN, "🗃");
  const klick = await zeileKnopf(page, Z_KASTEN, null, "", { zeilenSel: "details .kf-item[data-archiv]", ident: id, testidPraefix: "dok-endgueltig-" });
  if (!klick.ok) return { ok: false, stufe: "purge", recht: true,
    grund: `la ligne archivee ${id} n offre pas « 🗑 Endgültig löschen » ([data-testid="dok-endgueltig-${id}"]) : RueckwegKnopf ne rend rien hors de VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) — ${klick.grund}` };
  await warten(700);
  const marke = await toastWache(page);
  const antwort = await frageMitGrund(page, grund);
  if (!antwort.ok) return { ok: false, stufe: "purge", box: antwort.box,
    grund: `la boite « Dokument endgültig löschen » n a pas abouti : ${antwort.grund}` };
  const rep = await antwortAbwarten(page, marke);
  if (rep.refus) return { ok: false, stufe: "purge", refus: rep.refus,
    grund: `la porte refuse la purge de la piece ${id}, mot pour mot : « ${rep.refus} »`
      + (istMonatsWache(rep.refus) ? ` — le mois ${monatAus(rep.refus)} (celui du RETRAIT, monatsWache(alt.deletedAt)) est clos ; ${MONAT_OEFFNEN}` : "") };
  const weg = await faktAbwarten(page, async () => {
    const a = await archivZeilen(page);
    return a.da && !a.ids.includes(id) ? a : null;
  }, 180);
  if (!weg.ok) return { ok: false, stufe: "purge",
    grund: `la piece ${id} est encore dans « 🗃 Archivierte Dokumente » ${weg.sekunden} s apres la purge confirmee · ${antwortWort(rep)}` };
  return { ok: true, sekunden: weg.sekunden, antwort: rep.antwort };
}

/** LE RETRAIT COMPLET d une piece medicale de la recette : archiver, purger.
 *  `archiviert` dit si la piece a quitte la section 🔒 — une piece archivee et
 *  non purgee est une demi-remise en etat, et l appelant la NOMME en FAIL. */
export async function medEigeneEntfernen(page, o, { id, grund }) {
  if (!id) return { ok: false, archiviert: false, grund: "aucune identite a retirer" };
  const a = await medArchivieren(page, o, { id, grund });
  if (!a.ok) return { ok: false, archiviert: false, archiv: a, grund: a.grund };
  const p = await medPurgieren(page, o, { id, grund });
  if (!p.ok) return { ok: false, archiviert: true, archiv: a, purge: p,
    grund: `${p.grund} — LA PIECE ${id} DORT DANS « 🗃 Archivierte Dokumente » du dossier de ${maName(MED_MA)} : a purger a la main (Dokumente & Scheine › ${maName(MED_MA)} › 🗃 › « 🗑 Endgültig löschen », motif)` };
  return { ok: true, archiviert: true, archiv: a, purge: p };
}

/** LE DEPOT D UNE PIECE MEDICALE DE LA RECETTE, sur l ecran medical, avec son
 *  identite. `datei` et `ablauf` sont facultatifs (voir `medDokumentAnlegen`). */
export async function medEigeneAnlegen(page, o, { ablauf = null, datum, datei = null }) {
  const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
  if (!nav.ok) return { ok: false, blockiert: true, grund: nav.grund };
  const pose = await medDokumentAnlegen(page, { ablauf, datum, datei });
  if (!pose.ok) return pose;
  const id = pose.karte && pose.karte.datenId;
  if (!id) return { ok: false, gespeichert: true, spur: pose.spur, karte: pose.karte,
    grund: "la carte deposee ne porte pas d identite (data-dokument) : aucun retrait ne peut la viser a coup sur" };
  return { ok: true, id, karte: pose.karte, spur: pose.spur };
}

export { MED_MA };

/** LE MOIS DU RETRAIT, lu une fois par lauf (⑭ ③). */
let MONAT_LESUNG = null;
async function rueckwegVorDemAkt(page, o) {
  if (!(MONAT_LESUNG && MONAT_LESUNG.bekannt)) MONAT_LESUNG = await monatOffen(page, o);
  const m = MONAT_LESUNG;
  if (!m.bekannt) return { ok: false, statut: "BLOCKED", monat: m,
    grund: `RIEN N A ETE POSE : la porte de retour de la piece d essai (dokumentEndgueltigLoeschen → monatsWache(alt.deletedAt), c est-a-dire le mois COURANT) ne se mesure pas avant le depot — ${m.grund}` };
  if (!m.offen) return { ok: false, statut: "BLOCKED", monat: m,
    grund: `RIEN N A ETE POSE : le mois ${m.monat} est clos (lu a l ecran « Monat & Statistik » : ${(m.geschlossen || []).join(" · ")}), et la purge de la piece d essai y serait refusee — elle resterait a la corbeille de ${maName(MED_MA)}. ${MONAT_OEFFNEN}` };
  return { ok: true, monat: m };
}

// ------------------------------------------------------------
//  LES SIX PIECES QUE CE LOT A LAISSEES, NOMMEES PAR LE REGISTRE (⑭ ④).
//  Source : docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-verwaltung.jsonl — lignes du
//  17.09 (13:21) et du tour 4 (23.09, 21:13), champ `ablauf` ou
//  `echeances_prises`, type `saisie.typ` / `vorbereitung.typ`. Aucune de ces
//  echeances n existe dans le monde seme (les pieces medicales de M15 y
//  expirent le 31.12.2027).
// ------------------------------------------------------------
const MED_REST_TYP = "Psychologische Untersuchung";
const MED_REST_BEKANNT = [
  { ablauf: "2027-10-07", quelle: "17.09 · verwaltung-medizinisch-hochladen" },
  { ablauf: "2027-10-08", quelle: "17.09 · verwaltung-medizinisch-oeffnen" },
  { ablauf: "2028-10-07", quelle: "17.09 · verwaltung-medizinisch-loeschen" },
  { ablauf: "2027-10-09", quelle: "23.09 tour 4 · verwaltung-medizinisch-hochladen" },
  { ablauf: "2027-10-10", quelle: "23.09 tour 4 · verwaltung-medizinisch-oeffnen" },
  { ablauf: "2028-10-08", quelle: "23.09 tour 4 · verwaltung-medizinisch-loeschen" },
];

/** LA NACHLESE : chaque echeance nommee, si UNE seule carte de M15 la porte
 *  et qu elle est du type que ce lot depose, repart par les deux portes. Deux
 *  cartes, un autre type, ou pas d identite : on ne touche a rien et on le
 *  dit. Rend { ergebnisse, halb } — `halb` = archivees et non purgees. */
async function medRestNachlesen(page, o, grund) {
  const ergebnisse = [];
  for (const r of MED_REST_BEKANNT) {
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!nav.ok) { ergebnisse.push({ ...r, stand: "nicht_lesbar", grund: nav.grund }); break; }
    const k = await medKartenMitDatum(page, r.ablauf, [maName(MED_MA)]);
    if (!k.da) { ergebnisse.push({ ...r, stand: "nicht_lesbar" }); continue; }
    if (k.n === 0) { ergebnisse.push({ ...r, stand: "schon_weg" }); continue; }
    if (k.n > 1) { ergebnisse.push({ ...r, stand: "mehrdeutig", n: k.n }); continue; }
    const z = k.zeilen[0];
    if (!String(z.roh || z.text || "").includes(MED_REST_TYP)) { ergebnisse.push({ ...r, stand: "fremder_typ", titel: z.titel }); continue; }
    if (!z.datenId) { ergebnisse.push({ ...r, stand: "ohne_identitaet" }); continue; }
    const weg = await medEigeneEntfernen(page, o, { id: z.datenId, grund: `${grund} · Rest ${r.ablauf} (${r.quelle})` });
    ergebnisse.push({ ...r, id: z.datenId,
      stand: weg.ok ? "entfernt" : (weg.archiviert ? "HALB_archiviert_nicht_gepurgt" : "nicht_entfernt"),
      grund: weg.ok ? undefined : weg.grund });
  }
  return { ergebnisse, halb: ergebnisse.filter((e) => String(e.stand).startsWith("HALB")) };
}

/** UN GESTE MEDICAL QUI DEPOSE SA PIECE, ET LA RETIRE EN SORTANT.
 *  Le corps recoit `piece` : il y ecrit `id` des que la piece existe et
 *  `stand` (« aktiv », « archiviert », « weg ») a chaque pas. En sortant —
 *  verdict rendu, refus, ou jet — la piece encore la repart par les deux
 *  portes (archiver, purger), ou par la seule purge si elle dort deja a la
 *  corbeille. Un PASS ne survit qu a un retrait RELU ; un retrait rate rend
 *  FAIL et NOMME la piece et le geste manuel qui la reprend (lecon H : un
 *  vert paye par un monde ampute n est pas un vert). */
async function mitEigenerPiece(page, o, grund, koerper) {
  const piece = { id: null, stand: "keins" };
  let r = null, jet = null;
  try { r = await koerper(piece); }
  catch (e) { jet = String((e && e.message) || e).slice(0, 240); }
  let putz = null;
  if (piece.id && piece.stand === "aktiv") {
    putz = await medEigeneEntfernen(page, o, { id: piece.id, grund });
  } else if (piece.id && piece.stand === "archiviert") {
    const p = await medPurgieren(page, o, { id: piece.id, grund });
    putz = p.ok ? { ok: true, archiviert: true, purge: p }
      : { ok: false, archiviert: true, purge: p,
        grund: `${p.grund} — LA PIECE ${piece.id} DORT DANS « 🗃 Archivierte Dokumente » du dossier de ${maName(MED_MA)} : a purger a la main (Dokumente & Scheine › ${maName(MED_MA)} › 🗃 › « 🗑 Endgültig löschen », motif)` };
  }
  if (putz && putz.ok) piece.stand = "weg";
  const lu = { ...((r && r.lu) || {}), piece: { id: piece.id, stand: piece.stand }, ...(putz ? { retrait: putz } : {}) };
  if (jet) return { statut: "FAIL", lu,
    grund: `le geste s est interrompu : ${jet}` + (piece.stand === "weg" ? " — la piece d essai a ete retiree ensuite, et le retrait relu"
      : piece.id ? ` — LA PIECE ${piece.id} RESTE (${piece.stand}) : ${putz && putz.grund ? putz.grund : "retrait non tente"}` : "") };
  if (putz && !putz.ok) return { statut: "FAIL", lu,
    grund: `${r && r.grund ? `${r.grund} — ET ` : ""}LE MONDE N EST PAS RENDU : ${putz.grund}`
      + (r && r.statut && r.statut !== "FAIL" ? ` (le geste lui-meme avait mesure « ${r.statut} »)` : "") };
  return { ...(r || { statut: "FAIL", grund: "le geste n a rendu aucun verdict" }), lu };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit la creation puis la modification puis la
//  suppression, mais AUCUN geste ne suppose que son voisin a tourne.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S87 · Anträge › « ☎ Abwesenheit erfassen »
  //
  //  CE QUE LA FICHE PROMET, ET QUI EST LE VRAI FAIT A MESURER : sous le profil
  //  Verwaltung, `darfEntscheiden` ne rend JAMAIS vrai (chercher `const darfEntscheiden=`
//  dans src/legacy/App.jsx : ni
  //  pour « krank » ni pour les autres), donc `sofort` vaut faux et l entree
  //  NAIT « eingereicht ». Le geste ne se prouve donc pas en voyant une ligne
  //  quelque part : il se prouve en lisant DANS QUEL GROUPE elle est nee. Le
  //  groupe « Offen » est le seul dont le pictogramme de section vaut « ! »
  //  (chercher `darfEntscheiden(a.typ)` et le groupe Offen dans src/legacy/App.jsx)
//  — un reperage qu aucune traduction ne deplace. Un numero de ligne serait
//  faux dans l heure : ce fichier est reecrit en permanence.
  //
  //  LA PERIODE EST HORS DU CAHIER (16.11.2026) : une absence posee dans les
  //  quatorze jours deplacerait une Schicht, un jour de paie et l oracle. Sur
  //  un rejeu, la porte refuserait le chevauchement avec l entree du lauf
  //  precedent : on decale alors d un jour, jusqu a quatre fois, et on le dit.
  // ------------------------------------------------------------
  "verwaltung-abwesenheit-telefonisch": async (page, o, g) => {
    const lu = {};
    const nav = await zumSchirm(page, o, "KOMMUNIKATION", "Anträge", Z_TELEFON);
    if (!nav.ok) return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) }, grund: nav.grund };

    const versuche = [];
    for (let i = 0; i < 4; i++) {
      const tag = new Date(Date.UTC(2026, 10, 16 + i)).toISOString().slice(0, 10);
      const notiz = `${MARKE} verwaltung-abwesenheit-telefonisch ${tag}`;

      // Une entree deja posee par un lauf precedent se relit, mais elle ne vaut
      // pas preuve de CE lauf : on passe au jour suivant et on le note.
      const schon = await op(page, { op: "antragZeilen", treffer: notiz });
      if (schon.n) { versuche.push({ tag, ausgang: "déjà posée par un lauf précédent", zeile: schon.zeilen[0].text }); continue; }

      const ouvre = await knopfWort(page, Z_TELEFON, "Abwesenheit erfassen");
      if (!ouvre.ok) return { statut: "BLOCKED", lu: { ...lu, versuche, sektion: await sektion(page, Z_TELEFON, 900) },
        grund: `la section ☎ n offre pas « Abwesenheit erfassen » : ${ouvre.grund}` };
      await warten(700);

      const form = { sel: ".tel-form" };
      // « Art » est une liste deroulante dont les options s ecrivent
      // « 🤒 {tt("Krankmeldung (AU)")} » : le libelle change de langue, la
      // valeur non (chercher `teTyp` dans src/legacy/App.jsx). On passe « krank », que le dernier
      // repli de `setzeWert` reconnait partout.
      const felder = {
        mitarbeiter: await feld(page, form, "Mitarbeiter", maName(ABW_MA), 0),
        art: await feld(page, form, "Art", "krank", 1),
        von: await feld(page, form, "von", tag, 2),
        bis: await feld(page, form, "bis", tag, 3),
        notiz: await feld(page, form, "Notiz", notiz, 4),
      };
      const fehlt = Object.entries(felder).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund})`);
      if (fehlt.length) return { statut: "BLOCKED", lu: { ...lu, versuche, felder, formular: await labels(page, form) },
        grund: `le formulaire téléphonique n a pas reçu : ${fehlt.join(" ; ")}` };
      await warten(300);

      const erfassen = await knopfWort(page, { sel: ".tel-akt" }, "Erfassen");
      if (!erfassen.ok) return { statut: "BLOCKED", lu: { ...lu, versuche, felder },
        grund: `le formulaire n offre pas « ☎ Erfassen » : ${erfassen.grund}` };

      const attente = await bisFakt(async () => {
        const r = await op(page, { op: "antragZeilen", treffer: notiz });
        return r.n ? r : null;
      }, 40);
      const meldung = await toasts(page);
      versuche.push({ tag, sekunden: attente.sekunden, toasts: meldung, gefunden: attente.ok });

      if (attente.ok) {
        const z = attente.wert.zeilen[0];
        lu.notiz = notiz;
        lu.art = felder.art.gewaehlt || null;   // le libelle REELLEMENT choisi, dans la langue de l ecran
        lu.periode = tag;
        lu.zeile = z.text;
        lu.gruppe = { zeichen: z.gruppeZeichen, titel: z.gruppeTitel };
        lu.gruppen = attente.wert.gruppen;
        lu.antraege_gesamt = attente.wert.n_gesamt;
        lu.versuche = versuche;
        lu.toasts = meldung;
        // Le VERDICT : née « eingereicht », jamais « genehmigt ». Le groupe
        // Offen est le seul dont la section porte « ! » pour pictogramme.
        if (z.gruppeZeichen !== "!")
          return { statut: "FAIL", lu, grund: `la saisie téléphonique est née dans le groupe « ${z.gruppeTitel} » (pictogramme « ${z.gruppeZeichen} »), pas dans « Offen » (« ! ») : pour la Verwaltung, darfEntscheiden est faux et le statut doit être « eingereicht »` };
        if (!String(z.text).includes(maName(ABW_MA)))
          return { statut: "FAIL", lu, grund: `la ligne posée ne nomme pas ${maName(ABW_MA)} : « ${String(z.text).slice(0, 140)} »` };
        return { statut: "PASS", lu };
      }

      // Refus de la porte : la boîte le dit dans un toast d erreur et le
      // formulaire reste ouvert. On lit le motif et on décale d un jour.
      const fehler = (meldung || []).filter((t) => t.typ === "err");
      if (!fehler.length) {
        lu.versuche = versuche;
        return { statut: "FAIL", lu, grund: `« Erfassen » cliqué, aucune ligne portant « ${notiz} » en ${attente.sekunden} s, et aucun message d erreur à l écran` };
      }
      await knopfWort(page, { sel: ".tel-akt" }, "Abbrechen");
      await warten(400);
    }
    lu.versuche = versuche;
    return { statut: "BLOCKED", lu, grund: `quatre périodes essayées (16 au 19.11.2026) : chacune est soit déjà posée par un lauf précédent, soit refusée pour chevauchement. La porte abwesenheitUeberschneidung fait son travail ; il faut une période libre pour rejouer ce geste` };
  },

  // ------------------------------------------------------------
  //  S87 · Kosten › « ＋ Kostenposition »
  //  La position est GLOBALE (aucune Baustelle, aucun vehicule) et datee du jour
  //  du lauf : elle n entre dans la rentabilite d aucun chantier du cahier.
  //
  //  LA DESIGNATION PORTE LE JETON DU LAUF, ET CE N EST PAS UN DETAIL. `rows`
  //  se trie `localeCompare` sur `datum` ; tous les laufs ecrivent la meme
  //  designation, le meme jour et le meme montant, si bien que `zeilen[0]`
  //  etait la position du PREMIER passage : l attente rendait vrai en zero
  //  seconde, et les deux assertions de montant et de date portaient sur une
  //  ligne que ce geste n avait pas posee. Le jeton rend la ligne unique, donc
  //  la mesure porte sur ce qu on vient d ecrire — et `vorher_n` vaut zero.
  // ------------------------------------------------------------
  "verwaltung-kosten-erfassen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = { bezeichnung: KOST_BEZ_LAUF };
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const vorher = await zeilen(page, Z_KOSTEN, KOST_BEZ_LAUF);
    lu.vorher_n = vorher.n;
    lu.marke_gesamt = (await zeilen(page, Z_KOSTEN, KOST_BEZ)).n;   // ce que les laufs precedents ont laisse
    if (vorher.n) return { statut: "BLOCKED", lu, grund: `une ligne porte déjà « ${KOST_BEZ_LAUF} » : le jeton de ce lauf n est pas neuf, la mesure ne prouverait rien` };

    const pose = await kostenAnlegen(page, { bezeichnung: KOST_BEZ_LAUF, betrag: KOST_BETRAG, datum: tag });
    lu.saisie = pose.spur;
    // 23.09 — UN REFUS CITE N EST PAS UN DEFAUT DE L ECRAN. La piece est datee
    // du jour du cahier (2026-10) et `kostenSpeichern` franchit `monatsWache` :
    // quand le mois est clos, la porte refuse en nommant le mois, et ce lot ne
    // peut pas lever cette garde. Rendre FAIL revenait a accuser l app d un
    // fait qu elle a explicitement refuse de poser.
    if (!pose.ok && pose.refus)
      return { statut: refusVerdikt(pose.refus), lu, grund: pose.grund + refusWort(pose.refus) };
    if (!pose.ok) return { statut: pose.spur && pose.spur.formular ? "FAIL" : "BLOCKED", lu, grund: pose.grund };

    const nach = await zeilen(page, Z_KOSTEN, KOST_BEZ_LAUF);
    lu.nachher_n = nach.n;
    lu.zeile = pose.zeile.text;
    lu.kategorie_chip = (pose.zeile.chips || [])[0] || null;
    lu.gesamt = (await sektion(page, Z_KOSTEN, 400)).text;

    const manque = [];
    if (nach.n !== vorher.n + 1) manque.push(`le tableau porte ${nach.n} ligne(s) « ${KOST_BEZ_LAUF} » au lieu de ${vorher.n + 1}`);
    if (!String(pose.zeile.text).includes(LAUF)) manque.push(`la ligne relue ne porte pas le jeton de ce lauf (#${LAUF}) : « ${String(pose.zeile.text).slice(0, 160)} »`);
    if (!betragGenau(pose.zeile.text, KOST_BETRAG)) manque.push(`la ligne n écrit pas ${eur(KOST_BETRAG)} : « ${String(pose.zeile.text).slice(0, 160)} »`);
    if (!datumDrin(pose.zeile.text, tag)) manque.push(`la ligne ne porte pas la date du ${tag} (ni « ${tagLabelsVon(tag)[0]} » ni « ${tagLabelsVon(tag)[1]} »)`);
    return manque.length
      ? { statut: "FAIL", lu, grund: manque.join(" ; ") }
      : { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S87 · Kosten › « ＋ » — Verpflegung je Baustelle
  //  Le fait se lit sur la MEME ligne : la pastille verte porte le total deja
  //  saisi pour ce chantier. On mesure donc l ECART de cette pastille, pas la
  //  presence d un bouton ni un toast.
  //
  //  CE GESTE EST LE SEUL DU LOT QUI ECRIT DE L ARGENT SUR UN OBJET DU CAHIER,
  //  ET IL LE REPREND. `vpfSpeichern` ecrit une Kostenposition « verpflegung /
  //  direkt » sur le chantier : elle entre dans la rentabilite que le
  //  Statistiker calcule, sa designation est fabriquee par l app (donc pas de
  //  marque possible) et sa date est `heuteIso()`, pas `g.tag`. Trois decisions
  //  en decoulent, et elles tiennent ensemble :
  //    ① le montant est propre a CE lauf (0,11 a 0,99 €) — c est la seule
  //       marque disponible, et c est par elle que la reprise vise juste ;
  //    ② le chantier est B01 ou RIEN. L ancien repli `|| rows[0]` envoyait
  //       l argent sur le premier chantier venu, choisi par l ordre de la
  //       liste, quand B01 n etait pas active : un objet du monde touche au
  //       hasard. Sans B01, le geste rend BLOCKED et nomme ce qui manque ;
  //    ③ la position est REPRISE sur TOUS les chemins de sortie qui suivent le
  //       clic, FAIL compris. Un PASS paye par de l argent laisse sur un
  //       chantier du cahier n est pas un PASS : quand la reprise echoue, le
  //       verdict le dit et nomme le residu, au lieu de se taire.
  // ------------------------------------------------------------
  "verwaltung-verpflegung-baustelle": async (page, o, g) => {
    const lu = { betrag_des_laufs: VPF_BETRAG };
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const rows = await op(page, { op: "vpfZeilen" });
    lu.baustellen = (rows || []).map((r) => r.name).slice(0, 12);
    if (!rows || !rows.length)
      return { statut: "BLOCKED", lu: { ...lu, sektion: (await sektion(page, Z_KOSTEN, 1200)).text },
        grund: "le bloc « 🍽 VERPFLEGUNG JE BAUSTELLE » ne rend aucune ligne de chantier (aktiveBaustellenNamen est vide) : l écran n offre pas ce geste" };

    const bevorzugt = baustelleName("B01");
    const ziel = rows.find((r) => r.name === bevorzugt) || null;
    if (!ziel)
      return { statut: "BLOCKED", lu,
        grund: `le chantier d essai « ${bevorzugt} » n est pas dans le bloc Verpflegung (aktiveBaustellenNamen : ${lu.baustellen.join(", ") || "aucun"}). Ce geste écrit un vrai montant dans la rentabilité d un chantier : il ne le pose pas sur un chantier choisi au hasard par l ordre de la liste` };
    lu.baustelle = ziel.name;
    lu.chip_vorher = ziel.chip;
    const v0 = zahl(ziel.chip) || 0;

    // ---- LA PORTE DE RETOUR SE CONSTATE AVANT DE POSER L ARGENT (regle F).
    //  Ce geste ecrit une Kostenposition « verpflegung / direkt » SUR UN
    //  CHANTIER DU CAHIER : elle entre dans la rentabilite que le Statistiker
    //  calcule. La seule porte qui la reprend est le 🗑 de la ligne, suivi d un
    //  motif obligatoire. Deux choses doivent etre vraies AVANT le clic, et
    //  aucune ne se devine apres :
    //   ① le 🗑 est rendu a ce profil sur les lignes de Kosten. `kostenLoeschen`
    //      (chercher `async kostenLoeschen` dans
    //      src/modules/verwaltung/repository.js) ne franchit PAS la garde de
    //      role du retour, donc rien a l aller ne prouve le retour : on le lit
    //      a l ecran, sur les lignes deja presentes ;
    //      23.09 — ET C EST UNE CEINTURE, PAS LA PORTE. Le controle ne parle
    //      que si le tableau porte DEJA une ligne ; tableau vide, aucun temoin,
    //      et on pose quand meme. C est assume, et la structure le garantit :
    //      le 🗑 de chaque ligne de Kosten est rendu SANS aucune condition de
    //      role (VerwaltungBereich.jsx, `<button className="linkbtn"
    //      title={tt("Entfernen")} onClick={() => loeschen(p.id)}>🗑</button>`),
    //      `kostenLoeschen` n appelle PAS `rueckwegRolleWache`, et sa
    //      `monatsWache` porte sur la date de la piece — la meme que
    //      `kostenSpeichern` vient de franchir a l aller. Des que la ligne du
    //      lauf arrive, son 🗑 est la. Ne pas confondre les deux, sinon on
    //      croira un jour que ce controle protege ce qu il ne protege pas ;
    //   ② aucune ligne ne porte deja « Verpflegung <chantier> · <montant du
    //      lauf> ». Sinon la cible ne serait plus unique apres le depot — la
    //      reprise refuserait d elle-meme — et l argent de la sonde resterait.
    const kostenZeilen = await zeilen(page, Z_KOSTEN, null, null, 12);
    lu.rueckweg_bezeugt = !!(kostenZeilen.da && (kostenZeilen.zeilen || [])
      .some((z) => (z.knoepfe || []).some((k) => String(k).includes("🗑"))));
    if (kostenZeilen.da && (kostenZeilen.n || 0) > 0 && !lu.rueckweg_bezeugt)
      return { statut: "BLOCKED", lu,
        grund: `les ${kostenZeilen.n} ligne(s) du tableau des coûts n offrent aucun 🗑 à ce profil : la porte qui reprendrait la position de Verpflegung n est pas rendue. Rien n est posé — ce geste écrit un vrai montant dans la rentabilité d un chantier du cahier et ne le fait pas sans savoir le reprendre. Précondition : un rôle qui rend le 🗑 des Kostenpositionen (écran Kosten, ligne, 🗑 avec motif)` };
    const schonDa = await zeilen(page, Z_KOSTEN, `Verpflegung ${ziel.name}`, null, 6, null, [VPF_RE]);
    lu.gleiche_zeile_vorher = schonDa.da ? schonDa.n : null;
    if (schonDa.da && schonDa.n > 0)
      return { statut: "BLOCKED", lu,
        grund: `le tableau des coûts porte déjà ${schonDa.n} ligne(s) « Verpflegung ${ziel.name} » à ${eur(VPF_BETRAG)} — le montant qui sert de marque à ce lauf n est pas libre. Poser la position rendrait la reprise impossible (cible non unique) et laisserait ${eur(VPF_BETRAG)} dans la rentabilité de ce chantier du cahier : rien n est posé. Au pupitre de ramasser ces lignes (écran Kosten, 🗑 avec motif) avant de rejouer` };

    // Le bord annoncé par la fiche : un champ vide est refusé, rien n est écrit.
    //
    // 23.09, QUATRIÈME TOUR — LA CONCLUSION TENAIT, LA RAISON ÉTAIT FAUSSE.
    // Le commentaire disait : « `zahl("")` rend null et `!(null >= 0)` ferme
    // la porte ». En JavaScript `null >= 0` vaut TRUE (coercition
    // relationnelle) : ce test-là ne ferme rien du tout. Se croire protégé par
    // une garde qui n existe pas, c est poser de l argent sur un chantier du
    // cahier le jour où le VRAI verrou bougera.
    //
    // CE QUI FERME VRAIMENT, vérifié des deux côtés :
    //  ① au premier rendu, `vpf[b]` est `undefined` (`useState({})` dans
    //    VerwaltungBereich.jsx). Son `zahl` local est
    //    `(s) => (clean(String(s)) === "" ? null : parseFloat(...))` :
    //    `String(undefined)` vaut « undefined », donc `parseFloat` rend NaN,
    //    `NaN >= 0` est faux, et `vpfSpeichern` sort sur le toast
    //    « Betrag angeben » sans rien appeler ;
    //  ② si l état valait "" — c est le cas APRÈS une sauvegarde réussie,
    //    `setVpf((x) => ({ ...x, [b]: "" }))` — le composant laisserait bien
    //    passer `betrag: null`, mais `kostenFehler`
    //    (src/modules/verwaltung/logic.js, `if (x.betrag == null …) return
    //    "Betrag ist Pflicht"`) refuse AVANT toute écriture, et le refus
    //    remonte en toast « err ».
    // Dans les deux cas rien n est posé, et la pastille relue le prouve.
    const leer = await op(page, { op: "vpfKnopf", name: ziel.name });
    lu.leerer_versuch = { klick: leer, toasts: leer.ok ? (await warten(600), await toasts(page)) : null,
      chip: leer.ok ? ((await op(page, { op: "vpfZeilen" })).find((r) => r.name === ziel.name) || {}).chip : null };

    const setzen = await op(page, { op: "vpfSetzen", name: ziel.name, wert: String(VPF_BETRAG) });
    lu.feld = setzen;
    if (!setzen.ok) return { statut: "BLOCKED", lu, grund: `la ligne « ${ziel.name} » n accepte pas de montant : ${setzen.grund}` };
    await warten(300);

    // LA GUETTE S ARME AVANT LE CLIC (23.09). C est le SEUL geste d ecriture du
    // lot qui n ecoutait pas la porte, et c est celui qui pose de l argent sur
    // un chantier du cahier. `vpfSpeichern` (VerwaltungBereich.jsx, chercher
    // `const vpfSpeichern`) rend son refus en « err » et date la piece au jour
    // de l horloge de test — donc dans un mois que la campagne cloture : un
    // mois clos refuse ICI, et sans guette la sonde lisait une pastille immobile
    // et accusait l ecran. Un refus n ecrit rien (kostenSpeichern franchit
    // `monatsWache` AVANT d ecrire) : rien ne reste derriere.
    const markeV = await toastWache(page);
    const plus = await op(page, { op: "vpfKnopf", name: ziel.name });
    lu.klick = plus;
    // AVANT ce clic, rien n est ecrit : un refus ici ne laisse rien derriere.
    if (!plus.ok) return { statut: "BLOCKED", lu, grund: `la ligne « ${ziel.name} » n offre pas le bouton « ＋ » : ${plus.grund}` };
    const repV = await antwortAbwarten(page, markeV, { sekunden: 90 });
    lu.antwort = repV.antwort;
    if (repV.refus)
      return { statut: istMonatsWache(repV.refus) ? "BLOCKED" : "FAIL", lu,
        grund: `la porte refuse la saisie de Verpflegung, mot pour mot : « ${repV.refus} »`
          + (istMonatsWache(repV.refus)
            ? `. Le mois ${monatAus(repV.refus)} est clos et ce lot ne peut pas lever cette garde (kostenSpeichern › monatsWache) ; ${MONAT_OEFFNEN}. Rien n a été posé : la garde passe avant l écriture, donc rien à reprendre`
            : ". Rien n a été posé : la garde de la porte passe avant l écriture") };

    // ---- A PARTIR D ICI, DE L ARGENT PEUT ETRE POSE : chaque sortie passe
    //      par `fertig`, qui reprend la position avant de rendre son verdict.
    const attente = await bisFakt(async () => {
      const r = (await op(page, { op: "vpfZeilen" })).find((x) => x.name === ziel.name);
      return r && Math.abs((zahl(r.chip) || 0) - (v0 + VPF_BETRAG)) < 0.005 ? r : null;
    }, 45);
    lu.sekunden = attente.sekunden;
    lu.toasts = await toasts(page);
    const jetzt = (await op(page, { op: "vpfZeilen" })).find((x) => x.name === ziel.name) || {};
    lu.chip_nachher = jetzt.chip;
    lu.tabellenzeile = (await zeileSuchen(page, Z_KOSTEN, `Verpflegung ${ziel.name}`, null, null, [VPF_RE]) || {}).text || null;

    /** Le verdict ne sort jamais sans avoir tenté la reprise, et la reprise
     *  ratée change le verdict : une position laissée dans la rentabilité d un
     *  chantier du cahier est un défaut de la recette, pas un détail de trace. */
    const fertig = async (statut, grund) => {
      // Une ecriture en vol abandonnee arrive quand meme : on la laisse se
      // poser AVANT de decider s il y a quelque chose a reprendre.
      lu.schreibungen = await schreibungenAbwarten(page, 60);
      lu.ruecknahme = await verpflegungZuruecknehmen(page, ziel.name, v0);
      lu.chip_nach_ruecknahme = ((await op(page, { op: "vpfZeilen" })).find((x) => x.name === ziel.name) || {}).chip || null;
      lu.bilanz = { chip: [lu.chip_vorher, lu.chip_nachher, lu.chip_nach_ruecknahme] };
      // LE BILAN SE JUGE, IL NE SE RANGE PAS. La pastille d arrivee etait
      // relevee dans `lu` et n entrait dans AUCUN verdict : un retrait qui
      // rendait « ok » sans que l argent soit reparti sortait en PASS.
      if (lu.ruecknahme.ok && Math.abs((zahl(lu.chip_nach_ruecknahme) || 0) - v0) >= 0.005)
        return { statut: "FAIL", lu,
          grund: `${statut === "PASS" ? "le fait mesuré est juste" : grund} — MAIS la pastille de « ${ziel.name} » lit « ${lu.chip_nach_ruecknahme} » au lieu de ${eur(v0)} après la reprise : de l argent de la sonde reste dans la rentabilité de ce chantier du cahier. À reprendre à la main : écran Kosten, ligne « Verpflegung ${ziel.name} · ${VPF_CENT} € », 🗑 avec motif` };
      if (!lu.ruecknahme.ok)
        return { statut: "FAIL", lu,
          grund: `${statut === "PASS" ? "le fait mesuré est juste" : grund} — MAIS la sonde n a pas pu reprendre SA position « Verpflegung ${ziel.name} · ${VPF_CENT} € » : ${lu.ruecknahme.grund}. ${eur(VPF_BETRAG)} restent dans la rentabilité de ce chantier et attendent le pupitre` };
      return statut === "PASS" ? { statut: "PASS", lu } : { statut, lu, grund };
    };

    if (!attente.ok)
      return fertig("FAIL", `la pastille de « ${ziel.name} » lit « ${jetzt.chip || "aucune"} » au lieu de ${eur(v0 + VPF_BETRAG)} après ${attente.sekunden} s`);
    // Le verdict aussi juge par l expression ancree : `hatBetrag` du helper
    // commun tient « 130,47 € » pour « 0,47 € » (voir `betragRe`).
    if (!lu.tabellenzeile || !betragGenau(lu.tabellenzeile, VPF_BETRAG))
      return fertig("FAIL", `la pastille a bougé mais le tableau des coûts ne porte pas la ligne « Verpflegung ${ziel.name} » à ${eur(VPF_BETRAG)}`);
    return fertig("PASS", "");
  },

  // ------------------------------------------------------------
  //  S87 · Kosten › 🗑 entfernen et ↩ wiederherstellen
  //  Deux moitiés, et le PASS exige les deux. Le geste pose d abord SA PROPRE
  //  position (datée d octobre, mois ouvert : le retour vérifie le mois de la
  //  pièce, pas le jour du clic), la retire avec motif, la relit dans la
  //  corbeille, la rend avec motif, et la relit dans le tableau.
  // ------------------------------------------------------------
  "verwaltung-kosten-loeschen-retour": async (page, o, g) => {
    void g;
    const lu = { tag_der_probe: RUECK_TAG };
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    // ⓪ CE QUE LE TOUR PRECEDENT A LAISSE AU PANIER (leçon E + F). La pièce du
    //    second tour est restée dans le Papierkorb : son retour a été refusé
    //    parce qu elle était datée du 07.10 et que 2026-10 a été clos entre le
    //    retrait et le retour. On essaie de la ramener — c est une pièce de ce
    //    lot, marquée — et si la porte refuse encore, on NOMME le résidu au
    //    lieu de le cacher. Le geste continue ensuite sur une pièce neuve.
    lu.papierkorb_details = await detailsAuf(page, Z_KOSTEN, "🗑");
    await warten(500);
    const alt = await zeilen(page, Z_KOSTEN, KORB_BEZ, "details .kf-item", 6);
    lu.rueckstand_im_korb = alt.da ? alt.n : null;
    // CHAQUE RÉSIDU EST REPRIS, ET CHACUN SE VISE PAR SON IDENTITÉ (23.09,
    // quatrième tour). La version d avant abandonnait dès qu il y en avait
    // DEUX (« la cible ne serait pas unique ») : le compte montait d une par
    // tour et plus rien n était jamais repris. Le bouton de retour de chaque
    // ligne porte `data-testid="kosten-zurueck-<id>"` : en passant le testid
    // COMPLET là où `zeileKnopf` attend un préfixe, la ligne se choisit par
    // son identité, dans le même evaluate que le clic — jamais par son rang.
    const restKorbZeilen = (alt.da ? alt.zeilen || [] : [])
      .filter((z) => !String(z.text).includes(LAUF));
    if (restKorbZeilen.length) {
      lu.rueckstaende = [];
      for (const z of restKorbZeilen.slice(0, 4)) {
        const tid = (z.testids || []).find((t) => /^kosten-zurueck-/.test(String(t || ""))) || null;
        const eintrag = { testid: tid, zeile: String(z.text).slice(0, 120), weg: false };
        if (!tid) {
          eintrag.ausgang = "aucun bouton « ↩ Wiederherstellen » sur cette ligne : elle n est pas reprise, elle est nommée";
          lu.rueckstaende.push(eintrag); continue;
        }
        const k = await zeileKnopf(page, Z_KOSTEN, KORB_BEZ, null, { zeilenSel: "details .kf-item", testidPraefix: tid });
        if (!k.ok) {
          eintrag.ausgang = `le bouton de retour n a pas pu être cliqué : ${k.grund}`;
          lu.rueckstaende.push(eintrag); continue;
        }
        await warten(700);
        const m0 = await toastWache(page);
        const a0 = await frageMitGrund(page, `${MARKE} reprise du résidu laissé par un tour précédent (bloc BE, verwaltung-kosten-loeschen-retour)`);
        const r0 = a0.ok ? await antwortAbwarten(page, m0, { sekunden: 60 }) : null;
        eintrag.refus = (r0 && r0.refus) || null;
        const zu = a0.ok && !(r0 && r0.refus)
          ? await faktAbwarten(page, async () => {
            await detailsAuf(page, Z_KOSTEN, "🗑");
            const nn = await zeilen(page, Z_KOSTEN, KORB_BEZ, "details .kf-item", 6);
            return nn.da && !(nn.zeilen || []).some((x) => (x.testids || []).includes(tid)) ? true : null;
          }, 90)
          : { ok: false };
        eintrag.weg = !!zu.ok;
        eintrag.ausgang = zu.ok
          ? "revenue au tableau des coûts"
          : `RESTE au Papierkorb · ${(r0 && r0.refus) ? `la porte dit « ${r0.refus} »` : (a0.ok ? antwortWort(r0) : a0.grund)}`;
        lu.rueckstaende.push(eintrag);
      }
      await detailsAuf(page, Z_KOSTEN, "🗑");
      await warten(400);
      const bleibt = lu.rueckstaende.filter((x) => !x.weg);
      lu.rueckstand = bleibt.length
        ? `${bleibt.length} pièce(s) d essai de ce lot RESTENT au Papierkorb`
        : `les ${lu.rueckstaende.length} pièce(s) laissées par les tours précédents sont revenues au tableau`;
      // ET LE GESTE NE SE REJOUE PAS PAR-DESSUS (idempotence, 23.09).
      //
      // POURQUOI CE N EST PAS UN FAIL. Une pièce du Papierkorb est INERTE :
      // `kostenPapierkorb` est un tableau séparé de `kostenPositionen`
      // (repository.js, `async kostenLoeschen`), `kostenSumme` et le radar de
      // l écran ne lisent que `kostenPositionen` (VerwaltungBereich.jsx,
      // `const summe = kostenSumme(vw.kostenPositionen)`), et le Statistiker
      // consolide la même liste (`(vw.kostenPositionen || []).map(ausVerwaltung)`,
      // src/modules/statistik/hooks.js). Aucun euro du cahier n est faussé :
      // ce qui reste est une pièce d essai marquée, que le pupitre ramasse.
      //
      // POURQUOI CE N EST PAS UN PASS NON PLUS. Rejouer poserait une pièce de
      // plus, la retirerait, et laisserait un SECOND résidu — la corbeille
      // grossirait d une ligne par tour, ce qu aucune trace ne compenserait.
      // Le geste s arrête donc AVANT de rien poser, et il dit ce qui manque.
      if (bleibt.length)
        return { statut: "BLOCKED", lu,
          grund: `${bleibt.length} pièce(s) d essai « ${KORB_BEZ} » d un tour précédent restent au Papierkorb des Kostenpositionen : `
            + bleibt.map((x) => `« ${x.zeile} » (${x.ausgang})`).join(" ; ")
            + `. (a) CE QUE REJOUER ÉCRIRAIT : une Kostenposition d essai de plus (${eur(KORB_BETRAG)}, datée du ${RUECK_TAG}), aussitôt retirée, donc un SECOND résidu dans la corbeille — une ligne de plus par tour, sans fin. Rien n est posé. (b) PRÉCONDITION pour rejouer : la corbeille des Kostenpositionen ne doit porter aucune pièce « ${KORB_BEZ} », c est-à-dire que celles qui y dorment doivent pouvoir revenir. (c) QUI LA POSE : un rôle de VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) sur l écran Kosten, corbeille 🗑 « Papierkorb — entfernte Kostenpositionen », « ↩ Wiederherstellen » avec motif`
            + ((bleibt.map((x) => monatAus(x.refus)).filter(Boolean)[0])
              ? ` — et d abord la Geschäftsführung, car le mois ${bleibt.map((x) => monatAus(x.refus)).filter(Boolean)[0]} est clos (kostenWiederherstellen › monatsWache sur la date de la pièce) : ${MONAT_OEFFNEN}`
              : "") };
    }

    // ⓪bis LA PORTE DE RETOUR, LUE AVANT DE RETIRER QUOI QUE CE SOIT (regle F).
    //  `kostenLoeschen` ne franchit PAS `rueckwegRolleWache` ; seul
    //  `kostenWiederherstellen` l appelle (chercher ces deux noms dans
    //  src/modules/verwaltung/repository.js). Un retrait reussi ne prouve donc
    //  rien du retour cote ROLE, et c est ainsi qu une piece d essai peut
    //  rester au Papierkorb. Quand la corbeille porte deja des lignes, elle
    //  DIT si le bouton est rendu a ce profil : on le lit, et on ne retire
    //  rien si la reponse est non.
    //  PORTEE : l objet de ce geste est une piece que la sonde vient de creer,
    //  jamais un objet du cahier ; quand la corbeille est vide, aucun temoin
    //  n existe, et la sonde continue en assumant que le pire residu possible
    //  est SA propre piece — nommee en toutes lettres sur chaque sortie.
    const korbZeilen = await zeilen(page, Z_KOSTEN, null, "details .kf-item", 60);
    lu.papierkorb_n = korbZeilen.da ? korbZeilen.n : null;
    lu.rueckweg_bezeugt = korbZeilen.da
      ? (korbZeilen.zeilen || []).flatMap((z) => z.testids || []).filter((t) => RUECKWEG_TESTIDS.test(String(t || ""))).length
      : null;
    if (korbZeilen.da && korbZeilen.n > 0 && !lu.rueckweg_bezeugt)
      return { statut: "BLOCKED", lu,
        grund: `les ${korbZeilen.n} ligne(s) déjà présentes au Papierkorb des Kostenpositionen n offrent aucun bouton « ↩ Wiederherstellen » (data-testid « kosten-zurueck-… ») : RueckwegKnopf ne rend RIEN hors de VERWALTUNG_RUECKWEG_ROLLEN, et « 🗑 entfernen » ne franchit pas cette garde-là. Rien n est retiré : la pièce d essai n irait pas au Papierkorb pour y rester. Précondition pour rejouer : un rôle de VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung)` };

    // ① la pièce à retirer : DATÉE HORS DES MOIS QUE LA CAMPAGNE CLÔT, et
    //    marquée du jeton du lauf (deux pièces du même nom rendraient la cible
    //    non unique dès qu un résidu est revenu au tableau).
    let ziel = await zeileSuchen(page, Z_KOSTEN, KORB_BEZ_LAUF);
    if (!ziel) {
      const pose = await kostenAnlegen(page, { bezeichnung: KORB_BEZ_LAUF, betrag: KORB_BETRAG, datum: RUECK_TAG });
      lu.vorbereitung = pose.spur;
      // UN REFUS ICI EST UNE BONNE NOUVELLE : `kostenSpeichern` passe par
      // `monatsWache` (repository.js:2390). Le mois du retour étant le mois de
      // la pièce, un aller refusé veut dire que le retour l aurait été aussi —
      // et RIEN n a été posé. On n a pas cassé le monde pour le découvrir.
      if (!pose.ok)
        return { statut: "BLOCKED", lu,
          grund: pose.refus
            ? `la porte refuse déjà de POSER la pièce d essai du ${RUECK_TAG} : « ${pose.refus} ». Le retour passe par la même garde de mois (kostenWiederherstellen, repository.js:2479) : rien n a été retiré, donc rien ne reste en corbeille`
            : `la pièce à retirer n a pas pu être posée : ${pose.grund}` };
      ziel = pose.zeile;
    }
    lu.zeile_vorher = ziel.text;

    // ② le retrait : la question nomme la pièce et exige son motif.
    const korb = await zeileKnopf(page, Z_KOSTEN, KORB_BEZ_LAUF, "🗑");
    lu.klick_entfernen = korb;
    if (!korb.ok) return { statut: "BLOCKED", lu, grund: `la ligne n offre pas 🗑 : ${korb.grund}` };
    await warten(700);
    const marke1 = await toastWache(page);
    const antwort = await frageMitGrund(page, `${MARKE} retrait d essai (bloc BE, fonction verwaltung-kosten-loeschen-retour)`);
    lu.frage_entfernen = antwort.box;
    if (!antwort.ok) return { statut: "BLOCKED", lu, grund: `la question du retrait n a pas abouti : ${antwort.grund}` };
    if (antwort.box && !String(antwort.box.text).includes(KORB_BEZ))
      lu.frage_nennt_die_piece = false;
    const rep1 = await antwortAbwarten(page, marke1);
    lu.antwort_entfernen = rep1.antwort;
    if (rep1.refus) return { statut: "BLOCKED", lu, grund: `la porte refuse le retrait, mot pour mot : « ${rep1.refus} ». La pièce reste au tableau : rien à remettre en place` };

    const weg = await faktAbwarten(page, async () => ((await zeilen(page, Z_KOSTEN, KORB_BEZ_LAUF)).n === 0 ? true : null), 180);
    lu.verschwunden_sekunden = weg.sekunden;
    if (!weg.ok) return { statut: "FAIL", lu, grund: `la ligne « ${KORB_BEZ_LAUF} » est encore dans le tableau ${weg.sekunden} s après le retrait confirmé · ${antwortWort(rep1)}` };

    // ③ la corbeille : la pièce y est lisible, avec son montant.
    // LE SUMMARY EST TRADUIT, SON PICTOGRAMME NON : « 🗑 {tt("Papierkorb —
    // entfernte Kostenpositionen")} ». Viser le mot laissait le <details>
    // FERMÉ hors allemand — ses `.kf-item` mesurent alors 0×0, `sichtbar` les
    // rejette, et la recette accusait l app de ne pas archiver une pièce
    // qu elle avait parfaitement rangée.
    await detailsAuf(page, Z_KOSTEN, "🗑");
    await warten(500);
    const imKorb = await faktAbwarten(page, () => zeileSuchen(page, Z_KOSTEN, KORB_BEZ_LAUF, "details .kf-item"), 90);
    lu.im_papierkorb = imKorb.wert ? imKorb.wert.text : null;
    // UNE SORTIE QUI LAISSE UNE PIECE LA NOMME (regle A). Ces deux chemins
    // rendaient FAIL en decrivant l ecran et en se taisant sur le fait que la
    // piece d essai reste au Papierkorb : le pupitre devait relire le code
    // pour savoir quoi ramasser.
    const restKorb = `RESTE POSÉ : « ${KORB_BEZ_LAUF} » (${eur(KORB_BETRAG)}, datée du ${RUECK_TAG}) a quitté le tableau des coûts. À ramener à la main : écran Kosten, corbeille 🗑 « Papierkorb — entfernte Kostenpositionen », bouton « ↩ Wiederherstellen » avec motif`;
    if (!imKorb.ok)
      return { statut: "FAIL", lu, grund: `la pièce a quitté le tableau mais ne se relit pas dans « Papierkorb — entfernte Kostenpositionen » après ${imKorb.sekunden} s — ${restKorb}` };
    if (!betragGenau(imKorb.wert.text, KORB_BETRAG))
      return { statut: "FAIL", lu, grund: `la pièce est dans la corbeille mais son montant ne s y lit pas : attendu ${eur(KORB_BETRAG)}, lu « ${String(imKorb.wert.text).slice(0, 140)} » — ${restKorb}` };

    // ④ le retour : le bouton n existe QUE pour un rôle habilité.
    lu.testids_im_korb = imKorb.wert.testids;
    const retour = await zeileKnopf(page, Z_KOSTEN, KORB_BEZ_LAUF, null, { zeilenSel: "details .kf-item", testidPraefix: "kosten-zurueck-" });
    lu.klick_retour = retour;
    if (!retour.ok)
      return { statut: "BLOCKED", lu,
        grund: `la corbeille n offre aucun bouton « ↩ Wiederherstellen » (data-testid « kosten-zurueck-… ») : RueckwegKnopf ne rend RIEN quand le rôle de la session n est pas dans VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung). Détail : ${retour.grund}. ${restKorb}` };
    await warten(700);
    const marke2 = await toastWache(page);
    const antwort2 = await frageMitGrund(page, `${MARKE} retour d essai (bloc BE, fonction verwaltung-kosten-loeschen-retour)`);
    lu.frage_retour = antwort2.box;
    if (!antwort2.ok) return { statut: "BLOCKED", lu, grund: `la question du retour n a pas abouti : ${antwort2.grund}` };
    // LE MOT DE LA PORTE, ENFIN ENTENDU. Au second tour, ce retour a été refusé
    // (« Monat 2026-10 ist abgeschlossen — erst den Monat wieder öffnen ») et la
    // recette, qui relevait les toasts 45 s plus tard, n a vu qu un tableau muet.
    const rep2 = await antwortAbwarten(page, marke2);
    lu.antwort_retour = rep2.antwort;
    if (rep2.refus)
      return { statut: "BLOCKED", lu,
        grund: `le retour est refusé par la porte, mot pour mot : « ${rep2.refus} ». La pièce d essai du ${RUECK_TAG} (« ${KORB_BEZ_LAUF} », ${eur(KORB_BETRAG)}) reste au Papierkorb des Kostenpositionen : ce lot ne peut pas lever cette garde (chercher \`async kostenWiederherstellen\` puis \`monatsWache\` dans src/modules/verwaltung/repository.js). ${istMonatsWache(rep2.refus) ? `Le mois ${monatAus(rep2.refus)} est clos : ${MONAT_OEFFNEN}` : "À ramener à la main : écran Kosten, corbeille 🗑, bouton « ↩ Wiederherstellen » avec motif"}` };

    const zurueck = await faktAbwarten(page, async () => {
      const z = await zeileSuchen(page, Z_KOSTEN, KORB_BEZ_LAUF);
      return z && betragGenau(z.text, KORB_BETRAG) ? z : null;
    }, 180);
    lu.retour_sekunden = zurueck.sekunden;
    lu.zeile_nachher = zurueck.wert ? zurueck.wert.text : null;
    if (!zurueck.ok)
      return { statut: "FAIL", lu, grund: `le retour a été confirmé mais la ligne « ${KORB_BEZ_LAUF} » à ${eur(KORB_BETRAG)} ne revient pas dans le tableau après ${zurueck.sekunden} s · ${antwortWort(rep2)} — ${restKorb}` };
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S88 · Medizinische Unterlagen › « ＋ Hochladen »
  //  La garde S21/S38 fait partie de la fonction : le formulaire s ouvre VIDE et
  //  « Speichern » reste fermé tant que Mitarbeiter ET Dokumenttyp manquent. On
  //  le LIT avant de choisir, puis on dépose et on relit la carte.
  //
  //  CHAQUE LAUF DEPOSE SUR SA PROPRE ECHEANCE, ET C EST CE QUI REND LA
  //  FONCTION VOISINE JOUABLE. L ancienne écriture déposait sans condition sur
  //  le 07.10.2027 : dès le deuxième lauf, deux cartes portaient cette date,
  //  et « 🔓 Öffnen » — qui visait la date seule — tombait sur la règle de
  //  `zeileKnopf` (« la cible n est pas unique ») et rendait BLOCKED à
  //  perpétuité. Un rouge de recette, pas un défaut de l app. L échéance est
  //  maintenant la première LIBRE de la série (octobre 2027) : elle prouve le
  //  dépôt de CE lauf, et elle ne masque aucune pièce du monde.
  // ------------------------------------------------------------
  "verwaltung-medizinisch-hochladen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    // ⓪ 24.09 — la porte de retour, mesuree AVANT de poser (⑭ ③).
    const tor = await rueckwegVorDemAkt(page, o);
    if (!tor.ok) return { statut: tor.statut, lu: { monat: tor.monat }, grund: tor.grund };
    // ⓪bis 24.09 — la NACHLESE des six pieces que les tours du 17.09 et du
    // 23.09 ont laissees sur M15, nommees par le registre (⑭ ④). Elle passe
    // AVANT le depot du jour : la serie d echeances se libere, et le monde
    // que ce geste laisse est celui qu il a trouve, moins les restes du lot.
    const nachlese = await medRestNachlesen(page, o, `${MARKE} Nachlese der Probestuecke (bloc BE, verwaltung-medizinisch-hochladen, lauf ${LAUF})`);
    const grundRetrait = `${MARKE} retrait de la piece d essai (bloc BE, verwaltung-medizinisch-hochladen, lauf ${LAUF})`;
    const r = await mitEigenerPiece(page, o, grundRetrait, async (piece) => {
      const lu = { monat: tor.monat };
      const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
      if (!nav.ok) return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) }, grund: nav.grund };

      const vorher = await zeilen(page, Z_MED, null, ".kf-liste > .kf-item");
      lu.karten_vorher = vorher.n;
      lu.kopf_vorher = (await sektion(page, Z_MED, 200)).titel;

      const frei = await freieAblauf(page, MED_REIHE_LESEN);
      lu.echeances_prises = frei.belegt;
      if (!frei.ok) return { statut: "BLOCKED", lu, grund: frei.grund };
      lu.ablauf = frei.ablauf;

      const pose = await medDokumentAnlegen(page, { ablauf: frei.ablauf, datum: tag });
      lu.saisie = pose.spur;
      if (!pose.ok && pose.gespeichert)
        lu.rest = `la porte a accepte le depot (« ✓ Medizinisches Dokument gespeichert ») mais la carte ne se designe pas : une piece « ${MED_REST_TYP} » d echeance ${frei.ablauf} peut dormir sur ${maName(MED_MA)} — a ajouter a MED_REST_BEKANNT pour que la Nachlese du tour suivant la reprenne`;
      if (!pose.ok && pose.refus) return { statut: refusVerdikt(pose.refus), lu, grund: pose.grund + refusWort(pose.refus) };
      if (!pose.ok) return { statut: pose.blockiert ? "BLOCKED" : "FAIL", lu, grund: pose.grund + (lu.rest ? ` — ${lu.rest}` : "") };
      piece.id = pose.karte.datenId; piece.stand = "aktiv";
      lu.dokument_id = piece.id;

      const nach = await zeilen(page, Z_MED, null, ".kf-liste > .kf-item");
      lu.karten_nachher = nach.n;
      lu.karte = pose.karte.roh || pose.karte.text;
      lu.kopf_nachher = (await sektion(page, Z_MED, 200)).titel;
      // La carte déposée est-elle SEULE à porter cette échéance ? Si deux y
      // répondent, la mesure ne dit plus laquelle on vient d écrire.
      lu.karten_mit_ablauf = (await medKartenMitDatum(page, frei.ablauf)).n;

      const text = String(pose.karte.roh || pose.karte.text || "");
      const manque = [];
      if (!text.includes(maName(MED_MA))) manque.push(`la carte ne nomme pas ${maName(MED_MA)}`);
      if (!datumDrin(text, frei.ablauf)) manque.push(`la carte ne porte pas l échéance ${frei.ablauf}`);
      if (lu.karten_mit_ablauf !== 1) manque.push(`${lu.karten_mit_ablauf} carte(s) portent l échéance ${frei.ablauf} alors que le lauf vient d en poser UNE sur une date que personne ne portait`);
      if (!text.includes("🔒")) manque.push("la carte n est pas rendue cadenassée (🔒)");
      if (nach.n <= vorher.n) manque.push(`la liste porte ${nach.n} carte(s) contre ${vorher.n} avant le dépôt`);
      // Le retrait suit, dans `mitEigenerPiece` : le PASS ne tient que s il
      // est relu (carte partie de 🔒, puis partie de 🗃).
      return manque.length ? { statut: "FAIL", lu, grund: manque.join(" ; ") } : { statut: "PASS", lu };
    });
    const lu = { ...(r.lu || {}), nachlese };
    if (nachlese.halb.length) {
      return { statut: "FAIL", lu,
        grund: `${r.statut !== "PASS" && r.grund ? `${r.grund} — ET ` : ""}LE MONDE N EST PAS RENDU : la Nachlese a ARCHIVE sans pouvoir la purger ${nachlese.halb.map((h) => `la piece ${h.id} (echeance ${h.ablauf})`).join(", ")} — ${nachlese.halb.map((h) => h.grund).filter(Boolean).join(" · ").slice(0, 400)}` };
    }
    return { ...r, lu };
  },

  // ------------------------------------------------------------
  //  S88 · Medizinische Unterlagen › « 🔓 Öffnen (protokolliert) »
  //  L effet de cet acte n est pas le fichier : c est LA LIGNE DE PLUS au
  //  ZUGRIFFSPROTOKOLL (Art. 9 DSGVO). C est elle qu on relit, sur le même
  //  écran, avec le nom du porteur et celui de qui a ouvert.
  //
  //  24.09.2026 — CE GESTE N OUVRE PLUS UNE CARTE TROUVEE. Il visait « une
  //  carte de M15 », au motif qu ouvrir n enleve rien. Mais ouvrir la piece
  //  medicale d un homme du monde ECRIT une ligne Art. 9 a son nom
  //  (`medizinischOeffnen` : `medizinischZugriffe` et `medizinisch_geoeffnet`
  //  au Verlauf) que rien ne reprend — un fait neuf sur un objet de la
  //  campagne. Et le 23.09 il ne trouvait de toute facon aucune carte : le
  //  porteur est peint en capitales (⑭ ① en tete). Il DEPOSE donc sa piece
  //  (premiere echeance LIBRE de la serie 2027), l ouvre par son IDENTITE,
  //  relit la ligne neuve du protocole, puis la RETIRE (`mitEigenerPiece`).
  //  Ce qui reste : la ligne du protocole — c est le journal d un acces, il
  //  survit a la piece par construction (Art. 9), et elle nomme M15.
  // ------------------------------------------------------------
  "verwaltung-medizinisch-oeffnen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const tor = await rueckwegVorDemAkt(page, o);
    if (!tor.ok) return { statut: tor.statut, lu: { monat: tor.monat }, grund: tor.grund };
    const grundRetrait = `${MARKE} retrait de la piece d essai ouverte (bloc BE, verwaltung-medizinisch-oeffnen, lauf ${LAUF})`;
    return mitEigenerPiece(page, o, grundRetrait, async (piece) => {
      const lu = { monat: tor.monat };
      const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
      if (!nav.ok) return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) }, grund: nav.grund };

      const frei = await freieAblauf(page, MED_REIHE_LESEN);
      lu.echeances_prises = frei.belegt;
      if (!frei.ok) return { statut: "BLOCKED", lu, grund: `aucune échéance d essai n est libre pour déposer la pièce à ouvrir : ${frei.grund}` };
      const pose = await medDokumentAnlegen(page, { ablauf: frei.ablauf, datum: tag });
      lu.vorbereitung = pose.spur;
      if (!pose.ok && pose.refus) return { statut: refusVerdikt(pose.refus), lu, grund: `la pièce à ouvrir n a pas pu être déposée : ${pose.grund}${refusWort(pose.refus)}` };
      if (!pose.ok) return { statut: pose.blockiert ? "BLOCKED" : "FAIL", lu, grund: `la pièce à ouvrir n a pas pu être déposée : ${pose.grund}` };
      piece.id = pose.karte.datenId; piece.stand = "aktiv";
      lu.ablauf = frei.ablauf;
      lu.dokument_id = piece.id;
      lu.karte = pose.karte.roh || pose.karte.text;

      const protoVor = await zeilen(page, Z_PROTOKOLL, null, "tbody tr");
      if (!protoVor.da)
        return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) },
          grund: "la section 📋 ZUGRIFFSPROTOKOLL ne se rend pas : l écran n offre pas le registre où cet acte se prouve" };
      lu.protokoll_vorher = protoVor.n;
      lu.protokoll_erste_vorher = protoVor.n ? protoVor.zeilen[0].text : null;

      // LA CIBLE EST L IDENTITE DE LA PIECE DEPOSEE, jamais une date ni un nom.
      // `oeffnen` (chercher `Zugriff protokolliert` dans VerwaltungBereich.jsx)
      // accuse « 🔒 Zugriff protokolliert (DSGVO) » et rend son refus en
      // « err » : la guette s arme AVANT le clic.
      const toastMarke = await toastWache(page);
      const klick = await zeileKnopf(page, Z_MED, null, "🔓", { zeilenSel: ".kf-liste > .kf-item", ident: piece.id });
      lu.klick = klick;
      if (!klick.ok) return { statut: "BLOCKED", lu, grund: `la carte déposée n offre pas « 🔓 Öffnen (protokolliert) » : ${klick.grund}` };
      const rep = await antwortAbwarten(page, toastMarke);
      lu.antwort = rep.antwort;
      if (rep.refus)
        return { statut: "BLOCKED", lu, grund: `la porte refuse l ouverture, mot pour mot : « ${rep.refus} »` };

      const attente = await faktAbwarten(page, async () => {
        const p = await zeilen(page, Z_PROTOKOLL, null, "tbody tr");
        return p.da && p.n > protoVor.n ? p : null;
      }, 180);
      lu.sekunden = attente.sekunden;
      const jetzt = await zeilen(page, Z_PROTOKOLL, null, "tbody tr");
      lu.protokoll_nachher = jetzt.n;
      const erste = jetzt.n ? jetzt.zeilen[0] : null;
      lu.protokoll_erste_nachher = erste ? erste.text : null;

      if (!attente.ok)
        return { statut: "FAIL", lu,
          grund: `« 🔓 Öffnen » cliqué, mais le ZUGRIFFSPROTOKOLL compte toujours ${jetzt.n} ligne(s) après ${attente.sekunden} s : l accès n a pas été journalisé · ${antwortWort(rep)}` };
      // Le nom se compare sur le texte du DOM ET sans la casse : la cellule
      // n est pas une pastille aujourd hui, mais la lecon ⑭ ① vaut pour tout
      // texte peint.
      const name = maName(MED_MA);
      const nennt = !!erste && (String(erste.roh || "").includes(name)
        || String(erste.text || "").toUpperCase().includes(name.toUpperCase()));
      if (!nennt)
        return { statut: "FAIL", lu,
          grund: `la ligne neuve du protocole ne nomme pas ${name} : « ${String(lu.protokoll_erste_nachher).slice(0, 160)} »` };
      return { statut: "PASS", lu };
    });
  },

  // ------------------------------------------------------------
  //  S88 · Medizinische Unterlagen › « 🗑 löschen »
  //
  //  CE GESTE NE TOUCHE QU A UNE PIECE QU IL A LUI-MEME DEPOSEE, ET IL DOIT
  //  POUVOIR LE PROUVER. L ancienne écriture annonçait « ce geste dépose SA
  //  PROPRE pièce » et ne déposait que si AUCUNE carte ne portait déjà
  //  l échéance d essai. Or le formulaire médical n offre aucun champ libre
  //  (Mitarbeiter, Dokumenttyp, Ausgestellt am, Ablaufdatum) : la marque
  //  « VT2609-BE » ne peut s écrire nulle part, et le seul discriminant était
  //  le 07.10.2028 — une échéance parfaitement plausible pour un G25 ou un
  //  Bahnarzt du monde VT2609. Une pièce trouvée était donc archivée
  //  (`dokumentLoeschen` pose `deletedAt` et envoie la cloche au salarié) et
  //  jamais restituée ; si son type était un Voraussetzungstyp, M15 devenait
  //  nicht planbar et ses Schichten du cahier basculaient.
  //
  //  CE QUI LE REMPLACE, EN QUATRE TEMPS :
  //   ① l échéance est la PREMIÈRE LIBRE de la série (octobre 2028) : personne
  //      ne la porte, donc rien de trouvé ne peut être visé. Série épuisée →
  //      BLOCKED, jamais un geste sur une pièce du monde ;
  //   ② la pièce est déposée ICI, toujours, et un garde vérifie qu UNE SEULE
  //      carte porte cette échéance avant qu un 🗑 soit cliqué ;
  //   ③ la disparition se relit sur LES DEUX critères qui ont choisi la cible
  //      (échéance ET porteur), et le compte se fait dans la page : la section
  //      🔒 rend les pièces de TOUS les salariés, et une carte de M07 à la même
  //      échéance tenait le geste rouge pendant 45 s ;
  //   ④ l ARCHIVE est relevée AVANT le retrait. Le fait à prouver est une carte
  //      NEUVE dans « 🗃 Archivierte Dokumente » — une carte quelconque du même
  //      type y était déjà dès le deuxième lauf, et le PASS était acquis même
  //      si l archivage du jour avait échoué.
  // ------------------------------------------------------------
  "verwaltung-medizinisch-loeschen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    // ⓪ 24.09 — LA PORTE DE RETOUR, MESUREE AVANT DE POSER (⑭ ③ en tete).
    const tor = await rueckwegVorDemAkt(page, o);
    if (!tor.ok) return { statut: tor.statut, lu: { monat: tor.monat }, grund: tor.grund };
    const grundRetrait = `${MARKE} retrait de la pièce d essai déposée par ce lot (bloc BE, fonction verwaltung-medizinisch-loeschen, lauf ${LAUF})`;
    return mitEigenerPiece(page, o, grundRetrait, async (piece) => {
    const lu = { monat: tor.monat };
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!nav.ok) return { statut: "BLOCKED", lu: { ...lu, sektionen: await sektionen(page) }, grund: nav.grund };

    // ① LA PIÈCE QUE CE GESTE RETIRE EST TOUJOURS LA SIENNE, DÉPOSÉE ICI.
    //    23.09 — une carte trouvee ne se reprend jamais pour la supprimer :
    //    rien ne distingue une piece de la sonde d une piece du monde a
    //    l ecran (🔒 type, 👤 porteur, ⏳ echeance). Les restes des tours
    //    precedents, eux, sont repris par la Nachlese de « hochladen », par
    //    leur echeance NOMMEE au registre (⑭ ④).
    const rueckstand = await unsereMedKarte(page, MED_REIHE_LOESCHEN);
    if (rueckstand.ok || rueckstand.mehrdeutig)
      lu.rueckstand = `une pièce d essai de ce lot dort encore sur ${maName(MED_MA)} (échéance ${rueckstand.ablauf}) : elle n est PAS reprise ici — la Nachlese de « verwaltung-medizinisch-hochladen » la reprend si le registre la nomme`;
    const frei = await freieAblauf(page, MED_REIHE_LOESCHEN);
    lu.echeances_prises = frei.belegt;
    if (!frei.ok)
      return { statut: "BLOCKED", lu,
        grund: `la pièce à retirer ne peut pas être fabriquée sans toucher au monde : ${frei.grund}` };
    // ② la pièce est DÉPOSÉE ICI. Aucune carte trouvée n est jamais reprise.
    const pose = await medDokumentAnlegen(page, { ablauf: frei.ablauf, datum: tag });
    lu.vorbereitung = pose.spur;
    if (!pose.ok && pose.refus) return { statut: refusVerdikt(pose.refus), lu, grund: `la pièce à retirer n a pas pu être déposée : ${pose.grund}${refusWort(pose.refus)}` };
    if (!pose.ok) return { statut: pose.blockiert ? "BLOCKED" : "FAIL", lu, grund: `la pièce à retirer n a pas pu être déposée : ${pose.grund}` };
    const ablauf = frei.ablauf;
    const karte = pose.karte;
    // L IDENTITE DE LA PIECE QU ON VIENT DE DEPOSER (24.09 : l identite NEUVE
    // de la section, voir `medDokumentAnlegen`). A partir d ici, quoi qu il
    // arrive, `mitEigenerPiece` la retire en sortant.
    piece.id = karte.datenId; piece.stand = "aktiv";
    lu.typ = (pose.spur && pose.spur.typ) || pose.karte.titel || null;
    lu.ablauf = ablauf;
    lu.karte = karte.roh || karte.text;
    lu.dokument_id = karte.datenId || null;

    const mit = await medKartenMitDatum(page, ablauf);
    lu.karten_mit_ablauf = mit.n;
    if (mit.n !== 1)
      return { statut: "BLOCKED", lu,
        grund: `${mit.n} carte(s) portent l échéance ${ablauf}, alors que ce lot n en a posé qu une : la sonde ne peut plus prouver que le 🗑 tomberait sur SA pièce, et une pièce médicale trouvée ne se supprime pas` };

    const vorher = await zeilen(page, Z_MED, null, ".kf-liste > .kf-item");
    lu.karten_vorher = vorher.n;
    lu.cible = tagLabelsVon(ablauf).find((m) => String(karte.roh || karte.text).includes(m)) || null;

    // ③ l archive AVANT le geste : la preuve sera une carte qui n y est pas.
    const archivVor = await archivOeffnen(page, o);
    if (!archivVor.ok)
      return { statut: "BLOCKED", lu: { ...lu, archiv_vorher: archivVor },
        grund: `l écran « Dokumente & Scheine » n a pas pu être atteint pour relever l archive AVANT le retrait : ${archivVor.grund}. Sans cet état d avant, un retrait ne se prouve pas — une carte archivée par un lauf précédent suffirait à rendre PASS` };
    const vorArchiv = await archivZeilen(page);
    lu.archiv_vorher = { n: vorArchiv.n, ids: vorArchiv.ids.slice(0, 60) };
    const bekannt = new Set(vorArchiv.ids);

    const zurueckMed = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen", Z_MED);
    if (!zurueckMed.ok) return { statut: "BLOCKED", lu, grund: `retour sur « Medizin. Unterlagen » impossible après la lecture de l archive : ${zurueckMed.grund}` };

    // ④ le retrait, vise par l IDENTITE de la carte.
    const klick = await zeileKnopf(page, Z_MED, null, "🗑", { zeilenSel: ".kf-liste > .kf-item", ident: piece.id });
    lu.klick = klick;
    if (!klick.ok) return { statut: "BLOCKED", lu, grund: `la carte médicale n offre pas 🗑 : ${klick.grund}` };
    await warten(700);

    const marke = await toastWache(page);
    const antwort = await frageMitWort(page, grundRetrait);
    lu.frage = antwort.box;
    lu.wort = antwort.wort;
    // LE MOTIF EST LE SECOND VERROU DE CETTE BOITE, et il était ignoré : la
    // trace dit désormais s il a été demandé et ce qui y a été écrit.
    lu.frage_grund = { verlangt: antwort.grundVerlangt, gelesen: antwort.grundFeld };
    if (!antwort.ok) return { statut: "BLOCKED", lu, grund: `la confirmation forte n a pas abouti : ${antwort.grund}` };
    const rep = await antwortAbwarten(page, marke);
    lu.antwort = rep.antwort;
    if (rep.refus)
      return { statut: "BLOCKED", lu,
        grund: `la porte refuse le retrait de la pièce médicale, mot pour mot : « ${rep.refus} »` };

    // ⑤ la disparition, relue sur l identite, et comptée dans la page.
    const weg = await faktAbwarten(page, async () => {
      const r = await op(page, { op: "zeilen", spec: Z_MED, zeilenSel: ".kf-liste > .kf-item", max: 6, ident: piece.id });
      return r.da && r.n === 0 ? r : null;
    }, 180);
    lu.sekunden = weg.sekunden;
    lu.karten_nachher = (await zeilen(page, Z_MED, null, ".kf-liste > .kf-item")).n;
    if (!weg.ok)
      return { statut: "FAIL", lu,
        grund: `le mot de sécurité a été saisi et validé, mais la carte de ${maName(MED_MA)} d échéance ${ablauf} est encore dans « MEDIZINISCHE UNTERLAGEN » après ${weg.sekunden} s · ${antwortWort(rep)}` };
    piece.stand = "archiviert";

    // ⑥ la seconde moitié du fait : la pièce est ARCHIVÉE, pas détruite — et
    //    c est LA NÔTRE qui est arrivée là : la carte archivee reprend
    //    `data-archiv={d.id}`, le MEME id que le `data-dokument` de la carte.
    const navDok = await archivOeffnen(page, o);
    if (!navDok.ok) {
      lu.archiv = `hors d atteinte : ${navDok.grund}`;
      return { statut: "BLOCKED", lu,
        grund: `la carte a bien disparu de la liste médicale, mais l écran « Dokumente & Scheine » n a pas pu être atteint pour prouver qu elle est archivée : ${navDok.grund}. L écran de preuve est hors d atteinte — ce n est pas un défaut d archivage de l app` };
    }
    const archiv = await faktAbwarten(page, async () => {
      const r = await archivZeilen(page);
      return (r.zeilen || []).find((z) => z.datenId && !bekannt.has(z.datenId) && z.datenId === piece.id) || null;
    }, 120);
    const jetztArchiv = await archivZeilen(page);
    lu.archiv_nachher = { n: jetztArchiv.n, ids: jetztArchiv.ids.slice(0, 60) };
    lu.archiv_zeile = archiv.wert ? archiv.wert.text : null;
    lu.archiv_neue_id = archiv.wert ? archiv.wert.datenId : null;
    if (!archiv.ok)
      return { statut: "FAIL", lu,
        grund: `la carte a quitté la liste médicale, mais la pièce « ${piece.id} » ne se relit pas dans « 🗃 Archivierte Dokumente » du dossier de ${maName(MED_MA)} (${vorArchiv.n} carte(s) avant, ${jetztArchiv.n} après) : un retrait doit archiver, jamais détruire` };

    // ⑦ 24.09 — LE RETRAIT DE LA PIECE D ESSAI ELLE-MEME. La fonction jouee
    //    est l archivage ; la piece, elle, n appartient pas au monde : elle
    //    repart par la purge (Art. 17), et c est la relecture de CE retrait
    //    qui autorise le PASS.
    const purge = await medPurgieren(page, o, { id: piece.id, grund: grundRetrait });
    lu.purge = purge;
    if (!purge.ok) return { statut: "FAIL", lu,
      grund: `l archivage est joue et relu, mais la piece d essai ${piece.id} ne repart pas de la corbeille : ${purge.grund}` };
    piece.stand = "weg";
    return { statut: "PASS", lu };
    });
  },

  // ------------------------------------------------------------
  //  S88 · PSA & Kleidung › « ＋ PSA-Artikel » et sa corbeille
  //  Trois faits, trois relectures : l article naît au stock avec son chiffre,
  //  il part à la corbeille avec son motif, il revient avec SON stock exact.
  //  Le seuil est posé BAS (Mindest 2 pour un Bestand de 8) afin que ce geste
  //  ne laisse jamais une alerte orange derrière lui au radar.
  // ------------------------------------------------------------
  "verwaltung-psa-artikel": async (page, o, g) => {
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", Z_BESTAND);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    lu.radar_vorher = (await sektion(page, Z_RADAR, 400)).titel;

    // ① l article
    const art = await psaArtikelSichern(page, ART_KORB, { bestand: 8, mindest: 2 });
    lu.artikel = { schon_da: !!art.schon_da, zeile: art.zeile && art.zeile.text, form: art.form, felder: art.felder, sekunden: art.sekunden };
    if (!art.ok && art.refus) return { statut: refusVerdikt(art.refus), lu, grund: art.grund + refusWort(art.refus) };
    if (!art.ok) return { statut: art.form ? "FAIL" : "BLOCKED", lu, grund: art.grund };
    const b0 = bestandVon(art.zeile);
    lu.bestand_vorher = b0;
    if (b0 == null) return { statut: "FAIL", lu, grund: `la ligne de stock de « ${ART_KORB} » n écrit aucun chiffre lisible : « ${String(art.zeile.text).slice(0, 160)} »` };
    // Le formulaire d article doit être refermé : tant qu il est ouvert, il est
    // la boîte bleue de sa section et c est LUI qu on remplirait ensuite.
    const offen = await labels(page, Z_BESTAND_FORM);
    if (offen.da) { await knopfWort(page, Z_BESTAND_FORM, "Abbrechen"); await warten(500); }

    // ①bis LA PORTE DE RETOUR, LUE AVANT LE RETRAIT (regle F, 23.09).
    //  `psaArtikelLoeschen` ne franchit pas `rueckwegRolleWache` ; seul le
    //  retour l appelle. Quand la corbeille des PSA-Artikel porte deja des
    //  lignes, elle dit si le bouton est rendu a ce profil : on le lit, et on
    //  ne retire rien si la reponse est non. Corbeille vide : aucun temoin, et
    //  l objet risque est l article que la sonde vient de creer, jamais un
    //  objet du cahier — chaque sortie le nomme.
    await detailsAuf(page, Z_BESTELL, "🗑");
    await warten(400);
    const psaKorbZeilen = await zeilen(page, Z_BESTELL, null, "details .kf-item", 60);
    lu.psa_papierkorb_n = psaKorbZeilen.da ? psaKorbZeilen.n : null;
    lu.rueckweg_bezeugt = psaKorbZeilen.da
      ? (psaKorbZeilen.zeilen || []).flatMap((z) => z.testids || []).filter((t) => RUECKWEG_TESTIDS.test(String(t || ""))).length
      : null;
    if (psaKorbZeilen.da && psaKorbZeilen.n > 0 && !lu.rueckweg_bezeugt)
      return { statut: "BLOCKED", lu,
        grund: `les ${psaKorbZeilen.n} ligne(s) déjà présentes dans les corbeilles du volet PSA n offrent aucun bouton de retour (data-testid « psa-artikel-zurueck-… » / « psa-lieferung-zurueck-… ») : RueckwegKnopf ne rend RIEN hors de VERWALTUNG_RUECKWEG_ROLLEN, et le 🗑 ne franchit pas cette garde-là. Rien n est retiré. Précondition pour rejouer : un rôle de VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung)` };

    // ② le retrait, motif obligatoire
    const restArt = `RESTE POSÉ : l article d essai « ${ART_KORB} » (stock ${b0}) a quitté le stock PSA. À ramener à la main : écran PSA & Kleidung, corbeille 🗑 « Papierkorb — entfernte PSA-Artikel », bouton « ↩ Wiederherstellen » avec motif`;
    const korb = await zeileKnopf(page, Z_BESTAND, ART_KORB, "🗑");
    lu.klick_entfernen = korb;
    if (!korb.ok) return { statut: "BLOCKED", lu, grund: `la ligne de stock n offre pas 🗑 : ${korb.grund}` };
    await warten(700);
    const a1 = await frageMitGrund(page, `${MARKE} retrait d essai (bloc BE, fonction verwaltung-psa-artikel)`);
    lu.frage_entfernen = a1.box;
    if (!a1.ok) return { statut: "BLOCKED", lu, grund: `la question du retrait n a pas abouti : ${a1.grund}` };

    const weg = await bisFakt(async () => ((await zeilen(page, Z_BESTAND, ART_KORB)).n === 0 ? true : null), 45);
    lu.verschwunden_sekunden = weg.sekunden;
    if (!weg.ok) return { statut: "FAIL", lu, grund: `« ${ART_KORB} » est encore au stock ${weg.sekunden} s après le retrait confirmé`, toasts: await toasts(page) };

    // Le pictogramme, jamais le mot (les deux corbeilles du volet PSA portent
    // toutes deux « 🗑 » ; les ouvrir toutes les deux ne coûte rien).
    lu.korb_details = await detailsAuf(page, Z_BESTELL, "🗑");
    await warten(500);
    const imKorb = await bisFakt(() => zeileSuchen(page, Z_BESTELL, ART_KORB, "details .kf-item"), 25);
    lu.im_papierkorb = imKorb.wert ? imKorb.wert.text : null;
    if (!imKorb.ok)
      return { statut: "FAIL", lu, grund: `l article a quitté le stock mais ne se relit pas dans « Papierkorb — entfernte PSA-Artikel » — ${restArt}` };

    // ③ le retour : l article revient avec SON stock
    const retour = await zeileKnopf(page, Z_BESTELL, ART_KORB, null, { zeilenSel: "details .kf-item", testidPraefix: "psa-artikel-zurueck-" });
    lu.klick_retour = retour;
    if (!retour.ok)
      return { statut: "BLOCKED", lu,
        grund: `la corbeille n offre aucun bouton « ↩ Wiederherstellen » (data-testid « psa-artikel-zurueck-… ») : RueckwegKnopf ne rend RIEN hors des rôles VERWALTUNG_RUECKWEG_ROLLEN. Détail : ${retour.grund}. ${restArt}` };
    await warten(700);
    const a2 = await frageMitGrund(page, `${MARKE} retour d essai (bloc BE, fonction verwaltung-psa-artikel)`);
    lu.frage_retour = a2.box;
    if (!a2.ok) return { statut: "BLOCKED", lu, grund: `la question du retour n a pas abouti : ${a2.grund}` };

    const zurueck = await bisFakt(async () => {
      const z = await zeileSuchen(page, Z_BESTAND, ART_KORB);
      return z && bestandVon(z) === b0 ? z : null;
    }, 45);
    lu.retour_sekunden = zurueck.sekunden;
    const jetzt = await zeileSuchen(page, Z_BESTAND, ART_KORB);
    lu.zeile_nachher = jetzt && jetzt.text;
    lu.bestand_nachher = bestandVon(jetzt);
    lu.radar_nachher = (await sektion(page, Z_RADAR, 400)).titel;
    lu.toasts = await toasts(page);
    if (!zurueck.ok)
      return { statut: "FAIL", lu,
        grund: `le retour a été confirmé, mais « ${ART_KORB} » lit un stock de ${lu.bestand_nachher} au lieu de ${b0} après ${zurueck.sekunden} s — ${restArt}` };
    return { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S89 · PSA & Kleidung › « ＋ » — commander
  //  LE PIÈGE DE CETTE LIGNE : elle porte le bouton « 📦 geliefert » ET, quand
  //  elle l est, la pastille « geliefert ». Le statut se lit dans la CLASSE de
  //  la pastille du td Status, jamais dans le texte de la ligne. Une commande
  //  neuve ne doit JAMAIS naître verte.
  //
  //  LE SECOND PIÈGE, PLUS DISCRET, ÉTAIT DANS LA RELECTURE. `bestRows` se trie
  //  par `datum` décroissant, tous les laufs écrivent le même jour et le même
  //  montant, le tri est stable : chercher l article rendait la commande du
  //  PREMIER lauf. L attente devenait vraie en zéro seconde même si
  //  « Speichern » n avait rien écrit, et la pastille — le SEUL fait que cette
  //  ancre doit prouver — était lue sur une ligne que le geste n avait pas
  //  créée. Une commande neuve qui naîtrait verte aurait rendu PASS. Le
  //  Lieferant porte donc le jeton du lauf, et c est par lui qu on relit.
  // ------------------------------------------------------------
  "verwaltung-psa-bestellung-anlegen": async (page, o, g) => {
    const tag = g.tag || "2026-10-07";
    const lu = {};
    const nav = await zumSchirm(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", Z_BESTELL);
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    const art = await psaArtikelSichern(page, ART_KORB, { bestand: 8, mindest: 2 });
    lu.artikel = { schon_da: !!art.schon_da, zeile: art.zeile && art.zeile.text };
    if (!art.ok) return { statut: "BLOCKED", lu, grund: `aucun article à commander, et sa création a échoué : ${art.grund}` };
    const offen = await labels(page, Z_BESTAND_FORM);
    if (offen.da) { await knopfWort(page, Z_BESTAND_FORM, "Abbrechen"); await warten(500); }

    const vorher = await zeilen(page, Z_BESTELL, ART_KORB);
    lu.bestellungen_vorher = vorher.n;
    lu.lieferant = LIEFERANT;
    lu.mit_marke_vorher = (await zeilen(page, Z_BESTELL, LIEFERANT)).n;
    lu.summen_vorher = (await sektion(page, Z_BESTELL, 300)).text;
    if (lu.mit_marke_vorher)
      return { statut: "BLOCKED", lu, grund: `une commande porte déjà le Lieferant « ${LIEFERANT} » : le jeton de ce lauf n est pas neuf, et la pastille relue ne prouverait pas ce que le geste vient de faire` };

    const best = await bestellungAnlegen(page, { artikel: ART_KORB, menge: 3, lieferant: LIEFERANT, betrag: BEST_BETRAG, datum: tag });
    lu.saisie = { form: best.form, felder: best.felder, sekunden: best.sekunden };
    if (!best.ok && best.refus) return { statut: refusVerdikt(best.refus), lu, grund: best.grund + refusWort(best.refus) };
    if (!best.ok) return { statut: best.form ? "FAIL" : "BLOCKED", lu, grund: best.grund };

    const nach = await zeilen(page, Z_BESTELL, ART_KORB);
    lu.bestellungen_nachher = nach.n;
    lu.mit_marke_nachher = (await zeilen(page, Z_BESTELL, LIEFERANT)).n;
    lu.zeile = best.zeile.text;
    // La pastille relue est celle de la ligne qui porte le jeton de CE lauf.
    lu.status_chip = best.zeile.statusChip;
    lu.summen_nachher = (await sektion(page, Z_BESTELL, 300)).text;

    const manque = [];
    if (lu.mit_marke_nachher !== 1) manque.push(`${lu.mit_marke_nachher} ligne(s) portent le Lieferant « ${LIEFERANT} » au lieu d une seule : la commande de ce lauf n est plus identifiable`);
    if (!String(best.zeile.text).includes(LAUF)) manque.push(`la ligne relue ne porte pas le jeton de ce lauf (${LAUF}) : « ${String(best.zeile.text).slice(0, 160)} »`);
    if (nach.n !== vorher.n + 1) manque.push(`la liste porte ${nach.n} commande(s) « ${ART_KORB} » au lieu de ${vorher.n + 1}`);
    if (!betragGenau(best.zeile.text, BEST_BETRAG)) manque.push(`la ligne n écrit pas ${eur(BEST_BETRAG)}`);
    const klasse = String((lu.status_chip || {}).klasse || "");
    if (!klasse) manque.push("la ligne ne porte aucune pastille de statut : le statut est illisible");
    else if (/gruen/.test(klasse)) manque.push(`la commande naît « geliefert » (pastille ${klasse}) : aucune commande ne doit être créée livrée`);
    else if (!/blau|orange/.test(klasse)) manque.push(`la pastille de statut porte la classe inattendue « ${klasse} » (attendu blau « bestellt » ou orange « offen »)`);
    return manque.length ? { statut: "FAIL", lu, grund: manque.join(" ; ") } : { statut: "PASS", lu };
  },

  // ------------------------------------------------------------
  //  S89 · PSA & Kleidung › « ✓ Buchen » et « ↩ zurücknehmen »
  //  La livraison fait DEUX gestes d argent : elle monte le stock de l article
  //  et crée une Kostenposition « PSA & Kleidung ». Le retour défait
  //  EXACTEMENT les deux. On mesure donc les deux, des deux côtés : le stock
  //  sur l écran PSA, la ligne de coût sur l écran Kosten.
  // ------------------------------------------------------------
  "verwaltung-psa-livraison": async (page, o, g) => {
    void g;
    const lu = { tag_der_probe: RUECK_TAG };
    const kostenZeile = `PSA-Bestellung: ${ART_LIEFER}`;
    const kostenLesen = async () => {
      const n = await zumSchirm(page, o, "PERSONAL & KOSTEN", "Kosten", Z_KOSTEN);
      if (!n.ok) return { ok: false, grund: n.grund };
      const r = await zeilen(page, Z_KOSTEN, kostenZeile);
      // Au passage, un temoin de la porte de retour : le Papierkorb des
      // Kostenpositionen porte `kosten-zurueck-…` quand le role l autorise, et
      // c est le MEME jeu de roles que le storno de la livraison.
      await detailsAuf(page, Z_KOSTEN, "🗑");
      const zeugen = await rueckwegZeugen(page, Z_KOSTEN, "details .kf-item");
      return { ok: true, n: r.n, zeilen: (r.zeilen || []).map((z) => z.text).slice(0, 4), rueckweg_zeugen: zeugen.length };
    };
    const zurueckZuPsa = async () => zumSchirm(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung", Z_BESTELL);

    let nav = await zurueckZuPsa();
    if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionen(page) }, grund: nav.grund };

    // ① l article et la commande à livrer : fabriqués ici s ils manquent.
    const art = await psaArtikelSichern(page, ART_LIEFER, { bestand: 0, mindest: null });
    lu.artikel = { schon_da: !!art.schon_da, zeile: art.zeile && art.zeile.text };
    if (!art.ok) return { statut: "BLOCKED", lu, grund: `aucun article à livrer, et sa création a échoué : ${art.grund}` };
    const offenForm = await labels(page, Z_BESTAND_FORM);
    if (offenForm.da) { await knopfWort(page, Z_BESTAND_FORM, "Abbrechen"); await warten(500); }
    lu.bestand_beim_ankommen = bestandVon(art.zeile);

    // ①bis CE QUE LES TOURS PRÉCÉDENTS ONT LAISSÉ EN « GELIEFERT », ET
    //     POURQUOI CELA GOUVERNE LE VERDICT (23.09, quatrième tour).
    //
    //     MESURE. Au second tour, le storno a été refusé et la commande est
    //     restée livrée. Ce tour-ci essayait de la reprendre, RANGEAIT l échec
    //     dans `lu.rueckstand`, puis continuait jusqu au PASS. Le pupitre lit
    //     un statut, pas un champ de trace : un vert sortait pendant que le
    //     monde restait amputé.
    //
    //     POURQUOI CE RÉSIDU-LÀ N EST PAS « SON PROPRE OBJET D ESSAI ». La
    //     commande et le stock, oui : ils portent la marque du lot. Mais
    //     `psaBestellungLiefern` pose AUSSI une Kostenposition
    //     « verteilungsregel: "pro_kopf_tag" », « baustelle: null » (chercher
    //     `async psaBestellungLiefern` dans src/modules/verwaltung/repository.js) :
    //     ces 99 € ne dorment pas dans un coin, ils se répartissent sur TOUTE
    //     la campagne et pèsent sur la rentabilité que le Statistiker calcule.
    //     C est de l argent du cahier faussé, donc une remise en état ratée au
    //     sens plein : FAIL, motif qui NOMME ce qui reste et le geste qui le
    //     répare — jamais un PASS.
    //
    //     ET ON NE LIVRE RIEN DE PLUS TANT QU IL RESTE. Poser une commande
    //     neuve et la booker par-dessus un résidu empilerait un second
    //     « pro_kopf_tag » : la sortie se fait AVANT `bestellungAnlegen`.
    const alteZeilen = await zeilen(page, Z_BESTELL, ART_LIEFER, null, 8);
    const rest = (alteZeilen.zeilen || []).filter((z) => /gruen/.test(String((z.statusChip || {}).klasse || "")) && !String(z.text).includes(LAUF));
    lu.geliefert_aus_fruheren_touren = rest.length;
    if (rest.length) {
      // CHAQUE RÉSIDU EST REPRIS ET NOMMÉ, PAS SEULEMENT LE PREMIER. La
      // version d avant ne traitait que `rest[0]` et ne rendait qu un compte :
      // les autres restaient invisibles au pupitre, qui ne pouvait pas savoir
      // combien de fois aller cliquer.
      lu.rueckstaende = [];
      for (const z of rest.slice(0, 4)) {
        const token = (String(z.text).match(new RegExp(MARKE + " Lieferant \\d+")) || [])[0] || null;
        const eintrag = { token, zeile: String(z.text).slice(0, 140), weg: false };
        if (!token) {
          eintrag.ausgang = "aucun jeton de lauf lisible : la ligne n est pas reprise, elle est nommée";
          lu.rueckstaende.push(eintrag); continue;
        }
        // L ARTICLE EST EXIGE EN PLUS DU JETON (23.09). Un meme lauf pose deux
        // commandes sous le MEME Lieferant : celle-ci sur « Warnweste », et
        // celle de « verwaltung-psa-bestellung-anlegen » sur
        // « Schutzhandschuhe ». Viser le jeton seul rendait DEUX lignes, donc
        // « la cible n est pas unique », et le résidu n était jamais repris —
        // avec un motif qui accusait un bouton manquant.
        const k = await zeileKnopf(page, Z_BESTELL, token, null, { auch: [ART_LIEFER], testidPraefix: "psa-lieferung-zurueck-" });
        if (!k.ok) {
          eintrag.ausgang = `sans bouton de retour visible : ${k.grund}`;
          lu.rueckstaende.push(eintrag); continue;
        }
        await warten(700);
        const m0 = await toastWache(page);
        const a0 = await frageMitGrund(page, `${MARKE} reprise du résidu laissé par un tour précédent (bloc BE, verwaltung-psa-livraison)`);
        const r0 = a0.ok ? await antwortAbwarten(page, m0, { sekunden: 60 }) : null;
        eintrag.refus = (r0 && r0.refus) || null;
        const weg0 = a0.ok && !(r0 && r0.refus)
          ? await faktAbwarten(page, async () => {
            const zz = await zeileSuchen(page, Z_BESTELL, token, null, [ART_LIEFER]);
            return zz && !/gruen/.test(String((zz.statusChip || {}).klasse || "")) ? zz : null;
          }, 90)
          : { ok: false };
        eintrag.weg = !!weg0.ok;
        eintrag.ausgang = weg0.ok
          ? "repassé à « bestellt » : stock et Kostenposition rendus"
          : `RESTE « geliefert » · ${(r0 && r0.refus) ? `la porte dit « ${r0.refus} »` : (a0.ok ? antwortWort(r0) : a0.grund)}`;
        lu.rueckstaende.push(eintrag);
      }
      await zurueckZuPsa();
      const bleibt = lu.rueckstaende.filter((x) => !x.weg);
      lu.rueckstand_lieferant = lu.rueckstaende.map((x) => x.token).filter(Boolean);
      lu.rueckstand = bleibt.length
        ? `${bleibt.length} livraison(s) d essai restent « geliefert » après la tentative de reprise`
        : `les ${lu.rueckstaende.length} livraison(s) laissées par les tours précédents sont reprises`;
      if (bleibt.length) {
        const monat = bleibt.map((x) => monatAus(x.refus)).filter(Boolean)[0] || null;
        return { statut: "FAIL", lu,
          grund: `${bleibt.length} livraison(s) d essai laissée(s) « geliefert » par un tour précédent de ce lot n ont pas pu être reprises : `
            + bleibt.map((x) => `« ${x.token || x.zeile} » (${x.ausgang})`).join(" ; ")
            + `. RESTE POSÉ pour chacune : +${LIEFER_MENGE} au stock de « ${ART_LIEFER} » ET une Kostenposition « ${kostenZeile} » de ${eur(LIEFER_BETRAG)} qui naît « verteilungsregel: pro_kopf_tag » avec « baustelle: null » — cet argent-là se répartit sur TOUTE la campagne, il ne dort pas dans un coin. Rien n est booké ce tour-ci : livrer une commande de plus empilerait un second « pro_kopf_tag ». À défaire à la main, pour chaque Lieferant nommé : écran PSA & Kleidung, sa ligne, « ↩ Lieferung zurücknehmen » avec motif, sous un rôle de VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung)`
            + (monat ? `. Le mois ${monat} est clos et c est lui qui ferme le retour (psaLieferungStornieren › monatsWache sur la date de la Kostenposition) : ${MONAT_OEFFNEN}` : "") };
      }
    }

    // ①ter LA COMMANDE DE CE LAUF, DATÉE HORS DES MOIS QUE LA CAMPAGNE CLÔT.
    //    `psaBestellungLiefern` pose la Kostenposition à la DATE DE LA
    //    COMMANDE (repository.js:2676) et `psaLieferungStornieren` juge le mois
    //    de CETTE Kostenposition (repository.js:2713) : une commande datée du
    //    07.10 rendait le retour tributaire d une clôture que ce lot ne
    //    contrôle pas. Datée du 16.11.2026, l aller et le retour passent la
    //    même garde — et l aller la franchit EN PREMIER (repository.js:2670),
    //    donc un refus arrive avant que quoi que ce soit ne soit posé.
    //    On ne reprend jamais une commande trouvée : elle serait celle d un
    //    autre, ou celle d un tour dont on ne connaît pas l état.
    const best = await bestellungAnlegen(page, { artikel: ART_LIEFER, menge: LIEFER_MENGE, lieferant: LIEFERANT, betrag: LIEFER_BETRAG, datum: RUECK_TAG });
    lu.vorbereitung = { form: best.form, felder: best.felder, sekunden: best.sekunden };
    if (!best.ok) return { statut: "BLOCKED", lu, grund: `aucune commande ouverte à livrer, et sa création a échoué : ${best.grund}` };
    const zeile = best.zeile;
    lu.zeile_vorher = zeile.text;
    lu.status_vorher = zeile.statusChip;
    // LE STOCK DE DÉPART SE RELIT ICI, PAS AVANT. La reprise d un résidu
    // ci-dessus a pu le faire redescendre de cinq : mesurer avant la reprise
    // donnerait un « attendu » que le retour ne pourrait jamais atteindre.
    const stockVor = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
    const b0 = bestandVon(stockVor);
    lu.bestand_vorher = b0;
    if (b0 == null)
      return { statut: "BLOCKED", lu, grund: `la ligne de stock de « ${ART_LIEFER} » n écrit aucun chiffre lisible : « ${String((stockVor || {}).text || "").slice(0, 160)} »` };

    // L ETAT D AVANT EST UNE PRECONDITION, PAS UNE TRACE (23.09). Tout le
    // verdict d argent de ce geste est un ECART entre trois relevés de l écran
    // Kosten ; quand le premier manque, `(lu.kosten_vorher.n || 0)` valait zéro
    // et un résidu déjà présent suffisait à rendre le retour rouge — ou la
    // livraison verte. Rien n est encore livré ici : on s arrête avant de poser.
    lu.kosten_vorher = await kostenLesen();
    if (!lu.kosten_vorher.ok)
      return { statut: "BLOCKED", lu,
        grund: `l écran Kosten, où la Kostenposition de la livraison se prouve, n est pas atteignable AVANT le geste : ${lu.kosten_vorher.grund}. Rien n a été livré : la commande « ${LIEFERANT} » reste « bestellt »` };
    nav = await zurueckZuPsa();
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: `retour sur « PSA & Kleidung » impossible : ${nav.grund}` };

    // ---- LA PORTE DE RETOUR SE CONSTATE AVANT DE BOOKER (regle F, 23.09).
    //  « Buchen » ne touche pas qu a notre article : `psaBestellungLiefern`
    //  pose une Kostenposition en `verteilungsregel: "pro_kopf_tag"` avec
    //  `baustelle: null` (chercher `psaBestellungLiefern` dans
    //  src/modules/verwaltung/repository.js) — elle se repartit sur TOUTE la
    //  campagne, ce n est pas un objet isole. Or `rueckwegRolleWache` n est
    //  franchie par AUCUN aller : seul le storno la passe. La garde de mois,
    //  elle, est bien prouvee par l aller (meme `monatsWache`, date du
    //  16.11.2026) — c est la garde de ROLE qui manquait, et c est celle-la
    //  qu on lit ici, a l ecran, sur un `data-testid` de RueckwegKnopf.
    //  Sans temoin : on ne booke pas, et le motif dit ce qu il faudrait.
    await detailsAuf(page, Z_BESTELL, "🗑");
    await warten(400);
    const zeugenPsa = [
      ...(await rueckwegZeugen(page, Z_BESTELL, null)),
      ...(await rueckwegZeugen(page, Z_BESTELL, "details .kf-item")),
      ...(await rueckwegZeugen(page, Z_BESTAND, null)),
    ];
    lu.rueckweg_bezeugt = zeugenPsa.length
      ? zeugenPsa.slice(0, 3)
      : ((lu.kosten_vorher || {}).rueckweg_zeugen ? [`${(lu.kosten_vorher || {}).rueckweg_zeugen} × kosten-zurueck-… (Papierkorb des Kostenpositionen)`] : null);
    if (!lu.rueckweg_bezeugt)
      return { statut: "BLOCKED", lu,
        grund: `aucun bouton de retour (data-testid « psa-lieferung-zurueck-… », « psa-artikel-zurueck-… » ou « kosten-zurueck-… ») n est rendu à ce profil sur les écrans « PSA & Kleidung » et « Kosten » : rien ne prouve que le storno de la livraison lui sera ouvert. RueckwegKnopf ne rend RIEN hors de VERWALTUNG_RUECKWEG_ROLLEN, et « Buchen » ne franchit pas cette garde-là (seul psaLieferungStornieren appelle rueckwegRolleWache). Rien n est booké : la commande « ${LIEFERANT} » reste « bestellt », ni stock ni Kostenposition « pro_kopf_tag » n entrent dans la campagne. Précondition pour rejouer : un rôle de VERWALTUNG_RUECKWEG_ROLLEN, ou une ligne déjà livrée / une corbeille non vide qui montre le bouton` };

    // ② la livraison : une question SANS motif, bouton « Buchen ».
    //    LA CIBLE EST LE LIEFERANT, PAS L ARTICLE. Plusieurs commandes du même
    //    article peuvent cohabiter (résidus, tours voisins) : viser le nom de
    //    l article rendait la cible non unique, ou pire, livrait la commande
    //    d un autre tour. Le jeton du lauf n est écrit que par CE passage.
    const buchen = await zeileKnopf(page, Z_BESTELL, LIEFERANT, "📦", { auch: [ART_LIEFER] });
    lu.klick_buchen = buchen;
    if (!buchen.ok) return { statut: "BLOCKED", lu, grund: `la ligne n offre pas « 📦 geliefert » : ${buchen.grund}` };
    await warten(700);
    const frage = await frageLesen(page);
    lu.frage_buchen = frage;
    if (!frage.da) return { statut: "BLOCKED", lu, grund: "le clic sur « 📦 geliefert » n a ouvert aucune boîte de confirmation : le geste s arrête sans rien poser ni rien dire" };
    const markeB = await toastWache(page);
    const ok = await frageOk(page);
    if (!ok.ok) return { statut: "BLOCKED", lu, grund: `la confirmation « Buchen » n a pas abouti : ${ok.grund}` };
    // `psaBestellungLiefern` franchit `monatsWache` sur la date de la commande
    // (repository.js:2670) : un refus ICI veut dire que le storno serait refusé
    // aussi — et rien n est encore posé, donc rien ne reste à défaire.
    const repB = await antwortAbwarten(page, markeB);
    lu.antwort_buchen = repB.antwort;
    if (repB.refus)
      return { statut: "BLOCKED", lu,
        grund: `la porte refuse la livraison, mot pour mot : « ${repB.refus} ». Rien n a été booké : ni stock, ni Kostenposition, donc rien à reprendre` };

    const meineZeile = async () => {
      const r = await zeilen(page, Z_BESTELL, LIEFERANT, null, 4, [ART_LIEFER]);
      return r.da && r.n === 1 ? r.zeilen[0] : null;
    };
    const geliefert = await faktAbwarten(page, async () => {
      const z = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
      const bz = await meineZeile();
      const grun = bz && /gruen/.test(String((bz.statusChip || {}).klasse || ""));
      return z && bestandVon(z) === b0 + LIEFER_MENGE && grun ? { stock: z, best: bz } : null;
    }, 180);
    lu.lieferung_sekunden = geliefert.sekunden;
    const nachStock = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
    const nachBest = await meineZeile();
    lu.bestand_nach_lieferung = bestandVon(nachStock);
    lu.status_nach_lieferung = nachBest && nachBest.statusChip;
    if (!geliefert.ok)
      return { statut: "FAIL", lu,
        grund: `après « Buchen » : stock ${lu.bestand_nach_lieferung} (attendu ${b0 + LIEFER_MENGE}), pastille de statut « ${JSON.stringify(lu.status_nach_lieferung)} » (attendue gruen) après ${geliefert.sekunden} s · ${antwortWort(repB)}` };

    lu.kosten_nach_lieferung = await kostenLesen();
    nav = await zurueckZuPsa();
    if (!nav.ok) return { statut: "BLOCKED", lu, grund: `retour sur « PSA & Kleidung » impossible après la livraison : ${nav.grund}` };
    if (!lu.kosten_nach_lieferung.ok || lu.kosten_nach_lieferung.n <= (lu.kosten_vorher.n || 0))
      return { statut: "FAIL", lu,
        grund: `la livraison a monté le stock mais aucune Kostenposition « ${kostenZeile} » n apparaît à l écran Kosten (${(lu.kosten_vorher || {}).n} avant, ${(lu.kosten_nach_lieferung || {}).n} après)` };
    if (!(lu.kosten_nach_lieferung.zeilen || []).some((t) => betragGenau(t, LIEFER_BETRAG)))
      return { statut: "FAIL", lu, grund: `la Kostenposition créée par la livraison n écrit pas ${eur(LIEFER_BETRAG)} : ${JSON.stringify(lu.kosten_nach_lieferung.zeilen)}` };

    // ③ le retour : les deux gestes se défont, et rien de plus.
    const storno = await zeileKnopf(page, Z_BESTELL, LIEFERANT, null, { auch: [ART_LIEFER], testidPraefix: "psa-lieferung-zurueck-" });
    lu.klick_storno = storno;
    if (!storno.ok)
      return { statut: "BLOCKED", lu,
        grund: `la livraison est posée mais la ligne n offre aucun « ↩ Lieferung zurücknehmen » (data-testid « psa-lieferung-zurueck-… ») : RueckwegKnopf ne rend RIEN hors des rôles VERWALTUNG_RUECKWEG_ROLLEN. La commande reste « geliefert » (Lieferant « ${LIEFERANT} ») : le prochain tour la reprendra. Détail : ${storno.grund}` };
    await warten(700);
    const markeS = await toastWache(page);
    const a3 = await frageMitGrund(page, `${MARKE} retour de livraison d essai (bloc BE, fonction verwaltung-psa-livraison)`);
    lu.frage_storno = a3.box;
    if (!a3.ok) return { statut: "BLOCKED", lu, grund: `la question du retour de livraison n a pas abouti : ${a3.grund}` };
    // LE MOT DE LA PORTE, ENFIN ENTENDU. Au second tour, ce retour a été refusé
    // (`psaLieferungStornieren` › `monatsWache` sur la date de la Kostenposition,
    // repository.js:2713) et la recette, qui relevait les toasts 60 s plus tard,
    // n a vu qu une pastille verte : elle a accusé l écran d un fait que la
    // porte avait explicitement refusé de poser.
    const repS = await antwortAbwarten(page, markeS);
    lu.antwort_storno = repS.antwort;
    if (repS.refus)
      return { statut: "BLOCKED", lu,
        grund: `le retour de livraison est refusé par la porte, mot pour mot : « ${repS.refus} ». La commande « ${LIEFERANT} » reste « geliefert » — +${LIEFER_MENGE} au stock de « ${ART_LIEFER} » et une Kostenposition « ${kostenZeile} » de ${eur(LIEFER_BETRAG)} datée du ${RUECK_TAG} — et ce lot ne peut pas lever cette garde (chercher \`async psaLieferungStornieren\` puis \`monatsWache\` dans src/modules/verwaltung/repository.js). ${istMonatsWache(repS.refus) ? `Le mois ${monatAus(repS.refus)} est clos : ${MONAT_OEFFNEN}` : "À défaire à la main : écran PSA & Kleidung, ligne du Lieferant, « ↩ Lieferung zurücknehmen » avec motif"}` };

    const zurueck = await faktAbwarten(page, async () => {
      const z = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
      const bz = await meineZeile();
      const nichtGruen = bz && !/gruen/.test(String((bz.statusChip || {}).klasse || ""));
      return z && bestandVon(z) === b0 && nichtGruen ? { stock: z, best: bz } : null;
    }, 180);
    lu.storno_sekunden = zurueck.sekunden;
    const endStock = await zeileSuchen(page, Z_BESTAND, ART_LIEFER);
    const endBest = await meineZeile();
    lu.bestand_nach_storno = bestandVon(endStock);
    lu.status_nach_storno = endBest && endBest.statusChip;
    lu.kosten_nach_storno = await kostenLesen();
    await zurueckZuPsa();

    const manque = [];
    // UN RETOUR QUI N A PAS PRIS LAISSE LE MONDE AMPUTE, ET LE MOTIF LE NOMME
    // (leçon H). Il disait seulement ce que l écran lisait ; il dit maintenant
    // ce qui reste posé, et le geste qui le défait à la main.
    if (!zurueck.ok) manque.push(`stock ${lu.bestand_nach_storno} au lieu de ${b0}, pastille « ${JSON.stringify(lu.status_nach_storno)} » (attendue blau/orange) après ${zurueck.sekunden} s · ${antwortWort(repS)} — RESTE POSÉ : la commande « ${LIEFERANT} » sur « ${ART_LIEFER} » (+${LIEFER_MENGE} au stock, Kostenposition « ${kostenZeile} » de ${eur(LIEFER_BETRAG)} datée du ${RUECK_TAG}). À défaire à la main : écran PSA & Kleidung, ligne du Lieferant « ${LIEFERANT} », « ↩ Lieferung zurücknehmen » avec motif`);
    // L ECRAN DE PREUVE HORS D ATTEINTE N EST PAS UNE PREUVE (23.09). Le
    // contrôle s effaçait de lui-même quand `kostenLesen` échouait — un
    // court-circuit booléen qui rendait PASS sans avoir rien relu, alors que le
    // symétrique, après la livraison, traitait le même silence en FAIL.
    // UN RETOUR RATE RESTE FAIL, MEME QUAND L ECRAN DE PREUVE MANQUE (23.09).
    // Ce contrôle rendait BLOCKED dans tous les cas : quand le stock n était
    // PAS revenu, un écran Kosten injoignable transformait un monde amputé —
    // +5 au stock et une Kostenposition « pro_kopf_tag » sur toute la
    // campagne — en « geste non offert ». L écran manquant n excuse que la
    // moitié qu il devait prouver ; ce que la sonde a DÉJÀ mesuré comme cassé
    // reste FAIL.
    if (!lu.kosten_nach_storno.ok)
      return { statut: zurueck.ok ? "BLOCKED" : "FAIL", lu,
        grund: `${manque.join(" ; ") || "le stock et la pastille sont revenus"} — ET l écran Kosten n est pas atteignable pour prouver que la Kostenposition « ${kostenZeile} » de ${eur(LIEFER_BETRAG)} a bien quitté la rentabilité : ${lu.kosten_nach_storno.grund}. La moitié « argent » du retour reste non relue` };
    if (lu.kosten_nach_storno.n !== (lu.kosten_vorher.n || 0))
      manque.push(`les lignes de coût « ${kostenZeile} » comptent ${lu.kosten_nach_storno.n} au lieu de ${lu.kosten_vorher.n} : le retour n a pas retiré la position créée — ${eur(LIEFER_BETRAG)} restent dans la rentabilité, à retirer à la main sur l écran Kosten (🗑 avec motif)`);
    lu.bilanz = {
      bestand: [b0, lu.bestand_nach_lieferung, lu.bestand_nach_storno],
      kosten: [(lu.kosten_vorher || {}).n, (lu.kosten_nach_lieferung || {}).n, (lu.kosten_nach_storno || {}).n],
    };
    // Avant de rendre la main, on laisse la page finir d écrire : une écriture
    // en vol abandonnée avec l onglet ne part qu au prochain chargement, ou jamais.
    lu.schreibungen = await schreibungenAbwarten(page, 60);
    return manque.length ? { statut: "FAIL", lu, grund: manque.join(" ; ") } : { statut: "PASS", lu };
  },
};
