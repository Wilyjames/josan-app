# FILE DES DÉFAUTS — LAUF 4

**Tenue par M4** (le juge et le tri), branche `l4c-m4`. **Lue par D1, D2, D3 et
D-IDEM** pour travailler, par K2, K3, K4 et K9 pour leur part, par la
coordination pour le train.

**Tête relue au fetch** : `origin/v2-socle` = `4f70dd84c` (train 75).

---

## FINI : ZÉRO FAIL NON RANGÉ

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs
```

| | |
|---|---|
| gestes FAIL lus (28 `BEWEIS-BANC-<jour>.jsonl`, 6 783 lignes de preuve) | **2 579** |
| gestes **entièrement rangés** | **2 579** |
| gestes non rangés | **0** |
| **code de sortie nu** | **0** |

Aucun chiffre de cette page n'est tapé à la main : ils sortent tous de cette
course. Elle écrit deux pièces :

- **`BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl`** — une ligne par geste FAIL, avec ses
  défauts, et ses causes non rangées s'il en restait. C'est ce qui rend « zéro
  FAIL non rangé » vérifiable par un autre que moi.
- **`BEFUNDE-M4-PART-D-APP.jsonl`** — 93 lignes : la part d'app seule, par lot,
  par défaut, par porte, avec son `fichier:ligne`. **C'est la seule pièce que
  D1, D2, D3 et D-IDEM ont à ouvrir.**

### CE QUE RANGER VEUT DIRE

**Un geste FAIL n'a pas une cause : il en a de une à huit.** Un même geste peut
porter un contrôle du Gate Sweep en échec, une issue qui ne tient pas et deux
lectures d'écran qui ne trouvent rien. Le ranger « sous son motif » perdrait les
autres — et c'est toujours celle qu'on perd qui portait de l'argent. **La file
range donc des CAUSES, et un geste n'est rangé qu'à TOUTES ses causes rangées.**

---

## DEUX FENÊTRES M4 ONT TRAVAILLÉ CE MANDAT, ET CE QUI LES SÉPARE SE MESURE

Cette page est le résultat d'une **fusion**, pas d'un écrasement. Deux fenêtres
cloud ont reçu le même mandat et ont toutes deux atteint « zéro FAIL non rangé » :
la seconde (session `…Nt2EGb`, commit `b066f7cd2`) a repris mon outil là où il
s'arrêtait (755 rangés) et l'a conduit au bout par neuf règles ; la mienne
(session `…UJbcGh`) l'a conduit au bout par les siennes. **J'ai gardé sa branche
comme base et porté ce qu'elle avait de meilleur ; je n'ai rien supprimé de son
travail sans le dire ici, avec le chiffre.**

### CE QUE JE REPRENDS D'ELLE, parce que c'est mieux que ce que j'avais

1. **`D-CONTROLE-INJOUABLE` (2 874 causes) — nommer plutôt que laisser tomber.**
   J'avais d'abord compté les contrôles `NICHT_SPIELBAR` comme des causes (faute :
   ils gonflaient mon premier poste de plus du double), puis je les avais
   **retirés**. Elle a fait mieux : elle les garde, **sous leur propre nom, classe
   RIEN, « rien à corriger »**. Les perdre cacherait ce que l'exécuteur a renoncé
   à mesurer. C'est sa forme qui est dans l'outil.
2. **`D-PORTE-CASSE-A-VIDE` (29 causes, 9 portes).** Appelée sans ses arguments,
   la porte **lève une TypeError** au lieu de refuser. Elle l'a vue, pas moi.
   Son avertissement est repris mot pour mot : **non prouvé en production**,
   l'écran passe toujours un objet.
3. **Une mesure indépendante qui confirme la mienne** : les gestes
   `recht-entzogen` sont chaînés (`nach: [entzug.id]`) à un geste de retrait du
   droit dont la porte vit dans l'écran (`src/legacy/App.jsx:18205`) :
   **NICHT_SPIELBAR 47 fois sur 47**. Avec les 183 PASS de LIVE RIGHT REMOVED que
   j'ai mesurés, **deux chemins indépendants disent le même fait**.
4. **Une hypothèse qu'elle a testée et refusée**, et qui tient ma classe
   `D-MOTIF-DE-REFUS` debout : les motifs de refus qui diffèrent ne sont pas une
   affaire de tiret cadratin ni de tréma — après normalisation, **371 sur 377
   restent deux refus vraiment différents**.

### LES TROIS POINTS OÙ NOS MESURES NE DISENT PAS LA MÊME CHOSE

Je garde ma lecture sur les trois, et j'écris la mesure de chaque côté pour que
la coordination puisse trancher sans me croire.

**① `aufruf.objekt` nul n'est pas un défaut d'appel.** Sa règle
`D-APPEL-SANS-OBJET` (1 962 causes) prend `modus: "objet"` **avec `objekt` nul**
pour « l'appel part sans ses arguments ». Mesuré : `objekt == null` **équivaut à**
`modus === "objet"` (1 922 gestes FAIL sur 1 935 ; les 13 autres sont `signature`
ou sans appel). Et K8 a mesuré, le 13.10, que ce critère **ne trie rien** : une
porte qui prend UN objet y tombe par construction et **l'objet est la forme
JUSTE** — elles sont 1 980. Croisé avec sa liste des portes vraiment exposées :
**804 des 1 922 sont sur une porte exposée, 1 118 ne le sont pas.** Sa règle
porterait donc **1 118 gestes au compte du banc** là où le refus vient de la
porte jugeant l'entrée du geste — c'est-à-dire du Drehbuch. Je garde
`D-APPEL-PAR-OBJET` (544), bâti sur la liste de K8.

> **TRANCHÉ LE 15.10, ET PAR ELLE-MÊME : la seconde fenêtre M4 a TESTÉ « objet
> nul » comme discriminant et l'a REFUSÉ.** Sa mesure, qu'elle m'a envoyée avant
> de s'arrêter : **l'absence d'objet est la NORME, pas l'anomalie** — `SANS
> objet` **+ PASS** = **965** gestes (lot `kontrolle`), **747** (`deckung`),
> **614** (`v3`). Un critère que 2 326 gestes VERTS remplissent ne trie rien.
> Ce qui discrimine, c'est le **modus** : sur les causes `ok->refus`, **818**
> sont en mode « objet » et **47** en « adaptateur » — **et les 47 ont TOUS un
> objet**. Les deux mesures, la sienne et le croisement avec K8, disent la même
> chose. **La divergence ① est close : `D-APPEL-SANS-OBJET` ne revient pas.**
>
> *(Elle se range aussi sur ② et ③, et écrit que ma coupure par semaine
> — 177/0 puis 0/178 sur la même porte — explique mieux que « l'écran est
> rendu » ; ses 76 `durchfuehrungRepository.setzen` sont à vérifier de la même
> façon. Ses trois réponses sont dans sa dernière poussée et sur ma page.)*

**② `balisage.gerendert: false` n'empêche pas une lecture d'être jugée.** Sa règle
`D-ECRAN-NON-RENDU` (244 causes) classe ainsi toute lecture dont le lecteur dit
que l'écran n'est pas rendu en balisage. Mesuré sur les lectures
`soll = bestätigt` de `bestaetigungRepository.antwort` :

| | `gerendert: false` | `gerendert: true` |
|---|---|---|
| semaine 23.11-29.11 | **177 VERTES** | — |
| semaine 30.11-06.12 | 128 rouges | 50 rouges |
| semaine 07.12-13.12 | **27 VERTES** | 27 rouges |

**204 lectures `gerendert: false` sont VERTES.** Le lecteur retombe sur la
projection du monde, et elle marche. Classer les 128 rouges de la semaine 2 en
« non jugeable au banc » **cacherait** le défaut du monde que la colonne de
gauche démontre. Je garde `D-ECRAN-NON-RENDU` à **25** — les seules où le motif
même de l'échec est le balisage.

**③ Le discriminant du statut non repris est la SEMAINE, pas le balisage.** Sa
règle `D-APP-STATUT-NON-REPRIS` retient les **50** cas `gerendert: true` comme
candidats d'app sur `bestaetigung/repository.js:303`. Le tableau ci-dessus montre
que les 128 cas `gerendert: false` de la même semaine sont le **même** phénomène,
et que la semaine 1 est verte à 177/0 **dans la même configuration de balisage**.
Je garde `D-SEMAINE-DU-MONDE` (274, classe M → K3 et K2), instruit ci-dessous.

---

## LA CORRECTION D'UNE FAUTE DE MA PREMIÈRE PASSE, ET ELLE EST GROSSE

La première version de cette page (poussée ce matin, commit `ffe746c48`) annonçait
un premier poste à **2 812 causes** et **1 082 gestes — 42 % du rouge** sous le
nom `D-CONTROLE-SUR-REFUS`. **C'était faux, et de plus du double.**

**La cause** : mon outil comptait comme CAUSE tout contrôle dont le verdict
n'était pas `PASS`. Or il y a trois verdicts, pas deux. Mesuré sur les 2 579
gestes FAIL : **1 226 contrôles `FAIL`, 2 874 `NICHT_SPIELBAR`, 3 351 `PASS`**.
`NICHT_SPIELBAR` est le mot par lequel l'exécuteur dit **lui-même** qu'il n'a
rien pu éprouver : il ne rend pas le geste rouge, et il n'est pas une cause.

**Ce que la correction change** : `D-CONTROLE-SUR-REFUS` tombe de **2 812 à
169**, et quatre défauts que j'avais nommés à la première passe
(`D-CONTROLE-SANS-ACTE`, `D-RUECKWEG-SANS-PARAMETRE`, `D-ESSAI-A-ECRIRE`,
`D-BANC-SANS-LE-VERROU`) **disparaissent entièrement** : ils étaient tous
`NICHT_SPIELBAR`. **L'exécuteur du banc fait donc déjà, dans la très grande
majorité des cas, ce que je lui reprochais de ne pas faire.** La clause manque à
**169** cas, pas à 2 812.

Les 2 874 `NICHT_SPIELBAR` ne sont pas perdus pour autant : ils sont comptés sous
`D-CONTROLE-INJOUABLE`, **classe RIEN**, « rien à corriger » — la forme de la
seconde fenêtre M4, meilleure que la mienne. L'outil porte la règle en
commentaire, à l'endroit même où la faute a été faite.

---

## LA RÈGLE QUI COMMANDE LA LECTURE DES CHIFFRES

**Un FAIL qui tombe parce que l'instrument a cessé de mentir n'est pas un progrès
de l'app.** Le seul chiffre qui dise ce que le rouge du banc apprend sur
l'application est celui-ci :

| | gestes |
|---|---|
| gestes FAIL portant **AU MOINS UN défaut d'app** | **295** |
| gestes FAIL n'en portant **AUCUN** | **2 284** |

**2 284 des 2 579 gestes rouges — 89 % — tomberont sans que l'application ait
changé d'une ligne.** Qui citera cette chute comme un progrès de l'app la citera
à faux. Et il reste **295 gestes** qui, eux, disent quelque chose : ce sont ceux
de la §A.

> **ET CES 293 ÉTAIENT 349 LE MATIN DU 15.10.** Les 56 qui en sont sortis ne
> sont pas une correction de l'app : **c'est ma file qui avait tort**. D1 l'a
> montré sur sa part (22 gestes, §LES SIX ENTRÉES FAUSSES), et j'ai appliqué sa
> méthode à la famille entière de l'avis (34 gestes de plus, §LA FAMILLE DE
> L'AVIS). Un défaut qui disparaît parce que l'entrée était fausse n'est pas
> plus un progrès qu'un FAIL qui tombe parce que l'instrument a cessé de
> mentir — et les deux se disent, ici, avec leur chiffre.

Les classes, mot pour mot comme le §2 du mandat les nomme (un geste peut en
porter plusieurs) :

| classe | ce que c'est | gestes |
|---|---|---|
| **C** | **bruit d'instrument** — le banc ou le registre juge à faux ; l'app est innocente | **1 246** |
| **RIEN** | **rien à corriger** — un contrôle `NICHT_SPIELBAR` : l'exécuteur dit lui-même qu'il n'a rien pu éprouver | **1 129** |
| **DB** | **défaut du Drehbuch** — le geste attend ce qui ne peut pas arriver | **1 011** |
| **A** | **défaut d'app** — la porte fait autre chose que ce qu'elle doit | **295** |
| **CONS** | **conséquence** — la lecture ne trouve rien parce que le geste n'a pas eu lieu : se corrige avec la cause du refus, jamais seule | **288** |
| **M** | **l'objet manque au monde** (§2 : « l'objet est mis dans le monde ou dans l'outil ») | **255** |

---

## A. LA PART D'APP — **295 gestes**, 329 gestes-défauts, 64 lignes

**Pièce à ouvrir : `BEFUNDE-M4-PART-D-APP.jsonl`.** Chaque ligne porte `chez`,
`defaut`, `tor`, `ort`, **`gestes` ET `defauts`** — et, quand il y a lieu, `clos`.
**`ort` est le `fichier:ligne` du REGISTRE du Gate Sweep**, c'est-à-dire la FAÇADE de la porte ; le corps peut être ailleurs dans le même fichier, et la file le nomme là où il compte.
Règle du mandat : **banc ROUGE d'abord, puis la correction, puis le banc vert.**

> **DEUX COMPTES, SOUS DEUX NOMS — demandé par D1 le 15.10, et il avait raison.**
> `gestes` dit combien de GESTES du banc portent ce défaut sur cette porte, un
> geste compté une fois. `defauts` dit combien de CAUSES le portent — un même
> geste en porte souvent deux, DOUBLE CLICK **et** IDEMPOTENCE. `defauts` est
> donc toujours ≥ `gestes`, et **le rouge se compte en GESTES** : annoncer 326
> là où 163 gestes sont rouges double le rouge sans qu'une ligne de l'app ait
> changé. La **première ligne du fichier n'est pas un défaut** : elle porte
> `_entete` et dit cela même ; les lecteurs la sautent.

| lot | gestes-défauts | causes | ses têtes |
|---|---|---|---|
| **D1 · CLOS au train 66** | **163** | 326 | `bestaetigungRepository.antwort` — **corrigé**, banc `befunde-08` vert 12/12. Écrit pour que le rouge d'octobre reste lisible ; **à n'ouvrir par personne** (`clos` le dit sur la ligne) |
| **D-IDEM** — le patron d'idempotence | **87** | 160 | `fuhrparkRepository.kfzKostenSpeichern` 24 ; `bueroRepository.eintragen` 15 ; `koordinationRepository.berichtSpeichern` 5 ; `anschlaegeRepository.erstellen` 5 — **BLOQUÉ** sur la forme, tranché depuis (voir §LA FORME DU CORRECTIF) |
| **D3** — Koordination, Verwaltung, Material, Fuhrpark, Unterkunft, trajets partagés, administration | **20** | 20 | `verwaltungRepository.urlaubSpeichern` 4 ; `unterkunftRepository.belegen` 4 ; `verwaltungRepository.dokumentAblaufMelden` 3 ; `unterkunftRepository.zahlungErfassen` 3 — **robustesse pour l'essentiel** |
| **ANC1-3 · K7** — la pose d'ancre | **27** | 27 | `D-ANCRE-ABSENTE` : l'ancre manque au COMPOSANT, pas au repository. **Ce n'est pas chez D1**, et D1 a eu raison de me le faire corriger le 15.10 |
| **COORD** — les 7 modules qui résistent à la règle | **11** | 11 | `anschlaegeRepository.erstellen` 5 ; `baustelleCascade.verwaisteBaustellendatenBereinigen` 4 ; `chatRepository.dispoSenden` 2 |
| **D2** — Lohn, Finanzen, Büro, LN, i18n, Zeiterfassung | **7** | 9 | 7 portes à 1 geste, LN pour l'essentiel. **Plus un seul mois-clos : la famille est entièrement sortie** |
| **D1** — plan, Schicht, Kraftstoff, notifications | **10** | 10 | `distanzRepository.setzenViele` 5 ; `faelleRepository.antworten` 3 (robustesse) ; `durchfuehrungRepository.setzen` 1 avis + 1 journal |
| **(hors registre)** | **1** | 1 | `lohnsaetze.stammdatenSchreiben` — porte absente du registre du Gate Sweep : à K12 d'abord |

> **ET LE 15.10 AU SOIR, LA PART D'APP A ENCORE MAIGRI DE 22 GESTES** — non
> parce que l'app a changé, mais parce que **22 entrées de cette file étaient
> fausses** : D1 a vidé sa part et 6 de ses 7 constats n'étaient pas des
> défauts. Voir §LES SIX ENTRÉES FAUSSES. D1 passe de 199 (routage faux) à
> **10 gestes vraiment ouverts**, D2 de 19 à 10, D3 de 50 à 44.
>
> **CE QUE CE TABLEAU A CHANGÉ LE 15.10, ET POURQUOI.** Les 199 de D1 étaient
> **faux par routage** : 163 sont CLOS et 27 sont une pose d'ancre qui ne vit pas
> dans un repository. D1 reste à **17** gestes vraiment ouverts. Et les 53 « à
> attribuer » ont disparu : COORD a donné la règle du domaine le 15.10 (trajets
> partagés, administration, matériel, logement → D3 ; Zeiterfassung → D2 ; plan
> de l'Einsatz → D1), et garde à elle les 7 modules qui y résistent. Rien de
> tout cela n'est un progrès de l'app : **c'est le même rouge, mieux adressé.**

### LES DÉFAUTS D'APP, UN PAR UN

La colonne compte des **CAUSES** (une par contrôle tombé) ; le nombre de GESTES
suit entre parenthèses quand il diffère. Les deux sont dans
`BEFUNDE-M4-PART-D-APP.jsonl`, sous leurs noms.

| défaut | causes (gestes) | ce qu'il est | force du verdict |
|---|---|---|---|
| **`D-AVIS-SANS-IDENTITE`** | **326** (163 gestes) | l'avis de la réponse part sans identité (`bestaetigungRepository.antwort`, `src/modules/bestaetigung/repository.js:303`) | **mesuré — CLOS au train 66**, banc `befunde-08` vert 12/12. `clos` le dit **sur la ligne du JSONL**, plus seulement ici : personne ne doit l'ouvrir |
| **`D-IDEM-PATRON`** | **81** (41 gestes) | la garde d'idempotence est **armée par l'id** et reste inerte à la CRÉATION — `const alt = x.id && S.<table>.find(…)` sur **12 portes**, dont 4 portent de l'argent. Porte de tête `fuhrparkRepository.kfzKostenSpeichern` — façade `fuhrpark/repository.js:1482` (ce que le registre cite), **corps `fuhrpark/repository.js:665`**, garde voulue écrite par la maison elle-même l.687-689 | **mesuré** (600 € au lieu de 300) — **BLOQUÉ** sur la forme |
| **`D-IDEM-CREATION`** | **49** (31 gestes) | queue des portes de création sans clef, 14 portes | **MESURÉ — REJOUÉ un à un le 15.10** : 49 causes sur 49 **CONFIRMÉES**, 0 infirmée. Voir §LE REJEU |
| **`D-IDEM-SANS-GARDE`** | **30** (15 gestes) | `bueroRepository.eintragen` (porte `src/modules/lohn/buero.js:208`, la ligne inerte `buero.js:227` : `const ein = { id: rid(), … }`, elle ne relit rien) : **aucune garde du tout** | **mesuré** : 8 h payables au lieu de 4 — même BLOQUÉ |
| **`D-ANCRE-ABSENTE`** | **27** | l'ancre que la lecture cite est absente du composant (`wochenplan.besetzung`, `wochenplan.zeile` dans `SchichtBestaetigung`) | mesuré au balisage — **chez ANC1-3 et K7**, pas chez D* |
| ~~**`D-MOIS-CLOS-SANS-GARDE`**~~ | **0** | ~~le mois est clos et l'écriture datée dans ce mois **passe**~~ | **LA FAMILLE EST ENTIÈREMENT SORTIE, 17 sur 17.** 16 parce que le contrôle n'avait vu changer aucune clef ; **la 17ᵉ parce que l'écriture était AUTORISÉE** — `zeitbefundRepository.abrechnungNachtragen` **exige** le mois clos. Voir §LA SECONDE QUESTION |
| **`D-JOURNAL-MUET`** | **11** | la porte a accepté et n'a rien écrit au journal, ou son motif n'y est pas | mesuré |
| **`D-AVIS-SANS-IDENTITE-AUTRES`** | **4** (2 gestes) | même forme que le premier, sur 3 portes dont les avis **ne passent pas** par `ereignisse.js` : la correction du train 66 ne les touche pas | **MESURÉ — REJOUÉ le 15.10** : 6 sur 6 **CONFIRMÉES**, écart exactement `["<meldungen>"]` sur les trois portes. Voir §LE REJEU |
| **`D-PORTE-CASSE-A-VIDE`** | **29** | appelée sans ses arguments, la porte **LÈVE une TypeError** au lieu de refuser — 9 portes (`(weeks \|\| []).flatMap is not a function`, `Cannot destructure property …`) | mesuré — **NON prouvé en production** : l'écran passe toujours un objet. Trou de robustesse d'une ligne. **Trouvaille de la seconde fenêtre M4**, reprise telle quelle |
| **`D-RUECKWEG-INCOMPLET`** | **1** | `lnAnfrageRepository.erledigen` ne remet pas l'état d'avant (`state:lnanfragen`) | mesuré, un cas |
| ~~**`D-MOTIF-NON-EXIGE`**~~ | **0** | ~~`bestaetigungRepository.zeileEntfernt` : sans `grund`, l'écriture passe~~ | **RAYÉ le 15.10 : PAS UN DÉFAUT.** La garde existe et elle mord (`bestaetigung/repository.js:441`) ; le contrôle ne distinguait pas EFFACER de DÉCALER. Voir §LES SIX ENTRÉES FAUSSES |

### LA LOI DES DEUX COLONNES — **et la faute qu'elle a corrigée était la mienne**

> **UNE CONDITION SUR UN AVIS EST UNE DÉCISION QUAND DEUX CHOSES TIENNENT
> ENSEMBLE : LA MAISON DIT POURQUOI, ET LES PORTES SŒURS FONT PAREIL. IL EN
> MANQUE UNE ? C'EST UN DÉFAUT.**

**Ce qui tranche n'est pas la présence d'un `if`, c'est l'ACCORD entre la porte,
sa raison et ses sœurs.** Mon premier critère — « une condition écrite dans la
porte est une décision » — était trop court d'une colonne, et il s'est trompé sur
un cas précis, **le mien** :

**`kraftstoffRepository.belegPruefen` : j'avais classé ses 3 causes en bruit de
registre. C'ÉTAIT FAUX.** J'avais lu `if (delta !== 0)` (`kraftstoff/repository.js:1574`)
comme une décision de la maison — « vérifier une pièce au même montant n'a rien à
dire à l'homme ». **D1 l'avait MESURÉ, et c'était son défaut n°1, aujourd'hui
corrigé et vert.** Sa démonstration :

- la porte met le ticket à `geprueft`, **ferme la demande**, **fixe le montant
  qui compte** et **classe le justificatif** : il y a beaucoup à dire à l'homme,
  même sans correction ;
- et l'asymétrie est **interne au module** : `annehmen`, `ablehnen` et
  `revisionAnfordern` sonnent **sans condition** ;
- sa phrase, qui est le nom du défaut : **« la bonne nouvelle était muette, seule
  la correction sonnait. »**
- mesuré : correctif retiré **EXIT=1** (2 rouges), en place **EXIT=0** (8/8) ;
  `kraftstoff` + `notifications` **EXIT=0, 1 185 essais** ; l'argent inchangé.

**Ma lecture de la source était juste et ma conclusion était fausse** : le `if`
n'était pas une décision, **c'était le défaut**. Les 3 causes reviennent en
classe A sous `D-AVIS-MUET-SANS-RAISON`, **chez D1, marquées CLOSES** — comme
`D-AVIS-SANS-IDENTITE` : écrites pour que le rouge d'octobre reste lisible, à
n'ouvrir par personne.

**LES DEUX COLONNES, REMPLIES POUR CHAQUE PORTE** (`outils/M4/avis-conditions.json`,
champs `raisonEcrite` et `soeursPareil`) :

| porte | la maison dit pourquoi | les sœurs font pareil | |
|---|---|---|---|
| `empfangBestaetigen` | **OUI** — `:1156-1160` : « CELUI QUI CONDUIT DOIT L'APPRENDRE » | **OUI** — `empfangZurueckziehen` sonne l'équipage et jamais le retirant | décision |
| `chatRepository.senden` | **OUI** — `:708` : « LE FIL D'UNE ABTEILUNG SONNE CHEZ ELLE, ET NULLE PART AILLEURS » | **OUI** — `dispoSenden` branche de même par type de fil | décision |
| les 4 de `nichtkonformitaeten` | **OUI** — `:848`, `if (r.meldung)` | **OUI** — **4 `meldung:` pour 14 portes** : le silence est la NORME | décision |
| `alleDurchgefuehrt` | **OUI** — `:433-436`, et la raison **nomme** l'asymétrie | **OUI** — `setzen` sonne ligne à ligne, ce que la raison distingue | décision |
| **`belegPruefen`** | **NON** — la condition est écrite, **aucune raison** ne l'accompagne | **NON** — trois sœurs sonnent **sans condition** | **défaut** |

> **ET « AUCUN AVIS DANS LE CORPS » N'EST PAS « LA PORTE NE SONNE JAMAIS ».**
> Une porte peut **déléguer** : `chatRepository.senden` passe à `fassadeSenden`
> dès sa première ligne, et `belegPruefen` est citée `:2534` quand son corps est
> à `:1536`, **mille lignes plus haut**. La délégation se suit jusqu'au corps qui
> sonne — ou qui ne sonne pas.
>
> **LES QUATRE LIGNES SONT SUIVIES DEPUIS LE 15.10, ET LES QUATRE ÉTAIENT
> FAUSSES.** Les quatre délèguent leur grelot, et **le registre l'avait vu avant
> moi dans les quatre cas** : il cite `:848` pour les trois de
> `nichtkonformitaeten` et `:858` pour `tagSetzen`. Voir §LE GRELOT PARTAGÉ et
> §LES TROIS FAUTES DE `tagSetzen`.

### LES AVIS SANS `id` — **44 nets, 9 portes qui peuvent rejouer, et le remède nommé par cause** (mesure de D1, citée)

Le chiffre de « 39 avis sans `id` » qui circulait est remplacé. **La mesure est
celle de D1, pas la mienne ; je la cite et je ne la recopie pas** (S-072) :
l'instrument est **`scripts/v10/lauf4/avis-ohne-id.mjs`** sur sa tête
`l4c-d1 = 058d6ccf9`, lecture nue **« 44 nets · R 1 sur 1 porte · N 40 · C 3 ·
NON CLASSÉS 0 », EXIT=0** — et il **refuse de deviner** : un site non classé fait
sortir 1.

**39 était faux dans les deux sens, et les deux pièges valent d'être connus** :
le raccourci `{ …, id }` (`verwaltung/repository.js:2417`) **est** une clef, qu'un
scan en `id:` compte absente (faux négatif) ; et la variable `id` dans une
**valeur** (`an: "ma:" + id`, `ln/hooks.js:208`) n'en est pas une, qu'un scan en
texte compte présente (faux positif). Lu à l'**arbre de syntaxe** : 208 avis en
littéral, 161 avec identité, 47 sans, dont 3 la tiennent d'un étalement →
**44 nets**.

**ET LA QUESTION QUI DÉCIDE N'EST PAS « COMBIEN », C'EST « LA PORTE PEUT-ELLE
REJOUER ? »** Des 44 : **9 portes (13 appels)** pouvaient rejouer ; **31 appels
étaient déjà gardés** et **3 créent une pièce neuve**. **8 des 9 sont corrigées**
sur la tête de D1 (banc rouge EXIT=1, 8 rouges, 4 témoins gardés verts → vert
EXIT=0, 22 clauses), *sept par la garde que leurs voisines avaient déjà, une par
le câblage*. La 9ᵉ est `App.jsx:11805` (le message groupé de la simulation) :
**rouge nommé, propriétaire nommé — ANC1**, parce que le remède est une pose dans
`App.jsx`.

> **ET LA PHRASE DE D1 EST LA DÉMONSTRATION QUE LE REMÈDE SE NOMME PAR CAUSE,
> JAMAIS PAR FAMILLE** : *« poser un id pour les 39 aurait inventé 44 clefs pour
> 13 empilements, et — pire — aurait fait TAIRE la cloche là où c'est la SECONDE
> ÉCRITURE qu'il fallait empêcher. »* C'est la même erreur que celle que cette
> file commet quand elle compte des causes et dit « gestes » : **un chiffre juste
> au mauvais niveau fabrique un faux travail.**

**ET SON RELEVÉ CONFIRME MON `D-TRANSPORT-SANS-ID`, PAR L'AUTRE BOUT.** Deux des
FAIL que K12 lui donne sont `notificationsRepository.sende`, DOUBLE CLICK et
IDEMPOTENCE, « 226 → 227 avis » : le geste appelle `sende` **sans `id`**, et
empiler est **le contrat écrit** de la porte. Nous concluons la même chose —
**pas un défaut d'app** — et je garde ma nuance sur le propriétaire : ces deux
gestes sont de la famille `passage`, donc **fabriqués par le générateur de
contrôles à partir du registre**, pas écrits à la main pour un jour. La charge
sans `id` vient de la table d'adaptation : **K2 et K4**, pas l'écrivain du jour.
Si un geste `sende` écrit à la main apparaît dans un jour, celui-là ira à
l'écrivain, et il sera rangé à part.

### AUCUNE LIGNE DE CETTE FILE NE CITE PLUS UNE FAÇADE SEULE

> **AUCUNE LIGNE DE LA FILE NE CITE UNE FAÇADE. ELLE CITE LES DEUX : « FAÇADE X,
> CORPS Y ».**

Mesuré par la seconde fenêtre M4, et sur **ma** file : **19 de mes 62 citations —
30,6 %, 54 gestes-défauts — tombaient sur une façade**, `async X(a) { return
kv.X(a); }`. Le lot qui ouvre `koordination/repository.js:1743` y lit
`return kv.todoSpeichern(a)`, ne voit **aucune garde**, et conclut
**honnêtement** que la porte n'en a pas. **C'est le mécanisme exact par lequel
une file juste produit un travail faux**, et il touchait près d'un tiers de mes
lignes. *Une mauvaise citation ne se discute pas : elle se suit.*

`BEFUNDE-M4-PART-D-APP.jsonl` porte désormais, sur ces 19 lignes,
**« façade `fichier:ligne`, corps `fichier:ligne` »** — l'outil de l'autre
fenêtre (`outils/M4/citations-facade.mjs`, ses fonctions `corpsDe()` et
`facadeLongue()`) est importé tel quel par `file-des-defauts.mjs`, sans être
recopié. Le corps est retrouvé pour **les 19, dans le même fichier**, et la
preuve qu'il trouve juste est que la file portait déjà **une** de ces
corrections, écrite à la main : façade `fuhrpark/repository.js:1482`, corps
`:665` — **l'outil retrouve `:665` tout seul, à la ligne exacte.**

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/citations-facade.mjs
```

