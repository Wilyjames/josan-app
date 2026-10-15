# M4 · LA SEPTIÈME ESPÈCE — **L'ÉVEIL D'UN CONTRÔLE**, MESURÉE SUR DEUX RELEVÉS

> Le dernier grand tri possible sur la file, demandé par la coordination sur une
> trouvaille de D2. Déposé sur `l4c-m4-b`.

## CE QUE CE RAPPORT NE CASSE PAS

**Il ne retire aucun défaut de la file et n'innocente aucune porte.** Il ne
touche pas aux 2 579 gestes rangés. Il dit **où un PASS n'avait pas le droit de
servir de référence** — donc où un FAIL à venir sera une **première mesure** et
non une régression.

## 0bis. **LA CONDITION ③, QUE J'AI APPLIQUÉE APRÈS AVOIR CLASSÉ — ET JE LE DIS**

**D2 exige une troisième colonne sur sa propre règle, et elle a raison.** Ses
mots, relayés par la coordination : *« appliquée sans cette vérification, elle
devient l'excuse parfaite pour classer n'importe quel rouge neuf en instrument
qui s'éveille … sinon elle servira un jour à enterrer un vrai défaut — et ce
serait mon nom dessus. »*

> **UN PASS NÉ DE « RIEN N'A ÉTÉ MESURÉ » QUI DEVIENT FAIL QUAND LA CHOSE EST
> ENFIN MESURÉE N'EST PAS UNE RÉGRESSION — À LA CONDITION que le code de la
> porte n'ait pas bougé entre les deux mesures, ET que ce soit établi PAR
> L'HISTORIQUE, pas par lecture.**

**MON AVEU : j'ai classé les quatre AVANT d'avoir cette condition, et je ne
l'avais pas inventée tout seul.** Je l'applique maintenant, rétroactivement, et
je publie le résultat quel qu'il soit.

### ③ EST ÉTABLIE POUR LES QUATRE, ET DANS UNE FORME PLUS FORTE QU'UN JOURNAL

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/porte-inchangee.mjs <commit A> <commit B> <porte>`

```
A = 313222203 (l'instrument figé de K2)   B = HEAD (le socle de mon relevé)
   ✔ lohnExportRepository.hinterlegen
       src/modules/dateien/lohnexport.js  blob 84a0b876a361 dans LES DEUX
       dernier changement : 1f0173cbe  2026-09-23  « Gate Sweep : les 477 portes
                            du depot a zero rouge, sans affaiblir une garde »
VERT — condition ③ établie.
```

**Le dernier changement du fichier est `1f0173cbe`, du 23.09.2026 — d'avant la
campagne**, exactement ce que D2 avait établi. Les quatre candidats la passent.

**ET MON OUTIL FAIT ③ MIEUX QU'UN `git log`, pour une raison qui vaut d'être
dite : il compare l'EMPREINTE DU CONTENU (le blob), pas le journal.** Un
parcours de journal peut manquer **un changement suivi d'un retour en arrière** —
deux commits qui s'annulent laissent le fichier identique et le journal non
vide, et on refuserait un éveil vrai. L'égalité des blobs ne se trompe pas dans
ce sens : **si les deux empreintes sont égales, le fichier est OCTET POUR OCTET
le même dans les deux mesures.** Ici : `84a0b876a361` **dans les deux arbres.**

**ET L'OUTIL REFUSE, il n'imprime pas.** `EXIT=1` dès qu'une porte a bougé ou
qu'on ne peut pas l'établir. Prouvé mordant sur un témoin contraire :
`rechnungRepository.ablehnen` — `src/modules/ln/rechnungRepository.js` **A bougé**
entre les deux mesures (`0c179afe35d7` → `6da7e7e972da`) → **ROUGE, `EXIT=1`**,
avec la phrase qui compte : *un rouge neuf ici peut être un VRAI DÉFAUT arrivé
par une fonte.*

> **ET ÇA TOUCHE DEUX DE MES AUTRES LIGNES, QUE JE SIGNALE EN PASSANT** :
> `rechnungRepository.zeitraumZuordnen` et `bestaetigen` sont deux des sept
> « la garde existe et n'a pas tenu » du mois clos, **et leur fichier a bougé
> entre les deux relevés.** Elles ne sont pas des candidates à l'éveil (aucun
> éveil sur leur ligne), mais **si un jour elles le devenaient, ③ les
> refuserait**, et ce serait la bonne réponse.

**POURQUOI CETTE ESPÈCE EST LA PLUS DANGEREUSE DES SEPT, et la coordination le
dit mieux que moi** : les six autres demandent de lire une porte, une garde, un
commentaire ou une décision ; celle-ci **se voit mécaniquement**. Et *ce qui se
détecte mécaniquement se classe mécaniquement* — **un classement mécanique sans
sa condition est une machine à blanchir.** Ma propre phrase de la nuit —
*décrire un mécanisme au lieu de le lire* — s'applique ici à moi, et c'est
exactement ce que ③ empêche.

---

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

**TROIS COLONNES, PAS DEUX** : ① le contrôle voisin qui s'allume · ② le FAIL qui
apparaît sur la même ligne · ③ **l'historique du fichier de la porte** (§0bis).
**①+② DÉSIGNENT un candidat ; seul ③ permet de le CLASSER.**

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
