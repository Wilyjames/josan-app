# HOTFIX LV — visuel des 2 écrans LV (Lose, gardien)

M6.nav37 — 16.11.2026 04:55Z (`date -u`)

| | |
|---|---|
| Arbre | **`b74d249a88`** (`m6/asm-hotfix-lv-643d`) |
| Base | la **prod `643d1e3cc2`** |
| Surface | 3 fichiers, dont **2 de production** : `LvLosePanel.jsx`, `LvWaechter.jsx` (3 lignes) |
| Largeurs | 375 (téléphone) et 1280 (PC) |
| Passes | 2 par arbre, sur chaque jeu |
| Clé | Tracker **éteint** (`projekte:nachtrag_tracker` = aus) — c'est l'état par défaut, et c'est le seul où le code réparé est atteint |
| Harnais | `rendu-38-lv.mjs`, jeux `lv` (3 bancs) et `lvloc` (localisation) |
| Build | local, clés `VITE_SUPABASE_*_STAGING` factices. Rien posé, rien déployé, jamais l'app du staging ni de la prod. |

## Le défaut, lu dans le source

Un `//` avalait l'import qui le suivait sur la même ligne — même famille que `gruppen.js`.

| fichier | identifiant jamais lié | où il sert |
|---|---|---|
| `LvLosePanel.jsx` | `laufenderLosNachtragFrisch` | **première ligne** du geste « Nachtrag beantragen » (l.201) |
| `LvWaechter.jsx` | `gesendetBereinigen` | dans l'effet de la coque, après `raeumeAuf` (l.42) |

## VERDICT : les deux défauts sont RÉELS et RÉPARÉS

### Écran 1 — LV & Lose : le geste

Banc `l2-lv-lose-nachtrag` : ouvrir le projet, puis cliquer « Nachtrag beantragen ».

| grandeur | prod `643d` | hotfix `b74d249a88` |
|---|---|---|
| erreur de console | **1** : `pageerror: ReferenceError: laufenderLosNachtragFrisch is not defined` | **0** |
| Nachträge dans la liste du projet (`[data-anker="chefin-nachtrag"]`) | **0** | **1** |
| éléments visibles | 418 (375) / 443 (1280) | **438** / **463** (+20 : la ligne du Nachtrag) |
| messages à l'écran | 2 / 2 | 2 / **3** (le message de confirmation, vu en 1280) |

En prod, le bouton **ne fait rien** : l'erreur part, aucun Nachtrag n'est créé, et
l'utilisateur ne voit aucun message — ni succès, ni échec. Avec le correctif, le
Nachtrag entre dans la liste.

Au repos (banc `l1-lv-lose`, sans le geste) : **identique, 0 écart**. Le correctif
ne déplace pas un pixel ; il ne répare que le geste.

### Écran 2 — le gardien LV

`LvWaechter` fait `return null` : **aucun pixel**. Son seul observable est la console,
et en **avertissement** (`.catch(e => console.warn("[projekte] LV-Alarm", e))`), pas
en erreur.

| grandeur | prod `643d` | hotfix |
|---|---|---|
| avertissements de la session | **2** | **1** |
| l'avertissement nommé | `[projekte] LV-Alarm ReferenceError: gesendetBereinigen is not defined` | **absent** |

Présent à **chaque connexion**, aux deux largeurs, aux deux passes ; absent des
deux passes du hotfix. L'autre avertissement est le même des deux côtés.

**Pourquoi je l'avais raté d'abord, et ce que ça implique.** L'effet du gardien part
**à la connexion**, donc AVANT la fenêtre de mesure du banc. Ma première sonde ne
lisait que la tranche du banc et affichait 0 des deux côtés. J'ai ajouté la lecture
de **toute la session** (`nWarnSitzung`, `warnSitzung`) et l'avertissement est apparu.
Si je m'étais arrêté là, j'aurais écrit « rien à signaler sur le gardien » et
ç'aurait été faux.

