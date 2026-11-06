# Relecture adverse ma-erreichbarkeit — tour 8 (1b37d2c48)

| tête | verdict |
|---|---|
| **1b37d2c48** (tour 8, au-dessus de cb83d208b) | **ACCEPTÉ**, avec 6 Mineurs (aucun Bloquant, aucun Majeur) |

Cadre :
- worktree jetable, pglite seulement, données inventées ;
- ni prod ni staging ;
- aucune branche de lot modifiée.

## Identité
- `1b37d2c48` est en avance rapide sur `cb83d208b`.
- `git diff-tree -p cb83d208b 1b37d2c48 | git patch-id --stable` donne `4aa2f0c31d3018bed7bea1a0e4eeaf1f175aa712`, **conforme** à l'annonce (`4aa2f0c31d3018be`).
- **App.jsx** : 22520 lignes ; 2+/2−, deux remplacements purs d'une ligne, **en 74 et 13024 seulement**. 74 : import `waEintraege` au lieu de `waSchluesselZuSchreiben`. 13024 : `gesendet` passe par `waEintraege(...,t,waState)`.
- **Invariants** :
  - `roles.js` : 1901 lignes ; `styles.js` : 21440 ;
  - `src/diagnose` et `docs/AUTOPILOT/V10` : aucun changement dans le delta ;
  - aucun artefact fabriqué.

---

## Ce qui tient

### 1) MJ1' et m2 : la sonde T7 rejouée sur la tête

Semaine normale et semaine à cheval.

| cas | cb83d208b (PREUVE-T7) | 1b37d2c48 |
|---|---|---|
| A : orpheline sans maId | `[[John],[],[]]` | `[[John],[],[]]` |
| **B : maId `ma-alt` sans fiche** | `[[John],[John],[John]]`, marques « neu » | **`[[John],[],[]]`**, marque `ohneAkte`, `waSendeHinweis("Jon Doe")=ohneAkte` |
| **C (m1) : Akte créée après l'envoi** | `clic2=[]`, `waJonGesendet=true` | **`zuSenden2=["Jon Doe"]`, `clic2=["Jon Doe"]`** |
| **D (m2) : cellule livrée par sa sœur** | puce « ohneAkte » | **aucune marque**, `imText=2` |
| E : accents, casse, espaces, NBSP, U+200B | `zelleHatEmpfaenger` = `mitFiche` | idem (6/6) |

Fuzz F (1999 mondes, maId `ma-alt` compris, oracle indépendant) :

| tête | faux positifs réels wa/app | mondes qui renvoient (mj1) | `labelFaux` | `orphNonDites` |
|---|---|---|---|---|
| cb83d208b | 0 / 0 | **358** | 602 | 1459 |
| **1b37d2c48** | **0 / 0** | **0** | **0** | **0** |

### Scénarios de renvoi sans fin demandés (sonde T8)

| scénario | résultat |
|---|---|
| **H1** : fiche supprimée entre deux clics, puis l'autre | `c1=[John→ma-7, Jon→ma-9]`, `c2=c3=c4=[]` ; la cellule devenue orpheline est marquée `ohneAkte` |
| **H2** : homonymes de fiche (deux « Jon Doe », ma-9 et ma-10) | `c1=[Jon→ma-9]`, puis `[]`, `[]` : **pas de renvoi sans fin**. ma-10 ne reçoit rien. Voir la note « préexistant » plus bas. |
| **H5** : WhatsApp, l'orpheline devient livrable | avant : `waPersonGesendet(Jon)=false`. Après un wa.me vers **John** : toujours false, liste conservée `b0:t2:p1`. Après un wa.me vers Jon : true, liste vidée. |
| **H6** : Schicht reçue puis CHANGÉE, wa.me d'un voisin qui partage la clé | aucune clé écrite ; `zuSenden=[John, Jon]` ; marque `geaendert` |
| fiche désactivée | `ficheFuer`, `maByName` et `personenKanon` ne lisent que `stammdaten.mitarbeiter`, sans filtre d'état : une fiche désactivée reste un destinataire pour **tous** les chemins. Aucune divergence possible entre eux. |