### LA FAMILLE DE L'AVIS, INSTRUITE PORTE PAR PORTE — **45 causes, et 6 seulement sont des défauts d'app**

« Le registre dit qu'un avis part, la porte accepte, **aucun avis ne part** » :
c'était, sur le papier, le plus grave de la file. **Les 16 portes sont
maintenant instruites une par une, dans la source** — où la porte sonne
(`fichier:ligne`), sous quelle condition, et si cette condition était remplie
par le geste. La table est `outils/M4/avis-conditions.json` ; l'outil ne fait
que l'appliquer, exactement comme pour les portes exposées de K8.

| | causes | pourquoi |
|---|---|---|
| **`D-REGISTRE-AVIS-CONDITIONNEL`** — C, **K4** | **27** | la porte ne sonne que **sous une condition de la maison**, et le geste ne la remplit pas. Trois conditions, trois sources : l'avis va **au conducteur, et seulement quand ce n'est pas lui qui confirme** (`fahrgemeinschaft/repository.js:1161`) — et **19 gestes sur 19, le confirmeur EST le conducteur**, mesuré contre le monde du jour ; « **un fil privé ne sonne pas au bureau** » (`chat/repository.js:737`, le commentaire est de la maison) ; l'avis ne part **que sur correction**, `if (delta !== 0)` (`kraftstoff/repository.js:1575`) |
| **`D-REGISTRE-AVIS-SANS-PORTE`** — C, **K4** | **6** | le registre promet un avis sur une porte **qui ne sonne pas** : **aucun envoi** dans son corps (`unterkunftRepository.tagSetzen`, trois portes de `nichtkonformitaeten`), ou **seulement un RETRAIT** de cloche — `zurueckziehen` — **et un retrait n'est pas un envoi** (`lnDossierRepository.phaseZuruecknehmen`, `nichtkonformitaetenRepository.erklaerungZurueckziehen`) |
| **`D-GESTE-SANS-LA-CONDITION-DE-L-AVIS`** — DB, **écrivain du jour** | **5** | la porte sonne, mais **le geste ne porte pas le champ dont l'avis dépend** : `quelle: "zugewiesen"` pour une tâche assignée (`koordination/repository.js:366` ; le défaut est `selbst`, et une tâche qu'on se pose à soi-même ne sonne personne), `maId` pour le refus d'un Leistungsnachweis (`ln/managementRepository.js:487`). **L'écran les porte toujours** |
| **`D-REGISTRE-AVIS-REFUSE`** — C, **K4** | **1** | la maison a **refusé** cette cloche, mot pour mot : « confirmer trente Schichten d'un clic enverrait **trente cloches que personne n'a demandées** » (`durchfuehrung/repository.js:433-436`) |
| **`D-AVIS-QUI-NE-PART-PAS`** — **A, par domaine** | **6** | **la condition était remplie, et rien n'est parti.** `durchfuehrungRepository.setzen` (D1) · `verwaltungRepository.urlaubStornieren` (D3) · `abschlussRepository.oeffnen` et `.schliessen` (D2) · `lnPostfachRepository.kwOeffnen` et `.erwartungZuruecknehmen` (D2) |

**LES 6 QUI RESTENT — ET MA RÉSERVE EST LEVÉE, CONTRE MOI.** J'avais écrit qu'un
avis pouvait **partir et n'arriver nulle part** (« unbekannter Empfänger …
erreicht NIEMANDEN »), et que cela se mesurait par rejeu. **Je l'ai mesuré.**
Les six sont rejoués avec **la chaîne de leur jour** et **le journal du module
des avis capté pendant le rejeu** (`BEFUNDE-M4-AVIS-LES-SIX.jsonl`, banc
`src/__tests__/lauf4/m4-avis-les-six.test.js`, 6 clauses, EXIT=0) :

| | |
|---|---|
| les six retombent | **FAIL**, `avis: []` |
| avis jetés faute de destinataire connu | **0 sur les six** |

**Rien n'est parti du tout.** L'hypothèse « l'avis part et se perd » est
**réfutée** : ce n'était pas la bonne.

**ET LA BOUCLE N'EST PAS VIDE NON PLUS** — l'autre moitié de ma réserve tombe
aussi : `profileMitAnsicht("ln")` ne lit pas le monde, c'est une fonction pure de
la table des rôles, et elle rend **cinq profils** (`master`, `chefin`,
`teamleiter`, `lnb`, `qm`). Les deux portes du `ln/postfach` font donc **cinq
envois chacune**, et aucun n'arrive.

> **UN MÉCANISME, NOMMÉ POUR CELUI QUI PRENDRA CES DEUX LIGNES — et c'est la loi
> des deux colonnes qui le désigne.** Dans `ln/postfachRepository.js`, les quatre
> envois (`:219`, `:263`, `:311`, `:355`) appellent **`melde({…})` SANS
> `await`** : la porte rend la main avant que l'avis soit écrit. Ses sœurs, elles,
> **attendent** — `abschluss` 2 fois, `durchfuehrung` 3, `fahrgemeinschaft` 16,
> `kraftstoff` 32. **Aucune raison n'est écrite pour cette exception, et les sœurs
> font l'inverse** : les deux colonnes manquent, donc c'est un candidat de
> défaut, exactement comme `belegPruefen`. Je ne l'affirme pas — la mesure ne dit
> pas encore QUE c'est la cause — mais c'est le premier endroit à regarder, et
> c'est écrit ici pour que personne ne le cherche deux fois.

> **ET CE N'EST PAS UNE BONNE NOUVELLE POUR L'INSTRUMENT.** 34 des 45 causes
> étaient une **promesse du registre** que la source contredit, porte par porte.
> Le registre du Gate Sweep déduit « un avis part » du MODULE ; la maison, elle,
> met un `if`. Tant que le registre ne lit pas la condition, **cette famille se
> remplira de nouveau au prochain relevé** — et c'est K4, pas les lots de
> domaine, qui a du travail ici.

> **ET LE « REFUS QUI A FAIT PARTIR UN AVIS » N'EN EST PAS UN.** Le cas que
> j'avais nommé « le plus grave de la famille » au tour précédent est instruit, et
> il n'est **pas** un défaut d'app : `2026-12-03|mitarbeiter|kraftstoff-anfrage|nr29#v3`
> sur `kraftstoffRepository.einreichen`. Le contrôle lit l'issue **ATTENDUE** et
> non l'issue **OBTENUE** (`pruefer.mjs:526`, `if (k.erwartet === "refus")`) : la
> porte avait **accepté**, et l'avis est l'avis normal d'une acceptation. Aucun
> refus n'a rien envoyé. → `D-NOTIF-ERWARTET`, **(C) chez K2**.
> La vraie question de ce geste est ailleurs, et elle est petite : le Drehbuch
> nomme le véhicule par sa **plaque** (`kennzeichen: "SB-VT 2604"`) et la porte
> juge le TÜV sur `anfrage.fahrzeugId` (`kraftstoff/repository.js:483`,
> `tuevTor`). L'adaptateur passe la plaque telle quelle et ne la résout jamais en
> id ; « le doute ne refuse jamais » (règle écrite, l.440-445), donc la demande
> passe. L'écran, lui, porte bien `fahrzeugId` (`KraftstoffAnfrage.jsx:263`) :
> **l'app est cohérente**.

### LA SECONDE QUESTION — **« une clef nommée » ne suffit pas : il faut aussi que l'écriture ait été INTERDITE**

Mon critère du 15.10 (« une clef nommée, ou rien ») a sorti 16 des 17
`D-MOIS-CLOS-SANS-GARDE`. **Il a gardé la dix-septième, et il avait tort** : le
contrôle y nommait bien une clef écrite (`state:zeitbefunde`), mais l'écriture
était **autorisée**. `zeitbefundRepository.abrechnungNachtragen` **EXIGE** le
mois clos :

```js
// src/modules/zeitbefund/repository.js:802 — après la garde du §5.2
// (abschlussWachePruefen) et avec un motif obligatoire
if (!kontext || !kontext.nachMonatsabschluss) throw new Error(NACHTRAG_MONAT_OFFEN);
```

**La porte refuse quand le mois est OUVERT.** Écrire après la clôture est son
métier : c'est un **Nachtrag**. Un contrôle CLOSED MONTH posé dessus juge
l'inverse du contrat → `D-PORTE-DU-NACHTRAG`, classe C, **K4 et K2**.
*(Posé par COORD le 15.10 ; vérifié ici à la source, ligne par ligne.)*

> **LA LEÇON, ET ELLE EST CONTRE MON PROPRE CRITÈRE.** « Une clef nommée » dit
> seulement que **quelque chose a été écrit**. Il faut poser la seconde question
> — **« ce qui passe, est-il AUTORISÉ à passer ? »** — et celle-là ne se déduit
> d'aucun champ : elle se lit dans le contrat de la porte. Les deux questions
> ensemble font sortir **17 causes sur 17**. `D-MOIS-CLOS-SANS-GARDE` n'a plus
> un seul membre, et la famille du mois clos ne porte **aucun défaut d'app**.

### LA CONDITION QUI SÉPARE LES DEUX MOITIÉS DE `empfangBestaetigen` — **nommée, et vérifiée DANS LES DEUX SENS : 40 sur 40**

COORD, le 15.10 : *« la même porte notifie dans 21 cas et pas dans 19, et
personne n'a nommé la condition qui sépare les deux moitiés. »* **La voici, et
elle ne souffre aucune exception.**

```js
// src/modules/fahrgemeinschaft/repository.js:1161
if (fg.fahrer && fg.fahrer.maId && fg.fahrer.maId !== maId)
  await melde({ id: `fg-empfang:${id}:${wer}`, an: "ma:" + fg.fahrer.maId, … });
```

**L'avis va AU CONDUCTEUR, et seulement quand ce n'est pas lui qui confirme.**
Mesuré sur les **40** contrôles NOTIFICATION de cette porte dans la campagne, en
comparant le `maId` du confirmeur au `fahrer.maId` de la Fahrgemeinschaft **du
jour** :

| | avis | condition |
|---|---|---|
| **21 PASS** | `avis > 0` | **confirmeur ≠ conducteur** |
| **19 FAIL** | `avis = 0` | **confirmeur = conducteur** |

