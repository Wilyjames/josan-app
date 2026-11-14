# P3 P105 — COMPLÉMENT « OBSERVÉ » à la liste de contrôle MA-design
Déposé par M3.ma-a (couloir C-MA-a), 14.11, train 42. **Ne remplace pas** `P105-LISTE-CONTROLE-MA-DESIGN.md` (M3.ma-b, 11:59Z) : il lui ajoute la colonne qui manquait.

## Pourquoi ce fichier

La liste de ma-b dit, pour chacun des 16 points, **où regarder** et **quoi mesurer**. Elle attend donc quelqu'un qui tienne une borne. Avant de dépenser une borne, j'ai vérifié une chose que personne n'avait vérifiée :

> **Les huit commits jugés par C.rel-k4 sont TOUS DÉJÀ DANS LE GEL 39.**
>
> `git merge-base --is-ancestor <c> origin/m4/train39-gel-1114` → vrai pour
> 6c5abf874a (1b) · e52ce1643f (b1r8) · 93e6861387 (b1r9) · 59b2488ac8 (c1) · a33d2d075d (c1c) · 8382ed6b73 + d5adc00784 (c1c2) · 872865e52e (coq8728).

Les verdicts portent donc sur un état **passé** du gel, et le gel a continué d'avancer depuis. Plusieurs rouges sont déjà corrigés dans la base : les mesurer aujourd'hui, c'est mesurer un fantôme.

Ci-dessous, pour chaque point de ma-b : **OBSERVÉ** (lecture du gel candidat `origin/m4/train39-gel-1114 @e0744362ca`, fichier · ligne) et un classement en trois tas.

| tas | ce que ça veut dire pour la borne |
|---|---|
| **CLOS SUR PIÈCE** | la correction est dans le gel, lisible dans le code. Ne pas remesurer ; au plus, une capture de confirmation. |
| **PIXEL** | vraiment un écart de dessin : il faut la borne et l'image. |
| **SEMIS** | l'écart vient des données du monde palette, pas du code. Corriger le semis, pas l'écran. |
| **IMAGE SIGNÉE** | rien n'est mesurable tant que le propriétaire n'a pas signé une référence. |

Aucune borne montée, ni staging ni prod ouverts : tout ci-dessous est de la lecture de source.

---

## A. Planche 1b — Heute

| n° | OBSERVÉ sur le gel | tas |
|---|---|---|
| A1 | Porte d'ensemble : rien à lire dans le code, c'est une mesure. Mais elle doit être **refaite sur le gel**, pas reprise de 1b-verdict (10,4–10,9 % mesurés sur 6c5abf874a, qui est un ancêtre). | **PIXEL** (à refaire, chiffre de 1b périmé) |
| A2 | `MaHeute.jsx:135` ne pose le saut que si `onChat && route && phase !== "nach"`. `ma-app.js:1193` `.mx-hero .mx-acts .mx-btn.here~.mx-brk{display:none}` l'efface dès que « Vor Ort seit » est là (`MaHeute.jsx:95`, `<span className="mx-btn here">`). Or heute-waehrend.png **montre « Vor Ort seit 06:52 »** : l'image est donc le cas check-in fait, et dans ce cas le saut est déjà caché. Le commentaire de `MaHeute.jsx:131-133` dit exactement cela. Reste le cas läuft **sans** check-in, qui n'est pas dans l'image. | **CLOS SUR PIÈCE** pour le cas de l'image ; le cas « läuft sans check-in » n'a pas de maquette → ne rien corriger à l'aveugle |
| A3 | « Vor Ort seit » : `ma-app.js:79` donne `.mx-btn.here{background:color-mix(--mx-live 14%);color:var(--mx-live);box-shadow:inset 0 0 0 1px …}` — vert sur fond teinté, c'est ce que 1b demandait (« en gris éteint » est l'ancien état). Marge avant Fahrgemeinschaft : `ma-app.js:1214` `.mx-hm{min-height:var(--mx-ziel);margin-block:calc((1.45em - var(--mx-ziel))/2)}` — la compensation de cible est **négative**, elle n'ajoute pas les 8 px reprochés. | « Vor Ort seit » **CLOS SUR PIÈCE** ; halo/dégradé et les 8 px restants : **PIXEL** |
| A4 | Le code rend bien `· 🌙 Nicht stören` — `MaKopfTor.jsx:131`, sous condition `!nurLesen && ns.moeglich && ns.an`. Et la KW n'est retirée que quand un **titre d'écran** est affiché (`titel ? kopfOhneKw(...)`), ce qui n'arrive pas sur Heute. Donc si « KW 45 · Nicht stören » manque en frei, ce n'est pas l'écran : c'est `ns.an` du monde palette, ou l'horloge du harnais. | **SEMIS** (avatar, hauteur et ombre de la barre restent **PIXEL**) |
| A5 | Rien à lire : tout le point (documents BS, compteurs 2/5 et 2/3, Tankbeleg, FG, LN, libellés) est du contenu de `seedPalette.heute.js` / `palette.demodata.js`. | **SEMIS** |

