# PORTE 3 · deux pièces préparées avant les passes (M3, 13.10)

Mesures faites en lecture seule, sans navigateur. Elles accompagnent
[BRIEF-PORTE-3-CLOUD.md](BRIEF-PORTE-3-CLOUD.md).

---

## 0. D'abord un recompte : cinq des 42 sont DÉJÀ mesurées, et elles tiennent

Je les ai trouvées en faisant tourner mon juge sur le fichier, et j'ai d'abord
cru à cinq fausses preuves. Non : ce sont les **cinq lectures de
`p3-lectures-cloud`** du 13.10, entrées par le train 4 (`4a89e62de`), chacune
avec un dossier `beweis` complet — `quand`, `fenetre`, `arbre_joue`,
`socle_reference`, `rapport`, `monde`, `forme`, `ancre_trouvee`, `pas`. Les neuf
clés sur les cinq.

**Vérifiées une par une contre le registre**, ce qui est mon travail :

| écran | forme | ancre trouvée | au registre ? |
|---|---|---|---|
| `datencenter-nachweis-paket` | `OUVERTE_A_L_ARRIVEE` | `datencenter.nachweis-paket` | **oui** |
| `datencenter-zu-klaeren` | `OUVERT_PAR_NAVIGATION` | `datencenter.situationen` | **oui** |
| `datencenter-fiche` | `OUVERT_PAR_LE_PAS` | `datencenter.fiche` | **oui** |
| `nk-register` | `OUVERT_PAR_NAVIGATION` | `nk.schirm` | **oui** |
| `assistent-befehl` | `OUVERT_PAR_LE_PAS` | `assistent.befehl` | **oui** |

**Rien à remonter sur ces cinq.** Donc les passes ont **37** mesures à faire, pas
42 — et `assistent-befehl` est prouvé **sans que `assistent.befehl.ja` ait été
cliqué**, ce que son dossier dit en clair.

**Et mon juge avait un défaut, que ces cinq lignes ont révélé** : il ne
connaissait que la forme de dossier que mon vérificateur écrit (`preuve[]`,
`forme`) et pas celle-ci (`beweis{}`). Il classait donc cinq preuves
irréprochables en « forme inconnue ». Un juge qui ne connaît qu'un format de
dossier condamne l'autre. Corrigé : les deux sont recevables.

---

## 1. Le « désaccord » du registre sur `bilanz` : il n'y en a pas, et mon alerte était fausse

J'avais signalé que le registre nomme `BilanzSchirm.jsx` alors que la Lage monte
`BilanzWoche`. **Les deux hypothèses proposées sont fausses** : le registre ne se
trompe pas de composant, et ce ne sont pas deux composants concurrents.

**La mesure** : `BilanzWoche` **monte** `BilanzSchirm`.

| étage | où | ancre | condition |
|---|---|---|---|
| l'emplacement dans la Lage | le div `data-anker="lage.bilanz-tor"`, unique dans `App.jsx` | `lage.bilanz-tor` | `bilanzSichtbar = aufLage && BILANZ_PROFILE.includes(drole)`, unique dans `App.jsx` |
| l'hôte du panneau | `BilanzWoche.jsx:38` | `bilanz.tor` (+ `bilanz.wochen`, `bilanz.woche`, `bilanz.wochen-leer`, `bilanz.wochen-ungelesen`) | rendu avec l'emplacement |
| le panneau lui-même | `BilanzWoche.jsx:55` → `BilanzSchirm.jsx` | `bilanz`, `bilanz-ungelesen`, `bilanz-liste`, `bilanz-zahl`, `bilanz-stumm`, `bilanz-eintrag` | **sans condition** : `<BilanzSchirm bilanz={bilanz} />` est le **frère** du bloc conditionnel, pas dedans |

**Verdict : le registre a raison, et ses ancres sont les MEILLEURES.** Elles
n'apparaissent que si **toute la chaîne des trois** a rendu, là où `bilanz.tor`
ne dirait que « l'hôte du panneau est là ». Mon « deux ancres à ne pas
confondre » restait juste — `lage.bilanz-tor` est l'emplacement, `bilanz.tor` la
section — mais j'en tirais un désaccord qui n'existe pas.