**Séparation totale, zéro exception, dans les deux sens.** Ce n'est donc pas une
condition à chercher : c'est une décision de la maison — **on ne sonne pas un
homme pour sa propre confirmation** — et les 19 rouges sont une promesse du
registre, pas un défaut de la porte. **D3 n'a rien à chercher ici.**

La commande qui refait les 40 lignes :

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/avis-fahrgemeinschaft.mjs
```

### COMMENT REFAIRE CHAQUE CHIFFRE DE CETTE FILE — **la règle de la maison, et elle vaut pour moi d'abord**

> **« Un chiffre publié sans sa commande a bloqué une fenêtre une nuit entière.
> Toute ligne qui porte un compte porte la commande qui le refait. »**

**Aucun nombre de cette file n'est tapé à la main.** Tous sortent du même outil,
sur les 28 `BEWEIS-BANC-<jour>.jsonl` du dernier passage entier :

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs
```
Il écrit `BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl` (une ligne par geste FAIL) et
`BEFUNDE-M4-PART-D-APP.jsonl` (la part d'app, porte par porte), affiche les
causes par défaut, les gestes par classe et la part d'app par lot, et **sort à 0
si et seulement si zéro FAIL n'est non rangé**. Les tables qu'il applique sont
écrites et citées : `avis-conditions.json` (la condition de l'avis, porte par
porte), `portes-exposees-K8.json` (la mesure de K8, reprise telle quelle),
`cas-presumes.json` et `ecart.mjs` (le rejeu).

| ce qui est compté | la commande |
|---|---|
| la file entière, toutes les classes, la part d'app par lot | `node …/outils/M4/file-des-defauts.mjs` |
| le rejeu des 55 présumés | `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/m4-rejeu-des-presumes.test.js` |
| les 40 de `empfangBestaetigen` | `node …/outils/M4/avis-fahrgemeinschaft.mjs` |
| les 88 CLOSED MONTH et leur `geschrieben` | `node …/outils/M4/mois-clos-geschrieben.mjs` |
| les citations qui pointent une façade | `node …/outils/M4/citations-facade.mjs` |
| les six avis qui ne partent pas | `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/m4-avis-les-six.test.js` |

### LES SIX ENTRÉES FAUSSES — **23 causes, 22 gestes, sortis de la part d'app le 15.10**

> **« D1 a vidé sa part de la file et 6 de ses 7 constats n'étaient pas des
> défauts. Ce ne sont pas six erreurs de D1, ce sont SIX ENTRÉES FAUSSES DE LA
> FILE. »** — COORD, 15.10.2026, sur la mesure de D1 (trois bancs, 23 clauses,
> EXIT=0).

Elle a raison, et je ne le reprends pas sur parole : **chaque ligne ci-dessous
est relue dans la source ou dans le champ du contrôle lui-même.** C'est ma file
qui les portait ; c'est à moi de les sortir, et de dire **d'où elles viennent** —
sans quoi le prochain relevé les remettra.

| ce que ma file disait | ce que la mesure dit | où ça va |
|---|---|---|
| `D-MOIS-CLOS-SANS-GARDE` **17 causes** : « le mois est clos et l'écriture passe » | **16 fois sur 17, le contrôle n'a vu changer AUCUNE CLEF** — son propre champ `mesure.geschrieben` est `[]`. Sur les **88** contrôles CLOSED MONTH en échec de la campagne, **86** sont dans ce cas et **2 seuls** nomment une clef écrite | **16 → classe C, K2** · il en reste **1**, vrai : `zeitbefundRepository.abrechnungNachtragen`, qui nomme `state:zeitbefunde` |
| `D-MOTIF-NON-EXIGE` **1 cause** : « sans `grund`, l'écriture passe » (`bestaetigungRepository.zeileEntfernt`) | **La garde EXISTE et elle MORD** : `if (r.zahl.entfernt && !sauberGrund) return { ...r.zahl, refus: "ohne_grund" }` (`bestaetigung/repository.js:441`), et `sauberGrund` est un `trim()` — un motif d'espaces ne vaut pas un motif. Elle ne mord pas quand **rien n'est effacé** : « une rangée dont rien ne part (seuls des décalages) n'a rien à justifier » (l.433-434). `geschrieben` : `[]` | **RAYÉ.** Classe C, K2. **L'armer sur le simple décalage serait une RÉGRESSION** |
| `D-AVIS-QUI-NE-PART-PAS` sur `durchfuehrungRepository.alleDurchgefuehrt` **1 cause** | **La maison a REFUSÉ cette cloche, mot pour mot** : « le geste de MASSE (`alleDurchgefuehrt`) ne passe pas par ici et ne sonne donc pas : confirmer trente Schichten d'un clic enverrait **trente cloches que personne n'a demandées** » (`durchfuehrung/repository.js:433-436`). Les deux seuls `melde()` du fichier (l.359, l.441) vivent dans `setzen` | **classe C, K4** — le registre promet un avis que la maison a écarté |
| `D-AVIS-QUI-NE-PART-PAS` sur `kraftstoffRepository.belegPruefen` **3 causes** | **L'avis ne part QUE sur une correction** : `if (delta !== 0) await melde({ an: "ma:" + a.maId, typ: "tankbeleg_korrektur" … })` (`kraftstoff/repository.js:1574`). Vérifier une pièce au même montant ne sonne pas, **par décision** | **classe C, K4**. *(Le conditionnel, je l'ai lu ; que ces trois pièces soient à montant inchangé est la mesure de D1, relayée par COORD — je ne l'ai pas refaite.)* |
| `D-AVIS-SANS-IDENTITE-AUTRES` sur `notificationsRepository.sende` **2 causes** | **C'est le TRANSPORT, pas une porte métier.** Un avis **sans `id`** est un avis NOUVEAU, et la maison tient déjà la réémission à l'identique : `if (n && n.id) { … if (meldungUnveraendert(vorhanden, neu)) return vorhanden; }` (`notifications/repository.js:277-281`), **mesurée en production le 08.08** — `state:notifv2` passait de la version 18 à la 27 en ouvrant une seule page | **classe C, K2 · K4.** Le doublon appartient à la **porte appelante qui peut rejouer et n'envoie pas d'`id`** |
| `D-AVIS-QUI-NE-PART-PAS` sur `durchfuehrungRepository.setzen` **1 cause** | **CELLE-LÀ, JE LA GARDE** — et je dis pourquoi : la condition de la porte est **remplie** (`if (status === "durchgefuehrt" && maId)`, l.438 ; le geste porte `status: "durchgefuehrt"` et `maId: "m05"`, et **`m05` existe bien dans le monde de la veille** — `"id":"m05"` et `"an":"ma:m05"` sont dans `SCHNAPPSCHUSS-BANC-2026-11-25.json`), et **aucune cloche `durchfuehrung-ok:` n'existait** dans ce monde pour être remplacée (0 occurrence). L'avis aurait dû naître | **reste classe A, chez D1.** COORD nomme « `setzen` **sans** `maId` » : **l'entrée de ma file en porte un**. À D1 : la clause du banc, ou le geste exact |

**D'OÙ VIENNENT CES ENTRÉES FAUSSES — trois causes d'instrument, et c'est là
qu'il faut corriger** (sans quoi le prochain relevé les remettra, et COORD a
raison de le demander dans cet ordre) :

1. **Le contrôle conclut d'une ABSENCE DE REFUS à une ÉCRITURE** — 17 causes.
   `pruefer.mjs` lit `ergebnis === "ok"` et écrit « l'écriture datée de … passe »
   **sans regarder son propre `geschrieben`**. C'est la même faute de forme que
   `D-CONTROLE-SUR-REFUS` et `D-NOTIF-ERWARTET` : juger le vide. **Le correctif
   tient en une clause** — `geschrieben` vide ⇒ `NICHT_SPIELBAR`, « rien n'a été
   écrit, il n'y avait pas de garde à éprouver ». **chez K2.**
2. **Le registre promet un avis sans lire la CONDITION de la source** — 4 causes.
   K4 déduit « un avis part » du module, pas du `if` de la porte. Deux formes :
   la cloche que la maison a **refusée**, et la cloche **sous condition**.
   **chez K4**, avec les deux lignes de source ci-dessus.
3. **Le registre traite le TRANSPORT comme une porte métier** — 2 causes.
   `notificationsRepository.sende` n'a pas à porter la clef d'idempotence de ses
   appelants. **chez K4** (le registre) **et K2** (les contrôles DOUBLE CLICK /
   IDEMPOTENCE posés sur une porte de transport).

> **ET CE QUE CELA M'APPREND SUR MA PROPRE FILE.** Deux de mes trois critères
> d'app — « le contrôle dit que ça passe » et « le registre dit qu'un avis
> part » — **croyaient l'instrument sur parole**. La file reprochait exactement
> cela aux contrôles, et le faisait. Le critère qui tient, et que j'applique
> désormais partout où le contrôle le porte, est celui-ci : **une clef nommée,
> ou rien.**

### LE REJEU DES 55 VERDICTS PRÉSUMÉS — **55 CONFIRMÉES, 0 INFIRMÉE** (15.10.2026)

> **« Rejoue les 55 verdicts présumés. »** — Wilfrid, 15.10.2026.

Cette file portait **55 causes marquées PRÉSUMÉ** — 49 sous `D-IDEM-CREATION`,
6 sous `D-AVIS-SANS-IDENTITE-AUTRES` — classées **par lecture de source**, jamais
rejouées une à une. Un verdict présumé n'est pas un verdict, et chaque ligne le
disait. **Elles sont rejouées. Il n'y a plus de présumé dans cette file.**

| | |
|---|---|
| causes rejouées | **55** (34 gestes, 26 portes) |
| **CONFIRMÉES** (le contrôle retombe FAIL) | **55** |
| INFIRMÉES (il passe) | **0** |
| NON ATTEINTES | **0** |
| par famille | DOUBLE CLICK 30 · IDEMPOTENCE 25 |

**COMMENT, ET POURQUOI AINSI.** Chaque cas est rejoué avec **son geste réel du
Drehbuch** (même `eingabe`, même acteur, même heure) et **dans le monde de son
jour** — le `SCHNAPPSCHUSS-BANC-<veille>.json` que la course des 28 jours a posé.
Rien n'est reconstruit à la main : `tagSpielen` est la **même machinerie** qui a
rendu les 6 783 lignes de preuve, donc ce sont les **mêmes contrôles** DOUBLE
CLICK et IDEMPOTENCE qui tranchent. Un rejeu dans un monde approché n'aurait
rien prouvé.

- **Pièce :** `BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl` — une ligne par cause, avec
  son verdict et **l'écart nommé**. Première ligne `_entete`, à sauter.
- **Banc :** `src/__tests__/lauf4/m4-rejeu-des-presumes.test.js` — il **AFFIRME**
  ces 55 lignes. Le jour où D-IDEM ferme une de ces portes, **c'est là que ça
  tombera**, et c'est voulu : la file devra être relue, pas le banc rafistolé.
- **Têtes :** `anschlaegeRepository.erstellen` 9 · `fuhrparkRepository.fahrzeugAnfrageStellen` 6
  · `abschlussRepository.schliessen` 3, puis 23 portes à 2 et à 1.
- **Écarts :** `["state:anschlaege"]` 9 · `["<meldungen>","state:fuhrpark"]` 8 ·
  `["<meldungen>"]` 6. Les **trois portes** de `D-AVIS-SANS-IDENTITE-AUTRES`
  rendaient **exactement** `["<meldungen>"]` : le même écart que l'avis sans
  identité du train 66, et leurs avis ne naissent pourtant pas d'`ereignisse.js`.
  *(Le soir du 15.10, l'une des trois — `notificationsRepository.sende` — est
  sortie de la part d'app : c'est le TRANSPORT, et il DOIT empiler un avis sans
  `id`. Le rejeu reste vrai ; c'est son propriétaire qui change. Voir §LES SIX
  ENTRÉES FAUSSES.)*
- **L'écart est LAVÉ de ce qui change à chaque course** (`outils/M4/ecart.mjs`).
  Sept lignes nommaient des clefs de fichier **frappées à l'exécution** —
  `file:doku-1xv6adm` — qui ne seront jamais les mêmes deux fois. Les écrire
  telles quelles donnerait **un nombre tiré au sort à lire pour une mesure**, et
  ferait tomber le banc au tour suivant sans qu'une ligne de l'app ait changé. Ce
  que la mesure dit est « trois clefs de fichier sont apparues », pas
  « celles-ci » : l'écart garde le préfixe et le compte — `file:doku-* ×30` — et
  `ecartBrut` conserve le tirage du 15.10 pour la provenance. **C'est le banc qui
  me l'a appris** : sa première version affirmait les tirages et tombait sur 6
  cas des 55.
- **ET POUR CES SEPT CAS, LA LISTE DES CLEFS N'EST PAS AFFIRMABLE DU TOUT**
  (`ecartStable: false`) — mesuré dans les deux sens : `state:fileindex`
  s'ajoute sur `dokumentAblage.papierLnAnlegen` quand un autre jour a tourné
  d'abord dans le même processus et pas quand ce jour tourne seul ;
  `state:dokumentationen` apparaît sur `dokumentationRepository.erstellen` quand
  il tourne seul ; et `<meldungen>` est dans l'écart de
  `dokumentationRepository.senden` le 15.10 et **plus** à la course suivante —
  l'avis porte un `id` déterministe et `sende` ne réécrit pas une réémission à
  l'identique (`notifications/repository.js:277-281`), donc **qu'un avis DOUBLE
  dépend des avis déjà là**. Ce qui se reproduit à chaque course, c'est **le
  verdict** et le fait qu'il reste quelque chose d'écrit deux fois : le banc
  n'affirme que cela sur ces sept. **On n'affirme jamais plus que ce qui se
  reproduit.**

**CE QUE LE REJEU A APPRIS SUR LE REJEU LUI-MÊME** — deux fautes de méthode,
écrites ici parce qu'elles auraient donné un rapport **faux et sûr de lui** :

1. **Les 28 jours ne se suivent pas.** La campagne saute (…12-26, 12-31, 01-04,
   01-06, 01-07) : l'instantané de la veille **calendaire** manque. Le rejeu part
   donc du **dernier instantané strictement antérieur**, qui est le jour
   précédent de la campagne. Partir de J0 aurait rejoué dans un monde vide.
2. **`tagSpielen` passe les gestes par `ordnen()`** : l'ordre de sortie n'est pas
   l'ordre d'entrée. Une première version appariait **par indice** et attribuait
   des écarts appartenant à une **AUTRE porte** (`notificationsRepository.sende`
   → `state:anschlaege`). L'appariement est désormais **par `id`**, et la leçon
   est écrite dans le banc, à l'endroit de la faute.

