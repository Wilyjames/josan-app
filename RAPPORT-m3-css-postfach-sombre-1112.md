# W9-POSTFACH-SOMBRE — le thème sombre du Baustellen-Postfach

**Poste** M3.audit-buero · **lot** `css-postfach-sombre` · correction n° 3 de l'audit CSS Verwaltung.
**Branche** `m3/css-postfach-sombre-1112`, depuis `bb1434959b` (ma tête du hotfix : même fichier, pas de conflit).
**12.11.2026.**

---

## POINT D'ARRÊT

1. **Fait.** Banc navigateur 8 cases (360/412/768/1280 px × clair/sombre) :
   **80 fautes sur 8/8 cases → 0 faute sur 0/8**. Les 12 couleurs en ligne du
   composant passent par des jetons de thème.
2. **Vérifié par mutation**, dans les deux sens : remettre une couleur de la
   palette claire fait rougir les cas ①, ② et ③ du lecteur statique, et eux seuls.
3. **Chiffres** : `npm run build` 0 · `dist/assets` **135** (≤ 135) · `eslint` 0 ·
   62 fichiers de lecture, **1013 cas, 0 rouge** · `App.jsx`, `styles.js`,
   `src/lib/roles.js` : **aucun des trois touché** (vérifié par `git diff` contre la base).
4. **Deux défauts trouvés qui ne sont PAS de ce lot** (plus bas, « Hors lot ») :
   ils sont relevés et chiffrés, pas corrigés en douce.
5. **Rien en suspens.**

---

## Le défaut

`src/styles/tokens.js` est une palette **claire**. Elle n'a pas de variante sombre.
Posée **en ligne**, elle bat `[data-theme=dark]` — un style en ligne gagne contre
toute règle de la feuille. Le thème sombre ne pouvait donc rien y faire.

Mesuré avant, en sombre :

| nœud | couleur | contraste |
|---|---|---|
| marque LN (`td[data-l="LN"] span`) | `C.green` `#2A6B45` | **2,50:1** et **2,71:1** |
| marque RE (`td[data-l="RE"] span`) | `C.amber` `#7A5A12` | **2,51:1** et **2,72:1** |
| pastille d'événement, fond | `C.lineSoft` `#EEEAE1` | fond clair en plein thème sombre |
| bordure de carte | `C.prim` `#C9A44C` | **2,15:1** (défaut déjà présent **en clair**) |

Deux valeurs par ligne : les rangées du tableau alternent leur fond.

Le chiffre annoncé dans l'ordre était 2,34:1 ; je mesure 2,50 et 2,71. Même défaut,
même cause — je donne ce que mon banc relève plutôt que de reprendre le chiffre.

## Le correctif

**12 remplacements**, tous vers des jetons définis dans **les deux** thèmes
(`src/styles.js`, blocs `:root` et `[data-theme=dark]`) :

`C.green` → `var(--st-ok)` · `C.red` → `var(--st-gefahr)` · `C.amber` → `var(--st-warn)` ·
`C.slate` → `var(--st-neutral)` · `C.blue` → `var(--st-info)` ·
`C.lineSoft` → `var(--st-neutral-fl)` · `C.prim` → `var(--akzent)`.

`EREIGNIS_C` (trois teintes figées) devient `EREIGNIS_V` (trois variables).
`lesbar(C.amber)`, qui corrigeait une couleur claire au lieu de suivre le thème,
disparaît. Aucune couleur brute nouvelle, pas de `:has`, pas de `!important`.
Les imports `C` et `lesbar` n'ayant plus d'emploi, ils sont retirés.

### Un changement qui touche aussi le thème CLAIR — à signaler

La bordure de carte passe de `var(--akzent)` à **`var(--akzent-tx)`**. `--akzent`
est l'or de la marque : sur la carte blanche il ne rend que **2,15:1**, sous le
seuil de 3:1 que ce lot se donne pour un élément non textuel. Ce défaut **existait
déjà en thème clair**, avant ce lot. `--akzent-tx` est le **même or à une force
lisible**, défini dans les deux thèmes : la teinte ne change pas, seule sa force.
L'écran clair change donc légèrement d'aspect. Je le dis plutôt que de le glisser.

