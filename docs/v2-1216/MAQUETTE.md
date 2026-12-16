# V2 · Maquette L3 (R-D, 16.12.2026)

Fichier : `docs/v2-1216/maquette/index.html` (HTML autonome, cliquable, aucun réseau). Captures : `docs/v2-1216/maquette/captures/<écran>-<390|1440>-<hell|dunkel>.png` (8 écrans × 2 largeurs × 2 thèmes = 32).
Ouvrir un écran directement : `index.html#lage`, `#wochenplan`, `#stadt`, `#dossier`, `#varianten`, `#krise`, `#selbst` ; `?thema=dunkel` ; `?v2=aus` masque les badges.

Lecture : concept lu en entier, **1800 lignes sur 1800** (tranches de 200), chapitres 09, 10, 11, 12, 14 et 17 relus. CONTRAT.md lu en entier (103 lignes). Planspiel lu sur `origin/reprise/planspiel-prod-1215` (f1677c774b) : `docs/schalter/concept-planspiel-1215.md`, `finition/RAPPORT.md`, ses captures, `lesen/wasWaere.js`.

## Principe (complément de la Chefin via REPRISE)

La maquette n'est **pas** un nouvel écran : chaque vue part d'un écran qui existe (mêmes mots, même structure, crème et or `--tp-*`) et n'ajoute que ce que la V2 apporte. Chaque ajout porte un cadre pointillé or et le badge **« neu · V2 »** ; le bouton « neu · V2 ausblenden » les masque pour montrer la page telle qu'elle serait. Bandeau permanent : « Kopie · nichts wird gespeichert, niemand wird benachrichtigt · alle Daten erfunden ». Aucun nom réel : A, B, C, D, E, R-A, S1, E-A, X, Y, V-B…

## Ce qu'elle montre

| Écran existant | Ajout V2 | Pourquoi |
|---|---|---|
| Cockpit → **Lage** (Kette der Stunde, Glieder, Quellen) | En haut : une phrase « 69 Std. noch zu klären », un chiffre « 211,5 von 280,5 Std. bestätigt · 75,4 % », un bouton « Schichten prüfen ». Dessous, replié : les verdicts des Einsätze (1 bereit · 3 zu bestätigen · 1 nicht möglich). La Kette d'aujourd'hui reste, repliable, inchangée. | Concept 10.2 et libellés 10.2 : une phrase, une valeur, une action, le détail sous le chiffre. Le verdict commun (17.2 point 5). |
| Einsatzplanung → **Wochenplan** KW 51 | Sous chaque Schicht à équipe obligatoire : la pastille de verdict. Au toucher : raison en une phrase, sources lues/non lues, même identifiant (`v2·a7c3`…) que dans la Lage, liens « In der Lage » / « Auf der Baustelle ». | Un seul verdict, un seul id partout (CONTRAT §2). |
| Mein Zwilling → **Planspiel · Stadt** (ville, fiche à 4 onglets) | Une couche « Verdikte auf den Baustellen » (A, B, C) sur le bâtiment « Baustellen A · B · C (erfunden) », interrupteur an/aus. Dans la fiche : bloc « Verdikte dieser Woche » (onglet « Was ist das? ») et deux entrées dans « Was wäre, wenn? » : « Zwei Baustellen, ein Mitarbeiter » et « Krise A · B · C ». Lohn et Machbarkeit restent gris comme aujourd'hui. | Pas de nouvel écran d'entrée : on entre par la fiche et « Was wäre, wenn? » qui existent. La ville est dessinée simplifiée dans la maquette ; dans l'app elle ne bouge pas. |
| Planspiel → Was wäre, wenn? → **Dossier « Zwei Baustellen, ein Mitarbeiter »** (ch. 17.2) | Bedarf (A·SI, B·SA, même nuit, engagements fermes protégés), candidats (X qualifié SI+SA), « einzeln : machbar mit X » contre « zusammen : niemand frei », le poste manquant et l'équipe empêchée (16 Std.). Bouton « Verstärkung auf der Kopie hinzufügen » (Y, fictif, SI seul) → Y sur A, X sur B, tableau avant/après (1→2 postes, 16→32 Std.), verdict reste « zu bestätigen » (Y n'a pas confirmé ; véhicule et lit pas encore vérifiés). Contre-épreuves : inverser les chantiers, dimanche soir, source obligatoire absente → « Daten fehlen ». | Concept 17.2 étapes 1 à 7 ; 7.6 ; R37/R38 ; « personnel uniquement » tant que les autres ressources ne sont pas vérifiées. |
| Zwilling-Steuerung → **Vergleich** (A gegen B) | Jusqu'à 3 variantes (P0, P1, P2), minimum 2. Ordinateur : tableau côte à côte. Téléphone : une carte par variante. Lignes : verdict + raison, Std. possibles, équipes, véhicules, lit, coûts par poste, total. | L4 / concept 9.3, 10.1. Coût : seul le lit a un prix dans l'app (`preis_pro_nacht`, Unterkunft, `src/modules/unterkunft/entscheidung.js:866`) ; renfort et location n'en ont pas → « nicht gemessen ». Total partiel jamais affiché comme total : « nicht gemessen · 2 von 3 Preisen fehlen ». Les 320/465/545 € du concept n'apparaissent pas. |
| Planspiel → Was wäre, wenn? → **Krise A · B · C** (ch. 09) | Les 4 événements (SI A et SI B absents, V-B en panne, demande C avec 1 lit sur 2), ce que cela implique (32/48 Std., 2 équipes complètes au plus), les plans P0/P1/P2 à choisir, le repli P0. Le lit manquant : « zu bestätigen » avec les boutons **Booking** et **Airbnb** existants (`suchLinks`, `entscheidung.js:772`) et « Suchfiche kopieren » (`suchFiche`). Texte : « Josan bucht nie selbst. » | Concept 9.1–9.6 adapté à CONTRAT §0 (aucune API, aucune réservation, coûts non inventés). |
| Zwilling-Steuerung → **Selbstständigkeit** (5 Stufen, « 661 Aktionen dürfen von allein laufen ») | Par domaine (Planung, Mitarbeiter & Baustelle, Leistungsnachweise, Ressourcen, Verwaltung & Nachweise, Kommunikation, Abläufe & Netz) : losgeschickt / beantwortet / mit Nachweis geschlossen, comptés en dossiers et non en tentatives, et un bouton **Stopp** par domaine (arrête les nouveaux départs, ce qui est parti reste vérifiable). Lignes **Lohn** et **Geld · Lexoffice** visiblement exclues (« ausgeschlossen », pas de Stopp). | Concept 14.6–14.7, tableau de suivi fictif (10/9/6/4). L7 en lecture seule : le Stopp de la maquette ne fait que montrer l'intention ; dans l'app il passerait par la porte existante (niveau du domaine), jamais un nouveau geste. |

