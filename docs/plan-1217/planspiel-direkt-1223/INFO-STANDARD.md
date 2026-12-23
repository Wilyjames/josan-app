# INFO-STANDARD · une information qui sert (ordre du Chef, 23.12.2026, 14:05)

Le Chef, mot pour mot : « les infos que remonte le Planspiel sont très très pauvres », « la qualité des informations de toute l'app doit être efficace... les infos sont très pauvres, mal classées », « la qualité de l'information qui remonte est très très pauvre », « toutes les fonctionnalités doivent être rapidement accessibles ».

Ce fichier vaut pour le Planspiel (compte 2) et pour toute l'app (compte 4). `PREMIUM.md` dit à quoi ça ressemble, celui-ci dit ce que ça DIT.

## 1. Une ligne riche répond à sept questions

| Question | Pauvre (aujourd'hui) | Riche |
|---|---|---|
| **Was** ist los? | „Schicht offen“ | „Kaiserlei: Sicherungsposten fehlt“ |
| **Wen** und wie viele trifft es? | „14 Schichten“ | „5 Schichten, 3 Kollegen warten vor Ort“ |
| **Seit wann, bis wann**? | „überfällig“ | „seit 06:00 Uhr, letzte Chance heute 12:30 Uhr“ |
| **Warum**? (la première cause, pas la conséquence) | „blockiert“ | „Absage um 05:12 Uhr, seither kein Ersatz gefragt“ |
| **Was passiert, wenn niemand etwas tut**? | rien | „8 Std. fallen aus, der Leistungsnachweis für heute bleibt offen“ |
| **Was tun**, und wer? (UN geste, celui qui est bereit) | „Ersatz prüfen“ | „Ersatz anfragen: 34 Min. entfernt, frei, Nachweise gültig · dran: Einsatzleitung“ |
| **Woher** weiß die App das? | rien | „aus der Bestätigung, 05:12 Uhr“ (petit, au toucher) |

Tout ne tient pas sur une ligne : la ligne porte Was, Seit wann, Folge ; la carte ouverte porte les sept. Une réponse que l'app n'a pas se dit (« Grund nicht eingetragen »), avec le geste pour la compléter. Jamais une case vide, jamais « – » sans raison, jamais un faux 0.

## 2. L'ordre : ce qui coûte le plus et presse le plus, d'abord

1. **Passiert gerade** (une personne attend, un chantier est arrêté) · 2. **Heute noch zu retten** (avec l'heure limite) · 3. **Diese Woche** · 4. **Später**. Dans un groupe : la perte la plus grande d'abord (heures, puis personnes), puis l'échéance la plus proche.
- **Une cause = une ligne.** Quatorze lignes qui ont la même cause deviennent une ligne « 14 Schichten: kein Sakra eingeteilt », qui s'ouvre.
- Le même fait n'apparaît qu'à UN endroit comme alarme ; ailleurs c'est un renvoi.
- Ce qui va bien se dit en une phrase (« 61 von 75 Schichten sind sicher »), pas en liste.
- Une liste de plus de 12 lignes a des groupes et un compte par groupe. La recherche et le filtre sont en haut, pas cachés.

## 3. Les nombres

- Toujours avec ce qu'ils mesurent et leur total : « 741,5 von 1.155,6 Std. bestätigt », pas « 741,5 ».
- Avec le mouvement quand il existe : « 3 mehr als gestern », « seit Montag gesunken ».
- Un nombre se touche et ouvre la liste exacte qui le compose (même compte, contrôlé).
- Estimé, mesuré, pas lu : trois mots différents, toujours écrits.

## 4. Les mots

Allemand simple, « du ». Pas de mot de métier informatique, pas de code, pas d'abréviation qui n'est pas de la maison. Bannis, parce qu'ils ne disent rien : « Problem », « Hinweis », « prüfen » tout seul, « offen » tout seul, « blockiert » sans la cause, « Details », « Sonstiges », « Daten unvollständig » sans dire laquelle.

## 5. Vite atteint

- Toute fonction utile : deux clics au plus depuis l'écran d'arrivée du profil. Une fonction rangée sous « Andere », « Mehr » ou un rouage n'est pas atteinte.
- Le premier écran de chaque module montre, sans rien toucher : la situation en une phrase, les trois à cinq choses à faire (riches), puis le travail courant.
- Les neuf moteurs sont devant, avec leur résultat du moment (C2-MOTOREN-VORNE).

## 6. La preuve, pour chaque lot

1. Dix lignes prises au hasard sur les écrans touchés : avant et après, et lesquelles des sept réponses y sont (comptées).
2. Le nombre affiché = la liste ouverte (égalité vérifiée).
3. Nombre de clics avant et après pour chaque fonction touchée.
4. Images 1440 et 390, données inventées. Aucun vrai nom, aucun vrai montant dans un commit.
5. L'écran ne s'ouvre pas plus lentement qu'avant (mesuré).

## 7. Qui fait quoi

- **Planspiel, compte 2** : C2-MOTOREN-VORNE (les neuf moteurs devant), C2-UEBERBLICK (la première vue : la journée de l'entreprise, tous les cas classés), C2-INFO-FAELLE (les champs qui manquent dans les cas, côté app), puis les branchements qui manquent selon `ANSCHLUSS-1223.md`.
- **App entière, compte 4** : module par module (Lage, Wochenplan, Bestätigungen, Leistungsnachweise, Projekte, Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrgemeinschaft, Personal, QM, Verwaltung, Controlling, Kommunikation, Mein Zwilling, Entscheidungen, Abläufe, app du Mitarbeiter).
