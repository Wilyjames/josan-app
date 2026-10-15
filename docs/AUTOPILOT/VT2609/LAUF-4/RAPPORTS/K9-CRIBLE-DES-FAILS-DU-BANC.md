# K9 · LE CRIBLE DES 462 FAIL DU BANC — CE QUE CHAQUE MOTIF DIT VRAIMENT

Demande de COORD du 15.10 au soir, après la réfutation de K3 : **combien des
accusations « sans garde » portent en réalité sur une porte dont la garde est
(a) un appel un cran plus bas, ou (b) un saut d'entrée au lieu d'une levée ?**

Mesuré sur `src/diagnose/gate-sweep.json` (engendré ce matin, `2026-10-15T04:10`),
qui porte **les deux verdicts côte à côte** : ce que le balayage lit dans le CODE
et ce que le banc a MESURÉ, porte par porte et contrôle par contrôle. 672 portes
× 11 contrôles = 7 392 paires. **Je ne corrige aucune porte et je ne lève aucune
ligne de file : je mesure et je nomme.** Données : `K9-CRIBLE-DES-FAILS-DU-BANC.json`.

## 1. LA BRANCHE (a) EST DÉJÀ COUVERTE, ET LA FAMILLE DEMANDÉE EST DÉJÀ SORTIE

**Le balayage suit déjà les appels d'un cran** — `korpusVon` (`scripts/v10/gardes/gate-sweep.mjs:365`)
tire le corps des méthodes d'objet appelées par la façade, plus **un second tour
dans le même objet**, plus jusqu'à **six fonctions** simples appelées par la
façade. Et la preuve que ça marche est le cas de K3 lui-même : aujourd'hui,
`zeitbefundRepository.abrechnungNachtragen` est **`gruen` sur CLOSED MONTH**, avec
`zeile: 152` et pour preuve la ligne `try { geschlossen = await abschlussRepository.istGeschlossen(monat); }`
— **c'est-à-dire la garde qui vit dans `abschlussKontext`, un cran plus bas.** Le
balayage la voit.

**Et toutes les raisons ACCUSATRICES du balayage sont à ZÉRO** : `M1` (« écrit une
date, un mois ou un montant sans interroger la serrure du mois ») **0**, `W1`
(« aucune vérification du droit avant d'écrire ») **0**, `G1` et `G2` (« un motif
est reçu mais jamais exigé » / « défait sans exiger de motif ») **0**, `V2` **0**,
`S1` `S2` `D1` `I1` `P1` `N1` `R1` `A1` **0**. Les 3 295 `ohne` du balayage sont
**tous** des EXEMPTIONS nommées (L, M2, G0, N0, I0, R0, R2…), pas des accusations.

**Donc, au niveau du balayage, il n'y a plus d'accusation « sans garde » à
réfuter**, et la famille `D-MOIS-CLOS-SANS-GARDE` de la file est déjà sortie **17
sur 17** (`FILE-DES-DEFAUTS.md:253`) — 16 parce que le contrôle n'avait vu changer
aucune clef, la 17ᵉ parce que l'écriture était AUTORISÉE. La question de COORD
était juste ; sa population avait déjà été traitée.

## 2. OÙ LA FORME VIT ENCORE : LÀ OÙ LE CODE ET LA MESURE SE CONTREDISENT

Le banc rend **FAIL sur 462 paires**. Classées par ce que leur motif dit
vraiment :

| classe | paires | ce que c'est |
| --- | --- | --- |
| **①a l'app est PLUS STRICTE que la claim du balayage** | **152** | le motif dit « X affirmé, **mais** la porte refuse / notifie ». Le FAIL tombe sur **la claim**, pas sur l'app : la porte fait mieux que promis. MISSING REASON 85, CLOSED MONTH 63, NOTIFICATION 4 |
| **① b le contrôle n'a RIEN éprouvé** | **46** | le geste a été refusé pour une cause ÉTRANGÈRE (« Dieses Dokument gibt es nicht », « Bericht nicht gefunden »…). Ni défaut d'app, ni claim fausse : **un BLOCKED déguisé en FAIL**. Tous en MISSING REASON |
| **② l'acte EST au journal, sous le nom NU** | **92** | AUDIT : « aucune entrée au nom de « VT2609 LN-Management · Carla Ihde » **(vus : Carla Ihde)** ». La trace existe, avec le nom de la personne ; l'attente voulait l'étiquette longue. **Désaccord d'ÉTIQUETTE, pas trace manquante** — si l'étiquette longue est due, c'est à la maison de le dire |
| **③ à juger un par un** | **172** | les vraies formes : « l'écriture passe encore » (18), « accepté sous X qui n'a pas le droit » (15), « aucun avis n'est parti » (18), « clos, l'écriture passe » (16), « aucune entrée au journal » (6)… |