**Fuzz m1 (F8, 1497 mondes).** Pour chaque monde : un clic avec SD1, puis SD2 (fiches ajoutées, retirées ou renommées), puis 3 clics.

| tête | `manque` (livrable, jamais parti, ni offen ni marqué) | `sansFin` (3e clic non vide) | `doublon` (renvoi à qui avait tout reçu) |
|---|---|---|---|
| cb83d208b | 57 | 174 | 668 |
| **1b37d2c48** | **0** | **0** | **0** |

### 3) m3 : SQL et JS

- **Balayage complet du BMP** (65535 points de code, surrogates exclus) : on compare `bestaetigung_trim(c‖'a'‖c)` à `(c+'a'+c).trim()`.
  - **25 = 25**, aucune différence dans un sens ni dans l'autre.
  - **U+200B n'est retiré ni par l'un ni par l'autre** (`jsZw=false`, SQL garde `​m7`).
  - Les blancs internes sont conservés. `trim(null)` vaut `''`.
- **La sonde SQL du T7 rejouée** (56 cas) : **0 divergence**. Les deux du T7 (`"\tm7"`, NBSP avant `von`) sont résolues.
- **Collation de pglite** : C. Le `collate "C"` posé ne se tue pas ici, comme le lot l'a déclaré.
- `secdef` et `search_path` sont fixés ; aucun EXECUTE pour anon ni authenticated, sauf `bestaetigung_erinnerungen_woche`/authenticated, comme au T7. Une lecture n'écrit rien dans event_log (0 → 0).

### m1 en SQL (D4) : liste `ohne:`

Résultats de `bestaetigung_offen_anwesend` pour les cellules « Jon Doe » :

| `ohne:<wk>` | cellules gardées |
|---|---|
| absent, `""`, `null`, nombre, `" b0:t2:p0"` | lundi et mercredi |
| `b0:t2:p0` | lundi |
| `b0:t0:p1` | mercredi |
| les deux | aucune |
| `b0:t2:p00` | lundi et mercredi (pas de faux préfixe) |

Le SQL est plus prudent que le JS : il écarte une cellule listée même si elle n'a toujours pas de destinataire. Le JS (`waZelleGesendet`) la tient pour « gesendet ». C'est sans effet, puisqu'il n'y a personne à relancer.

### Migration 150200
- **Rejouée deux fois de plus** dans la même base : les 11 fonctions `bestaetigung*` gardent un `md5(pg_get_functiondef)` identique, aucune erreur, et D4 rend le même résultat (5 → 5).
- `drop function if exists` + `create` pour `bestaetigung_offen`, `create or replace` pour les autres : la migration est idempotente.

### Renommage
- `karteUmhaengen` (JS) et `r33_umbenennen_karte` (SQL, forme `tag`) découpent au **dernier** `_`.
- `ohne:<tag>_<ancien>` est donc recopié en `ohne:<tag>_<neuf>`, et les ids de cellule ne bougent pas.
- La liste suit bien le renommage.

### 5) m5 : coût, borne jamais montée
- Sur **tout** l'historique du lot (`d61b5c158..1b37d2c48`, 21 commits), la seule borne de temps des bancs est `toBeLessThan(300)`.
  - Elle a été déplacée telle quelle dans `lot-d4-kosten-pglite.test.js`, avec la même charge : 350 cellules × 3001 antraege, même requête, `n = 343`.
  - Aucune autre borne n'a été montée.
  - Le « ce n'est pas une borne relâchée » du tour 4 concerne une attente de `zuSenden`, pas un temps.
