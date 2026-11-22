# `perf:ma_katalog_marke_sofort` — les chaînes de documents du Mitarbeiter ne se relisent plus deux fois par chargement

* **Clé CLIENT.** Fiche seule (comme les autres clés `perf:`). **Aucune migration** : les portes existent (20261111106000).
* **AUS par défaut** = le comportement d'aujourd'hui, au bit près : la première lecture passe par les portes d'avant.
* Lot lenteur-1118 (M3.lent, 18.11.2026), ordre du propriétaire.
* Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`), dans `src/lib/dokument/maKatalogSeit.js` (`sofortHolen`).

## Ce qui se passait
Mesure prod (M6, pg_stat_statements) : `dokumente_ketten_der_ids` = 1 974 ms en moyenne, max 7 954 ms.
La première lecture d'un compte passe par `dokumente_wahlkoepfe_lesen` / `dokumente_ma_koepfe_lesen`, qui ne rendent pas de
marque ; les chaînes lues ne sont donc pas gardées. La deuxième lecture reçoit sa première marque et RELIT les chaînes.
Deux fois ~2 s à chaque chargement de l'app (Heute du Mitarbeiter, vue empruntée par l'admin).

## Allumée ("an")
La première lecture sans lecture anticipée appelle tout de suite `dokumente_wahlkoepfe_seit(null)` puis, ligne cachée,
`dokumente_ma_koepfe_seit(null)` : la même réponse que les portes d'avant, plus la marque. Les chaînes lues à ce passage sont
gardées aux mêmes conditions qu'aujourd'hui au passage suivant (marque ET racines identiques, version et heure confirmées
par le serveur, qui revérifie le droit à chaque appel). Rien n'est gardé de plus : seulement un passage plus tôt.

## Ce qui ne change pas
* la lecture anticipée du démarrage (`kopfVorlesen`) : elle garde la porte d'avant ;
* porte absente, erreur, réponse sans liste : les portes d'avant, mot pour mot ;
* un autre compte ne reçoit rien ; d'autres racines à marque égale relisent les chaînes (le droit suit le plan).

## Retour en arrière
Retirer la valeur : la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/__tests__/lenteur-1118/ma-katalog-marke-sofort.test.js` (9 cas). Le banc d'origine
`src/__tests__/lot-f-lesen-1111/ma-katalog-seit.test.js` reste vert, clé éteinte.