Et plus large : les comptes `konsole` de mes gardes 4 ne retenaient que
`type() === "error"` et `pageerror`. **Cet avertissement n'y a jamais figuré.**
J'ai ajouté `nWarnungen` / `nWarnSitzung` **sans toucher à `konsole`** : aucune
assertion retirée, deux de plus.

## LE PIÈGE QUE J'AI FAILLI PRENDRE POUR UN FAIT

Le banc `l3-lv-waechter` montrait **+2 éléments visibles** côté hotfix (89 → 91 en
375, 127 → 129 en 1280) et **+1 hors écran**, reproduits aux deux passes. Le bruit
étant nul, c'était un écart « réel ». Il aurait été facile de l'attribuer au gardien.

**C'est faux.** Jeu `lvloc`, le même écran mesuré **seul**, sans les bancs qui le
précèdent : **89 = 89 et 127 = 127**, section ancrée par section ancrée, aucune
différence. Les +2 ne viennent pas du gardien : ils viennent **du Nachtrag que mon
propre banc `l2` avait créé juste avant, dans le même monde** — côté hotfix il
existe, côté prod le défaut l'empêche. C'est la trace du premier écart, pas un
second écart.

**Et une preuve directe, prise dans la mesure elle-même.** Sur ce banc, le texte du
bandeau du module se lit :

| | texte lu à l'écran |
|---|---|
| prod `643d` | `RESSORT Projekte 1 Projekt · ` **`0`** ` Nachträge offen` |
| hotfix | `RESSORT Projekte 1 Projekt · ` **`1`** ` Nachtrag offen` |

Ce n'est donc pas une hypothèse : les +2 éléments sont le compteur de ce même
Nachtrag. Un seul fait, compté deux fois si on ne regarde pas.

Mesures gardées dans `mesures/lvloc-*.json` (l'écran seul) et dans
`mesures/lv-*.json` (le texte du bandeau).

## Bruit

| comparaison | écarts |
|---|---|
| prod contre elle-même (p1/p2) | **0** sur les 6 bancs |
| hotfix contre lui-même (p1/p2) | **0** sur les 6 bancs |
| prod contre hotfix, passe 1 | 7 sur `l2`, 3 sur `l3` |
| prod contre hotfix, passe 2 | **les mêmes** |

## La semence, et ce qu'elle ne contient pas

Le bouton « Nachtrag beantragen » n'apparaît que si le Los est **en alarme**, et le
code réparé n'est atteint que **Tracker éteint**. J'ai donc semé, **en local
seulement**, un projet inventé avec un Los en alarme : 3 clés d'état
(`state:projekte`, `state:rechnreg`, `state:rechnungzuordnung`), la forme exacte que
le banc `lv-lose-schirm.test.jsx` utilise déjà. Chiffres inventés, **aucun nom de
personne** (E78), aucune donnée de paie.

## Ce que je n'ai pas mesuré

- Le **schéma sombre** : non mesuré. Le correctif est un import, pas une couleur, et
  l'écran au repos est identique — mais je ne l'ai pas vu en sombre.
- Le **deuxième effet** de `gesendetBereinigen` (le ménage du jeu `gesendet` entre
  deux tours de la sentinelle) : seul l'avertissement est observé, pas le nombre de
  cloches envoyées au tour suivant.
- Le **cas « un Nachtrag tourne déjà »** (le message « Für dieses Los läuft schon ein
  Nachtrag ») : non atteint, mon monde n'en a qu'un.

## Fichiers

- `rendu-38-lv.mjs` — le harnais exact
- `mesures/lv-*.json` — jeu `lv`, 1re série (tranche du banc)
- `mesures/lv2-*.json` — jeu `lv`, 2e série (avec la lecture de toute la session)
- `mesures/lvloc-*.json` — jeu `lvloc`, l'écran du gardien mesuré seul
