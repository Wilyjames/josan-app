# M4 · LA SEPTIÈME ESPÈCE — **L'ÉVEIL D'UN CONTRÔLE**, MESURÉE SUR DEUX RELEVÉS

> Le dernier grand tri possible sur la file, demandé par la coordination sur une
> trouvaille de D2. Déposé sur `l4c-m4-b`.

## CE QUE CE RAPPORT NE CASSE PAS

**Il ne retire aucun défaut de la file et n'innocente aucune porte.** Il ne
touche pas aux 2 579 gestes rangés. Il dit **où un PASS n'avait pas le droit de
servir de référence** — donc où un FAIL à venir sera une **première mesure** et
non une régression.

## 0. MA DÉFINITION, ÉCRITE AVANT TOUT CHIFFRE

> Pour un même geste (même `id`) et un même contrôle, on compare le verdict du
> relevé **A** (le plus ancien) à celui du relevé **B**.
> - **ÉVEIL** : le contrôle était **ABSENT ou muet** (`NICHT_SPIELBAR`, `MONDE`,
>   `FEHLER`) en A, et il rend **PASS ou FAIL** en B. **Son état d'avant ne
>   mesurait RIEN.**
> - **EXTINCTION** : l'inverse. Il mesurait, il ne mesure plus.
> - **SUSPECT** : sur une ligne qui porte un éveil, un contrôle **VOISIN** qui
>   passe de **PASS à FAIL**. Ce FAIL peut être la **première mesure vraie**.
>
> Cette définition ne prouve pas qu'un FAIL suspect est innocent. Elle dit où
> **le PASS d'avant n'était pas une référence.**

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/eveils.mjs <dossier A> <dossier B>`
A = les 28 jours du socle · B = les 28 jours de `origin/l4c-k2` (instrument figé
`313222203`), extraits sans prendre sa tête. **6 783 gestes présents dans les
deux.**

## 1. LE CROISEMENT, EN GROS

| | cellules de contrôle |
|---|---|
| **ÉVEILS** (muet → mesuré) | **176** |
| **EXTINCTIONS** (mesuré → muet) | **90** |

**266 cellules changent de statut de mesure entre les deux relevés**, sur des
portes dont le code n'a pas bougé. C'est un chiffre sur la **stabilité de
l'instrument**, pas sur l'app.

Éveils : WRONG ACTOR 40 · AUDIT 27 · IDEMPOTENCE 23 · GOOD ACTOR 22 ·
DOUBLE CLICK 22 · NOTIFICATION 20 · CLOSED MONTH 12 · RÜCKWEG 6 ·
MISSING REASON 4.
Extinctions : WRONG ACTOR 24 · **LIVE RIGHT REMOVED 24** · MISSING REASON 12 ·
GOOD ACTOR 8 · DOUBLE CLICK 5 · IDEMPOTENCE 5 · CLOSED MONTH 5 · AUDIT 4 ·
NOTIFICATION 3.

> **UN POINT POUR K2 : `LIVE RIGHT REMOVED` a 24 EXTINCTIONS ET ZÉRO ÉVEIL.**
> C'est la seule famille qui ne fait que perdre du terrain entre les deux
> relevés. Je ne sais pas pourquoi et je ne le devine pas — mais c'est le genre
> de chiffre qu'on veut connaître avant de s'appuyer sur cette famille.

## 2. LES SUSPECTS : **QUATRE, ET LA SEPTIÈME ESPÈCE EST PETITE**

**MESURÉ : 4 suspects sur les 6 783 gestes communs.** Tous sur
`lohnExportRepository.hinterlegen`, tous de la même forme — **AUDIT s'éveille,
IDEMPOTENCE passe de PASS à FAIL sur la même ligne** :

| geste | mon relevé (socle) | relevé K2 (instrument figé) |
|---|---|---|
| `2026-11-26\|lohn\|passage\|lohnExportRepository.hinterlegen#kontrolle` | FAIL · AUDIT **muet** · IDEM **PASS** | FAIL · AUDIT **FAIL** · IDEM **FAIL** |
| `2026-12-04\|lohn\|datev-november\|2026-11#v3` | **PASS** · AUDIT **muet** · IDEM **PASS** | **FAIL** · AUDIT **PASS** · IDEM **FAIL** |
| `2026-12-06\|lohn\|t8-10-datev-november\|2026-11#v3` | **PASS** · AUDIT **muet** · IDEM **PASS** | **FAIL** · AUDIT **PASS** · IDEM **FAIL** |
| `2026-12-16\|lohn\|datev-dezember\|B03#woche3` | FAIL · AUDIT **muet** · IDEM **PASS** | FAIL · AUDIT **PASS** · IDEM **FAIL** |

