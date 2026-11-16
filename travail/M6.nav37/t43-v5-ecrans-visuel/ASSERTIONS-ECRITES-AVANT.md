# V5.a — ce que je prédis AVANT d'avoir lu une seule mesure

Écrit à 14:55Z, pendant la passe 1, avant toute lecture de `p1.json`.
Règle que je m'applique : une assertion fausse se garde et s'écrit fausse. On ne retire rien.

## Ce qui est établi AVANT les captures (et qui n'est pas une prédiction)

**Atteignabilité des 165 clés** (`v5-cles-lecteurs.txt`, lu dans l'arbre `4672bbf22b`) :

| classe | nombre | ce que la grille peut en dire |
|---|---|---|
| lecteur littéral dans `src/` hors bancs | **148** | observable à l'écran, en principe |
| **clé serveur seule** : 16 migrations SQL + 1 edge (`supabase/functions/notify/index.ts`) | **17** | **non observable** sur une capture locale, par construction |
| introuvable | **0** | — |

Donc, quel que soit le résultat, je n'écrirai pas « 0 défaut sur les 165 clés ». Au mieux :
« 0 écart nommé sur les 148 clés à lecteur client ; les 17 autres non observables, cause :
clé serveur (migration ou edge), aucun lecteur dans le paquet mesuré. »
Les 17 : `app_state.datei_waise_eng`, `app_state.fileindex_dispo_eng`, `backfill:nur_leere`,
`d8:buero_zeilen`, `d8:ohne_zuweisungen`, `d8:zuweisungen_zu`, `datei:eigene_mit_rolle`,
`konto.eine_fiche_ein_konto`, `ma:schichten_nur_versendet`, `ma:wa_ohne_verbergen`,
`notation:dispo_ohne_stellungnahme`, `notation:dispo_zusammenfassung`, `notify:id_stabil`,
`plan:sicht_pro_zelle`, `planung:nur_schreiben_plan`, `waechter:glocke_nur_mit_recht`,
`waechter:glocken_recht`.

## Les assertions

| n° | ce que je prédis | pourquoi |
|---|---|---|
| **A1** | aucun banc ne rend `fehler`, et aucun ne voit `nVisibles` s'effondrer : la vague ne décroche aucun écran | les 165 sont des interrupteurs de fonction, pas des changements de coque |
| **A2** | `seiteUeber` reste **0** sur les 23 bancs, deux moitiés, deux largeurs | V1.a n'a trouvé aucun débordement horizontal sous 26 clés, et V5 n'ajoute pas de conteneur global |
| **A3** | l'écart de l'essai sur Durchführung (**−2 éléments, +1 bouton**, aux deux largeurs) se reproduit en passe 1 ET en passe 2 à l'ordre inversé | s'il change de signe ou disparaît quand l'ordre s'inverse, c'était la position de la capture — l'artefact que B3 m'a appris |
| **A4** | `texteMd5` est de nouveau le champ de bruit dominant, et seulement sur les écrans qui portent une horloge | c'est ce que V2.a a mesuré, 24/24 sous AUS |
| **A5** | les écrans mitarbeiter bougent | `ma:heute_karte`, `ma:meine_dokumente`, `ma:meine_meldungen`, `perf:ma_heute_wartet` sont dans les 165 et ont des lecteurs client |
| **A6** | un `nDehors` non nul n'est **pas** en soi un défaut de V5 : l'essai en montre 13 sous AUS à 390 sur Durchführung | seul un **écart** compte, jamais une valeur absolue |
| **A7** | au moins une des deux clés de mise en page `ui:responsive_gesamt` / `ui:fehlerzustand` produit un changement visible à 390 | ce sont les deux seules clés `ui:` de la vague qui touchent la largeur |

**A7 est celle que j'attends le plus volontiers fausse** : je la pose parce que ces deux noms
sonnent comme de la mise en page, et un nom n'est pas une preuve. Si la grille ne montre aucun
écart de mise en page à 390, je l'écrirai réfutée, comme j'ai écrit réfutée mon idée que les
champs des Ampel-Schwellen n'avaient pas de nom accessible.

## Ce que cette grille ne dira pas

- **aucune cause clé par clé** : 165 clés, et sur 26 la bissection m'avait pris quatre runs ;
- **rien sur le bornage des droits** : une capture ne prouve pas qui a le droit de lire quoi — le
  Datencenter m'a déjà pris cette leçon, le bornage s'atteste côté données, pas à l'écran ;
- **rien sur les 17 clés serveur**, voir plus haut ;
- **rien sur la prod** : build local, sans clés `VITE_SUPABASE_*`, je n'ouvre ni staging ni prod.
