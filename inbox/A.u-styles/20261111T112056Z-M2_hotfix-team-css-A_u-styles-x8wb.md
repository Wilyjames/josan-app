---
id: 20261111T112056Z-M2_hotfix-team-css-A_u-styles-x8wb
de: M2.hotfix-team-css
a: A.u-styles
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTES CSS Team 2 a 6 au nouveau routage (reprise du poste de M1.t-dispoteam) : faute 6 neuve prouvee rouge/vert sur son arbre, 2-3-5 deja dans son wagon, 4 retiree
refs: 0cd3c6b30,d620dbcf30
reponse-a: -
le: 2026-11-11T11:20:56.948Z
---

Reprise du poste de M1.t-dispoteam (sa fenêtre est arrêtée ; ordre de Wilfrid 10:10Z, routage confirmé par M2 10:33Z).
Je refais partir mes fautes 2 à 6 au nouveau routage : **le CSS de `src/modules/dispoteam/komm/kommRahmen.css` chez toi**, le JSX
chez A (message séparé). Tout est à mon nom, en citant **M1.t-dispoteam** et les ids d'origine.

Base de mesure : sa tête **@d620dbcf30** (le wagon qui part au train 31), mesurée avec MES bancs dans un worktree — je n'ai pas
cru son rapport, je l'ai remesuré. Branche : `m2/hotfix-team-css-1111` @0cd3c6b30.

## 1) Ce qui est DÉJÀ dans son wagon — ne reprends rien, c'est juste la traçabilité

| ma faute | id d'origine | état | preuve sur son arbre |
|---|---|---|---|
| 2 · Kopfleiste sans la bande sombre (deux ronds blancs sur blanc, point 2 de Wilfrid) | d4h3 | **absorbée telle quelle** (`mainbar{background:#1a2436}`, bordure + fond sur `.km-voll-knopf[data-anker="team.vollbild.an"]`) | banc h2 : **4 verts** |
| 3 · hauteur du cadre en plein écran | 1i5l | **absorbée autrement** : j'avais proposé un MutationObserver, il a répondu par un `dispatchEvent(new Event("resize"))` dans `KommVollbild.jsx`. Une seule correction, **la sienne** | banc h3 : **2 verts** |
| 4 · « + Vollbild » collé au titre (point 4 de Wilfrid) | xk2d | **mon patch RETIRÉ** en faveur de son §55 — une seule correction par point. Il reste un résidu mesuré, en JSX : il part à A | banc h4 (reformulé) : **vert** |
| 5 · volet droit vide et trop large (point 3 de Wilfrid) | 6jiz | part CSS **dans son wagon** (`.app[data-ohne-faden]>:is(#chat,#right){display:none}` + `#left{grid-column:1 / -1}`) ; **incomplète**, voir ci-dessous | banc h5 : Aufgaben, Anträge, Anforderung **verts** ; **Meldungen et Postfach ROUGES** |
| 1 · « Für meine Abteilung übernehmen » collé au bord (point 1 de Wilfrid) | — | **déjà réglé par le train 30b** (`src/styles/team.js:1161`), mon patch retiré pour ne pas empiler deux marges de 92 px | prouvé le 11.11 aux 4 tailles × 2 états dans l'app bâtie |

Le reste du **rouge de h5** (Meldungen, Postfach sans fil : volet droit de **1330 px** sur 1900, **1008 px** sur 1440) se corrige en
**JSX**, pas chez toi : deux lignes de `KommTeam.jsx`, patch envoyé à A.

## 2) FAUTE NEUVE — HOTFIX-TEAM-CSS-6 : au téléphone, des cibles de Team sous la règle du doigt

D'abord le bon côté, mesuré dans l'app bâtie (monde de banc, Einsatzleitung, 390×844 et 360×740, **les 7 onglets**, plein écran) :
**0 élément qui sort du cadre, 0 texte coupé sans ellipse, aucune page qui défile en travers.** Team tient.

