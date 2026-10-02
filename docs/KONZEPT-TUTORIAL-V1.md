# Tutorial, version 1 : chaque profil apprend son métier dans l'app, sur la démonstration

Wortlaut 346, 02.10.2026. « Tout les ecrans doivent etre bien expliquées par les données demo..et chaque profil doit pouvoir avoir en haut un onglet tutorial ou tout lui est expliquer meme avec les animations..comment on utilises son profil ..le tout avec les donnes demo et les explications.. ca doit etre fait mm pour les mitarbeiter.. » ; puis : « Le turorial doit expliquer de facon simple a quoi sert et comment utiliser chaque module..avec des animations avec bcp de sagesse pour que l utilisateur commprenne facilement ».

## 1. L'idée

Un nouveau collègue n'apprend pas un logiciel en lisant un manuel. Il regarde quelqu'un faire, puis il fait lui-même. Le Tutorial est ce collègue : pour chaque profil, il montre à quoi sert chaque module, puis il fait le geste sous les yeux de la personne, sur des données de démonstration, et il lui rend la main.

## 2. Où il vit

1. Un onglet « Tutorial » en haut, pour chacun des seize profils, Mitarbeiter compris. Au bureau il est le premier groupe du menu ; au téléphone il est la première entrée de la barre du haut du profil.
2. Il s'ouvre de lui-même à la première connexion d'une personne, une seule fois. Ensuite il reste là, et on y revient quand on veut.
3. Chaque écran porte aussi un petit bouton « Erklär mir diese Seite » qui lance le chapitre de cet écran, sans passer par l'onglet.

## 3. Ce qu'il montre

1. La page d'accueil du Tutorial : « Dein Profil in fünf Minuten ». Trois lignes qui disent le métier du profil dans l'app, puis la liste de ses modules sous forme de cartes : le nom du module, une phrase « wozu », une durée (une à trois minutes), et un état (pas commencé, vu, refait).
2. Un chapitre par module. Chaque chapitre répond à trois questions, dans cet ordre et en mots simples : à quoi ça sert, ce que je vois, ce que je fais. Jamais plus de sept étapes.
3. Une étape, c'est une phrase courte et une animation : l'écran réel du module s'affiche avec les données de démonstration, le reste s'assombrit, un halo entoure l'élément dont on parle, et un doigt animé montre le geste (toucher, taper, glisser). La phrase est écrite et peut être lue à voix haute par la voix de l'assistant.
4. « Zeig es mir » joue le geste tout seul, lentement. « Ich probiere es » rend la main : la personne fait le geste elle-même, et le Tutorial dit si c'est bien cela.
5. À la fin d'un chapitre : ce qu'il faut retenir en deux lignes, et les erreurs fréquentes (« ein leeres Kästchen ist kein OK », « nichts wird ohne dein Ja eingetragen »).

## 4. Sur quelles données

1. Le Tutorial ne touche JAMAIS aux vraies données. Il ouvre un monde de démonstration à part, celui de `demoData()` enrichi par les semis de la clause 345, dans la mémoire de l'appareil seulement. Rien ne part au serveur, rien n'entre au Verlauf, aucune cloche ne sonne chez un collègue.
2. Un bandeau le dit en permanence : « Übungsmodus : Beispieldaten, nichts wird gespeichert ».
3. Les personnes et les chantiers sont inventés. Aucune vraie personne, aucune signature fabriquée : dans un chapitre de signature, la personne signe elle-même sur le pavé, dans le monde d'exercice.
4. Quitter le Tutorial rend l'app exactement comme elle était.

## 5. Comment il est écrit, pour rester vrai