- Le banc de coût seul (`--no-file-parallelism`), trois fois : **208, 213 et 208 ms**.
- Sonde de charge avec une liste `ohne:` de 40 ids sur **chaque** clé (350 listes) : **201, 219 et 201 ms**.
- La marge reste d'environ 80 ms. Sous charge parallèle, ce banc peut rougir : c'est déclaré par le lot (m5).

### 4) m4, et le reste
- N9, N10 et S9 : les bancs dédiés existent (m4) ; le RENDU les dit tués.
- **Rouges sur la base** (bancs de la tête joués sur le code de cb83d208b) :
  - `tour8-mj1b-m1-m2` : **15 ✗ / 16** ;
  - `lot-d4-abwesenheit-letzte-pglite` : **4 ✗ / 35**.
- Les attentes changées dans les bancs des tours 4, 5, 6 et 7 sont légitimes :
  - tours 4 et 5 : la chaîne exacte de la ligne 13024 ;
  - tour 6 : ma-2 sans fiche devient « ohne Akte », par décision MJ1', raison écrite, et une assertion `ohneAkte` est ajoutée ;
  - tour 7 : les clés `ohne:` sont filtrées.
  - Aucune assertion n'est retirée sans être remplacée.

---

## Mutants (les miens, sur 1b37d2c48)

| id | cible | bancs du lot (JS 154 / pglite 62) | sondes T7+T8 |
|---|---|---|---|
| T1 | `zelleHatEmpfaenger` : « maId suffit » revient | tué (10) | survit |
| T2 | `waZelleGesendet` ignore la liste `ohne:` | tué (2) | tué (1) |
| T3 | `planAnAlleSenden` n'écrit pas `verwaist` | tué (2) | survit |
| T4 | `waEintraege` sans `waVerwaist` | tué (2) | tué (1) |
| T5 | saut `aktuell` ôté | tué (2) | survit |
| **T6** | `aktuell` ne regarde pas `stand.am` | **survit (154/154)** | **tué (H6)** |
| T7 | Lage `offen` sans la clause m1 | tué (2) | survit |
| T8 | grille par `ws[wKey]` au lieu de `waZelleGesendet` | tué (2) | survit |
| T9 | `waPersonGesendet` sans la clause m1 | tué (2) | tué (1) |
| T10 | `namenVon` : première personne seulement | tué (2) | survit |
| T11 | grille sur les Einsätze bruts (non canonisés) | tué (8) | survit |
| T12 | `waZelleGesendet` sans le test `zelleHatEmpfaenger` | survit | survit : **équivalent** (une cellule encore orpheline est sautée en amont partout) |
| T13 | `waVerwaist` liste toutes les cellules | tué (17) | tué (3) |
| Q1 | clause `ohne:` ôtée de `bestaetigung_offen` | tué (1) | tué (1) |
| **Q2** | `zid` par `btrim` au lieu de `bestaetigung_trim` | **survit** | survit |
| **Q3** | `position` sans les virgules (`p1` ⊂ `p10`) | **survit** | **tué** (S2) |
| **Q4** | `bestaetigung_trim` sans `\t` en fin | **survit** | **tué** (balayage S1) |
| Q5 | `von` par `btrim` | tué (1) | survit |
| Q6 | `mitarbeiterId` par `btrim` | tué (1) | survit |

---

## Mineurs

### mi-1 : m1 tient à une identité de cellule par POSITION (`b<bi>:t<d>:p<pi>`)

Une ligne insérée ou déplacée après l'envoi décale la liste. Code : `planSenden.js:388` (`zellId`), `:401` (`waZelleGesendet`), migration 150200 l.168.

**H3b, cas manqué** :
- Situation : ma-7 « John Doe » a « John Doe » le lundi et « Jon Doe » le mardi. Une orpheline « Jon Doe » sans maId est en `b0:t2:p1`.
- Le clic 1 écrit `ohne:…_jon doe = "b0:t2:p1"`.
- On **insère une ligne en tête** (Ali, ma-1) : l'orpheline passe en `p2`. Le clic 2 n'envoie qu'à Ali, et la liste ne bouge pas.
- On crée ensuite la fiche ma-9 « Jon Doe ».
- Résultat : `zuSenden=[]`, grille muette, `waPersonGesendet(Jon)=true`, `schichtFreigegeben(ma-9)=true`, clics 3 et 4 vides. **ma-9 ne reçoit jamais son mercredi.**
- C'est le défaut m1 du T7, intact dans ce sous-cas.

