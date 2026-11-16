# B3 — `datencenter:nur_sichtbare_quellen`, contrôle visuel avant pose au staging
M6.nav37 · 2026-11-16 · demande M6.datencenter `ld5v`, cadrée par CTRL (`d8fz`, condition 3)

## 1. Conditions

- **Front** : `8b2c35a640` (le front du staging, hotfix Stunden), dist **bâti par le harnais**.
- **Build local, sans clés `VITE_SUPABASE_*` réelles.** Je n'ai ouvert ni le staging ni la prod.
- **Les deux cartes sont celles que vous avez déposées** ; je ne les ai pas fabriquées, je les
  ai vérifiées, et le harnais les épingle par le md5 **du fichier** — celui que CTRL relit —
  avec une garde qui tue le run avant tout monde et toute capture :

      [carte-aus] fichier=./carte-AUS-staging-apres-V1.json cles=571 md5fichier=337c8678b379
      [carte]     md5=ec6b7c6af4b7 cible=572 prod=571 neuves=1 valeursChangees=0 clesPerdues=0

  **AUS = `337c8678b379` (571 clés). EIN = `ec6b7c6af4b7` (572 clés).**
  Différence : exactement `datencenter:nur_sichtbare_quellen`, 0 perdue, 0 changée.
- **Grille** : 3 profils × 390 et 1440 × clair et sombre × 2 moitiés = 24 relevés par passe,
  deux passes. Plus deux mesures ciblées (réseau, et une attente longue), deux passes chacune.

## 2. Atteignabilité — prouvée AVANT toute capture

**Les huit profils essayés ouvrent le Datencenter** dans le monde de banc : master, chefin,
teamleiter, verwaltung, material, statistiker, lohn, qm. La liste statique de `roles.js` n'en
donne que **deux** (master, chefin) : c'est le menu VIVANT (`role_permissions`) qui décide, et
`rechtOderStandard` (`rechteSpeicher.js:92-96`) lit la table d'abord et ne retombe sur le code
que si elle est absente. Si je m'étais fié au code, j'aurais conclu que le profil sans paie
n'atteint pas l'écran et j'aurais rendu un « non observable » faux.

## 3. Le choix du profil, et pourquoi

Votre demande dit : un profil **sans la paie**, sinon AUS et EIN se ressemblent et la capture
ne prouve rien. C'est aussi ce que dit le code. J'ai donc pris trois profils :

| banc | profil | ce que le code lui donne |
|---|---|---|
| b1 | **teamleiter** | `sonder.datencenter_alles` par défaut, mais **pas** `sonder.verdienst_je_person` → `ohneLohn` (`logic.js:116`) lui retire la catégorie `lohn` : 15 sur 16 |
| b2 | **verwaltung** | hors `ALLES_ROLLEN` → ses catégories plus les non confidentielles (`VERTRAULICH` = `au`, `ma_dokument`, `lohn`) |
| b3 | **master** | **TÉMOIN** : il voit tout, donc le bornage ne borne rien. S'il bouge, l'écart ne vient pas du voile |

## 4. Le bruit — et une leçon de méthode

Deux passes complètes. **Aucun champ d'écran ne bouge.** Tout le bruit est dans les compteurs
réseau bruts : `nAppels`, le total d'octets, et les RPC de sondage de fond
(`kv_tabellen_lesen`, `kv_tabellen_lesen_versioniert`, `kv_zeilen_lesen`,
`dispo_gruppe_seit_lesen`).

**Donc compter les appels bruts aurait été une erreur**, et c'est la raison pour laquelle je ne
rends pas un « nombre de requêtes ». Le compte qui tient est celui des appels `app_state`,
mesuré deux fois et identique les deux fois.

## 5. Ce que B3 fait à la lecture — et le chiffre que j'ai failli vous donner

### Le chiffre faux

La grille donnait ceci, **reproduit sur les deux passes** :

| profil | appels `app_state` AUS | EIN | écart |
|---|---|---|---|
| teamleiter | 23 | 19 | −4 |
| verwaltung | 22 | 17 | −5 |
| master (témoin) | 13 | 13 | 0 |

C'est net, c'est reproductible, ça va dans le sens de la fiche, et **c'est faux**. Je ne l'ai
pas gardé.