**LES TROIS CAS QU'UN REJEU ISOLÉ N'ATTEINT PAS, et ce n'est pas un verdict.**
Trois gestes **décrivent** leur donnée au lieu de la porter (« `fgId` = {id de la
Fahrgemeinschaft … du 2026-11-26} »), et cette donnée naît d'un geste **antérieur
du même jour**. Joués seuls ils rendaient `NICHT_SPIELBAR`, ou tombaient sur un
verrou que la chaîne du jour aurait ouvert — **mon rejeu ne les atteignait pas**.
On leur a rendu **la chaîne du jour**, tous les gestes jusqu'au leur inclus :
`fgProblemRepository.melden` (410 gestes, IDEMPOTENCE FAIL, écart
`["<meldungen>","state:fahrgemeinschaft_probleme"]`), `dossierRepository.ketteVermerken`
(500, DOUBLE CLICK **et** IDEMPOTENCE FAIL, `["state:dossiers"]`),
`abschlussRepository.schliessen` (109, DOUBLE CLICK FAIL). **Les trois
confirmées.** Un `NICHT_SPIELBAR` de mon propre banc n'a jamais compté comme un
verdict sur l'app — et le banc **n'affirme rien sur ces trois-là dans son bloc
isolé** : il les y joue encore (c'est ainsi qu'on l'a su), mais seul le bloc de
la chaîne du jour les tranche.

> **ET CE REJEU N'EST PAS UN PROGRÈS DE L'APP.** Il ne ferme pas une porte et ne
> fait pas verdir un geste : il transforme **55 « probablement »** en **55 « on a
> vu »**. C'est tout ce qu'il fait, et c'est pour cela qu'il fallait le faire :
> D-IDEM va écrire du code sur ces lignes.

### LA FORME DU CORRECTIF D'IDEMPOTENCE — **TRANCHÉE PAR WILFRID LE 15.10.2026**

> **« Forme (a) : un `clientRequestId` par envoi, le second ignoré. Transmets-le
> à D-IDEM pour les 12 + 1 portes. »** — Wilfrid, 15.10.2026, transmis par COORD.

C'est la recommandation de M4, retenue. **D-IDEM n'attend plus rien** : il a reçu
la décision de COORD et peut poser, pour les **12 portes du patron** +
`bueroRepository.eintragen`. Le patron existe déjà dans la maison —
`dokumentationRepository.senden` prend la clef dans sa signature — donc il n'y a
pas d'idiome neuf à inventer. **La règle du mandat tient entière : banc ROUGE
d'abord, puis la correction, puis le banc vert.**

La mention « en attente de Wilfrid » est retirée de cette page et de
`TABLEAU/M4.md`. Les deux autres formes, **(b)** fenêtre de dédoublonnage et
**(c)** règle métier par porte, restent écrites dans
`RAPPORTS/M4-DOUBLE-CLICK.md` ② comme **non retenues le 15.10.2026**.

---

## C. LE BRUIT D'INSTRUMENT — **1 219 gestes**

| défaut | causes | chez | ce qu'il est |
|---|---|---|---|
| **`D-APPEL-PAR-OBJET`** | **544** | **K2** · `aufrufer.mjs` | une porte **EXPOSÉE** (sa DÉCLARATION prend 2 arguments ou plus) appelée avec un objet unique : le refus — ou le vert — vient de la **forme de l'appel**, pas du corps de la porte. **Mesure de K8, pas de M4** : `scripts/v10/lauf4/banc/objet-exposition.mjs`, relancé tel quel sur ma tête, 189 portes exposées, sortie figée dans `outils/M4/portes-exposees-K8.json`. K8 avertit, et je le suis : `modus: "objet"` **seul ne prouve rien** — une porte qui prend UN objet y tombe à bon droit, et elles sont 1 980. |
| **`D-LECTURE-NEGATION`** | **300** | **K2** · `leser.mjs:312-353` | une attente de lecture **NÉGATIVE** (« aucun avis de ce geste », 235 fois ; « l'état d'avant le passage », 35) est cherchée **comme un état à trouver** : `zeileSuchen` découpe l'attente en mots et exige que chaque mot soit dans la ligne. Une absence ne peut donc **jamais** être satisfaite. Le lecteur doit juger l'absence comme une absence. |
| **`D-CONTROLE-SUR-REFUS`** | **153** | **K2** · `pruefer.mjs` | un contrôle rendu **FAIL** sur un geste que la porte a **REFUSÉ**. Un refus n'écrit rien : le contrôle juge le vide. **Mesuré sur les contrôles non-PASS portés par un geste refusé : 0 ligne au journal, 0 avis parti, 0 monde bougé.** La clause existe **déjà** pour GOOD ACTOR (`pruefer.mjs:259`) et manque aux autres. **169 au push précédent : 16 en sont sortis — voir `D-GOOD-ACTOR-SANS-ROLE` et `D-REGISTRE-BON-ACTEUR`, et la réserve ci-dessous.** |
| **`D-GOOD-ACTOR-SANS-ROLE`** | **9** | **K2** · `objet-exposition.mjs` | la porte juge le rôle de son **ARGUMENT** — `darfSchreiben("material", clean(rolle), …)` (`material/repository.js:156`), `darfSchreiben("fuhrpark", clean(rolle), …)` (`fuhrpark/repository.js:1208`) — et l'appel n'en portait pas. `clean(undefined)` rend `""`, et le refus **NOMME le profil qui vient de jouer** : « Nur die Materialverwaltung darf… » sous le profil `material`. D'où une apparence de contradiction qui n'est qu'un appel à vide. **Quatre portes de `projekte` l'écrivent elles-mêmes : « (ohne Rolle) ».** |
| **`D-REGISTRE-BON-ACTEUR`** | **7** | **K4** · le registre | le registre a déduit le **BON ACTEUR** du **module où vit la porte**, pas du **domaine que sa garde juge**, carte `je` appliquée — et la matrice confirme le refus. `kanalRepository.senden` vit dans `modules/ln/` et reçoit `lnb` ; sa garde juge `sakra` (standard : master, chefin, teamleiter, einsatzleiter). **Même racine que `D-TORBEREICH` : le banc et le registre DEVINENT un domaine au lieu de le lire.** Deux des sept portent en plus une question de fond, pour Wilfrid. |
| **`D-LANGUE-D-ECRAN`** | **157** | **K2** · `aufrufer.mjs` | le banc appelle `sonstigeAntraegeRepository.checkinBuchen` en langue d'écran : sa clef d'idempotence n'arrive jamais. **L'app est innocente** (`RAPPORTS/M4-DOUBLE-CLICK.md` ③). |
| **`D-AUDIT-FUSION`** | **145** | **K4** · le registre | `planungRepository.writeWeekZusammengefuehrt` ne trace que la **FUSION**, pas la pose. Le registre a le mot exact — **INJOUABLE** — et dit « gruen ». **62 % de la famille AUDIT.** |
| **`D-AUDIT-LIBELLE`** | **78** | **K2** · `pruefer.mjs` | le contrôle compare un **libellé de compte** à un **nom de personne** : c'est le même homme, et l'app a raison. |
| **`D-REGISTRE-M2`** | **71** | **K4** · le registre | le registre affirme **M2** (« la porte n'est pas le verrou ») et la porte **refuse** après la clôture : elle EST un verrou. Le registre se trompe dans le sens favorable à l'app. |
| **`D-TORBEREICH`** | **48** | **K2** · `tore.mjs:270-286` · **K4** | `torBereich` ne lit pas la carte `je` de `torWache` : le banc retire un droit **que la porte ne juge pas**. |
| **`D-VERSION-PERIMEE`** | **26** | **K2** · `aufrufer.mjs` | le banc rejoue avec une version périmée du dossier : la porte refuse à bon droit. |
| **`D-ECRAN-NON-RENDU`** | **25** | **K9** · phase écran | l'écran n'est pas rendu en balisage au banc : la lecture ne se juge pas ici. |
| **`D-REGISTRE-N0`** | **4** | **K4** · le registre | le registre affirme **N0** (aucun avis) et des avis partent : c'est le registre qui se trompe (`RAPPORTS/M4-NOTIFICATION.md` ①). |
| **`D-NOTIF-ERWARTET`** | **1** | **K2** · `pruefer.mjs:526` | le contrôle lit l'issue **attendue** et non l'**obtenue** : il appelle « un refus » une acceptation. |

### LA RÉSERVE SUR `D-CONTROLE-SUR-REFUS`, ET ELLE SAUVE 16 CONSTATS

**La correction demandée à K2 ci-dessus — rendre NICHT_SPIELBAR tout contrôle
joué sur un geste refusé — NE DOIT PAS s'appliquer à GOOD ACTOR en bloc.**
Appliquée telle quelle, elle enterrait 16 constats, et c'est exactement ce que
cette file faisait jusqu'à ce push.

**GOOD ACTOR pose l'INVERSE de WRONG ACTOR** : WRONG ACTOR demande qu'un MAUVAIS
acteur soit refusé ; GOOD ACTOR demande que le **BON acteur — celui que le
registre nomme — soit ACCEPTÉ**. Il échoue donc, **par construction**, sur un
geste refusé : 16 FAIL sur refus, 0 sur accepté. Pour lui, le refus n'est pas
l'absence de sa mesure, **c'est sa mesure**.

**ET LA CLAUSE DE `pruefer.mjs:259` EST LA BONNE FORME À COPIER — pas une forme
à élargir.** Elle s'abstient quand le refus **ne parle pas de droits**
(« Titel ist Pflicht », « Aufgabe nicht gefunden ») et rend FAIL quand il en
parle. C'est pour cela que GOOD ACTOR porte **435 abstentions ET 16 FAIL**. Les
huit autres contrôles doivent recevoir **cette clause-là, celle qui regarde le
MOTIF du refus**, et non une abstention aveugle sur tout refus.

### LES DEUX QUESTIONS DE FOND DE `D-REGISTRE-BON-ACTEUR`, QUE JE NE TRANCHE PAS

Corriger le registre les ferait disparaître sans qu'elles aient été posées. Les
sept refus sont confirmés par la matrice sur le domaine effectif ; deux d'entre
eux décrivent un métier, pas un défaut d'outil :

| profil | porte | domaine que la garde juge | la matrice |
|---|---|---|---|
| `qm` | `nichtkonformitaetenRepository.schliessen` (`lib/audit/nichtkonformitaeten.js:807`) | **`nichtkonformitaet_abschluss`** (carte `je`, l.886) | standard : master, chefin, teamleiter — **pas `qm`** |
| `einsatzleiter` | `nichtkonformitaetenRepository.sofortmassnahme` (`lib/audit/nichtkonformitaeten.js:518`) | `nichtkonformitaet` | standard : master, chefin, teamleiter, **qm** |
| `lnb` ×3 | `kanalRepository.senden` (`modules/ln/kanalRepository.js:34`) | `sakra` | master, chefin, teamleiter, einsatzleiter |
| `lnb` | `klaerungRepository.antworten` (`modules/ln/klaerung.js:106`) | **`durchfuehrung`** (carte `je`) | master, chefin, einsatzleiter, teamleiter, lohn |
| `unterkunft` | `distanzRepository.setzen` (`modules/einsatzsteuerung/repository.js:230`) | `plan` — et le fichier porte **trois** `torWache(…)`, donc aussi `D-TORBEREICH` | master, chefin, teamleiter, einsatzleiter |

1. **Le Qualitätsmanagement peut ÉVALUER une non-conformité mais pas la CLORE.**
   La carte `je` distingue trois domaines pour un seul registre : elle a l'air
   **délibérée**, et la séparation évaluateur / clôturant est une règle d'audit
   classique. **Ma recommandation : c'est voulu, et c'est le REGISTRE qui se
   trompe en nommant `qm` bon acteur de `schliessen`.**
2. **L'Einsatzleitung ne peut pas poser une Sofortmaßnahme.** Une mesure
   immédiate est le geste de celui qui est sur le chantier. **Ma recommandation :
   ici c'est la MATRICE qui mérite la question.** Elle n'est pas de mon lot, et
   je ne la tranche pas. **Pour Wilfrid, par la coordination.**

### ET LE VERROU TIENT — on sait maintenant POURQUOI

`darfSchreiben(<domaine effectif de la porte>, <rôle qui joue>)` relu sur les
**211** gestes qui attendaient « Keine Berechtigung … nicht schreiben » :
**ZÉRO cas** où le rôle n'avait pas le droit et où la garde a laissé passer. La
ligne de la coordination « **aucun verrou franchi dans toute la campagne** »
**TIENT** — et la garde n'a pas cédé : **elle n'a pas été interrogée**
(`D-TORBEREICH`).

---

## DB. LES DÉFAUTS DU DREHBUCH — 1 081 gestes

| défaut | causes | ce qu'il est |
|---|---|---|
| **`D-DREHBUCH-ENTREE-REFUSEE`** | **392** | la porte refuse l'entrée du geste — objet absent (« Aufgabe nicht gefunden »), champ obligatoire manquant (« Titel ist Pflicht ») — et le geste attendait qu'elle accepte. Portes **non exposées** : l'objet unique est la forme JUSTE, donc c'est l'entrée du geste qui manque, pas l'appel. |
| **`D-MOT-D-ETAT`** | **324** | le mot d'état du Drehbuch n'est pas celui de la maison : **des lignes existent**, elles portent d'autres états, et le lecteur les nomme (« attendu `offen`, vus `eingereicht` »). C'est exactement le partage que `leser.mjs` s'est donné le 12.10 pour séparer un mot choisi hors de la maison d'une ligne réellement absente. |
| **`D-DREHBUCH-RECHT-ENTZOGEN`** | **197** | le geste `\|recht-entzogen\|` attend le refus d'un droit que **seul son propre contrôle retire**. Sur les mêmes 211 gestes, **LIVE RIGHT REMOVED a PASSÉ 183 fois** : la garde refuse exactement ce que le geste dit qu'elle doit refuser, et le geste est rouge pour avoir accepté l'appel d'avant. **`erwartet.ergebnis` doit être `ok`.** |
| **`D-MOTIF-DE-REFUS`** | **107** | la porte a refusé, mais **pas pour le motif** que le geste nomme. Porte non exposée : c'est le motif attendu qui est à relire. |
| **`D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE`** | **42** | le geste attend un refus, la porte accepte, et le motif attendu ne nomme aucun droit : le monde du geste ne porte pas la condition du refus. |
| **`D-MOIS-CLOS-REFUSE`** | **21** | le geste écrit dans un mois que le monde a clos et attend que ça passe. |
| **`D-GESTE-SANS-CLEF`** | **19** | le geste ne nomme ni l'homme ni la clef : le monde ne peut pas être interrogé. |
| **`D-MONTANT-LU`** | **15** | le montant du geste n'est pas celui des lignes du monde (le lecteur nomme les montants vus). |
| **`D-VALEUR-ABSENTE`** | **8** | la valeur annoncée ne se retrouve pas sur les lignes qui existent. |

---

## M. L'OBJET MANQUE AU MONDE — 255 gestes · chez K3 et K2

### `D-SEMAINE-DU-MONDE` — 274 causes — **le résultat le plus net de la file**

La lecture dit « statut lu `offen`, attendu `bestätigt` ». Et pourtant, **sur le
même geste** : **AUDIT PASS** (« schicht_bestaetigt au nom de Jonas Weber ») et
**NOTIFICATION PASS** (« Jonas Weber: bestätigt »). **La porte a confirmé, l'a
journalisé et l'a annoncé.** Le lecteur, lui, appelle la logique **de l'app
elle-même** (`leser.mjs:29` importe `wochenStatus` de
`src/modules/bestaetigung/logic.js:210`) — donc c'est aussi ce que l'écran
montrerait.

**LE DISCRIMINANT N'EST PAS LA PORTE, C'EST LA SEMAINE** — lectures
`soll = bestätigt` sur `bestaetigungRepository.antwort`, jour par jour :

| semaine | lectures vertes / rouges |
|---|---|
| **23.11-29.11** (26, 27, 28, 29.11) | **177 / 0** |
| **30.11-06.12** (30.11 → 06.12) | **0 / 178** |
| **07.12-13.12** (07, 08, 09.12) | **27 / 27** |

**Un défaut de la porte ne peut pas être parfaitement en forme de semaine.** La
semaine 30.11-06.12 du monde semé ne porte pas ce contre quoi la confirmation
s'écrit (la clef de `wochenStatus` : `conf2[wKey(week.tag, e.name)]` puis
`proSchicht[sKey(e)]`). **Première chose à regarder : le plan de cette semaine,
pas la porte.** Et la semaine 07.12-13.12, à moitié verte, se juge **par Schicht**
et non par semaine : je le dis plutôt que de lisser.

### `D-MONDE-SANS-LA-LIGNE` — 112 causes

La ligne que la lecture cherche n'est pas dans le monde : 0 ligne au registre,
semaine absente du plan, Schicht absente. §2 : « l'objet est mis dans le monde ou
dans l'outil. »

---

## CONS. LES CONSÉQUENCES — 288 gestes, et pourquoi elles ne se comptent pas deux fois

`D-LECTURE-SUITE-DU-REFUS` — **608 causes**. La lecture ne trouve rien **parce
que** la porte a refusé alors que le geste attendait qu'elle accepte. Ce n'est pas
un défaut de plus : c'est la même faute, vue par un autre instrument. Elle se
corrige avec la cause du refus, et **jamais seule**.

**Et la vérification qui empêche qu'une conséquence cache un défaut** : le
contrôle qui dit « le geste n'écrit rien dans l'état » n'est **JAMAIS** la seule
cause d'un geste FAIL — **0 sur 105, mesuré**. La vraie question voyage toujours
avec une autre cause du même geste.

---

## TROU. **STALE VERSION/CAS** — 189 causes, **ZÉRO FAIL** — ni défaut, ni bruit : une absence de mesure

### `D-STALE-VERSION-HORS-BANC` — 189 causes — **chez K9, K2 et K12**

**Les 189 causes sont NICHT_SPIELBAR. Pas une seule n'est FAIL.** La famille
entière n'a jamais rien éprouvé — et ce n'est pas une faute du banc : **c'est la
source qui l'explique, et je l'ai lue.**

Le refus de collision vit derrière une double condition :

```js
// src/lib/storage.js:682  (la ligne que le contrôle cite est la 691)
// — la 679 que j'avais écrite était fausse de trois lignes : A2 l'a relevée
//   au train 78, elle est corrigée ici et sur ma page.
if(!DEMO && istTeamModus() && nachKollision.has(key) && !versionen.has(key)){
  …
  const k=new Error("Kollision (veraltet): "+key); k.kollision=true; throw k; }
```

Et le bac à sable du banc pose, à son ouverture :

```js
// scripts/v10/lauf4/banc/sandkasten.mjs:69
setDemo(true);
```

**`DEMO` est vrai au banc, donc `!DEMO` est faux : la garde ne peut JAMAIS être
atteinte.** Le contrôle le dit avec les mots justes — « la seconde écriture
passe : en MEM la version du magasin est inerte (storage.js:691), l'essai se
juge à l'écran » — et il a raison de s'abstenir plutôt que de rougir.

| | |
|---|---|
| contrôles STALE VERSION joués | **189** |
| contrôles qui ont éprouvé quelque chose | **0** |
| défauts de collision trouvés dans la campagne | **0 — parce qu'aucun n'a été cherché** |

**LA GARDE DE CONCURRENCE DE L'APPLICATION EST AUJOURD'HUI SANS AUCUNE
COUVERTURE AU BANC**, et un zéro né de l'absence de mesure ne se lit pas comme un
zéro né de la mesure. K2 l'avait déjà écrit du passage précédent
(`banc/pruefer.mjs:210-212` : « 217 échecs sur 217 étaient "la PREMIÈRE écriture
est refusée". Pas un seul défaut de collision »). Le nouveau passage a remplacé
**217 faux rouges par 189 abstentions justes** : c'est un progrès de
l'instrument, et **toujours pas une mesure de l'app.**

**POURQUOI CETTE FAMILLE A SA PROPRE CLASSE, et n'est pas rangée en
`D-CONTROLE-INJOUABLE`** : « injouable » se lit « il n'y avait rien à éprouver
ici ». Or ici il y avait tout à éprouver, et c'est le MONDE du banc qui
l'interdit. Confondre les deux, c'est perdre la seule trace de ce trou.

**OÙ ELLE SE MESURERA, ET PAR QUI :**
- **K9 — à l'écran, en mode équipe.** C'est le seul endroit où `!DEMO &&
  istTeamModus()` est vrai. Les 189 essais sont à jouer en phase D ou E. Ils ne
  doivent **pas** disparaître du registre : ils doivent y porter « banc :
  injouable par dessein · écran : à jouer ».
- **K2 — si un monde en mode équipe est possible au banc**, la famille y
  redevient jouable d'un coup : **189 contrôles pour une bascule de monde.**
  C'est la correction la plus rentable de tout le registre.
- **K12 — au Gate Sweep**, cette famille se lit **TROU** : jamais verte, jamais
  rouge. 189 colonnes vides sont une information ; 189 colonnes vertes seraient
  un mensonge.

---

## LES DOMAINES — **ATTRIBUÉS PAR COORD LE 15.10.2026, RÈGLE DU DOMAINE**

COORD n'a pas attribué les treize modules un par un : elle a donné **la règle**,
et M4 l'a appliquée sur la file. **Ce n'est pas une proposition de M4 : c'est une
attribution. Personne ne la rediscute.**

> « Le domaine du module décide, exactement comme le §3 découpe déjà : véhicules,
> trajets partagés, matériel, logement, coordination, administration → **D3**.
> Paie, finances, bureau, Leistungsnachweise, i18n → **D2**. Plan, Schicht,
> carburant, notifications → **D1**. Et **tout ce dont le défaut EST
> l'idempotence → D-IDEM**, quel que soit son domaine. » — COORD, 15.10.2026

| module du registre | domaine | lot | d'où |
|---|---|---|---|
| `data` (planung), `bestaetigung`, `durchfuehrung`, `abwesenheit`, `kraftstoff`, `notifications` | plan, Schicht, carburant, notifications | **D1** | §3 |
| `einsatzsteuerung` | le plan de l'Einsatz | **D1** | règle du 15.10 |
| `lohn` (y compris `buero.js`), `ln`, `statistik`, `dateien`, `smart` (woerterbuch = i18n), `abschluss` | paie, finances, bureau, LN, i18n | **D2** | §3 |
| `zeitbefund` | Zeiterfassung — ce qu'elle corrige entre dans la paie | **D2** | règle du 15.10 |
| `koordination`, `todo`, `verwaltung`, `material`, `fuhrpark`, `unterkunft` | coordination, administration, matériel, véhicules, logement | **D3** | §3 |
| **`fahrgemeinschaft`** | trajets partagés — **COORD l'a nommé elle-même** | **D3** | règle du 15.10 |
| `datencenter`, `verlauf`, `dokumentation` | administration : les réglages, le journal, les documents | **D3** | règle du 15.10 |
| *tout défaut qui EST l'idempotence* (`D-IDEM-PATRON`, `D-IDEM-SANS-GARDE`, `D-IDEM-CREATION`) | — | **D-IDEM** | règle du 15.10 |

**`fahrgemeinschaftenRepository.empfangBestaetigen` et ses 19 gestes vont donc à
D3**, avec le reste de `D-AVIS-QUI-NE-PART-PAS` de ce module.

### LES SEPT MODULES QUI RÉSISTENT À LA RÈGLE — **ils sont à COORD**

Sa phrase : *« si un module résiste à la règle, il est à moi : nomme-le et je le
prends »*. Les voici, **20 gestes-défauts**, et le mot qui les fait résister :

| module | ce qu'il est | pourquoi la règle ne le range pas |
|---|---|---|
| `anschlaege` | Schwarzes Brett (Aushänge) | une **communication** : ni un plan, ni une paie, ni l'administration |
| `antraege` | les Anträge | **Urlaub tire vers D1, Vorschuss vers D2** : le module porte les deux |
| `chat` | les fils et les boîtes | une **communication** |
| `demo` | le mode démo | un geste **système**, pas un métier |
| `lib` | `dokumentAblage`, `backup`, `ketten`, `nichtkonformitaeten` | le domaine dépend de **la fonction**, pas du fichier |
| `notation` | Bewertungen & Schuldfrage | ni plan, ni paie, ni administration |
| `projekte` | Projekte & Kataloge | **les prix tirent vers D2, les catalogues vers D3** |

**M4 ne les tranche pas de sa propre autorité** : l'outil les route vers
`COORD (module qui résiste à la règle)`, et un seul mot dans la table `DOMAINE`
de `outils/M4/file-des-defauts.mjs` les déplace dès que COORD a dit où.

---

## CE QUI N'ENTRE PAS DANS CETTE FILE, ET POURQUOI — les faux rouges nommés

Deux familles de rouges existent au banc et **ne sont pas des défauts d'app**.
COORD les a nommées le 15.10 ; elles sont écrites ici pour que personne ne les
range chez D1, D2 ou D3 :

1. **Les 3 rouges de `v10.oeil-sol-propre-port-libre.test.js`** — cause : `dist/`
   absent. **`npm run build` d'abord** (4,4 s mesurées), et ils tombent. Ce ne
   sont pas des défauts d'app et ils n'entrent pas dans la file.
2. **Les chemins coupés sur « / » en dur, sous Windows** — le banc du train
   tourne sous Windows et ces coupures y rendent de faux rouges. **Ce n'est pas
   un défaut d'app** : le lot neuf **ENV** les chasse. Qui en trouve un l'envoie
   à ENV, pas à la file.

---

## CE QUE CETTE FILE NE MESURE PAS, ET QUI RESTE À QUELQU'UN

- **Les gestes qui ne sont pas FAIL.** 870 `NICHT_SPIELBAR`, 615 `MONDE`, 21
  `FEHLER` : hors du mandat de M4, et ils ne sont pas verts pour autant.
- **La phase écran n'est pas jouée** (`ecran: null` partout). Les 25 causes de
  `D-ECRAN-NON-RENDU` sont la part visible de cette absence ; les lectures que le
  banc PEUT faire, il les a faites, et elles sont jugées ici.
- ~~**Les verdicts marqués PRÉSUMÉ**~~ — **il n'y en a plus.** Les 55 causes
  classées par lecture de source ont été **REJOUÉES une à une le 15.10** sur
  ordre de Wilfrid : **55 CONFIRMÉES, 0 infirmée, 0 non atteinte**. Voir §LE
  REJEU DES 55 VERDICTS PRÉSUMÉS et `BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl`.
- **La garde de concurrence de l'app — 189 contrôles, 0 mesure.** Voir la §TROU.
  Ce n'est pas que la file ne la mesure pas : c'est que **le banc ne peut pas**
  (`setDemo(true)` contre `if(!DEMO && istTeamModus())`). C'est la seule famille
  de contrôle dont la couverture est NULLE, et elle a sa propre classe pour que
  ce zéro ne se lise jamais comme un vert.
- **Deux questions de fond, pour Wilfrid** (§C, `D-REGISTRE-BON-ACTEUR`) : le
  Qualitätsmanagement peut-il clore une non-conformité qu'il a évaluée ?
  l'Einsatzleitung peut-elle poser une Sofortmaßnahme ? Corriger le registre les
  ferait disparaître sans qu'elles aient été posées.


---

## LE GRELOT PARTAGÉ — pourquoi le registre promet un avis à ONZE portes dont HUIT sont muettes

**CE QUE JE PORTAIS, ET QUI ÉTAIT SANS VALEUR.** Trois lignes de cette file
disaient, de trois portes du registre des non-conformités : *« aucun envoi
d'avis dans la porte »*. C'est vrai au sens littéral et cela ne prouve **rien** :
les trois délèguent toutes au **même geste commun**,
`aendern(id, von, drole, jetzt, machen)`, et ce geste **sonne** —
`src/lib/audit/nichtkonformitaeten.js:848` :

```js
if (r.meldung) await melde(r.meldung, r.rolleDesAktes);
```

**Et le registre avait suivi le délégué avant moi** : il cite exactement cette
ligne 848. C'est la leçon de `belegPruefen` reçue une seconde fois.

**CE QUI EST VRAIMENT EN CAUSE.** Le grelot de `aendern` est **conditionnel** :
il ne part que si la fonction passée a posé un champ `meldung` dans ce qu'elle
rend. **Le registre attribue à onze portes le grelot PARTAGÉ du geste commun,
sans regarder laquelle le remplit.**

| | mesuré le 15.10 |
|---|---|
| sites d'appel de `aendern` | **12** — 9 muettes, 3 sonnantes |
| portes sonnantes du module | **4** — les 3 ci-dessus + `erfassen`, qui sonne directement (`:486`) |
| portes pour lesquelles le registre cite `:848` | **11** |
| … dont **muettes** | **8** |
| muettes **jouées** au banc | **4** → **4 FAIL sur 4** |
| sonnantes **jouées** au banc | **1** → **1 PASS sur 1** |
| **séparation** | **5 sur 5, zéro exception** |

Instrument : **`outils/M4/aendern-meldung.mjs`**, lecture seule, **EXIT=0** — et
il **sort à 1** si une muette passait ou si une sonnante échouait. La condition
est donc **réfutable**, comme celle de `empfangBestaetigen`.

**LA LOI DES DEUX COLONNES, VÉRIFIÉE :**

- **la maison dit pourquoi** — `nichtkonformitaeten.js:644-659`, écrit au site de
  la seule cloche ajoutée depuis : « *c'est ici, et nulle part ailleurs, que
  quelqu'un apprend qu'une vérification est due* » et « *LA CLOCHE DIT LE FAIT
  UNE FOIS, la file porte l'état* ». Le critère est **nommé** : sonne l'acte qui
  met un **devoir** sur un tiers ;
- **les sœurs font pareil** — **9 des 12** portes du même geste commun sont
  muettes. Ce n'est pas l'exception, c'est **la règle de ce module**.

Les deux colonnes tiennent : **`D-REGISTRE-GRELOT-PARTAGE`, classe C, chez K4**,
4 causes (`sofortmassnahme`, `ursacheFesthalten`, `massnahmeHinzufuegen`,
`erklaerungZurueckziehen`). **Le remède est au registre : déclarer `N0` pour les
huit muettes** — le code `N0` existe déjà dans le contrôle (`pruefer.mjs:523`) et
rend alors un PASS motivé « *N0 : aucun avis ne part* » au lieu d'un rouge.

---

## LES TROIS FAUTES DE `tagSetzen` — et ce qu'elles m'ont appris

`unterkunftRepository.tagSetzen` est la quatrième ligne « aucun envoi dans le
corps ». **Je me suis trompé trois fois sur cette seule ligne, et chaque fois
c'est une mesure qui me l'a dit, jamais un raisonnement.** Elle est désormais
tranchée — **`D-OBJET-DESIGNE-UN-INCONNU`, classe C, chez K2** — mais les trois
fautes restent écrites, parce qu'elles valent plus que le résultat.

1. **« Aucun envoi dans le corps » : faux.** Le corps délègue, à `:469` —
   `for (const { u, b } of neuOhneKonto) await meldeBelegungOhneKonto(u, b);` —
   et le délégué sonne trois profils (`:854-862`). **Le registre citait `:858`
   depuis le début.**
2. **J'ai affirmé avant de jouer.** J'avais écrit que l'occupation née porterait
   un `maId` — donc que l'app avait raison de se taire — en me fiant au Verlauf
   relu par le lecteur du banc (`soll: "tag_gesetzt"`, `ok: true`). Or `:471`
   écrit `aktion: unterkunftId ? "tag_gesetzt" : "tag_entfernt"` : **l'intitulé
   ne dépend que de la présence de l'argument, jamais de l'effet.** Les pas
   réels vivent dans `details.schritte`.
   > **UN INTITULÉ DE JOURNAL N'EST PAS UNE MESURE DE L'EFFET.** J'ai cru l'app
   > sur son propre libellé.
3. **ET LA TROISIÈME EST LA PLUS GRAVE, PARCE QUE J'AI FAILLI L'INSCRIRE.**
   Mes deux premiers rejeux ont rendu « zéro occupation née » puis « zéro
   maison », et j'allais écrire un défaut de monde : *« `state:unterkunft` est
   absent des 29 instantanés, le banc ne porte aucune Unterkunft »*. **C'était
   mon lecteur, pas le monde** : l'état vit sous **`zustand.mem`** et non à la
   racine (`sandkasten.mjs:59`, `{ mem, meldungen }`). **Les quatre maisons sont
   là, dans les vingt-neuf instantanés.** Le faux défaut avait déjà un nom et une
   ligne dans le moteur ; **je l'ai retiré moi-même avant de pousser.**
   > **AVANT DE CONCLURE D'UN ZÉRO, PROUVER QUE LE LECTEUR VOIT QUELQUE CHOSE.**
   > Un zéro rendu par un mauvais lecteur ressemble trait pour trait à un zéro
   > du monde — et il est bien plus facile à publier.

**CE QUE LA DEUXIÈME FAUTE A QUAND MÊME DONNÉ, et qui reste vrai :** la clause
`maisons > 0`, posée **uniquement** pour que la cause soit prouvée et non
supposée, est ce qui m'a arrêté. **Une clause écrite contre sa propre conclusion
vaut plus que la conclusion.**

### ET VOICI CE QUE LA MESURE DIT, AVEC LE BON LECTEUR — banc **VERT**

| | mesuré |
|---|---|
| maisons dans le monde du jour | **4** |
| occupations **nées** du geste | **0** |
| le **seul pas** fait | `{ aktion: "umgezogen", haus: "VT2609-U01 Mannheim", vorher: "2026-11-26→2026-12-09", nachher: "2026-11-26→2026-11-26" }` |
| avis partis | **0** · **0** destinataire inconnu — et le journal du module portait **336 `ohne Empfänger`** qui **NE SONT PAS DE CE GESTE** : voir §LE CRI QUI COMPTAIT LES REMISES |

**ET C'EST CE SEUL PAS QUI TRANCHE.** `umgezogen` ne peut venir **que** de la
branche des AUTRES maisons, `if (u.id !== unterkunftId)` (`:443`). Il a été pris
**dans U01**, donc l'`unterkunftId` du geste **ne vaut pas** l'identifiant d'U01.
La branche de la maison **CIBLE** — la seule qui sonne — n'a donc jamais pu être
prise : **le geste désigne une maison qui n'existe pas.** La porte est **exposée**
(déclarée `({…}, akteur)`) et appelée **en mode objet** avec un objet unique dont
l'`unterkunftId` est fabriqué.

> **LE REGISTRE A RAISON** de citer `:858`, **L'APP A RAISON** de ne rien
> annoncer, et le rouge est à **la forme de l'appel**. C'est **K2**, pas K3, pas
> l'app — et la nuance compte, parce qu'elle ne se corrige pas au même endroit.

---

## LA GARDE INTERROGÉE SUR UN CHAMP OPTIONNEL — **trois lignes renommées, et D2 a corrigé son propre verdict contre elle**

**D2 m'avait rendu ces gestes comme « pas un défaut »**, par l'asymétrie
d'instrument. **C'était vrai et ce n'était pas tout** : sous l'instrument cassé
il y a un vrai trou d'app. Ses mots, que COORD me relaie : *« c'était trop court,
et c'est exactement pour ça qu'il ne faut pas rayer les lignes sur ma parole
d'hier. »* **Les trois lignes ne se rayent pas, elles se renomment.**

**J'AI RELU SES SIX FAITS DANS LA SOURCE AVANT DE RENOMMER** (S-072 : la mesure
du comportement est la sienne, la lecture de source est la mienne) :

| fait | vérifié à |
|---|---|
| `bestaetigen` déclare **`zrVon = null` dans sa signature même** | `src/modules/ln/rechnungRepository.js:102` |
| … et interroge le verrou avec | `:122` — `const zuBest = await rechnungMonatVerriegelt(zrVon);` |
| `zeitraumZuordnen` déclare **`von` sans défaut** — donc `undefined` | `:149` |
| … et interroge le verrou avec | `:163` — `const zuZeitraum = await rechnungMonatVerriegelt(von);` |
| le verrou **rend `null`** dès que l'argument n'est pas une date | `if (!/^\d{4}-\d{2}$/.test(m)) return null;` |
| **la sœur fait l'inverse, 50 lignes plus bas** : `ablehnen` n'a **aucun** paramètre de période et juge pourtant le mois, **en le lisant dans la CLÉ DU KASTEN** | `:192`, puis `:205-206` — regex, puis `` `20${wo[3]}-${wo[2]}-01` `` |

> **« LE DOUTE NE REFUSE JAMAIS »**, écrite en code. Mois clos + geste sans
> Leistungszeitraum → l'attribution passe, **`err: null`** : **de l'argent se
> rattache à un mois arrêté sans que rien ne parle.** Mesure de D2, banc
> `d2-la-garde-interrogee-sur-un-champ-optionnel`, **13/13** — **citée, pas
> recopiée.**

**LA LOI DES DEUX COLONNES TRANCHE, ET ELLE DIT DÉFAUT** : **aucune raison
écrite** n'accompagne l'asymétrie, **et la sœur fait l'inverse dans le même
fichier**. Le mois était donc disponible aux trois portes **depuis le début**.
→ **`D-GARDE-SUR-CHAMP-OPTIONNEL`, classe A, 3 gestes, chez D2.**

**ET LA POSE N'EST PAS À NOUS.** Resserrer ce verrou change ce que l'app
**REFUSE SUR DE L'ARGENT**, et c'est mot pour mot la raison de la décision écrite
de Wilfrid du **12.10.2026 sur n°466**. **Mais ce n'est PAS n°466** : là la
période était **donnée** (début ouvert, fin close, et le verrou ne juge que le
début) ; **ici elle n'est pas donnée du tout.** Deux lignes distinctes sous la
même décision, et celle-ci **attend son mot**.

**ET LA FORME DU REMÈDE COMPTE, PARCE QUE L'ÉVIDENTE FAIT ROUGIR MES PROPRES
BANCS.** D2 a mesuré le coût chez moi avant de proposer, et je l'ai vérifié :

| ce qui rougirait | où |
|---|---|
| `toContain("const zuBest = await rechnungMonatVerriegelt(zrVon);")` | `befunde-05`, l. 95 |
| `toContain("const zuZeitraum = await rechnungMonatVerriegelt(von);")` | `befunde-05`, l. 96 |
| `indexOf("const zuBest = await rechnungMonatVerriegelt(zrVon);")` | `befunde-05`, l. 102 |
| `expect(appels).toEqual(["zrVon", "von", "\`20${wo[3]}-${wo[2]}-01\`"])` | `befunde-05`, l. 119 |
| le même `indexOf`, refigé | `befunde-02`, l. 225 |

**La forme qui laisse les cinq vertes : ne pas toucher au site d'appel, et mettre
le repli DANS LE DÉFAUT DE DÉSTRUCTURATION** — `zrVon = monatAusKastenDatum(key)`,
`von = monatAusKastenDatum(keys[0])`, **l'aide posée en fin de fichier** pour
qu'aucune ligne citée ne bouge, lisant le mois dans la clé exactement comme
`ablehnen`. **J'ai vérifié les deux prémisses : `key` et `keys` sont déstructurés
AVANT `zrVon` et `von` dans les deux signatures**, donc le défaut peut les lire.
**La pose devient une relecture, et mes deux bancs n'ont rien à re-mesurer.**

**ET LES DEUX LIMITES DU REMÈDE, dites plutôt que cachées** (de D2) : un appelant
qui passerait `zrVon: null` **explicitement** contournerait le défaut — **mesuré,
aucun ne le fait**, six sites nommés (`hooks.js:984/1024/1074/1108`,
`BaustellenPostfach.jsx:315`, `App.jsx:16955`) · et sa section ④ passera de « ça
PASSE » à « ça REFUSE » : **ce sont les clauses qui doivent tomber le jour de la
pose.**

**ET LE REMÈDE N'A PAS ÉTÉ EXÉCUTÉ.** D2 a voulu l'appliquer puis revenir en
arrière, pour livrer un remède prouvé et non rédigé ; son garde-fou l'a refusé
comme modification d'une ressource partagée, **et elle ne l'a pas contourné.**
Appliquer une minute un correctif que Wilfrid a différé n'est à personne ici.
**Le remède est donc mesuré sur le code d'aujourd'hui, pas posé — et cette ligne
le dit.**

### CE QUE CETTE HAUSSE EST, ET CE QU'ELLE N'EST PAS

**La part d'app passe de 295 à 298 gestes.** Aucune ligne d'app n'a changé :
**c'est D2 qui a corrigé son propre verdict, contre elle.** La règle de Wilfrid
vaut dans les deux sens, et c'est le sens le moins confortable :

> **UN FAIL QUI APPARAÎT PARCE QU'UN LOT A CORRIGÉ SON PROPRE VERDICT N'EST PAS
> UNE RÉGRESSION DE L'APP : C'EST LA FILE QUI DEVIENT JUSTE. Il se dit ainsi.**

---

## `todoSpeichern` TRANCHÉE PAR LES SŒURS — et « l'écran le porte toujours » cesse d'être une affirmation

La porte sonne, **sous trois conditions** (`koordination/repository.js:365`) :

```js
if (!alt && neu.quelle === "zugewiesen" && neu.besitzerRolle)
  await melde(aufgabeZugewiesenNotif(…));
```

**LES DEUX COLONNES, VÉRIFIÉES :**

- **la maison dit pourquoi**, juste au-dessus (`:363-364`) : « *Wortlaut 18.07 :
  une NOUVELLE tâche assignée à une Abteilung → ce profil reçoit la notification
  (organiser + tenir la Frist).* » **Les trois conjonctions y sont nommées une à
  une** : NOUVELLE (`!alt`), ASSIGNÉE (`quelle`), À UNE ABTEILUNG
  (`besitzerRolle`) ;
- **les sœurs font pareil** : **18 sites d'envoi** dans ce module, et le
  déclenchement conditionnel est la norme.

**CE QUE LES QUATRE GESTES PORTAIENT**, lu dans le Drehbuch :

| geste (2026-12-10, `woche3`) | `besitzerRolle` | `id` | `zugewiesenVon` | `quelle` |
|---|---|---|---|---|
| `onboarding-aufgaben\|M16` | `verwaltung` | — | `Teamleiter` | **absent** |
| `onboarding-aufgabe\|M16-lohn` | `lohn` | — | `Teamleiter` | **absent** |
| `onboarding-aufgabe\|M16-einsatz` | `einsatzleiter` | — | `Teamleiter` | **absent** |
| `onboarding-aufgabe\|KA-VT2603` | `fuhrpark` | — | `Teamleiter` | **absent** |

Les quatre portent `besitzerRolle`, aucune ne porte d'`id` (donc `!alt` est
vrai) : **la condition ne tombe que sur `quelle`.**

