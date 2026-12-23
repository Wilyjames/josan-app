# C4-LOTS-VILLE : les lots de la ville ramenés

Branche `c4/lots-ville-1223` @ 8d6fa509011, posée sur h97a (`reprise/c2-h97-tete-1223` 029389d24a4). `seite/`, `host/` et `dauerlauf.js` ne sont pas touchés : deux patchs, plus bas.

## Déjà réunis ici : à ne pas refaire ailleurs

C2-NICHT-GELESEN, C2-PROFILE13 et K7 ont reçu ces lots en même temps. Ils sont dans cette branche :

| Lot | Réuni par |
|---|---|
| `c4/h96e-tete-1223`, qui contient `c4/direkt-maisons-1223` | 227eb8ae9dc (la part `host/` et `dauerlauf.js` est dans le patch de l'hôte) |
| `c4/direkt-profile-pannen-1223` | 81c0c15625a |
| `c4/fix-ville-verlassen-1222` | 4cf5c4edf37, puis f1e48fe66ba |
| `c4/fix-zurueck-zahl-1222` | 33a636a33f1 |

## Ce que la nouvelle page montre en plus (côté données seulement)

| Maison | Pièce | Ce qu'elle dit | Clé | Vient de |
|---|---|---|---|---|
| Finanzen | Weg des Geldes | une ligne par projet, six étapes : vereinbart, geplant, gebunden, erbracht, Abweichung, Bilanz | `planspiel:geldweg_1223` (**neuve, éteinte**), avec `planspiel:wirtschaft_1222` | wirtschaft-p2 (AU-4.2k) |
| Statistiker | Geplant und erreicht | constat, cause et effet mesuré séparés, avec le nombre de cas | la même | wirtschaft-p3 (AU-9.3) |
| Zwilling | Was eingetroffen ist | prévision du lundi contre la réalité, en minutes, par Baustelle et par Lage, 8 semaines | `planspiel:ville_prognose_1222` (absente : éteinte) | prognose-p1, p2 |
| Zwilling | Versprochen und gehalten | heures promises par une décision contre heures travaillées | la même | prognose-p3 (AU-1.6) |
| Zwilling | Entschieden | chaque Schicht décidée en sept étapes, chacune jugée par sa source | `planspiel:ville_passation_1222` (déjà allumée) | ville-passation (AU-8.7) |
| Geschäftsführung | Eilt, Zuständige fehlen | les tâches critiques d'une personne absente, droit à la direction | la même | ville-passation (AU-10.C11) |

Aussi : une Einspruchsfrist passée n'est plus comptée « in der Einspruchsfrist » (la nouvelle page avait le même défaut que l'ancienne ville) ; une maison dont une clé est tombée garde sa dernière valeur du jour avec son heure (h96e-tete).

Règles : montants seulement avec le droit aux montants ; aucune donnée de paie lue ; une lecture tombée s'écrit « Nicht gelesen. » ; ce qui est passé et mesuré ne gonfle pas le compteur « warten ». Code : `direkt/teile/raeumePlus.js`, `direkt/form/raeumePlus.js`.

## Défaut de la production corrigé ici (ancienne ville)

Quand on ouvrait l'ancienne ville une deuxième fois (retour d'un autre écran), les étiquettes de `ville-terrain` et de `ville-modi` s'appelaient l'une l'autre sans fin : « Maximum call stack size exceeded », la carte ne se dessinait plus et « Szenarien » se refermait. Les deux clés sont allumées en production. Corrigé dans `ville-terrain/karte.js` et `ville-modi/stadt.jsx`, sans clé ; test `chip-rund-1223.test.js`, rouge sans la correction.

## À faire par COORD2