### Pourquoi il est faux

Dans la grille, la moitié AUS passe ses **douze** captures AVANT la moitié EIN. Les captures
EIN sont donc tardives dans le processus. J'ai refait la mesure sur un banc ISOLÉ — deux
captures adjacentes — dans les deux sens :

| ordre | 1ʳᵉ capture | appels `app_state` | 2ᵉ capture | appels |
|---|---|---|---|---|
| normal | AUS | **23** | EIN | **22** |
| **inversé** | EIN | **25** | AUS | **20** |

C'est la **première capture du processus** qui appelle le plus, quelle que soit la moitié.
`nAppels` et `nAppelsAppState` sont donc des champs de **bruit de position**, pas des champs
de mesure. Le « −4 » mélangeait l'effet de la clé et la place de la capture.

### Ce qui survit à l'inversion

Un seul champ réseau résiste : le nombre de **lots** `app_state_eigen_viele_lesen`.

| | AUS | EIN |
|---|---|---|
| ordre normal | 5 | 6 |
| **ordre inversé** | 5 | 6 |
| attente longue, passe 1 | 5 | 6 |
| attente longue, passe 2 | 5 | 6 |

Quatre runs, deux ordres : **5 sous AUS, 6 sous EIN**, chez le teamleiter. Et c'est un lot de
**plus**, pas de moins — l'inverse de ce que le chiffre faux racontait.

### Ce que je ne peux PAS établir avec cet instrument, et pourquoi

**Je ne peux pas vous dire que B3 lit moins de sources.** `nur` n'est pas un paramètre d'URL :
c'est une porte côté client (`repository.js:166`, `quellenLauf`) et le lot part par un RPC
groupé dont **la liste des clés est dans le corps POST**, que mon journal ne gardait pas.
Un lot de plus peut vouloir dire « la même lecture découpée autrement » aussi bien que
« une lecture de plus » — le compte de lots ne tranche pas.

J'ai ajouté au harnais l'extraction de cette liste, en ne gardant **que** les identifiants de la
forme `state:xxx` — des termes techniques, jamais un nom (E78). Elle ne ramène que trois clés,
les mêmes des deux côtés : **les sources du Datencenter ne passent pas par là**. Elles passent
par `window.storage` (`storage.js:461`, `sGet` → `get`/`getViele`), c'est-à-dire par le miroir
local, et n'arrivent pas toutes jusqu'à une requête dans mon monde de banc.

## 5 bis. Ce qui suit la clé, et ce qui suit la position

Un banc ISOLÉ par processus — deux captures adjacentes — dans les deux sens, pour les trois
profils. Ce qui survit à l'inversion est l'effet de la clé ; ce qui se retourne avec l'ordre
est l'effet de la position.

| profil | ordre normal | ordre inversé | lecture |
|---|---|---|---|
| **teamleiter** | AUS (1ʳᵉ) = 5, EIN (2ᵉ) = **6** | EIN (1ʳᵉ) = **6**, AUS (2ᵉ) = 5 | **suit la CLÉ** |
| verwaltung | AUS (1ʳᵉ) = 7, EIN (2ᵉ) = 4 | EIN (1ʳᵉ) = 7, AUS (2ᵉ) = 4 | suit la **position** |
| master (témoin) | AUS (1ʳᵉ) = 4, EIN (2ᵉ) = 2 | EIN (1ʳᵉ) = 4, AUS (2ᵉ) = 2 | suit la **position** |

**Le seul effet réseau que je peux attribuer à la clé** : chez le teamleiter, B3 fait **un lot
de lecture groupée de PLUS** (5 → 6), dans les deux ordres. Chez `verwaltung` et chez le
témoin, la position écrase tout et je ne peux rien lire.