L'en-tête de `BilanzWoche.jsx` raconte d'où venait ma confusion : « BilanzSchirm
était écrit et testé, et monté par **son seul banc**. Il vit maintenant dans la
Lage de l'Administrator, de la Geschäftsführung, du Teamleiter et du
Qualitätsmanagement. » Le registre a été écrit quand ce montage était neuf.

**Le seul risque réel est le PROFIL**, et il est nommé : `BILANZ_PROFILE` vaut
`master`, `chefin`, `teamleiter`, `qm` (`bilanzRepository.js:29`). **Sous
`einsatzleiter`, rien ne se monte** — et un échec y serait dû au profil, pas à la
porte. Le brief envoie bien `bilanz-listen` dans la passe `master`.

Mon juge portait un contrôle `DESACCORD_DU_REGISTRE_BILANZ` qui aurait fait
remonter une fausse alerte : remplacé par un contrôle qui renvoie au **profil**.

---

## 2. Les trois `candidate_navigation` : deux sont tranchées, une seule reste

**Deux sont tranchées par la mesure du 13.10, et l'une me corrige** :

- `datencenter-zu-klaeren` → **promue** : `OUVERT_PAR_NAVIGATION`, ancre
  `datencenter.situationen`, qui est bien au registre. La condition « l'arrivée
  porte l'ancre » est donc vérifiée, sur une mesure et non sur un critère élargi.
- `datencenter-fiche` → **ce n'était pas une navigation** : `OUVERT_PAR_LE_PAS`,
  ancre `datencenter.fiche`. Mon classement « candidate navigation » venait du
  trajet `/datencenter → /datencenter/dc-dok-1rnzs68` relevé le 12.10 ; la mesure
  dit que le panneau s'ouvre par le pas. Je me trompais sur la forme.

**Reste `datencenter-blicke-suche`, et sa chaîne est à corriger AVANT la passe**,
pas son verdict après. Son arrivée du 12.10 était `/unterkunft` — **un autre
écran** — avec l'ancre générique `schale-suche`.

Les cinq ancres de preuve du registre, et ce que chacune vaut :

| ancre | où | ce qu'elle vaut |
|---|---|---|
| `datencenter.blicke` | `DatencenterView.jsx:400` | ⚠ **inutilisable** : c'est le `role="tablist"` qui **porte** les onglets, donc présente **dès l'arrivée** |
| `datencenter.suche.volltext` | `DatencenterView.jsx:466` | ⚠ **inutilisable comme preuve** : c'est le **bouton** lui-même, rendu avec l'écran |
| **`datencenter.suche.stand`** | `DatencenterView.jsx:484` | ✔ **la bonne** : derrière `{volltext && …}`, elle **naît du geste** |
| `datencenter.suche.gruende` | `DatencenterView.jsx:594` | ✔ plus profonde, dans les résultats |
| `datencenter.suche.text-lesen` | — | à mesurer |

**Donc la chaîne à jouer n'est pas celle du registre.** Le registre donne
`datencenter.blick.dokumente`, qui est un **onglet de sélection de regard**
(`<BlickTab b="dokumente" …>`, ligne 404) : il change de vue, il n'ouvre pas la
recherche. La chaîne mesurée est :

