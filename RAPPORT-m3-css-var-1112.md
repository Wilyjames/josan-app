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

## 5. La mesure — valeur CALCULÉE, deux thèmes, rouge prouvé par retrait

`scripts/m3-css/var-defini.mjs`. Trois états sur la même page : **CORRIGÉ** (l'arbre tel quel),
**RETRAIT** (la déclaration d'origine, avec le nom inconnu, réinjectée dans une feuille posée après
— c'est le rouge), **JETON** (la valeur du jeton lue sur la racine).

**Garde de vérité** : chaque cible vérifie d'abord que **sa règle existe** dans les feuilles
chargées. Sans elle, une feuille non chargée donnerait « aucune différence » — et on lirait
« c'est pareil » là où il faut lire « la mesure n'a rien vu ». Les 7 cibles : règle trouvée.

| cible · propriété | thème | RETRAIT (rouge) | CORRIGÉ |
|---|---|---|---|
| `.fuss-fremd` · `background-color` | clair | `rgba(0, 0, 0, 0)` | `color(srgb 0.373 0.4 0.447 / 0.16)` |
| | sombre | `rgba(0, 0, 0, 0)` | `color(srgb 0.604 0.643 0.698 / 0.16)` |
| `.vb-zeile` · `border-top-*` | clair | `none` · `0px` | `solid` · `1px` · `rgb(238, 234, 225)` |
| | sombre | `none` · `0px` | `solid` · `1px` · `rgb(36, 46, 59)` |
| `.vb-kopf:hover` · `background-color` | clair | `rgba(0, 0, 0, 0)` | `rgb(238, 234, 225)` |
| | sombre | `rgba(0, 0, 0, 0)` | `rgb(36, 46, 59)` |
| `.vb-geh:hover` · `background-color` | clair | `rgba(0, 0, 0, 0)` | `rgb(238, 234, 225)` |
| | sombre | `rgba(0, 0, 0, 0)` | `rgb(36, 46, 59)` |

Les trois jetons sont lus **définis et identiques** sur `:root`, `body` et `.app-bg`, dans les deux
thèmes ; `.maapp` / `.macontent` les redéfinissent avec la palette MA — sans effet ici, ces règles
ne vivant pas sous `.maapp`.

### 5 bis. `--t-basis` : la réparation est réelle, le rendu ne bouge PAS — et c'est important

`font-size` est **héritée**. La valeur de retrait dépend donc des ancêtres, et j'ai mesuré les deux :

| contexte de la sonde | RETRAIT | CORRIGÉ |
|---|---|---|
| bac nu (sans ancêtre stylé) | **16 px** (défaut du navigateur) | 13 px |
| **ses vrais ancêtres** (`table.tbl.ze-tbl > tr.ze-zeile > td.ze-abr`, fixture `u-styles-1111/ze-zeile.html` du dépôt) | **13 px** | **13 px** |

Sur l'écran réel, l'élément héritait déjà 13 px, et `--t-text` vaut 13 px : **le texte peint ne
change pas d'un pixel.** La déclaration, elle, était invalide et devient valide — le défaut
`var-non-definie` est bien réparé, mais **aucun rendu ne bouge**.

Sans cette seconde sonde j'aurais annoncé au chef que la valeur rétrécit de 16 à 13 px. C'était le
contexte de MON bac, pas l'écran. Une propriété héritée ne se mesure pas hors de ses ancêtres.

### 5 ter. `--st-err` — le patch NON POSÉ, pour que le chef le porte à A

`src/styles/maPremium.js:126` est dans `src/styles/**` : je n'y touche pas. Mesuré tel quel, puis
avec le correctif injecté à chaud :

| thème | tel quel (défaut) | avec le correctif |
|---|---|---|
| clair | `rgba(0, 0, 0, 0)` — **aucun fond peint** | `color(srgb 0.557 0.165 0.165 / 0.14)` |
| sombre | `rgb(35, 44, 57)` — le fond d'une AUTRE règle passe devant | `color(srgb 0.890 0.604 0.588 / 0.14)` |

Le patch, une ligne, à l'identique de ses cinq voisines (`ton-disposition`, `ton-verwaltung`,
`ton-lohn`, `ton-ln`, `ton-material`, qui emploient toutes un jeton existant) :

```diff
-${S} .cak-ic.ton-kraftstoff{background:color-mix(in srgb,var(--st-err) 14%,transparent)}
+${S} .cak-ic.ton-kraftstoff{background:color-mix(in srgb,var(--st-gefahr) 14%,transparent)}
```

Note pour A : en **sombre** le défaut est MOINS visible, parce qu'une autre règle peint déjà un fond
derrière. Un contrôle fait en sombre seulement conclurait « rien à voir ».

## 6. Les lignes Smart de `styles.js` : à qui sont-elles ?

`git log -L 18240,18300:src/styles.js` → 4 commits, le plus récent `a739cc41a5` du **07.10.2026**,
du propriétaire, sur le montage « SMART v2 ». **Aucun n'est de M2.** J'ai donc corrigé les copies de
`styles.js`, et **pas** `src/modules/smart/verbunden.css.txt`, qui appartient à M2 et que je n'ai
pas ouvert en écriture.

**Conséquence à signaler, pas à corriger** : la copie et sa source divergent maintenant sur ce nom.
`verbunden.css.txt` porte toujours `--line-soft`, non défini. Le fichier `.txt` n'est chargé par
personne à l'exécution (seul un banc le lit, et il ne vérifie que la présence des classes, pas les
jetons — donc rien ne casse), mais **le jour où M2 recollera sa feuille, le défaut revient**. C'est
au chef d'écrire à M2.

