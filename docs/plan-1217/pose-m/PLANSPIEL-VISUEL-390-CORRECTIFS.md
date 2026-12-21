# Planspiel · correctifs de l'audit visuel + A62 — PLANSPIEL-3, 19.12.2026

Branche `reprise/planspiel3-visuel-1219`. Base : prod `cff1236f3d`, puis fusions (sans force) de la prod `c9992ec3b3` (« Wenn? » de PLANSPIEL-2), `d6362d262f` et `a6dfc5b801`.
Rapport d'origine : [PLANSPIEL-VISUEL-390.md](PLANSPIEL-VISUEL-390.md). Mesure après correctifs : [PLANSPIEL-VISUEL-390-NACH.md](PLANSPIEL-VISUEL-390-NACH.md) (même script, clé texte AN).

## Ce qui change

### FORME : sans clé (ordre COORD 01:57)

Toutes les règles CSS sont sous `.pl.pl-in-app`, placées avant le bloc DESIGN PREMIUM 1218. La maquette hors app ne change pas.

| Défaut (rapport) | Correctif | Fichier |
|---|---|---|
| ③ onglets de fiche sur deux rangées au téléphone | 4 colonnes égales ; le libellé passe à la ligne dans son onglet | plan-app.css |
| ② sous-titres des gares hors de la pastille | une gare sans nom (vue lointaine, serrée) n'a plus de lignes | p1b-app.js `chip()` |
| ② étiquettes qui se touchent | marge `LUFT` de 3 entre deux étiquettes | p3-karte.js `entzerren()` |
| ④ contraste O5 (2,4–2,9:1) | gris `#665e50` et or foncé `#735716` sur la crème (≥ 4,5:1) | Einstellen.jsx |
| ④ débordements de 6 à 9 px dans O5 | le nom passe à la ligne ; « Schloss » et la valeur ne se tassent plus | Einstellen.jsx |
| ⑥ cibles < 44 px | × · i · − / + · glissière · choix de la Stufe : 2,75rem | plan-app.css |
| ⑦ sur-titres de 11 px | `max(var(--fs-xs), .75rem)` | plan-app.css |
| ⑦ légende « Zeichen » | colonne `minmax(0,1fr)`, le texte passe à la ligne | plan-app.css |
| ⑧ ville réduite à une bande | panneau à 52 % au téléphone, au lieu des 70 % de la porte | plan-app.css |

### TEXTE : sous la clé `fix:planspiel_texte_1219` (AUS = la ville d'avant)

La clé est lue dans la carte `read_from` que l'hôte lit déjà (`PL_APP._q.karte`). Aucune ligne n'est ajoutée dans host/schalter.js, dans design.js ni dans un fichier épinglé.

- ① un complément identique au titre n'est plus répété (« Arbeitsunfall · Arbeitsunfall ») ;
- ① les lignes en double n'apparaissent qu'une fois (Überblick, Läuft) ;
- ⑤ « keins / keine » devient « nicht gelesen » (Mein Platz) ;
- ④ noms internes dans Einstellen (« MA1 · … », « Regel 10 · … », « mitarbeitergespraech ») : le code d'un Ablauf ou d'un Signal prend son nom allemand LU (`lesen.ablaeufe` / `lesen.signale`) ; sans nom lu, la ligne est masquée ;
- ④ « Hier gestellt · 449 » devient « 449 Einstellungen an diesem Element ».

### A62 : le clic tombait sur le voisin (TERRAIN)

**Cause, reproduite sur la prod.** Les maisons de la ville sont dessinées sur le canvas, sous le SVG ; un clic sur une maison ouvre son élément ou son intérieur. Par-dessus, la zone de clic transparente d'un lieu voisin (un rectangle autour du prisme), son anneau ou son halo prenait le clic.

**Correctif (forme, sans clé).**
- Dans l'app, le corps **peint** d'un lieu prend le clic : ce qu'on voit est ce qu'on ouvre.
- Les anneaux, ombres, halos pâles, tiges d'étiquette et la zone `.treffer` laissent passer le clic.
- Dans le vide, la maison passe d'abord ; ensuite seulement, le repli sur la plus petite zone `.treffer`, devenue le polygone du prisme.

Mesures (`scripts/planspiel-1219/klick-1219.mjs`, chefin, carte prod) :

| | prod a6dfc5b801 / c9992ec3b3 | après |
|---|---|---|
| maisons au toit visible dont le clic est **volé** par un lieu, 390 | **44 / 837** (Regler 17, Fenster der App 7, …) | **0 / 837** |
| idem, 1280 | **50 / 1777** | **0 / 1777** |
| tous les points peints des lieux qui touchent un voisin, 390 / 1280 | 0 / 0 | 0 / 0 |
| vrai clic souris sur chaque lieu, 390 / 1280 | 47/47 · 47/47 | 48/48 · 48/48 |

### Autre

`src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` : la règle « skipped = rouge » s'applique. Le `it.skip` « connu-limité » devient un test qui vérifie sa raison : les 9 évasions nommées (H01 … P01) passent encore. La liste est `CONNU_OFFEN`.