> arriver sur `datencenter` → cliquer **`datencenter.suche.volltext`** (un pur
> bascule, `setVolltext((v) => !v)`, qui n'écrit rien) → **`datencenter.suche.stand`
> apparaît**.

Forme attendue : `OUVERT_PAR_LE_PAS`. Et si la passe accepte `datencenter.blicke`
comme preuve, elle rendra un `OUVERTE_A_L_ARRIVEE` **qui ne prouve rien du
volet** — c'est le piège exact de cet écran.

---

## 3. Un relevé qui vaut pour les 42 : cinq écrans où le test par fichier ne discrimine pas

Pour savoir si une ancre de preuve est « déjà là à l'arrivée », j'ai comparé le
fichier du **panneau** à celui de l'**hôte**. Sur les 42, les ancres de preuve
vivent toutes chez le panneau — mais **pour cinq écrans le panneau et l'hôte sont
le MÊME fichier**, et là ce test ne peut rien départager :

| écran | fichier commun | 1re ancre de preuve |
|---|---|---|
| `wochenplan-zelle-zusatz` | `src/legacy/App.jsx` | `wochenplan.zelle.zusatz.leer` |
| `wochenplan-material` | `src/legacy/App.jsx` | `wochenplan.material.zeile` |
| `stammdaten-kombinationen` | `src/legacy/App.jsx` | `stammdaten.kombinationen.zeile` |
| `nav-favoriten` | `src/legacy/App.jsx` | `menue-favoriten` |
| `datencenter-blicke-suche` | `DatencenterView.jsx` | `datencenter.blicke` ⚠ (voir §2) |

Pour ces cinq, **lire la condition de montage dans le code avant d'accepter la
preuve** : une ancre présente à l'arrivée donne un `OUVERTE_A_L_ARRIVEE` qui peut
être vrai (le panneau est monté d'office) ou creux (c'est un conteneur de la
coque). Les quatre premiers portent un suffixe qui promet du conditionnel
(`.leer`, `.zeile`) — à vérifier, pas à supposer. Le cinquième est déjà mesuré :
il est creux.

---

## 4. Les quatre écrans restants où panneau et hôte sont le même fichier

Mesuré dans le code, condition par condition. **Les quatre ancres de preuve
sont présentes à l'arrivée : aucune ne naît d'un geste.**

| écran | ancre de preuve | la condition, lue dans le code | ce que la passe doit attendre |
|---|---|---|---|
| `wochenplan-zelle-zusatz` | `wochenplan.zelle.zusatz.leer` | `{zz.leer ? <span …>}` (`App.jsx:10085`), dans la bande `wochenplan.zelle.zusatz` (`:10083`) d'une **cellule du Kasten** | à l'arrivée, et **seulement quand le Zusatz est VIDE** |
| `wochenplan-material` | `wochenplan.material.zeile` | `<tr>` de `rows.map` (`:10765`), dans le conteneur `wochenplan.material` rendu **si `rows.length`** (`:10749`) | à l'arrivée, **s'il existe une ligne de matériel ce jour-là** |
| `stammdaten-kombinationen` | `stammdaten.kombinationen.zeile` | `<tr>` par combinaison (`:18807`) ; le conteneur `stammdaten.kombinationen` (`:18787`) est rendu **sans aucune condition** | à l'arrivée, **s'il existe au moins une combinaison** |
| `nav-favoriten` | `menue-favoriten` | `{merk.favoriten.length>0 && …}` (`:5246`) — « sans favori, le groupe n'existe pas » | à l'arrivée, **si le profil a au moins un favori** |

### Mais « creuse » ne veut pas dire la même chose que pour le cinquième

La distinction décide du verdict, donc elle compte.

- `datencenter.blicke` était un conteneur **de la coque de l'hôte** (le
  `role="tablist"` qui *porte* les onglets) : l'accepter aurait prouvé que
  **l'écran a rendu**, et rien du volet. Preuve vraiment creuse.
- Ces quatre sont des morceaux **du panneau lui-même**, conditionnés aux
  **données**. `OUVERTE_A_L_ARRIVEE` y est donc un verdict **vrai** — le panneau
  est bien monté sans geste, c'est sa nature.

**Le risque est l'inverse de celui du cinquième : une fausse ABSENTE.** Sur un
monde vide, l'ancre manque, et lire cela comme un défaut serait un faux. C'est
`PAS_ENCORE_NEE` — ou plus exactement « la base ne porte pas ce qu'il faut
montrer », la famille des quatre cas « D » qui ne manquent pas d'une voie mais
d'une base. **Donc : avant de conclure quoi que ce soit sur ces quatre, dire si
la donnée était là.**

Et `wochenplan-zelle-zusatz` est un cas drôle qu'il faut dire : son ancre
n'apparaît que si le Zusatz est **vide**. Un monde vide l'aide, au lieu de la
cacher.

### Une ligne pour K16, et non un écart à constater

