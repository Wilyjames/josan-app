# Interrupteur `read_from["ma:nav_grossziel"]` — la cible tactile des sept boutons de la navigation MA

**AUS par défaut.** Éteint, aucun attribut n'est posé et aucune règle ne
s'applique : la navigation d'aujourd'hui, **à l'octet**.

## Pourquoi

Mesuré au navigateur (Chromium, vraies feuilles : `src/styles/ma-app.js`
`MA_APP_CSS` — la palette intégrée par A1 — et
`src/modules/maTabbar/maquette-tabbar.css`), banc
`src/__tests__/t44-p58/p58-48px.nav.test.jsx` :

| forme | boutons | hauteur mesurée |
|---|---|---|
| téléphone 390 px, barre du bas `.mx-tabbar` | 6 | **déjà ≥ 48 px** |
| bureau 1280 px, menu de gauche `.mx-side` | 6 onglets | **40 px** — sous la cible |
| bureau 1280 px, bouton profil `.mx-me` | 1 | **60 px** — la tenait déjà |

Ce sont donc **six des sept** boutons que ce lot relève, pas sept : la fiche
`41-P58.md` parlait du groupe des sept (les six de `MA_NAV_TABS` plus le profil,
décision M3 du 17.11 07:14Z).

La règle de la maison est **48 px**, celle du `.jd-knopf` ; WCAG 2.2 AA 2.5.8
(« Target Size (Minimum) ») n'exige que 24. Le bureau n'est pas que la souris :
une tablette en paysage passe les 1024 px et reçoit le menu de gauche.

## Ce que la clé change, allumée

`MaNav` pose `data-grossziel` sur `.mx-tabbar` et sur `.mx-side`
(`src/modules/maTabbar/navGrossziel.js`), et la feuille de placement ajoute :

```css
.maapp .mx-side[data-grossziel] nav button,
.maapp .mx-side[data-grossziel] .mx-me{min-height:48px}
.maapp .mx-tabbar[data-grossziel] button{min-height:48px}
```

Rien d'autre. **Ni le nombre ni l'ordre des boutons ne changent** — aucun onglet
n'est ajouté. Aucune couleur, aucune taille de police, aucun `!important` : la
palette reste seule juge du dessin.

La barre du bas reçoit la règle alors qu'elle tient déjà les 48 px : elle ne
change rien aujourd'hui, et elle protège la cible si la palette venait à
resserrer ces boutons.

## Bancs

- `src/__tests__/t44-p58/p58-48px.nav.test.jsx` — **banc nav37**, inerte sans
  `P58_NAV=1`, car une cible de 48 px ne se mesure pas en texte. Quatre clauses :
  éteinte, les sept mesurent `[40, 40, 40, 40, 40, 40, 60]` ; allumée, les six du
  téléphone et les sept du bureau sont ≥ 48 ; et le banc ne lance aucun
  navigateur sans le drapeau.
  `P58_NAV=1 npx vitest run src/__tests__/t44-p58/p58-48px.nav.test.jsx`
- `src/__tests__/t44-p58/p58-grossziel.test.jsx` — la garde **ordinaire**, qui
  tourne dans toutes les passes : éteinte aucun attribut, allumée l'attribut sur
  les deux formes, la hauteur posée **uniquement** derrière l'attribut, et
  l'ordre des six onglets inchangé.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19917` (`MaNav`).
