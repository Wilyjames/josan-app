# ABW-X16-LANG-19/23 — le sélecteur de la barre du haut coupait sa valeur

O1, « la coque ». `src/styles.js` m'est attribué par la **décision du 22.10 à
23 h 00** (CONSIGNES §0 bis, `sim5/kampagne 3121674c5`), qui tranche la
contradiction que j'avais relevée : O8 est inactive, la feuille va avec la
coque, et **toute la famille X16-LANG « responsive » vient avec**.

## 1. La mesure n'est pas de moi, et je ne l'ai pas refaite

**O6** a mesuré : `header.mainbar.no-print > div.wp > div.jw >
button.jw-knopf > span.jw-wert`, sur `bilanz`, `msgs` et `plan`, en
**en/fr/pl/ro/tr** — la valeur choisie est **coupée**.
**O4** a localisé, vérifié de quatre façons : **`src/styles.js:19399`**, et
il insiste — « la troncature est une règle **DÉLIBÉRÉE** ».

Je n'ai ni navigateur ni compte staging (interdits de campagne). **Je ne
rends donc qu'une lecture de source**, et c'est elle qui a trouvé la forme
réelle de l'écart.

## 2. L'écart : le remède existe déjà, une ligne plus haut, pour le frère

Dans le bloc `@media(max-width:1020px)`, la note de la **clause 311**
(« UN NOM DE VUE NE SE COUPE PAS », clause 270 ③) **nomme l'étalon et ses
deux fautes** :

| faute | ce qui la fait | le remède de l'étalon |
|---|---|---|
| **n°1 — la troncature** | « ces trois propriétés le tronquaient » : `overflow:hidden`, `text-overflow:ellipsis`, `white-space:nowrap` | `overflow:visible`, `text-overflow:clip`, `white-space:normal` |
| **n°2 — l'écrasement** en colonne verticale par les voisins | `flex:1 1 auto` + `min-width:0`, sans plancher | `min-width:min(100%,18ch)` — « la valeur est celle que l'étalon prescrit pour cette faute » |

`.mainbar-t` **a reçu les deux**. `.jw-knopf` / `.jw-wert`, **l'autre enfant
de la même barre**, n'a rien reçu — et porte **les trois propriétés de la
faute n°1, mot pour mot**.

> **Un remède appliqué à un frère et pas à l'autre n'est pas un remède.**
> C'est la famille exacte de tout mon lot X04 : « une garde qui dépend du
> chemin par lequel on arrive n'est pas une garde ».

## 3. Pourquoi le plancher ne se pose pas seul

J'ai lu **toute la chaîne** avant d'écrire, et c'est ce qui a évité un faux
remède :

```
.mainbar  display:flex  justify-content:space-between  gap:14px   (pas de wrap à la base)
 .wp      display:flex  gap:6px                                    (pas de wrap)
  .jw     display:inline-flex  width:max-content  max-width:100%  flex:1 1 auto
   .jw-knopf  display:flex  flex:1 1 auto  min-width:0  min-height:44px
    .jw-wert  flex:1 1 auto  min-width:0  overflow:hidden  text-overflow:ellipsis  white-space:nowrap
```

**Aucun ancêtre n'enveloppe à la largeur de base.** Un plancher sans
enveloppement ne corrige rien : **il pousse le défaut de côté** (débordement
horizontal). Ici la condition est **déjà remplie dans ce bloc** — `.mainbar`
y porte `flex-wrap:wrap` et `row-gap:8px` (c'est pour cela que la maison a pu
poser le plancher de `.mainbar-t`). Le remède est donc jouable **tel quel**.