1. Un chapitre est une DONNÉE, pas du code : une liste d'étapes, chacune avec l'ancre de l'élément visé (`data-anker`, les mêmes que les recettes d'écran), la phrase, le type de geste, et ce qui prouve que le geste est fait.
2. Parce qu'il vise par ancre, un chapitre casse à la chaîne le jour où un écran change : un banc vérifie que chaque ancre citée existe encore. Le Tutorial ne peut donc pas vieillir en silence, ce qui est arrivé aux manuels.
3. Les phrases vivent dans le dictionnaire, dans les six langues.
4. Les animations respectent le réglage « mouvements réduits » de l'appareil : le halo reste, le doigt ne bouge plus.
5. Tout tient au pouce : au téléphone, la phrase est en bas dans une carte, les boutons font 44 px, et le halo ne cache jamais ce qu'il montre.

## 6. Les seize profils

Chaque profil reçoit ses chapitres, dans l'ordre de sa journée. Les trois premiers de chacun :

1. Mitarbeiter : ma Schicht d'aujourd'hui et mon Treffpunkt ; confirmer une Schicht et dire une disponibilité ; signer un document et déposer un Tankbeleg.
2. Einsatzleiter : lire le Wochenplan ; pourvoir un poste avec le Planungsassistent ; préparer et envoyer la Checkliste et le Leistungsnachweis.
3. Teamleiter : les décisions en attente ; présences et Durchführung ; signer « Firmenintern geprüft ».
4. Geschäftsführung : l'état de la maison au Cockpit ; trancher une décision ; lire Monat und Statistik.
5. Lohnbuchhaltung : la saisie des heures ; les écarts à clarifier ; la clôture du mois.
6. Verwaltung : la fiche d'un Mitarbeiter ; les pièces et leurs échéances ; qui n'est pas planifiable et pourquoi.
7. Materialwirtschaft : ce qui sort aujourd'hui ; une sortie et un retour ; un « nicht erhalten ».
8. Fuhrpark : les véhicules ; un protocole de remise ; une échéance.
9. Kraftstoff : une demande à décider ; rattacher un Beleg ; le solde.
10. Unterkunft : qui a besoin d'un lit ; la décision et sa raison ; la vérification automatique.
11. Fahrgemeinschaft : les départs de demain ; composer une voiture ; confirmer.
12. Statistiker : coûts et affectations ; Plan contre Ist ; un tableau.
13. LN-Management : le Postfach des LN ; préparer, libérer, corriger ; rattacher un scan.
14. Projektmanager : la fiche d'un projet ; Machbarkeit prüfen ; un Nachtrag.
15. Qualitätsmanagement : un écart, de son signalement à sa clôture ; la QM-Freigabe ; préparer un audit.
16. Administrator : les comptes et les droits ; System-Health ; le Verlauf.

Deux chapitres sont communs à tous : « Der Josan-Assistent, dein Kollege » et « Mitteilungen und Glocke ».

## 7. Ce qui ne bouge pas

Le Tutorial n'a jamais un droit de plus que le profil. Il n'écrit rien dans le vrai monde. Il n'invente aucune règle : ce qu'il dit d'un module est ce que le module fait, vérifié par les mêmes ancres que les recettes d'écran. Aucun modèle externe.

## 8. Ce qui se mesure

1. Chaque chapitre est joué de bout en bout par une sonde, à 375 et à 1440 px.
2. Le banc des ancres : zéro ancre citée et absente.
3. Les six langues : zéro phrase manquante.
4. Un indicateur sur l'appareil : chapitres vus par profil.

## 9. Les lots

A. Le moteur : le monde d'exercice, le lecteur d'étapes, le halo et le doigt animé, la voix, « Zeig es mir » et « Ich probiere es ». B. L'onglet « Tutorial » et sa page d'accueil pour les seize profils, et le bouton « Erklär mir diese Seite ». C. Le Mitarbeiter, ses chapitres complets. D. L'Einsatzleiter, ses chapitres complets. E. Les quatorze autres profils, un propriétaire par profil, partagés entre les fenêtres. F. Les deux chapitres communs. G. Le banc des ancres, les sondes à deux largeurs, les six langues. Les lots A à D d'abord.
