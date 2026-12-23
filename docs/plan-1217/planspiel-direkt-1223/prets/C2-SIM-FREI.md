# C2-SIM-FREI — simulation libre et suite (23.12.2026)

Fenêtre C2-SIM-FREI, compte 2. Page : `seite/` (bus). App : branche `c2/sim-frei-1223`, base `reprise/c2-h96h-1223`.

| Point | État | Où | Test |
|---|---|---|---|
| L5 « Was wäre wenn? » | fait | `wenn-welt.js` (la semaine changée, une seule fois), `rechner.js`, `was-waere.js`, `stil-was-waere.css` | `abnahme/test-25-was-waere.mjs` : 0/2 avant, 39/39 après (1440, 390, 360 ; page directe 1440 et 390) |
| L6 « Als Projekt vorbereiten » | fait, clé éteinte | page `projekt-vor.js` ; app `src/modules/planspielFassung/projekt/` | `abnahme/test-26-projekt.mjs` 9/9 (PS_DIREKT) ; app `projekt-1223.test.js` |
| L1b, L11, L17 | à faire | | |

## Décisions

1. **Une annonce change la copie de la semaine à UN endroit** (`WENNWELT.anwenden`, appelé par `weltVon`). Fall, bester Plan, Ziel, Halt, Kosten et Vorschau
   lisent tous cette copie : le même cas donne le même nombre partout. `kern.js` n'est pas touché.
2. **Les nombres de la tafel sont ceux de `STUNDEN.rechne`** (comme « Der beste Plan ») : à partir de maintenant, véhicule compris, après le trajet.
   L'ancien compte (semaine entière) donnait un autre nombre pour le même cas ; il n'est montré nulle part ici.
3. **Ce qui a commencé finit** : rien de déjà en cours ne change, comme dans le moteur.
4. **Après dimanche** : la page ne lit pas d'autre semaine. Ces jours disent « Noch zu bestätigen », jamais une équipe inventée.
5. **Nouveau lieu** : trajet inconnu → les heures « warten auf eine Fahrzeit », ni sauvées ni perdues.
6. **Leistungsnachweis kommt nicht** : ne change aucune Schicht, seulement le chemin de l'argent (L11).
7. **Un plan calculé sur une semaine inventée ne part jamais dans l'app** : « In der App übernehmen » disparaît tant qu'une annonce libre est posée
   (`INAPP.geht`). Le seul chemin est « Als Projekt vorbereiten », où un humain appuie sur « Anlegen ».
8. **L6 : ni nom de personne, ni prix** dans le message. Clé `planspiel:fassung_projekt_1223`, éteinte ; dépend de `zwilling:q6_konzept_1213`.
9. **`bauen.py`** laisse dehors un `zusatz-vorab.json` plus vieux que le moteur (il avertissait seulement). Avec l'exemplaire inventé, la page montrait
   « 0 Std. offen » et test-04 tombait. L'app n'est pas touchée : son `Z_vorab` est vide.

## Rouge avant moi, rouge après (même exemplaire, pas touché)

test-06 et test-13 (arrêt), test-07 77/78, test-09 68/71, test-10 57/60, test-15 51/54, test-20 49/50, test-21 14/16, test-23 11/15, test-24 (chemin manquant).
Les mêmes nombres sur le bus sans mes changements ; test-04 est passé au vert. (test-12 : fichier de calcul absent de l'exemplaire, non comparé.)
