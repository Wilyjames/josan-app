# L'Ersatz sans bureau ouvert : mesure et plan (ZWILLING-SMART-3, 24.12.)

Ordre de COORD (22:20) : mesurer d'abord, écrire le plan, ne pas construire l'écriture au serveur. **Rien n'est construit ici.**

## Aujourd'hui
Le délai d'Einspruch finit au serveur, à la minute (migration 20261224013500, à poser). L'inscription se fait dans l'app : il faut un écran du bureau ouvert, n'importe lequel. Personne : l'ordre attend. Si la Schicht a commencé entre-temps, rien n'est écrit et la Lage le dit.

## Mesuré (dans mon conteneur, pas chez Supabase ; monde inventé, 26 semaines, 24 personnes)
Les mêmes règles que l'app, en un fichier à part : début de la Schicht, « darf eingeplant werden », l'échange de la case.

| | valeur |
|---|---|
| Poids du fichier | 189 Ko (64 Ko compressé) |
| Chargement | 26 à 39 ms de processeur |
| Un ordre : vérifier et échanger la case | 0,2 ms en moyenne, 3 ms au pire (1 560 cases) |
| Mémoire | 75 Mo |

**Le calcul ne pose donc pas de problème** (limites : 2 s et 256 Mo). Ce n'est pas le moteur de la nuit : le remplaçant est déjà choisi, il reste à vérifier et à écrire. Pas mesuré : le temps des lectures à la vraie base. Le jugement a été mesuré avec un contexte vide ; avec les absences et les Nachweise il sera plus long, à remesurer.

## Le vrai travail : trois questions, pas la vitesse
1. **Qui signe ?** `zwilling_auftrag_einmal_reservieren` exige un compte du bureau (`zwilling_regler_garde`). Au serveur il n'y en a pas. Il faut une porte à part, pour le service seul, qui écrit « Wily, Stufe 4 » dans le journal, sans prendre le nom de quelqu'un.
2. **Les mêmes règles.** L'app juge avec les Nachweise, les absences, les Anträge, les semaines et mois fermés. Chaque lecture doit exister au serveur ; une seule qui manque : rien n'est écrit, l'ordre attend un bureau.
3. **La même écriture.** L'app écrit par la chaîne « Ersatz » (elle garde l'ancienne case pour Rückgängig), puis `plan_woche_schreiben_zeile` avec la comparaison d'avant. Le serveur doit laisser la même trace, sinon Rückgängig ne marche plus.

## Plan, en quatre petits lots, chacun derrière sa clé
1. **À blanc.** Une fonction lit, vérifie et note « j'aurais écrit ceci ». Elle n'écrit pas le plan. On compare avec ce que l'app a vraiment fait.
2. **La porte du service** : réserver et finir un ordre sans compte, seulement pour `D1.app.ersatzKette`, niveau 4 réglé par le Chef, Stopp relu juste avant. Migration, inverse, banc.
3. **L'écriture**, dans une seule transaction : la case, la chaîne, le journal. Elle ne part que si aucun bureau n'a pris l'ordre dans les 5 minutes : l'app reste première.
4. **Le compte rendu** : la Lage dit « ohne geöffnetes Büro eingesetzt », avec Rückgängig.

Appel : le tic du serveur (chaque minute) appelle la fonction seulement s'il y a un ordre échu non pris depuis 5 minutes. Aucun ordre : aucun appel.

## Il me faut de COORD
- Le oui pour le lot 1 (à blanc, aucune écriture du plan).
- Le projet de test pour mesurer les lectures : je n'y ai pas accès.
- Une décision : le serveur peut-il inscrire un Ersatz sous le nom « Wily », sans compte d'une personne ?
