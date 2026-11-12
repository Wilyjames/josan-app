# W8-navfaden — le fil d'Ariane offrait une cible de 17,8 px à la souris

Poste : **M3.audit-gf** (wagon), chef **M3.chef-css**.
Branche : `m3/css-navfaden-1112`, neuve depuis **@ed6b4c7ad0**.
Outils : `scripts/m3-css` @**ff64088383**. Garde navigateur : **GARDE-OK** (`6dfaaf9adb` ancêtre de `ed6b4c7ad0`).
Correction n° 1 du balayage : `src/modules/navigation/NavFaden.jsx`, **2 216 cases** sur le seul profil GF.

---

## 1. Ce que l'audit avait relevé (gf.json @19cfa7d3f5)

| | sélecteur | mesure | cases |
|---|---|---|---|
| #1 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | 124 × 17,8 | 868 |
| #2 | `button[data-anker="nav.favorit"].nav-faden-stern` | 28 × 17,8 | 868 |
| #7 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | 97 × 17,8 | 480 |
| #9 | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | 83 × 17,8 | 288 |

## 2. La réserve que j'ai posée au chef, et ce que le banc en dit

L'ordre disait « sous 24 px **à la souris comme au doigt** ». **Au doigt, c'est faux**, et je
ne l'ai pas corrigé sur parole : le banc mesure les deux régimes aux six largeurs.

```
TABLE W8-navfaden — AVANT (@ed6b4c7ad0), thème clair, hauteur la plus petite de chaque classe
  souris  360px  teil=—     stern=44  link=44  | fil 55
  souris  412px  teil=—     stern=44  link=44  | fil 55
  souris  768px  teil=44    stern=44  link=44  | fil 55
  souris 1180px  teil=17.8  stern=17.8 link=17.8 | fil 28.8   ← ROUGE
  souris 1280px  teil=17.8  stern=17.8 link=17.8 | fil 28.8   ← ROUGE
  souris 1920px  teil=17.5  stern=57  link=57   | fil 0        ← ROUGE (fil seul)
  doigt   360px  teil=—     stern=44  link=44  | fil 55
  doigt   412px  teil=—     stern=44  link=44  | fil 55
  doigt   768px  teil=44    stern=44  link=44  | fil 55
  doigt  1180px  teil=44    stern=44  link=44  | fil 55
  doigt  1280px  teil=44    stern=44  link=44  | fil 55
  doigt  1920px  teil=44    stern=61  link=61  | fil 0
```

Au doigt, **les trois classes font déjà 44 px aux six largeurs** : `src/styles/bueroEcrans.js`
l. 33 et l. 48, sous `@media (pointer:coarse)`. Toucher ce régime aurait fait grossir le fil au
téléphone et poussé ★ et 🔗 hors de l'écran — exactement ce que le commit `4b2283d362` a corrigé.
**Le correctif est donc sous `(pointer:fine)` et ne change pas un pixel au doigt.**

## 3. Trois bornes, chacune mesurée et non supposée

Un `min-height:24px` plus spécifique **rabaisse** une cible déjà plus grande. Trois pièges
relevés avec une sonde qui liste les règles qui s'appliquent vraiment au bouton :

- **≤ 820 px** — `styles.js` met déjà **tout `button`** à 44 px
  (`@media (max-width:820px), (pointer:coarse) and (max-height:500px)`). Une règle à 24 px y
  aurait **réduit** la cible de 44 à 24. D'où le plancher à **821 px**.
- **821–1024 px** — l'étoile y a son plancher de 44 px (`@media (max-width:1024px)` de
  `styles.js`), le lien et le morceau de fil n'en ont aucun. D'où **deux blocs** et non un.
  Aucune largeur de l'audit ne tombe dans ce trou (320…820, puis 1180) ; une fenêtre de 900 px, si.