## 7. Les lecteurs — contenu ET imports, comme demandé

**28 lecteurs explicites** : tout banc de `src/**` citant une des classes touchées
(`fuss-fremd`, `ze-abr`, `vb-kopf`, `vb-geh`, `vb-zeile`, `cak-ic`) ou un des sept noms de jetons
(les 4 retirés, les 3 posés).

Chacun a été suivi **jusqu'à ses imports relatifs, profondeur 6**, en cherchant ce qui **lance** un
navigateur (`from "playwright"`, `chromium.launch(`, `executablePath:`) et non ce qui le **nomme**
— ma première passe, qui cherchait le mot, accusait `src/styles.js` à cause d'un commentaire.

**Un lecteur lance bien Chromium sans le dire dans son nom :**
`src/__tests__/hotfix-kraft-css-1111/ma-eingang-css.test.js` (`import { chromium } from "playwright"`
ligne 20, `chromium.launch()` ligne 34). Exactement le piège signalé par le chef. Il a donc été
lancé **sous `lanceur-sur.sh`**, à part : **12 tests verts, tentatives sortantes : 0**.

Les 27 autres, sans navigateur : **27 fichiers, 625 tests, tout vert.**

## 8. Livraison

| | résultat |
|---|---|
| `src/styles.js` | **21 440 lignes avant, 21 440 après** · 5 remplacements, **0 insertion**, 0 variable neuve, 0 couleur brute |
| build | **`✓ built in 7.62s`, code 0** (le seul « error » du journal est le nom de `errorLog.js` dans un avertissement d'import dynamique **préexistant**) |
| assets | **135**, contre **135** sur la base `@ed6b4c7ad0` bâtie à part — **mêmes fichiers**, seules les empreintes changent. Borne `MAX_ASSETS = 140` (`public/sw.js`) respectée. |
| lecteurs sans navigateur | 27 fichiers, **625 tests verts** |
| lecteur à navigateur (caché) | 1 fichier, **12 tests verts**, sous `lanceur-sur.sh` |
| `var-non-definie` sur les 4 noms | **0 occurrence restante** dans `src/` pour `--slate`, `--t-basis`, `--line-soft` ; `--st-err` **reste**, chez A (§5 ter) |

**Conditions de banc, aux quatre lancements de navigateur** : `vitest` seul, **liste d'un seul
fichier**, sous `lanceur-sur.sh`, `rm -rf dist && test ! -e dist` avant **chaque** lancement, garde
`@6dfaaf9adb` vérifiée ancêtre, monde vérifié, **tentatives sortantes : 0** — aucun hôte à nommer.

**Non touché** : `src/modules/smart/verbunden.css.txt` (M2), `src/styles/maPremium.js` et tout
`src/styles/**` (A), `App.jsx`, `roles.js`, `src/lib/**`, `ma.json`, la sonde. Pas de PR.

### Ce qui reste au chef, et qui n'est pas à moi

1. **Porter à A** le patch d'une ligne de `maPremium.js:126` (§5 ter), avec sa mesure dans les deux
   thèmes et l'avertissement : en sombre le défaut est masqué par une autre règle.
2. **Écrire à M2** : `verbunden.css.txt` porte toujours `--line-soft` non défini (§6). Rien ne casse
   aujourd'hui — le `.txt` n'est chargé par personne — mais le défaut revient au prochain recollage.
3. Savoir que pour `--t-basis` **aucun rendu ne bouge** (§5 bis) : la déclaration redevient valide,
   le texte peint reste à 13 px. Si quelqu'un attend un changement visible sur cet écran, il n'y en
   aura pas, et ce n'est pas un défaut de la correction.
