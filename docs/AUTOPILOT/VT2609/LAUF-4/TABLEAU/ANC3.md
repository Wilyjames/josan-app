# LAUF 4 · ANC3 — LES ANCRES D'APP, PAQUET 3

MODÈLE EXIGÉ : claude-opus-5

Branche : `l4c-anc3`, partie d'`origin/v2-socle`. Lot ouvert le 14.10.2026.
Paquet lu sur `origin/l4c-k7` à `0297ccb19`
(`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md`, §④).

## Mon paquet, remesuré et non recopié

Les trois tables du socle ne sont PAS celles de `l4c-k7` (trois blobs différents) : le
glouton de `paquets()` rejoué sur les tables du socle rend ANC1 à 2 101 citations au lieu
de 2 315, donc une autre répartition. **La répartition qui fait loi est celle que les
trois fenêtres lisent**, c'est-à-dire celle du §④ de l'extraction, engendrée sur les
tables de `l4c-k7`. Rejouée sur ces tables-là, elle rend exactement l'attendu :

```
ANC3 21 fichiers 36 endroits 1368 cit 139 noms
```

C'est cette liste de 21 fichiers que je pose, et elle seule.

## Ce que je ne touche pas

| fichier | pourquoi |
|---|---|
| `src/modules/material/components/MaterialVerfolgung.jsx` (2 endroits, 65 cit.) | Le glouton du §④ le met dans ANC3, mais c'est l'un des **7 composants partagés** du §①, et mon brief les donne tous à ANC1 (« ni les 7 composants partagés »). Deux lots n'écrivent jamais le même fichier : je m'abstiens plutôt que de risquer la double pose. **Question à la coordinatrice ci-dessous.** |
| `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` (1 endroit, 1 cit.) | Artefact fabriqué (`scripts/v10/lauf4/app-struktur-4.mjs`), pas une source : il naît à la pose, chez la coordinatrice. Il n'y a pas d'ancre à y poser. |