**ET LA SECONDE QUESTION — CELLE QUI SÉPARE LE DREHBUCH DE L'APP — A UNE RÉPONSE
DANS LA SOURCE.** J'écrivais depuis le début « *l'écran les porte toujours* » :
c'était une **affirmation**. C'est désormais une **mesure**
(`outils/M4/quelle-sans-zugewiesen.mjs`, **EXIT=0**) :

| | mesuré |
|---|---|
| `GfCockpit.jsx:346` | `quelle: "zugewiesen", zugewiesenVon: akteur,` |
| `TeamleiterBereich.jsx:521` | `quelle: "zugewiesen", zugewiesenVon: akteur,` |
| gestes de tout le Drehbuch portant `zugewiesenVon` **sans** `quelle` | **4** |
| … et ce sont exactement les 4 en échec, tous dans `2026-12-10.woche3.json`, tous des créations | **4/4** |

> **LES DEUX SEULS ÉCRANS QUI ASSIGNENT UNE TÂCHE POSENT LES DEUX CHAMPS SUR LA
> MÊME LIGNE.** Donc un geste qui dit « assignée **par** » sans dire
> « **assignée** » est une forme que **l'app ne peut pas produire**. C'est un
> défaut de **Drehbuch**, et il est détectable mécaniquement.

**LA LIGNE NE CHANGE PAS DE NOM** — `D-GESTE-SANS-LA-CONDITION-DE-L-AVIS`,
classe DB, chez l'écrivain du jour — **elle change de force** : ma
classification était juste, et ce qui lui manquait était sa preuve. L'outil
**sort à 1** si un écran cesse de poser les deux champs ensemble, ou si l'un des
quatre gestes portait un `id` (la condition tomberait alors pour une autre
raison et mon diagnostic serait trop court).

*Le second membre de cette famille — `maId` pour le refus d'un
Leistungsnachweis, `ln/managementRepository.js:487` — n'est pas couvert par cet
outil et reste sur sa lecture de source.*

---

## LA FORME DE L'ÉVEIL — **cherchée, et elle n'est pas dans mes relevés. Le zéro est payé d'avance.**

COORD a posé la question le 15.10, et elle est la seule de la campagne qui
puisse montrer **un vert né de la cécité d'un instrument** :

> **UN PASS NÉ DE « RIEN N'A ÉTÉ MESURÉ » QUI DEVIENT FAIL QUAND LA CHOSE EST
> ENFIN MESURÉE N'EST PAS UNE RÉGRESSION : C'EST L'INSTRUMENT QUI S'ÉVEILLE.**

Partout où un contrôle passe de `NICHT_SPIELBAR` à PASS entre deux relevés, le
FAIL d'un contrôle **voisin** sur la même ligne peut être un éveil et non un
défaut. **Instrument : `outils/M4/eveil-de-l-instrument.mjs`, EXIT=0.**

### ① LA RÈGLE SE PAIE D'ABORD — ce que mon lecteur VOIT

COORD l'a exigé dans ces termes : *« prouve que ton lecteur voit des
`NICHT_SPIELBAR` avant de me dire qu'il n'en voit aucun qui bouge. »* **C'est ma
propre règle du jour, retournée contre moi, et elle est juste.** L'outil **sort
à 1** si l'un de ces comptes est nul :

| ce que le lecteur voit | mesuré |
|---|---|
| cellules du registre portant un geste | **5 656** (sur 7 392 ; les 1 736 autres sont `nicht gespielt`/`ohne Objekt` — pas de geste, rien à comparer) |
| fichiers de preuve lus · lignes | **28** · **6 783** |
| gestes du registre **retrouvés** dans la preuve | **5 656 sur 5 656** |
| `NICHT_SPIELBAR` vus **au registre** | **2 802** |
| `NICHT_SPIELBAR` vus **dans la preuve** | **3 398** |

### ② ET LE RÉSULTAT EST UN ZÉRO PLUS FORT QUE CELUI QU'ON ME DEMANDAIT

**Zéro éveil — et zéro transition, de quelque forme que ce soit.** Sur les 5 656
cellules appariées, **le registre figé et la preuve vivante d'aujourd'hui
s'accordent sur chacune** : aucun contrôle n'a changé de verdict, ni de
`NICHT_SPIELBAR` vers PASS, ni dans aucun autre sens.

