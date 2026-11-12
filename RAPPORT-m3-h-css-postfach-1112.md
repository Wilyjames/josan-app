# H-CSS-POSTFACH — densité téléphone du Baustellen-Postfach

**Poste** M3.audit-buero · **lot** `h-css-postfach` · **branche** `m3/h-css-postfach-1112`, neuve depuis `ed6b4c7ad0`.
**12.11.2026.** Express, demandé par le propriétaire via M3.chef-css.

---

## POINT D'ARRÊT (état au moment de ce commit)

1. **Fait.** Le défaut est reproduit et mesuré : il n'apparaît qu'au cran de texte
   125–130 % (l'échelle système d'Android), pas à 100 %. Un banc navigateur
   (`src/__tests__/hotfix-postfach-1112/banc-postfach.mjs`, 16 cases :
   360/390/412/480 px × clair/sombre × 100/130 %) était **ROUGE à 154 fautes**.
   Un correctif CSS scopé (`src/modules/dateien/postfachTelefon.js`, feuille-chaîne
   posée dans `<head>`, aucun chunk de plus) l'a ramené à **84**, puis à **18**.
2. **Rouge restant : 18 fautes sur 3 cases / 16**, toutes dans la barre du bas, sur
   deux boutons seulement (`mobbar-lage` et `mobbar-assistent`) :
   `basbar-haute` 9 + `basbar-2-lignes` 9.
3. **Cause connue, pas encore corrigée.** Ces 3 cases sont celles où l'écran ne
   s'est PAS monté : un accent grave que j'avais écrit dans un commentaire
   **à l'intérieur du gabarit de chaîne** fermait la chaîne, le module ne se
   transformait plus (« Failed to fetch dynamically imported module :
   BaustellenPostfach.jsx »), donc ni marqueur ni feuille. Les accents graves sont
   retirés (eslint 0) ; le banc porte désormais une **garde de vérité** (règles
   `ecran-absent`, `marqueur-absent`, `feuille-absente`) pour qu'un écran non monté
   ne puisse plus rendre un banc VERT qui n'a rien mesuré.
4. **Prochaine étape.** Rejouer le banc sur l'arbre réparé (il doit tomber à 0 ou
   isoler un vrai reste), puis : pilule d'onglet compacte + dégradé de bord,
   contraste AA de « Postfach herunterladen », essai unitaire de forme CSS,
   captures avant/après, `npm run build` + compte de `dist/assets`, non-régression
   de Wochenplan et Mehr.
5. **Non mesuré à ce stade** : le compte `dist/assets` (budget ≤ 136, base 135) et
   les lecteurs de non-régression. À faire avant le RENDU.

---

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

## Arbitrage à signaler

La barre du bas revient à **une ligne sur cet écran seulement**, et le libellé long
s'élide. C'est contraire à l'esprit de la clause 270 ③ (qui préfère une fin coupée
en fin de 2ᵉ ligne). Le remplacement par « Postfach » est posé **sous 400 px**,
comme demandé — donc **pas** à 412 px, la largeur du téléphone du propriétaire, où
le libellé long sera élidé. Si chef-css le veut, j'élargis la bascule à tout
l'intervalle téléphone (≤ 480 px) ; je ne l'ai pas fait de moi-même, la consigne
disant « sous 400 px ».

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