## Hors lot — deux défauts réels, chez d'autres

Le banc les relève à part, les chiffre, et ne les compte pas en faute : ils ne
viennent pas d'un style en ligne de ce composant mais de la **feuille**, et le
fichier n'est pas à moi.

| nœud | fichier | couleur | contraste en sombre |
|---|---|---|---|
| `a.ca-btn.ca-wa` | `src/components/ContactActions.jsx` + `styles.js` | `#2A6B45` | **2,50:1** |
| `[data-anker="ln-postfach.aufgabe"]` | `src/modules/ln/components/LnPostfach.jsx` | `#5F6672` | **2,76:1** |

Le premier est le vert WhatsApp, repris tel quel « y compris le vert WhatsApp »
d'après le commentaire du composant : c'est peut-être voulu comme couleur de
marque. À chef-css de dire si l'un ou l'autre devient un lot.

## Les bancs

* **`src/__tests__/css-postfach-sombre-1112/banc-sombre.mjs`** — navigateur, 8 cases.
  Deux règles distinctes : `palette-figee` (en sombre, aucun nœud ne calcule une
  teinte de la palette claire **posée en ligne**) et `contraste<AA` / `contraste<3`
  sur une **liste nommée** de cibles, dans les deux thèmes.
  **Garde de vérité** : l'écran doit être monté, et chaque cible doit être
  rencontrée au moins une fois, sinon `cible-absente`.
* **`src/__tests__/css-postfach-sombre-1112/couleurs-en-ligne.test.js`** — statique,
  4 cas, sans navigateur : aucune couleur brute, aucune teinte de `C`, toute
  couleur en ligne passe par `var(--…)`, et chaque variable employée est définie
  dans les deux thèmes.

### Trois corrections que le premier banc a exigées

Un banc se trompe aussi. Le premier jet a dû être corrigé avant d'être cru :

1. Il comparait un **fond** au fond de l'élément lui-même : tout rendait `1,00:1`.
   Un fond se juge contre le fond du **parent**.
2. Il écrivait « figé par un style en ligne » pour toute teinte reconnue. Il lit
   une couleur **calculée** : il ne sait pas d'où elle vient. Il le demande
   désormais à l'attribut `style` au lieu de l'affirmer — et c'est ce qui a permis
   de séparer proprement ce qui est de ce lot de ce qui vient de la feuille.
3. Il comptait en rouge deux cibles que les données de démonstration ne montrent
   jamais. Voir ci-dessous.

### Deux cibles que la démonstration ne montre pas

`avis-meme-jour` (l'avertissement « même jour ») et `barre-kpi` (les barres des
tuiles Kraftstoff) **n'apparaissent dans aucune des 8 cases** : ce chantier de
démonstration n'a ni l'un ni l'autre. Un rouge qu'on ne peut pas lever n'apprend
rien ; le banc les **nomme** (`nonRencontrees`) au lieu de les compter en faute.
Leurs couleurs — lignes 576/578 et 1417-1420 — sont bien corrigées, et c'est le
**lecteur statique** qui le garantit, lui qui lit la source entière et non ce que
la démonstration veut bien afficher.

## Lancement

```
rm -rf "${R:?}/dist" && test ! -e dist
PIEGE_LOG=… scripts/m3-css/lanceur-sur.sh env M3_PREUVE=… \
  M3_INSTRUMENT=src/__tests__/css-postfach-sombre-1112/banc-sombre.mjs \
  M3_ARGS='["--out","…/banc.json"]' \
  npx vitest run --project baenke scripts/m3-css/instrument.test.js
```

Navigateur **que par vitest**, arbre gardé `6dfaaf9adb`, `env -u VITE_SUPABASE_*`,
lanceur-piège avec `tentatives sortantes : 0`, `dist/` supprimé **et** `test ! -e dist`
dans la même commande, jamais `node`, jamais `vite preview`, jamais `executablePath`.
Lecteurs : **liste explicite de fichiers**, aucun filtre par sous-chaîne.

`scripts/m3-css/` n'est pas à moi : il est versionné sur `origin/m3/css-balayage-1111`.