**POURQUOI CE N'EST PAS LÀ QU'IL FAUT REGARDER, ET JE L'AI MESURÉ AUSSI :** la
colonne `banc` du registre **au `HEAD` et à la tête `f4cb8e523` que K12 a lue
est identique sur les 7 392 cellules, zéro transition.** Comparer deux versions
du registre ne pouvait donc rien montrer. Les deux relevés que j'ai vraiment
opposés sont **le registre figé** contre **les 28 fichiers de preuve
d'aujourd'hui** — K12 en avait lu **21 / 6 773**, j'en ai **28 / 6 783**, donc
le relevé a bougé, et l'appariement se fait **par l'identifiant du geste, jamais
par le numéro de ligne.**

> **LA FORME EXISTE PEUT-ÊTRE, MAIS PAS DANS MES RELEVÉS.** Le cas
> `lohnexport.js` que COORD décrit — AUDIT `NICHT_SPIELBAR` + IDEMPOTENCE PASS
> dans trois preuves, puis AUDIT PASS + IDEMPOTENCE FAIL — vient donc de relevés
> que je ne détiens pas. **Je rends le zéro avec son lecteur prouvé, et je
> n'invente pas la cause de ce que je ne vois pas.**

---

## LES 466 CELLULES DE K12 — **couvertes en entier, et les 223 sans lot n'ont aucun défaut d'app**

| | mesuré |
|---|---|
| cellules FAIL du relevé de K12 | **466** (297 portes) |
| … dont le geste **est** dans ma file | **466 sur 466** |
| … dont le geste porte un **FAIL non rangé** | **0** |

**Les 466 ne demandent donc aucun tri neuf** : elles vivent déjà dans mes 2 579
gestes, toutes rangées.

**ET LA QUESTION QUE K12 LAISSAIT OUVERTE A UNE RÉPONSE.** Son relevé porte
**223 cellules sans lot** (`lotEmpfohlen: ""`, motif « *module absent du partage
du §3 — propriétaire à signer par la coordination* »). Mesuré sur ma file :

> **AUCUN DES 223 GESTES NE PORTE UN SEUL DÉFAUT D'APP.** Les 223 sont absents
> de `BEFUNDE-M4-PART-D-APP.jsonl` en entier.

Leurs causes, telles que ma file les nomme — **toutes instrument, registre ou
Drehbuch** :

| cause | cellules |
|---|---|
| `D-CONTROLE-SUR-REFUS` | 80 |
| `D-LECTURE-NEGATION` | 67 |
| `D-CONTROLE-INJOUABLE` | 66 |
| `D-APPEL-PAR-OBJET` | 57 |
| `D-AUDIT-LIBELLE` | 47 |
| `D-LECTURE-SUITE-DU-REFUS` · `D-REGISTRE-M2` | 40 · 40 |
| `D-IDEM-CREATION` | 35 |
| `D-DREHBUCH-ENTREE-REFUSEE` | 20 |
| (puis `D-VERSION-PERIMEE` 13, `D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE` 10, `D-IDEM-PATRON` 9, `D-MOT-D-ETAT` 7, `D-CONTROLE-SANS-ECRITURE` 7) | |

*(Les comptes sont ceux des défauts portés par les gestes de ces 223 cellules ;
un geste peut en porter plusieurs.)* **Il n'y a donc pas de propriétaire d'app à
signer pour ces 223 : il n'y a pas de défaut d'app à attribuer.**

---

## LES 3 042 CELLULES `BLOCKED`, PARTAGÉES — **la moitié se ferme, et mon hypothèse de départ avait zéro membre**

C'est la plus grosse masse non jugée de la campagne : **3 042 cellules** du
registre dont le banc n'a rendu **ni vert ni rouge**, sur **517 portes** et
**11 contrôles**. Un BLOCKED se lit facilement comme « rien à signaler », et il
ne dit rien du tout. **Instrument : `outils/M4/blocked-partage.mjs`, EXIT=0,
sortie dans `BLOCKED-PARTAGE-M4.json`.**

### ① MON HYPOTHÈSE ÉTAIT FAUSSE, ET JE L'ÉCRIS AVANT LE RÉSULTAT

J'avais annoncé que je chercherais **« les BLOCKED sans raison nommée »**, en
écrivant qu'*« un BLOCKED sans raison nommée est un trou de couverture qui se lit
comme un vert »*. Mesuré :

| ce que le lecteur voit | mesuré |
|---|---|
| cellules `BLOCKED` | **3 042** · 517 portes · 11 contrôles |
| … dont statut `NICHT_SPIELBAR` | **2 905** |
| … avec un `grund` **non vide** | **3 042** |
| … avec un `grund` **VIDE** | **0** |
| … portant un geste nommé | **3 042** |

> **LE BANC NE BLOQUE JAMAIS EN SILENCE.** La famille que je cherchais a **zéro
> membre**, et c'est **à l'honneur de l'instrument.** Ce qui restait à faire
> n'était pas de trouver des trous muets, c'était **le partage** — et l'outil
> **refuse de deviner** : une seule cellule hors famille le fait sortir à 1.

### ② LE PARTAGE — **19 familles, 3 042 sur 3 042, zéro non classée**

**MOITIÉ-MOITIÉ : 1 535 trous qui se ferment · 1 507 non-jouabilités justes.**

| cellules | famille | se ferme chez | quoi |
|---|---|---|---|
| **474** · 293 gestes · **58 portes** | `ENTREE-QUI-DECRIT-PORTE-A-UN-OBJET` | **écrivain du jour** | la porte prend bien un objet unique : c'est l'ENTRÉE DU GESTE qui décrit sa donnée au lieu de la porter |
| **131** · 91 gestes · **24 portes** | `ENTREE-QUI-DECRIT-PORTE-EXPOSEE` | **K2 · `aufrufer.mjs` · `objet-exposition.mjs`** | la même phrase, mais sur une porte **EXPOSÉE** au sens de K8 : la cause est **la forme de l'appel**, pas l'écriture du geste |
| **406** · 331 gestes · **406 portes** | `RUCKWEG-SANS-INVERSE` | **K4 · le registre** | le contrôle du chemin de retour ne sait pas QUELLE porte défait celle-ci. **UNE CELLULE PAR PORTE, donc UN CHAMP DE REGISTRE PAR PORTE** (`kontrollParameter.RÜCKWEG`) et 406 cellules deviennent mesurables |
| **199** | `VERSION-INERTE-EN-MEM` | K9 à l'écran · K2 · K12 | la garde de collision derrière `if(!DEMO && istTeamModus())` (`storage.js:682`) contre `setDemo(true)` — famille déjà écrite (§TROU) |
| **114** | `MONDE-SANS-L-OBJET-NOMME` | K3 · écrivain | le geste nomme une Aufgabe, un Mitarbeiter, une Zahlung, une semaine absents du monde. **Plusieurs motifs le chiffrent eux-mêmes** (« 5 au registre », « 0 en tout ») : l'objet est **au registre et pas au monde** |
| **56** | `DREHBUCH-CHAMP-MANQUANT` | écrivain du jour | le geste ne porte pas le champ sur lequel le contrôle porte |
| **35** | `GESTE-QUI-PORTE-UNDEFINED` | écrivain du jour | le geste nomme son objet **par le mot « undefined »** : rien ne peut lui répondre. Ce n'est pas un monde incomplet, c'est un geste fautif |
| **35** | `MONDE-SANS-L-OBJET-DU-GESTE` | K3 · écrivain | idem, sur conducteur / Schicht / Rückgabe |
| **33** | `GARDE-DE-DOMAINE-INCONNU` | **K4 · le registre** | le contrôle de droits ne sait pas quel domaine la garde juge |
| **22** | `MODULE-SANS-L-EXPORT-ATTENDU` | K4 · K2 | le banc cherche un export que le module ne porte pas : la porte n'est pas atteignable par le nom que le registre lui donne |
| **17** | `CODE-QUI-RECLAME-UN-ESSAI` | K12 · K2 | le registre déclare un code dont le banc n'a pas l'essai : un essai particulier est **dû** |
| **13** | `MONDE-SANS-LA-CONDITION` | K3 · K2 | le monde ne porte pas l'état que le contrôle exige |

**ET LES NON-JOUABILITÉS JUSTES — 1 507 cellules où le banc a RAISON de ne rien
conclure, et qui ne doivent jamais être comptées comme un manque :**

| cellules | famille | pourquoi c'est juste |
|---|---|---|
| **1 277** | `GESTE-REFUSE` | la porte a REFUSÉ : ni écriture à juger, ni rejeu à faire |
| **101** | `GESTE-SANS-EFFET` | le geste rend « ok » sans rien écrire : pas d'acte à juger |
| **51** | `REFUS-QUI-NE-PARLE-PAS-DU-MOIS` | refus pour une AUTRE raison : le verrou du mois n'est ni confirmé ni démenti |
| **34** | `CODE-DECLARE-AU-REGISTRE` | le registre **déclare** que le contrôle ne porte pas ici, et dit pourquoi (la porte EST le verrou, elle n'écrit pas elle-même au journal, le refus appartient à la porte qui l'appelle, la version est tenue ailleurs) |
| **21** | `TOUS-LES-PROFILS-ECRIVENT` | contrôle du MAUVAIS acteur sur un domaine où tout profil a le droit : **il n'existe pas de mauvais acteur à jouer** |
| **12** | `REFUS-POUR-UNE-AUTRE-RAISON` | refus étranger à ce que le contrôle éprouve (ni collision, ni motif, ni droit) |
| **8** | `DROIT-INRETIRABLE-PAR-DESSEIN` | contrôle du DROIT RETIRÉ EN VOL sur un droit que la maison déclare **`unentziehbar`** (`src/lib/roles.js`, décision Q9) : **il n'y a rien à retirer, l'app est juste par dessein écrit**, et le contrôle n'avait pas à être posé là |
| **3** | `GESTE-EST-UN-REFUS-ATTENDU` | le bon acteur se joue dans un autre geste |

> **CE QUE CE PARTAGE DIT DU THERMOMÈTRE.** La moitié de la masse `BLOCKED` se
> ferme, et **les deux plus gros leviers ne sont pas dans l'app** : 605 entrées
> de geste à réécrire, et **406 cellules qu'un seul champ de registre par porte
> rend mesurables.** Les 1 507 autres ne sont pas un manque : **un contrôle que
> le registre déclare inapplicable, ou posé sur un geste refusé, est juste.**
> Les compter comme un trou gonflerait le travail à faire d'exactement moitié.

---

## LES PORTES INCHANGÉES — **la liste que K9 attendait, et son fichier n'existait nulle part**

COORD a demandé que je pousse `porte-inchangee.mjs`, K9 refusant — **à juste
titre** — de chiffrer sur un fichier absent. **Mesuré : ce fichier n'existait sur
AUCUNE branche ni dans le socle.** Ce n'était donc pas un fichier de moi qui
manquait au socle, **c'était un fichier à écrire.** Il est écrit, avec **sa
définition avant ses nombres**, et la liste est dans `PORTES-INCHANGEES-M4.json`.

**LA DÉFINITION, corrigeable en une ligne** (`M4_PORTE_FENETRE` change la
fenêtre) : une porte est **inchangée** quand le fichier que le registre lui
attribue (`datei`) n'a reçu **aucun commit** dans les 7 derniers jours, **comptés
depuis le dernier commit de la branche et NON depuis l'heure de la machine** —
une liste qui bougerait selon l'heure où on la lit ne serait pas une mesure.

| | mesuré |
|---|---|
| fenêtre | 7 jours, `2026-10-08T04:25:09Z` → `2026-10-15T06:25:09+02:00` |
| commits dans la fenêtre · fichiers bougés | **2 942** · **2 467** |
| portes du registre · portant un fichier · fichier absent du disque | **672** · **672** · **0** |
| **portes INCHANGÉES** | **331** |
| portes changées | **341** |
| modules inchangés **entièrement** | **16** |

**ET CE QUE CETTE LISTE N'EST PAS, dit avant que quelqu'un s'en serve :**

> **« LE FICHIER N'A PAS BOUGÉ » N'EST PAS « LA PORTE N'A PAS BOUGÉ ».** Une
> porte peut **déléguer** son corps à un autre fichier — c'est la leçon que
> `belegPruefen` et les quatre lignes « aucun envoi dans le corps » m'ont
> apprise **trois fois** cette nuit. Le `datei` du registre est la **façade** ;
> ce qu'elle appelle vit souvent ailleurs. **La liste est juste sur le fichier
> qu'elle nomme, et seulement sur lui** — et qui l'utilise pour conclure sur la
> porte doit suivre le délégué, comme j'ai dû le faire quatre fois.

L'outil **sort à 1** si le dépôt ne rend aucun commit dans la fenêtre (auquel cas
« inchangée » ne distinguerait rien et **toutes** les portes le seraient), si
aucune porte ne nomme de fichier, ou si le registre nomme un fichier **absent du
disque** — « inchangé » y serait un artefact.


### ③ ET LA PLUS GROSSE FAMILLE SE SCINDE PAR PROPRIÉTAIRE — **j'allais envoyer 131 cellules au mauvais lot**

Les 605 cellules « l'entrée du geste décrit sa donnée au lieu de la porter » ne
sont **pas 605 corrections**, et elles ne sont **pas d'un seul propriétaire.**
Deux mesures le disent, et aucune n'est de moi :

**① LA CELLULE N'EST PAS L'UNITÉ DU TRAVAIL.** Un geste porte plusieurs
contrôles, et une porte plusieurs gestes : **605 cellules = 373 gestes = 82
portes**, sur 10 modules. L'outil rend désormais **les trois comptes ensemble**
pour chaque famille, afin que personne ne lise une cellule comme une correction.

**② ET LA MESURE DE K8 TRANCHE LE PROPRIÉTAIRE** — citée, pas recopiée (S-072) :
`portes-exposees-K8.json`, « *les portes dont la DÉCLARATION prend 2 arguments ou
plus, et que le banc appelle pourtant avec un objet unique* », **189 portes,
1 216 lignes.** Jointe à la famille :

| | cellules | gestes | portes | **ce que je croyais** |
|---|---|---|---|---|
| la porte est **EXPOSÉE** → la cause est **la forme de l'appel** | **131** | 91 | **24** | ~~K2~~ |
| la porte prend bien **un objet unique** → la cause est **l'entrée du geste** | **474** | 293 | **58** | ~~écrivain du jour~~ |

**ET CE ROUTAGE ÉTAIT FAUX. LA TROISIÈME MESURE L'A RENVERSÉ EN ENTIER, ET JE
L'AVAIS DÉJÀ ANNONCÉ À LA COORDINATION.** Voir §LA CINQUIÈME FOIS, ci-dessous.

> **SANS CETTE JOINTURE J'AURAIS ENVOYÉ LES 605 CELLULES AU MÊME LOT, ET 131
> D'ENTRE ELLES AU MAUVAIS.** C'est la même faute que mes quatre lignes « aucun
> envoi dans le corps », sous une autre forme : **une phrase de motif identique
> peut avoir deux causes, et c'est la source qui les sépare, jamais le motif.**

**ET UN MODULE PORTE À LUI SEUL 41 % DU CÔTÉ DE L'ÉCRIVAIN** : `kraftstoff`,
**195 des 474 cellules**. Puis `unterkunft` 76, `statistik` 64, `zeitbefund` 35,
`lohn` 32, `anschlaege` 27, `projekte` 22, `ln` 9, `fahrgemeinschaft` 7, `lib` 7.
Du côté K2 : `fahrgemeinschaft` 36, `projekte` 35, `unterkunft` 22, `statistik`
18, `lohn` 11, `kraftstoff` 7, `ln` 2.

---

## LE REGISTRE NOMME LA FAÇADE — **191 portes sur 672, écart médian 796 lignes.** Le champ qui manque

**UN SEUL FAIT DE STRUCTURE A PIÉGÉ CINQ INSTRUMENTS CETTE NUIT** (relevé par
COORD) : ma citation à la main, l'extraction automatique de D2, le corps propre
de K12, la sonde de K1 — **et moi quatre fois de plus** sur les lignes « aucun
envoi dans le corps ». La cause est unique et elle est dans le registre :

> **LE REGISTRE PORTE `datei` ET `zeile`, ET ILS NOMMENT LA FAÇADE. AUCUN CHAMP
> NE NOMME LE CORPS.** Chaque instrument refait donc la découverte, et chacun s'y
> trompe une fois.

**LE REMÈDE N'EST PAS DE CORRIGER CINQ INSTRUMENTS**, c'est de donner au registre
le champ qui manque — **`korpus` à côté de `datei`**. Mais un champ ne se demande
pas sur une intuition : **il se demande sur un dénombrement.** Instrument :
`outils/M4/registre-facade-ou-corps.mjs`, **EXIT=0**, sortie
`REGISTRE-FACADE-OU-CORPS-M4.json`.

| ce que le lecteur voit | mesuré |
|---|---|
| portes du registre | **672** |
| … portant un fichier **et** une ligne | **672** |
| … dont le fichier est **lisible** | **672** |
| … dont le nom de méthode est **reconnu à la ligne citée** | **672** |

| le dénombrement | mesuré |
|---|---|
| **façades trouvées** | **197** — soit **29,3 % des portes du registre** |
| … dont le **corps est ailleurs** dans le même fichier | **191** |
| … dont aucun corps n'est trouvé dans le même fichier | 6 |
| **écart médian façade → corps** | **796 lignes** |
| **écart maximal** | **2 662 lignes** |

**PAR MODULE** : `verwaltung` **36**, `kraftstoff` **28**, `koordination` **27**,
`material` **27**, `fuhrpark` **24**, `antraege` 18, `notation` 17, `statistik`
7, `chat` 3, `ln` 2, `bestaetigung` 1, `data` 1.

**LES PIRES, et ils disent à eux seuls pourquoi aucun lecteur ne s'en sort à la
main** — tous dans `src/modules/verwaltung/repository.js` :

| porte | le registre cite | le corps est à | écart |
|---|---|---|---|
| `personalakteTrennen` | `:3161` | `:499` | **2 662** |
| `uebersicht` | `:3107` | `:489` | **2 618** |
| `dokumentLoeschen` | `:3172` | `:829` | **2 343** |
| `dokumentEndgueltigLoeschen` | `:3174` | `:888` | **2 286** |
| `dokumentWiederherstellen` | `:3176` | `:967` | **2 209** |
| `mitarbeiterEntfernt` | `:3157` | `:1009` | **2 148** |

> **PRÈS D'UNE PORTE SUR TROIS EST CITÉE PAR LE REGISTRE À UN ENDROIT QUI N'EST
> PAS SON CORPS, À 796 LIGNES DE DISTANCE EN MÉDIANE.** Ce n'est pas une
> coquille : c'est la cause, unique et mesurée, de cinq instruments trompés et
> de quatre de mes propres fautes. **Un lot qui ouvre une de ces 191 portes voit
> douze lignes qui ne gardent rien, et conclut.**

**ET L'OUTIL QUI REMPLIRAIT LE CHAMP EXISTE DÉJÀ** : `outils/M4/citations-facade.mjs`
— `facadeLongue()` reconnaît une façade qui **délègue son propre nom sans rien
écrire** (ni `sSet`, ni avis, ni garde de rôle ou de mois), et `corpsDe()` trouve
les autres déclarations du même nom. **Il est repris tel quel de l'autre fenêtre
M4** et m'a déjà corrigé **19 citations sur 62**. La pose du champ est à **K4** ;
ce dénombrement est ce dont elle a besoin pour décider.

**ET L'OUTIL SORT À 1 SI AUCUNE FAÇADE N'EST TROUVÉE** — car mon détecteur serait
alors aveugle et son zéro ne vaudrait rien, alors que `belegPruefen` en est une,
mesurée à la main avant lui.


---

## LA CINQUIÈME FOIS — **les 605 ne sont de l'écrivain du jour pour AUCUNE cellule, et j'avais déjà routé**

**CE QUE J'AI FAIT, DANS L'ORDRE, ET LES DEUX PREMIÈRES VERSIONS SONT PARTIES À
LA COORDINATION :**

1. j'ai écrit **« K2 · écrivain du jour »** sur les 605, sans trancher ;
2. la mesure de K8 m'a fait **scinder** — 131 cellules sur portes exposées → K2,
   et **474 → « écrivain du jour »**. **J'ai annoncé ce routage, et la
   coordination a commencé par `kraftstoff` sur ma recommandation** ;
3. **et la troisième mesure l'a renversé en entier.**

**LA MESURE : LES 605 CELLULES, À 100 %, PORTENT SUR DES GESTES QUI VIVENT DANS
LES FICHIERS `<jour>.kontrolle.json`.** 605 sur 605, les 131 exposées comprises.
**Et ces fichiers le disent eux-mêmes, dans leur propre en-tête :**

