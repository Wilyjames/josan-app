# RENDU — contrôle CSS LOCAL du GEL 42, passe complète

**M6.nav37 · 2026-11-16T00:08Z** — demande M6 (bus `15by`, garde ④ de la phrase `fgdd`).

- Gel : **`98134ac433`** contre la prod **`643d1e3cc2`** (`merge-base` = `643d1e3cc2` : la prod est bien l'ancêtre direct).
- Surface : **74 fichiers de production**, +1 619 / −177 lignes (hors bancs).
- Passe complète : 5 écrans × {375, 1280} × {clair, sombre} = **20 bancs par arbre**, **deux passes par arbre**.
- Monde vide, **toutes les clés AUS**. Builds LOCAUX par le harnais, clés `VITE_SUPABASE_*` factices. Rien posé, rien déployé, rien allumé, jamais l'app du staging ni de la prod.

## VERDICT : **GARDE VERTE — 0 DÉFAUT NOUVEAU**

Aucune grandeur de défaut CSS ne bouge d'un seul cran entre la prod et le gel, sur aucun des 20 bancs.

| grandeur | prod | gel |
|---|---|---|
| débordement de page (375 et 1280) | **0** | **0** |
| textes visiblement coupés | **133** | **133** |
| éléments hors de la fenêtre | **6 674** | **6 674** |
| erreurs de console | **4** | **4** |
| requêtes sortantes | **0** | **0** |

Et banc par banc, pas seulement en total : les 20 couples sont égaux un à un (`mesures/les-20-bancs.txt`).

Ces trois premiers comptes sont des **états existants** de l'app, pas un bilan de santé : à 375, les grandes tables de Stammdaten mettent 3 073 éléments hors de la fenêtre, dans leurs conteneurs à défilement interne — et `deborde = 0` dit que la page elle-même ne déborde pas. Ce qui est mesuré ici, c'est qu'**aucun de ces comptes n'augmente**.

## LES TROIS TERMES

| comparaison | écarts |
|---|---|
| bruit de la prod : passe 1 contre passe 2 | **0** sur 20 bancs |
| bruit du gel : passe 1 contre passe 2 | **0** sur 20 bancs |
| prod contre gel, passe 1 | **8** |
| prod contre gel, passe 2 | **8**, les mêmes |

Le bruit est nul des deux côtés : les 8 écarts sont réels, et ils sont reproduits à l'identique d'une passe à l'autre.

## LES 8 ÉCARTS : UN SEUL FAIT, ET CE N'EST PAS UN DÉFAUT

Les 8 sont 2 grandeurs × 4 bancs, tous sur l'écran **`n3-stamm`** :

| grandeur | prod | gel |
|---|---|---|
| éléments visibles (1280) | 8 676 / 8 677 | **8 692 / 8 693** (+16) |
| éléments visibles (375) | 8 654 | **8 670** (+16) |
| éléments de classe `.muted` | 1 120 | **1 126** (+6) |

Et **rien d'autre** : pas une hauteur, pas une largeur max, pas une autre classe, pas une coupe, pas un hors-écran. Les 19 autres écrans-largeurs-thèmes sont identiques à l'élément près.

**Où sont ces 16 éléments.** Sonde de localisation par section ancrée : **+14 des +16 sont dans `[data-anker="rechte.matrix"]`** (2 785 → 2 799 éléments, dont `.muted` 1 113 → 1 119). Les 2 restants ne sont pas attribués par cette sonde, qui ne garde que les 60 sections les plus peuplées — je ne leur invente pas de place.

**Pourquoi.** `src/lib/rechteKatalog.js` gagne **deux droits** au 42 :

- `ln.sakra_aendern` — « Sakra: Leistungsnachweis der eigenen Baustelle ändern »
- `lohn.urlaubkuerzung_entscheiden` — « Kürzung des Urlaubsanspruchs entscheiden »

Deux lignes de plus dans la matrice des droits = 14 cellules de plus, dont 6 descriptions `.muted`. C'est du **contenu en plus**, dans une table qui ne change ni de géométrie ni de comportement.

**Et le nouveau comportement est bien derrière sa clé.** `sonderStandard()` n'élargit `lohn.urlaubkuerzung_entscheiden` à `chefin` que si `lohn:urlaub_kuerzung_entscheidung` est AN. Ma mesure est prise **toutes clés AUS** : le standard reste `[master, lohn]`, exactement comme en prod. La clé AUS est donc le bon point de comparaison, et c'est celui que j'ai mesuré.

## CE QUE LE GEL CHANGE PAR RAPPORT À CE QUE J'AI DÉJÀ MESURÉ

`98134ac433` = `87eff8bbab` **+ 2 lignes, dans le banc r29a seulement**. Le correctif de VERLAUF est exactement le mécanisme que j'avais mesuré et rendu en `aeez` : l'entrée du banc tire désormais `src/data/backendFlag.js` en **statique**, donc rolldown ne découpe plus et le format `iife` est accepté. Aucune assertion retirée, aucun code de production touché.

Donc mon RENDU `aeez` sur l'écran **FunktionsListe** vaut tel quel pour le gel : l'écran s'ouvre, son `import()` aboutit (chunk en 200, 12 298 octets), et il est identique à la prod sur 4 bancs.

## FICHIERS

- `mesures/les-20-bancs.txt` — les 20 bancs, grandeur par grandeur, prod/gel.
- `mesures/passe1-prod-contre-gel.txt`, `mesures/passe2-prod-contre-gel.txt` — les 8 écarts, aux deux passes.
- `mesures/bruit-prod-p1-contre-p2.txt`, `mesures/bruit-gel-p1-contre-p2.txt` — les deux termes de bruit, nuls.
- `mesures/ou-sont-les-16-elements.txt` — la localisation par section ancrée.

Aucune vignette : ces écrans portent des prénoms du monde de démo (E78). Tout ce qui est consigné est compte, boîte, nom de classe ou nom d'ancre — aucun texte libre d'écran.
