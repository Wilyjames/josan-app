# C4-LOTS-VILLE : les lots de la ville ramenés

**24.12. : la page et l'app d'aujourd'hui sont dans [LOTS-VILLE-SEITE.md](LOTS-VILLE-SEITE.md).** Ce qui suit est l'état d'avant.

**À prendre : `c4/lots-ville-h97b-1223` @ 96238e0e626.** Elle est posée droit sur `c2/h97b-rouges-1223` @ 2e084c327d2 : h97b contient déjà les lots d'avant (ed6c32b5d78) et la réparation des étiquettes ; il ne manquait que deux commits, « Ausgesetzt » et « Wieder selbst machen lassen ». `seite/` n'est pas touché : un patch, plus bas.

Attention, h98 seule (`reprise/c2-h98-1223` @ dd54a2380d2) ne contient pas les lots de la ville : ils arrivent avec h97b, que COORD2 pose par-dessus.

Pour mémoire : `c4/lots-ville-1223` @ 85cc62c11b4 est le même contenu sur la tête de K7 (`c4/h97-direkt-1223` @ 53a243044f3). Ne pas réunir les deux.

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
| Finanzen | Weg des Geldes | une ligne par projet, six étapes : vereinbart, geplant, gebunden, erbracht, Abweichung, Bilanz | `planspiel:wirtschaft_1222` (déjà allumée) | wirtschaft-p2 (AU-4.2k) |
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

1. `prets/LOTS-VILLE-hote.patch` : **ne plus poser**, K7 l’a réuni, et tout son code est dans h97b (vérifié ligne par ligne ; seules trois lignes de test y sont écrites autrement).
2. `prets/LOTS-VILLE-seite-autopilot.patch` : **déjà posé** par COORD2 (d86e76c2148). Rien à faire.
3. Clé `planspiel:ville_prognose_1222` : à allumer avec la pose (décision de COORD4, 23.12., 16:02 ; le Chef a dit de trancher).
4. `zwilling:aussetzen_1222` et la migration `20261222180700_autopilot_aussetzen_1222.sql` (inverse à côté) : **oui de COORD4** (23.12.). Dans l'ordre : la migration, cette branche, le patch `prets/LOTS-VILLE-seite-weiter.patch` (`autopilot.js`, `stopp-app.js`, `gesten.js` ; page à reconstruire), puis la clé. Après deux erreurs de suite, l'action ne fait plus que proposer. La nouvelle page montre alors une pièce « Ausgesetzt » dans la maison Zwilling (elle n'existe que s'il y a quelque chose), avec deux boutons : « Wieder selbst machen lassen » et « Zwilling-Steuerung öffnen ». Le premier passe par la porte du vrai Stopp : il faut aussi `planspiel:fassung_stopp_1223`, sinon seul le second se voit. L'app relit, pose la question, et n'écrit qu'au Ja. Aucun droit ne change : la même fonction du serveur, Geschäftsführung seule.
5. Clé `planspiel:ville_modi_netz_1223` : **oui de COORD4**, tant que l'ancienne ville existe. À allumer à la pose.
6. Téléphone, « Letzte Lesung vollständig » sous « Tour » : **réglé dans la page actuelle**. Pendant la première lecture, elle écrit « Live liest … » et non plus « Letzte Lesung » (`seite/teile/e1-direkt.js`). Rien à poser.
7. Petit défaut de la page (`seite/`) : le titre des étapes est toujours « Weg der Stunde », même au-dessus d'étapes d'argent. Proposition : « Schritte ».

## À savoir avant de poser

- Les quatre pièces « Weg des Geldes », « Geplant und erreicht », « Entschieden », « Eilt » se voient dès la pose, sans clé neuve : tranché par COORD4 le 23.12. à 16:02, le Chef ayant dit de trancher.
- Autres profils : « Was eingetroffen ist » pour tous ceux qui lisent le plan ; les pièces d'argent pour la direction seule ; « Versprochen » et « Entschieden » selon ce que le serveur laisse lire du Verlauf. Teamleiter et QM voient tout ; les autres lisent « Für dein Profil ist hier keine Entscheidung sichtbar. »
- Aucun prix ni revenu d'une personne n'est lu ni montré : les montants sont par projet ou par Baustelle.
- Les réunions touchent aussi l'ancienne ville, sous les mêmes clés.

## Doutes, avec proposition

