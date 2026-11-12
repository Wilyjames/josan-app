# Planungsassistent, version 2 : de la liste de candidats au plan proposé

Wortlaut 306, 328 et 332 (01.10.2026). le propriétaire : « le planningsassistant nest pas optimiser et moderne...u dois l enmener ds une nouvelle dimension ». Cette version 2 fait foi dès qu'elle est acceptée. Elle garde tout ce que le moteur sait déjà faire (le classement des candidats, la porte qui interdit, la mesure du repos, la matrice des distances, la simulation) et change ce qu'on en voit et ce qu'on en fait.

## 1. Le constat, sur la capture du 01.10 à 19h14

Au téléphone, l'assistant est cinq bandeaux empilés sous le plan : Planungsqualität, Entfernungs-Matrix, la commande de l'ordre des propositions, Optimierbar, la simulation. Chacun dit un fait technique (« 1 × Entfernung nicht berechnet », « Keine Baustellen-Adresse hinterlegt », « 0 / 2 ») et aucun ne dit quoi faire. Le planificateur doit ouvrir chaque Schicht, lire dix noms, choisir, recommencer. L'assistant classe ; il ne planifie pas.

Ce qui est déjà corrigé et attend la bascule (clause 306) : six façons de classer dites en phrases de métier, la phrase qui explique le choix en vigueur, le réglage fin derrière son bouton. C'est une commande plus claire, pas une autre dimension.

## 2. L'idée

L'assistant propose un PLAN, pas une liste. Il regarde toute la semaine, remplit ce qui est ouvert, répare ce qui est en conflit, dit pourquoi pour chaque ligne, et attend un oui. Le planificateur ne cherche plus : il relit, corrige, accepte.

## 3. Un seul panneau, trois onglets

Les cinq bandeaux deviennent un panneau « Planungsassistent », ouvert par un bouton fixe du Wochenplan (tiroir au téléphone, colonne à droite au bureau).

1. **Zu tun.** Ce que la semaine demande, dans l'ordre de l'urgence : postes ouverts, repos trop courts, Nachweise échus au jour de la Schicht, personnes planifiées et absentes, Schichten sans adresse. Chaque ligne porte son geste (« Vorschlag ansehen », « Ersatz suchen », « Adresse erfassen ») et mène à la Schicht exacte.
2. **Vorschlag.** Le plan que l'assistant propose pour la semaine ou pour une journée (section 4).
3. **Einstellungen.** L'ordre des propositions (les six choix), le réglage fin, l'état des données dont il dépend (adresses, disponibilités, Nachweise), chacun avec ce qui manque et le geste pour le compléter.

## 4. « Woche vorschlagen » : le plan en un geste

1. Un bouton : « Woche vorschlagen » (et « Tag vorschlagen », « diese Schicht vorschlagen »).
2. L'assistant remplit chaque poste ouvert avec le meilleur candidat que la porte autorise, en tenant compte de ce qu'il vient lui-même de poser (un homme proposé lundi nuit n'est pas proposé mardi matin).
3. Le résultat est un BROUILLON, montré comme une différence : par jour, par chantier, « offen → Adel Muster (150 SA) », avec la raison en une phrase (« hat sich gemeldet, Nachweis gültig, 12 km, 11 h Ruhe »).
4. Chaque ligne s'accepte, se refuse ou se remplace (les trois candidats suivants à portée de doigt). « Alle übernehmen » pose tout ce qui reste accepté.
5. Rien ne s'écrit avant le oui. Ce qui est posé passe par la porte existante, avec sa trace au Verlauf, et se défait d'un geste (« Vorschlag zurücknehmen ») tant que personne n'a confirmé.
6. Ce que l'assistant n'a pas pu remplir se dit avec sa cause : « Freitag Nacht, Hanau, 150 SA : niemand mit gültigem Nachweis frei ».

## 5. Pourquoi lui, pourquoi pas l'autre

Chaque proposition s'explique en phrases, plus en poids ni en points.

1. Pour le proposé : ce qui a compté, dans l'ordre (« hat sich für den Tag gemeldet », « kürzester Weg », « wenigste Stunden diesen Monat »).
2. Pour les trois suivants : ce qui les a fait passer derrière.
3. Pour les exclus : le motif de la porte (congé, formation, Nachweis échu, repos), jamais un silence.
4. Trois états partout : une distance non calculée se dit non calculée et ne compte pas ; elle n'est jamais zéro.

## 6. Les conflits se réparent là où ils se voient

1. Un repos trop court, un homme absent, un Nachweis qui expire avant la Schicht : la ligne offre directement « Ersatz vorschlagen », qui montre le remplaçant, sa raison, et ce que le changement coûte (heures, km, logement).
2. Une Schicht annulée libère ses hommes : l'assistant propose où ils manquent.
3. Un changement accepté prévient les personnes concernées par la voie habituelle, une fois, après le oui.

## 7. Comparer avant de décider

1. Deux variantes côte à côte (« günstigste » contre « wenigste Änderungen ») : coût de la semaine, kilomètres, nuits de logement, nombre de personnes déplacées, heures par personne.
2. La barre d'équité : qui a le plus et le moins d'heures ce mois-ci, avant et après le plan proposé.
3. « Was wäre wenn » : retirer une personne ou ajouter une Schicht, et voir ce que le plan devient, sans rien écrire.

## 8. Les données qui lui manquent deviennent une tâche

La capture dit « Keine Baustellen-Adresse hinterlegt » et « 60 / 86 mit Startadresse ». Aujourd'hui c'est un constat rouge. Demain c'est une file courte dans l'onglet Einstellungen : les chantiers sans adresse et les personnes sans adresse de départ, un champ par ligne, enregistré sur place. Tant qu'une adresse manque, la distance de cette paire se dit « nicht berechnet » et l'assistant classe sans elle, en le disant.

## 9. Il se commande aussi en parlant

Le Josan-Assistent et le Planungsassistent se rejoignent : « Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI » ouvre le brouillon de la section 4 ; « Wer kann am Freitag die SA machen ? » répond avec le même classement et les mêmes raisons. Une seule vérité, deux entrées.

## 10. Moderne à l'écran

1. Un panneau, des cartes, des phrases ; plus de sigles de poids ni de mot étranger (« Barème » disparaît de l'écran allemand).
2. Au téléphone : un tiroir depuis le bas, une proposition par carte, accepter d'un pouce, remplacer d'un glissement.
3. Au bureau : la colonne de droite reste ouverte pendant qu'on regarde le plan ; survoler une proposition allume la case concernée.
4. Les cinq bandeaux actuels restent accessibles depuis l'onglet Einstellungen : rien n'est retiré, tout est rangé (règle des menus sacrés).

## 11. Ce qui ne bouge pas

La porte décide seule de qui peut être planifié ; aucun ordre de préférence ne la desserre. L'assistant n'écrit rien sans un oui. Chaque geste laisse sa trace. Aucun modèle externe, rien ne sort de la maison. Trois états partout.

## 12. Les lots

A. Le panneau unique et ses trois onglets, les cinq bandeaux rangés dedans. B. « Zu tun » : la liste de la semaine avec ses gestes. C. « Woche vorschlagen » : le brouillon, la différence, accepter ligne à ligne, retirer. D. Les raisons en phrases pour le proposé, les suivants et les exclus. E. Les réparations de conflit sur place. F. Les deux variantes et la barre d'équité. G. La file des adresses manquantes. H. L'entrée par le Josan-Assistent. I. Le téléphone : tiroir, cartes, pouce. Les lots A à D d'abord ; chacun avec ses bancs à deux étages et sa mesure d'écran à 375 et 1440 px.
