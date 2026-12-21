# H-CSS-POSTFACH — densité téléphone du Baustellen-Postfach

**Poste** M3.audit-buero · **lot** `h-css-postfach` · **branche** `m3/h-css-postfach-1112`, neuve depuis `ed6b4c7ad0`.
**12.11.2026.** Express, demandé par le propriétaire via M3.chef-css.

---

## POINT D'ARRÊT (lot terminé, banc vert)

1. **Fait.** Défaut reproduit, mesuré, corrigé. Le banc navigateur
   (`src/__tests__/hotfix-postfach-1112/banc-postfach.mjs`, 16 cases :
   360/390/412/480 px × clair/sombre × texte 100/130 %) passe de
   **154 fautes sur 16/16 cases** à **0 faute sur 0/16**.
   Avant, par règle : `titre>20` 64, `basbar-haute` 36, `basbar-2-lignes` 36,
   `kw>20` 8, `champ>44` 10.
2. **Le banc ne peut plus passer à vide.** Une garde de vérité (`ecran-absent`,
   `marqueur-absent`, `feuille-absente`) et un compte de ce que chaque case a eu
   sous la main : 436 nœuds, `team-pill` ≥ 2, `kontakt-akt` ≥ 1, `kf-lt-akt` ≥ 3,
   `zentrale-glied` ≥ 5, champs ≥ 6, bouton de téléchargement ≥ 1, boutons de la
   barre du bas ≥ 3. `jamaisVu` est vide : **aucune règle n'est restée sans cible.**
   (Je m'étais trompé plus tôt en annonçant `.team-pill` absente des données de
   démonstration de ce profil : elle est bien là, et la ligne de contact est donc
   mesurée pour de vrai, pas seulement par une recette de forme.)
3. **Banc de forme** : `src/__tests__/hotfix-postfach-1112/forme-css.test.js`,
   13 cas, mesure statique de la chaîne CSS (ni navigateur, ni base, ni réseau).
   Vérifié par mutation : casser la redéfinition de `--fs-xl` et le défaitement du
   clamp fait rougir exactement les cas ⑤ et ⑦, et eux seuls.
4. **Chiffres de sortie.** `npm run build` code 0 ; `ls dist/assets | wc -l` = **135**
   (base 135, budget ≤ 136) — **aucun chunk CSS de plus**, la feuille est une
   chaîne posée dans `<head>`. `eslint` 0. `styles.js` 21440 lignes, `App.jsx`
   22520, `src/lib/roles.js` inchangé : aucun des trois n'est touché.
5. **Écart au concept tranché** : le libellé « Postfach » bascule jusqu'à 480 px et
   non sous 400 px (plus bas, « Écart au concept »). Rien n'est en suspens.

## Ce que le propriétaire a vu, et ce qui le cause