- **ville-modi** : la suite « en pause » est finie et réunie, derrière `planspiel:ville_modi_netz_1223` (éteinte). Elle ne sert que dans l'ancienne ville. La nouvelle page ne lit pas le lien « In der Stadt zeigen » ; le bouton n'y paraît donc pas. Proposition : si le Chef veut cet aller-retour, le porter dans `seite/`.
- **prognose-p3, besoins par service** : la nouvelle page a déjà les échéances par service dans « Vorschau » (`seite/teile/b10-voraus.js`). Pas porté une deuxième fois.
- **Einspruchsfrist** : le serveur ne rend que les cinq plus anciennes. Au-delà de cinq passées, le compte « in der Einspruchsfrist » reste trop haut.
- `h96e-tete`, `direkt-profile-pannen`, `fix-ville-verlassen`, `fix-zurueck-zahl` avaient été donnés à d'autres fenêtres ; ils étaient déjà réunis ici. À prendre d'ici, ou à comparer si une autre version existe.

## Preuves

- Bancs sur la tête finale (`direkt`, Wirtschaft, Autopilot, modes, Terrain, Prognose, Passation, profils, clés) : 1416 verts, 3 rouges de charge, verts rejoués seuls. Juste avant, `planspielFassung` et `plan1222` entiers : aucun rouge d'ici.
- Rouge de la tête, pas d'ici : `dossier-warum-1219` et `dossier-audit-3-1219` refusent un changement de `src/styles.js`, fichier identique ici et dans h97a.
- Bancs de l'ancienne ville (`host/`, `lesen/`), sur une tête plus ancienne : restait rouge `ablaeufe-v2-1216` ①②, rouge aussi en production.
- Fuseau de Berlin : 66 verts sur les fichiers des nouvelles pièces, du GED et du Dauerlauf.
- À l'écran : app construite sur cette tête, profil Geschäftsführung, 1440 et 390, données inventées, aucune requête dehors : 50 contrôles verts, 0 rouge, aucune erreur de page. Refait avec la page du bus (patch de la page compris) et le patch de l'hôte : 50 verts.
- Les 14 autres profils du bureau, même montage, 1440 et 390 : tout vert. Pas de pièce d'argent, pas de montant dans les pièces neuves, rien de « nicht gelesen », rien ne déborde. Einsatzleitung et Lohn refaits sur la tête finale. Script : `scripts/planspiel-direkt-1223/raeume-plus.mjs`.
- À l'écran, ville-modi (ancienne ville, clé allumée) : `scripts/planspiel-ville-modi-1222/essai.mjs`, 72 contrôles verts à 1440 et 390 ; rejoué à 1440 sur la tête finale, 36 verts.
- `aussetzen` : banc du serveur sur tout l'arbre des migrations 8 verts (UTC et Berlin) ; dans l'app montée, ancienne ville, 1440 et 390, 22 verts (`scripts/planspiel-ville-autopilot-1222/aussetzen.mjs`).
- « Ausgesetzt » dans la nouvelle page, app montée, vraie migration, page du bus avec le patch, 1440 et 390 : `scripts/planspiel-direkt-1223/ausgesetzt.mjs`, 29 verts. Clé éteinte : rien n'est demandé au serveur, pas de pièce. Allumée : deux erreurs, l'arrêt, la carte, les deux boutons, la question, le Ja, le niveau rendu, la pièce qui part ; ensuite seules les erreurs neuves comptent. Images `wieder-selbst-*.jpg`.
- Sur 96238e0e626 : 1582 tests verts, 5 rouges de charge, verts rejoués seuls (110 sur 110). Pièces neuves : Geschäftsführung 50, Einsatzleitung 12, Lohn 12 contrôles verts. Ancienne ville, `aussetzen.mjs` : 22 verts (sur la tête d'avant).
- Trouvé en route et corrigé, ancienne ville aussi : si seul le journal est lu, on ne sait pas si l'action avait son propre niveau. On rend alors exactement celui d'avant, jamais plus.
- **Pas expliqué** : dans l'essai du Stopp (`stopp-live.mjs`), le passage « Administrator » a échoué 2 fois sur 7 avec ce patch, 0 fois sur 4 sans lui. Répété seul, 10 sur 10 des deux côtés ; le patch n'a pas de code sur ce passage. Sans doute un échange de cadre pendant l'essai. À regarder si RECETTE le revoit.
- Pas vu : le staging.
