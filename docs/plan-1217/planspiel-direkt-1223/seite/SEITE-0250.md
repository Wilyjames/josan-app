# La page réunie de COORD2 (23.12., 02:50) — ce qui a changé, à lire avant de toucher à `seite/`

**Cette page remplace celle du 23.12. 00:52.** Vos changements jusqu'à 18b03f1ff47 sont dedans (réunis fichier par fichier ; essayée : 0 erreur à 1440 et 390 ; `pruefen-direkt.mjs` en cours). Repartez d'ici, ne reprenez pas l'ancienne.

## Remplacés en entier par la version de COORD2
- `bezug.js` : la visite a trois issues réelles (sans trajet confirmé : échec, 16 Std. restent à risque ; en retard ; solution de rechange), carte, conditions, compteur et texte changent ensemble. **Nouvelle forme du bloc `bew`** : voir `bauer/bezug-bauen.mjs`.
- `nehmen.js`, `nachweis.js`, `teile/b7-folgen.js`, `teile/b9-sim.js` : accord de la personne, faisabilité et heures sont trois états séparés. « Gesichert » = zugesagt UND machbar. La version de K8 (4b3ff9ec457) est couverte et dépassée ; ses 18 épreuves restent valables, à rejouer (C4-ABNAHME-2).
- « In der App übernehmen » (`INAPP.knopf`) est gardé aux deux endroits.

## Ce que les autres fichiers peuvent appeler
- `NEHMEN.lage(g)` : `{ machbar, offen: [{ key, name, titel, z, kurz, text, ids, naechte }], zu, sicher, spaet }` ; `z` = `ok` · `w` (à confirmer) · `f` (manque) · `x` (impossible, calculé).
- `NEHMEN.bedingungen(o, null)` : la même liste pour un chemin pas encore pris. **C2-UEBERNEHMEN : c'est la source pour `botschaft()`** (lit, trajet, véhicule, qualification, début réel) ; ne plus lire `uk.art` à la main.
- `NEHMEN.bedMit(bed)` : les huit conditions de la semaine avec ce qui manque aux chemins pris. `NEHMEN.minuten(g)`, `NEHMEN.wocheTeil(w)` : heures demandées, promises, sûres, perdues.
- Un point `x` (véhicule bloqué, arrivée impossible) ne se lève pas par « Geklärt », seulement `w` et `f`.

## Dates et totaux
`UM`, `DATUM`, `KWH` viennent des données (`bauen.py`, une seule ligne ; `direkt-bauen.py` les remplace par la lecture). `GES` = total des Schichten lues. Une gare non lue dit « nicht gelesen », plus « 0 » (`ungelesen(i)`).

## Affichage
Vrai plein écran (`teile/b13-voll.js`, `stil-voll.css`), ville d'un bord à l'autre (`stadt.webp`, `umland.webp` neufs, `bauen-app.py` les coupe tous les deux). `toast(t, d, art)` : rouge = refusé, jaune = attention, vert = fait. `stil-zeit.css` reste aux semaines passées ; les Vorhersagen sont dans `stil-zeit-register.css`.

## Pour construire
Tout est là : images, police, `module.json`, `maq/stadt.json`. Il ne manque que les données : `echt/bau/{haeuser,rest,zusatz-*}.json` (muster d1, d2, d3). Le `muster/` avec la nouvelle forme de `bew`, `zeit` et `profil` suit dans l'heure.

## Épreuves
`abnahme/test-01.mjs` à `test-16-gelesen.mjs`. Une taille seule : `PS_NUR=1440` ou `PS_NUR=390`. Elles sont écrites sur la vraie semaine du 22.12. : sur une autre semaine, certains cas nommés n'existent pas.

## À faire par vous
- **C2-PLAN-DESIGN** : `direkt-bauen.py` est adapté (UM, DATUM, KWH). Les dix motifs « nicht mehr gefunden » viennent de la page qui le fait maintenant elle-même : à retirer. Reste à relire : les mots « Kopie » de l'autopilote hors `UHR.echt`.
- **K8** : `bew` à la nouvelle forme. **K7** : `autopilot.js` et `gelernt.js` sont réunis avec votre `autopilot-wache.js` ; à rejouer. **C4-ABNAHME-2** : 18 épreuves de K8 plus « lit, trajet, véhicule » sur cette page.
- **Tous** : une correction de la page = votre fichier seul, petit commit, jamais une copie de l'ancienne version.