**D2 avait raison, et la mesure la confirme sur les quatre : `lohnexport.js` n'a
pas changé d'une ligne, donc l'IDEMPOTENCE PASS du socle NE MESURAIT PAS
l'idempotence.** Il reposait sur un geste dont l'audit n'était pas même joué.
**Les quatre FAIL de K2 sont des premières mesures, pas des régressions.**

**ET L'ESPÈCE EST PETITE : quatre, sur 28 jours et 6 783 gestes.** Personne n'a
besoin de retrier la file pour elle. C'est, je crois, l'information la plus
utile de ce rapport : **une espèce nommée et bornée coûte moins qu'une espèce
nommée.**

## 3. CE QUE ÇA CHANGE POUR LA FILE, ET C'EST EN AVANT, PAS EN ARRIÈRE

**Deux des quatre sont PASS aujourd'hui** (`2026-12-04`, `2026-12-06`) et **ne
sont pas dans la file.** Avec l'instrument de K2 **ils arriveront en FAIL au
prochain train.** Ils doivent y entrer **marqués ÉVEIL** — sinon D2 lira qu'une
régression est apparue entre deux trains, alors que rien dans `lohnexport.js`
n'a bougé.

**Les deux autres sont déjà dans la file** (`2026-11-26`, `2026-12-16`), et leurs
codes disent déjà la moitié de l'histoire :
`D-CONTROLE-INJOUABLE`, `D-MOT-D-ETAT`, `D-LECTURE-NEGATION`, `D-VALEUR-ABSENTE`.

> **ET VOICI LE LIEN QUE LA FILE NE FAIT PAS, ALORS QU'ELLE PORTE LES DEUX FAITS
> SUR LA MÊME LIGNE.** `D-CONTROLE-INJOUABLE` **est** l'AUDIT muet. La file le
> range comme un défaut **à côté** des autres, et non comme **la raison pour
> laquelle les PASS voisins de cette ligne ne valent rien.** Quand l'audit
> s'éveille, `D-CONTROLE-INJOUABLE` disparaît de la ligne et un FAIL
> d'IDEMPOTENCE y apparaît : **c'est le même événement, et rien ne le dit.**

**LA RÈGLE QUE J'EN TIRE, ET ELLE SE VÉRIFIE SUR UN SEUL RELEVÉ :**
> **UN CONTRÔLE MUET SUR UNE LIGNE MET EN DOUTE LES VERTS DE CETTE LIGNE.**

## 4. ET L'EXPOSITION SE MESURE SANS SECOND RELEVÉ

Si la règle du §3 vaut, on peut compter **dès maintenant**, sur le seul socle,
les lignes où un vert côtoie un muet. **MESURÉ : 183 gestes, soit 4,4 % des
4 137 gestes portant au moins un contrôle.**

| paire la plus fréquente | gestes |
|---|---|
| **AUDIT muet · GOOD ACTOR vert** | 148 |
| **AUDIT muet · IDEMPOTENCE vert** | **121** ← la paire des quatre |
| AUDIT muet · DOUBLE CLICK vert | 119 |
| RÜCKWEG muet · GOOD ACTOR vert | 78 |
| RÜCKWEG muet · DOUBLE CLICK vert | 72 |
| RÜCKWEG muet · IDEMPOTENCE vert | 72 |

**CE QUE CE 183 EST, ET CE QU'IL N'EST PAS.** C'est une **liste de guet**, une
borne haute de l'exposition : **ce n'est PAS un compte de faux verts.** Le
croisement des deux relevés n'en a confirmé que **4** — soit **2,2 % des 183**.
Un muet à côté d'un vert ne suffit pas : il a fallu, pour les quatre, que
l'éveil se produise **et** qu'un voisin bascule. **Je refuse donc de gonfler 183
en défauts**, et c'est exactement la faute que j'ai faite deux fois ce soir avec
mon 36 et ma « forme à plat » — décrire un mécanisme plausible au lieu de le
mesurer.

## 5. CE QUE JE N'AI PAS MESURÉ

- **Pourquoi `LIVE RIGHT REMOVED` ne fait que s'éteindre** (24 extinctions, 0
  éveil). Chez K2.
- **Les 90 extinctions, une par une** : une extinction est l'inverse d'un éveil
  et elle devrait, symétriquement, invalider un FAIL d'avant. Je ne l'ai pas
  instruite, et c'est le pendant manquant de ce rapport.
- **Les 179 autres lignes exposées du §4** : elles n'ont basculé sur aucun des
  deux relevés. Un troisième relevé les trancherait ; il n'existe pas.
