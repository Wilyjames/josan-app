# Recette de la documentation « livre de bord » (Wortlaut 195, 197, 197 bis)

> Rédigé le 12.09.2026, 0 h 55, par la fenêtre où Wilfrid a tranché. La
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
