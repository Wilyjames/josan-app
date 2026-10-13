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
| l'emplacement dans la Lage | `App.jsx:5653` | `lage.bilanz-tor` | `bilanzSichtbar = aufLage && BILANZ_PROFILE.includes(drole)` (`App.jsx:4552`) |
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