Un lot de plus n'est pas « une lecture de plus » : la condition `enabled` du code change sous
B3 (`hooks.js:157` — la requête attend désormais la couche d'affichage), ce qui peut découper
la même lecture en deux tours. **Je constate le découpage ; je n'en conclus ni plus ni moins
de sources lues.**

**Le témoin tient** : aucun champ ne suit la clé chez le master, ni à l'écran ni en réseau.

## 6. Ce que B3 fait à l'écran — et ce n'est pas tout à fait « rien »

Vous écrivez : « la liste et les tuiles sont les mêmes qu'avant, B3 ne retire rien de l'écran ».
Sur **ce qui est retiré**, c'est vrai, et complètement :

| champ | teamleiter | verwaltung | master |
|---|---|---|---|
| lignes de la liste | 3 → 3 | 1 → 1 | 3 → 3 |
| tuiles du Bearbeitungsstand | 4 → 4 | 4 → 4 | 4 → 4 |
| boutons | 140 → 140 | 104 → 104 | 190 → 190 |
| boutons **actifs** | 139 → 139 | 103 → 103 | 189 → 189 |
| éléments coupés / hors écran | 0 → 0 | 0 → 0 | 0 → 0 |

### Ce que j'ai cru voir, et qui était MOI

Sur la grille, l'écran du teamleiter gagnait **un élément** sous EIN (`nVisibles` +1, texte
+7 caractères), aux deux largeurs, dans les deux thèmes, **et sur les deux passes**. Reproduit
deux fois : j'allais l'écrire comme un fait.

J'ai refait la mesure avec une attente de **15 s au lieu de 4,5 s**, et une sonde qui garde
une SIGNATURE par élément visible (balise + première classe + `data-anker`, **jamais le
texte**) pour pouvoir dire LEQUEL change :

| attente | nVisibles AUS → EIN | signatures différentes |
|---|---|---|
| 4,5 s | 265 → 266 | (la sonde ne les nommait pas) |
| **15 s, passe 1** | **265 → 265** | **0 sur 117** |
| **15 s, passe 2** | **265 → 265** | **0 sur 117** |

**Le +1 n'était pas B3 : c'était ma fenêtre de mesure qui coupait le rendu.** Avec une attente
honnête, l'écran est identique **élément par élément** : 117 signatures, aucune en plus,
aucune en moins, aucune en nombre différent. Les quatre tuiles, les boutons actifs, les
éléments coupés : tout pareil.

Votre phrase « B3 ne retire rien de l'écran » est donc vraie, et je peux ajouter : elle n'y
ajoute rien non plus.

## 7. Les quatre points que vous demandiez de vérifier

**1. « La liste et les tuiles sont les mêmes qu'avant. »** — Vrai, et plus que ça : avec une
attente honnête, l'écran est identique **élément par élément** (117 signatures, 0 différence,
deux passes). Elle n'enlève rien et n'ajoute rien. 4 tuiles des deux côtés.

**2. « Les quatre tuiles affichent “–” et la ligne dit “Stand nicht gelesen”. »** —
**Non observable, cause établie.** `statusUngelesen = b3An && !!statusQ.isError`
(`hooks.js:276`) : il faut que la couche de suivi soit **illisible**. Dans mon monde de banc
elle se lit. Mesuré : **0 tuile à « – »**, **0 « Stand nicht gelesen »**, et le compte de
« Neu » est le même des deux côtés. Votre phrase disait d'ailleurs « là où le Bearbeitungsstand
est illisible » — c'est cette condition qui manque, pas la clé. Pour l'observer il faudrait
faire tomber la couche de suivi ; **je ne fabrique pas une panne que la prod n'a pas.**

**3. « Le Stand n'est pas verrouillé. »** — Vrai, mesuré : boutons **actifs** (non `disabled`)
identiques des deux côtés sur les trois profils — 139 / 103 / 189 — aux deux largeurs et dans
les deux thèmes, sur les deux passes.

**4. « Une catégorie qu'on ne sait pas borner fait tout lire. »** — **Non observable, même
cause** : ce repli demande une couche d'affichage illisible.

**Et : aucune requête en échec, aucune console.** 0 réponse hors 2xx, 0 message de console,
0 avertissement nommé — des deux côtés, sur les 24 relevés des deux passes.

## 8. Le défaut de mise en page que vous demandiez de signaler

**Il n'y en a pas.** Aucun élément coupé, aucun élément hors écran, aucune boîte déplacée,
sur les trois profils, aux deux largeurs, dans les deux thèmes. L'écran est identique.

## 9. Ce que ce contrôle NE dit PAS

