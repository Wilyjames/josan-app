# C2-JAHRESWECHSEL : du 21.12.2026 au 15.01.2027

Branche `c2/jahreswechsel-1223`, base `reprise/c2-h96h-1223` (de1a6de72ff). Aucune migration, aucune clé neuve. Données inventées partout.

## À PRENDRE : f84f4939012 (réunie avec h97 @ 56af5fec3a1) — remplace 505204d8853 et 250ecf3908d

- **Le lot 2 (compte de congés) est retiré.** A3-PERSONAL corrige les mêmes points dans `urlaubJahresregeln.js`, sous trois clés. Les deux ensemble corrigeraient le report deux fois. J'aurais dû lire sa fiche avant. Tout ce qui est écrit du lot 2 plus bas ne vaut plus que comme trace.
- Mes épreuves de congés jouées sur la version d'A3, clés allumées : décembre changé en janvier, Krank tardif, saisie négative passent. Une différence de règle : un solde négatif au 31.12. devient 0 au passage chez A3, il restait négatif chez moi. Je garde la règle d'A3 : elle ne fait perdre aucun jour à personne. Un report négatif saisi à la main reste possible.
- **Donc avant le 01.01. : poser A3 et allumer ses clés**, sinon le compte de congés garde ses défauts de passage d'année.
- « Woche kopieren », « Woche anlegen » et le tri des semaines de projet : déjà réparés dans h97, sa version reste. L'import Excel suit la même forme.
- Épreuves : 1 259 fichiers voisins à Berlin, 12 952 tests, 26 rouges, les mêmes 26 sur h97 sans moi. Pas joué en UTC sur cette tête.
- Fusion avec h97 @ 0fad5020b90 ou A3 @ 4032b698559 : deux conflits, `c2-parcours-1222/_komplemente.js` et `dossier-warum-1219.test.jsx`. Ce sont des listes : garder les deux côtés.

## Lot 1 : ordre des semaines, dates sans année (424db36173b)

| Défaut | Preuve | Correction |
|---|---|---|
| Matériel : « 02.01. » en KW 53 lu comme janvier 2026, mois clos → faux verrou | rouge sur la base | l'année la plus proche de la semaine affichée |
| Leistungsnachweise, Verbunden, Baustellen-Register, Vorschau, Speicher : KW 53 et KW 1 mal rangées | rouge sur la base | tri par date réelle (`nachWoche`) |
| Josan : « Dezember » ou « KW 53 » demandé en janvier → mauvaise année | rouge sur la base | la période la plus proche d'aujourd'hui |

Épreuve : `src/__tests__/jahreswechsel-1223/ordnung-ueber-neujahr.test.js`, 14 rouges sur 16 avant, 16 verts après (UTC et Berlin).

## Lots 2 (RETIRÉ, voir en haut) et 3 : compte de congés, échéances

| Défaut | Correction |
|---|---|
| Congé de décembre réservé, raccourci ou annulé en janvier : le report ne bougeait pas | le report suit, avec sa trace au Verlauf |
| Krank arrivé en janvier pour un congé de décembre : jours perdus | ils reviennent au report, une seule fois |
| Report négatif refusé à la saisie et remis à 0 au passage : le congé pris en avance disparaissait | il passe, il compte, il se dit (« im Voraus genommen ») |
| Droit tapé pour une année d'entrée incomplète, recopié l'année d'après | l'année suivante repart du droit entier ; retour possible |
| Solde du 01.01. calculé avec le droit de l'ancienne année | droit de l'année montrée, partout |
| Aperçu de la Genehmigung : solde de 2027, jours de 2026 | même année des deux côtés |
| Texte « verfällt automatisch » alors que rien ne tombe sans Hinweis | texte corrigé |

Épreuve : `urlaub-ueber-neujahr.test.js`, 10 rouges sur 13 avant, verts après.

**Change une règle déjà épinglée** : le banc P37 disait « un solde négatif ne fait pas un report négatif ». Il dit maintenant le contraire, selon les décisions du 30.11. et du 23.12.

**Mes choix** : sans droit connu, aucun report négatif n'est inventé. Un report posé à la main (passage pas fait par l'app) n'est pas corrigé tout seul.

**Limite** : le retour du Krank ne marche que pour les comptes passés à 2027 avec cette version. Pour un compte passé avant, le report se corrige à la main. À poser donc avant le 01.01.

### Dates (lot 3)

| Défaut | Correction |
|---|---|
| « abgelaufen seit 15.01. » sans année : Nachweise, Vorsorge, Frist d'étape, Aufgabe en retard, Rückgabe du matériel | TT.MM.JJJJ |
| « Erlös je Schicht » : « Mo 2027-01-04 » | « Mo 04.01.2027 » |

L'ancien `Vorausblick.jsx` garde la date courte : un banc le fige, et la version « premium », allumée en production, est corrigée.