**290 des 462 (63 %) n'accusent pas l'app d'avoir laissé passer quelque chose.**
C'est la même proportion que la nuit dernière (32 sur 53), trouvée par un autre
chemin.

## 3. LES SEIZE « MOIS CLOS, L'ÉCRITURE PASSE » — ET LES DEUX BRANCHES DE K3, AU COMPLET

Ce sont les paires où le balayage a TROUVÉ la garde (`gruen`, avec sa ligne) et où
le banc dit quand même que l'écriture est passée. Trois formes, et la ligne de la
garde les sépare :

**(b) UNE GARDE QUI ÉCARTE L'ENTRÉE AU LIEU DE LEVER — 2 réfutations.** Le
contrôle voit l'écriture et **ne peut pas voir l'exclusion** :
· `fahrgemeinschaftenRepository.aktualitaetPruefen` — `fahrgemeinschaft/repository.js:1309` :
  `if (await monatGeschlossen(fg.datum)) { neu.push(fg); continue; }` ;
· `durchfuehrungRepository.alleDurchgefuehrt` — `durchfuehrung/repository.js:515` et
  suivantes : les mois clos entrent dans un `Set`, puis `uebersprungen` / `zuSetzen`
  partagent les entrées — **les entrées du mois clos sont précisément celles qui ne
  sont pas écrites.**

**(c) UNE GARDE CONDITIONNELLE PAR DOCTRINE — 3 réfutations, dont celle de K3.**
Les trois portes de `zeitbefund` passent par `abschlussKontext`
(`zeitbefund/repository.js:147`) qui appelle la règle pure `korrekturPruefen`
(`durchfuehrung/abschluss.js:112`, §5.2 « corriger après clôture »). Cette règle
ne dit PAS « un mois clos interdit » : elle dit **un mois clos CONDITIONNE** —
rôle parmi `einsatzleiter, master, chefin, teamleiter`, **et motif obligatoire**
(« Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar »). Le
contrôle CLOSED MONTH attend un refus INCONDITIONNEL que la maison n'a jamais
promis. Portes : `abrechnungNachtragen` (celle de K3), `kastenNachPlan`,
`kastenNachPlanZuruecknehmen`.

**(d) UNE GARDE QUI NE TROUVE PAS LA DATE À JUGER — 11 paires à vérifier une par
une.** `monatsWache` (`fuhrpark/repository.js:142`) et `abschlussKontext`
retournent **en silence** quand le mois ne se déduit pas (`if (!/^\d{4}-\d{2}$/.test(monat)) return;`),
et le code le dit en toutes lettres : « l'absence de donnée n'est pas une preuve
de faute ». L'appel de `fuhrparkRepository.ereignisLoeschen` est
`monatsWache(alt.datum || alt.ts, "Ereignis loeschen")` : si l'objet ne porte ni
l'un ni l'autre, aucun refus. **La question devient donc « l'objet joué portait-il
une date ? » et elle se tranche objet par objet** — je ne la tranche pas ici, mais
elle est nommée, et c'est une troisième branche que ni K3 ni moi n'avions vue.

## CE QUE JE NE DIS PAS

· **Je ne dis pas que les 290 ne sont pas des défauts** : je dis que leur motif,
  tel qu'il est écrit, n'accuse pas l'app d'avoir laissé passer une écriture. ①a
  accuse une CLAIM du balayage ; ①b ne prouve rien ; ② porte sur une étiquette.
  Ce qui est dû au journal, c'est à la maison (règle n°158) de le dire, pas à moi.
· **« Plus stricte que la claim » ne veut pas dire « juste »** : une porte peut
  refuser ce qu'elle devrait permettre. Pour les 85 MISSING REASON de ①a, la règle
  de la maison tranche en faveur de la porte (« un motif que l'on peut sauter
  n'est pas un motif », n°19) ; pour les 63 CLOSED MONTH, c'est §5.2 qui tranche.
· **Je ne corrige aucune porte et je ne lève aucune ligne de file.** La file est à
  M4, les portes à leurs domaines, le balayage à ses auteurs.
