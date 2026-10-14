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
| gestes FAIL portant **AU MOINS UN défaut d'app** | **349** |
| gestes FAIL n'en portant **AUCUN** | **2 230** |

**2 230 des 2 579 gestes rouges — 86 % — tomberont sans que l'application ait
changé d'une ligne.** Qui citera cette chute comme un progrès de l'app la citera
à faux. Et il reste **320 gestes** qui, eux, disent quelque chose : ce sont ceux
de la §A.

Les classes, mot pour mot comme le §2 du mandat les nomme (un geste peut en
porter plusieurs) :

| classe | ce que c'est | gestes |
|---|---|---|
| **C** | **bruit d'instrument** — le banc ou le registre juge à faux ; l'app est innocente | **1 203** |
| **RIEN** | **rien à corriger** — un contrôle `NICHT_SPIELBAR` : l'exécuteur dit lui-même qu'il n'a rien pu éprouver | **1 129** |
| **DB** | **défaut du Drehbuch** — le geste attend ce qui ne peut pas arriver | **1 010** |
| **A** | **défaut d'app** — la porte fait autre chose que ce qu'elle doit | **349** |
| **CONS** | **conséquence** — la lecture ne trouve rien parce que le geste n'a pas eu lieu : se corrige avec la cause du refus, jamais seule | **288** |
| **M** | **l'objet manque au monde** (§2 : « l'objet est mis dans le monde ou dans l'outil ») | **255** |

---

## A. LA PART D'APP — 349 gestes, 384 gestes-défauts, 93 lignes

**Pièce à ouvrir : `BEFUNDE-M4-PART-D-APP.jsonl`.** Chaque ligne porte `chez`,
`defaut`, `tor`, `ort` et `gestes`. **`ort` est le `fichier:ligne` du REGISTRE du Gate Sweep**, c'est-à-dire la FAÇADE de la porte ; le corps peut être ailleurs dans le même fichier, et la file le nomme là où il compte.
Règle du mandat : **banc ROUGE d'abord, puis la correction, puis le banc vert.**

| lot | gestes-défauts | ses têtes |
|---|---|---|
| **D1** — plan, Schicht, Kraftstoff, notifications | **199** | `bestaetigungRepository.antwort` 163 (**CORRIGÉ**) + 27 d'ancre ; `kraftstoffRepository.belegPruefen` 3 ; `durchfuehrungRepository.setzen` 1 |
| **D-IDEM** — le patron d'idempotence | **87** | 12 portes + `bueroRepository.eintragen` ; **BLOQUÉ** sur la forme |
| **(à attribuer)** — 13 modules que le §3 ne donne à personne | **53** | `fahrgemeinschaftenRepository.empfangBestaetigen` 19 ; `anschlaegeRepository.erstellen` 5 ; `chatRepository.senden` 5 |
| **D3** — Koordination, Verwaltung, Material, Fuhrpark, Unterkunft | **29** | `koordinationRepository.todoSpeichern` 4 ; `fuhrparkRepository.fahrzeugAnfrageStellen` 3 |
| **D2** — Lohn, Finanzen, Büro, LN, i18n | **16** | `abschlussRepository.schliessen` 3 ; `rechnungRepository.zeitraumZuordnen` 2 |

### LES DÉFAUTS D'APP, UN PAR UN