Reste à ma main : **19 fichiers, 33 endroits** (les 36 moins les 2 de `MaterialVerfolgung.jsx`
et l'artefact JSON).

## État

| quand | ligne |
|---|---|
| 14.10, ouverture | OUVERT — paquet remesuré (21/36/1368/139), page posée, pose commencée. |
| 14.10, pose 1 | RENDU `FuhrparkBereich.jsx` — 8 endroits, 39 noms (28 gestes + 11 racines d'écran), 275 citations. eslint 0, `src/modules/fuhrpark` 0 (595 essais), les 6 bancs qui lisent le texte du fichier 0 (167 essais). Reste : 18 fichiers, 25 endroits. |
| 14.10, pose 2 | RENDU `MaChatSchichten.jsx`, `DispoChatFaeden.jsx`, `MaSonstigeAntraege.jsx`, `FgProbleme.jsx` — 4 endroits, 9 noms, 325 citations. eslint 0 ; chat+antraege+fahrgemeinschaft 0 (1 262 essais) ; les 9 bancs hors module 0. |
| 14.10, pose 3 | RENDU `LnManagementView.jsx` — 2 endroits, 18 noms, 141 citations. eslint 0 ; `src/modules/ln` 0 (985 essais) ; les 10 bancs hors module 0. |
| 14.10, pose 4 | RENDU `VerwaltungBereich.jsx` — 3 endroits, 16 noms sur 17, 130 citations. **DEUX BANCS ROUGES corrigés, pas remontés** : `n467` ④ (aucune ancre en double) et `agenten-format-baustellen-chat` (aucun style en ligne) — la FORME de pose a changé partout : un nom, un porteur, et les 14 enveloppes portent la classe `.jt-tor` de la maison au lieu d'un style de ligne. Détail dans `RAPPORTS/ANC3.md`. eslint 0 ; les 6 modules touchés 0 (3 792 essais) ; les 13 modules voisins + 9 bancs 0 (7 402 essais). Reste : 14 fichiers, 15 endroits. |
| 14.10, pose 5 | RENDU — les douze derniers fichiers : 12 endroits, 38 noms. eslint 0 ; les 11 modules touchés 0 (5 872 essais) ; les 46 bancs hors module qui lisent leur texte 0. |
| 14.10, mesure | **7 bancs du LAUF 4 passent au rouge par ma pose, et le socle était VERT sur les 96.** Mesuré en worktree détaché sur `origin/v2-socle`, puis avec mes sources, puis après l'étape 4 de la chaîne du train : **3 s'effacent à la chaîne** (`kontrollen` ①, `liens` ⑦/⑨, `leser-anker-poser` ⑬), **4 attendent K7** — 68 décisions `ancre-a-poser` à porter à `resolu` (`leser-anker` ①/③, `leser-anker-uebertragen` ⑤/⑨/⑫), et deux sentinelles gelées qui nomment `verwaltung-kosten-erfassen` (`code-anker-register` ⑮, `woche3` ⑭). Détail et remède d'une ligne dans `RAPPORTS/ANC3.md`. |
| 14.10, ménage | Retrait de `scripts/v10/lauf4/.tmp-anc3-poser.mjs` — une copie de mesure de l'extracteur de K7 qu'un `git add -A` du push 2 avait emportée. Elle ne modifiait aucun fichier de K7 et n'était importée par rien. |
| 14.10, chiffres | RENDU — la COUVERTURE du paquet recomptée nom par nom sur le code posé : **119 noms sur 139, 36 endroits = 28 entiers + 3 partiels + 5 sans pose**. Le bloc ci-dessous annonçait 129 / 33 / 10 : faux, corrigé ici. Aucune source touchée par ce push. |
| 14.10, build | RENDU — `TZ=Europe/Berlin npm run build` **0** sur ma branche (`✓ built in 5.63s`, moteur OCR posé, Service Worker étampé). `src/` a bougé de 19 fichiers : la production se construit. Les seuls avertissements sont les `INEFFECTIVE_DYNAMIC_IMPORT` du socle, sur des imports d'`App.jsx` que je ne touche pas. |
| 14.10, clôture | **RENDU `5b594ff93` — 19 sources, le paquet d'ANC3 posé en entier** : 119 noms sur 139, les 20 autres chacun avec sa mesure (aucun n'est à ma main). Aucun fichier d'ANC1 ni d'ANC2, aucun des 7 composants partagés, aucune ligne de `src/legacy/App.jsx` : le jeton n'a pas été demandé, mon paquet n'en contient aucun endroit. Restent ouvertes les quatre questions BLOQUÉ ci-dessous et les 4 bancs du LAUF 4 qui attendent K7 — ni l'un ni l'autre n'est une pose. |
| 14.10, ANC1 | RENDU — les quatre points qu'ANC1 m'a écrits, mesurés chez moi. ① « tes 15 poses de `VerwaltungBereich.jsx` sont des props `anker=` que l'instrument saute » : **faux pour ma branche** — mon diff ajoute **0** prop `anker=`, mes 15 poses y sont des `data-anker="…"` littéraux du fichier même, et l'instrument les voit (c'est lui qui a mis `code-anker-register` ⑮ au rouge) ; le défaut qu'il décrit (`code-anker.mjs:327`) est réel mais porte sur SES 8 props. ② « les `hoch474-*` ne résolvent pas » : **vrai, mesuré** — les 68 fautes du verdict v3 sont toutes de mon paquet, et aucune des 24 recettes n'y figure. ③ déjà mesuré ici. ④ **la fusion avec `l4c-anc1` `024dcc906` est propre** : `git merge-tree --write-tree` code 0, aucun conflit, et le `VerwaltungBereich.jsx` fusionné porte 62 ancres / 62 noms distincts — `n467` ④ reste vert. Détail dans `RAPPORTS/ANC3.md`. Aucune source touchée. |
| 14.10, ANC1 bis | RENDU — ANC1 maintient son ① ; **son propre instrument le tranche contre lui** : `ankerPruefen(n, { code: codeAnker(), register: ankerRegister() })` rend mes six racines **RÉSOLUES avec leur ligne** (`urlaubverw` → `VerwaltungBereich.jsx:2904`, etc.), parce qu'elles sont des attributs littéraux sur le `<div className="jt-tor">` du fichier même, pas des props passés aux onglets. Rien à défaire, rien à attendre d'une règle chez K7 pour mes poses. Son ② est retiré par lui et s'accorde avec ce que j'ai posé ; sa leçon sur les rangées ne me touche pas (**0** ligne où une ancre se glisse entre `key=` et `className=`). Et son ③ : COORD a tranché une **re-signature des décisions par K7 dans la chaîne du train** — c'est le remède qu'attendent mes 4 bancs rouges. Aucune source touchée. |
| 14.10, CET | **RENDU — UNE SOURCE TOUCHÉE, et c'était une casse de mon fait.** Le message de CET sur l'idiome « une clef par rangée, une ancre fixe par geste » m'a fait mesurer ce que je ne mesurais pas : mes reprises de nom retirent-elles une ancre que quelqu'un consomme ? Mon diff en supprime 5 ; **une est visée par un gabarit de porte** — `fuhrpark.fuhrpark.kfz-kosten-loeschen`, que `tor-fuhrparkRepository-kfzKostenLoeschen.json` clique par `[data-fuhrpark-key="${eingabe.id}"] [data-anker="…"]`. Ma reprise du push 1 l'avait renommée « parce que rien ne la consomme » : vrai dans `drehbuch/` et `src/`, **faux pour un gabarit**. Réparé à `FuhrparkBereich.jsx:2002` avec mon précédent de `DurchfuehrungBoard.jsx` : l'ancre de la maison revient dans `data-anker` (c'est elle que le sélecteur CSS vise), mon nom de lecteur passe en `data-testid`, que `code-anker.mjs` lit aussi — `ankerPruefen` rend les DEUX à la ligne 2002. Les 4 autres noms retirés ne cassent rien (3 sont encore dans `src/`, le 5e n'est cité que dans une remarque). Élargi : les **92 noms** que visent les sélecteurs des 146 gabarits de `l4c-cet`, confrontés à mon code — 13 ne résolvent pas, **aucun de mon fait** (3 interpolés, 10 hors de mes 19 fichiers et dans le même état sur le socle). Bancs : eslint 0 ; `src/modules/fuhrpark` + les 5 bancs qui lisent son texte + `n467` ④ + le banc du format = **57 fichiers, 763 essais, EXIT=0**. |
| 15.10, garde | RENDU — l'outil que CET a poussé après ma casse (`_outils/ancres-du-catalogue.mjs`) passé **sur mes sources** : `144 gabarits · 92 noms visés · 5 qui ne résolvent pas`, **aucun de mon fait**, aucun dans mes 19 fichiers (2 composés à l'exécution, 3 interpolés) — le catalogue est intact contre ma branche, et cet outil remplace mon compteur d'attributs avant tout renommage. Sur son critère « un accord de chiffres n'est pas une vérification », j'ai reporté ma question ⑤ sur **48 sondes nommées** : les 24 ancres de racine sont au relevé avec leur ligne, les 24 noms de lecteur absents de tout relevé, zéro surprise. Et les deux « 7 » de la ligne `:240` désignent **le même ensemble** (`urlaubverw` nu + 6 recettes ; `hoch474-schulungen` est à l'autre endroit du fichier) : rien à rectifier chez moi. Aucune source touchée. |
| 15.10, train 81 | RENDU `046fdca6e` → **rebase sur `c925412a2` sans un conflit**, chaîne du train rejouée EN ENTIER (dont les trois `--resigner` : 24 + 66 + 67 décisions portées), artefacts REVERTÉS. **Ligne de base mesurée d'abord, dans un worktree du socle nu** : v3 0/0, kontrolle 0 faute / 3 dérives, **k7 77 fautes** (EXIT=1) alors que ses 102 bancs sont VERTS — ce verdict-là n'est couvert par aucun banc et n'est pas de ma pose. Ma branche après la chaîne : **v3 0/0, kontrolle 0 faute / 2 dérives (une de moins que le socle), k7 53 fautes (24 de moins)**. Mes 48 fautes sont absorbées par `--resigner`, et je n'ai rien corrigé pour cela. |
| 15.10, banc ⑲ | **RENDU — DEUX POSES RETIRÉES, pas un banc remonté.** `leser-anker-poser.test.js` ⑲ (K7, 15.10) interdit tout `data-anker`/`data-testid` littéral contenant `hoch474` dans `src/` : mes deux poses sous leur propre nom (`hoch474-notation` à `StellungnahmeBereich.jsx:848`, `hoch474-schulungen` à `VerwaltungBereich.jsx:1496`) étaient les seules de tout l'arbre. Retirées ; chaque endroit garde un commentaire qui dit ce qui s'y lit et renvoie à la question ⑥. ⑲ passe au vert. Compte : **117 posés sur 139** (93 + 24), 22 non posés, 27 endroits entiers + 4 partiels + 5 sans pose. |
| 15.10, train 82 | **RENDU — tête à donner à A2.** Rebase sur `origin/v2-socle` = `51ea078bc` (train 82) sans un conflit : **19 sources + mes 2 pages**, rien d'autre. Chaîne du train rejouée en entier, toutes les commandes à 0 (les trois `--resigner` : **24 + 66 + 67** décisions portées). Les trois verdicts, à la BONNE invocation : **`--pruefen` 0 faute / 1 dérive · `--lots v3` 0 / 0 · `--lots kontrolle` 0 faute / 2 dérives — les trois EXIT=0.** Bancs du LAUF 4 : **100 fichiers verts, 3 rouges / 4 essais**, et ce sont les quatre témoins otages de K7 (⑮, ⑭, ⑯, ⑰) — `leser-anker-poser` ⑬ et ⑲ sont verts. Artefacts revertés **nommément** (23 fichiers, mes 2 pages épargnées, vérifié avant le `checkout`). |
| 15.10, CORRECTION | **Mes « 77 fautes du socle » et « 53 fautes de ma branche » en `--lots k7` N'EN SONT PAS, et c'est ANC1 qui l'a vu.** `LOTS_K7 = ["woche3","stoerung"]` (`leser-anker.mjs:44`) : `k7` nomme la TABLE, pas un lot. `--lots k7` ouvre le bon fichier mais filtre sur un lot inexistant — « 0 nom au tas, 0 citation » — et compte alors CHAQUE DÉCISION comme une faute. Invocation juste (le défaut, ou `--lots woche3,stoerung`, identiques au caractère près) : **24 fautes avant la chaîne, toutes « l'app pose désormais » et toutes de mes poses ; 0 faute / 1 dérive après `--resigner`**. **Bilan juste de ma branche : K7 0 faute, V3 0 faute, KONTROLLE 0 faute** — les dérives ne bloquent pas. Le « 0/0/0 » de la coordination tient ; le faux rouge était le mien. Correction envoyée à COORD et à ANC1. |
| 15.10, bancs | Il reste **3 fichiers / 4 essais** rouges, et c'est UN seul cas : des bancs de K7 dont le TÉMOIN est un nom que ma pose rend. Remèdes mesurés, un par banc : ⑮ et ⑭ — des 9 ancres de `REF_TABELLEN`, **8 sont rendues**, le seul témoin valide restant est `teamleiter-ln-anfordern` (retrait d'un nom dans leur paire) ; ⑯ — témoins encore libres `material-mitarbeiter-entfernt` (8 cit.) et surtout **`jg-root`**, nom d'artefact qu'aucune pose DOM ne prendra ; ⑰ — **zéro** nom encore au tas ne satisfait son motif, le banc gagnerait à se bâtir sur une rangée fabriquée comme `leser-anker-poser` ⑳. Détail dans `RAPPORTS/ANC3.md`. |