Sur un téléphone Android d'environ 412 px CSS, avec l'échelle de texte du système
(l'app se met alors au cran 125–130 %), l'écran et son cadre deviennent « trop
grossiers » : chiffres de 26 à 33 px, « KW 46 » en 24 px, champ de recherche de
49 px, barre du bas sur deux lignes, ligne de contact qui sort de sa pilule.

Ce **n'est pas** une régression d'un lot récent : les trois CSS du train 33a ne
touchent que `komm`, `planung` et `maapp`. C'est une densité pensée pour le bureau,
que le cran de texte emporte.

Trois pièges mesurés, qui expliquent pourquoi une règle « évidente » ne passait pas :

* **`.kv` à 26 px.** `src/styles/refonte/dispo.js` pose, sous 620 px,
  `.ln-mgmt.rf-dispo-postfach .kpi .kv{font-size:26px}` — spécificité 0-4-0. Une
  règle `html[data-schirm-postfach] .kv` (0-2-1) ne pouvait pas gagner. Il faut
  porter la racine de l'écran dans le sélecteur.
* **`.ln-card-t` à 17 px (22 px au cran 130 %).** `BaustellenPostfach.jsx:1239`
  pose `style={{fontSize:"var(--fs-xl)"}}` **en ligne** ; un style en ligne bat
  toute règle de la feuille. On ne se bat pas contre lui : on **redéfinit
  `--fs-xl` sur le nœud**, et la valeur en ligne atterrit elle-même à 18 px.
  (Même mécanique que la note de `src/lib/ui-schrift.js` : `schriftAnwenden` pose
  les `--fs-*` EN LIGNE sur la racine.)
* **Libellé de la barre du bas haut de 28 px.** Ce n'est pas un retour à la ligne :
  `src/styles.js` tient le libellé sur deux lignes par `-webkit-line-clamp:2` plus
  une hauteur plancher `min-height:calc(2em * var(--lh-eng))` — c'est la clause
  270 ③, qui préfère une fin coupée à un mot coupé. Pour revenir à une ligne il
  faut défaire **les deux**, le clamp comme la hauteur plancher.

## Forme du correctif

`src/modules/dateien/postfachTelefon.js` : une **chaîne** CSS posée une fois dans
`<head>` (patron `stilEinsetzen`, comme `modulSucheStil.js`) → **aucun chunk CSS de
plus** dans `dist/assets`. Tout est scopé par `html[data-schirm-postfach]`, un
marqueur que l'écran pose en se montant et retire en se démontant : le cadre
(bandeau Ressort, barre du bas) n'est repris que sur CET écran, Wochenplan et Mehr
gardent leur densité. La zone de tap des boutons ramenés à 40 px est tenue par un
`::after` de 44 px, **jamais par la taille de la police** — c'est précisément la
confusion qui avait grossi l'écran. Pas de `:has`, pas de `!important`, pas de sniff.

`src/modules/dateien/components/BaustellenPostfach.jsx` : trois ajouts seulement —
l'import, un `useEffect` qui pose la feuille et le marqueur, et la ligne de contact
scindée en `.bp-name` + `.kontakt-akt` pour que le nom puisse s'élider.

**Non touchés** : `App.jsx`, `roles.js`, `src/lib/**`, `styles.js`.

## L'échelle n'est pas contournée, elle est recalibrée

Premier jet : des tailles brutes en px. Le lecteur `design.schrift-einheitlich` l'a
refusé, et il a raison — la maison n'autorise une taille brute que dans
`src/styles/refonte/`. La feuille déclare donc **les paliers de `--fs-*`** pour
l'écran et son cadre, puis n'écrit plus que `var(--fs-…)` :

```
--fs-3xs:10 --fs-xxs:11 --fs-xs:12 --fs-sm:13 --fs-md:15 --fs-lg:16
--fs-xl:18 --fs-2xl:19 --fs-3xl:20 --fs-4xl:20 --fs-5xl:20
```

C'est exactement ce que fait `src/lib/ui-schrift.js` au cran téléphone, et c'est
aussi ce qui permet de battre le style **en ligne** : `schriftAnwenden` pose les
`--fs-*` en ligne sur la racine ; une redéfinition sur un ancêtre plus proche
gagne pour tout son sous-arbre. La déclaration est posée sur l'écran, la barre du
bas, le bandeau Ressort, la mainbar et le fil de navigation — **pas** sur la
racine : le tiroir du menu latéral n'est pas de ce lot et garde sa densité.

Le lecteur `design.klassen-existieren` lit une liste explicite de feuilles
injectées ; `POSTFACH_TELEFON_CSS` y est ajoutée, comme `KME_CSS` et
`MODUL_SUCHE_CSS` avant elle. C'est le seul fichier commun que ce lot touche.

## Non-régression

Rejoués verts : `gate-sweep` (+ clause-301, kommentar, schreibhuelle),
`design.klassen-existieren`, `design.kein-backtick-in-styles`,
`design.schrift-einheitlich`, `design.tap-profil-quelle`, `design.px-brut-profil`,
`design.scroll-ueberall` — 130 cas, 0 rouge. Wochenplan et Mehr ne peuvent pas
bouger : tout est derrière le marqueur `data-schirm-postfach`, que seul cet écran
pose, et derrière `@media (max-width:480px)`.

## Écart au concept, assumé et tranché

Le concept disait : libellé « Postfach » **sous 400 px**. Dans la version livrée la
bascule vaut **jusqu'à 480 px**, tout l'intervalle téléphone.

**Raison.** Le téléphone du propriétaire fait **412 px**. Le but du lot est une barre
du bas sur **une ligne sans élision** sur ce téléphone-là ; le seuil « < 400 » était
un exemple, pas une borne. Avec la borne d'origine, entre 400 et 480 px le libellé
long revenait à une ligne **mais s'élidait** — c'est précisément ce que la clause
270 ③ refuse, elle qui préfère une fin coupée en fin de 2ᵉ ligne à un mot coupé.

Je ne l'ai pas décidé seul : signalé dans le RENDU, **tranché par M3.chef-css le
12.11 à 08:31Z**, qui le porte à A dans le RENDU WAGON.

Le banc le mesure, et ne peut pas l'oublier : à chaque largeur ≤ 480 px — **412 px
comprise** — le bouton `mobbar-postfach` doit porter « Postfach » entier
(règle `libelle-postfach`, lue sur le `::after`) et ne pas déborder de sa boîte
(règle `libelle-elide`, `scrollWidth ≤ clientWidth`). Vérifié par mutation :
remettre la borne à 399 px fait rougir la case 412 px, et elle seule.

## Outillage

Le banc s'appuie sur `scripts/m3-css/` (abri, lanceur-piège, `instrument.test.js`),
qui **n'est pas à moi** : il est déjà versionné sur `origin/m3/css-balayage-1111`.
Je ne le committe donc pas ici. Lancement :

```
rm -rf "${R:?}/dist" && test ! -e dist
PIEGE_LOG=… scripts/m3-css/lanceur-sur.sh env M3_PREUVE=… \
  M3_INSTRUMENT=src/__tests__/hotfix-postfach-1112/banc-postfach.mjs \
  M3_ARGS='["--out","…/banc.json","--fotos","…"]' \
  npx vitest run --project baenke scripts/m3-css/instrument.test.js
```

Règle durcie par A, respectée : navigateur **que par vitest**, arbre gardé
`6dfaaf9adb`, `env -u VITE_SUPABASE_*`, lanceur-piège avec `tentatives sortantes : 0`,
`dist/` supprimé juste avant chaque lancement, jamais `node`, jamais `vite preview`,
jamais `executablePath`.