| défaut | gestes-défauts | ce qu'il est | force du verdict |
|---|---|---|---|
| **`D-AVIS-SANS-IDENTITE`** | **326** | l'avis de la réponse part sans identité (`bestaetigungRepository.antwort`, `src/modules/bestaetigung/repository.js:303`) | **mesuré — CORRIGÉ au train 66**, banc `befunde-08` vert 12/12 |
| **`D-IDEM-PATRON`** | **81** | la garde d'idempotence est **armée par l'id** et reste inerte à la CRÉATION — `const alt = x.id && S.<table>.find(…)` sur **12 portes**, dont 4 portent de l'argent. Porte de tête `fuhrparkRepository.kfzKostenSpeichern` — façade `fuhrpark/repository.js:1482` (ce que le registre cite), **corps `fuhrpark/repository.js:665`**, garde voulue écrite par la maison elle-même l.687-689 | **mesuré** (600 € au lieu de 300) — **BLOQUÉ** sur la forme |
| **`D-IDEM-CREATION`** | **49** | queue des portes de création sans clef, 14 portes | **PRÉSUMÉ** — classé par lecture de source, **non rejoué un à un**. À ne pas citer autrement |
| **`D-IDEM-SANS-GARDE`** | **30** | `bueroRepository.eintragen` (porte `src/modules/lohn/buero.js:208`, la ligne inerte `buero.js:227` : `const ein = { id: rid(), … }`, elle ne relit rien) : **aucune garde du tout** | **mesuré** : 8 h payables au lieu de 4 — même BLOQUÉ |
| **`D-ANCRE-ABSENTE`** | **27** | l'ancre que la lecture cite est absente du composant (`wochenplan.besetzung`, `wochenplan.zeile` dans `SchichtBestaetigung`) | mesuré au balisage — **chez ANC1-3 et K7**, pas chez D* |
| **`D-MOIS-CLOS-SANS-GARDE`** | **17** | le mois est clos et l'écriture datée dans ce mois **passe** | mesuré en jouant (`RAPPORTS/M4-CLOSED-MONTH.md` ①) |
| **`D-JOURNAL-MUET`** | **11** | la porte a accepté et n'a rien écrit au journal, ou son motif n'y est pas | mesuré |
| **`D-AVIS-SANS-IDENTITE-AUTRES`** | **6** | même forme que le premier, sur 3 portes dont les avis **ne passent pas** par `ereignisse.js` : la correction du train 66 ne les touche pas | **PRÉSUMÉ**, non instruit |
| **`D-PORTE-CASSE-A-VIDE`** | **29** | appelée sans ses arguments, la porte **LÈVE une TypeError** au lieu de refuser — 9 portes (`(weeks \|\| []).flatMap is not a function`, `Cannot destructure property …`) | mesuré — **NON prouvé en production** : l'écran passe toujours un objet. Trou de robustesse d'une ligne. **Trouvaille de la seconde fenêtre M4**, reprise telle quelle |
| **`D-RUECKWEG-INCOMPLET`** | **1** | `lnAnfrageRepository.erledigen` ne remet pas l'état d'avant (`state:lnanfragen`) | mesuré, un cas |
| **`D-MOTIF-NON-EXIGE`** | **1** | `bestaetigungRepository.zeileEntfernt` : sans `grund`, l'écriture passe | mesuré, un cas |

**`D-AVIS-QUI-NE-PART-PAS` — 45 gestes-défauts — ET LE PLUS GRAVE DE LA FILE N'EST
PAS LE PLUS GROS.** Le registre dit qu'un avis part, la porte accepte, **aucun
avis ne part**. C'étaient les 45 cas que `RAPPORTS/M4-NOTIFICATION.md` ② laissait
sans cause isolée ; ils ont maintenant leur porte et leur propriétaire. **28 des
45 tiennent dans trois portes** : `fahrgemeinschaftenRepository.empfangBestaetigen`
19, `chatRepository.senden` 5, `koordinationRepository.todoSpeichern` 4.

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

### LA QUESTION EN ATTENTE DE WILFRID (inchangée)

> **La forme du correctif du patron d'idempotence** — 12 portes + `eintragen`,
> dont 4 portent de l'argent. **(a)** une clef d'appelant (`clientRequestId`)
> portée par l'écran et relue par la porte — déjà le patron de
> `dokumentationRepository.senden` ; **(b)** une fenêtre de dédoublonnage ;
> **(c)** une règle métier par porte. **(a) est la recommandation de M4.**
> **D-IDEM ne pose rien avant la réponse : seulement les bancs rouges.**

---

## C. LE BRUIT D'INSTRUMENT — 1 292 gestes