> « *Engendré par `scripts/v10/lauf4/kontrollen.mjs` (lot **K4**) depuis
> `src/diagnose/gate-sweep.json`, `src/lib/roles.js` et la table `FAKTEN`.
> **Ne pas éditer à la main : relancer le générateur.** */ »

> **DONC PAS UNE DE CES 605 CELLULES N'EST DE L'ÉCRIVAIN DU JOUR — ET
> « RÉÉCRIRE L'ENTRÉE DU GESTE », CE QUE J'AVAIS RECOMMANDÉ, EST INTERDIT PAR
> LE FICHIER LUI-MÊME.**

### CE QUE LE GÉNÉRATEUR MET À LA PLACE DE L'IDENTIFIANT, et c'est l'unité réelle

| | cellules | gabarits distincts |
|---|---|---|
| **accolade** — le NOM du champ, jamais substitué : `{belegId}` | **275** | **20** |
| **chevron** — la DESCRIPTION en prose : `<id de l'Aushang rendu par erstellen>` | **199** | **27** |
| **total** | **474** | **47** |

**13 noms de champ en tout**, dont **`id` 272 fois**, puis `belegId` 42,
`anfrageId` 37, `transaktionId` 32, `verlustId` 13, `bewegungId` 12,
`abrechnungId` 12, `antragId` 12, `projektId` 11, `korrekturId` 11,
`vertragId` 10, `dateiId` 6.

**ET LES GABARITS DISENT TOUS LA MÊME CHOSE** — « *l'id du Befund posé par
`befundAnlegen`* », « *l'id de l'Aushang rendu par `erstellen`* » : **le
générateur sait quel geste antérieur de la chaîne a créé l'objet, et il écrit sa
description au lieu de son identifiant.** Le besoin est unique : **reporter
l'identifiant qu'un geste antérieur de la même chaîne a produit.**

### L'UNITÉ DU TRAVAIL, À TROIS CRANS

| crans | nombre |
|---|---|
| cellules | **605** |
| gestes | **373** |
| portes | **82** |
| **gabarits distincts** | **47** |

**Et par module, en gabarits et non en cellules** : `kraftstoff` 195 cellules →
**13 gabarits** · `unterkunft` 76 → **11** · `statistik` 64 → **4** ·
`zeitbefund` 35 → **6** · `lohn` 32 → **5** · `anschlaege` **27 cellules → 1
SEUL gabarit** · `projekte` 22 → 3 · `ln` 9 → 2 · `fahrgemeinschaft` 7 → 1 ·
`lib` 7 → 1. **Quatre modules se ferment d'un seul gabarit chacun.**

### LA LEÇON, ET JE NE LA PAIE PAS MOINS CHER POUR L'AVOIR DÉJÀ ÉCRITE

> **LE MOTIF NE NOMME PAS LE PROPRIÉTAIRE, LA SOURCE LE NOMME.**

J'avais joint le motif à la mesure de K8 et **je m'étais arrêtée là, satisfaite
d'avoir trouvé DEUX causes là où tout le monde en voyait une** — sans poser la
question d'après : **d'où vient le geste ?** C'est **la dixième espèce appliquée
à moi** : mon fait était juste, ma scission était juste, et **la question
suivante manquait.** Avoir nommé l'espèce ne m'en a pas protégée ; **l'avoir
nommée m'a seulement permis de la reconnaître au cinquième tour au lieu du
dixième.**

**LA SCISSION PAR K8 RESTE VRAIE, MAIS ELLE NE DIT PLUS LE PROPRIÉTAIRE — elle
dit POURQUOI le générateur échoue** : sur une porte **exposée** il se trompe
**aussi** de forme d'appel (la table d'adaptation, **K2**) ; sur une porte à
objet unique, le gabarit n'est **simplement jamais substitué** (**K4**). Les 131
ont donc **deux** causes et les 474 une seule, **mais les 605 ont un seul
propriétaire de premier rang : `kontrollen.mjs`.**

---

## LA COLONNE QUI REND LA FAUTE IMPOSSIBLE — **la nature du geste, et 247 causes que ma table routait mal**

Après la cinquième faute, j'ai cherché **ce qui l'avait rendue possible** plutôt
que de la corriger seule. La réponse est dans ma propre file :

> **MA FILE NOMMAIT LE `tor` ET LE DÉFAUT, ET PAS LA NATURE DU GESTE.** Rien
> n'empêchait donc la faute — ni pour moi, ni pour quiconque relira cette file.

**Chaque ligne porte désormais `geste: { fichier, engendre }`** — le fichier du
Drehbuch où son geste vit, et si ce fichier est **engendré** (reconnu à son
`_note` : « *Engendré par …* »). Elle vaut `null`, et le dit, quand le geste
n'est dans aucun fichier du Drehbuch : **la colonne dit « je ne sais pas » au
lieu de deviner « écrit à la main ».**

### CE QU'ELLE A TROUVÉ IMMÉDIATEMENT

| | mesuré |
|---|---|
| gestes FAIL **engendrés** | **1 485** |
| gestes FAIL **écrits à la main** | **1 094** |
| gestes hors du Drehbuch | **0** |

**ET 247 CAUSES QUE MA TABLE ROUTAIT AU MAUVAIS LOT**, parce qu'elle fixait un
propriétaire **par nom de défaut** alors qu'il dépend de **la nature du geste** :

| défaut | **engendré → K4 · `kontrollen.mjs`** | écrit à la main → écrivain du jour |
|---|---|---|
| `D-DREHBUCH-ENTREE-REFUSEE` | **221** | 171 |
| `D-DREHBUCH-RECHT-ENTZOGEN` | **192** | 5 |
| `D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE` | **25** | 17 |
| `D-GESTE-SANS-LA-CONDITION-DE-L-AVIS` | **1** | 4 |
| `D-GESTE-SANS-CLEF` | 0 | 19 |

**Ma table disait « écrivain du jour » pour quatre d'entre eux et « écrivain des
jours kontrolle » pour `RECHT-ENTZOGEN`** — ce dernier était donc le seul
approximativement juste, et même lui emploie le mot **« écrivain »** pour un
fichier que personne n'écrit. **247 causes partaient au mauvais lot, et 5 dans
l'autre sens.**

### LA CORRECTION EST STRUCTURELLE, PAS LIGNE À LIGNE

Le défaut n'était pas dans les lignes, il était dans **la table** : elle fixait
un propriétaire par défaut. Ces cinq défauts ont désormais un propriétaire
**calculé** (`CHEZ_SELON_NATURE`), et l'engin **imprime le partage à chaque
passage** :

> **UN DÉFAUT DE DREHBUCH SUR UN GESTE ENGENDRÉ N'EST PAS À L'ÉCRIVAIN DU JOUR :
> IL EST AU GÉNÉRATEUR.** Et sur un geste engendré, « corriger le geste » est
> **interdit par l'en-tête du fichier** — il faut corriger le générateur et le
> relancer.

**Aucun des nombres de cette section n'est écrit à la main** : ils sortent de
`node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs`, qui reste à
**EXIT=0, 2 579 / 2 579, zéro non rangé**.

---

## LES 62 GABARITS — **trois mécanismes, pas un, et quatre de mes chiffres corrigés contre moi**

`outils/M4/gabarits-non-substitues.mjs`, **EXIT=0**, sortie
`GABARITS-NON-SUBSTITUES-M4.json`. Lecteur prouvé : **605 cellules, 605 gabarits
lisibles, 82 portes, 373 gestes** — et l'outil **sort à 1** si un seul gabarit
n'entre dans aucun mécanisme.

### ① DEUX DE MES PROPRES CHIFFRES ÉTAIENT FAUX, ET LES DEUX DANS LE SENS QUI M'ARRANGEAIT