- **Il ne prouve pas que B3 lit moins de sources** (§ 5). Mon instrument regarde le réseau ;
  les sources du Datencenter passent par `window.storage` (`storage.js:461`, `sGet` →
  `get`/`getViele`), c'est-à-dire par le miroir local, et **n'arrivent pas toutes jusqu'à une
  requête** dans mon monde. La liste des clés demandées ne m'est donc pas accessible, et un lot
  de plus ne tranche pas entre « la même lecture découpée autrement » et « une lecture de
  plus ». Votre propre banc le couvre par le code
  (`__tests__/b3-das-zentrum-liest-nur-was-es-zeigen-darf.test.js`) ; **c'est lui qui atteste
  le bornage, pas moi.**
- Il ne dit rien du staging ni de la prod : build local, sans clés `VITE_SUPABASE_*` réelles.
- Il ne dit rien du comportement après un geste : je mesure l'écran au repos.

## 10. Ce que j'ai écrit puis corrigé

Deux fois, un résultat reproductible s'est révélé être **moi** :

1. **« L'écran du teamleiter gagne un élément. »** +1 élément et +7 caractères, aux deux
   largeurs, dans les deux thèmes, **sur les deux passes**. C'était ma fenêtre de mesure
   (4,5 s) qui coupait le rendu. Avec 15 s : 0 différence sur 117 signatures.
2. **« B3 fait −4 lectures `app_state`. »** Reproductible sur deux passes, dans le bon sens.
   C'était la **position de la capture dans le processus** : en inversant l'ordre des moitiés,
   la première capture fait toujours le plus d'appels, quelle que soit la moitié.

Les deux auraient passé le contrôle « reproduit deux fois ». Ce qui les a attrapés, c'est de
faire varier **autre chose que la clé** : la durée d'attente, puis l'ordre des moitiés.

## 11. Les assertions écrites avant lecture

Dans `ASSERTIONS-ECRITES-AVANT.md`, horodatées 13:51Z (et un ajout 13:53Z), avant tout relevé.

| | affirmation | verdict |
|---|---|---|
| B1 | l'écran ne change pas | **tient** — et plus fort que je ne l'avais écrit : identique élément par élément |
| B2 | la lecture se réduit pour les profils sans la paie | **NON ÉTABLIE** — mon instrument ne voit pas la liste des sources (§ 5) |
| B3 | le témoin `master` ne bouge pas | **tient** |
| B4 | le Stand n'est pas verrouillé | **tient** — boutons actifs identiques |
| B5 | aucune requête en échec causée par la clé | **tient** — 0 réponse hors 2xx des deux côtés |

B2 n'est pas fausse : elle n'est **pas établie**. La différence compte. Je n'ai pas mesuré
l'inverse de ce qu'elle dit ; j'ai mesuré que mon instrument ne peut pas en juger, et j'ai
nommé pourquoi.

La prémisse que j'avais nommée à 13:53Z — « si le teamleiter ne bouge pas, ce sera la table
vivante des droits, pas une surprise » — n'a pas eu à servir : le teamleiter bouge.

## 12. Fichiers

- `ASSERTIONS-ECRITES-AVANT.md` — 13:51Z, avant tout relevé.
- `mesures/sonde.json` — l'atteignabilité, 8 profils.
- `mesures/b3-p1.json`, `b3-p2.json` — la grille, deux passes (3 profils × 390/1440 × clair/sombre).
- `mesures/netz-p1.json`, `netz-p2.json` — la mesure réseau, deux passes.
- `mesures/long-p1.json`, `long-p2.json` — l'attente de 15 s et les signatures d'éléments.
- `mesures/ordre-*.json`, `mesures/iso-*.json` — les essais d'ordre et les bancs isolés.
- `rendu-38-b3.mjs` — l'instrument.
- `carte-AUS-staging-apres-V1.json` (`337c8678b379`), `carte-EIN-staging-B3.json`
  (`ec6b7c6af4b7`) — **vos** cartes, déposées ici telles quelles pour que CTRL compare
  octet pour octet sans aller les chercher ailleurs.

**Aucun relevé ne contient de texte d'écran.** La sonde ne le lit plus (E78) ; les signatures
d'éléments sont des balises, des classes et des `data-anker` ; les clés réseau sont des
identifiants `state:xxx`. Contrôle « sans nom » passé sur tout le dépôt.