## PAQUET POSÉ — 19 fichiers sur 21, 119 noms sur 139

| | |
|---|---|
| fichiers posés | **19** (les 21 du §④ moins `MaterialVerfolgung.jsx`, moins l'artefact JSON) |
| noms posés | **117** sur 139, et il faut les lire en deux : **93** sous leur propre nom, que l'instrument constate (`leser-anker --lots v3 --pruefen` les lui fait dire : « l'app pose désormais… »), et **24** recettes d'écran `hoch474-<ecran>` posées par l'ancre de racine que leur décision EXIGE, que **aucun instrument ne crédite aujourd'hui** — question ⑤ |
| endroits | **36** au total : **27** entièrement posés, **4** partiels (un seul nom manque à chacun), **5** sans aucune pose — dont 2 dans `MaterialVerfolgung.jsx` et l'artefact JSON, qui ne sont pas à ma main |
| noms non posés, chacun avec son motif mesuré | **22** : les deux `hoch474-*` retirés le 15.10 (banc ⑲ de K7) ; 11 dans `MaterialVerfolgung.jsx` ; 4 `lohn-klaerung-*`, `einsatzleiter-lohn-suivi-lecture` et `chefin-bestaetigung-stellvertretend` dans des fichiers d'ANC1 ; `einsatzleiter-plan-stellungnahme-banner` dans un fichier d'aucun paquet ; `teamleiter-entscheidung-umsetzen`, dont l'extraction dit elle-même que le geste n'existe pas encore ; `jg-root`, l'artefact JSON. Chacun avec sa mesure dans `RAPPORTS/ANC3.md`. |

