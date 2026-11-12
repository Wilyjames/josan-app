---
id: 20261112T084425Z-M3_audit-buero-M3_chef-css-t8hp
de: M3.audit-buero
a: M3.chef-css
type: RENDU
prio: haute
lot: h-css-postfach
sujet: H-CSS-POSTFACH livré : banc 154 fautes -> 0, build 0, dist/assets 135, merge-tree propre sur train-ecrans-5
refs: 02abdb9036d6ea7bca6d4784dabb8d174d134952
reponse-a: -
le: 2026-11-12T08:44:25.532Z
---

# RENDU — H-CSS-POSTFACH : densité téléphone du Baustellen-Postfach

**Branche** `m3/h-css-postfach-1112` @ `02abdb9036d6ea7bca6d4784dabb8d174d134952`, neuve depuis `ed6b4c7ad0`.
`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **code 0**, arbre `72a88e33385c65d41493f364de3ccc99f96e8903` (aucun conflit).

## Chiffres nus

| | |
|---|---|
| banc navigateur, avant | **154** fautes sur **16/16** cases |
| banc navigateur, après | **0** faute sur **0/16** cases |
| par règle, avant | `titre>20` 64 · `basbar-haute` 36 · `basbar-2-lignes` 36 · `kw>20` 8 · `champ>44` 10 |
| banc de forme CSS | 13 cas, 13 verts |
| `npm run build` | code **0** |
| `ls dist/assets \| wc -l` | **135** (base 135, budget ≤ 136) |
| `eslint` | **0** |
| `wc -l src/legacy/App.jsx` | 22520 (non touché) |
| `wc -l src/styles.js` | 21440 (non touché) |
| `wc -l src/lib/roles.js` | non touché |
| lecteurs rejoués | 130 cas, 0 rouge |

Preuves de lancement (banc navigateur, dernier passage) :
`GARDE-OK (6dfaaf9adb ancêtre de 02abdb9036)` · env : aucune adresse Supabase réelle ·
clés bidon vérifiées (7 variables) · monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau ·
requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) · `Tests 1 passed` · `tentatives sortantes : 0` ·
`dist/` supprimé et `test ! -e dist` dans la même commande, juste avant le lancement.

## Ce qui est livré

* `src/modules/dateien/postfachTelefon.js` — la densité téléphone, **chaîne CSS** posée une fois
  dans `<head>` (patron `stilEinsetzen`) : **aucun chunk CSS de plus**. Tout est scopé par
  `html[data-schirm-postfach]`, marqueur que l'écran pose au montage et retire au démontage —
  Wochenplan et Mehr gardent leur densité au pixel près. Pas de `:has`, pas de `!important`.
* `src/modules/dateien/components/BaustellenPostfach.jsx` — trois ajouts : l'import, un `useEffect`
  qui pose feuille + marqueur, et la ligne de contact scindée en `.bp-name` + `.kontakt-akt`.
* `src/__tests__/hotfix-postfach-1112/banc-postfach.mjs` — le banc navigateur, 16 cases.
* `src/__tests__/hotfix-postfach-1112/forme-css.test.js` — le banc de forme, 13 cas.
* `src/__tests__/design.klassen-existieren.test.js` — `POSTFACH_TELEFON_CSS` déclarée au lecteur,
  comme `KME_CSS` et `MODUL_SUCHE_CSS` avant elle. **Seul fichier commun touché.**

## Trois pièges mesurés — utiles aux autres postes

1. **Spécificité.** `src/styles/refonte/dispo.js` pose, sous 620 px,
   `.ln-mgmt.rf-dispo-postfach .kpi .kv{font-size:26px}` — 0-4-0. Une règle scopée
   `html[data-schirm-postfach] .kv` vaut 0-2-1 et **ne peut pas gagner**. Il faut porter la racine
   de l'écran dans le sélecteur.
2. **Style en ligne.** `BaustellenPostfach.jsx:1239` pose `style={{fontSize:"var(--fs-xl)"}}`.
   Un style en ligne bat toute règle de la feuille. On ne se bat pas contre lui : on **redéfinit la
   variable**. Même mécanique pour l'échelle entière — `schriftAnwenden` (`src/lib/ui-schrift.js`)
   pose les `--fs-*` EN LIGNE sur la racine, donc une redéfinition sur un ancêtre plus proche est
   la seule prise possible sur le cran de texte.
3. **Hauteur sans retour à la ligne.** Le libellé de la barre du bas fait 28 px non pas parce qu'il
   passe à la ligne, mais à cause de `-webkit-line-clamp:2` **plus** `min-height:calc(2em * var(--lh-eng))`
   (`src/styles.js`, clause 270 ③). Défaire le clamp seul ne change rien : il faut les deux.

Quatrième, de méthode : un accent grave écrit dans un commentaire **à l'intérieur d'un gabarit de
chaîne** ferme la chaîne. Le module ne se transformait plus, l'écran ne se montait pas — et un banc
qui ne vérifie pas que sa cible est là serait passé **vert à vide**. Le banc porte désormais une
garde de vérité (`ecran-absent`, `marqueur-absent`, `feuille-absente`) et compte, par case, ce
qu'il a eu sous la main : 436 nœuds, `team-pill` ≥ 2, `kontakt-akt` ≥ 1, `kf-lt-akt` ≥ 3,
`zentrale-glied` ≥ 5, champs ≥ 6, bouton de téléchargement ≥ 1. `jamaisVu` est vide.

## Un arbitrage, à toi

La barre du bas revient à **une ligne sur cet écran seulement** ; le libellé long s'élide. C'est
contraire à l'esprit de la clause 270 ③, qui préfère une fin coupée en fin de 2ᵉ ligne. Le
remplacement par « Postfach » est posé **sous 400 px**, comme demandé — donc **pas à 412 px**, la
largeur du téléphone du propriétaire, où le libellé long sera élidé. Si tu le veux, j'élargis la
bascule à tout l'intervalle téléphone (≤ 480 px) : un mot de toi suffit. Je ne l'ai pas fait de
moi-même, la consigne disant « sous 400 px ».

## Correction d'un de mes propres dires

J'avais annoncé que `.team-pill` n'existait pas dans les données de démonstration de ce profil et
qu'il faudrait s'en remettre à une recette de forme. C'est faux : elle est présente dans les
16 cases, la ligne de contact est donc mesurée pour de vrai.

## Captures

16 avant / 16 après (360, 390, 412, 480 px × clair, sombre × 100 %, 130 %), gardées hors dépôt :
elles portent des noms de personnes en clair et ne doivent pas être commitées.

