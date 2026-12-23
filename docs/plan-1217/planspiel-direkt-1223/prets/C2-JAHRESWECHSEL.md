# C2-JAHRESWECHSEL : du 21.12.2026 au 15.01.2027

Branche `c2/jahreswechsel-1223`, base `reprise/c2-h96h-1223` (de1a6de72ff). Aucune migration, aucune clé neuve. Données inventées partout.

## Lot 1 : ordre des semaines, dates sans année (424db36173b)

| Défaut | Preuve | Correction |
|---|---|---|
| Matériel : « 02.01. » en KW 53 lu comme janvier 2026, mois clos → faux verrou | rouge sur la base | l'année la plus proche de la semaine affichée |
| Leistungsnachweise, Verbunden, Baustellen-Register, Vorschau, Speicher : KW 53 et KW 1 mal rangées | rouge sur la base | tri par date réelle (`nachWoche`) |
| Josan : « Dezember » ou « KW 53 » demandé en janvier → mauvaise année | rouge sur la base | la période la plus proche d'aujourd'hui |

Épreuve : `src/__tests__/jahreswechsel-1223/ordnung-ueber-neujahr.test.js`, 14 rouges sur 16 avant, 16 verts après (UTC et Berlin).

## Lots 2 et 3 : compte de congés, échéances (250ecf3908d) — À POSER AVANT LE 01.01.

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

### Épreuves jouées

Fichiers voisins des lots 1 et 2 : 679. Ceux du lot 3 : 208. En UTC et à Berlin, tout vert sauf `k713-1215`. Les bancs de source qui citaient les anciennes lignes ont été mis à jour dans les mêmes lots. La suite entière n'est pas jouée.

## Vu sans défaut

- Nuit du 31.12. au 01.01. : heures, nuit, férié (réglage de production), repos entre KW 53 et KW 1. Épreuve `nacht-ueber-neujahr.test.js`. Aucun calcul de paie touché.
- App ouverte au 28.12., 01.01. 00:30 et 04.01. : Lage, Wochenplan, Wochen-Übersicht (KW 52, 53, 1, 2), Wochenbilanz, Monat, Lohn-Monat, Urlaub, Stunden du Mitarbeiter.
- Fonctions du serveur lues : année ISO avec la semaine, dates de Berlin, jours fériés calculés pour 2027. Lecture seulement, pas jouées.
- Pas de mois en avant et en arrière (paie, Kraftstoff, Unterkunft, statistique), Excel du plan : lus, justes.
- Horloge avancée au 01.01.2027 00:30, 1 100 fichiers : 9 896 verts, 3 rouges, les trois bancs datés ci-dessous.

## À la réunion

- `src/modules/tagesbericht/__tests__/_patchStand.js` épingle l'empreinte d'App.jsx : la recalculer après chaque fusion qui touche App.jsx.
- Trois bancs datés de 2026 ont maintenant leur horloge fixée ; sinon ils deviennent rouges le 01.01.
- Rouge déjà là sur la base, pas de moi : `k713-1215` (`modell.js`, 54 lignes au lieu de 53).

## Pas encore fait

PDF ouverts pour de vrai, Planspiel à l'écran, clôture de décembre à l'écran, copie de semaine cliquée, numéros annuels à l'écran, tâches du serveur jouées autour de minuit. Horloge au 28.12., 31.12. 23:30 et 04.01. : en route.