- **≥ 1300 px** — `styles/refonte/kopf.js` replie l'en-tête en **une ligne de 56 px** :
  `.nav-faden` passe en `display:contents`, l'étoile et le lien remplissent la rangée (57 px
  mesurés, d'où `fil 0` : la boîte du `nav` n'existe plus). Seul le morceau de fil reste à 17,5 px.

## 4. Le correctif

`src/modules/navigation/navFadenCibles.css` (feuille de module, 64 lignes), importée par
`NavFaden.jsx`. Trois blocs `@media (pointer:fine)`, aucun `!important`, aucune couleur,
aucun `:has`, **aucune taille obtenue par la police**.

**L'import tient sur la ligne 13 existante.** `src/__tests__/sim5-x16-…test.js` cite `NavFaden.jsx`
**par numéro de ligne** : un import sur une ligne à lui a rendu ce banc rouge (`l.22 — nav.faden`),
d'où l'import accolé à `import { tt }`. C'est la seule raison de cette ligne longue.

**Cascade** : la feuille de l'app (`#josan-app-stil`) est posée **après** les feuilles de module
empaquetées ; chaque règle est donc plus spécifique que celle qu'elle corrige — même parti que
`src/modules/einsatzsteuerung/planungLesbar.css` (wagon M3.css-planung).

## 5. Banc — ROUGE avant, VERT après

`src/__tests__/css-navfaden-1112/navfaden-cibles.test.js` (vitest, vite + Chromium, arbre gardé,
monde local `?dev=dispo&welt=komm`, profil Geschäftsführung, vue `abweichungen`).
Il mesure le rectangle des trois classes — **zone `::before`/`::after` absolue comprise**, comme
le balayage compte une cible — à 360/412/768/1180/1280/1920 × clair/sombre × doigt/souris,
et vérifie en plus qu'aucun morceau ne dépasse le bord droit (garde-fou `4b2283d362`).

| | avant @ed6b4c7ad0 | après |
|---|---|---|
| code nu | **1** (2 essais rouges sur 6) | **0** (6/6) |
| souris, hauteur min…max | stern 17,8…57 · link 17,8…57 · teil 17,5…44 | **stern 24…57 · link 24…57 · teil 24…44** |
| doigt, hauteur min…max | stern 44…61 · link 44…61 · teil 44…44 | **inchangé** |
| requêtes hors 127.0.0.1 | 0 | 0 |
| piège, tentatives sortantes | 0 | 0 |

**Ce qui grossit, et de combien** : la barre du fil passe de **28,8 px à 35 px** à 1180 et 1280 px,
à la souris. Ailleurs, rien ne bouge : 55 px au téléphone avant comme après, et à 1920 px la
rangée unique de 56 px était déjà plus haute que la cible. C'est le prix d'une vraie cible.
L'autre voie — une zone `::after` absolue, qui ne change pas la mise en page — laisserait le
banc rouge, puisqu'il mesure les rectangles des trois classes ; je l'ai écartée et je le dis.

## 6. POINT D'ARRÊT

- **Fait** : banc ROUGE, correctif, banc VERT, lecteurs de NavFaden verts.
- **En cours** : rien.
- **Commande exacte à relancer** :
  `rm -rf dist && PIEGE_LOG=/tmp/piege.log <outils>/lanceur-sur.sh npx vitest run src/__tests__/css-navfaden-1112/navfaden-cibles.test.js --reporter=verbose --silent=false`
  (outils = `scripts/m3-css` @ff64088383 ; `lanceur-sur.sh` et `proxy-piege.mjs` doivent être côte à côte).
- **Prochaine étape** : RENDU au chef et sur le bus.
- **Messages bus en attente** : aucun.

## 7. Règles tenues

`styles.js`, `src/legacy/App.jsx`, `src/lib/roles.js`, `src/lib/**` : **pas touchés**.
Aucun `:has` ajouté. Aucune classe neuve (`design.klassen-existieren` reste vert sans retouche).
`dist/` supprimé après chaque reprise de session (le hook de démarrage le recrée) et après le build.
Pas de PR, pas de force-push, pas de `git stash`, rien sur `main`.
