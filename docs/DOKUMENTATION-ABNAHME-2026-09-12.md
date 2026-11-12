# Recette de la documentation « livre de bord » (Wortlaut 195, 197, 197 bis)

> Rédigé le 12.09.2026, 0 h 55, par la fenêtre où le propriétaire a tranché. La
> réalisation est portée par la fenêtre de campagne « Version de test 3
> semaines » ; cette fenêtre-ci porte la vérification. Chaque ligne se mesure
> deux fois : au banc (vitest, monde en mémoire ou monde VT2609) et à l'écran
> (staging, profil réel, capture). Une ligne n'est verte qu'avec les deux.
> Statut : à jouer dès que l'autre fenêtre annonce un état déployable.

## 1. Ce qui se mesure, clause par clause

| Clause | Ce qui doit être vrai | Banc | Écran |
|---|---|---|---|
| 195 | Le document raconte la vie de l'Abteilung : objet par objet (chantier, Vorgang, article, véhicule), Soll face à Ist, écart avec motif, points ouverts, pièces. Le Verlauf n'est plus le corps. | Le `dok` d'un mois d'Einsatzleitung sur le monde VT2609 porte un Abschnitt par chantier et, dedans, les colonnes Geplant, Zusage, Durchführung, Nachweis ; aucun bloc « Verlauf » avant les Anlagen ; les trois KPIs de journal ont disparu. | Dokumentation › Einsatzleitung › Monat sur staging : la feuille commence par les chiffres du métier et le premier chantier, pas par le journal. |
| 195 | Einsatzleitung : « tout ce qui s'est fait au chantier avec tout ce qui a été planifié ». | Pour un jour du Drehbuch VT2609 : Schichten geplant = celles du Wochenplan, durchgeführt et Ausfallgründe = ceux de la Durchführung, LN = ceux du magasin LN. | Le Tag du 25.09.2026 d'un chantier VT2609 se lit ligne par ligne contre le Wochenplan et la Durchführung ouverts à côté. |
| 195 | Kraftstoff : les carburants traités, de la demande à la retenue, sur une seule ligne de vie. | Un Vorgang semé (Anfrage, Freigabe, Auszahlung, Beleg, Prüfung, Differenz) sort sur UNE ligne avec ses six étapes. | Le Tankbuch du mois montre la ligne du Vorgang semé. |
| 195 | Material : sorties et entrées, stock au début et à la fin, ce qui est encore dehors. | Un article avec Bestand 10, Ausgabe 4, Rückgabe 1 rend Anfang 10, Ausgaben 4, Rückgaben 1, Ende 7, « draußen 3 bei X ». | Le Materialbuch du mois porte ces nombres. |
| 195 | Fuhrpark : véhicule par véhicule (Zuordnungen, Protokolle, km, Ereignisse, Kosten, TÜV). | La Fahrzeugakte d'un véhicule semé porte ses Protokolle et ses km. | Le livre du Fuhrpark, Fokus sur un véhicule. |
| 197 ① | Bestätigung et Durchführung sont des colonnes de la ligne de Schicht ; les deux anciennes Abteilungen du catalogue deviennent des vues. | `ABTEILUNGEN` ne porte plus « bestaetigung » ni « durchfuehrung » comme livres séparés, ou les rend comme vues dérivées de la même chronique. | Le Teamleiter et la Lohn voient la vue, pas une table brute. |
| 197 ② | Les chats n'entrent qu'en nombre de messages et messages épinglés. | Aucun texte de message dans le `dok` ; le nombre est là. | Idem sur la feuille. |
| 197 ③ | Le Lohnbuch envoyé au Teamleiter est sans montants. | Le `dok` produit pour `an: teamleiter` n'a aucune cellule au format euro ; celui de la Geschäftsführung en a. | Cloche du Teamleiter : la pièce ouverte ne porte pas d'euros. |
| 197 ④ | Variante « für den Auftraggeber » du Bautagebuch, sans données internes ; les trois destinataires internes restent. | `dokuDateiname(..., variante)` porte « fuer-den-Auftraggeber » ; le `dok` client n'a ni Gemeldet als, ni notes internes, ni Auffälligkeiten, ni Verlauf. | Quatrième sortie visible sur l'écran de l'Einsatzleitung. |
| 197 ⑤ | Le livre du mois de chaque Abteilung se produit et s'archive de lui-même au Monatsabschluss. | `abschlussRepository.schliessen` laisse quatorze pièces archivées (ou une trace nommant celles qui ont échoué, sans casser la clôture). | Après une clôture sur staging, le Datencenter montre les pièces du mois. |
| 197 ⑥ | Seuils 7 / 14 / 30 / 3 / 30, réglables par la Geschäftsführung. | `schwellen()` rend les standards ; un réglage à 10 change la règle ; une valeur absurde retombe sur le standard. | Le panneau des seuils existe pour chefin et master, pas pour les autres. |
| 197 ⑦ | La Woche (KW) est une période. | `periodeSpanne({art:"woche", datum:"2026-09-11"})` = 07.09 au 13.09, clé 2026-W37. | Le choix « Woche » existe et la feuille dit « KW 37/2026 ». |
| 197 ⑧ | Le Jahresbericht est condensé par mois. | Un livre annuel d'Einsatzleitung porte une ligne par mois et par chantier, jamais chaque Schicht. | La feuille de l'année tient en peu de pages. |
| 197 ⑨ | Le Vorgangsprotokoll est une annexe fermée par défaut. | Sans option, aucun bloc de Verlauf ; avec `mitVerlauf`, il est en dernière position. | La case « mit Vorgangsprotokoll » est décochée à l'ouverture. |
| 197 ⑩ ⑬ | Mitarbeiter-Chronik et « Mein Buch » viennent après les quatorze livres. | Présents ou explicitement absents avec leur phase. | Idem. |
| 197 ⑪ | Aucun euro dans le Bautagebuch de l'Einsatzleitung. | Aucune cellule au format euro dans le `dok` de l'Einsatzleitung. | Idem sur la feuille. |
| 197 ⑫ | L'Unternehmensbuch de la Geschäftsführung, avec ses chiffres de tête. | Pour chefin et master, une Abteilung « Unternehmen » rend une page par Abteilung puis les livres. | Visible sous chefin, absent sous einsatzleiter. |
| 197 ⑭ | ZIP à côté du PDF ; petites images dans le PDF sur option. | L'archive « mit Belegen » contient les Belege nommés dans « Anlagen » et l'inventaire PDF. | Le téléchargement rend un ZIP lisible. |
| 197 ⑮ | Une documentation produite est une pièce figée, numérotée, versionnée ; la version suivante nomme ce qui a changé ; Datencenter « Dokumentationen ». | `erstellen` écrit une entrée avec Nummer, Version 1, empreinte ; la même période refaite après un changement donne Version 2 et un texte de différence ; sans changement, la même empreinte. | Le Datencenter montre la pièce ; la rouvrir rend le même contenu. |
| 197 bis | Réception chez Geschäftsführung, Teamleiter, Administrator : cloche avec `dateien`, fichier relu au magasin, ouvrable dans l'aperçu. | Chaîne : `senden` puis `notificationsRepository` porte `dateien:[id]` pour `dispo:chefin`, `dispo:teamleiter`, `dispo:master` ; `getFile(id)` rend un binaire non vide ; pas de cloche sans pièce. | Connexion tour à tour sous p-rolle chefin, teamleiter, master sur staging : la cloche montre la pièce sous son nom, l'aperçu l'ouvre. Trois captures. |
| 189, 189 bis | « Abgerechnet als » seul compte ; le nom seulement gemeldet ne revient ni dans la chronique ni dans le protocole. | Tests existants du 11.09 maintenus verts, adaptés au nouveau corps. | La règle se lit sur l'écran de l'Einsatzleitung. |
| 191, 193 | Lecture avant sortie ; feuille propre ; plus de colonne « Weitere Angaben » dans le corps. | Sorties fermées sans « Inhalt anzeigen » ; aucune en-tête « Weitere Angaben ». | Idem. |