| défaut | causes | chez | ce qu'il est |
|---|---|---|---|
| **`D-APPEL-PAR-OBJET`** | **544** | **K2** · `aufrufer.mjs` | une porte **EXPOSÉE** (sa DÉCLARATION prend 2 arguments ou plus) appelée avec un objet unique : le refus — ou le vert — vient de la **forme de l'appel**, pas du corps de la porte. **Mesure de K8, pas de M4** : `scripts/v10/lauf4/banc/objet-exposition.mjs`, relancé tel quel sur ma tête, 189 portes exposées, sortie figée dans `outils/M4/portes-exposees-K8.json`. K8 avertit, et je le suis : `modus: "objet"` **seul ne prouve rien** — une porte qui prend UN objet y tombe à bon droit, et elles sont 1 980. |
| **`D-LECTURE-NEGATION`** | **300** | **K2** · `leser.mjs:312-353` | une attente de lecture **NÉGATIVE** (« aucun avis de ce geste », 235 fois ; « l'état d'avant le passage », 35) est cherchée **comme un état à trouver** : `zeileSuchen` découpe l'attente en mots et exige que chaque mot soit dans la ligne. Une absence ne peut donc **jamais** être satisfaite. Le lecteur doit juger l'absence comme une absence. |
| **`D-CONTROLE-SUR-REFUS`** | **169** | **K2** · `pruefer.mjs` | un contrôle rendu **FAIL** sur un geste que la porte a **REFUSÉ**. Un refus n'écrit rien : le contrôle juge le vide. **Mesuré sur les 2 825 contrôles non-PASS portés par un geste refusé — les 169 FAIL et les 2 656 `NICHT_SPIELBAR` ensemble : 0 ligne au journal, 0 avis parti, 0 monde bougé.** La clause existe **déjà** pour GOOD ACTOR (`pruefer.mjs:259`) et manque aux autres. |
| **`D-LANGUE-D-ECRAN`** | **157** | **K2** · `aufrufer.mjs` | le banc appelle `sonstigeAntraegeRepository.checkinBuchen` en langue d'écran : sa clef d'idempotence n'arrive jamais. **L'app est innocente** (`RAPPORTS/M4-DOUBLE-CLICK.md` ③). |
| **`D-AUDIT-FUSION`** | **145** | **K4** · le registre | `planungRepository.writeWeekZusammengefuehrt` ne trace que la **FUSION**, pas la pose. Le registre a le mot exact — **INJOUABLE** — et dit « gruen ». **62 % de la famille AUDIT.** |
| **`D-AUDIT-LIBELLE`** | **78** | **K2** · `pruefer.mjs` | le contrôle compare un **libellé de compte** à un **nom de personne** : c'est le même homme, et l'app a raison. |
| **`D-REGISTRE-M2`** | **71** | **K4** · le registre | le registre affirme **M2** (« la porte n'est pas le verrou ») et la porte **refuse** après la clôture : elle EST un verrou. Le registre se trompe dans le sens favorable à l'app. |
| **`D-TORBEREICH`** | **48** | **K2** · `tore.mjs:270-286` · **K4** | `torBereich` ne lit pas la carte `je` de `torWache` : le banc retire un droit **que la porte ne juge pas**. |
| **`D-VERSION-PERIMEE`** | **26** | **K2** · `aufrufer.mjs` | le banc rejoue avec une version périmée du dossier : la porte refuse à bon droit. |
| **`D-ECRAN-NON-RENDU`** | **25** | **K9** · phase écran | l'écran n'est pas rendu en balisage au banc : la lecture ne se juge pas ici. |
| **`D-REGISTRE-N0`** | **4** | **K4** · le registre | le registre affirme **N0** (aucun avis) et des avis partent : c'est le registre qui se trompe (`RAPPORTS/M4-NOTIFICATION.md` ①). |
| **`D-NOTIF-ERWARTET`** | **1** | **K2** · `pruefer.mjs:526` | le contrôle lit l'issue **attendue** et non l'**obtenue** : il appelle « un refus » une acceptation. |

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

## LES DOMAINES, ET CE QUE M4 NE S'ATTRIBUE PAS

Le §3 nomme douze domaines pour trois propriétaires. Le registre range 672 portes
dans **31 modules**. Ce qui est nommé est routé ; **le reste n'est pas attribué
par M4.**

| module du registre | domaine du mandat | lot |
|---|---|---|
| `data` (planung), `bestaetigung`, `durchfuehrung`, `abwesenheit`, `kraftstoff`, `notifications` | plan, Schicht, Kraftstoff, notifications | **D1** |
| `lohn` (y compris `buero.js`), `ln`, `statistik`, `dateien`, `smart` (woerterbuch = i18n), `abschluss` | Lohn, Finanzen, Büro, LN, i18n | **D2** |
| `koordination`, `todo`, `verwaltung`, `material`, `fuhrpark`, `unterkunft` | Koordination, Verwaltung, Material, Fuhrpark, Unterkunft | **D3** |
| `anschlaege`, `antraege`, `chat`, `datencenter`, `demo`, `dokumentation`, `einsatzsteuerung`, `fahrgemeinschaft`, `lib`, `notation`, `projekte`, `verlauf`, `zeitbefund` | **aucun** | **À ATTRIBUER PAR LA COORDINATION** |

**Treize modules sans propriétaire au §3, et ils portent 38 gestes-défauts
d'app** — dont `fahrgemeinschaftenRepository.empfangBestaetigen` (19, la tête de
`D-AVIS-QUI-NE-PART-PAS`) et `anschlaegeRepository.erstellen` (5+5). M4 ne les
répartit pas de sa propre autorité : la coordination les attribue, et un seul mot
dans `DOMAINE` (`outils/M4/file-des-defauts.mjs`) les route.

---

## CE QUE CETTE FILE NE MESURE PAS, ET QUI RESTE À QUELQU'UN

- **Les gestes qui ne sont pas FAIL.** 870 `NICHT_SPIELBAR`, 615 `MONDE`, 21
  `FEHLER` : hors du mandat de M4, et ils ne sont pas verts pour autant.
- **La phase écran n'est pas jouée** (`ecran: null` partout). Les 25 causes de
  `D-ECRAN-NON-RENDU` sont la part visible de cette absence ; les lectures que le
  banc PEUT faire, il les a faites, et elles sont jugées ici.
- **Les verdicts marqués PRÉSUMÉ** (`D-IDEM-CREATION` 49,
  `D-AVIS-SANS-IDENTITE-AUTRES` 6) sont classés **par lecture de source et non
  par rejeu**. Ils sont rangés, pas prouvés, et la colonne « force du verdict »
  le dit à chaque ligne.