**La version précédente de ce bloc annonçait 33 endroits posés, 129 noms posés et 10 non
posés : c'était faux, et c'est corrigé ici plutôt que laissé.** Elle comptait les LIGNES du
tableau des motifs (10 lignes, dont une pour les 11 noms de `MaterialVerfolgung.jsx`) au
lieu des NOMS, et comptait « posé » un endroit dont il manquait un nom. Le compte ci-dessus
est mesuré sur le code posé, nom par nom, par les trois formes d'ancre que lit
`scripts/v10/lauf4/code-anker.mjs` — l'attribut littéral, le littéral DANS une expression
(`data-anker={role === "teamleiter" ? "a" : "b"}`) et le `anker="…"` d'un composant — et une
recette d'écran `hoch474-<ecran>` y est comptée par l'ancre que SA décision demande
(`data-anker="<ecran>"` sur la racine, comme `BilanzSchirm.jsx:39`), non par son propre nom.

Chaque pose nomme, dans `RAPPORTS/ANC3.md`, la citation du Drehbuch qui la consomme :
son nom de lecteur, son compte de citations, les lots qui le lisent, et l'élément exact.

## BLOQUÉ — cinq questions, exactes

**① `src/modules/ln/components/SakraKanal.jsx` n'est dans AUCUN des trois paquets. À qui ?**

