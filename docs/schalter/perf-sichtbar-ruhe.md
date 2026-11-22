# `perf:sichtbar_ruhe` — revenir sur la fenêtre de l'app ne relance plus la salve des tables à chaque fois

* **Clé CLIENT**, lue par `schalterAn()` dans `src/lib/versionsTout.js`. Fiche seule (comme les autres clés `perf:`).
* **AUS par défaut** = le comportement d'aujourd'hui : chaque retour au premier plan invalide toutes les racines des tables.
* Lot lenteur-1118 (M3.lent, 18.11.2026), ordre du propriétaire (« d'un onglet à un autre, d'une fenêtre à une autre »).

## Ce qui se passait
Les requêtes qui lisent les TABLES n'ont pas de temps réel : le filet les relit toutes les 2 minutes, et CHAQUE retour au
premier plan (`visibilitychange`) les relit aussi — même après deux secondes dans un autre onglet, une autre fenêtre,
l'appareil photo ou le sélecteur de fichiers. Mesuré au banc (boot-bank, master, écran Lage, 120 MA, carte prod 948 clés) : un tour = 21 requêtes en 6 vagues
enchaînées (1,5 s à 100 ms l'aller-retour), sur les 6 connexions du navigateur que le clic suivant attend.
(Première mesure, carte du banc sans `chat:bilanz = server` : 42 requêtes dont 22 × `kv_tabellen_lesen` — chiffre corrigé.)

## Allumée ("an")
Un retour au premier plan moins de 60 secondes après la dernière invalidation des racines ne les réinvalide pas.
Les données des tables ne sont alors jamais plus vieilles qu'elles ne le sont déjà pour un poste resté visible (2 minutes).

## Ce qui ne change pas
* le relevé des versions d'`app_state` part à chaque retour : une clé changée ailleurs est relue tout de suite ;
* le filet de 2 minutes, le premier tour, le tour complet des 30 minutes ;
* le chat et la cloche gardent leur propre rythme (`refetchInterval`).

## Retour en arrière
Retirer la valeur : la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/__tests__/lenteur-1118/sichtbar-ruhe.test.js` (7 cas). Les bancs de `versionsTout` existants restent verts, clé éteinte.
