# M4 · LA SEPTIÈME ESPÈCE — **L'ÉVEIL D'UN CONTRÔLE**, MESURÉE SUR DEUX RELEVÉS

> Le dernier grand tri possible sur la file, demandé par la coordination sur une
> trouvaille de D2. Déposé sur `l4c-m4-b`.

> **MISE À JOUR DU 15.10 — DEUX CHOSES, DONT UNE CONTRE MOI.**
> ① **Les quatre éveils bornés ici sont confirmés par une seconde méthode qui
> n'est pas la mienne** : le `corpsDePorte` de D2 (corps par le NOM, et non
> empreinte du fichier) rend ÉVEIL 4, PORTE BOUGÉE 0, INDÉTERMINÉ 0 sur les
> quatre, corps immobile `b6486ed0c95a` et AUDIT quittant `NICHT_SPIELBAR`.
> `node outils/M4/eveils-sur-la-bonne-branche.mjs` → `EXIT=0`.
> ② **Et une correction de moi contre moi** : j'ai écrit ici que le relevé B
> était hors de git. **Faux.** Son blob `7e1192ffe89a…` est la tête de `l4c-k2`
> et de `l4c-d2` ; il n'est absent que de **mon** ancêtrie. Tout ce qui, dans ce
> rapport, s'appuie sur « hors du dépôt » doit être lu comme « hors de ma
> branche » — ce qui est une tout autre affirmation, et une bien plus faible.
> Le détail, et le défaut d'instrument que cela a révélé, sont dans
> **`M4-CONTRE-MESURE-OUTIL-D2.md`**.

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

---

## 6. LE SENS INVERSE — **LES EXTINCTIONS**, ET LA SYMÉTRIE N'EST PAS CELLE QU'ON ATTENDAIT

La coordination approuve ce tri parce qu'il *« pourrait RENDRE des gestes à la
file plutôt que lui en retirer »*. **Il peut, mais deux**, et la raison est que
**l'extinction n'est pas le miroir exact de l'éveil.** Je le dis avant les
chiffres, parce que c'est le point.

### 6a. MES DEUX DÉFINITIONS, ET POURQUOI IL EN FAUT DEUX

**Une extinction ne RÉFUTE pas un FAIL d'avant.** Un éveil disait « le PASS
d'avant ne mesurait rien » — l'absence de mesure était **dans le passé**, donc le
verdict passé était vide. Une extinction dit « ce qui a été mesuré ne peut plus
l'être » : la mesure passée était **réelle**. Elle n'est pas fausse, elle est
**irreproductible.** D'où deux objets, et non un :

> **ORPHELIN** : un contrôle **FAIL** en A, **muet ou absent** en B. Le FAIL
> était une mesure vraie ; **personne ne peut la refaire** avec l'instrument
> d'après. **Il n'est pas réfuté : sa preuve est orpheline.**
>
> **VERT DE CÉCITÉ** — *le vrai miroir du suspect* : sur une ligne qui porte une
> extinction, un voisin qui passe de **FAIL à PASS**. Le vert peut naître de ce
> que **l'instrument ne voit plus**, et non d'une réparation.

### 6b. **LE VERT DE CÉCITÉ : ZÉRO.** C'est le résultat le plus rassurant du rapport

**Mesuré : 0 sur les 6 783 gestes communs.** **Aucun vert, nulle part, n'est né
de ce que l'instrument a cessé de voir.** C'était la crainte la plus grave des
deux — un faux vert fabriqué par la dégradation de l'instrument — et **elle ne se
matérialise pas.** Je le dis en premier parce qu'un zéro mesuré vaut mieux
qu'une crainte non mesurée, et parce que **j'ai retourné ce zéro** : il porte sur
une population non vide (90 extinctions, 266 cellules qui bougent), donc ce
n'est pas un zéro d'absence de données.

### 6c. **LES ORPHELINS : 17 CELLULES, 15 GESTES — ET TOUS LES 15 SONT DANS LA FILE**

Tous de la forme **`FAIL → ABSENT`** : le contrôle n'est pas devenu muet, **il
n'est plus POSÉ.** C'est une perte de couverture de l'instrument d'après, pas
une abstention.

| contrôle | cellules orphelines |
|---|---|
| **MISSING REASON** | **9** |
| IDEMPOTENCE | 3 |
| GOOD ACTOR | 3 |
| DOUBLE CLICK | 2 |

> **UN POINT POUR K2, et c'est une question, pas un reproche** : ton instrument
> **ne pose plus** 9 `MISSING REASON`, 3 `IDEMPOTENCE`, 3 `GOOD ACTOR` et 2
> `DOUBLE CLICK` que le socle posait. **17 cellules de couverture perdues**, sur
> 15 gestes qui sont tous dans la file.

### 6d. ET CE QUE ÇA COÛTE RÉELLEMENT À LA FILE : **DEUX GESTES, PAS QUINZE**

Les codes que portent ces 15 gestes :

| code | gestes | ce que c'est |
|---|---|---|
| `D-CONTROLE-SUR-REFUS` | 9 | instrument |
| `D-CONTROLE-INJOUABLE` | 9 | instrument |
| `D-APPEL-PAR-OBJET` | 8 | instrument |
| `D-LECTURE-SUITE-DU-REFUS` | 7 | instrument |
| `D-GOOD-ACTOR-SANS-ROLE` | 3 | registre |
| `D-LECTURE-NEGATION` · `D-DREHBUCH-ENTREE-REFUSEE` | 2 · 2 | instrument / Drehbuch |
| `D-LANGUE-D-ECRAN` | 1 | écran |
| **`D-IDEM-PATRON`** | **1** | **défaut d'app** |
| **`D-IDEM-CREATION`** | **1** | **défaut d'app, et il est PRÉSUMÉ** |

**Des 15 gestes orphelins, DEUX SEULEMENT portent un défaut d'app — et l'un des
deux (`D-IDEM-CREATION`) était déjà marqué PRÉSUMÉ, classé par lecture de source
et non par rejeu.** Les treize autres orphelins sont des preuves de défauts
**d'instrument, de registre ou de Drehbuch** : une preuve d'instrument qui
disparaît peut simplement vouloir dire que l'instrument a été réparé.

**DONC LE TRI REND DEUX GESTES À LA FILE, PAS QUINZE, ET JE REFUSE DE DIRE
QUINZE.** C'est la quatrième fois cette nuit que je décline un chiffre plus
grand : 183 n'était pas 183 défauts, 36 n'était pas 36 portes, la « forme à
plat » n'était pas une forme, et 15 orphelins ne sont pas 15 défauts à rendre.

### 6e. **ET `LIVE RIGHT REMOVED`, QUE LA COORDINATION ME DEMANDAIT DE PRENDRE EN PREMIER, SE RÉSOUT EN UNE LIGNE**

Elle avait 24 extinctions et **zéro éveil** — la seule famille qui ne fait que
perdre du terrain, et je disais ne pas savoir pourquoi. **Mesuré : ses 24
extinctions sont TOUTES `PASS → ABSENT`.**

> **Donc `LIVE RIGHT REMOVED` n'orpheline AUCUNE preuve de défaut.** Elle perd
> **24 verts**, pas 24 preuves. **Perdre un vert et perdre la preuve d'un rouge
> ne coûtent pas la même chose** : la famille qui avait l'air la plus abîmée est
> celle qui a le moins de conséquence sur la file.

Ce qui reste à savoir, et qui n'est pas de moi : **pourquoi l'instrument d'après
ne pose plus ces 24 essais.** La question est chez K2, et elle est maintenant
précise — ce ne sont pas des abstentions, ce sont des contrôles **absents**.