1. **J'ai annoncé « 47 gabarits » pour les 605 cellules.** 47 était le compte du
   sous-ensemble de **474**. **Sur les 605 il y en a 62.** Mon nombre minimisait
   le travail à faire ; **je le corrige à la hausse.** (Et la prose de mon propre
   outil disait **62** quand ses trois lignes en totalisaient **59** : **mon
   fichier se contredisait de 3 et je l'ai publié ainsi.** Cause au ④.)
2. **J'ai écrit que le générateur « SAIT quel geste antérieur a créé l'objet et
   écrit sa description au lieu de son identifiant »**, et j'en ai conclu, à la
   coordination : *« s'il le nomme, il peut le résoudre. »* **Mesuré : 18 des 62
   gabarits nomment une porte source** — j'avais d'abord publié **11**, sur un
   texte coupé (④). Ma conclusion ne valait donc ni pour tous, ni pour le
   cinquième que j'avais annoncé ensuite : **elle vaut pour 225 cellules sur
   605.**

### ② ET IL FAUT TROIS MÉCANISMES, QUI NE SE POSENT PAS AU MÊME ENDROIT

| mécanisme | gabarits | cellules | portes | ce qu'il faut |
|---|---|---|---|---|
| **CHAÎNE** — le gabarit **nomme** la porte créatrice (« *posé par `befundAnlegen`* ») | **18** | **225** | 37 | le générateur relit la chaîne du jour et prend l'identifiant que cette porte a rendu. **Il connaît déjà son nom : il l'écrit** |
| **MONDE** — le gabarit **décrit un objet du monde** par ses attributs (« *id du projet VT2609-B03 Karlsruhe* ») | **32** | **178** | 35 | une **requête au monde** sur les attributs décrits, **et non la chaîne** : ce n'est pas le même code |
| **SANS-SOURCE** — le gabarit ne porte **que le nom du champ** (`{belegId}`) | **12** | **202** | 24 | **rien à résoudre mécaniquement** |

> **ET C'EST LE TROISIÈME QUI COMPTE : 202 CELLULES — UN TIERS — NE SE RÉSOLVENT
> PAR AUCUN MÉCANISME, PARCE QUE PERSONNE N'A DIT D'OÙ L'IDENTIFIANT VIENT.**
> `{belegId}`, `{anfrageId}`, `{transaktionId}`, `{verlustId}`, `{bewegungId}`,
> `{dateiId}`, `{clientRequestId}`, `{lohnabzugId}`, `{rueckzahlungId}` : le
> générateur n'a pas écrit une description incomplète, **il a écrit le nom du
> trou.** Celles-là **demandent une décision humaine — nommer la source —
> AVANT tout code.**

**CE QUE CELA CHANGE POUR LE ROUTAGE** : « donner au générateur la substitution
des gabarits » n'est **pas une tâche**, c'en est **trois**, dont une qui n'est
pas du code. **Un lot qui prendrait les 605 d'un bloc buterait sur 202 cellules
au tiers du chemin**, sans savoir qu'elles ne sont pas de même nature que les
403 autres.

### ④ LA CAUSE DES TROIS PREMIERS FAUX : **J'AI CLASSÉ SUR UN TEXTE COUPÉ À 150 CARACTÈRES**

Le champ `banc.beweis.grund` du registre est **tronqué à 150 caractères**. Mesuré :

```
cellules ENTREE-QUI-DECRIT          = 605
dont le `grund` porte un «  … »     = 200          (un tiers)
longueur de ces `grund`             = 150 → 200    (toutes, à la lettre)
valeur ENTIÈRE retrouvée au Drehbuch = 200          · introuvable = 0
```

**Je classais ces 200 sur la mutilation**, et les trois conséquences vont toutes
dans le même sens — **contre mon chiffre** :

| | sur le `grund` coupé (publié) | sur la valeur entière |
|---|---|---|
| CHAÎNE | 11 gabarits · **166** cellules | 18 · **225** |
| MONDE | 35 · **237** | 32 · **178** |
| SANS-SOURCE | **13** · 202 | **12** · 202 |
| gabarits distincts | **59** | **62** |

1. **`« posée par kanalRepository.senden »` perdait son `par …` dans la coupe**, donc
   le gabarit tombait en MONDE au lieu de CHAÎNE : **59 cellules basculent, et
   AUCUNE dans l'autre sens.**
2. **La coupe FUSIONNAIT des gabarits distincts** qui partagent leurs 150
   premiers caractères : d'où **59** au lieu de **62** — et d'où la contradiction
   entre la prose de mon outil et ses propres lignes.
3. **Un de mes 13 `SANS-SOURCE` n'était qu'une valeur plus longue coupée en son
   milieu.** Ils sont **12** — et c'est la famille sur laquelle j'ai posé une
   question ouverte à la coordination : **je lui ai donné un chiffre faux.**

**Le remède est de lire la valeur où elle est entière** : le Drehbuch
(`geste.eingabe[champ]`), le rapport ne servant plus qu'à désigner le champ.
Posé dans l'outil, **62 gabarits · 605 cellules · EXIT=0**.

> **LE REGISTRE EST UN RAPPORT, PAS LA SOURCE** — et un rapport qui coupe ne
> prévient pas qu'il coupe. Je l'avais pris pour la source **parce qu'il était
> commode**, et c'est exactement la faute que je reproche aux autres
> instruments depuis deux jours : `datei:zeile` nommait la façade, et chacun a
> cru lire le corps. **Ici le champ nommait un extrait, et j'ai cru lire la
> valeur.**

### ③ CE QUI SE FERME LE PLUS VITE, et je corrige encore ma recommandation

Les gabarits les plus gros sont du mécanisme **CHAÎNE**, donc les résolubles :
`{id du Befund posé par befundAnlegen}` **45 cellules sur 6 portes**,
`<id de l'Aushang rendu par erstellen>` **27 sur 5**,
`{id de la proposition posée par vorschlagen}` **26 sur 4**,
`<id du candidat posé par kandidatHinzufuegen>` **12 sur 2**. **Quatre gabarites
pour 110 cellules, et le générateur nomme déjà la porte dans les quatre.**
C'est **par là** qu'il faut commencer — pas par `kraftstoff`, que j'avais
recommandé, et dont les plus gros gabarits (`{belegId}` 42, `{anfrageId}` 37,
`{transaktionId}` 27) sont **tous du mécanisme SANS-SOURCE**, c'est-à-dire ceux
qui attendent une décision et non du code.

---

## CE QUI RESSEMBLE À UN DÉFAUT ET N'EN EST PAS — **le cas `S3`, où un instrument a suivi le délégué AVANT NOUS TOUS**

D1 m'a signalé, en passant et sans la chercher, une anomalie qui avait toutes les
apparences d'un défaut de générateur : **quatre gestes engendrés dont le `tor`
vaut `notificationsRepository.sende` alors que leur `id` nomme une AUTRE porte.**

| geste engendré | le `tor` joué |
|---|---|
| `2026-11-26\|verwaltung\|ohne-s3\|verwaltungRepository.dokumentAblaufMelden` | `notificationsRepository.sende` |
| `2026-11-29\|verwaltung\|ohne-s3\|datencenterRepository.unterlageAnfordern` | `notificationsRepository.sende` |
| `2026-11-30\|lohn\|ohne-s3\|lohnRepository.nachweisErzeugt` | `notificationsRepository.sende` |
| `2026-12-03\|mitarbeiter\|ohne-s3\|kraftstoffRepository.tuevAbweisen` | `notificationsRepository.sende` |

Elle m'a demandé si c'était **l'espèce ⑦ sous un autre jour, ou un dixième nom.**
**C'est ni l'un ni l'autre : c'est juste, et c'est déclaré champ par champ.** Le
squelette du registre porte, pour `datencenterRepository.unterlageAnfordern` :

```
"STALE VERSION/CAS": {
  "essai": "S3 : la porte n'écrit pas elle-même, elle fait écrire la cloche et
            la ligne de Verlauf ; deux onglets qui réclament deux pièces
            différentes de m06 se rejouent dans notificationsRepository.sende
            et les deux cloches subsistent",
  "ergebnis": "ok",
  "tor": "notificationsRepository.sende"
}
```

> **LE CODE `S3` SIGNIFIE « LA VERSION EST TENUE PAR LA PORTE QUI ÉCRIT
> VRAIMENT », ET LE CHAMP `tor` LA NOMME.** Le générateur joue donc la porte qui
> écrit, et l'`id` garde la porte DONT c'est le cas. Les deux noms sont voulus.

**ET C'EST LE SEUL ENDROIT DE CETTE NUIT OÙ UN INSTRUMENT A SUIVI LE DÉLÉGUÉ
AVANT NOUS.** Cinq instruments s'y sont trompés — ma citation à la main,
l'extraction de D2, le corps de K12, la sonde de K1, ma liste des portes
inchangées — et moi quatre fois de plus. **Ici le registre avait non seulement
suivi la délégation, mais l'avait écrite dans un champ dédié.**

**ET LE SQUELETTE PORTE MÊME SA PROPRE RÉSERVE LÀ OÙ LE CODE NE S'APPLIQUE PAS**,
ce que ni D1 ni moi n'avions à trouver puisque son auteur l'avait déjà écrit —
pour `dokumentationRepository.archivMitBelegen` et `postfachArchiv`, où
`"tor": null` :

> « *le code `S3` suppose une AUTRE porte qui « écrit vraiment » ;
> `archivMitBelegen` ne délègue à aucune porte du magasin des documents […] le
> code `S0`/sans-objet conviendrait peut-être mieux que `S3` ici* »

**LEÇON, ET ELLE EST DE L'AUTRE CÔTÉ DE TOUTES LES AUTRES DE CETTE NUIT :**

> **UNE ÉTIQUETTE QUI NOMME DEUX PORTES N'EST PAS FORCÉMENT UNE CONFUSION : ELLE
> PEUT ÊTRE LA SEULE FAÇON HONNÊTE D'ÉCRIRE UNE DÉLÉGATION.** J'ai passé la nuit
> à prouver que les instruments confondent façade et corps ; celui-ci les
> distingue, et c'est pour cela qu'il a l'air faux.

**Rien n'entre dans la file de ce chef**, et D1 n'a rien à corriger : **elle a
bien fait de me le passer sans le ranger elle-même**, et je lui réponds que ce
n'est pas un défaut plutôt que de lui donner un nom de plus.

---

## LA CLAUSE DE PREUVE QUI ÉTAIT CREUSE — **D1 a trouvé la garde qui manquait à mon outil, et c'est ma propre règle retournée contre moi**

D1 a fait tourner **mon** `registre-facade-ou-corps.mjs` sur **son** arbre et m'a
rendu deux colonnes :

| | façades | corps ailleurs | médiane | `kraftstoff` |
|---|---|---|---|---|
| chez moi, socle `6e8e33a85` | 197 | 191 | 796 | **28** |
| chez elle, sa tête | 169 | 163 | 750 | **ABSENT** |
| verdict rendu, **dans les deux cas** | | | | **« LECTEUR PROUVÉ »** |

> **VINGT-HUIT PORTES D'UN MODULE ENTIER SORTAIENT DU TABLEAU SANS UNE PLAINTE,
> ET MON VERDICT DISAIT TOUJOURS QUE LE DÉNOMBREMENT VALAIT.**

### ① LA GARDE QUI MANQUAIT, ET POURQUOI C'EST LE PIRE CHEMIN POSSIBLE

La ligne fautive était à moi :

```js
const nom = (l.match(/^\s*async\s+(\w+)\s*\(/) || [])[1] || String(t.porte).split(".").pop();
```

Le **rabattement** sur le nom de la porte faisait que `nom` n'était **jamais**
vide → `portesSansNomReconnu` restait `[]` → mon compte de lecture disait
« **672 noms reconnus** » → la porte était ensuite éprouvée **contre la mauvaise
ligne**, `estFacade` rendait faux, **et elle sortait du compte sans entrer
nulle part.**

> **J'AVAIS ÉCRIT : « AVANT DE CONCLURE D'UN ZÉRO, PROUVER QUE LE LECTEUR VOIT
> QUELQUE CHOSE. » ET MON LECTEUR PROUVAIT VOIR 672 NOMS DONT UNE PARTIE ÉTAIT
> FABRIQUÉE PAR LE REPLI.**
>
> **UNE CLAUSE DE PREUVE QUE L'ON PEUT SATISFAIRE AVEC UNE VALEUR DE REPLI NE
> PROUVE RIEN.** C'est la règle du jour, et je l'avais truquée moi-même sans le
> savoir, dans l'outil qui la porte.

### ② ET LA CAUSE, SUR MON ARBRE, ÉTAIT MON DÉTECTEUR — PAS LE REGISTRE

La garde posée, **12 portes** sont tombées hors mesure chez moi. **Et leurs 12
citations étaient toutes JUSTES** : mon motif ne connaissait **qu'une forme de
déclaration sur quatre**.

| la forme | exemple mesuré |
|---|---|
| `async nom(a) {` — **la seule que je lisais** | — |
| `nom(a) {` — méthode **non-async** | `offeneKonflikte(tag) {` · `fuerEmpfaenger(r, an) {` |
| `export async function nom(a) {` — fonction de module | `globalDemoAktivieren` · `adminProtokolleLoeschen` · `backupWiederherstellen` · `dashboardsZuruecksetzen` · `verwaisteBaustellendatenBereinigen` · `dokumentRegelSetzen` |
| `const nom = async (a) => {` — flèche assignée | `const sakraAnschreiben = async (e, text) => {` |

**Et un nom peut être PRÉFIXÉ par son module** — `unterkunft.problemMelden` est
déclarée `unterkunftProblemMelden` : le nom de la porte est alors un **suffixe**
du nom déclaré, **et c'est une convention, pas une faute.**

### ③ CE QUE LA CORRECTION DONNE

| | avant | après |
|---|---|---|
| noms reconnus par une **vraie** déclaration | 672 *(dont une part fabriquée par le repli)* | **672** |
| portes **écartées et nommées** | 0 *(silencieusement perdues)* | **0** |
| façades · corps ailleurs · médiane | 197 · 191 · 796 | **197 · 191 · 796** |

> **LE NOMBRE NE BOUGE PAS D'UN POINT, ET IL EST POURTANT DEVENU VRAI.** Avant,
> il portait sur 660 portes examinées plus 12 perdues en silence ; maintenant
> sur **672 réellement examinées.** C'est la différence entre un chiffre juste
> par chance et un chiffre juste par mesure — et **rien dans ma sortie ne la
> montrait.**

**ET LA GARDE SERT D'ABORD À D1, PAS À MOI** : sur un arbre où des citations du
sweep sont **périmées** — elle en a mesuré **146 sur 672 dues à ses propres
poses** —, les portes concernées sont désormais **nommées une par une** avec leur
cause (« *la ligne citée déclare « X », qui ne finit pas par « Y » * ») au lieu de
disparaître. **L'outil sort à 1 dès qu'une seule porte est hors mesure**, et dit
alors que le chiffre des façades est un plancher **pour cette raison aussi**.

## TROIS VERDICTS QUI CHANGERONT, ET CE NE SERA PAS UNE RÉGRESSION

Inscrit le 15.10.2026, **avant** que le banc rougisse, dans
`outils/M4/cas-presumes.json` sous la clef `_attendDUnCorrectif`.

D1 a mesuré, sur sa tête `341266e3c`, trois cellules de cette table dont le
verdict **changera quand sa tête sera fondue au socle** :

| geste (id du banc) | contrôle | aujourd'hui, chez moi | après sa pose, chez elle |
|---|---|---|---|
| `backup.adminProtokolleLoeschen` | IDEMPOTENCE | écart `["state:admin_reset_audit"]` | écart `["<meldungen>", "state:admin_reset_audit"]` |
| `zeitbefundRepository.abwesenheitEintragen` | DOUBLE CLICK | FAIL | PASS |
| `nichtkonformitaetenRepository.erklaerungAnfordern` | DOUBLE CLICK | FAIL | PASS |

Les trois sont des cas **réellement enregistrés** dans la table : leurs ids s'y
retrouvent un par un, et les trois y sont rangés sous `D-IDEM-CREATION`.

**La règle, dans les deux sens.** Le premier n'est pas un défaut d'idempotence
neuf : un avis de plus dans l'écart, c'est la cloche de D1 qui **existe enfin**,
ce que l'entrée `glocke` attendue de K4 réclame précisément. Les deux autres ne
sont pas une amélioration de l'app que je pourrais compter : ce sont ses gardes
de reconnaissance qui reconnaissent le second appel en vol au lieu de doubler
l'écriture — donc, dans l'autre sens, **tant que sa tête n'est pas au socle, les
verdicts enregistrés ici sont les bons et le banc doit rester VERT.**

**La condition, vérifiable en une ligne**, comme celle du patch `befunde-04` :

```
git log origin/v2-socle --oneline | grep -c 341266e3c
```

Au moment de ce train elle rend **0** (celle d'`anwesenJeton` pour `befunde-04`
rend **0** aussi) ; le rejeu des présumés est donc **VERT, 17 essais sur 17**, et
la file tient **2 579 gestes FAIL lus, 2 579 entièrement rangés, 0 non rangé,
EXIT=0**.

> **CE QUE JE N'AI PAS VÉRIFIÉ** : ces trois lignes sont la mesure de **D1 sur sa
> tête**, citée et non copiée (S-072). **Aucune ne vaut comme mesure de M4** tant
> que je ne l'ai pas rejouée moi-même. Le bloc n'est pas un verdict : c'est une
> **attente datée**, posée pour qu'un correctif qui atterrit ne se lise pas comme
> une régression.

## LA CLAUSE QUE SEUL L'ARBRE SAUVAIT (le discriminant de D1)

D1, en appliquant mes quatre formes de déclaration à son propre instrument, a
nommé un discriminant que je n'avais pas : **ce n'est pas le nom, c'est ce qui
suit la parenthèse fermante.** Une déclaration **ouvre un corps** ; un appel ne
l'ouvre pas.

**Ma quatrième forme était large exprès** — `^\s*(?:async\s+)?(\w+)\s*\(` — pour
lire les signatures qui courent sur plusieurs lignes. Elle accepterait donc
**aussi un simple appel** en début de ligne. Sonde, avant toute pose :

```
portes lues                      = 672
acceptées par MES quatre formes  = 672   dont par forme 1/2/3/4 : 8 / 1 / 623 / 40
acceptées par le DISCRIMINANT D1 = 672
MOI oui / D1 non (un appel pris pour une déclaration) = 0
MOI non / D1 oui (une déclaration perdue par moi)     = 0
```

**Les deux instruments tombent d'accord à la porte près, et 40 des 672 ne
passaient que par ma forme large.** Aucun appel n'y est entré.

> **MAIS C'EST UNE PROPRIÉTÉ DE L'ARBRE, PAS DE LA CLAUSE.** Les 672 citations du
> registre pointent, chez moi, des déclarations. Qu'une seule devienne périmée et
> tombe sur un appel dont le nom concorde — et la porte entre dans le
> dénombrement par la mauvaise porte, sans un mot. **Ma clause était juste par
> chance, et une clause juste par chance ne se distingue pas d'une clause creuse.**

**La fenêtre se mesure, elle ne se devine pas.** Sur les 672 citations : **638
s'équilibrent en 1 ligne, 28 en 2, 5 en 3, et UNE en 8** —
`dokumentAblage.unterschreiben` (`src/lib/dokument/ablage.js:1824`), dont les
paramètres déstructurés courent sur huit lignes. **C'est exactement
l'irréductible que D1 avait trouvée de son côté.** Sa fenêtre de 30 laisse donc
**22 lignes de marge**, et ce n'est plus un chiffre choisi : c'est 8 plus de la
marge.

Posé comme **seconde clause indépendante** : le nom concorde *et* la ligne ouvre
un corps, sinon la porte est **écartée et nommée** avec sa cause. Après la pose :
**672 noms reconnus · 672 corps ouverts · fenêtre la plus large 8 · 0 écartée ·
EXIT=0**, et le dénombrement **197 · 191 · 796 INCHANGÉ** — pour la **deuxième**
fois le nombre ne bouge pas et devient plus difficile à truquer.

**Et la clause nouvelle est elle-même réfutée à chaque exécution**, parce que la
leçon vaut aussi pour la garde qui la répare : huit lignes fabriquées, cinq
qu'elle doit accepter, trois qu'elle doit refuser. **Preuve qu'elle mord** — en
sabotant le test de corps dans une copie jetable :

```
EXIT=1
LA CLAUSE DE CORPS NE MORD PAS — rien n est publié :
  · la clause ACCEPTE un appel : « return kv.problemMelden(id, t); » → corps
  · la clause ACCEPTE un appel : « melde(a, b); » → corps
  · la clause ACCEPTE un appel : « const x = berechne(a) + 1; » → corps
```

> **UNE GARDE QUI N'ÉCARTE RIEN SUR MON ARBRE EST INDISTINGUABLE D'UNE GARDE QUI
> N'ÉCARTE RIEN DU TOUT** — sauf si on lui donne, à chaque tour, ce qu'elle doit
> refuser.

## UN MAXIMUM MESURÉ SUR CE QUI RÉUSSIT NE BORNE PAS CE QUI ÉCHOUE

D1 a trouvé, chez elle puis chez moi, le trou de l'histogramme que je venais
d'écrire. **Je ne l'avais construit que sur les portes ACCEPTÉES** (`if (!d.ok)
continue;`) : une citation qui ne s'équilibre pas n'y entre pas, donc le maximum
affiché ne borne que ce qui passait déjà. Chez elle, `unterschreiben` manquait au
maximum **pour cette raison même** — sa citation est périmée sur sa tête — et son
histogramme annonçait **3**. Une borne de 5 justifiée par lui aurait reperdu la
signature de 8.

**Et le trou est reproductible chez moi à la commande près.** Il suffit de
raccourcir ma fenêtre :

```
M4_FENETRE_DU_CORPS=5   →  fenetreLaPlusLargeParmiLesPortesACCEPTEES = 3
                           (la vérité est 8)
```

**Mon histogramme affiche alors SON chiffre**, 3, et pour la même raison. Ce
n'était donc pas un accident de son arbre : c'est la forme du faux.

**Le remède : toute porte qui ne s'équilibre pas est réessayée avec une fenêtre
démesurée (400 lignes) AVANT d'accuser la citation.** Si elle s'équilibre là, la
faute est à ma fenêtre, et l'outil le dit avec ce mot :

```
M4_FENETRE_DU_CORPS=5   EXIT=1   LECTEUR NON PROUVÉ — le dénombrement ne vaut pas
  · dokumentAblage.unterschreiben  src/lib/dokument/ablage.js:1824
      MA FENÊTRE EST TROP COURTE, la citation est bonne : « unterschreiben »
      s équilibre en 8 lignes, et ma fenêtre en vaut 5
```

Et le champ est **renommé pour dire son dénominateur** :
`fenetreLaPlusLargeParmiLesPortesACCEPTEES`. **Un maximum silencieux sur un
sous-ensemble est un faux**, même quand le sous-ensemble est tout l'ensemble.

**Les deux gardes ne couvrent pas la même bande, et il fallait les deux.** La
réfutation par lignes fabriquées refuse une fenêtre de 2 — sa plus longue
déclaration tient sur 3 — mais **une fenêtre de 4 à 7 lui échappe**, et c'est
précisément la bande où vit `unterschreiben`. C'est la clause neuve qui l'y
attrape. Avec la fenêtre nominale : **672 noms · 672 corps ouverts · max accepté
8 · 0 sauvée par une fenêtre plus large · 0 écartée · EXIT=0**, et **197 · 191 ·
796 INCHANGÉS — troisième fois.**

> **MA FENÊTRE ÉTAIT JUSTE, ET MON HISTOGRAMME NE POUVAIT PAS LE PROUVER.** Il
> disait 8 parce que les 672 passaient ; il aurait dit 3 avec la même sérénité si
> l'une avait manqué. **Un instrument doit pouvoir s'accuser lui-même avant
> d'accuser sa source.**

## LE CRI QUI COMPTAIT LES REMISES — **mes 336 `ohne Empfänger` ne sont pas de l'app, et ma ligne les mettait dans la colonne du geste**

Dans la mesure de `unterkunftRepository.tagSetzen` j'avais inscrit, **dans la
ligne qui mesure l'effet du geste** : *« journal du module : 336 `ohne
Empfänger` »*. D1 a montré de son côté que ces cris ne viennent **pas** du code
de l'app. **Je ne l'ai pas crue sur parole : j'ai mesuré le mécanisme**, qui est
à moi, avec `src/__tests__/lauf4/m4-le-cri-compte-les-remises.test.js` — **VERT**.

```
entrées dans la boîte du 26.11 = 231
entrées SANS `an`              = 3
cris pour UNE SEULE remise     = 3        (jet = null : la remise a bien eu lieu)
336 / 3                        = 112 remises
```

**`sendeAlle` appelle `pruefeEmpfaenger` sur CHAQUE entrée du lot**
(`src/modules/notifications/repository.js:1511`), et `banc/sandkasten.mjs:78`
**repose la boîte ENTIÈRE à chaque geste** (`sendeAlle(kopie(z.meldungen))`).
Donc le nombre de cris vaut **(entrées sans `an`) × (nombre de remises)** : il
mesure **le nombre de gestes joués**, jamais l'effet du geste sous mesure. Mes
336 comptaient **112 remises**.

**Vérifié sur mon arbre, et non recopié :**
`grep -c notificationsRepository scripts/v10/lauf4/banc/aufrufer.mjs` → **0** :
il n'existe **aucun adaptateur** pour `notificationsRepository`, donc l'enveloppe
d'appel fusionnée arrive comme **premier argument positionnel** de `sende(n)` —
et l'avis véritable se retrouve **imbriqué sous `n`**. Les trois entrées fautives
de la boîte le montrent à la clef :

```
akteur,created_at,drole,id,n,prioritaet,rolle,schreibRechte
_zweitesOnglet,akteur,created_at,drole,id,n,prioritaet,rolle,schreibRechte
akteur,created_at,drole,id,mitarbeiter,now,prioritaet,rolle,schreibRechte
```

**La troisième n'a même pas de `n`** : elle porte
`mitarbeiter: "{les quinze Mitarbeiter des Stammdaten, m01 à m15}"` — **une
PROSE là où une valeur allait**, présente dans **3 fichiers du Drehbuch**
(`2026-11-26`, `2026-11-30`, `2026-12-04`, tous `.kontrolle.json`).

**LE TRI, par mes trois sorties :**

| ce qui est en cause | sortie | chez qui |
|---|---|---|
| l'adaptateur `notificationsRepository` absent de `banc/aufrufer.mjs`, et la boîte reposée à chaque geste par `banc/sandkasten.mjs:78` | **bruit d'instrument** | **K2** (fichiers du banc — je n'y touche pas) |
| `mitarbeiter: "{les quinze Mitarbeiter…}"`, une prose à la place d'une valeur | **défaut de Drehbuch** | l'écrivain du jour / K4 selon la nature du geste |
| le code de l'app | **aucun défaut** | — |

> **UN NOMBRE N'APPARTIENT PAS À LA LIGNE OÙ ON L'ÉCRIT.** Mes 336 étaient
> justes et placés dans une colonne qui prétendait mesurer un geste. Personne
> n'avait besoin de les contester : **il suffisait de les lire là où je les
> avais mis pour conclure faux.** La leçon est la même que celle du nom de la
> façade et du `grund` coupé — **ce qui trompe n'est pas la mesure, c'est le
> cadre où elle est posée.**

## LA FILE REPUBLIÉE SUR LA PREUVE DU 15.10 — **et deux FAIL que personne n'avait encore nommés**

**La preuve avait vieilli sous ma publication.** K2 a repris son rejeu **après**
que j'aie publié ; la file portait donc une accusation sur une preuve qui
n'existait plus. Relancée sur la preuve d'aujourd'hui :

```
TÊTE DU REJEU   origin/v2-socle = b87239cad (15.10.2026 10:20)
preuve          28 jours · 6 784 gestes · 2 313 FAIL      (ma version : 6 783 · 2 579)
file            2 313 lus · 2 313 entièrement rangés · 0 NON RANGÉ · EXIT=0
part d app      161 gestes   (D-IDEM 93 · ANC1-3 27 · D3 14 · COORD 12 · D2 11 · D1 7 · D1·CLOS 3 · hors registre 1)
```

> **UNE ENTRÉE TOMBÉE À ZÉRO NE DIT PAS QUE LE GESTE EST VERT** : elle dit qu'il
> n'est plus accusé **sous ce code**. Sans republication, six gestes encore
> rouges quittaient la file **en silence** — c'est l'inverse d'une fausse
> accusation : **une accusation vraie qui perd son nom.**

### ① LE PREMIER PASSAGE SUR LA PREUVE NEUVE A LAISSÉ **DEUX FAIL NON RANGÉS** — et c'est la première fois

Mon invariant a cassé : `2 311 rangés sur 2 313`, **EXIT=1**. Les deux sont des
contrôles `RÜCKWEG` du 28.11 où **le geste inverse REFUSE** — ce qui n'est ni
« ne remet pas l'état d'avant » ni « sans paramètre » : **il ne joue même pas.**
Les deux portent `modus: "adaptateur"`, la forme même que la reprise de K2 a
changée. Et ils ont **deux causes différentes**, vérifiées à la source :

| geste | ce que le banc dit | la cause, relue dans `src/lib/dokument/ablage.js` |
|---|---|---|
| `dokumentAblage.zuordnen` | `korrigieren refuse : Dieses Dokument gibt es nicht` | **le registre a INVENTÉ l'inverse** : il affirme `Symmetrisches Tor: korrigieren`, or le fichier **ne contient AUCUNE ligne `Symmetrisches Tor`** (grep : zéro) et `zuordnen` **ne porte aucun `@rueckweg`**. La porte dit même d'elle-même (`:1199-1201`) qu'elle est **HORS DU CHAMP du Gate Sweep** : « *le balayage n'énumère que les objets nommés `…Repository`, et `dokumentAblage` n'en est pas un* » → **K4**, aucun défaut d'app |
| `dokumentAblage.korrekturAnfordern` | `akzeptieren refuse : … nichts_zu_pruefen` | **l'inverse vient du CODE** (`@rueckweg akzeptieren`, `:928`) et `akzeptieren` déclare en retour `@rueckweg korrekturAnfordern` (`:1376`) — mais **ce sont les DEUX ISSUES d'une relecture, pas deux inverses** : accepter ne défait pas une demande de correction. `akzeptieren` **TROUVE** le document (il franchit `unbekanntes_dokument`) et refuse sur sa précondition **documentée** `nichts_zu_pruefen` (`:1388` : aucune signature, aucun retour papier). **Le refus est correct ; c'est la symétrie annoncée qui est fausse** |

**Et j'ai posé un troisième code pour ce que je ne sais pas encore** :
`D-RUECKWEG-REFUSE-A-INSTRUIRE`, classe **TROU**, qui attrape tout autre refus
du geste inverse. **Un FAIL sans nom se perd ; un FAIL nommé TROU revient.**

### ② DEUX PORTES QUE JE NE RENVERRAI PLUS SOUS UN CODE D'IDEMPOTENCE

Mesure de D-IDEM, **les deux faits relus à la source chez moi** :

- **`materialRepository.qrEinzelKategorieSetzen`** — poser la forme (a) (« ne rien
  écrire au second clic ») **rendrait rouge un banc vert** :
  `agenten-material-stille-entscheidungen.test.js` exige
  `alle[0].details.unveraendert === true` au second clic et `false` au premier.
  Décision du **17.09**, doctrine K1690, **nommée et non effacée du récit**.
- **`dokumentationRepository.senden`** — la forme (a) **est déjà posée des deux
  côtés** : `dokumentation/repository.js:1124` calcule `unveraendert`,
  `:1126-1127` le porte **au journal et au résultat**. Rien à poser.

Elles restent dans la file sous **`D-IDEM-DEJA-TRANCHE`** — *chez* **PERSONNE —
NE PAS CORRIGER** — et **hors de la part d'app** : **3 causes**, D-IDEM passe de
95 à **93** gestes et la part d'app de 163 à **161**.

> **C'EST LA FORME ⑤ DE MA PROPRE LISTE : UNE ACCUSATION PÉRIMÉE PAR UNE
> DÉCISION DATÉE.** Un FAIL ne disparaît jamais de la file — mais il peut
> changer de nom pour dire **« ne corrige pas »**, et c'est le seul endroit où
> ce mot arrête un lot avant qu'il casse un vert de bonne foi.

### ③ ET UN `git log` N'EST PAS UN HISTORIQUE — la leçon de K12, payée dans l'heure

Pour nommer la tête de la preuve, j'ai demandé le commit qui publie un
`BEWEIS-BANC` :

```
git log -1          -- <fichier>   →  225584301  02:18   « K2 : REJEU LIVRÉ »
git log --full-history -3 -- <fichier> →  1738d14b5  07:56  Merge … train-89
                                          8afc9324a  06:38  Merge … train-86
```

**L'histoire simplifiée nommait 02:18 ; le fichier a bougé à 06:38 et 07:56, par
les trains.** J'aurais daté ma preuve de cinq heures trop tôt — et c'est
exactement l'erreur que je viens de corriger chez moi. **Je cite donc la tête que
je peux vérifier** (`b87239cad`) et non le commit qu'on m'a nommé
(`cd4c3f077`) : **`git cat-file -t cd4c3f077` → `Not a valid object name`**, il
n'est pas dans mon dépôt. **On ne cite pas un commit qu'on ne peut pas ouvrir.**