1. **`prets/LOTS-VILLE-hote.patch`** (dauerlauf.js, host/antrieb.js, host/sagen.js, deux fichiers de tests) : la moitié « hôte » de h96e-tete. Sans lui, la maison dit bien ce qui manque, mais ne se relit pas d'elle-même pour une seule clé. Appliqué sur cette tête : 191 tests verts (les deux fichiers du patch et `planspielFassung/host`). `K11-ausfall-host.patch` touche aussi l'hôte : poser l'un après l'autre et regarder.
2. **`prets/LOTS-VILLE-seite-autopilot.patch`** : `seite/autopilot.js` écrit « Frist vorbei, noch nicht ausgeführt ». Sans lui, le compte est juste mais ce mot manque. Vérifié par la syntaxe seulement, pas vu dans une page construite.
3. Clé `planspiel:geldweg_1223` : **attend le oui du Chef** (« Weg des Geldes », « Geplant und erreicht »). Images dans `compte4/captures/lots-ville/`.
4. Clé `planspiel:ville_modi_netz_1223` : même attente, pour l'ancienne ville seulement.
5. Clé `planspiel:ville_prognose_1222` : à allumer pour voir les deux pièces de la prévision (Empfehlung: an).
6. Migration `20261222180700_autopilot_aussetzen_1222.sql` (son inverse est à côté) et clé `zwilling:aussetzen_1222`, éteinte : après deux erreurs de suite, l'action ne fait plus que proposer. Écrite, jamais posée.

7. Petit défaut de la page (`seite/`) : le titre des étapes est toujours « Weg der Stunde », même au-dessus d'étapes d'argent. Proposition : « Schritte ».

## À savoir avant de poser

- « Entschieden » et « Eilt, Zuständige fehlen » se voient dès la pose : `planspiel:ville_passation_1222` est déjà allumée. Pas de montant dans ces deux pièces.
- Aucun prix ni revenu d'une personne n'est lu ni montré : les montants sont par projet ou par Baustelle.
- Les réunions touchent aussi l'ancienne ville, sous les mêmes clés.

## Doutes, avec proposition

- **ville-modi** : la suite « en pause » est finie et réunie, derrière `planspiel:ville_modi_netz_1223` (éteinte). Elle ne sert que dans l'ancienne ville. La nouvelle page ne lit pas le lien « In der Stadt zeigen » ; le bouton n'y paraît donc pas. Proposition : si le Chef veut cet aller-retour, le porter dans `seite/`.
- **prognose-p3, besoins par service** : la nouvelle page a déjà les échéances par service dans « Vorschau » (`seite/teile/b10-voraus.js`). Pas porté une deuxième fois.
- **Einspruchsfrist** : le serveur ne rend que les cinq plus anciennes. Au-delà de cinq passées, le compte « in der Einspruchsfrist » reste trop haut.
- `h96e-tete`, `direkt-profile-pannen`, `fix-ville-verlassen`, `fix-zurueck-zahl` avaient été donnés à d'autres fenêtres ; ils étaient déjà réunis ici. À prendre d'ici, ou à comparer si une autre version existe.

## Preuves

- Bancs `planspielFassung` et `plan1222` : 2860 verts, 12 rouges, juste avant la dernière réunion de h97a. Rejoués après elle : tous verts. Quatre étaient de la charge ; les huit autres venaient de h97a, qui les a corrigés depuis.
- Bancs voisins sur la tête finale, fuseau de Berlin : 452 verts, 0 rouge (nouvelles pièces, modes, Terrain, Wirtschaft, clés, « Warum? », puls).
- Rouge de la tête, pas d'ici : `dossier-warum-1219` et `dossier-audit-3-1219` refusent un changement de `src/styles.js`, fichier identique ici et dans h97a.
- Bancs de l'ancienne ville (`host/`, `lesen/`), sur une tête plus ancienne : restait rouge `ablaeufe-v2-1216` ①②, rouge aussi en production.
- Fuseau de Berlin : 66 verts sur les fichiers des nouvelles pièces, du GED et du Dauerlauf.
- À l'écran : app construite sur cette tête, profil Geschäftsführung, 1440 et 390, données inventées, aucune requête dehors : 50 contrôles verts, 0 rouge, aucune erreur de page. Script : `scripts/planspiel-direkt-1223/raeume-plus.mjs`.
- À l'écran, ville-modi (ancienne ville, clé allumée) : `scripts/planspiel-ville-modi-1222/essai.mjs`, 72 contrôles verts à 1440 et 390 ; rejoué à 1440 sur la tête finale, 36 verts.
- Pas vu : les autres profils à l'écran, la page avec les deux patchs posés, le staging.
