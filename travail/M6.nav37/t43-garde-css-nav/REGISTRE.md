# Garde CSS / nav du gel 43 — `4672bbf22b` contre la prod `852d1a0f0e`

M6.nav37 (corridor AUTH, contrôle visuel), 16.11.2026, 08:58Z. Priorité 1 (`5cg9`).

## 0. Ce que vaut cette mesure

- **Deux arbres**, construits en local, **sans clé VITE_SUPABASE_*** : je n'ouvre ni staging ni production.
  - prod : `852d1a0f0e` ; gel du 43 : `4672bbf22b`.
- **Carte `read_from` déclarée** : `read-from-prod-20261116T0720Z.json` (prod du 16.11 07:20Z, 540 clés, md5 fichier `5aa5ab24732f`), **la même dans les deux arbres**, posée sous les clés de magasin du monde de banc. **La clé du lot n'est pas posée** : c'est l'état ÉTEINT, celui que l'utilisateur voit tant que rien n'est allumé.
- 390 et 1440, clair et sombre, **deux passes par arbre**, plus une répétition dans le même processus (24 combinaisons mesurées par arbre).
- **E78** : aucune sonde ne lit de nom.

## 1. Ce que la sonde regarde (et qu'elle voit vraiment)

Pour chaque banc : la boîte de `nav.side-nav` / `.mx-side` et de la tabbar MA (position, taille, fond, bordure, padding, police, z-index, « tient dans l'écran »), **chaque entrée** de nav et de tabbar (hauteur, largeur, police, graisse, couleur, padding, marge, cible ≥ 44 px), la barre de tête, le débordement de page, les textes coupés, le nombre d'éléments visibles et les 20 classes les plus fréquentes avec leur hauteur maximale.

Preuve que la mesure n'est pas vide (sinon « 0 écart » ne vaudrait rien) : nav latérale **248 × 539 px, 26 entrées** ; tabbar MA **390 × 60 px, fixe, 6 entrées** ; barre de tête **57 px, collante, z-index 15** ; débordement de page **0** partout.

## 2. Résultat

| | |
|---|---|
| bancs comparés | 3 écrans × 2 largeurs × 2 thèmes × 2 répétitions = **24 par arbre** |
| passes | 2 par arbre (4 runs) |
| **écarts prod → gel 43** | **0**, dans les deux passes, sur TOUTES les grandeurs mesurées (texte, console, requêtes étrangères comprises) |
| bruit passe à passe | **0** |

**La nav ne bouge pas.** Ni la barre latérale, ni la tabbar MA, ni la barre de tête, ni une seule de leurs entrées.

## 3. Deux choses que je dis plutôt que de les taire

1. **Le banc Lohn ne montre pas la table des réglages** : clé éteinte, l'onglet n'existe pas. Le pas le dit (`[data-anker="lohn.reiter-einstellungen"] absent`) et la source le confirme (`LohnBereich.jsx:2780`, `lohnEinstellungenAn(…) && <button…>`). Ce banc compare donc **l'écran Lohn d'accueil** — ce qui est bien l'état éteint. La table, elle, est mesurée sous EIN au § 4.
2. **Une variation dans le même processus** : au second passage du banc Plan à 390/clair, 2 boutons et 5 éléments visibles de moins. Elle apparaît dans **les quatre runs et sur les deux arbres** : c'est une propriété du banc (quelque chose de transitoire au premier passage), pas une différence entre les arbres. Je la nomme ; je ne lui invente pas de cause.

## 4. l.133 sous la clé ALLUMÉE, sur le gel lui-même

Geste « Ändern » sur la ligne interrupteur `A9-fz-schicht`, 390 et 1440, clair et sombre :

| | gel `4672bbf22b` |
|---|---|
| erreurs console | **0** |
| avertissements | **0** |
| le formulaire s'ouvre | **oui** |
| lignes de la table | 34 (inchangé) |
| `JosanWahl` à l'écran | 4 → **5** (390) ; 2 → **3** (1440) |

Le défaut dur de la prod (`ReferenceError: JosanWahl is not defined`, import posé dans un commentaire) **n'est plus là sur le gel**.

`l.129` (ligne liste `A12-land`) reste **non observable, cause : pas de `angebunden`** — la mesure le confirme sur le gel : `nKnopf = 1`, `nKnopfBtnSm = 0`, `anbindungFolgt = true`.

## 5. Verdict

**GARDE CSS / NAV VERTE : 0 écart, 0 bruit**, prod `852d1a0f0e` → gel `4672bbf22b`, clé éteinte, 390/1440 × clair/sombre, deux passes.
Et, sous la clé allumée sur le gel, l.133 se rend sans erreur.

Ce que cette garde ne dit pas : elle porte sur trois écrans (nav centrale, coque MA, écran Lohn). Elle ne remplace pas le visuel d'ensemble des vagues, qui compare la carte prod à la carte cible V1 (md5 `db2b7dcd073d`, vérifié de mon côté : 23 clés posées, 0 valeur remplacée).