`wochenplan-zelle-zusatz` **n'a aucune ancre née d'un geste** : son ancre de
porte (`wochenplan.zelle.zusatz`) est la bande elle-même, présente à l'arrivée,
et sa seule ancre de preuve est le texte du cas vide. Il n'y a donc **rien à
prouver au sens de la porte 3**.

Cela rejoint le constat déjà mesuré — la grille du Kasten n'a **pas d'ancre
stable par champ** : le `<select>` Funktion n'a aucun `data-anker`, et
`kasten-uhrzeit`, `k2-gemeldet`, `k2-abgerechnet` se répètent sur chaque ligne
de toute la semaine. Puisque K16 pose des ancres avec un schéma **JOUR + CHAMP +
LIGNE**, vérifié avant la pose, **ceci est une ligne de son lot** et non un
écart à inscrire : l'écran a besoin d'une ancre qui distingue la cellule, et
c'est exactement ce que ce schéma donne.

*(Relevé borné, à dire comme tel : j'ai balayé `App.jsx` de la ligne 10600 à
10790 pour voir si la densité du Wochenplan — `uebersicht`, `normal`,
`detail`, défaut `detail` — conditionne ces bandes. Elle n'y apparaît pas. Je
n'affirme rien au-delà de cet intervalle.)*

### Le relevé borné est FERMÉ : la densité ne conditionne aucune des quatre

Cherchée **chez son lecteur** et non dans un intervalle de lignes. Dans tout
`src/`, hors bancs, la densité compte **23 occurrences**, et une seule est un
lecteur :

| où | ce qui s'y passe |
|---|---|
| `geraete-schluessel.js:58` | la clef : `josan:wochenplan:dichte` |
| `App.jsx:6454` | **le seul lecteur** : l'état, lu du `localStorage`, défaut `detail` |
| `App.jsx:6455` | l'écrivain (`setDichte`) |
| `App.jsx:6694` | **tout ce qu'elle décide** : une classe sur l'enveloppe, `"wm wm-dichte-" + dichte` |
| `App.jsx:6698-6700` | les trois boutons qui la changent |
| `sammler.js:82` | la diagnose, qui la relève |
| `styles.js` ×16 | la mise en page |

**Aucun rendu conditionnel n'en dépend.** Ce qu'elle cache, elle le cache en
**CSS** (`styles.js:14905`) :

```
.wm-dichte-uebersicht .wm-crew, .wm-dichte-uebersicht .wm-mat,
.wm-dichte-uebersicht .wm-luecken>span, .wm-dichte-normal .wm-mat { display:none }
```

**Donc la réponse est plus forte que « elle n'y apparaît pas » :**

1. Elle ne retire **rien** du DOM, elle masque. Une ancre ne peut donc **jamais**
   disparaître à cause d'elle, et le compte — qui porte sur la présence dans le
   DOM — n'en est pas affecté. **Pas de fausse ABSENTE venue de la densité,
   nulle part.**
2. Les trois classes qu'elle masque (`.wm-crew`, `.wm-mat`,
   `.wm-luecken>span`) vivent dans la **mosaïque** de la semaine (`wm-*`,
   `App.jsx:6673-6680`). Les ancres de mes quatre écrans sont ailleurs : celle
   de `wochenplan-material` est sur un `k2-teamwrap` dont la table porte
   `k2-team k2-mat` (`:10749`) — **`k2-mat`, pas `wm-mat`**, et un sélecteur de
   classe est exact. **La densité ne conditionne aucune des quatre.**

**Le résidu, nommé pour qui viendra après** : ce qui est masqué est **présent
mais invisible**, donc il se **compte** et ne se **clique** pas. Une chaîne qui
devrait cliquer dans `.wm-crew` ou `.wm-mat` échouerait sous `uebersicht` (ou
`normal` pour `.wm-mat`) avec « présente dans le DOM, mais le clic n'a pas
pris » — et la cause serait le réglage, pas l'ancre. Une ancre de la maison est
dans ce cas : `wochenplan.besetzung` (`App.jsx:6673`, dans `.wm-crew`).

**Et le vérificateur pose désormais `detail`** par `addInitScript` sur
`josan:wochenplan:dichte` : une mesure ne doit pas dépendre de ce qu'un
navigateur traîne. C'est une écriture dans le **navigateur**, pas dans la base.