## 2. L'ordre de la recette

1. Comparer le build servi par le staging au commit annoncé (un correctif non déployé n'existe pas).
2. Suite complète verte, build propre, sur un arbre propre.
3. Banc : les lignes du tableau, sur la démo hors ligne puis sur le monde VT2609.
4. Écran, staging, sous einsatzleiter, kraftstoff, material, fuhrpark : un livre chacun, lu, téléchargé, envoyé.
5. Écran, staging, sous chefin, teamleiter, master : la réception (197 bis), trois captures.
6. Production : le même build, une lecture d'un livre vide ou d'un jour réel, aucune écriture de test.
7. Rapport : chaque ligne verte ou rouge avec sa preuve, puis les rouges au registre.

## 3. Ce qui a été mesuré le 12.09.2026 (premier passage)

Build dzKAEamK, servi par le staging et par la production, commit 90e3213e.
Recettes écrites pour la clause : `rz-dok-senden-drei` (l'envoi du Lohnbuch de
septembre aux trois destinataires, sous le profil Lohnbuchhaltung) et
`rz-dok-empfang` (la réception, sous chacun des trois profils). Rapports dans
`docs/AUTOPILOT/V10/RZ-DOK-SENDEN-DREI.json` et
`RZ-DOK-EMPFANG-{chefin,teamleiter,master}.json`, captures dans
`docs/AUTOPILOT/V10/DOK-EMPFANG/`.

| Mesure | Résultat |
|---|---|
| Envoi aux trois destinataires (profil Lohnbuchhaltung) | 34 assertions sur 35 |
| Réception Geschäftsführung | 19 sur 19 |
| Réception Administrator | 19 sur 19 |
| Réception Teamleiter | 18 sur 19 |

Vert et prouvé : la Woche est offerte comme période ; le nom du fichier annoncé
à l'écran est celui qui part ; la documentation se lit avant de partir ; aucune
colonne « Weitere Angaben » ; les indicateurs sont ceux du métier et non des
comptes de journal ; le Stand est dit ; la chronique va homme par homme ; les
trois toasts d'envoi ; chez chaque destinataire la cloche, la pièce jointe sous
son nom, l'aperçu, le PDF téléchargé et relu. Le Teamleiter reçoit bien une
pièce sans aucun montant, dix-sept pages au lieu de vingt, et elle le dit.
La Geschäftsführung et l'Administrator reçoivent la pièce entière, numérotée
DOK-2026-LO-0001, cent soixante-dix-sept montants.

Deux défauts, transmis à la fenêtre qui réalise avant d'être inscrits ici.

**La fenêtre d'aperçu ouverte depuis la cloche tombe hors de l'écran.** Dans
une fenêtre de 1280 sur 900, la boîte mesure 1008 sur 820 et son sommet vaut
moins 376 ; son en-tête et son bouton de téléchargement sont entièrement
au-dessus du bord. Le destinataire ne peut ni lire le nom, ni télécharger, ni
fermer. Cause mesurée : l'aperçu est rendu dans le panneau de la cloche, sous
un en-tête qui porte un backdrop-filter ; cet ancêtre devient le bloc contenant
du position fixed, le fond ne fait plus que la hauteur de la barre, et centrer
une boîte de 820 dans 68 donne exactement moins 376. Remède proposé : rendre
l'aperçu par un portail sur le corps du document.

**La pièce reçue par le Teamleiter ne portait pas son numéro.** Le PDF était
dessiné avant que la fassung sans montants soit archivée. Corrigé par la
fenêtre qui réalise (commit 77948d48, l'archive redessine elle-même la pièce
numérotée et rend ces octets), pas encore déployé au moment de ce passage.

Leçon d'instrument, inscrite en mémoire : un clic automatique atteint un bouton
hors écran, donc une recette peut être verte pendant qu'une porte est
inatteignable à la main. Toute porte qu'un humain doit atteindre se mesure
désormais par son rectangle face à la fenêtre.

## 4. Second passage, après les deux correctifs (12.09.2026)

Build DOAs_6Uw, commit 3199dc1c, servi par le staging et par la production.
Les pièces mesurées ont été renvoyées par ce build, pas relues depuis l'envoi
précédent.

| Mesure | Résultat |
|---|---|
| Envoi aux trois destinataires | 35 sur 35 |
| Réception Geschäftsführung | 23 sur 23 |
| Réception Teamleiter | 23 sur 23 |
| Réception Administrator | 23 sur 23 |
| Voiles qui croient couvrir l'écran | 4 sur 4 |

Les deux défauts du premier passage sont refermés, mesurés et non déduits. La
fenêtre d'aperçu couvre désormais l'écran entier, son en-tête et son bouton de
téléchargement tiennent dans la fenêtre. La pièce reçue par le Teamleiter porte
son numéro, ne contient aucun montant, et son nom de fichier la distingue de la
version complète.

Deux fautes de mesure ont été corrigées en chemin, et elles valent d'être
dites, parce qu'un correctif juste peut être accusé par une mesure fausse.
La sonde lisait le premier avis de la cloche, alors que l'écran les range du
plus ancien au plus récent : elle relisait donc l'envoi d'avant le correctif.
Puis, chez l'Administrator, qui voit aussi les avis des autres, elle attrapait
un envoi d'un autre jour et jusqu'à la version sans montants destinée au
Teamleiter. Elle vise maintenant le titre exact de la période et la version qui
revient au profil mesuré.

La sonde générale née de ce chantier a trouvé un second voile cadré sur la
barre du haut, le rattrape-clic du panneau de la cloche. Il n'a pas de
conséquence : la fermeture au clic extérieur passe par un écouteur au niveau du
document, et le composant cite lui-même la cause. L'exception est donc inscrite
dans la sonde avec sa raison, plafonnée, de sorte qu'un voile neuf rougira.

## 5. Troisième passage, build CGclL3Mh (12.09.2026)

Ce build porte cinq ordres de le propriétaire de la nuit, inscrits au Wortlaut sous les
numéros 199 à 203 après avoir été réclamés mot pour mot. Le plus important est
le n°200 : sur la question de savoir si une case vide de la colonne du salarié
facturé signifie « pas facturé » ou « facturé comme déclaré », le propriétaire a
tranché par « corrige ». L'argument est du pupitre, la décision est de lui, et
la clause le dit ainsi plutôt que de lui prêter un raisonnement.

| Mesure | Résultat |
|---|---|
| Réception Geschäftsführung | 23 sur 23 |
| Réception Teamleiter | 24 sur 24 |
| Réception Administrator | 23 sur 23 |
| Voiles qui croient couvrir l'écran, sans exception | 4 sur 4 |
| Livre de chantier de l'Einsatzleitung | 14 sur 14 |

Le livre de chantier, vide avant cette correction, porte désormais sept
chantiers, trente et un tableaux, trois cent soixante et une lignes et dix-neuf
pages. Le silence exigé par le n°201 est vérifié sur la feuille et dans le
fichier produit : ni le nom de la colonne, ni la citation de l'ordre, ni le
vocabulaire qui les trahirait. La comparaison se fait aussi lettre à lettre,
parce que le moteur de documents espace parfois les mots à l'intérieur d'une
cellule, et qu'un mot interdit pourrait s'y déguiser.

Trois fautes d'instrument ont été corrigées dans ce passage, et elles sont du
même genre que les précédentes. Une sonde visait une classe d'affichage qui
n'existe pas et lisait zéro chantier sur un livre qui en portait sept. Les
navigateurs gardés ouverts servaient encore l'ancienne version après le
déploiement, ce qui a produit une mesure blanche de cinq minutes. Et le
rechargement qui suit un déploiement ramène l'application à son écran
d'accueil, ce qui faisait refaire un choix sur le mauvais écran. Une mesure
fausse accuse un correctif juste, ce qui coûte plus cher qu'un défaut.
