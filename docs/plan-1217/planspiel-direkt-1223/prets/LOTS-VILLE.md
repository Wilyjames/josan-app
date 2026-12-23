# C4-LOTS-VILLE : les lots de la ville ramenés

Branche `c4/lots-ville-1223` @ 37dfadb1ed6, posée sur h97a (`reprise/c2-h97-tete-1223` 869b425a197). `seite/`, `host/` et `dauerlauf.js` ne sont pas touchés : deux patchs, plus bas.

## Ce que la nouvelle page montre en plus (côté données seulement)

| Maison | Pièce | Ce qu'elle dit | Clé | Vient de |
|---|---|---|---|---|
| Finanzen | Weg des Geldes | une ligne par projet, six étapes : vereinbart, geplant, gebunden, erbracht, Abweichung, Bilanz | `planspiel:wirtschaft_1222` (déjà allumée) | wirtschaft-p2 (AU-4.2k) |
| Statistiker | Geplant und erreicht | constat, cause et effet mesuré séparés, avec le nombre de cas | la même | wirtschaft-p3 (AU-9.3) |
| Zwilling | Was eingetroffen ist | prévision du lundi contre la réalité, en minutes, par Baustelle et par Lage, 8 semaines | `planspiel:ville_prognose_1222` (absente : éteinte) | prognose-p1, p2 |
| Zwilling | Versprochen und gehalten | heures promises par une décision contre heures travaillées | la même | prognose-p3 (AU-1.6) |
| Zwilling | Entschieden | chaque Schicht décidée en sept étapes, chacune jugée par sa source | `planspiel:ville_passation_1222` (déjà allumée) | ville-passation (AU-8.7) |
| Geschäftsführung | Eilt, Zuständige fehlen | les tâches critiques d'une personne absente, droit à la direction | la même | ville-passation (AU-10.C11) |

Aussi : une Einspruchsfrist passée n'est plus comptée « in der Einspruchsfrist » (la nouvelle page avait le même défaut que l'ancienne ville) ; une maison dont une clé est tombée garde sa dernière valeur du jour avec son heure (h96e-tete).

Règles : montants seulement avec le droit aux montants ; aucune donnée de paie lue ; une lecture tombée s'écrit « Nicht gelesen. » ; ce qui est passé et mesuré ne gonfle pas le compteur « warten ». Code : `direkt/teile/raeumePlus.js`, `direkt/form/raeumePlus.js`.

## À faire par COORD2

1. **`prets/LOTS-VILLE-hote.patch`** (dauerlauf.js, host/antrieb.js, host/sagen.js, deux fichiers de tests) : la moitié « hôte » de h96e-tete. Sans lui, la maison dit bien ce qui manque, mais ne se relit pas d'elle-même pour une seule clé. Appliqué sur cette tête : 191 tests verts (les deux fichiers du patch et `planspielFassung/host`). `K11-ausfall-host.patch` touche aussi l'hôte : poser l'un après l'autre et regarder.
2. **`prets/LOTS-VILLE-seite-autopilot.patch`** : `seite/autopilot.js` écrit « Frist vorbei, noch nicht ausgeführt ». Sans lui, le compte est juste mais ce mot manque. Vérifié par la syntaxe seulement, pas vu dans une page construite.
3. Clé `planspiel:ville_prognose_1222` : à allumer pour voir les deux pièces de la prévision (Empfehlung: an).
4. Migration `20261222180700_autopilot_aussetzen_1222.sql` (son inverse est à côté) et clé `zwilling:aussetzen_1222`, éteinte : après deux erreurs de suite, l'action ne fait plus que proposer. Écrite, jamais posée.

5. Petit défaut de la page (`seite/`) : le titre des étapes est toujours « Weg der Stunde », même au-dessus d'étapes d'argent. Proposition : « Schritte ».

## À savoir avant de poser

- Les pièces sous `wirtschaft_1222` et `ville_passation_1222` se voient dès la pose : ces clés sont déjà allumées. Les lots wirtschaft p2/p3 et prognose p1 portaient « ATTEND VALIDÉ » le 22.12. L'ordre du 23.12. (tout en production) est plus récent ; le Chef n'a pas encore vu ces pièces.
- Les réunions touchent aussi l'ancienne ville, sous les mêmes clés.

## Doutes, avec proposition

- **ville-modi** : le dernier commit (93f2fb09bd6) dit « EN PAUSE, attend la validation du Chef, essai pas terminé, ne pas livrer ». Le livrable d'avant, e712a25b82e, est en production. Pas réuni. Proposition : laisser, la nouvelle page a ses quatre modes. Si le Chef veut l'aller-retour avec le Wochenplan, l'écrire pour la nouvelle page.
- **prognose-p3, besoins par service** : la nouvelle page a déjà les échéances par service dans « Vorschau » (`seite/teile/b10-voraus.js`). Pas porté une deuxième fois.
- **Einspruchsfrist** : le serveur ne rend que les cinq plus anciennes. Au-delà de cinq passées, le compte « in der Einspruchsfrist » reste trop haut.
- `h96e-tete`, `direkt-profile-pannen`, `fix-ville-verlassen`, `fix-zurueck-zahl` avaient été donnés à d'autres fenêtres ; ils étaient déjà réunis ici. À prendre d'ici, ou à comparer si une autre version existe.

## Preuves

- Bancs (`planspielFassung`, `plan1222`, `messung`, `leitstand`) : 2961 verts, 13 rouges. Rejoués seuls : 5 passent (trop de charge), **8 restent rouges, les mêmes 8 sur h97a nue** : 7 dans `worker-profil.test.js` (« Cannot convert object to primitive value ») et 1 dans `kern-seite.test.js` (`css:v2_ueberschriften_1222` et `plansperre.haupt_1223` absentes de la liste). Ils viennent de la tête, pas d'ici, et sont à regarder par COORD2.
- Bancs de l'ancienne ville (`host/`, `lesen/`), sur une tête plus ancienne : restait rouge `ablaeufe-v2-1216` ①②, rouge aussi en production.
- Fuseau de Berlin : 66 verts sur les fichiers des nouvelles pièces, du GED et du Dauerlauf.
- À l'écran : app construite sur cette tête, profil Geschäftsführung, 1440 et 390, données inventées, aucune requête dehors : 50 contrôles verts, 0 rouge, aucune erreur de page. Script : `scripts/planspiel-direkt-1223/raeume-plus.mjs`.
- Pas vu : les autres profils à l'écran, la page avec les deux patchs posés, le staging.