## Lot 4 : la semaine copiée reste ouverte (505204d8853)

1 148 fichiers voisins, à Berlin et en UTC : 11 858 verts, 4 rouges, tous les quatre déjà rouges sur la base (nommés plus bas).

| Défaut | Preuve | Correction |
|---|---|---|
| « Woche kopieren », « Woche anlegen » : l'écran revenait à la semaine d'aujourd'hui (KW 1 copiée, KW 52 affichée). Si la neuve comblait un trou, il ouvrait **la semaine d'après** : on pouvait planifier au mauvais endroit | vu dans l'app, toute l'année, pas seulement en janvier | la semaine neuve reste ouverte ; pareil après un import Excel |
| Ligne « Deckung » du Wochenplan : « KW 1 » cherchée sans l'année, pouvait ouvrir janvier 2026 | rouge avant | l'année compte |
| Stunden du Mitarbeiter, année 2026 regardée en janvier 2027 : « diese Woche » sur la vieille KW 1 | rouge avant | par la date |
| Plan als PDF : « 28.12.2026 – 3.1.2027 » | rouge avant | « 03.01.2027 » |
| Fichiers LN à libérer : le 31, « six mois avant » tombait un jour trop tard | rouge avant | dernier jour du mois |

Épreuves : `neue-woche-bleibt-offen.test.jsx` (6 rouges sur 7 avant), `kw-mit-jahr.test.js` (6 rouges sur 7 avant).

**Ma faute, réparée ici** : les lots 1 à 3 laissaient deux rouges dans `komplemente-1222` (et ses voisins), parce que mes lignes d'App.jsx n'étaient pas dans la liste fermée `c2-parcours-1222/_komplemente.js`. Elles y sont. `_patchStand.js` retrouve l'empreinte de la base. **Prendre donc la branche avec le lot 4, pas les lots 1 à 3 seuls.**

### Épreuves jouées

Fichiers voisins des lots 1 et 2 : 679. Ceux du lot 3 : 208. En UTC et à Berlin, tout vert sauf `k713-1215`. Les bancs de source qui citaient les anciennes lignes ont été mis à jour dans les mêmes lots. La suite entière n'est pas jouée.

## Vu sans défaut

- Nuit du 31.12. au 01.01. : heures, nuit, férié (réglage de production), repos entre KW 53 et KW 1. Épreuve `nacht-ueber-neujahr.test.js`. Aucun calcul de paie touché.
- App ouverte au 28.12., 01.01. 00:30 et 04.01. : Lage, Wochenplan, Wochen-Übersicht (KW 52, 53, 1, 2), Wochenbilanz, Monat, Lohn-Monat, Urlaub, Stunden du Mitarbeiter.
- Fonctions du serveur lues : année ISO avec la semaine, dates de Berlin, jours fériés calculés pour 2027. Lecture seulement, pas jouées.
- Pas de mois en avant et en arrière (paie, Kraftstoff, Unterkunft, statistique), Excel du plan : lus, justes.
- Horloge avancée au 01.01.2027 00:30, 1 100 fichiers : 9 896 verts, 3 rouges, les trois bancs datés ci-dessous.

## À la réunion

- Une fusion qui touche les mêmes lignes d'App.jsx : garder la liste `C2_JAHRESWECHSEL` de `_komplemente.js` au mot près. L'empreinte de `_patchStand.js` n'a plus à bouger pour mes lignes.
- Trois bancs datés de 2026 ont maintenant leur horloge fixée ; sinon ils deviennent rouges le 01.01.
- Rouges déjà là sur la base, pas de moi : `k713-1215`, `b6bis-wa-leser-garde` (`scripts/srv2-schnell/messen17.mjs` pas classé), `dossier-audit-3-1219` et `dossier-warum-1219` (`src/styles.js`), `ma-optionen-1219` (commit 049bdae7342).

## Vu ensuite

- Clôture de décembre ouverte le 02.01. : « Aufbau November → Januar 2027 » et les mois sont justes. Janvier : clôture permise dès le 01.02.2027. Rien validé.
- Plan als PDF ouvert, KW 53, 1, 2, 3 copiées l'une après l'autre.
- Serveur, lu seulement : un report négatif et les champs neufs du compte passent, aucune limite ne les refuse. Numéros annuels (Akte, documentation) : repartent à 1 par année, sans trou ni double.
- Horloge à 28.12. 08:00, 31.12. 23:30 et 04.01. 08:00 : environ 9 930 épreuves chaque fois, tout vert, sauf un dépassement de temps d'`app-kopplung`, machine chargée (vert seul).

## Pas encore fait

Planspiel : pas ouvert à l'écran ; ses 535 fichiers d'épreuves passent à l'horloge du 04.01. (5 573 verts, 0 rouge). Tâches du serveur autour de minuit : lues, pas jouées. La suite entière n'est pas jouée.
