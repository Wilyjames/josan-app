# LA FILE DES ROUGES — LAUF 4

Tenue par **A2**, l'assistante de contrôle d'avant-fonte, sur sa seule branche `l4c-a2`.
Loi : `LANCEMENT-CLOUD-LAUF-4.md` §2 — « aucun rouge ne reste *connu* au-delà du train
suivant ; chaque rouge a UN propriétaire et une correction ; **jamais un chiffre remonté :
on corrige la cause.** »

**Mesuré le 14.10.2026** sur `origin/v2-socle` **`4f70dd84c`** (train 74), `npm ci` à EXIT=0.
Chaque ligne porte la commande qui la mesure et son **code de sortie nu**. Ce qui n'a pas
été remesuré aujourd'hui le dit, avec la date et l'instrument dont le chiffre vient.

Une porte de phase n'est verte qu'à **zéro rouge ouvert dans son périmètre**.

**Deuxième passe, 15.10.2026** : vérification de `lauf4-k4-reprise` `9c0afc82a` sur l'arbre
fusionné avec le socle frais, **la chaîne jouée avant le banc** comme au train. Elle ouvre
**R4** (prévu) et découvre **R10** (pas prévu). Détail du verdict : `RAPPORTS/A2.md`.

## Les cinq classes

| Classe | Ce qu'elle veut dire | Qui corrige |
|---|---|---|
| **A** | **défaut d'app** : le code de l'application se trompe | D1, D2, D3 (après tri de M4) |
| **B** | **Drehbuch** : le scénario, le plan de lecture ou le lien manquent | K1 (liens), K9 (écran) |
| **C** | **bruit d'instrument** : l'app est juste, c'est l'appel du banc qui est incomplet — le geste s'est tu, l'adaptateur le complète | K2 |
| **I** | **outil** : l'instrument de mesure lui-même se trompe (sentinelle figée, table qui ignore un cas) | K1, K2, K7 selon l'outil |
| **M** | **monde sans l'objet** : le geste veut toucher un objet que le monde rejoué ne porte pas | K3 (monde), K2 (banc) |

**C et I ne se confondent pas** : en C l'app n'a rien à corriger et la baisse du rouge
n'est **jamais** un progrès de l'app ; en I c'est le chiffre lui-même qui était faux.

## La file

| # | Rouge | Classe | Propriétaire | État mesuré le 14.10 | Correction attendue |
|---|---|---|---|---|---|
| R1 | `liens.mjs` sort 1 | I | K1 | **EXIT=1** (ouvert) | sentinelle remise à la mesure, 11 portes nommées |
| R2 | porte B : 318 sans amont, 272 sans aval | B | K1 | 318 / 272 (ouvert) | un lien, un geste, ou une exclusion motivée |
| R3 | `ecran/leseplan.mjs` sort 1 | B | K9 | **EXIT=1** (ouvert) : 2 sans porte, 18 sans compte | chaque lecture reçoit sa porte et son compte |
| R4 | `leser-anker --lots kontrolle` : `--pruefen` et `--tabelle` | I | K7 | socle **0** ; **avec K4 : 1**, 3 fautes (mesuré 15.10) | l'outil range `ohne-schirm` consommé comme porté |
| R5 | gestes FAIL du banc, classe A | A | M4 trie, D1/D2/D3 corrigent | **non remesuré** (bilan 13.10 : A 2632) | banc rouge, puis correction, puis vert |
| R6 | bruit C : `checkinBuchen` sans sa clef (157 contrôles) | C | K2 | **correction posée** sur le socle, **à prouver** | le rejeu unique de K2 fait tomber les 157 |
| R7 | gestes FAIL, classes I et M | I, M | K2 (I), K3 (M) | **non remesuré** (bilan 13.10 : I 27, M 652) | l'objet est mis dans le monde ou dans l'outil |
| R8 | oracle : 3 soirs fermés sur 28 | — (à requalifier) | K3 + dépendance de phase D | cause citée au §2 **non mesurable** aujourd'hui | voir R8 : une question pour COORD |
| R9 | la phrase orpheline « Es ist noch nichts angehakt. » | A | D2 | **5 entrées** mesurées (ouvert) | la retirer du dictionnaire, 5 langues |
| R10 | `ecran-schirmnamen.test.js` ④ : l'ensemble figé des raisons | I | K9 | socle **vert** ; **avec K4 : rouge** (mesuré 15.10) | remesurer l'ensemble, motif daté |
| R12 | portabilité : le banc du train rougit sous Windows, pas sous Linux | I | K7 (deux lignes), K12 (le délai) | socle **137/144 chez COORD**, 144/144 chez moi | découper le chemin sans supposer `/` ; un `testTimeout` explicite |
| R13 | trois invariants dont la ligne citée a bougé (D1) | I | D1 + le gardien d'`INVARIANTEN-LAUF-4.json` | **rouge** sur socle+D1 après chaîne complète | recaler les 3 citations à la main (étape 3 de la loi) |

---

### R1 · `liens.mjs` sort 1 — classe I — K1 — OUVERT

`node scripts/v10/lauf4/liens.mjs` → **EXIT=1**.

Cause lue dans le code, pas devinée : `scripts/v10/lauf4/liens.mjs:6268` tient une
sentinelle figée, `r.summe.portesEcriture !== 502 || r.summe.fonctions !== 765`.

Mesure du jour (`LIENS-LAUF-4.json`, lue par `node -e`, jamais affichée en entier) :
`portesEcriture=513`, `fonctions=765`, `sansAmont=318`, `sansAval=272`, `rayés 1`.

**Donc une seule moitié de la sentinelle est fausse** : `fonctions` tombe juste à 765 ;
seule la borne des portes est périmée (502 attendu, **513** mesuré, **11 portes nées
depuis**). La correction de K1 ne touche qu'à cette borne : recompte indépendant, les
11 portes nommées **une par une**, sentinelle et `liens.test.js` remis à la mesure avec
motif daté. Les 318 / 272 ne sont pas ce rouge-ci : c'est R2.

### R2 · porte B : 318 fonctions sans amont, 272 sans aval — classe B — K1 — OUVERT

Même mesure que R1. Chaque fonction reçoit son lien ou son geste, ou une ligne motivée
dans `EXCLUSIONS-PHASE-B.md` que Wilfrid signera. La porte B ne se ferme pas tant qu'il
reste une fonction sans l'un des trois.

### R3 · `ecran/leseplan.mjs` sort 1 — classe B — K9 — OUVERT

`node scripts/v10/lauf4/ecran/leseplan.mjs` → **EXIT=1**.
Mesuré : 1 284 lectures d'écran P5 en 1 139 passages sur 15 jours — 298 par une vue hôte,
839 sans arrivée, **2 sans porte**, **18 sans compte**. Le code sort 1 dès que l'un des
deux derniers compteurs n'est pas nul (`leseplan.mjs:135`).

**Les 2 sans porte, nommés** (compteur `ohne_tuer`, par passage, `leseplan.mjs:115`) :
26.11.2026 passages **nr14** et **nr18**, une seule et même cause —
« la porte de `buero-kalender` nomme `kalender`, qui n'est ni une vue ni un onglet : le
lecteur doit nommer sa vue hôte (`<vue> › buero-kalender`) ».

**Les 18 sans compte** (compteur `ohne_konto`, par lecture, `leseplan.mjs:116`), une seule
et même cause — « lecteur `mitarbeiter` sans konto : le geste doit nommer le compte de
l'homme qui lit (`eingabe.maId`, ou l'id du geste `…|M03`) ». Elles tiennent dans
**15 passages**, tous de profil `mitarbeiter`, presque tous sur `/ma/heute`, du 26.11 au
01.12 : 26.11 nr5 ; 27.11 nr75 ; 29.11 nr32, 34, 37, 40, 42, 45, 48 ; 30.11 nr8, 12, 17 et
nr37 (`/ma/plan`) ; 01.12 nr8, 11. Les 18 se comptent par lecture, les 15 par passage :
le même passage peut porter deux lectures sans compte.

Deux causes, pas vingt : une graphie de vue hôte, et un compte de lecteur à nommer.

### R4 · `leser-anker --lots kontrolle --pruefen` — classe I — K7 — **PAS ENCORE OUVERT**

Mesuré aujourd'hui sur le socle frais, les trois à **EXIT=0** :
`leser-anker.mjs --pruefen`, `--lots v3 --pruefen`, `--lots kontrolle --pruefen`.

Ce rouge est **conditionnel** : le §1 dit qu'il s'ouvre quand le retrait des « sans écran »
de `lauf4-k4-reprise` est posé, parce que l'outil de K7 ne connaît pas encore un
`ohne-schirm` **consommé**. Il n'est donc pas ouvert sur le socle, et il ne faut pas le
compter comme tel.

**OUVERT depuis le 15.10, mesuré sur l'arbre fusionné** (socle `4f70dd84c` +
`lauf4-k4-reprise` `9c0afc82a`) : `--lots kontrolle --pruefen` **EXIT=1**, et la chaîne du
train met aussi `--lots kontrolle --tabelle` à **EXIT=1** (le `--pruefen` seul ne dit pas
tout : la construction de la table rougit elle aussi). Les deux autres restent à **0**.

Les **trois fautes**, mot pour mot de l'instrument :
1. « décision *ancre à poser* dont le nom a quitté le tas sans être résolu :
   `material-mitarbeiter-entfernt` » ;
2. la même pour `master-personalakte-trennen` ;
3. « `objekt` : *sans écran* déclaré alors que TOUS ses écrans se résolvent et qu'aucun ne
   le dit — Anträge (7) ; Wochenplan (8) ; Leistungsnachweise (8) ; Unterkunft (14) ».

**Ces trois fautes sont la signature d'un retrait réussi, pas d'un défaut** : les deux noms
entièrement consommés ont quitté le tas (ce que la boucle `leser-anker.mjs:419-438` range
sous le libellé « ancre à poser », faux pour une proposition `ohne-schirm`, pour qui quitter
le tas est la réussite), et `objekt` n'a plus que ses 37 citations sur écran réel, donc
`sans = 0` et `:545` faute.

**Question de K7, telle que K4 la pose** : une décision `ohne-schirm` entièrement consommée
sort-elle de la table en « porté », comme un `resolu`, ou y reste-t-elle avec une marque
`retire: {train, tête}` — et qui reclasse les 37 citations restantes d'`objekt` ? K4 ne
touche pas `ANKER-LECTEUR-KONTROLLE.json`, qui n'est pas à lui ; A2 confirme que c'est la
table de K7 qui juge, pas le Drehbuch de K4.

**Ce qu'il impose au train** : le retrait de K4 et le correctif de K7 se posent dans le
**MÊME train** (décision ③ du 14.10), sans quoi le socle passe à 1. Mesuré : c'est bien le
cas.

### R5 · gestes FAIL du banc, classe A — classe A — M4 trie, D1/D2/D3 corrigent

**Non remesuré le 14.10** : la suite complète (31 878 essais) n'est jouée par A2 qu'aux
jalons (avant une demande de déploiement, à chaque porte de phase, tous les 5 trains).
Chiffre et instrument de la dernière mesure entière : `scripts/v10/lauf4/bilan.mjs`, le
13.10.2026 06:49 UTC, `BILAN-LAUF-4.md` — 7 281 gestes au Drehbuch, **5 909 joués au banc,
2 598 verts (35,7 %), 2 632 rouges** ; par classe du comparateur : **PASS 0, A 2 632, B 0,
C 0, I 27, M 652, OFFEN 3 970**.

**Deux pièges de chiffre, à ne pas répéter** :

1. Les **649** contrôles DOUBLE CLICK + IDEMPOTENCE ne sont pas 649 défauts : ce sont
   **332 gestes distincts et 5 causes** (326 en DOUBLE CLICK, 323 en IDEMPOTENCE, **317
   communs** — `RAPPORTS/M4-IDEMPOTENCE.md`). « 326 » est la **taille de la famille**
   DOUBLE CLICK, pas un nombre de corrections ; le §1 du LANCEMENT écrit « 326 corrigés
   dans l'app », ce que la mesure de M4 ne dit pas. À reprendre par COORD au prochain
   bilan, pour que le chiffre remonté soit celui que l'instrument rend.
2. Le comparateur rend **C = 0** alors que M4 a trié **157** contrôles de bruit
   d'instrument : ces 157 sont aujourd'hui comptés **dans les 2 632 de classe A**. Le A du
   bilan majore donc les défauts d'app d'au moins ces 157 tant que le rejeu de K2 (R6)
   n'a pas eu lieu. Ce n'est pas une correction à faire : c'est une lecture à tenir.

### R6 · bruit d'instrument : `checkinBuchen` sans sa clef — classe C — K2 — **CORRIGÉ, À PROUVER**