Les mêmes cinq verdicts (`v2·a7c3` A, `v2·b41e` B, `v2·c90d` C, `v2·d215` D, `v2·e5b0` E) servent dans la Lage, le Wochenplan et la ville. E montre la règle « bereit interdit si une source manque » : Fahrzeuge « nicht gelesen » → « zu bestätigen · Daten fehlen ».

## Choix faits (sans question)

1. **Pas de capture de l'app réelle** dans la maquette : les écrans existants sont redessinés avec leurs mots exacts (lus dans le code) pour que la différence soit lisible ; la ville du Planspiel est un dessin simplifié, marqué comme tel.
2. **Le dossier et la crise passent par le moteur V2 sur copie**, pas par la Machbarkeit de l'app, qui reste grise dans « Was wäre, wenn? » comme le Planspiel l'a voulu.
3. **Couleur ajoutée** : un seul ton ambre pour « zu bestätigen » (clair #8A4F00, sombre #F0C48A). Chaque verdict a aussi une icône et un mot ; la couleur ne porte jamais seule le statut.
4. **Le haut de Lage** remplace l'ouverture actuelle par phrase / chiffre / action ; tout le reste de la Lage est conservé, replié en dessous.
5. **Variantes au téléphone** : cartes empilées (pas de tableau à défilement latéral), choix des variantes par boutons (pas de `<select>`).
6. Règles tenues : pas de `<select>`, pas d'input date/heure, aucune unité px sauf 1px, aucun `#000`, « Std. », « nicht gemessen », « du ». Aucun réseau (polices système).
7. Avant validation, aucun fichier de `src/` n'est modifié.

## Questions pour la Chefin (3 au plus)

1. Le haut de la Lage : veux-tu la phrase « 69 Std. noch zu klären » **à la place** de l'ouverture actuelle, ou **au-dessus** d'elle (les deux visibles) ?
2. Dans la ville, la couche des verdicts doit-elle être **allumée par défaut**, ou est-ce toi qui l'allumes ?
3. Le bouton **Stopp** par domaine : réservé à la Geschäftsführung seule, ou aussi à l'Administrator ?