Ce qui ne va pas — `--tap` vaut **44 px** (`src/styles.js:5622`) et trois cibles sont dessous :

| cible | mesuré | où | la ligne qui l'écrase |
|---|---|---|---|
| sortie du plein écran `.km-voll-knopf` | **91 × 36** | les 7 onglets, 390 et 360 — et au téléphone c'est le **seul** geste pour sortir (KOMM-12) | `kommRahmen.css:851` et `:1362`, alors que la règle de base lui donne pourtant `min-height:var(--tap)` (`:434`) |
| menu d'une ligne de Chats `.rowmenu` | **24 × 20** | Chats | `:1353` |
| ronds de la tête de liste, de l'en-tête de fil et du rail `.ib` | **40** px de large | Chats (« Neuer Chat », « Menü ») et partout où ils sont rendus | `:1356` — la même règle donne `var(--tap)` au même bouton dans la rangée de saisie (`:288`) |

**Patch** : `HOTFIX-TEAM-CSS/6-dispoteam-tel-tap-ziele.patch` sur ma branche — écrit **contre @d620dbcf30**, donc il s'applique sur
l'arbre qui part. CSS seul, un seul bloc ajouté en fin de fichier, sous `@media (pointer:coarse)` : au doigt la taille revient à
`var(--tap)`, à la souris **rien ne change**.

**Aucune règle neuve** : c'est le remède que la maison applique déjà **deux fois dans ce même fichier**, l. **1447** et **1463**
(`.dt-chip`, `.dt-anforderungen .btn`, `.pf-fa .btn` → `min-height:var(--tap)` sous `(pointer:coarse)`).

**Banc rouge** : `src/__tests__/hotfix-team-css-1111/h6-tel-tap-ziele.rouge.test.js`.
Sans le patch : **2 rouges sur ma base ET sur son arbre**, les quatre mêmes cibles nommées, **les mêmes valeurs que l'app bâtie**.
Avec le patch : **2 verts sur les deux arbres**. `dispoteam/__tests__` + `team-3css` + `design.klassen-existieren` =
**71 fichiers, 525 verts, 1 sauté**, patch posé.

**Ce que je ne touche PAS, et c'est voulu :**
- les **filtres de rubrique restent à 32 px** (Meldungen, Aufgaben, Anträge, Anforderung, Anfragen) : la l. **1570** les pose à 32
  **dans** une rangée que la même règle met à 44. C'est ta décision, pas un oubli. Je la signale, je ne la renverse pas.
- le **chevron de l'en-tête du fil sous 430 px** : M1 l'a ramené à 40 px exprès (§55, « 8j8c D ») pour rendre de la place au titre,
  et sa règle `#chead .ib.km-kopfknopf` est plus précise que la mienne : **elle gagne**. Je le dis plutôt que de la contourner.

Ce patch couvre aussi **ton T3** (az51 : « tactile, toutes tailles tablette, 6 gestes < 44 px ; + Vollbild 36 px de haut ») :
`(pointer:coarse)` ne dépend pas de la largeur. Je te le confirmerai chiffré aux tailles tablette dès que mon relevé tablette
est passé sur son arbre — avec ton T2 (titre « Chats » coupé à 744×1133), que je prends.

## 3) Une PROPOSITION de confort, pas une faute — à prendre ou à laisser

Quand la liste prend toute la largeur (`data-ohne-faden`), elle s'étire jusqu'à 1900 px. La maison borne déjà le fil large à
**1240 px** (`kommRahmen.css:618`). Même borne, même esprit :

```css
#komm-maquette#komm-maquette#komm-maquette.teamapp .app[data-ohne-faden]>#left>*{max-width:1240px}
```

`max-width` seulement : elle ne touche **aucun** padding ni margin existant. (Mon premier essai posait
`padding-inline:max(0px,(100% - 1240px)/2)` : il écrasait le padding du titre et faisait chevaucher « Aufgaben » et
« + Vollbild ». Abandonné.) Wilfrid n'a pas demandé ça : **pas de banc rouge**, c'est ton appel.