Mesuré dans le code du socle : l'adaptateur **est posé**,
`scripts/v10/lauf4/banc/aufrufer.mjs:813`, daté du 14.10.2026 — un geste qui **porte** sa
clef garde la sienne, celui qui **s'est tu** reçoit la clef bâtie du monde
(`${week.tag}:${block}:${tag}:${maId}`, la forme même que l'écran frappe), par
`einsatzFinden` et `schichtStartIso`, sans format inventé.

Il reste donc à **prouver**, pas à corriger : les 157 contrôles tombent au **rejeu unique**
de K2 (décision ① du 14.10 : un seul rejeu, à la fin de ses familles, instrument figé).
Le commentaire du code le dit lui-même et A2 le redit ici : **l'app n'aura pas changé d'une
ligne**. Quiconque citera cette baisse comme un progrès de l'app la citera à faux — même
lecture que CLOSED MONTH 234 → 19.

### R7 · gestes FAIL, classes I et M — K2 (I) et K3 (M)

**Non remesuré le 14.10** (même raison que R5). Dernière mesure entière, `bilan.mjs` du
13.10 : **I 27** (échec de l'outil) et **M 652** (sans l'objet du monde). L'objet est mis
dans le monde (K3) ou dans l'outil (K2) ; aucune de ces deux classes ne se ferme par un
chiffre, seulement par l'objet posé. A2 les remesure au prochain jalon.

### R8 · oracle : « 3 soirs fermés sur 28 » — **cause requalifiée par la mesure** — K3 + porte D

Le §2 donne ce rouge à K3 avec pour correction « 28 sur 28 ». **Mesuré, ce n'est pas
atteignable par K3 seul, et la cause citée n'est plus la cause.**

1. **PASS = 0 est structurel, pas un échec de l'oracle.** `scripts/v10/lauf4/vergleich.mjs`
   ne rend PASS que si l'oracle, le banc **et l'écran** sont égaux (`:358`), et refuse un
   statut d'écran inconnu (`:357`). Avec **0 geste joué à l'écran** (bilan 13.10, point 3),
   PASS ne peut pas dépasser zéro, quoi que porte l'oracle. Les **545** gestes dont il ne
   manque que l'écran deviendront PASS à la première passe d'écran sans que K3 touche à
   quoi que ce soit (`RAPPORTS/K3.md`).
2. **Le défaut que K3 avait consigné le 12.10 est corrigé sur le socle.** K3 avait relevé
   que `pfadLesen` recevait la citation entière `orakel.json#lohnJeMonat.2026-11` et ne
   retirait pas le préfixe. Le socle porte désormais `zitatLesen` (`vergleich.mjs:113`),
   appelée avant la lecture (`:164`). Mesuré ici :
   `zitatLesen("orakel.json#lohnJeMonat.2026-11")` → `{dokument:"orakel.json",
   pfad:"lohnJeMonat.2026-11", imOrakel:true}`, puis `pfadLesen` → `{gefunden:true,
   wert:43605.48}`. Les 31 ou 32 lignes qui accusaient l'oracle tombent avec lui.
   **Ce rouge-là est fermé** (classe I, fermé).
3. Reste donc, après mesure : **rien d'ouvert qui appartienne à l'oracle**. Les 28
   VERGLEICH attendent le joueur du banc et la **première passe d'écran** (porte D, K9).

**QUESTION POUR COORD (une seule, A2 ne tranche pas sur le fond)** : requalifier R8 en
**dépendance de la porte D** — K3 ferme ses soirs à mesure que l'écran se joue — et le
retirer de la liste des rouges à propriétaire unique ? Si COORD veut le garder à K3, il
faut lui écrire une correction atteignable sans écran ; « 28 sur 28 » n'en est pas une
aujourd'hui.

### R9 · la phrase orpheline « Es ist noch nichts angehakt. » — classe A — D2 — OUVERT

Mesuré : **5 entrées**, toutes dans `src/i18n.auto.js`, aux lignes **15** (fr, « Rien n'est
encore coché. »), **13674** (en), **27312** (tr), **40950** (pl), **54594** (ro).

**Orpheline, vérifié** : hors de ce dictionnaire, aucun code n'emploie cette phrase ; le
seul autre `angehakt` de `src/` est une **autre** phrase, plus longue, bien vivante
(`src/legacy/App.jsx:11969`, « Nur die angehakten Änderungen gehen mit… »). La retirer ne
touche donc à aucun écran.

Correction : retirer la clef et ses 5 traductions. `src/i18n.auto.js` est un fichier
unique : **D2 en est le seul écrivain** pendant ce travail (deux lots n'écrivent jamais le
même fichier). `src/legacy/App.jsx` n'est pas concerné et reste pris par jeton.

### R10 · `ecran-schirmnamen.test.js` ④ : l'ensemble figé des raisons — classe I — K9 — OUVERT

**Trouvé le 15.10 en vérifiant K4 ; aucune ligne d'état ne le portait.**

Mesuré : `src/__tests__/lauf4/ecran-schirmnamen.test.js` est **vert sur le socle** et
**rouge sur l'arbre fusionné** avec `lauf4-k4-reprise`. Le témoin ④ fige l'**ensemble** des
raisons restantes : `:149` exige `["inconnu de l'app", "section-du-menu"]`, sur un
commentaire daté (« 13.10 train 8 : … restent 190 inconnus de l'app et 7 sections »).
L'instrument rend désormais `["inconnu de l'app"]` seul : le retrait de K4 a éteint les
**7 dernières** citations dont la raison était `section-du-menu`.

**C'est un progrès lu comme une régression**, exactement la forme de R1 : une sentinelle
figée rougit quand la mesure s'améliore. Et la ligne suivante tombera aussi dès que `:149`
sera corrigé : `:150` compare `warum.get("inconnu de l'app")` à
`warum.get("section-du-menu")`, qui n'existe plus — il faut réécrire les **deux** lignes,
pas une.

Correction attendue (K9, seul écrivain de ce banc) : remesurer l'ensemble et le nombre, avec
motif daté citant le retrait de K4 — et non retirer le témoin. À poser dans le **même train**
que le retrait, comme le correctif de K7 (R4).

---

## Ce que la mesure corrige au §2, en quatre lignes

- **R4 est ouvert depuis le 15.10**, mesuré sur l'arbre fusionné avec K4 (il était à 0 sur
  le socle seul) : les deux dans le même train, et le `--tabelle` rougit avec le `--pruefen`.
- **R10 est neuf** : la sentinelle d'écran de K9, que le retrait de K4 fait rougir en
  s'améliorant. Elle doit monter dans le même train.
- **R6 est déjà corrigé** dans l'instrument (`aufrufer.mjs:813`) : il reste à prouver au
  rejeu de K2, pas à corriger.
- **R8 a changé de cause** : la part « outil » est fermée, mesurée ; le reste est une
  dépendance de la porte D, pas un rouge de K3.
- **R1 n'a qu'une moitié fausse** : `fonctions=765` tombe juste, seule la borne des portes
  (502 contre 513) est périmée.

### R12 · le banc du train rougit sous Windows et pas sous Linux — classe I — K7 et K12 — OUVERT

La coordinatrice lit **137/144** sur le socle `4f70dd84c` sous Windows là où je lis
**144/144** sous Linux. Ce ne sont pas des défauts de lots : trois causes de plate-forme et
de temps, qu'elle a routées à K7 (deux lignes) et à K12 (le délai).

Ce que j'ai pu mesurer d'ici, et ce que je ne peux pas : je n'ai pas de Windows, donc je
vérifie les **constructions**, pas le verdict. Mesuré : la construction non portable est
`e.id.split("/").pop()`, **deux fois**, et elle **survit sur la tête de K7** que je juge —
`leser-anker.mjs:292` et `:304` (c'était `:272` et `:284` au socle). Un `id` écrit sur une
machine Windows porte `\`, pas `/` : le découpage rend alors le chemin entier au lieu du
nom de composant, et le lecteur ne retrouve pas son fichier. Ce n'est pas une hypothèse :
le dépôt porte déjà le cas, relevé par CET — un fichier de jour régénéré sous Windows
citait `src\modules\lohn\components\LohnBereich.jsx:963`. Je n'ai **pas** trouvé de
`path.resolve` dans cette famille : la référence de la coordinatrice est approximative sur
ce point, la substance tient sur le `split("/")`.

Le délai : `src/__tests__/gate-sweep.test.js:362` ouvre une triple boucle
(`tore × kontrollen × seiten`) sans `testTimeout` propre. Mesuré ici, **fichier seul et
machine libre : 21,88 s de durée dont 12,04 s d'essais** — donc bien au-delà des 5 s par
défaut de vitest dès que la machine est chargée. La correction n'est pas de rendre la
mesure plus rapide mais de lui **écrire son délai**, sinon le rouge revient au prochain
train chargé. Propriétaire K12, comme la coordinatrice l'a rangé.

**CE QUE CE ROUGE IMPOSE À TOUS MES VERDICTS** : je mesure sous Linux. Un vert d'ici n'est
un vert de là que si la branche ne touche ni un instrument qui découpe un chemin, ni le
temps du banc. Je le dis désormais branche par branche.

### R13 · trois invariants dont la ligne citée a bougé — classe I — D1 et le gardien des invariants — OUVERT

Mesuré sur socle+`l4c-d1`, **après** le recalage ET la chaîne complète, dans l'ordre de la
loi : `invarianten-register.test.js` reste rouge sur trois lignes, toutes dans
`src/modules/zeitbefund/adapter.js` — `IST-HAT-QUELLE` (:140, « durchfuehrung = null, conf »),
`BESTAETIGUNG-FINGERPRINT` et `BESTAETIGUNG-HAT-SUBJEKT` (:166, « Elle voyage »).

Cause mesurée : D1 insère **+54 lignes à la ligne 62** de ce fichier, et
`recale-un-passage.mjs` n'y voit **aucune citation** à remapper (0 sur 0) — l'outil ne lit
pas `INVARIANTEN-LAUF-4.json`. C'est exactement le « puis compare à la main
`INVARIANTEN-LAUF-4.json` » de l'étape 3 de la loi du train, que personne n'a fait.

Correction : recaler les trois citations sur les nouvelles lignes, avec motif daté. Rien à
inventer : les trois textes cités existent toujours dans le fichier, plus bas.

## Comment une ligne se ferme

Un rouge ne se ferme ici que sur une **mesure**, jamais sur une annonce : la commande, son
**code de sortie nu**, la tête du commit où elle a été jouée. A2 remesure R1, R2, R3, R4 et
R9 à chaque RENDU qu'elle vérifie, et R5, R6, R7 aux jalons avec la suite complète.

---

## Ajout du 15.10.2026, 00 h 45 — seconde fenêtre A2, socle `4f70dd84c`

> **Deux fenêtres A2 écrivent sur `l4c-a2`.** Celle-ci a mesuré **K7 seul** et **la paire
> K4 + K7**, que la première n'avait pas jugés. Rien de ce qui précède n'est réécrit :
> la numérotation R1–R10 est celle de la première main, et cet ajout la suit.
> **À la coordinatrice d'en arrêter une** (voir `TABLEAU/A2.md`).

### R11 · `leser-anker.test.js:268` ⑯ — classe **I** — **K7** — OUVERT, NEUF

**Il ne rougit que sur la PAIRE.** Vert sur le socle nu, vert avec `lauf4-k4-reprise`
seule, vert avec `lauf4-k7-reprise` seule, **rouge dès que les deux sont fondues
ensemble**. Ni K4 ni K7 ne pouvait le voir en jouant chez lui.

L'essai est **neuf, apporté par K7** (absent du socle). Il pose une règle : *« une marque
de retrait posée trop tôt est une dérive nommée, jamais une faute »*. Avec le Drehbuch de
K4, l'instrument rend une **faute** :

```
AssertionError: objekt : « sans écran » déclaré alors que la plupart de ses citations
tombent sur un écran réel (30 contre 7) — Anträge (7) ; Wochenplan (8) ;
Leistungsnachweise (8) ; Unterkunft (7): expected [ Array(1) ] to deeply equal []
 ❯ src/__tests__/lauf4/leser-anker.test.js:268
```

Deux règles de `leser-anker.mjs` se contredisent sur `objekt` une fois le retrait posé :
l'une veut une dérive, l'autre déclare une faute parce que les citations restantes
tombent majoritairement sur un écran réel.

**L'écart est mesuré, et il vaut exactement 7 citations.** L'instrument de K7 compte
`objekt | Unterkunft` à **7** ; le Drehbuch de K4 en garde **14**, répartis ainsi (compté
fiche par fiche sur `lauf4-k4-reprise`) :

- **7** — « Unterkunft › Verträge & Zahlungen (**aucun bouton n'appelle cette porte**) »
- **7** — « Unterkunft › Verträge & Zahlungen › Zahlungsplan erzeugen (porte interne…) »

Ce sont **les 7 premières** que K4 a lui-même inscrites comme dues
(`TABLEAU/K4.md`, reprise, point 1 : « les 37 gardées deviendraient alors **30** »).
**30 est exactement ce que l'instrument de K7 mesure.** Les deux lots parlent du même
objet et ne sont pas encore d'accord.

K4 ne les a pas prises par **décision motivée et mesurée**, écrite dans son code
(`kontrollen.mjs:500-519`) : la phrase « aucun bouton » se lit **sur l'adresse retenue,
pas sur la prose entière**, parce que l'élargissement « retirait 14 lectures vraies —
mesuré, puis retiré ». Le même commentaire pose l'arbitrage : « **c'est K7 qui tranche en
cas d'écart** ».

**Correction attendue** : K7 tranche les 7 citations (les siennes ou celles de K4), puis
l'instrument cesse de rendre une faute là où ⑯ veut une dérive. L'application au Drehbuch
revient ensuite à K4. **A2 ne tranche pas.**

### Ce que la seconde fenêtre mesure en plus

- **R4 se ferme par la paire, mécaniquement.** `--lots kontrolle --pruefen` : **1** avec
  K4 seule, **0** avec K7 seule, **0** avec les deux. Les trois `--pruefen` de la paire
  sont **0 / 0 / 0**. La décision ③ du §1 (« les deux dans le MÊME train ») est vérifiée,
  pas seulement supposée.
- **R10 confirmé indépendamment** : `ecran-schirmnamen.test.js:149` est vert au socle nu
  (27 essais, code 0) et rouge **dès K4 seule**. La catégorie `section-du-menu` est
  **entièrement vidée** par le retrait ; l'ensemble figé en attend encore deux.
- **Les conflits de `lauf4-k7-reprise` ne coûtent rien.** Ses trois tables
  `ANKER-LECTEUR-{K7,KONTROLLE,V3}-TABLE.json` entrent en conflit, mais la **seule**
  différence entre sa version et celle que la chaîne refabrique est le champ
  `erzeugtAm` : même taille à l'octet, mêmes clefs, même contenu. `checkout --ours` puis
  refabrication ne perd rien. `ANKER-APP-A-POSER.md` refabriqué est **identique**.
- **Une réserve rendue à K4, non bloquante** : son compteur `ohneSchirmLesen` affiche
  **240** là où le retrait réellement présent dans les fichiers est de **243**. Le contenu
  posé est juste ; c'est le compteur de l'instrument qui ne dit pas tout le retrait.

### Une note sur la table des classes, portée au test

Les cinq classes de cette file suivent le **LANCEMENT §2** (C = bruit d'instrument).
L'instrument qui juge les gestes, `scripts/v10/lauf4/vergleich.mjs:47-55` (`KLASSEN`),
emploie les mêmes lettres autrement : **C y est « le serveur »** (refusé au banc et
accepté par la base, ou l'inverse), et le bruit d'instrument y relève de **I**
(« l'outil : la recette n'a pas pu lire, cause nommée »). `KLASSEN` porte en outre une
classe **K** (« le contrôle seul : l'issue et les valeurs sont conformes à l'oracle, et
SEUL un contrôle du Gate Sweep tombe ») que ni le §2 ni cette file ne nomment.

Les deux lectures ne désignent donc pas le même ensemble de gestes. **A2 ne tranche pas** :
elle signale que le jour où les classes du bilan seront comptées avec celles de cette
file, les deux nomenclatures devront être réconciliées, sous peine d'un chiffre qui ne
veut rien dire.

---

## Ajout du 15.10.2026, 02 h 15 — socle neuf `352cd8aa4` (train 78)

### CE QUI EST FERMÉ, MESURÉ

- **R1 · `liens.mjs` (K1) : FERMÉ.** La chaîne rend **0** sur le socle `352cd8aa4`.
  La sentinelle 502/513 est tombée avec le train 78.
- **R3 · `ecran/leseplan.mjs` (K9) : FERMÉ** par `l4c-k9`. Mesuré : **1 477 lectures
  d'écran P5 en 1 295 passages sur 22 jours, 0 sans porte, 0 sans compte** (210 écartées
  par le Drehbuch, dont 10 sans compte). Les chiffres annoncés par K9 se reproduisent à
  l'unité.
- **R10 · `ecran-schirmnamen.test.js` ④ (K9) : FERMÉ.** Ne rougit plus, ni seul ni avec
  K4. K9 a refusé un littéral neuf et posé un **invariant**, vert dans les deux états.
- **R11 · `leser-anker.test.js` ⑯ (K7) : FERMÉ** par `586fdab98`. Correction vérifiée :
  le **sujet** du cas change, aucun seuil ne bouge, et le nom choisi a bien 6 lectures
  toutes sans écran.

**LA CHAÎNE ENTIÈRE EST À ZÉRO — les douze commandes, pour la première fois** (mesuré sur
`352cd8aa4` + `l4c-k9`). Il ne reste plus un seul rouge dans la chaîne.

### CE QUI RESTE, ET CE QUI S'OUVRE

### R14 · `leser-anker.test.js:237` ⑫ — classe **I** — **K7** — OUVERT

Le **dernier** des trois témoins asséchés par le retrait de K4. Vert au socle, vert sur
K7 seul, vert sur K9+K7 ; **rouge seulement quand K4 est là** :

```
⑫ une citation dont le `ort` dit qu'il n'y a pas d'écran est comptée SANS,
   même sous un `schirm` propre
AssertionError: aucune citation reconnue par son `ort` : l'instrument relit le
seul `schirm`: expected 0 to be greater than 0
```

Le retrait de K4 a enlevé toutes les lectures dont la prose dit « sans écran » : **le
témoin n'a plus de matière** et compte 0 là où il exige plus de 0. **C'est le seul essai
rouge sur 1 209** quand K9, K7 et K4 sont réunis. **Il retient K4, et il n'est pas à K4.**
La méthode de correction est établie deux fois (K7 sur ⑯, K9 sur ④) : un sujet qui
survit au retrait, ou un invariant vert dans les deux états.

### R15 · le banc accorde le VERT SANS LIRE L'ÉCRITURE — classe **I** — **K2** — OUVERT

**Rapporté par la coordinatrice, trouvé par K2 et D2 par deux chemins indépendants.**
Les contrôles qui affirment un **refus** vérifient toujours que rien n'a bougé ; ceux qui
affirment que **l'écriture passe** ne consultent **jamais** `geschrieben`, alors que
`mesure.geschrieben` est écrit sur les quatre lignes de preuve. Borne resserrée par K2 :
**62 verts sur 61 portes d'état où rien n'a bougé**. Le verdict juste serait
`NICHT_SPIELBAR`.

**Ce que ce rouge change, et il faut le dire en clair : un vert de passage ne prouve pas
une écriture.** Il ne touche aucun verdict d'A2 — A2 juge des codes de sortie, des
conflits et des affirmations contre mesure, jamais la valeur d'un vert du banc — mais il
touche **le thermomètre et toute porte de phase**. C'est le « faux vert » que la doctrine
interdit : personne ne vérifie un vert, et un thermomètre qui surestime est plus dangereux
qu'un pessimiste. **Aucune porte de phase ne devrait se déclarer verte avant correction.**
Correctif d'instrument chez K2, après sa course.

---

## Ajout du 15.10.2026, 04 h 45 — socle `c925412a2` (train 81)

### R16 · `leser-anker-poser.test.js` ⑫ et ⑰ — classe **I** — **K7** — OUVERT

**Les quatrième et cinquième témoins asséchés par un progrès, et les deux rougissent
PARCE QUE `l4c-anc1` A RÉUSSI.** Vérifié à la source plutôt que repris :

```
⑫ les vraies tables : les composants partagés sortent, et l'identité cuite est vue
   AssertionError: RueckwegKnopf n'est plus vu comme partagé: expected undefined to be truthy
⑰ les vraies tables : les trois paquets sont DISJOINTS et couvrent les 53 fichiers / 108 endroits
   AssertionError: expected [ …(4) ] to deeply equal [ …(2) ]
```

⑫ cherche `RueckwegKnopf` parmi les composants partagés : **ANC1 les a fermés, il n'y est
plus**. ⑰ attend quatre fichiers dans `ANC1_EN_TETE` : **ANC1 en a fini deux, il en reste
deux**. Dans les deux cas le témoin mesure un état de départ que le travail a dépassé.

**C'est la même famille que R10 (④ de K9), R11 (⑯ de K7) et R14 (⑫ de `leser-anker`).**
Cinq fois cette nuit, un progrès réel a vidé la fixture d'un témoin. **La méthode de
correction est maintenant écrite trois fois** : changer le **sujet** du cas pour ce qui
survit (K7 sur ⑯, K7 sur ⑫/⑬), ou poser un **invariant** vert dans les deux états (K9 sur
④). Un littéral neuf ne vaut pas : il rougira l'autre train.

**Propriétaire K7**, seul écrivain de `leser-anker-poser.test.js`. **Ce sont les deux
seules choses qui retiennent ANC1**, propre partout ailleurs.

### Ce qui est mesuré en plus, et qui n'est PAS un rouge

- **`kontrollen-motif.test.js` plantait en suite et passait seul**, sur l'ancien socle
  `18a7ba85a` avec K9+CET+D2+K7 (`TypeError: Cannot read properties of undefined (reading
  'verhalten')`, `kontrollen.mjs:664`). **Remesuré sur le socle `c925412a2` : le socle nu
  est entièrement vert**, 1 281 essais, 103 fichiers. Le cas ne se reproduit plus et aucun
  lot n'est à mettre en cause. **Inscrit ici pour mémoire** : si un banc replante en suite
  tout en passant seul, c'est une interaction entre bancs, jamais un défaut de lot — à
  vérifier avant d'accuser qui que ce soit.
- **`TZ=Europe/Berlin` est posé pour toute la session par `.claude/hooks/session-start.sh`
  (ligne 27)**, et `node` le voit (`GMT+0200`). Les mesures d'A2 portent donc déjà le bon
  fuseau, celui sans lequel cinq fichiers voisins rougissent pour rien.

---

## Ajout du 15.10.2026, 05 h 20 — **LES CINQ TÉMOINS ASSÉCHÉS SONT TOUS FERMÉS**

Mesuré sur `c925412a2` avec `l4c-k7` `6c3f8b3e8`, `l4c-k4` `7615d6a31` et `l4c-anc1`
`b253bcfdd` fondus ensemble : **banc du train 0, 1 282 passés**, chaîne à quinze 0 partout,
les deux portes 0, les trois `--pruefen` 0/0/0, `npm run build` 0.

| Rouge | Témoin | Propriétaire | Fermé par |
|---|---|---|---|
| **R10** | `ecran-schirmnamen` ④ | K9 | un **invariant** vert dans les deux états |
| **R11** | `leser-anker` ⑯ | K7 | le **sujet** du cas déplacé (`586fdab98`) |
| **R14** | `leser-anker` ⑫ | K7 | le **sujet** déplacé sur `verwaltung-stamm-mitarbeiter-entfernen` |
| **R16** | `leser-anker-poser` ⑫ et ⑰ | K7 | la tête `6c3f8b3e8` |

**CE QUE CETTE NUIT A ÉTABLI, ET QUI MÉRITE DE RESTER.** Cinq témoins sont tombés, dans
quatre fichiers, et **pas un seul n'était un défaut de l'application**. Chaque fois, un lot
avait réellement progressé et la fixture d'un témoin mesurait l'état d'avant : la catégorie
`section-du-menu` vidée par le retrait de K4, les composants partagés fermés par ANC1, les
citations « sans écran » disparues du Drehbuch. **Un progrès qui rougit un témoin est le
cas le plus fréquent d'exclusion de cette nuit, loin devant le défaut d'app.**

**La méthode qui marche, écrite quatre fois :** déplacer le **sujet** du cas sur ce qui
survit au progrès, ou poser un **invariant** vert dans les **deux** états. **Jamais un
littéral neuf** : épinglé sur l'état d'après il rougit le train d'avant, épinglé sur l'état
d'avant il rougit celui d'après. **Jamais un seuil remonté** : c'est la règle de Wilfrid.

**Comment on les reconnaît, pour la suite** : le témoin est vert au socle nu, vert avec son
propre lot seul, et ne rougit qu'en présence du lot qui a progressé. Si c'est le cas,
**cherchez le progrès avant de chercher la faute**, et nommez le propriétaire du témoin,
jamais celui du progrès.

---

## Ajout du 15.10.2026, 06 h 10 — socle `2ba867bd9` (train 83)

### R17 · `liens.test.js` ④ ⑦ ⑩ — classe **I** — **K1** — OUVERT

**Le SIXIÈME témoin vidé par un progrès, et le progrès est celui de K12.** Trois essais de
`src/__tests__/lauf4/liens.test.js` — **que K12 ne touche pas** — attendent **513** portes
d'écriture là où son correctif en mesure **512** :

```
④ aucune porte d'écriture du Gate Sweep n'est oubliée
⑦ le registre écrit est complet, et ses lignes valent encore dans le code d'aujourd'hui
⑩ la sentinelle du relevé ne tient qu'à ses sources, et ne porte aucun compte en dur
   AssertionError: expected [ …(512) ] to deeply equal [ …(513) ]
```

**ET 512 EST LE BON CHIFFRE — vérifié à la source, pas repris de K12.** Dans
`src/modules/chat/repository.js`, la déclaration
`nurLesen: ["nachrichten", "bilanz", "meineAbteilungsFaeden", "abteilungPosteingang"]`
est séparée de son accolade ouvrante par **neuf lignes de commentaire**, et le découpeur
du socle, qui cherche `\s*`, **ne franchit pas un commentaire** : il perdait ce `nurLesen`
et comptait une lecture pure comme une porte d'écriture. La source le dit elle-même : « Les
quatre methodes nommees ne font que lire (`sGet`) ». **Le correctif de K12 corrige la
cause ; c'est le témoin de K1 qui porte l'ancien compte.**

Ironie utile : **c'est le même fichier et la même famille que R1**, la sentinelle 502/513
que K1 a déjà corrigée cette nuit. Le chiffre a rebougé parce que le découpeur s'est
amélioré. **Propriétaire K1**, et la méthode est écrite cinq fois maintenant.

### R18 · `kontrollen-motif.test.js` plante en SUITE et passe SEUL — classe **I** — OUVERT

**Deuxième occurrence, sur un autre socle et avec d'autres lots : ce n'est plus un
accident.** Mesuré sur `2ba867bd9` + `l4c-d2` : le fichier **passe seul** (5 essais,
EXIT=0) et **plante** quand toute la suite `src/__tests__/lauf4/` est jouée
(`TypeError: Cannot read properties of undefined (reading 'verhalten')`,
`kontrollen.mjs:664`). Le socle nu est entièrement vert dans les deux cas.

**Ce que cela veut dire, et pourquoi c'est dangereux** : deux bancs se gênent par un état
partagé, et le plantage **n'est ni un rouge ni un refus** — un instrument qui plante ne dit
pas ce qui lui manque. Il tombe sur le lot qui se trouve là, pas sur celui qui en est la
cause. **Deux lots innocents ont failli être accusés par ce seul symptôme cette nuit.**

**La règle d'A2, désormais** : un banc qui plante en suite mais passe seul n'est **jamais**
un motif d'exclusion avant d'avoir été rejoué isolément. Propriétaire à nommer par la
coordination (l'ordre d'exécution des bancs n'appartient à aucun lot).

---

## Ajout du 15.10.2026, 06 h 40 — **R15 EST EN VOIE DE FERMETURE**, et une classe de verts de plus est suspendue

### R15 · le vert sans écriture — **corrigé par `l4c-k2` `5af0b29dc`, à prouver au rejeu**

Le correctif ③ de K2 est **vérifié à la source**, et sa forme est la bonne :

- **une seule maison**, `passageOhneSchrift(keys)` à `scripts/v10/lauf4/banc/pruefer.mjs:104` ;
- **les cinq branches y passent** — W3 (`WRONG ACTOR`), V1 (`LIVE RIGHT REMOVED`), M2
  (`CLOSED MONTH`), G0 (`MISSING REASON`) et le cas de la ligne 463 ;
- **elle rend le MOTIF, jamais un booléen** : « la porte rend « ok » mais RIEN n'a été
  écrit : l'affirmation du registre n'est ni confirmée ni démentie ». **Une abstention qui
  tait sa limite se lirait comme un constat.**

**CE QU'IL FAUT ANNONCER AVANT LE PROCHAIN REJEU, SOUS PEINE DE LIRE UN PROGRÈS COMME UNE
RECHUTE** : **84 verts deviendront des abstentions, dont 63 sur des portes d'état.** Les
injouables monteront, les verts baisseront. **C'est le signe que l'instrument s'est mis à
regarder l'écriture, pas que l'app a reculé.** Le rouge ne se ferme qu'une fois ce rejeu
joué.

### R19 · les contrôles d'empreinte mesurent peut-être la DÉGRADATION — classe **I** — **K2** — OUVERT

Mesuré par D1, rapporté par la coordination : **si l'enveloppe du banc n'a pas
`crypto.subtle`, tous les contrôles d'empreinte du LAUF 4 mesurent la dégradation et non la
porte.** La maison l'écrit elle-même : « sans WebCrypto, l'empreinte est `null`, et `null`
ne se compare à rien : la porte dépose comme avant ».

**Avec R15, cela fait DEUX classes de verts dont la valeur est suspendue** : le vert de
passage (jusqu'au rejeu qui prouve le correctif ③) et le vert d'empreinte (jusqu'à la
réponse de K2). **A2 ne traite aucun des deux comme une preuve.**

### Une correction de chiffre, portée au crédit de K2

K2 a **corrigé ses propres chiffres contre elle-même** : **451 gestes guéris sur 82
portes, et 217 refus sur 63** — et non 428 sur 78. Cause : elle avait relié par une
soustraction deux chiffres venus de **deux scripts différents**, et en avait tiré une
troisième valeur que rien ne mesurait. Refait par **une seule voie**, geste par geste.

**A2 n'avait pas endossé le 428** : il était inscrit comme « sa mesure, pas la mienne,
non reproduite ». La prudence a payé ici, et la règle vaut d'être gardée : **un chiffre
qu'A2 n'a pas mesuré lui-même est attribué à qui l'a mesuré, jamais repris à son compte.**

---

## Règle de méthode du 15.10.2026, 04 h 10 — **LE FAUX EXCLU PAR MESURE ISOLÉE**

**A2 s'est trompée, K7 l'a relevé, et la règle vaut d'être écrite.**

J'avais rendu **EXCLU `l4c-anc1` `ae7086039`** pour deux témoins de `leser-anker-poser.test.js`
(R16). **La mesure était juste, l'objet mesuré ne l'était pas** : j'avais fondu ANC1
**seule** sur le socle `c925412a2`, où la tête de K7 n'était pas encore entrée. Le témoin
que je faisais tourner était donc **celui du socle**, alors que K7 avait déjà poussé son
correctif `fb53d57f4` sur sa branche. Les deux rouges existaient **dans cet arbre-là**, et
dans aucun arbre qu'un train aurait porté.

**Ma propre mesure suivante l'a démontré** : `l4c-k7` + `l4c-k4` + `l4c-anc1` ensemble,
banc **0**, 1 282 passés — et les trois ont reçu leur BON POUR TRAIN.

**LA RÈGLE : un verdict de train se mesure sur l'arbre que le train portera, jamais sur un
arbre que personne ne posera.** Quand le témoin rouge appartient à **un autre lot**, ce lot
doit être refondu **avant** d'écrire le motif — sinon A2 produit un **faux EXCLU**, qui
coûte à un lot innocent exactement ce que le faux rouge d'un établi lui coûterait.

**C'est la deuxième règle de méthode de la nuit**, après R18 (rejouer un banc seul avant de
l'imputer). Les deux disent la même chose sous deux formes : **avant d'accuser, reproduire
dans les conditions justes.**

---

## R20 — `code-anker-register` ⑮, `leser-anker` ⑯ et ⑰ : trois noms vivants pris pour des exemples figés

**Classe B** (chemin d'affichage / table), **propriétaire K7**, **déjà réparé** sur sa tête
`7d9b829f7` (`d4ab88f87`, « quatre bancs otages d'un nom vivant »). Inscrit quand même,
parce que c'est le **mécanisme** qui compte, pas l'occurrence.

**Mesuré** sur socle `12d5b06e7` + anc2 + m4 + anc3, **sans** K7 : BANC=1, 3 rouges, qui
tiennent en jeu isolé. `verwaltung-kosten-erfassen` (⑮), `verwaltung-radare-dokumente` (⑯)
et `urlaubverw` (⑰) sont **trois ancres qu'ANC3 vient de poser dans l'app**. Avec K7
`7d9b829f7` dans l'arbre : **BANC=0, 363 verts.**

### LA RÈGLE, et elle est générale : « DANS LE DREHBUCH COURANT » EST UNE DATE DE PÉREMPTION

Le commentaire de ⑯ choisissait son nom en écrivant qu'il est « entièrement sans écran dans
le Drehbuch **courant**, donc immunisé ». **Un témoin qui se justifie par l'état courant du
monde se périme au prochain progrès** — et il se périme en accusant le lot qui a progressé,
qui n'y est pour rien.

**Le test de péremption, à passer avant d'écrire un littéral dans un banc** : *est-ce qu'un
autre lot, en faisant exactement son travail, peut rendre cette ligne fausse ?* Si oui, le
littéral est une dette. Les trois remèdes, dans l'ordre de préférence :

1. **L'invariant sur un objet fabriqué** — `schirmLage({ ecrans: [...] })` ne lit que son
   argument, jamais le Drehbuch. Vert pour toujours, quoi que fasse un autre lot. C'est ce
   que ⑫ et ⑬ font déjà dans le même fichier (`leser-anker.test.js:232-240`).
2. **Le sujet choisi à l'exécution** — « n'importe quel nom qui vérifie la condition », et
   le banc rougit seulement s'il n'en existe plus aucun.
3. **Un nom déjà posé et stable**, comme ⑲ le fait (`akte.schirm`, « sans dépendre d'une
   pose d'ANC à venir »).

**ET LE REMÈDE 2 N'ÉTAIT DÉJÀ PLUS DISPONIBLE ICI**, mesuré : sur les **161** noms du
dossier `kontrolle`, sondés un par un sur l'arbre d'ANC3, **zéro** a `surEcranReel === 0`.
Plus un seul nom réel « entièrement sans écran » à mettre à la place. **Quand le remède 2
s'épuise, le remède 1 n'est plus un choix de style.**

### ET CE QUE CE ROUGE DIT DE MA PROPRE MÉTHODE

C'est le **neuvième** témoin asséché par un progrès de la campagne, et le **premier** où
j'ai cherché la tête du propriétaire du témoin **avant** d'écrire le motif. ANC1 m'avait
coûté un faux EXCLU pour ne pas l'avoir fait. **La règle « LE FAUX EXCLU PAR MESURE
ISOLÉE » a servi pour la première fois, et elle a évité d'accuser le plus gros saut du
thermomètre de la campagne (+135 gestes) pour trois littéraux d'un autre lot.**

### R20, CE QU'IL NE DIT PAS — et il faut l'écrire tout de suite

**R20 vise un témoin dont le SUJET est un nom vivant qu'un autre lot peut poser. Il ne vise
pas un COMPTE que la maison doit défendre.** La ressemblance est trompeuse et elle a déjà
coûté une nuit à la campagne.

- Le nom `verwaltung-radare-dokumente` dans ⑯ **n'est l'affirmation de personne** : c'est un
  exemple choisi pour illustrer une règle. Quand il se périme, **rien de vrai ne se perd**
  en le remplaçant par un invariant.
- Le **513** de `kontrollen.test.js:91` **est une affirmation sur le monde** : il dit
  combien de portes écrivent. Quand il rougit, **il a quelque chose à dire**, et le baisser
  l'aurait fait taire.

**La preuve est faite, et elle est de K12 :** « si j'avais corrigé le plancher de 513 à 512
comme l'essai m'y poussait, l'erreur serait devenue invisible et le registre aurait perdu
une porte d'écriture en silence. » **Un seuil littéral a fait exactement ce qu'un invariant
aurait fait, parce que le chiffre était le sujet et non le décor.**

**Le départage, en une question** : *si ce littéral rougit, est-ce que quelqu'un a tort ?*
Si oui, c'est une affirmation : on la défend. Si personne n'a tort et que seul le décor a
bougé, c'est un otage : on le passe en invariant.

**Et j'avais tort sur le 512.** Ma vérification portait sur le DÉCOUPAGE (neuf lignes de
commentaire que `\s*` ne franchit pas entre `nurLesen` et son accolade) — exacte, et pas la
bonne question. Le fait qui tranche : **`chat.abteilungPosteingang` écrit vraiment**
(`lib/storage.js:1008` → `chatIndexEintragen` → `sSet` au `:130`), donc
`@recht-folgt-tatsache`, donc **513**. Mesuré indépendamment sur le socle `6e8e33a85`
**sans K12 dans l'arbre** : `liens.mjs` imprime `513 portes sur 513`. **Le 512 est retiré de
tout ce que j'ai écrit, et K4 avait raison de défendre son seuil.**

---

## R21 — `liens.test.js` ⑨ : un champ attaché APRÈS le calcul ne peut jamais être recalculé

**Classe I** (outil), **propriétaire K1**, **ouvert**. Mesuré sur le socle `6e8e33a85` + K1
`0ef974359` + K12 `cb18c97b1` : banc **1 rouge sur 177**, et c'est celui-là.

`liens.mjs:6591-6592` attache `plan.quellen.ancrageParNomCite` **après** le retour de
`planBerechnen()`. Le champ entre donc dans le fichier écrit et jamais dans le recalcul, et
⑨ compare les deux objets entiers quand l'empreinte du relevé est la même. **L'écart est de
337 octets sur un champ de diagnostic ; la couverture est identique au geste près.**

### LA FORME GÉNÉRALE DU PIÈGE, ET ELLE VA SE REPRODUIRE

**Un artefact fabriqué est une FONCTION de l'arbre. Tout ce que l'écrivain ajoute hors de
cette fonction est invisible au recalcul, donc impossible à vérifier, donc un rouge
permanent dès que quelqu'un compare les deux.** Le contrôle de cohérence ne peut pas
distinguer « enrichi par l'écrivain » de « périmé » : il voit deux objets différents.

**La règle** : ce qu'un artefact porte est produit par la fonction qui le calcule, ou il est
nommé exempté *explicitement, des deux côtés de la comparaison*. Jamais attaché entre les
deux.

### ET LE PIÈGE SECONDAIRE, QUI EST LE PLUS COÛTEUX POUR LA CAMPAGNE

**Un lot qui ne rejoue pas la chaîne avant de mesurer voit un vert que le train détruira.**
Mesuré :

| `LIENS-PLAN.json` | porte `ancrageParNomCite` ? |
|---|---|
| posé sur `origin/l4c-k1` | **non** |
| posé sur le socle | **non** |
| après la chaîne | **oui** |

K1 rend un banc **14/14** sincère ; le train rejoue la chaîne (étape 4) **avant** le banc
(étape 6) et voit **13/14**. **Les deux mesures sont honnêtes et une seule compte.**

**CONSÉQUENCE POUR MOI, ET JE L'INSCRIS COMME RÈGLE DE MÉTHODE** : quand un lot touche le
CODE qui fabrique un artefact, son relevé à lui ne vaut que s'il a **rejoué la chaîne**
avant de mesurer. Sinon il compare l'artefact d'hier au code d'aujourd'hui. **Je rejoue donc
la chaîne avant chaque banc, sans exception — c'est déjà l'ordre du skill, et voici le
premier rouge qui prouve que l'ordre n'est pas décoratif.**

---

## R22 — `kontrollen.mjs` : SIX branches sur sept déréférencent une clef FAKTEN sans garde

**Classe I** (outil), **propriétaire K4**, **ouvert**, **et c'est le rouge le plus
reproductible de la campagne : deux lots différents sont tombés dedans en six heures.**

| | porte | clef absente | ligne |
|---|---|---|---|
| D1, ce matin | `backup.adminProtokolleLoeschen` | `glocke` | `:787` |
| D2, à midi | `statistikRepository.rechnungZeitraumZuruecksetzen` | `idempotenz` | `:779` |

**LE MÉCANISME, ET IL EST STRUCTUREL.** `erzeugeKontrollen` lit le Gate Sweep, et pour
chaque contrôle au vert il va chercher la clef correspondante dans la fiche FAKTEN. **Le
Gate Sweep est dérivé du CODE ; la fiche est tenue à la MAIN.** Dès qu'un lot corrige l'app
et rend un contrôle vert, l'instrument demande à la fiche quelque chose qu'elle n'a pas, et
**il jette** — sans nommer la porte, sans nommer la clef, en arrêtant tout le générateur.
**Il tombe alors sur le lot qui se trouve là, qui n'y est pour rien.**

**L'ÉTAT MESURÉ, sur la tête `d443117ce` de K4 :**

| branche | clefs `f.*` | gardée ? |
|---|---|---|
| NOTIFICATION | `glocke` | **OUI** |
| MISSING REASON | `eingabe`, `funktion`, `grund`, `objekt` | non |
| DOUBLE CLICK | `audit`, `doppel`, `idempotenz` | non |
| IDEMPOTENCE | `audit`, `idempotenz` | non |
| AUDIT | `audit`, `glocke` | non |
| WRONG ACTOR | `ansicht`, `recht` | non |
| CLOSED MONTH | `funktion`, `monat` | non |

**UNE SUR SEPT.** Les six autres partiront, une par une, au rythme où les lots corrigent
l'app — **c'est-à-dire au rythme même du progrès de la campagne.**

### LE REMÈDE EST ÉCRIT, IL RESTE À LE RÉPÉTER

K4 a posé la bonne garde sur NOTIFICATION, et son commentaire énonce la règle : **« UN
INSTRUMENT QUI PLANTE NE DIT PAS CE QUI MANQUE […] le motif se nomme et le geste se pose
quand même (REFUS AVEC MOTIF, pas un crash muet). »** Le manque entre dans
`bericht.glockeManquante` **avec sa porte et sa ligne** : rien n'est avalé.

**Six fiches FAKTEN n'est PAS le remède** — ça éteindrait six symptômes et laisserait la
septième mine. **Six gardes, sur le modèle de la sienne, et la famille est fermée pour de
bon.**

**ET C'EST MA PROPRE RÈGLE R18, GÉNÉRALISÉE** : « jamais un motif d'exclusion avant d'avoir
rejoué le banc isolément », parce qu'un instrument qui plante accuse le passant. **R18 dit
comment ne pas se tromper de coupable ; R22 dit comment faire en sorte que la question ne
se pose plus.**

---

## R23 — **LE THERMOMÈTRE DE LA CAMPAGNE RETARDE DE TROIS TRAINS, ET PERSONNE NE LE VOIT**

**Ouvert le 15.10.2026, 10 h 50, par A2. Propriétaire : le TRAIN (coordination).**

**Mesuré.** `docs/AUTOPILOT/VT2609/LAUF-4/JOUBAR-TABELLE.json`, **au socle `b87239cad`
(train 92)**, porte :

```
"gemessenAm": "2026-10-15T06:12:41.635Z",
"sockel":     "10a836478…",          ← le socle du TRAIN 89
"ligneEtat":  "4288 des 7283 gestes jouables, 58,9 %, socle 10a836478…"
```

Le fichier est **identique octet pour octet** entre `2e0f72388` (train 90) et `b87239cad`
(train 92). **L'étape 4 de la procédure du train fait tourner `joubar.mjs`, qui le réécrit — mais
les trains 90, 91 et 92 ne l'ont pas commité.**

**Conséquence.** Le seul chiffre que toute la campagne cite pour dire où elle en est est une
**valeur stockée au train 89**. Moi le premier : j'ai cité « 58,9 % » dans trois verdicts sans
l'avoir remesuré. **Je l'ai refabriqué sur le socle nu : il vaut bien 4288 / 58,9 %, donc le socle
ne dérivait pas — mais c'est de la chance.** Si un train avait coûté des gestes, le tableau aurait
continué d'afficher le chiffre d'avant, et **le lot suivant aurait été accusé de la perte du
précédent.** C'est exactement la faute que R20 décrit, sur l'instrument qui la mesure.

**Remède, deux gestes.** (1) Le train **commite** les artefacts que l'étape 4 refabrique,
`JOUBAR-TABELLE.json` en tête. (2) Quiconque cite un chiffre JOUBAR le **refabrique d'abord** —
moi compris, et c'est désormais ma règle : **je refabrique avant de citer.**

---

## R24 — **LE JUMEAU DE M4 : LE TRAIN PAIE LE PRIX D'AVANT, ET LE REMÈDE OUVRE UN TROU**

**Ouvert le 15.10.2026, 10 h 50, par A2. Propriétaires : M4 et le TRAIN.**

**Mesuré sur le socle `b87239cad` + `l4c-m4-b` `820cde084`, par empreinte de blob.**

`l4c-m4-b` **ajoute** `src/__tests__/lauf4/m4-avis-les-six.banc.mjs` et
`m4-rejeu-des-presumes.banc.mjs` ; elle **ne supprime pas** les `.test.js` du même nom, **et elle
ne le peut pas** : sa base de fusion `c925412a2` est antérieure aux deux `.test.js`, que le SOCLE
a posés après. Après fusion, **les quatre fichiers coexistent.**

- `m4-rejeu-des-presumes` : `.banc.mjs` et `.test.js` sont **le même blob `b86492969`**.
  Duplication pure, inoffensive.
- `m4-avis-les-six` : les deux **ont divergé**. `.banc.mjs` (`d0a58b3f1`) est la réécriture à
  **2 767 → 1 973 gestes, −28,7 %**, un plafond de 1 800 000 ms **au lieu de six**. `.test.js`
  (`2669be3f1`) est **la version d'avant**.

**Le banc du train, `npx vitest run src/__tests__`, ramasse `*.test.js` et PAS `*.banc.mjs`.
Donc le train joue la version chère et ignore la version économe. Le gain mesuré n'atteint pas le
banc.**

**Et le remède doit être posé d'un seul tenant.** `git rm` des deux `.test.js` **sur l'arbre
fusionné** (seul endroit possible) sort **17 cas** du banc principal ; ils ne sont alors plus joués
que par `npm run test:m4-avis-les-six` et `npm run test:m4-rejeu-des-presumes`. **Si l'étape 6 du
train n'appelle pas ces deux scripts, 17 cas cessent d'être vérifiés. Le `git rm` et l'ajout des
deux scripts à l'étape 6 sont UN SEUL GESTE** ; séparés, le premier est une perte de couverture
que rien ne signale en rouge.

---

## R25 — **LE BANC DU SOCLE EST ROUGE DEPUIS LE 14.10 À CAUSE D'UN COMMENTAIRE**

**Ouvert le 15.10.2026, 11 h 25, par A2. Propriétaire : le banc `design.sektionen-koerper.test.js`
(l'instrument), PAS ANC3.**

**Le rouge.** Sur le socle **nu**, à `b87239cad` comme à `0acd52961` :

```
FAIL src/__tests__/design.sektionen-koerper.test.js
     > aucune section ne colle son contenu au bord de la carte
AssertionError: sans `sec-b`, le contenu commence à 15 px au lieu de 35 — collé au bord
  Received: [ "modules/verwaltung/components/VerwaltungBereich.jsx:2904 — (sans titre)" ]
```

**LA « SECTION » ACCUSÉE N'EST PAS UNE SECTION. C'EST UNE LIGNE DE COMMENTAIRE.**
`VerwaltungBereich.jsx:2904` est, mot pour mot :

```js
  //  `<section className="sec">`, la balise la plus banale du fichier (35
```

C'est ANC3 qui l'a écrite, le 14.10 à 22 h 45 (`56411b03d`), **dans le commentaire qui explique
pourquoi elle NE pose PAS ses ancres sur cette balise** : *« une pose là-bas serait illisible et
se déplacerait au premier remaniement »*. **Son explication est ce qui rougit le banc.**

**Le mécanisme.** `sektionen()` (`design.sektionen-koerper.test.js:34`) balaie le **texte brut**
avec `/<section [^>]*className="sec"[^>]*>/g` : **aucune conscience des commentaires ni du JSX.**
Il accroche la chaîne citée **dans le commentaire**, puis son compteur d'imbrication part de là et
avale la fin du fichier — qui contient évidemment des `<div>`. L'essai conclut « une section à
corps sans `sec-b` » et nomme le fichier d'ANC3.

**Daté par la mesure, pas supposé :**

| tête | l'essai |
|---|---|
| `56411b03d^` (`662a1d2e9`), avant le commentaire d'ANC3 | **2 passés, EXIT 0** |
| `56411b03d`, le commentaire posé | **1 rouge** (`…:2894 — (sans titre)`) |
| `10a836478` (train 89) | **1 rouge** (`…:2904`) |
| `b87239cad` (train 92) | **1 rouge** (`…:2904`) |
| `0acd52961` (socle du jour) | **1 rouge** (`…:2904`) |

**Ce que ça coûte à toute la campagne, et c'est la raison pour laquelle je l'ouvre en haut de
file : AUCUN LOT NE PEUT PLUS MONTRER UN BANC À 0.** Ce rouge est dans le socle depuis le train 81
et il a traversé les trains 81 à 92 sans être nommé. Chaque verdict que j'écris — le 42 compris —
doit désormais dire « 1 rouge, celui du socle », et **un vrai rouge de lot se cacherait derrière
celui-là sans que personne le distingue.** C'est exactement la faute que R20 décrit : un témoin
qui accuse celui qui a progressé.

**Remède, et il faut choisir le bon côté.** Le réflexe serait de reformuler le commentaire
d'ANC3 : **c'est le mauvais côté.** Ça éteint ce rouge-ci et laisse l'instrument prêt à accuser le
prochain qui citera une balise dans un commentaire — et un banc de design est précisément fait
pour être documenté. **Le correctif est dans l'instrument** : que `sektionen()` retire les
commentaires (`//…` et `/*…*/`) avant de balayer, ou refuse une correspondance dont le `<section`
est précédé de `//` sur la même ligne. Une poignée de lignes, dans le fichier qui accuse.

**Et ANC3 n'a rien à corriger. Son commentaire est juste, sa décision est juste, et c'est
l'instrument qui lit mal. Je le dis ici pour que personne ne lui demande de se taire pour faire
verdir un banc.**

### R25 — **FERMÉ le 15.10.2026 à 10 h 52, `163a6bed5`, du bon côté**

Corrigé **dans l'instrument**, pas dans le commentaire d'ANC3. Je le vérifie et je le dis parce
qu'un rouge fermé du mauvais côté serait pire que le rouge.

Le lecteur neutralise les commentaires **en remplaçant leurs caractères par des espaces, jamais en
les retirant** — donc les numéros de ligne restent ceux du fichier et `zeile` continue de désigner
la vraie ligne ; et il suit les chaînes et les gabarits pour ne pas prendre le `//` d'une URL pour
un commentaire. **Et la garde a été resabotée** : une VRAIE section sans `sec-b` posée hors
commentaire → **ROUGE** ; sabotage retiré → **VERT**. La garde mord encore.

**ANC3 n'a rien eu à corriger, et personne ne lui a demandé de se taire. C'est exactement le bon
côté.**

---

## R26 — **`gate-sweep.json` SE RECALE SEUL, LES FAKTEN DE `kontrollen.mjs` NON**

**Ouvert le 15.10.2026, 12 h 45, par A2. Propriétaires : le TRAIN (procédure) et K4 (les FAKTEN).**

**Mesuré sur `app-coord ee3552249`, qui insère 13 lignes dans
`src/modules/anschlaege/repository.js` vers la ligne 90.**

| ce qui cite ce fichier | au socle | sur la fusion | recalé ? |
|---|---|---|---|
| `gate-sweep.json`, porte `anschlaegeRepository.aendern` | `DOUBLE CLICK:152 IDEMPOTENCE:151 AUDIT:202` | `165 164 215` | **OUI, tout seul, +13** |
| les FAKTEN de `kontrollen.mjs` (chaînes écrites à la main) | `:106 :148 :178 :190 :193 :203 :229 :233 :238 :263 :268 :311 :332 :334 :344 :350` | inchangées | **NON — seize citations périmées** |

Les trois seules citations qui restent vraies (`:84`, `:86`, `:89`) sont **au-dessus** du point
d'insertion. Toutes les autres glissent de **+13**, et `kontrollen.test.js` ⑦ rougit.

**LE PIÈGE EST GÉNÉRAL, ET IL ATTEND TOUT LE MONDE.** Tout lot qui insère ne serait-ce qu'une
ligne dans un fichier cité par une fiche FAKTEN rougit ⑦ — **sans avoir rien cassé.** app-coord
en est la démonstration : ses quatorze lignes sont justes, son journal muet est réel, et elle est
exclue pour des citations qu'elle n'a pas écrites.

**Et je corrige ici ma propre règle**, celle que j'avais fait inscrire dans la procédure du train :
j'avais dit que le recaleur touche les citations de `kontrollen.mjs` mais pas les lignes du
`gate-sweep.json`. **La mesure dit que le sweep se recale tout seul et que ce sont les FAKTEN qui
ne bougent pas.** C'est là qu'est le travail — à l'étape 3, sur les FAKTEN, et pour les SEULS
fichiers que la tête a touchés.

**Remède, deux gestes.** (1) À l'étape 3 du train : recaler les citations FAKTEN des fichiers que
la tête fusionnée a modifiés — **pas plus large, ma propre erreur d'avant ayant été d'élargir**.
(2) À plus long terme, pour K4 : une citation FAKTEN qui porte son TEXTE en plus de son numéro se
recale toute seule, comme le sweep. Une ligne qui ne sait pas ce qu'elle cite est une ligne qui
périme en silence.

---

## R27 — **DEUX INSTRUMENTS DISENT OÙ S'ÉCRIT UNE PORTE, ET ILS NE DISENT PAS LA MÊME LIGNE**

**Ouvert le 15.10.2026, 13 h 20, par A2. Propriétaires : K7 (`torort.mjs`) et K12 (le Gate Sweep).
Ce n'est PAS un rouge de D-IDEM, qui ne fait que le révéler.**

**Mesuré** sur socle `13125409f` + `l4c-didem`, après le recalage de l'étape 3 :

```
src/modules/material/repository.js:707    async bewegungBuchen({ artikelId, typ, baustelle, … })   ← l'écrivain RÉEL
src/modules/material/repository.js:2278   async bewegungBuchen(a) { return kv.bewegungBuchen(a); }  ← une FAÇADE d'une ligne
src/modules/kraftstoff/repository.js:528  async einreichen(anfrage) {                               ← réel
src/modules/kraftstoff/repository.js:2364 async einreichen(anfrage) {                               ← façade
```

**`torort.mjs --recaler` écrit l'implémentation. Le Gate Sweep cite la façade.**
`konversion-8-14.test.js:185` compare le `torOrt` du jour à `${t.datei}:${t.zeile}` **du Sweep** :
les deux ne peuvent pas être verts en même temps.

**Pourquoi personne ne l'avait vu** : tant que personne n'insère de ligne dans ces fichiers, les
deux instruments citent des nombres figés et le désaccord dort. D-IDEM insère dans 27 fichiers,
le recalage devient obligatoire, **et le désaccord se réveille.** C'est une mine du même genre que
R22 : elle n'explose qu'au passage de quelqu'un.

**Remède : un seul des deux doit faire foi.** La campagne a déjà une règle — « plus une seule
citation de façade seule », la loi des deux colonnes (M4, 15.10 à 05 h 03). Si elle vaut, **c'est
le Sweep qui est en retard, pas `torort`.** Mais c'est du fond : à K7 et K12 de trancher, pas à
moi. **Tant que ce n'est pas tranché, aucune tête qui insère des lignes dans un fichier à façade
ne peut rendre un banc à 0.**

---

## R28 — **LA PROCÉDURE DU TRAIN NOMME UN OUTIL QUI N'EST PAS AU SOCLE**

**Ouvert le 15.10.2026, 13 h 20, par A2. Propriétaires : le TRAIN et D1.**

L'étape 4 de `.claude/skills/lauf4-train/SKILL.md` dit que `INVARIANTEN-LAUF-4.json` est refabriqué
**« par `recale-invarianten.mjs` »**.

**Mesuré : `git cat-file -e origin/v2-socle:scripts/v10/lauf4/recale-invarianten.mjs` → ABSENT.**
Le script existe, mais **sur `l4c-d1` seulement.**

**Conséquence, vue sur D-IDEM** : `invarianten-register.test.js` rougit sur quatre ancres dont la
ligne citée a glissé (`notation/repository.js:920`, `verwaltung/repository.js:1009`,
`fuhrpark/repository.js:886`, `verwaltung/repository.js:1137`) — **et rien au socle ne peut les
recaler.** Le train suit sa procédure à la lettre et reste rouge.

**Remède, au choix : porter `recale-invarianten.mjs` au socle (le plus tôt sera le mieux, D1 le
porte déjà), ou retirer son nom de l'étape 4 et dire ce qui le remplace.** Une procédure qui nomme
un outil absent est pire qu'une procédure muette : elle fait croire que le geste a été fait.

---

## R29 — **307 RÉGRESSIONS DE CITATION DORMENT AU SOCLE, TOUTES SUR LA MÊME LIGNE**

**Ouvert le 15.10.2026, 13 h 20, par A2. Propriétaire : à nommer.**

**Mesuré sur le socle NU `13125409f`**, `node scripts/v10/lauf4/torort.mjs` :

```
LAUF 4 · torOrt : 5824 geste(s) à porte ; 5003 citation(s) juste(s), 64 dérivée(s),
                  307 régression(s), 450 sans citation (herkunft).
```

**307 régressions** — et ce ne sont pas des dérives : `torort.mjs` dit « régression » quand
**l'écrivain de la porte n'est plus dans le fichier cité**. Les lignes que j'ai lues citent
**toutes `src/lib/torwache.js:78`**, pour des noms de porte tous différents (`tauschKollegeAntwort`,
`tauschZurueckziehen`, `stellungnahmeAntworten`, `dokumentSetzen`, `korrigieren`,
`erklaerungAbgeben`, `bearbStatusSetzen`, `erfassen`, `nichtErhaltenMelden`, `entfernen`,
`antragStellen`…).

**Une seule ligne citée pour des centaines de portes différentes n'est pas une citation : c'est un
défaut de forme.** Le nombre est **identique avant et après D-IDEM** (307 des deux côtés), donc
il ne vient pas d'elle et il ne vient pas d'aujourd'hui.

**Je ne l'instruis pas plus loin** — ce n'est pas sur mon chemin critique et je ne veux pas
l'instruire à moitié. **Mais 307 régressions silencieuses dans l'instrument qui sert à distinguer
la vraie casse de la dérive, c'est exactement le genre de chose qui fera écarter un vrai rouge
un jour.** Il faut un propriétaire.

### R27 — **AGGRAVÉ ET EN TÊTE DE FILE le 15.10 à 13 h 45 : la mine a sauté DANS LE SOCLE**

Le train 93 (`68741c706`) a posé D-IDEM. **Mesuré sur le socle NU, rien de fusionné :
`konversion-8-14.test.js` ② est ROUGE sur SEPT JOURS** (12-03 → 12-09), **128 écarts**, tous de
la forme `torOrt …:2266 au lieu de :2278`.

Le train a bien fait l'étape 3 (`cb1877c1f` : « 634 citations et 4 ancres d'invariants ») et elle a
marché — **`kontrollen.test.js` ⑦ et `invarianten-register.test.js` sont VERTS.** Mais l'étape 3
ne touche pas le `torOrt` des fichiers du jour, **et la commande qui le ferait ne le peut pas** :
`torort --recaler` écrit l'implémentation (`:707`), le Sweep cite la façade (`:2278`). Mesuré il y
a une heure sur la tête de didem : le rouge **change de visage** et ne tombe pas.

**CONSÉQUENCE, ET C'EST MOT POUR MOT R25 : aucun lot ne peut plus rendre un banc à 0, et un vrai
rouge se cachera derrière les sept.** R25 a été ouvert ce matin et fermé par Wilfrid à 10 h 52 ;
**la même porte s'est rouverte quatre heures plus tard par un autre chemin.**

**Ce que je fais en attendant, et que j'annonce pour qu'on puisse me contredire** : chacun de mes
verdicts dira désormais « banc à N rouges, **dont les SEPT du socle** », en les nommant, et **un
lot ne sera exclu que pour ce qu'il AJOUTE.** Sinon je passe mes nuits à accuser des passants.

**Ce qu'il faut, et rien d'autre : que K7 et K12 disent lequel des deux instruments fait foi.**
L'implémentation ou la façade. **Les deux ne seront JAMAIS verts ensemble** — ce n'est pas un
réglage, c'est une contradiction, et elle bloque le zéro FAIL que Wilfrid a fixé comme cible.

---

## R30 — **LA GARDE DE LA SIGNATURE ACCUSE LA SIGNATURE QU'ELLE PROTÈGE**

**Ouvert le 15.10.2026, 14 h 15, par A2. Propriétaire : K1. Trois lignes dans son propre fichier.**

**Mesuré** sur socle `33d4dfc0c` + `l4c-k1 9a5faca37` + `phases-bcde 6ffe64f45`, résolution prenant
le côté `phases-bcde` (la re-signature de Wilfrid, 591 lignes, **sans champ `empreinteSignee`** —
il a signé avant que le champ existe), chaîne rejouée :

```
liste SIGNATURE PÉRIMÉE (signée 591 lignes empreinte undefined ;
                         mesuré 591 lignes empreinte b82fd9a816f27b9d
                         — MÊME NOMBRE, AUTRE LISTE)
```

**« MÊME NOMBRE, AUTRE LISTE » est la phrase que K1 a écrite exprès pour attraper une liste
SUBSTITUÉE sous une signature. Elle se déclenche ici contre la VRAIE re-signature de Wilfrid** —
non parce que la liste a changé, mais parce que `undefined` n'est pas une empreinte et que
`sig.lignesSignees === emp.lignes` est vrai (591 = 591), ce qui arme le suffixe.

**L'instrument n'écarte pas la signature : il l'accuse de fraude.** C'est la cinquième fois
aujourd'hui qu'un témoin accuse le passant (R20, R25, R26, R27, celui-ci) — et la première fois
que la victime est un être humain, sur l'acte le plus formel qu'on lui demande.

**Remède, chez K1, dans `liens.mjs` :** une signature **sans** `empreinteSignee` n'est pas une
liste substituée, c'est une signature **d'ancienne forme**. Le message doit la distinguer :
« signature d'ancienne forme, empreinte non donnée — à redemander », et **jamais**
« MÊME NOMBRE, AUTRE LISTE ». Le suffixe ne doit s'armer que si **les deux** signatures portent
une empreinte et qu'elles diffèrent.

**Ce n'est pas un détail cosmétique.** Ce message est ce qu'un relecteur lira pour décider s'il
fait confiance à la liste. Lui faire dire « on a changé la liste sous ta signature » quand la
vérité est « tu as signé avant qu'on sache l'empreinter », c'est transformer une formalité en
soupçon.

---

## NOTE DE MÉTHODE — **CE QU'UNE FUSION N'A PAS LE DROIT DE RÉSOUDRE**

Le conflit de `liens.mjs` entre `l4c-k1` et `phases-bcde` porte sur `SIGNATURE_PHASE_B` : les
`mots`, le `canal`, la date et le compte **de Wilfrid**, dans deux versions prises à deux moments.

**Un conflit de fusion sur la signature d'une personne ne se résout pas par un `--ours` ni par un
`--theirs`.** Choisir un côté, c'est réécrire ses mots. Les `mots` des deux versions portent
d'ailleurs chacun leur trace d'humain — une faute de frappe d'un côté, un double espace de
l'autre : **personne ne les a retouchés, et personne ne doit.**

**Règle que je pose pour moi et que je demande au train :** si un conflit touche
`SIGNATURE_PHASE_B` ou tout autre bloc qui contient les mots d'une personne, **on n'arbitre pas,
on s'arrête et on redemande la signature sur la tête posée.** C'est exactement l'ordre que le
boss avait déjà verrouillé ; je ne fais que dire pourquoi il n'a pas de variante.

### R30 — **CONFIRMÉ COMME CONDITION DE LA POSE, 15.10 à 14 h 40, par la mesure**

La résolution de la coordination (591 + les mots de Wilfrid + le champ `empreinteSignee`
**présent mais VIDE, avec son motif**) a été construite et jouée, chaîne rejouée d'abord :

```
liste SIGNATURE PÉRIMÉE (signée 591 lignes empreinte null ;
                         mesuré 591 lignes empreinte b82fd9a816f27b9d
                         — MÊME NOMBRE, AUTRE LISTE)
```

**`null` n'est pas plus une empreinte que `undefined`, et `591 === 591` arme le suffixe.** Donc,
**sans les trois lignes de K1, le socle posé porterait un bloc affirmant que la signature de
Wilfrid couvre une liste substituée.** Ce n'est plus une opinion sur un message d'erreur : c'est
la sortie de la porte B sur l'arbre exact que le train poserait.

*(Ce que je n'ai pas : j'ai voulu montrer par une sonde ce que les trois lignes donneraient une
fois posées ; **ma sonde n'a pas compilé**, et je ne rends donc aucun chiffre pour l'état « avec
R30 ». Pas de mesure, pas de résultat.)*

---

## R31 — `design.kontrast-kopfzeile.test.js` ROUGIT SUR LE SOCLE NU, ET PERSONNE NE L'A NOMMÉ

**Mesuré le 15.10 sur le socle `46ff9699e`**, banc complet, arbre détaché, tête assertée :

```
❯ src/__tests__/design.kontrast-kopfzeile.test.js (3 tests | 1 failed) 25975ms
    × aucune classe posée dans un .sec-h ne s'écrit en blanc sans fond à elle 23025ms
```

Il rougit aussi dans l'arbre du couple K1+phases-bcde, à l'identique : **c'est un rouge du socle,
pas un rouge de lot.** Le témoin existe depuis le 07.08 (`c32f6ccf9`, « Blanc sur blanc : le texte
est là, il ne se voit plus »).

**Ce que je ne sais pas encore** : depuis QUAND il rougit, et s'il accuse l'app ou s'il s'est périmé
comme les cinq instruments à fenêtre fixe de la journée. Les 23 secondes qu'il met à échouer disent
qu'il balaie beaucoup.

**Propriétaire : moi.** C'est moi qui l'ai trouvé, la règle de Wilfrid est que chaque rouge a un
propriétaire, et le datage par bissection est exactement mon métier. Je le date avant de l'attribuer
à qui que ce soit — **R25 a montré ce que coûte d'accuser un lot d'un rouge d'instrument.**

Jusqu'à ce qu'il soit daté, mes verdicts diront : **« banc à N rouges, DONT R31, du socle. »**

---

## R32 — `band-nennt-was-wartet-n404-suite.test.js` ③ : UN LITTÉRAL D'APPEL QUI SE PÉRIME AU PREMIER ARGUMENT AJOUTÉ

**Mesuré au socle `46ff9699e`, banc complet.** `band-nennt-was-wartet-n404-suite.test.js:72` :

```
AssertionError: expected -1 to be greater than 0
  const spe = VERW.indexOf("await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId });");
```

La vraie ligne, `src/modules/verwaltung/components/VerwaltungBereich.jsx:1051` :
`await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId, clientRequestId: dokRuf() });`

**Daté : `0837d05ce`, 15.10 01:01** (D-IDEM, « les émetteurs frappent leur clef — argent et dossier
d'abord »). Le témoin n'a pas bougé depuis le 14.10 20:59. **Quatorze heures de rouge au socle.**

**SIXIÈME instrument de la famille à fenêtre fixe.** La cause est un correctif d'app JUSTE. **Le
correctif est du côté de l'instrument** : comparer sur le nom de la porte, pas sur la liste
d'arguments. Attention : le témoin vérifie ensuite une fenêtre de 400 caractères après l'appel —
mettre le littéral à jour ne suffit peut-être pas, à remesurer.

**Propriétaire : l'auteur du témoin** (n°410-suite, écrit le 02.09 par Wilfrid, dernier passage
14.10 20:59). Pas D-IDEM : elle a fait ce qu'on lui demandait.

---

## R33 — `agenten-bauD-glocke-brett-chat-fragen.test.js` : MÊME FAMILLE, MÊME NUIT, TREIZE MINUTES PLUS TARD

**Mesuré au socle `46ff9699e`, banc complet.** `…:156`, « le MOTIF traverse la porte jusqu'au
Verlauf (n°158) » :

```
AssertionError: expected '// ===…' to match /an\.loeschen\(a\.id, r\.text\)/
```

La vraie ligne, `src/modules/anschlaege/components/SchwarzesBrett.jsx:191` :
`await an.loeschen(a.id, r.text, delRuf(a.id));`

**Daté : `4ee8c6b68`, 15.10 01:14** (D-IDEM, « les émetteurs frappent leur clef — 10 fichiers sur
11 »). L'expression régulière ferme la parenthèse après le deuxième argument ; un troisième est
arrivé.

**SEPTIÈME de la famille.** Treize minutes après R32, même campagne, même cause, même forme.
Remède : `/an\.loeschen\(a\.id, r\.text\b/` — ou mieux, vérifier que le motif ARRIVE au Verlauf,
ce que le témoin prétend vérifier, plutôt que la forme de l'appel. **Même propriétaire que R32 :
l'auteur du témoin.**

---

## CE QUE R32 ET R33 DISENT DE MA PROPRE MISSION

Les deux coupables, `0837d05ce` et `4ee8c6b68`, sont entrés au socle **sans passer par mon
contrôle**, et y rougissent depuis quatorze heures. Mon mandat est de contrôler **ce qu'un
coordinateur me nomme**. Rien, dans la procédure actuelle, ne contrôle ce qui entre au socle sans
m'être nommé. **Je le signale et je ne me donne pas la permission d'élargir ma mission** : la
décision est à Wilfrid.

Mesure à l'appui que mon verdict sur didem n'est pas en cause : `e2c81d0cb` ne touche ni l'une ni
l'autre de ces deux lignes — elles sont identiques à `e2c81d0cb^`.

---

## R31 CORRIGÉ — CE N'EST PAS DU BLANC SUR BLANC, C'EST UN DÉLAI DÉPASSÉ

Le motif, lu et non deviné :

```
Error: Test timed out in 20000ms.
 ❯ src/__tests__/design.kontrast-kopfzeile.test.js:105:3
```

Le même fichier joué SEUL à la même tête `46ff9699e` : **3 passed**, `tests 11.97s`. Échéance
`testTimeout: 20000` (`vite.config.js`, posée le 19.08 par `3baa6ff23`). Le test balaie **tous les
`.jsx` de `src/`** : il tient seul avec **huit secondes de marge**, il les perd sous charge.

**Et la charge était la mienne** : deux bancs complets en parallèle, plus une chaîne, quatre travaux
Node à `maxWorkers: 4` chacun. **Je n'affirme donc pas qu'il dépasse l'échéance au train, sous
Windows, sur une machine qui ne fait que ça.**

**Ce qui reste vrai et vaut correction** : huit secondes de marge sur un balayage de tout `src/`
s'érodera avec l'app, sur n'importe quelle machine. Remède : une échéance propre à ce test
(`it(…, …, 60000)`) ou un balayage moins coûteux.

**Ce que R31 n'est pas** : un rouge à compter contre un lot. Il tombe des deux côtés de toute
comparaison faite à la même minute sur la même machine, donc il s'annule dans la soustraction.

**Propriétaire : moi**, et la formulation précédente (« rougit sur le socle nu », puis « rouge de la
suite ») était deux fois trop large. **Troisième formulation, et celle-ci porte son motif et sa
condition de machine.**

---

## R34 — `agenten-bauB-app-material-monatsschloss-und-rollen.test.js:105` — DÉRIVE de proximité

**Mesuré au socle `bc1a2bbbe`** (train 97), banc complet, machine au repos.

```
AssertionError: la question précède l'écriture, jamais l'inverse
attendu: /const delMat=async\(bi,mi\)=>\{[\s\S]{0,600}\}\)\)return;[\s\S]{0,120}mutMat\(/
```

**Le prédicat de Wilfrid n'est pas violé.** `src/legacy/App.jsx:9808` — la question est à l'offset
694293, l'écriture à 694527 : **la question précède bien l'écriture.** Ce qui a changé est la
distance : **5 caractères au socle `46ff9699e`, 224 aujourd'hui**, pour une fenêtre de 120.
`cdd7ae912` a intercalé entre les deux la note `uebMerken` du 15.10 (« la ligne supprimée se note
par son nom »). L'assertion voisine de la ligne 103, dont la fenêtre est de 700, passe.

**Nature** : DÉRIVE au sens de la doctrine de K7 — l'écrivain de la porte est dans le fichier cité,
sur une autre ligne. Elle ne doit PAS rougir. **Remède** : élargir la fenêtre de 120 à 600, comme la
voisine, ou mesurer l'ordre (deux `indexOf` comparés) au lieu de la proximité. Un geste d'une ligne.

**Propriétaire : auteur de `cdd7ae912`**, qui a déplacé le code sans toucher le témoin.

---

## R35 — `src/__tests__/lauf4/ecran-p5.test.js:87` — DÉRIVE de citation, à moitié recalée

```
reçu   : "…la cloche est sur chaque écran (NotificationBell, src/legacy/App.jsx:5542)"
attendu: /App\.jsx:5536/
```

**L'instrument a été recalé, le témoin non.** `scripts/v10/lauf4/ecran/p5.mjs:83`, blob COMMIS :
`…App.jsx:5536…` au socle `46ff9699e`, `…App.jsx:5542…` au socle `bc1a2bbbe`. Le même commit
`cdd7ae912` a corrigé la citation dans l'instrument et laissé le test qui la garde à `5536`.
Vérifié : `cdd7ae912` ne touche NI ce test, NI le témoin de R34.

**Nature** : DÉRIVE. La cloche est sur chaque écran, l'instrument la trouve et la nomme ; seul le
chiffre gelé dans le test est en retard. **Remède** : porter `5542` dans le test — ou, mieux, que le
test cesse de recopier un numéro de ligne que l'instrument calcule déjà.

**Propriétaire : auteur de `cdd7ae912`.**

---

## CE QUE R34 ET R35 DISENT DU TRAIN — un trou de portée, pas une faute de poseur

L'étape 3 du train recale par `recale-un-passage.mjs`. Lu dans le script :

```js
const MJS = join(R, "scripts/v10/lauf4/kontrollen.mjs");
```

**Il ne réécrit les citations que d'un seul fichier.** Hors de sa portée, donc hors de la protection
du train : (a) les citations d'un AUTRE instrument, comme celle de `p5.mjs` ; (b) un numéro de ligne
gelé dans un fichier de TEST ; (c) une fenêtre de proximité dans un témoin, qui n'est pas une
citation du tout et qu'aucun recalage ne saurait reconnaître.

Le poseur du train 97 a mesuré « 0 fichier `src/` non-test déplacé, donc pas de recalage » et avait
raison selon son critère : `App.jsx` a bougé de six lignes sans que la liste des fichiers déplacés
le dise. **Les deux rouges sont donc entrés au socle sans que personne n'ait manqué une étape.**
C'est le genre de rouge que seul le banc complet attrape — ce qui est exactement sa fonction.

---

## CORRECTION DE CLASSEMENT — R32, R33, R34, R35 SONT LES QUATRE DES DÉRIVES

J'avais classé R32 et R33 « régressions de témoin » et R34/R35 « dérives ». **Mesuré contre la
doctrine de K7 : les quatre sont des DÉRIVES.** L'écrivain gardé est présent dans les quatre cas,
avec un argument de plus ou à une ligne déplacée.

**R32 et R33 n'ont qu'UNE cause à elles deux** : le jeton d'idempotence `clientRequestId`, traversé
sur quatre couches, dont les quatre témoins ont gelé la signature d'avant le jeton.

```
VerwaltungBereich.jsx:1051  …dokumentSpeichern({ ...form, mitarbeiterId: maId, clientRequestId: dokRuf() });
SchwarzesBrett.jsx:191      await an.loeschen(a.id, r.text, delRuf(a.id));
hooks.js:152                loeschen: async (id, grund, clientRequestId = null) => {
repository.js:272           async loeschen({ …, schreibRechte = null, clientRequestId = null }) {
```

**Le fond tient, et c'est le banc qui le prouve** : l'assertion `:162`, VERTE, dit que le motif
traverse bien la porte jusqu'au Verlauf. Seule la signature citée a vieilli.
**Remède : un recalage de campagne, pas quatre réparations.**

---

## R33 EN CACHAIT DEUX — ET CE QUE ÇA CHANGE À TOUS MES COMPTES

Les assertions que la chute de `:156` a empêché le banc de lire, évaluées à la main sur la tête
`bc1a2bbbe` :

```
  ROUGE  :157   /loeschen: async \(id, grund\)/                   anschlaege/hooks.js
  ROUGE  :160   /async loeschen\(\{ id, von, vonRolle, … \}\)/     anschlaege/repository.js
  VERT   :162   le motif arrive au Verlauf
```

Vérifié aussi pour les trois autres : R32 ne cache rien (tour `pru` vert, trois internes vertes),
R34 ne cache rien (`:106` verte), R35 ne cache rien (`:89` verte sur ses trois champs).

**LA LIGNE DE BASE DU SOCLE `bc1a2bbbe` SE LIT DONC : AU MOINS SIX ASSERTIONS ROUGES DERRIÈRE
QUATRE PREMIÈRES CAUSES, POUR DEUX CAMPAGNES DE CODE.**

> **UN COMPTE DE ROUGES EST UN MINORANT DES ASSERTIONS ET UN MAJORANT DES CAUSES.**
> Les assertions tombent dans l'ordre : la première coupe le cas avant que les suivantes soient
> lues. Et une clause bien écrite mesure plusieurs choses d'un même défaut. **Le seul nombre qui ne
> mente pas est celui qu'on accompagne du nom de chaque cause.**

**Forme obligatoire de mes verdicts : « AU MOINS n rouges », jamais « n rouges ».**

---

## DEUX GARDES QUE J'AJOUTE À MON PROPRE CONTRÔLE

**① Un compte de registre qui BAISSE est un signal, pas un progrès.** Retirer une ligne parce
qu'elle est verte efface la mesure avec le défaut, et fabrique une cause orpheline si le geste est
référencé ailleurs. **Appliqué à moi** : ma ligne de base est passée de dix à quatre entre deux
têtes, et cette baisse masquait l'apparition de R34 et R35. C'est la décomposition qui les a
trouvés, pas le compte.

**② Une clause qui compare un artefact fabriqué à son générateur est VERTE PAR CONSTRUCTION après
ma chaîne.** `leser-anker-poser.test.js:194` (⑬) fait exactement cela :

```js
expect(readFileSync(ZIEL, "utf8"), "l'extraction a bougé sans être régénérée").toBe(r.markdown);
```

L'étape 15 de ma chaîne est son générateur. **Son vert n'a jamais porté d'information sur un lot.**
Désormais je lis ⑬ **une fois sur l'arbre fusionné, AVANT la chaîne** — là elle dit que le lot a
poussé un artefact cohérent avec son code ; après, elle ne dit plus que « mon générateur est
d'accord avec lui-même ». J'étends la règle à toute clause de cette forme.

**Note de méthode** : le commit `040f86fe4` qu'on me cite comme fondement **n'existe pas dans mon
clone**, après `git fetch origin`. Je ne m'appuie donc pas sur lui, mais sur le texte de la clause,
qui suffit. Une citation qui ne résout pas chez le contrôleur ne peut pas fonder son contrôle.

---

## R32, R33, R34 — CORRIGÉS au socle `5f7a959bc`, sur l'ordre de Wilfrid

**Cinq assertions, recalage pur, aucun prédicat changé**, chaque remplacement sous assertion
d'unicité. Preuve posée sur une tête détachée assertée : ligne de base `4 failed | 41 passed (45)`,
puis les trois témoins corrigés `EXIT=0 — 3 passed, 39 passed (39)`.

**Les deux assertions cachées de R33 (`:157` hooks.js, `:160` repository.js) sont réparées par la
même correction**, et elles sont dans les 39. **Cinq, pas trois** : si je n'avais réparé que ce que
le banc montrait, j'aurais poussé un vert en laissant deux rouges derrière lui. **C'est la règle du
minorant qui a fait compter juste.**

**R35 n'est PAS corrigé par moi** : `corr-citations-cloche` modifie déjà `ecran-p5.test.js` ET
`p5.mjs`. Vérifié avant d'écrire une ligne. **Corriger aurait écrasé le travail d'un autre lot** —
le risque exact que « les fichiers d'un autre lot » nomme dans mes interdits.

**Remèdes plus forts, laissés à leurs propriétaires** : pour R34, comparer deux `indexOf` plutôt
qu'une fenêtre de proximité ; pour R35, cesser de recopier un numéro de ligne que l'instrument
calcule déjà. **Je remets les témoins au niveau du code, je ne les redessine pas.**

---

## CORRECTION MAJEURE CONTRE MOI — L'EMPREINTE NE DÉRIVE PAS DE LA TÊTE

```js
for (const e of f.porteB || []) lignes.push(nom + "\u0000" + e.cote + "\u0000" + e.classe);
return { lignes: lignes.length, empreinte: sha256(lignes.sort().join("\n")).slice(0, 16) };
```

**Des triplets de la liste, triés. Ni tête, ni date, ni commit.** Et la mesure le corrobore :
`b82fd9a816f27b9d` est la valeur mesurée sur `46ff9699e` ET sur `5f7a959bc` + K1. **Cinq têtes de
socle, une empreinte.**

J'avais publié en gras : « l'empreinte dérive de la tête et pas seulement de la liste, et c'est bien
ainsi ». **Faux.** J'ai bâti une explication élégante sur un fait non vérifié et je l'ai couronnée
d'une formule qui la rendait difficile à contester. **Il suffisait de lire huit lignes au blob.**

**La coordination s'est trompée avec moi** (« ne recalcule pas, il revieillira ») et j'ai accepté
l'instruction sans mesurer sa prémisse — en exigeant toute la soirée des autres exactement l'inverse.

> **CE QUI INVALIDE UNE EMPREINTE EST UN CHANGEMENT DE LA LISTE — visible, nommable, et mesuré : une
> fois en neuf trains, d'une ligne. CE QUI NE L'INVALIDE PAS : LE PASSAGE DES TRAINS.**

**Conséquence pratique** : l'empreinte peut être calculée et montrée à Wilfrid dès que K1 est au
socle, et elle sera encore valide quand il signera, tant que la liste n'a pas bougé — ce qui se
vérifie en une commande. **Il n'a pas besoin d'une fenêtre sans intervalle.**

**Garde que j'ajoute** : avant d'accepter qu'une valeur « a vieilli », lire la fonction qui la
produit et nommer ses entrées. **Une explication élégante n'est pas une mesure**, et un « et c'est
bien ainsi » est le signe qu'on a cessé de chercher.

---

## R36 — `liens.test.js:606`, la clause ⑫ de K1, à la limite de son délai

`Error: Test timed out in 20000ms.` Mesuré sur l'arbre `39970d797` (socle `5f7a959bc` + `l4c-k1
f5c4f4f23`), **sous trois bancs complets en parallèle**. Même famille que R31.

**Ce n'est pas un rouge de contenu et je ne le compte contre personne.** Mais c'est la clause qui
éprouve la réparation de mon ⑨ — « le compteur des présomptions se lit après le calcul » — et sa
fixture refait `liensBerechnen(RACINE)` en entier sous une échéance de 20 s. **Au train, sur Windows,
elle cédera.**

**Remède, et il appartient à K1** : une échéance propre à cette clause (`it(…, …, 60000)`), comme
pour R31. **Propriétaire : K1** — et c'est un service qu'on lui rend, pas un reproche.

---

## FAUTE DE MÉTHODE À MOI, LA DEUXIÈME FOIS — L'ÉTAPE 3 IMPRIMÉE ET NON LANCÉE

Mon script de verdict imprimait :

```
=== ETAPE 3 : fichiers src/ NON-TEST deplaces, et leurs citations ===
  9 citations  src/modules/chat/repository.js
```

**…et ne lançait pas `recale-un-passage.mjs`.** Résultat : un rouge de `kontrollen.test.js:61` qui
n'est pas celui du lot —

```diff
- (src/modules/chat/repository.js:923)
+ (src/modules/chat/repository.js:884)
```

**Un diagnostic qui s'affiche sans se traiter est pire que pas de diagnostic : il donne l'impression
d'avoir regardé.** Et c'est la deuxième fois — ma première course sur K1 seul l'omettait déjà et je
l'avais tuée pour cela ; **je l'ai réintroduite en généralisant mon script.**

**Garde** : tout script de verdict qui IMPRIME une liste de fichiers déplacés doit la TRAITER dans la
même course, ou refuser de rendre un chiffre de banc.

---

## R37 — LE RECALAGE COUVRE 23 CITATIONS SUR 484. C'EST LA RÈGLE, PAS UN TROU

Mesuré par refs seules, socle `5f7a959bc` :

```
citations 'App.jsx:<n>' dans kontrollen.mjs (seul fichier recale) :  23
citations 'App.jsx:<n>' dans scripts/ et src/                     : 484
                                             hors de portee       : 461
```

Et la démonstration vient de `corr-citations-cloche c1866c35f`, qui retire 15 lignes d'`App.jsx` à
cinq endroits : **432 des 484 citations pointent ensuite sur un AUTRE texte** (52 seulement sur le
même), et la branche n'a recalé **aucune** citation — elle en a retiré une, la fausse.

```
 :1917   au socle : await sSet(key,neu);        chez elle : }catch(e){
 :1920   au socle : return true;                chez elle : }