## B. Planches b1r / b1r8 / b1r9 — Team MA

| n° | OBSERVÉ sur le gel | tas |
|---|---|---|
| B1 | Mesure d'ensemble, à refaire sur le gel (b1r9 jugeait 93e6861387, ancêtre). | **PIXEL** (chiffre de b1r9 périmé) |
| B2 | Couleurs A1 : `ma-app.js:1465` ne remappe `--st-info`/`--st-gefahr` vers `--mx-team-push`/`--mx-team-rot` **qu'en thème clair** (`html:not([data-theme="dark"])`). À vérifier que c'est voulu — en sombre les jetons Team ne s'appliquent pas. | **PIXEL**, avec cette question de jeton à trancher d'abord |
| B3 | **Déjà traité, et sous banc.** `src/modules/maTeamB1/team-kontrast-1111.css:19-20` (W3-ma, 11.11) force `.mx-tseg>button>i` à `background:var(--st-ok); color:var(--mx-auf-nacht)`, et `color:var(--auf-akzent)` en sombre ; banc `src/__tests__/css-ma-1111/ma-kontrast-cible.test.js`, qui mesure l'app réelle en clair ET en sombre. Avec les jetons du gel, blanc sur `--st-gefahr` `#A2332F` = **6,88:1** et sur `--mx-team-rot` `#EB003A` = **4,57:1** : le 1,93:1 de b1r8 ne se reproduit sur aucun des deux. | **CLOS SUR PIÈCE** — si la borne retrouve 1,93:1, qu'elle nomme l'élément exact, ce n'est pas celui-là |
| B4 | `ma-app.js:1359-1361` : `.mx-tseg{display:flex;gap:8px;padding:0;overflow-x:auto}` et des pilules `flex:none`. Le `padding:0` de 1359 **enlève** le `padding:4px` de 482 sans rendre de marge de fin ; la dernière pilule peut donc venir au ras du bord droit d'une bande qui défile. C'est cohérent avec le défaut mesuré. Correctif probable d'une ligne (`padding-inline` de fin, ou `scroll-padding`). | **PIXEL** — mais la cause est identifiée, la borne n'a qu'à confirmer |
| B5 | **Corrigé dans le gel.** `team-b1.css:136` : `.maapp .mx-team .mx-trow>.mx-i{fill:currentColor;stroke:none}`, et la rangée « Archiviert » est bien `<button className="mx-trow arch">` avec `<I d={P.archiv}/>` en enfant direct (`TeamChats.jsx:163-164`) ; `P.archiv` (`teamIkonen.js`) est un tracé **plein**. L'icône n'est donc plus au trait. La typographie du héros et des lignes, elle, reste à mesurer. | icône **CLOS SUR PIÈCE** ; typographie **PIXEL** |
| B6 | `ma-app.js:46` : `.mx-side{background:var(--mx-nacht);color:var(--nacht-dunst)}`. Le fond est un jeton unique : si l'image le veut plus sombre, c'est **une valeur de jeton** à changer, pas une règle. | **PIXEL**, correctif à un jeton |

## C. Planches c1 / c1c — Profil

