# W12-var — les quatre `var()` non définies

**Branche** `m3/css-var-1112`, neuve depuis `@ed6b4c7ad0`. `src/styles.js` : **21 440 lignes avant,
21 440 après** — que des remplacements, aucune insertion.

## 1. Ce qui est en cause

Quatre noms, et ils ne sont définis **nulle part** dans `src/` (vérifié : 0 définition chacun) :

| nom | emploi | cases |
|---|---|---|
| `--slate` | `src/styles.js:4883`, `.fuss-fremd`, fond | 840 (admin) · 536 (gf) · 28 (ma) |
| `--t-basis` | `src/styles.js:13619`, `.ze-abr-vor b` / `.ze-abr-end b`, taille | idem |
| `--line-soft` | `src/styles.js` **3 emplois** : 18249 `.vb-kopf:hover`, 18280 `.vb-zeile`, 18295 `.vb-geh:hover` | idem |
| `--st-err` | `src/styles/maPremium.js:126`, `.cak-ic.ton-kraftstoff`, fond | idem |

Le chef en annonçait deux pour `--line-soft` ; il y en a **trois**. La troisième est
`.vb-geh:hover` (18295).

Les voisins anglais de ce bloc Smart (`--muted`, `--line`, `--card`, `--text`) sont, eux, **définis**
ailleurs dans `src/` — ils ne font donc pas partie du lot, et je ne les touche pas.

## 2. Les remplacements posés (styles.js seulement)

| de | vers | pourquoi ce jeton-là |
|---|---|---|
| `var(--slate)` | **`var(--st-neutral)`** | même couleur source (`C.slate`), et c'est le **ton neutre de statut** : `.fuss-fremd` vit dans une famille de pastilles d'état (`.fuss-warte` est ambre). Voir §3 : ce n'est PAS le premier jeton que j'avais pris. |
| `var(--t-basis)` | **`var(--t-text)`** | « basis » = la base ; `--t-text` est le rôle de base de l'échelle `--t-*`. Le libellé voisin `.ze-abr-l` est en `--t-mikro`, la hiérarchie tient. |
| `var(--line-soft)` ×3 | **`var(--linie-weich)`** | même constante source (`C.lineSoft`) et même intention : la ligne douce. Traduction du nom anglais de la feuille Smart vers le jeton de la maison. |
| `var(--st-err)` | `var(--st-gefahr)` — **NON POSÉ** | `src/styles/maPremium.js` est dans `src/styles/**`, au compte de A. Patch d'une ligne et banc rouge au §5, pour que le chef le porte. |

Les trois jetons de remplacement sont définis sur **`:root` ET `[data-theme=dark]`** — mesuré, §4.

## 3. Mon premier choix était faux, et c'est une garde du dépôt qui l'a dit

J'avais d'abord pris **`--tx-muted`** pour `--slate` (c'est le jeton que le chef citait en exemple :
« la teinte grise de texte secondaire »). Les lecteurs l'ont refusé :

```
charte4b.sweep-29-09.test.js
× un jeton de texte ne sert jamais a peindre autre chose que du texte
```

La garde interdit `var(--tx-body|muted|gold)` sur toute propriété autre que `color`, et je m'en
servais pour un **fond**. `--st-neutral` porte **exactement la même couleur** (`C.slate` en clair,
`#9AA4B2` en sombre) sans être un jeton de texte — le rendu est identique au pixel, la charte est
respectée, et l'intention est mieux servie. **Je n'ai pas désarmé la garde : j'ai changé de jeton.**

## 4. POINT D'ARRÊT (12.11, ~10:15Z)

* **Fait** : les 5 remplacements posés dans `styles.js` (21 440 lignes, inchangé) ; les 4 noms
  relevés et vérifiés non définis ; l'appartenance des lignes Smart tranchée (§6) ; banc écrit.
* **Mesuré** : valeur calculée avant/après dans les deux thèmes, jetons lus par contexte
  (`:root`, `body`, `.app-bg`, `.maapp`, `.macontent`) — **tentatives sortantes : 0**.
* **En cours** : reprise des 27 lecteurs après le changement de jeton ; reprise du banc avec la
  cible « dans ses vrais ancêtres » (§5).
* **Reste** : le lecteur qui lance un navigateur SANS le dire dans son nom (§7), le build, le RENDU.
* **Non touché** : `src/modules/smart/verbunden.css.txt`, `src/styles/maPremium.js`, `src/styles/**`,
  `App.jsx`, `roles.js`, `src/lib/**`.