*(Corroboration, et elle vient d'O4 : `DokumentWaehler.jsx:73` porte déjà un
`flexWrap:"wrap"` posé À LA MAIN sur une barre `.kf-lt-akt`. La maison tend
vers la même réponse ; elle ne l'avait pas mise à la source.)*

## 4. Le geste — une ligne remplacée, zéro ligne ajoutée

```diff
- .mainbar-t{…white-space:normal}
+ .mainbar-t{…white-space:normal} .jw-knopf{min-width:min(100%,18ch)} .jw-wert{overflow:visible;text-overflow:clip;white-space:normal}/* … */
```

`git diff -U0` : **un seul hunk, `@@ -1825 +1825 @@`**. Le fichier fait
**21 274 lignes avant et après**.

**Et c'est voulu** : `src/styles.js` est **cité par ligne** — les sept causes
de cette famille le sont (`:986`, `:2024`, `:3043`, `:5058`,
`:12259-12262`, `:19399`), plus `:173` et `:24` dans deux bancs de la maison.
**Une règle posée sur sa propre ligne décalerait toutes ces localisations**,
y compris celles que mes collègues viennent d'écrire. La loi
« remplacer, jamais insérer » ne vaut donc pas que pour App.jsx.

**Le bureau ne bouge pas** : la règle de `:19399` reste **intacte**. Au large,
l'ellipse est voulue et **rien ne l'a mesurée**. « Corriger la règle à sa
source » veut dire la corriger **là où le défaut vit** — dans le bloc étroit,
exactement où la maison a mis le même remède pour `.mainbar-t` — et non
recouvrir quoi que ce soit par un style en ligne dans le JSX.

**Règle du gabarit respectée** : aucun accent grave, aucun `${` dans ma
ligne, et après écriture
`node -e "import('./src/styles.js').then(m=>console.log(m.css.length))"` →
**1 429 005**.

## 5. Le banc

`src/__tests__/sim5-x16-lang-19-23-der-waehler-der-leiste-schneidet-seinen-wert-nicht-mehr-ab.test.js`

**Rouge d'abord : 4 sur 12.** Vert : **12/12**.

Les huit clauses vertes **avant** le geste sont les faits qui tenaient déjà —
le précédent de `.mainbar-t`, la valeur `18ch` de l'étalon, le wrap de
`.mainbar`, et la règle de base portant bien les trois propriétés. **Le banc
lit le plancher SUR la règle de la maison** (`PLANCHER`) au lieu d'écrire
`18ch` de son côté : si l'étalon change de valeur, le banc le dit.

Il vérifie aussi **qu'aucun nombre neuf n'entre** (une seule valeur de
plancher dans tout le bloc), que `min-height:44px` du bouton **n'est pas
défait**, et que **le gabarit se charge** et porte le remède **une fois
évalué** — pas seulement dans le texte source.

### Deux bugs de mon propre banc, trouvés avant d'accuser quoi que ce soit

1. **La fenêtre visait le mauvais bloc.** Il y a **plusieurs**
   `@media(max-width:1020px)` — la feuille le dit elle-même (« le second bloc
   @media(max-width:1020px) plus bas »). Prendre le **premier** est la sixième
   forme de la taxinomie BUGS-947. Le bloc se choisit désormais par **son
   contenu** : celui qui porte `.mainbar-t`.
2. **Un double échappement** dans mon helper `regel()` faisait rendre `""`
   pour trois sélecteurs — un rouge qui n'était pas un fait. Et comme le banc
   doit juger **le fait, pas la typographie**, `regel()` accepte maintenant
   `}`/`{`/`;` comme borne de gauche : c'est ce qui permet de **remplacer au
   lieu d'insérer** sans que le banc s'en aperçoive.

## 6. Un rouge voisin, et il était à moi aussi

`audit-schirm-rendu` (le voisin nommé par la décision) était **rouge avant
mon geste comme après** — vérifié en restaurant la feuille : **identique**.
Mais il n'était pas « à quelqu'un d'autre » : la clause ⑨ comptait **33**
écrans muets pour **32** inscrits, et le trente-troisième est
**`schale/ZeitumstellungHinweis`** — la pièce née le **21.10 avec mon lot
X18**, que **je n'avais pas déclarée**.

Inscrite, **avec sa raison et son banc**, dans la forme des trente-deux
autres : `if (!nacht) return null`, elle ne paraît que dans la semaine qui
porte la nuit de bascule — deux fois l'an — et **elle peint** dès qu'on lui
passe ce lundi (mon banc X18, bloc ③, la rend par `renderToStaticMarkup` et
lit « 25 Stunden » et « 23 Stunden »). **La liste reste exhaustive et chaque
entrée garde sa raison : c'est son contrat, pas un assouplissement.**
→ `audit-schirm-rendu` : **185/185**.

## 7. Les gardes, après

* `gate-sweep` : **4206 grün · rot 0 · ohne 3197 · ohneTor 68** — inchangé.
* `josanwahl-459-la-liste-de-la-maison` (qui épingle `min-height:44px` dans
  `.jw-knopf`) : **16/16**.
* `i18n.coverage` : **10/10**.
* Les **153 bancs qui lisent `src/styles.js`** rejoués **un par un**.