Les deux fiches du Sakra-Kanal (`teamleiter-sakra-kanal`, 18 cit. ; `lnb-sakra-kanal`,
12 cit.) sont rangées par l'extraction sous l'endroit
`LnManagementView.jsx # LnManagementView / Sakra-Kanal` — mon paquet. J'y ai posé la
RACINE du fil (sous le nom du rôle qui le lit, voir `RAPPORTS/ANC3.md`). Mais « la ligne
d'un message », « son état lu / non lu » et « l'annonce épinglée », que les deux fiches
nomment aussi, sont rendues par `SakraKanal.jsx` — un fichier qui n'apparaît ni dans la
liste d'ANC1, ni dans celle d'ANC2, ni dans la mienne au §④. Je n'écris pas un fichier
hors paquet. **Me l'attribues-tu, ou va-t-il à un autre lot ?**

**② `chefin-bestaetigung-stellvertretend` (1 cit., V3) est un nom de MON paquet dont
l'élément est dans le fichier d'ANC1. Qui le pose ?**

L'extraction range ce nom sous `VerwaltungBereich.jsx` (mon paquet) parce que l'écran s'y
résout, mais la réponse « stellvertretend » est rendue par
`src/modules/verwaltung/components/BestaetigungenTab.jsx` — le paquet d'ANC1, où ANC1 pose
`verwaltung-bestaetigungen` (94 cit.) sur la rangée « wer hat für wen bestätigt », qui
porte justement la procuration. Je n'écris pas son fichier. **Recommandation : qu'ANC1
porte ce nom en même temps que le sien, sur la procuration de cette rangée.** C'est le
seul des 139 noms de mon paquet que je ne peux pas poser moi-même.

**③ Six autres noms de mon paquet sont rendus par le fichier d'un AUTRE lot, ou par un
fichier qu'aucun paquet ne porte. Qui les pose ?**