| n° | OBSERVÉ sur le gel | tas |
|---|---|---|
| C1 | **Corrigé.** `ProfilMaquette.jsx:621` : `<Kopf n="schloss" t={"PASSWORT ÄNDERN"} />`. Tous les autres titres de carte sont en capitales de la même façon (PROFILFOTO, MEINE DATEN, MEIN FAHRZEUG, BENACHRICHTIGUNGEN…). Le m5 de c1-verdict est levé. | **CLOS SUR PIÈCE** |
| C2 | **Toujours vrai, et la cause est nommée.** L'en-tête fait `initialen(name)` — `kopfLogik.js:12`, qui lit un suffixe numérique : `« MA-13 » → « 13 »`, et son commentaire dit que c'est **la règle de la palette**. Le Profil fait `initials(me.name)` — `lib/format.js:243`, première lettre de chaque mot : `« MA-13 » → « M »`. Deux règles, deux résultats, pour la même personne (`ProfilMaquette.jsx:381` contre `MaKopfTor.jsx:138`). **Celui qui est hors maquette est le Profil** : le correctif est d'une ligne, importer `initialen` de `kopfLogik.js` dans le Profil. Je ne le pose pas : le Profil est le couloir C-MA-b / C1. | **CLOS SUR PIÈCE** — défaut confirmé, correctif d'une ligne, pas besoin de borne |
| C3 | **Harnais déjà réparé.** `scripts/maquette/coque-profil.cjs:15-16` : en dessous de 1024 px il clique `[data-anker="ma-avatar"], .mx-avb` ; à 1024 px et plus il clique `[data-anker="ma-tab-profil"]` de la colonne latérale, précisément parce que `.mx-avb` y est caché. L'attente de 30 s de c1c2 ne peut plus se produire. | **CLOS SUR PIÈCE** |
| C4 | Rien à lire : c1c2 a montré que les « portes Profil » mesuraient l'app contre **une vieille capture d'elle-même** (RAPPORTS/MA-C1/palette-profil-*.png, faites par le lot). Utile en non-régression, nul comme porte. | **IMAGE SIGNÉE** |
| C5 | Le correctif annoncé par ma-b est sur **m3/t42-ma-b-1114 @32a94e03f0**, pas dans le gel : sur le gel la plaque se lit encore `ProfilMaquette.jsx:648-650` sans règle de non-césure. À confirmer **après** la fusion de ma-b, pas avant. | **PIXEL après fusion** (sinon on mesure l'ancien état) |

## D. Planche coq8728 — Heute

| n° | OBSERVÉ sur le gel | tas |
|---|---|---|
| D1 | Le compte n'est pas calculé par l'écran : `MaHeute.jsx:141-147`, `HeldFrei({ fristHeute })` ne fait qu'écrire la valeur reçue (`data-n={fristHeute}`, « Nichts mit Frist heute. » si 0). L'écart 1 / 2 vient donc de l'appelant et du semis, exactement comme coq8728 le soupçonnait. **Ne pas toucher à l'écran.** | **SEMIS** |
| D2 | coq8728 dit lui-même de remesurer **après** le correctif du bandeau, qui appartient à B3-design (`seedPalette.maB3.js:15`, `setTimeout(2000)` hors chaîne, `paletteSaatWarten` sans appelant). Tant que le bandeau se peint au chargement, deux passes ne seront jamais identiques et aucun chiffre Heute ne vaut. | **PIXEL, mais bloqué** : d'abord le semis B3 |

## E. Planche 76 — MaPlan

| n° | OBSERVÉ | tas |
|---|---|---|
| E1 | Nuance utile : contrairement au Profil (C4), la palette **a** un écran Plan — c1c2-verdict énumère `palette/ecrans : heute-*, plan, stunden, team, tank, material` et leurs `dk-`. L'écran existe aussi côté app (`src/modules/ma/MaPlan.jsx`). Ce qui manque n'est donc pas l'image, c'est **la signature de la planche 76**. La question au propriétaire est courte : « la planche 76 fait-elle foi pour MaPlan, oui ou non ? » | **IMAGE SIGNÉE** (une signature, pas un dessin) |

## F / G — repris sans changement

F1 (quelle maquette « Für dich » fait foi) et F2 restent entiers : ce sont des décisions, pas des mesures. G (ce que C-MA-b a déjà corrigé au T42) est à confirmer **après fusion**, comme C5.

---

## Ce que ce complément change pour la borne

Sur les 16 points de ma-b :

- **6 sont clos sur pièce** et ne méritent plus une mesure : A2 (cas de l'image), A3 (« Vor Ort seit »), B3, B5 (icône), C1, C3.
- **1 est clos sur pièce comme DÉFAUT CONFIRMÉ**, avec son correctif d'une ligne déjà nommé : C2 (initiales), à poser par le porteur du Profil.
- **3 sont du semis, pas du code** : A4 (Nicht stören / KW), A5, D1 — corriger le monde palette, jamais l'écran.
- **2 sont bloqués** et mesurer maintenant ne prouverait rien : D2 (attend le semis B3), C5 + G (attendent la fusion de ma-b).
- **2 attendent une signature du propriétaire** : C4, E1.
- **Restent à mesurer pour de bon : A1, A3 (halo, 8 px), A4 (avatar, barre), B1, B2, B4, B5 (typographie), B6.** Et les chiffres de 1b / b1r8 / b1r9 / coq8728 sont **périmés** : ils jugeaient des ancêtres du gel, il faut repartir de zéro sur `@e0744362ca`.

## Ce que je n'ai pas fait, et pourquoi

Aucune capture, aucune borne, aucun `vite`, ni staging ni prod : les règles dures me l'interdisent et M3 l'a redit. Tout ci-dessus est vérifiable par `git show origin/m4/train39-gel-1114:<fichier>` aux lignes citées. Je n'ai posé **aucun** correctif : C2 et B4 touchent des zones qui ne sont pas les miennes (Profil = C-MA-b / C1 ; Team = B1), je les laisse à leur porteur.