```

**J'avais nommé ce trou en vérification 49 sur deux cas (R34, R35). Les voici en nombre : ce n'était
pas un trou, c'était la règle — et mes deux cas étaient les deux qu'un banc attrapait par hasard.**
Les autres sont silencieuses, donc **vertes et fausses**, exactement comme la citation de la cloche
l'a été pendant des mois.

**Remède, et il n'est pas à moi de le trancher** : étendre la portée de `recale-un-passage.mjs`
au-delà de `kontrollen.mjs`, ou poser une porte qui compte les citations qui ne pointent sur rien.
**Propriétaire : la procédure du train.**

**Ce que R37 n'est pas** : un rouge contre `corr-citations-cloche`. Son apport sur R35 est réel et
meilleur que ce que j'avais proposé. Le verdict sur cette branche attend son banc avec l'étape 3.

---

## R38 — `kontrollen.mjs` n'atteint pas son point fixe en un passage, et l'étape 4 du train n'en fait qu'un

Mesuré sur `0783b367f` (socle `1f8e98172` + `l4c-k1 f5c4f4f23`) :

```
apres la chaine (1 passage)  : 2026-11-26.kontrolle.json NON reecrit
second passage               : REECRIT
troisieme passage            : rien ne change  ->  point fixe a DEUX passages
kontrollen.test.js apres     : EXIT=0, 8 passed (8)
```

**Conséquence** : le train peut poser un arbre où un fichier de jour est périmé, et
`kontrollen.test.js:61` rougit **pour la faute du nombre de passages, pas du lot**. C'est ce qui a
fait diverger mes deux mesures de K1 sur deux socles qui ne différaient que par seize recettes.

**Propriétaire : la procédure du train.** Remède : lancer `kontrollen.mjs` jusqu'au point fixe (deux
fois suffit aujourd'hui) et le dire. **Une commande qui doit être lancée deux fois et qu'on lance une
fois est un piège silencieux, et il tombe sur le lot innocent qui passe à ce moment-là.**

---

## R37, CORRIGÉ EN AMPLEUR — la proportion se compte sur 25 205 citations, pas sur 484

```
citations 'fichier:ligne' dans docs/.../drehbuch/ :  25 205
citations 'App.jsx:<n>' dans scripts/ et src/     :     484
recalees par recale-un-passage.mjs                :  celles de kontrollen.mjs SEUL
```

J'avais publié « 23 sur 484 ». **La vraie échelle est de plus de vingt-cinq mille.** Mais les
fichiers de jour sont REGÉNÉRÉS par la chaîne, donc ils se réparent d'eux-mêmes — **à condition
d'atteindre le point fixe**, ce que le train ne fait pas (R38). **Les deux trouvailles n'en sont
qu'une**, et c'est R38 qui porte le remède.