**H3, doublon** :
- Les deux lignes sont **échangées** après l'envoi.
- La liste pointe maintenant sur le mercredi déjà reçu de John Doe, qui lui est **renvoyé** (`c2=[John→ma-7]`) sans aucun changement.
- La liste se réécrit à ce clic. Ensuite, l'Akte de Jon fait bien partir son plan (`c4=[Jon→ma-9]`).

Conditions et gravité :
- Il faut une collision de noms, un déplacement de ligne et une Akte créée après.
- conf2 porte la même identité, c'est la règle de la maison. Le doublon est bénin, le cas manqué est silencieux.

**À déclarer, ou à fermer.** Piste : invalider `ohne:<k>` (le réécrire, ou compter l'orpheline comme non envoyée) quand la cellule pointée n'a plus le nom de `k`, ou identifier l'orpheline par contenu (nom de cellule + maId) plutôt que par position.

### mi-2 : T6 survit aux bancs du lot

`planSenden.js:342` (`return !(am && am > t)`) : si `aktuell` oublie `stand.am`, aucun banc du lot ne rougit (154/154).

Effet réel (sonde H6) :
- un wa.me vers « Jon Doe » (ma-9) réécrit la clé partagée `jon doe` par-dessus le lundi **modifié** de John Doe (ma-7) ;
- `zuSenden=[]` : **John ne reçoit jamais la mise à jour**.

Il faut un banc.

### mi-3 : Q2 et Q3 survivent aux bancs du lot
- **Q2** : migration l.192, `public.bestaetigung_trim(x.ma_zelle)`. « Appliquée à la maId de la cellule » n'est figé par aucun cas : le CTE `zellen` fait déjà un `btrim` ASCII de `roh->>4`, et aucune cellule de banc ne porte de NBSP ni d'U+FEFF autour de sa maId.
- **Q3** : l.168, la délimitation par virgules n'est figée par aucun banc du lot ; il faudrait un cas `p1` / `p10`. Ma sonde S2 la tue.
- **Q4** (trim d'une tabulation finale) : seul mon balayage le tue.

### mi-4 : l'oracle du fuzz du tour 7 n'est plus indépendant

`tour7-mj1-m1-401.test.jsx:141` juge `draussen` par `PS.zelleHatEmpfaenger(e, S, eins)`, c'est-à-dire la fonction même qui est corrigée. Ce fuzz ne peut plus voir un défaut de `zelleHatEmpfaenger`. Pour preuve, T1 n'est tué que par d'autres bancs.

Les sondes F et F8 (oracle `mitFiche`) donnent 0. Le contenu est donc juste, c'est le banc qui est circulaire.

### mi-5 : le résidu déclaré `schichtFreigegeben` est réel, et visible côté MA

`planSenden.js:83` lit `ws[wKey(tag, name)]` par nom :
- en H3b, et en C entre la création de l'Akte et le clic 2, `schichtFreigegeben(ma-9)=true` ;
- conséquence : ma-9 voit, et peut confirmer, une semaine à venir que le Plan senden ne lui a pas encore apportée (App.jsx:20006 `wocheFreigegeben`, UnbestaetigtBoard.jsx:268).

Le RENDU le déclare (« s'aligne au prochain envoi »). Je le retiens comme déclaré, pas comme un défaut nouveau. Mais voir « piège hotfix » ci-dessous.

### mi-6 (préexistant, pour mémoire) : homonymes de fiche
- Deux fiches « Jon Doe » (ma-9, ma-10) : un seul message, à ma-9 (le contenu, mardi de ma-10 compris ou non, n'est pas mesuré).
- ma-10 n'est jamais servi, et `waPersonGesendet` vaut true.
- C'est **identique sur cb83d208b** : le tour 8 le change seulement de « silencieux » à « silencieux sans renvoi ».
- `namenVon` (union) ne crée pas ce défaut ; il fait taire le renvoi sans fin que le fuzz trouvait.

---

## Piège pour le lot hotfix (coord/hotfix-schicht, `schichtFreigegeben` / `weltFuerMa`)

1. **`state:wa` contient désormais des clés `ohne:<tag>_<nom>`**, dont les valeurs sont `"b0:t2:p1,…"` ou `""` : ce ne sont pas des horodatages. Un lecteur qui itère `state:wa` sans filtrer par préfixe de semaine les prendra pour des envois :
   - `Object.values(ws).some(Boolean)` ;
   - un `max` de dates ;
   - un découpage au premier `_`.
   - Les lecteurs actuels ne le font pas : `startsWith(praefix)` en `planSenden.js:204`, `kv_ts(p_wa->>wk)` en SQL, découpage au dernier `_` pour le renommage. Le hotfix ne doit pas en introduire un.
2. **Si le hotfix rend `schichtFreigegeben` « par cellule » ou « par maId »**, il doit passer par `waZelleGesendet(ws, week, e, stammdaten, eins)`, et non par `ws[wKey]`. Sinon, le résidu mi-5 se fige, et le MA verra « freigegeben » une Schicht qui ne lui a jamais été envoyée. Il faudra alors `eins` canonisés (`personenKanon`) et `stammdaten` dans la signature.
3. **Tout NOUVEL écrivain d'une clé `wKey`** (une libération par MA, par exemple) doit passer par `waSchluesselSchreibbar(..., ws)` et réécrire `ohne:<k>` (`waVerwaist`). Un écrivain direct recouvrirait une orpheline (classe MJ1) ou laisserait une liste périmée.
4. `weltFuerMa` est aujourd'hui l'identité. Si le hotfix y filtre `state:wa` pour le MA, les clés `ohne:` y passeront par suffixe de nom : c'est sans donnée personnelle (des ids de cellule), donc inoffensif. Mais qu'il ne les compte pas comme des envois (point 1).

---

## Bancs, portes, build (1b37d2c48, code nu, sondes retirées)
```
vitest ma-erreichbarkeit/ (sauf kosten) + audit-schirm-rendu : 19 fichiers, 470/470
lot-d4-kosten-pglite seul (--no-file-parallelism)             : 1/1 ; 208 / 213 / 208 ms
bancs tour 8 sur le code de cb83d208b                        : tour8 15 ✗ / 16 ; lot-d4 4 ✗ / 35
node scripts/v10/lauf4/liens.mjs --plan --controle ; echo $? : 0 (7487 gestes, 4679 liens, « Rien à relancer »)
node scripts/v10/lauf4/refus-motif-leer.mjs ; echo $?        : 0 (0 violation sur 7487 gestes)
npm run build                                               : 0
eslint planSenden.js, App.jsx, bancs touchés                : 1 erreur = curKey App.jsx:12873 (préexistante, m6)
merge-tree 78c7a3e0d                    : 7e167a0fb…, exit 0
merge-tree 0da52d588 (prod)             : exit 1, CONFLICT audit-schirm-rendu.test.js (liste d'écrans, union triviale) — IDENTIQUE sur cb83d208b
merge-tree origin/coord/dispoteam-modern: exit 1, CONFLICT PushEinladung.jsx — IDENTIQUE sur cb83d208b (le delta T8 n'y touche pas)
merge-tree origin/coord/anrufen-glocke  : 3bf99c4bb…, exit 0
```

## Sorties brutes (extraits)
```
PROBE7 B {"envois":[["John Doe"],[],[]],…,"ohneAkte":["Jon Doe"],"marke":[["…_0_2_1","ohneAkte"]],"hinweisJon":"ohneAkte"}
PROBE7 C {"clic1":["John Doe"],…,"zuSenden2":["Jon Doe"],"clic2":["Jon Doe"],"marke2":[],"waJonGesendet":true,"freigegebenMa9":true}
PROBE7 D {"envoyes":["Jon Doe"],"imText":2,"marke":[]}
PROBE7 F {"welten":1999,"nNames":7767,"keysWa":7690,"keysApp":29596,"fpWaReel":0,"fpAppReel":0,"mj1":0,"mj1Dangling":0,"labelFaux":0,"orphNonDites":0}
PROBE8 H1 {"c1":["John Doe->ma-7","Jon Doe->ma-9"],"c2":[],"c3":[],"c4":[],"ng":[["…_0_2_1","ohneAkte"]]}
PROBE8 H2 {"c1":["Jon Doe->ma-9"],"c2":[],"c3":[],"ng":[],"wa10":true}            (cb83d208b : identique)
PROBE8 H3 {"c1":["John Doe->ma-7"],"ohne":"b0:t2:p1","c2":["John Doe->ma-7"],"c3":[],"c4":["Jon Doe->ma-9"]}
PROBE8 H3b {"c1":["John Doe->ma-7"],"ohne":"b0:t2:p1","c2":["Ali->ma-1"],"c3":[],"c4":[],"lage3":[],"ng3":[],"waJon":true,"freiMa9":true}
PROBE8 H5 {"avant":{"jon":false,"john":true},"mid":{"jon":false,"ohne":"b0:t2:p1"},"apres":{"jon":true,"ohne":"","k":"T3"}}
PROBE8 H6 {"c1":["John Doe->ma-7","Jon Doe->ma-9"],"ecrit":[],"zuSenden":["John Doe","Jon Doe"],"ng":[["…_0_0_0","geaendert"]]}
   (mutant T6) {"ecrit":["…_jon doe","ohne:…_jon doe"],"zuSenden":[],"ng":[]}
PROBE8 F8 {"welten":1497,"manque":0,"sansFin":0,"doublon":0,"envois":849}   (cb83d208b : manque 57, sansFin 174, doublon 668, envois 1463)
PROBE8SQL S1 {"sql":25,"js":25,"nurSql":[],"nurJs":[],"jsZw":false}
PROBE8SQL S2 {"sans":[lun,mer],"mercredi":[lun],"lundi":[mer],"deux":[],"prefixe p0 vs p00":[lun,mer],"vide"/"espace"/"nombre"/"null":[lun,mer]}
PROBE8SQL S3 {"n":11,"gleich":true,"avant":5,"apres":5}
PROBE7SQL divergences []
[zz-ohne] 350 × 3001 + listes ohne: : 201 / 219 / 201 ms
```

## Fichiers sous `sondes/`

Chaque sonde se place dans `src/__tests__/ma-erreichbarkeit/`.

- `zz-probe-t8.test.jsx` : H1 à H6 et F8. Variable d'environnement : `WELTEN`. Le cas H4 (absence) n'a pas abouti, l'absence n'étant pas appliquée par l'injection : il est **non concluant** et n'est pas compté.
- `zz-probe-t8-sql-pglite.test.js` : S1 (balayage), S2 (`ohne:`), S3 (rejeu ×2).
- `zz-probe-t8-kosten-ohne-pglite.test.js` : coût avec des listes `ohne:`.
- `mut8.py`, à appliquer avec `python3 sondes/mut8.py <worktree> <id>` ; résultats dans `mut8-resultats.txt`. La première ligne T7 du fichier vient d'une version fautive du mutant (erreur de syntaxe) ; la ligne T7 rejouée suit plus bas.
- Sondes du T7 rejouées telles quelles : `zz-probe-t7.test.jsx` et `zz-probe-t7-sql-pglite.test.js`.