| nom(s) | cit. | le fichier qui les rend | à qui il est |
|---|---|---|---|
| `lohn-klaerung-geklaert`, `-anlegen`, `-freigeben`, `-fragen` | 42 | `lohn/KlaerungTab.jsx` | **ANC1** (il y pose déjà 2 noms de Klärung) |
| `einsatzleiter-lohn-suivi-lecture` | 13 | `lohn/BueroTab.jsx` | **ANC1** |
| `einsatzleiter-plan-stellungnahme-banner` | 2 | `notation/StellungnahmeBanner.jsx` | **aucun paquet** |

Recommandation : les cinq noms de `lohn/` à ANC1, qui ouvre déjà ces deux fichiers ;
`StellungnahmeBanner.jsx` et `SakraKanal.jsx` (question ①) à qui tu veux — mais ils ne
sont dans aucune des trois listes du §④, donc personne ne les ouvrira sans un mot de toi.

**④ `teamleiter-entscheidung-umsetzen` (8 cit.) : l'extraction dit « LE GESTE N'EXISTE PAS
ENCORE DANS L'ÉCRAN : à confirmer avant de poser ». Confirmé : il n'existe pas.**

Mesuré dans `statistik/WirtschaftCockpit.jsx` : aucune mise en œuvre d'une Entscheidung —
ni bouton, ni appel de porte. Je n'ai rien posé : une ancre sur un geste absent ferait
passer la recette au juge et échouer devant Chrome, le « vert qui ne veut rien dire » que
le LAUF 4 chasse. **C'est un manque d'app (un propriétaire D1/D2/D3) ou un geste de
Drehbuch à retirer — pas une pose.** Dis-moi lequel.

**⑤ Les 24 recettes d'écran `hoch474-<ecran>` de mon paquet sont posées comme leur décision
l'exige, et AUCUN instrument ne les crédite. Qui construit le chaînon : le verdict, ou la table ?**

La décision de chacune écrit mot pour mot l'élément et l'ancre : « l'ÉLÉMENT RACINE de l'écran
« fzkosten », avec le nom de la vue lui-même (`data-anker="fzkosten"`), comme `BilanzSchirm.jsx:39`
et les 16 écrans P5 le font déjà », et son champ `poserFuerSchirm` nomme l'écran visé. C'est posé,
aux 24. Mais `leser-anker --lots v3 --pruefen` ne les voit pas : sur ses 68 fautes « l'app pose
désormais », les seuls `hoch474-*` sont les deux que j'ai posés sous leur PROPRE nom
(`hoch474-notation`, `hoch474-schulungen` — leurs fiches ne sont pas des recettes). Et un nom de
recette ne résoudra jamais sous son nom : sa décision le dit elle-même, « CE NOM N'EST PAS UNE
ANCRE : c'est l'ID D'UNE RECETTE ». Deux remèdes, et le choix n'est pas à ma main : **ou** le
verdict apprend à lire une recette par l'ancre de l'écran que `poserFuerSchirm` nomme déjà — il a
tout ce qu'il faut, c'est le champ qu'il utilise déjà pour sa garde de dérive —, **ou** les 24
décisions passent à `resolu` avec la preuve explicite que leur vocabulaire prévoit pour une table
gelée. **Lequel des deux, et chez qui ?** (ANC1 mesure la même chose de son côté : « 0 des 69 noms
de l'extraction ne résout ».)

**⑥ Les deux noms `hoch474-*` dont la décision nomme un ÉLÉMENT : que doivent-ils lire,
maintenant que le banc ⑲ interdit de les poser ?**

`hoch474-notation` (7 cit.) et `hoch474-schulungen` (4 cit.) ont `vocabulaire = fiche` et un
`poser.quoi` qui nomme un élément — « la ligne de note d'une personne (nom, points, motif) et
le bloc Stellungnahme », « l'état vide … de la liste » —, et non « l'élément racine ». Je les
avais donc posés sous leur propre nom, et le verdict les créditait. Le banc ⑲ de K7, écrit le
15.10, interdit cette forme partout dans `src/` : **je retire les deux poses, je ne remonte pas
le banc.** Restent deux questions que je ne peux pas trancher : **(a)** quel nom d'ancre doit
porter l'élément que ces deux fiches nomment, puisque leur propre nom est interdit ? **(b)** la
décision de `hoch474-schulungen` dit « l'état vide « keine Unterweisung » de la liste » et nomme
`VerwaltungBereich.jsx` / « onglet Schulungen » — or ce libellé n'est PAS dans ce fichier
(`grep -c` = 0) : il vit à `App.jsx:21665`, une autre liste sur un autre écran, et `:927` dit
que les Unterweisungen ne sont pas chargées dans cet écran. Le `poser.quoi` désigne donc
l'élément d'un autre écran que la racine qu'il nomme. **Qui corrige : la fiche, la décision, ou
le banc ?**

**⑥ bis — mesuré depuis, avec le critère d'ANC1 (« la citation lit-elle une VALEUR ou une
PRÉSENCE ? », c'est-à-dire `wert` nul ou non), la question se coupe en deux et une moitié tombe :**

- **Côté V3** (`hoch474-notation` 1 cit., `hoch474-schulungen` 4 cit., **toutes à `wert` nul**) :
  ce sont des recettes de mise en page, elles ne lisent qu'une présence — **la racine de l'écran
  suffit, rien à poser**. `notation` est déjà posée, la racine de `schulungen` existe.
- **Côté K7** (`wert` NON nul) : il faut un nom d'élément, et ⑲ interdit le leur. Deux cas
  différents : `hoch474-notation` lit le contenu d'une ligne de note (6 cit. : « Jonas Weber -5 »,
  « Tobias Reim · pünktlich »…), et cet élément existe chez moi (`StellungnahmeBereich.jsx:848`,
  avec `data-notation-key` et `data-id` mais aucun nom de lecteur) — **il manque un NOM, que K7
  doit donner ; je ne l'invente pas.** `hoch474-schulungen` lit la valeur « keine Unterweisung »,
  que mon onglet ne rend JAMAIS (`grep -c` = 0 ; elle est à `App.jsx:21665` ; `:927` dit que les
  Unterweisungen ne sont pas chargées ici) — **ce n'est pas une ancre qui manque, c'est la
  citation qui nomme le mauvais écran, et elle est à REDATER.**

Dans les deux cas : **aucune pose de plus chez moi**, et deux gestes chez K7 — un nom à donner,
une citation à redater.

# REPRISE 07.11.2026 — branche `coord/l4-anc3-t24`, base `39f14f7cc` (vague 2, découpage ANC1 `ceb832f98`)

Fenêtre B.anc3 (coordinateur B). Méthode d'ANC1 : forme K16, aucune ligne ajoutée ni retirée dans `src/`, `leser-anker --pruefen` puis `--resigner`, mesures faites sur la tête.

| quand | ligne |
|---|---|
| 07.11.2026 | **POSÉ, forme K16 (23 décisions re-signées : K7 4, kontrolle 11, v3 8).** `FahrgemeinschaftBereich` : `fg-fahrt-anlegen` (carte `data-id`, bouton `data-wert="anlegen"`), `fg-einsteigen` (faits/Mitfahrer `data-wert="mitfahrer"`, bouton `data-wert="einsteigen"`), `fg-aussteigen` (`data-id` + `data-ma`), `fg-fahrt-loeschen`, `fg-fahrt-wiederherstellen` (Papierkorb `data-wert="papierkorb"`, bouton `data-id`). `UnterkunftVertraege` : `unterkunft-zahlung-korrigieren`, `-faelligkeit-loeschen`, `-vertrag-beenden`, `-vertrag-wieder-oeffnen`, `-vertrag-anlegen`, `-regeln` (aendern / speichern). `MaterialMaBereich` : `material-ma-uebergabe-bestaetigen` (voll / teil / teilweise), `-rueckgabe-einreichen`, `-mein-verlauf`, `-mitnehmen` (oeffnen / buchen). `LeitstandZuordnung` : `kraftstoff-zuordnung-manuell` (zuordnen / waehlen), `-auto` (une / alle), `-aufheben`. Banc neuf `anc3-k16-identite.test.js` (27 essais) : le mutant sans `data-id` sort EXIT 1, la source EXIT 0. |
| 07.11.2026 | **NON POSÉ, MOTIVÉ.** **(a) `UnterkunftHaeuser`, 4 noms** (`unterkunft-auszieht-heute`, `-auszug-zuruecknehmen`, `-belegung-datum`, `-zahlung-loeschen-legacy`) : posés, puis RETIRÉS. Deux bancs du module se contredisent pour un nom du lecteur : `k311-les-ancres-du-module` ② exige que toute ancre peinte dans `UnterkunftHaeuser.jsx` soit dans `UNTERKUNFT_HAEUSER_ANKER`, et son test du registre exige que cette liste soit celle de `schirme-nach-abbildung.json` ; or `schirme-nach-abbildung.test.js` interdit à ce registre de reprendre un id du document du 05.09, et les noms du lecteur SONT ces ids (collision mesurée : 4/4). La liste des invitées est fermée aux noms `unterkunft*` (⑥). Je ne modifie pas un banc pour faire passer ma pose. **À trancher par A/B** : une liste déclarée neuve des noms du lecteur dans `anker.js` (peinte, prouvée id du document, hors registre), gardée par k311, ou le statu quo. **(b) `einsatzleiter-lohn-suivi-lecture`** : pas de surface. L'Einsatzleitung (`nurSuivi`, `LohnBereich.jsx:2642`) n'a que le segment « Büro » (Q23) ; la table Baustelle sans taux qu'elle devrait lire n'existe pas pour elle. Poser sur `lohn.monat-zeile` serait un faux couvert. C'est un écran à faire, pas une ancre. **(c) `hoch474-schulungen`** : inchangé depuis ⑥ bis (`wert` nul, la racine `schulungen` existe, ⑲ interdit `hoch474` ; la citation est à redater chez K7). **(d) Racines** `hoch474-diagnose`, `-fzfuehrerschein`, `-fzpostfach`, `-abwesenheiten`, `-bestaetigungen`, `-kosten` : décision A (`anc-decision-a-racines`). `hoch474-fahrgemeinschaft` : la racine `data-anker="fahrgemeinschaft"` est déjà à la base. |
| 07.11.2026 | **MESURES SUR LA TÊTE.** `leser-anker --pruefen` 0, kontrolle 0, v3 0 ; voisins (111 fichiers) 1 : un seul rouge, `leser-anker-poser` ⑬, l'artefact fabriqué `ANKER-APP-A-POSER.md`. Il est refait à la pose (chaîne, `leser-anker-poser.mjs`) : je l'ai régénéré à blanc, ⑬ est passé à 0, et j'ai remis l'artefact. `liens --plan --controle` 0 ; `refus-motif-leer` 0 ; ESLint des fichiers touchés 0 ; build 0. |
| 07.11.2026 | **DÉCISION DE B, UnterkunftHaeuser : STATU QUO.** Aucun banc n'est touché pour faire passer une pose. `unterkunft-auszieht-heute`, `-auszug-zuruecknehmen`, `-belegung-datum`, `-zahlung-loeschen-legacy` restent NON POSÉS, motif : **collision avec le document du 05.09 (`schirme-nach-abbildung.test.js`), exigence k311 ② inconciliable.** Lohn-Suivi et `hoch474-schulungen` : motifs gardés. Les racines (Diagnose, Fuhrpark, Abwesenheiten, bestaetigungen, kosten) : B les porte à A, réponse attendue. |
| 07.11.2026 | **DÉCISION DE A (yxbc), les racines : MOTIVÉES, SANS POSE.** `hoch474-diagnose` (DiagnoseView), `hoch474-fzfuehrerschein` et `hoch474-fzpostfach` (FuhrparkBereich), `hoch474-abwesenheiten` (AbwesenheitenView), `hoch474-bestaetigungen` et `hoch474-kosten` (VerwaltungBereich). Motif : ces noms affirment qu'un écran est affiché, et leur seule surface est la racine de cet écran. La décision A (`anc-decision-a-racines.test.js`) interdit de poser les racines, parce que la visite générée du Tutorial (SeitenFuehrung) en serait changée. De plus, le banc ⑲ de K7 interdit tout `data-anker` littéral `hoch474`. Une autre ancre de l'écran serait un faux couvert. **ANC3 : fini.** C.rel-anc1 a accepté `27b9538c3`. |
