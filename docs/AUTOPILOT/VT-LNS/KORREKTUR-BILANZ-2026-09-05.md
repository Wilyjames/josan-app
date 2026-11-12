# VT-LNS — BILAN DES CORRECTIONS

**Territoire** — `Lohn / Nachweis / Statistik`, les 15 défauts du test allégé du 05.09.2026.
**Document d'origine** — `docs/AUTOPILOT/VT-LNS/VT-LNS-BILANZ-2026-09-05.md` (PASS avec anomalies documentées, critères ① et ④ non tenus).
**Référence des défauts** — `docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl` (15 lignes).
**Écrit par** — l'agent du Vert, nuit du 05 au 06.09.2026, pendant qu'une vague de mesure à l'écran écrivait dans `src/`.
**Dépôt** — `C:/Users/wilfr/josan-app`, branche `v2-socle`, aucun commit (consigne : pas de git).

---

## 0. En une ligne

> **Les 15 défauts sont refermés.** Les 19 `it.fails` qui gardaient leurs attendus ont tous été retirés,
> et les assertions qu'ils protégeaient sont **vertes** : `npx vitest run src/__tests__/vt-lns` rend
> **11 fichiers · 257 mesures · 257 vertes · 0 expected fail**.
> Les **neuf** critères PASS du §20 sont tenus — les deux qui manquaient (① *Lohn → Nachweis identique*,
> ④ *Erlös → Baustelle correct*) le sont désormais au centime.
> **Le dépôt entier est vert : 1 434 fichiers, 18 945 mesures, aucune rouge, aucun « expected fail ».**
> `npx eslint src` ne rend pas une ligne ; `npm run build` passe.

Deux des quinze n'ont pas été « réparés » au sens d'un calcul faux qu'on redresse : **LNS-005** (le VMA)
posait une question de fond que le code ne pouvait pas trancher, et **le propriétaire l'a tranchée**
(décision 31). Le détail est plus bas, nommé comme tel — un défaut fermé par une décision n'est pas un
défaut fermé par une correction, et le confondre reviendrait à s'attribuer un arbitrage.

---

## 1. Les 15 défauts, un par un

Les identifiants d'origine sont conservés : ils sont gravés dans les titres des bancs, dans
`ORAKEL.json`, dans `ORAKEL-HERLEITUNG.md` et dans les quatre rapports de bloc.
La colonne « preuve » nomme le banc dont l'`it.fails` est tombé **et dont l'assertion est restée**.

### Critiques (2) — le document que l'homme signe

| nr | Id | État | Ce qui a été fait | Où | Preuve |
| ---: | --- | --- | --- | --- | --- |
| 1 | **LNS-002** | **RÉPARÉ** | Le Nachweis composait « Grundlohn nu + Zusatz du code » et ignorait le **taux explicite par fonction**, celui auquel la paie donne la priorité (`rateFor`, branche « fest » de `satzHerkunft`). Le taux de chaque Einsatz vient désormais de la **même autorité que la paie**, par Einsatz (`herkunftVon` → `satzHerkunft`) : le taux explicite dit le total, et aucun Funktionszusatz ne se pose par-dessus (la ligne du code garde ses **heures** et perd son euro, n°104). L'euro se somme sur les minutes exactes puis s'arrondit **une** fois. | `src/modules/lohn/nachweis.js:444-465` | `welt/vt-lns-orakel.test.js::BEFUND LNS-002` · `nachweis/vt-lns-nachweis-abgleich.test.js::BEFUND LNS-002`. NW03 : **3.003,80 € → 2.877,80 €** (09) et **3.286,61 € → 2.908,60 €** (10) — les **+504,00 €** annoncés et jamais versés ont disparu. |
| 2 | **LNS-N02** | **RÉPARÉ** | `prozAusRegeln` prenait la **première** règle active du type et ne lisait jamais `gueltigAb`, pendant que la paie juge la règle au jour de la Schicht (`zuschlagAusserKraftAm`, décision 3). `prozAusRegeln` et `nachweisSaetze` prennent maintenant une **date** et passent par la sélection de version de `lib/lohn.js` ; `nachweisMonat` les juge **au mois du document**. Chaque panier d'heures majorées voyage avec le pourcentage de la version qui l'a produit ; un mois à cheval porte les **deux** dans `lohnkosten.zuschlaege[k].versionen`, et une seule ligne de Lohnart par majoration et par mois. | `src/modules/lohn/nachweis.js:82-106`, `:298`, `:518-550` | `nachweis/vt-lns-nachweis-abgleich.test.js::BEFUND LNS-N02`. Les **114,19 €** d'écart sont à **0,00 €** ; l'étiquette passe de « FZ - 125% » à « FZ - 200% » sur octobre, septembre garde 125 %, et les deux lignes 8102 du DATEV valent au centime les `zuschlaege.fz.summe` des documents. |

### Élevés (10)

| nr | Id | État | Ce qui a été fait | Où | Preuve |
| ---: | --- | --- | --- | --- | --- |
| 3 | **LNS-004** | **RÉPARÉ** | Le Stundenzettel coupait le calcul en deux et arrondissait chaque morceau. Il calcule maintenant `(Grundlohn + Zusatz) × heures` **par Einsatz** sur les minutes exactes, somme, et arrondit **une** fois — mot pour mot `logic.js#berechneLohnMonat` (n°230, décision 4). Le panneau **décompose** ce seul arrondi au lieu d'en refaire un second. | `src/modules/lohn/nachweis.js:446-473` | `welt/vt-lns-orakel.test.js::BEFUND LNS-004` · `nachweis/vt-lns-nachweis-abgleich.test.js::BEFUND LNS-004`. NW02 · 2026-10 : **3.367,54 € → 3.367,55 €**, exactement le Brutto du Lohn-Monat. |
| 4 | **LNS-005** | **TRANCHÉ PAR LE PROPRIÉTAIRE (décision 31), puis câblé** | *Ce n'est pas une correction, c'est un arbitrage.* Les **910,00 €** de Verpflegungsmehraufwand étaient imprimés dans « Lohnkosten-Gesamt » de six documents officiels et ne sortaient par **aucune** porte de la paie. Les deux lectures étaient légitimes (cahier VT-LNS §8 · cahier des 150, S039) ; la maison a désormais un **réglage** `sd.vma.modus` à deux valeurs, avec un « gültig ab » comme les Zuschläge (décision 3) pour qu'un mois clos garde le sien, et sous le **droit des Lohnsätze**. **Décision 31 : le VMA n'est pas payé (lecture B)** — ligne d'information du Nachweis, **hors** du total. Le régime par défaut est donc `hinweis`, et pas un euro ne bouge tant que personne ne coche. | `src/lib/lohn.js:287-331` · `src/lib/lohnarten.js:24` · `src/modules/lohn/logic.js` · `nachweis.js:478-509,553` · `repository.js#vmaRegelSetzen` · `LohnBereich.jsx` | `welt/vt-lns-orakel.test.js::BEFUND LNS-005 — RÉPARÉ · régime par défaut « hinweis »` : aucune ligne DATEV, aucune colonne CSV, `A.vma === 0`, `Auszahlung = Brutto − Abzüge` — et la ligne **s'imprime toujours**, hors total. |
| 5 | **LNS-006** | **RÉPARÉ** | La règle ④ du Prüfassistent (« als abwesend geführt, aber Stunden erfasst », sévérité `hoch`, donc **bloquante**) lisait `z.abwesend`, un champ que son unique producteur ne posait **jamais** : morte depuis sa naissance. Le champ se pose désormais **à la source**, en deux gestes : `berechneLohnMonat` garde les **journées** de catégorie (`A.katTage`), et `lohnZeilenAus` pose `abwesend` / `abwesendTage` par un rapprochement de **jours**. Ce qu'est une absence se lit au **catalogue** (`zeitKategorie`), jamais par une liste de libellés recopiée. | `src/modules/lohn/logic.js:390` · `src/modules/lohn/pruefassistent.js:44-48,146-169,295-304` | `welt/vt-lns-orakel.test.js::BEFUND LNS-006 — RÉPARÉ · la règle abwesend_mit_stunden mord enfin`. Non-régression : `modules/lohn/__tests__/agenten-lns-006-abwesend-mit-stunden.test.js` (11 mesures). |
| 6 | **LNS-L01** | **RÉPARÉ** | `lohnRepository.freigeben` posait trois questions (rôle, mois clos, dossier documentaire) et **aucune** sur les Klärungen ouvertes, pendant que l'écran écrivait l'avertissement en rouge et laissait le bouton vif. La **quatrième** garde est posée, en dernier, juste avant que l'argent ne parte. **Une seule autorité sur le fait** : `offeneFaelleImMonat`, celle que le Monatsabschluss lit déjà — la porte la **demande**, elle ne la recopie pas. Le motif nomme le cas par son numéro de la décision 26b, dans la **même** phrase que le bandeau de l'écran. Le verrou est **par mois** ; reprendre une Freigabe reste permis. | `src/modules/lohn/klaerung.js:182` · `src/modules/lohn/repository.js:225-235,369,394` | `lohn/vt-lns-lohn-klaerung-freigabe.test.js::BEFUND LNS-L01 — RÉPARÉ`. Non-régression : `agenten-lns-l01-klaerung-haelt-die-freigabe.test.js` (quatre blocs). |
| 7 | **LNS-L03** | **RÉPARÉ** | `exportSchluessel` rangeait une pièce sous (mois, type, **homme**) — le module n'y entrait pas, et le DATEV du bureau **archivait** celui du chantier du même mois. La clef porte maintenant son **canal** : `[monat, typ, mitarbeiter]` plus le canal quand ce n'est pas celui de la maison (le chantier), donc les deux paies de la décision 29 ne se recouvrent plus. | `src/modules/dateien/lohnexport.js:188-193` | `lohn/vt-lns-lohn-datev.test.js::BEFUND LNS-L03`. |
| 8 | **LNS-003** | **RÉPARÉ** | `azkMonat` ne bornait ni `aufbau`, ni `abbau`, ni `neu` : les trois naissaient avec la traîne du flottant (`53,05000000000001`), et le contrôle n° 3 comparait ce brut au `R2` de la même somme — **FALSE sur une chaîne juste**. La borne vit désormais **là où les valeurs naissent** ; le contrôle compare des centièmes des deux côtés. Comme le NEU d'un mois **est** le Vormonat du suivant, toute la chaîne en hérite. | `src/lib/vertrag.js:154-163` · `src/modules/lohn/nachweis.js:619` | `welt/vt-lns-orakel.test.js::BEFUND LNS-003` — `kontrollen.azkKette` vaut `true` pour les six Nachweise. Non-régression : `agenten-lns-003-das-zeitkonto-entsteht-auf-den-hundertstel.test.js` (5 mesures). |
| 9 | **LNS-N01** | **RÉPARÉ** | « Ges. Lohn — Stunden » était écrit `gesLohnStunden: grundStunden`, une **copie** du premier compteur : le gabarit imprimait deux fois la même valeur et laissait croire à un contrôle qui n'existait pas. Il totalise maintenant ce que le décodage lui donne (`VORLAGE-NACHWEIS.md` §5). | `src/modules/lohn/nachweis.js:597-599` | `nachweis/vt-lns-nachweis-zwoelf.test.js::BEFUND LNS-N01`, sur les 12 documents. NW01 · 09 : `[183 · 40,5 · 223,5]` au lieu de `183`. Non-régression : `agenten-lns-n01-ges-lohn-zaehlt-endlich-selbst.test.js` (6 mesures). |
| 10 | **LNS-001** | **RÉPARÉ** | `baustellenBasis` arrondissait la part de **chaque** Einsatz alors que la répartition est un prorata de **minutes** : 41.000,00 € facturés ressortaient à 41.000,07 €. La méthode est désormais **nommée et exportée** — `groessteResteCt` : on somme les parts exactes, on arrondit le total **une** fois, chacun reçoit son plancher, et les centimes qui manquent vont aux **plus grands restes** (à égalité de reste, à la plus grande part ; à égalité de part, à la dernière). C'est la décision 4 transposée à l'Erlös. | `src/modules/statistik/logic.js:522,668,691` | `welt/vt-lns-orakel.test.js::BEFUND LNS-001` et `statistik/vt-lns-statistik-gesten.test.js::§20 ④`. **41.000,07 € → 41.000,00 €**, B01 / B02 / B03 au centime. Non-régression : `agenten-lns-001-die-rechnung-verliert-keinen-cent.test.js` (11 mesures). |
| 11 | **LNS-008** | **RÉPARÉ** | La ligne **Summe** du PDF **et** de l'Excel premium portait **dix** cellules pour un en-tête de **onze** : « Material » manquait au pied et tout se décalait d'un cran (2.700 € affichés sous « Material », « Marge % » vide) — pendant que le CSV, lui, était juste. Le pied porte maintenant ses onze cellules, dans l'ordre de l'en-tête. | `src/modules/statistik/components/StatistikBereich.jsx:836-840` (PDF) et `:865-867` (Excel) | `statistik/vt-lns-statistik-gesten.test.js::BEFUND LNS-008`. |
| 12 | **LNS-009** | **RÉPARÉ** | `kostenAusKraftstoff` promettait « l'argent réellement sorti » et lisait `betragDerAnfrage`, c'est-à-dire l'**avance libérée** : 65,00 € facturés à deux chantiers alors qu'ils étaient déjà rentrés en caisse par la Lohnart 2000. La fonction remonte maintenant la chaîne `beleg → transaktion → anfrage` et calcule `kontrollierterBetrag` — la somme des Belege **quand ils sont tous `geprueft`** avec un montant ; un seul en attente et l'avance tient. La position porte sa **provenance** (`vorlaeufig`, `vorschuss`, `belegBetrag`, `belegDifferenz`, décision 7) et son libellé dit « (Vorschuss) » tant que rien n'est vérifié. | `src/modules/statistik/sammler.js:191-208,227-253` | `statistik/vt-lns-statistik-rentabilitaet.test.js::BEFUND LNS-009` — les chantiers portent **475,00 / 700,00 / 560,00 €**, total 1.735,00 €. Non-régression : `agenten-lns-009-der-geprueft-beleg-faehrt-zur-baustelle.test.js` (12 mesures). |

### Moyens (3)

| nr | Id | État | Ce qui a été fait | Où | Preuve |
| ---: | --- | --- | --- | --- | --- |
| 13 | **LNS-L02** | **RÉPARÉ** | `gehalteneExporte` avait été écrit pour la décision 28 et **n'avait aucun appelant** : un DATEV déposé par la porte laissait l'avis de clôture à « 0 Dateien ». La clôture compte désormais les **deux moitiés** de la décision 28 — les pièces que la maison **garde** pour ce canal, et les départs que le **journal** a vus — un fichier présent des deux côtés ne comptant qu'une fois (c'est la clef du dépôt qui l'identifie). Un dépôt ou un journal illisible ne fait pas taire la cloche : elle sonne sans le compte. | `src/modules/abschluss/repository.js:264-267` · `src/modules/dateien/lohnexport.js#glockenDateien` | `lohn/vt-lns-lohn-abschluss.test.js::BEFUND LNS-L02`. |
| 14 | **LNS-007** | **TRANCHÉ PAR LE PROPRIÉTAIRE (05.09, 22 h), puis câblé** | La Defizit-Analyse rangeait sous « Kfz » tout ce qui n'était ni material, ni kraftstoff, ni unterkunft : le Statistiker lisait « Kfz liegt 1300 % über dem Median » sur un chantier **sans un euro de véhicule**. le propriétaire a tranché : « les Eigene Kosten **gardent leur catégorie** dans l'analyse ». « Kfz » se resserre donc sur le **parc** (`KFZ_KATEGORIEN`), un sixième poste porte le reste **sous son nom**, et chaque poste **nomme** les catégories qui le remplissent (`quellen`). La somme des postes reste `row.kosten`, au centime. | `src/modules/statistik/logic.js:795-815` (`KFZ_KATEGORIEN`, `defizitPosten`, `bucheKostenPosition`) | `statistik/vt-lns-statistik-rentabilitaet.test.js::BEFUND LNS-007` — les cinq postes de S59 nommés, `4.000 + 1.000 + 600 + 800 + 3.500 = 9.900`. |
| 15 | **LNS-010** | **RÉPARÉ** | Le Kosten-Inventar rendait la règle de la **catégorie** sans appliquer la priorité de `wirkungFuer` (« le plus précis gagne ») : 4.500,00 € annoncés « Pauschal auf alle Baustellen » alors que les treize positions partaient en direct et que l'Umlage valait 0,00 €. Le compteur prévu pour avertir (`eigeneRegel`) affichait 0. L'inventaire passe maintenant par `wirkungFuer`, et `eigeneRegel` compte les positions qui **échappent** au réglage. | `src/modules/statistik/logic.js:280-324` | `statistik/vt-lns-statistik-rentabilitaet.test.js::BEFUND LNS-010`. |

**Compte : 15 défauts, 15 fermés.** Douze par une correction de code, trois par une **décision de le propriétaire**
ensuite câblée (LNS-005 · décision 31, LNS-007 · arbitrage du 05.09 22 h, et — hors des quinze — la
question de la Lohnart 2000, décision 2, dont le §4 ci-dessous rend compte).

---

## 2. La feuille des neuf critères du §20, rejouée

```
$ npx vitest run C:/Users/wilfr/josan-app/src/__tests__/vt-lns --no-file-parallelism

 Test Files  11 passed (11)
      Tests  257 passed (257)
   Duration  36.09s
```

**Aucun `it.fails` ne subsiste dans le dépôt entier** (`grep -rn "it\.fails(" src/` → 0). La ligne de
vitest ne porte donc plus « expected fail » : c'est, à elle seule, la preuve que les quinze attendus
sont mesurés **et verts**, et non gardés en réserve.

| # | Critère du cahier | Verdict | Ce qui a changé depuis le 05.09 |
| --- | --- | --- | --- |
| ① | **Lohn → Nachweis : identique** | **TENU** *(était : NON TENU)* | Les six documents de chantier disent le Brutto de la paie au centime. Les 504,00 € imprimés et non versés (LNS-002) et le centime de NW02 · 10 (LNS-004) sont refermés. Titre du banc : « ① Lohn → Nachweis : identique — les six documents le sont (LNS-002, LNS-004 réparés) ». |
| ② | **Lohnkosten → Statistik : identiques** | **TENU** | Inchangé — 1.800.000 ct des deux côtés. |
| ③ | **Kostenquellen → Statistik : aucune perte / duplication** | **TENU**, et **la réserve est levée** | Les 13 positions étaient déjà uniques ; deux d'entre elles portaient le **mauvais montant** (LNS-009, 65,00 €). C'est réparé : la réserve chiffrée du 05.09 n'a plus d'objet. |
| ④ | **Erlös → Baustelle : correct** | **TENU** *(était : NON TENU)* | 41.000,00 € facturés ressortent à **41.000,00 €**. Titre du banc : « ④ Erlös → Baustelle : correct — les trois portent leur facture au centime (LNS-001 réparé) ». |
| ⑤ | **Statistik → Ergebnis / Marge : correct** | **TENU**, et **les 7 centimes ont disparu** | Le seul écart du 05.09 était le report de ④. |
| ⑥ | **Modification Lohn → Statistik se met à jour** | **TENU** | Inchangé — B01 gagne exactement +100,00 €. |
| ⑦ | **Modification Statistik → ne touche jamais Lohn / Nachweis** | **TENU** | Inchangé — empreinte JSON identique, octet pour octet. |
| ⑧ | **Nachweis rempli au maximum** | **TENU** | Inchangé — portefeuille 68/68. |
| ⑨ | **B03 détecté en déficit après Fremdleistung** | **TENU**, et **la marge tombe juste** | −899,93 € devient **−900,00 €** : le report de LNS-001 est refermé jusque-là. |

**Neuf critères sur neuf.** Le cahier dit « *Le test est réussi uniquement si …* » : la condition est
désormais remplie.

---

## 3. Ce que la suite complète dit

Trois courses de la suite entière, en série, journaux dans `C:/Users/wilfr/JosanV10/` :

| Course | Journal | Résultat | Ce qu'il restait |
| --- | --- | --- | --- |
| 1 | `lns-vert.log` | `1414 passed \| 8 failed (1422)` · 1 838 s | 8 fichiers rouges — **aucun** dans `src/__tests__/vt-lns/` |
| 2 | `lns-vert-2.log` | `1420 passed \| 6 failed (1426)` · 1 705 s | 6 fichiers, dont 4 rouges **nés pendant la course** (la vague d'écran écrivait dans `src/`) |
| 3 | `lns-vert-3-A.log` + `lns-vert-3-B.log` | **`1434 passed (1434)` · `18945 passed (18945)`** · 773 s | **rien** |

**La troisième course est VERTE, en entier et sans une seule exception :**

```
$ npx vitest run src/__tests__ src/lib src/components src/data --no-file-parallelism --reporter=dot
 Test Files  495 passed (495)
      Tests  7512 passed (7512)
   Duration  309.79s

$ npx vitest run src/modules --no-file-parallelism --reporter=dot
 Test Files  939 passed (939)
      Tests  11433 passed (11433)
   Duration  463.32s
```

**495 + 939 = 1 434 fichiers — exactement ce que `find src -name "*.test.js*"` compte : aucun fichier
n'échappe à la mesure.** Le découpage en deux passes n'est pas un choix de confort : cette machine a
**7,21 Go** et il en restait **0,83 Go de libre** (la vague d'écran et ses navigateurs tournaient) ;
la suite lancée d'un seul tenant s'est fait tuer deux fois de suite en cours de route
(`lns-vert-3.log`, `lns-vert-3b.log`, exit 127, journaux tronqués à 30 et 75 Ko). Les deux passes se
recouvrent exactement le dépôt et ne recouvrent rien d'autre.

**`Tests 18945 passed (18945)` — sans « expected fail ».** C'est la ligne qui compte : au 05.09 elle
disait `18271 passed | 19 expected fail`. Les dix-neuf attendus qui gardaient les quinze défauts sont
tous devenus des mesures vertes.

`npx eslint src` : **pas une ligne** (code de sortie 0). `npm run build` : **vert**
(`✓ built in 4.33s`, Service Worker étampé `CN_pofE6`).

---

## 4. Les rouges rencontrés hors territoire, et ce qu'ils étaient

Chacun a été **rejoué seul, machine calme**, avant tout jugement — c'est ce qui sépare un défaut d'une
collision avec un correcteur encore en vol.

**Réparés dans le code (2).**

- `src/modules/lohn/repository.js:563` — la cloche du régime VMA partait en `ziel: { tab: "lohn" }`.
  « lohn » n'est pas l'un des six onglets de l'application Mitarbeiter (plan, stunden, chat, antr,
  material, profil) : c'est `view === "lohn"` de la Disposition. Une cloche adressée à `dispo:chefin`
  et `dispo:lohn` avec un onglet fantôme, c'est **JOSAN-P1-015 rejoué** — le bouton « Öffnen » ouvrait
  un écran **blanc**. Elle part maintenant en `ziel: { view: "lohn" }`, comme les portes voisines qui
  visent le même écran. Banc : `interaktion.notif-ziele-existent.test.js`.
- `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx:143` — le texte JSX « `km ·` » vivait
  hors de `tt()`. Il passe par `tt("km")`, la forme que trois autres écrans emploient déjà.
  Banc : `i18n.coverage.test.js`.

**Bancs RESSERRÉS parce qu'une décision de le propriétaire ou une réparation datée a changé la règle (4).**
Aucun n'a été désarmé : chacun mesure désormais la règle **décidée**, et nomme ce qu'il protège.

- `src/__tests__/szenario200.05-monatsende.test.js:191` — épinglait `gesamt = stdUndZulagen + vma`,
  **toujours**. **Décision 31** : le VMA est une ligne d'information, hors du total. Le banc exige
  maintenant les **deux** régimes : en `hinweis` (le défaut) le total vaut 720,00 € et la ligne
  s'imprime quand même (70,00 €, 5 journées, `vmaHinweis: true`) ; en `auszahlung` la même feuille
  passe à 790,00 €. Un total qui laisserait le VMA dehors **en le faisant disparaître de la feuille**
  ferait rougir ce banc.
- `src/__tests__/vt-lns/lohn/vt-lns-lohn-abzuege.test.js` et
  `src/__tests__/vt-lns/welt/vt-lns-orakel.test.js:167` — épinglaient « deux retenues, deux lignes
  2000 » (cahier S52). **Décision 2 de le propriétaire** : « Lohnart 2000 unique au DATEV — une ligne,
  doctrine n°113 tient ; **le cahier se corrige** ». Une décision prime le cahier : le **fichier** du
  Steuerberater garde sa ligne unique portant la somme (−325,00 € pour NW01), et ce que S52 protège —
  savoir **laquelle** des deux retenues on conteste — est mesuré là où il vit désormais : sur la ligne
  du mois (`abzugPositionen`, 300,00 € « Vorschuss · Vorschuss August » et 25,00 € « Kraftstoff ·
  Tankbeleg-Differenz KW37 »), donc à l'écran. **L'oracle a été corrigé avec la décision** :
  `ORAKEL-LOHN.json → datev.abzug_zeilen` porte la ligne unique, et un bloc neuf
  `datev.abzug_positionen` porte le détail. C'est le seul endroit de cette passe où un SOLL a bougé,
  et il a bougé **parce que le propriétaire l'a dit**.
- `src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js:191` — épinglait `LOHN_FELDER` à **trois**
  noms. Le régime VMA est entré derrière la **même** serrure (`state:lohnsaetze`), et c'est juste : le
  laisser dans `app:stammdaten` aurait donné au rôle `verwaltung`, qui n'a aucun droit sur la paie, le
  pouvoir d'ouvrir un versement. Le banc exige toujours les trois noms du n°370 un par un, ferme la
  liste sur un quatrième nommé, et mesure que ce quatrième vit sous le même droit
  (`darfLohnsaetze("verwaltung") === false`). Les deux mesures qui comptent — « rien n'atteint ce
  navigateur », « la porte du blob se referme » — bouclent sur `LOHN_FELDER` : elles couvrent `vma`
  d'office.

**Outils de mesure réparés — angles morts, pas indulgences (3).**

- `src/__tests__/interaktion.repository-methodes.test.js` — criait au fantôme sur
  `planungRepository.vormerkenWeek()`, qui **existe** et doit rester **synchrone** (c'est le dernier
  souffle de la page : une écriture différée n'y atterrit jamais). Le détecteur ne lisait que
  `async nom(`, `nom: async (`, `nom: (` et les lignes d'identifiants — la méthode abrégée synchrone
  `nom(a, b) {` était **hors du périmètre mesuré**, donc une faute de frappe sur l'une d'elles passait
  sans un mot. Elles y entrent, les mots-clés du langage écartés nommément. Une mesure neuve prouve
  que la passe a des dents (`vormerkenWeek` vue, `vormerkenWoche` toujours fantôme).
- `src/__tests__/agenten-spur-stille-schreibungen.test.js:186` — l'ancre exigeait la signature
  **exacte** `async loeschen(id, akteur)`. La porte a reçu ses options (`{ rolle, schreibRechte }`) et
  le banc s'est éteint en criant « introuvable » — il aurait laissé passer une suppression réellement
  muette. Il reconnaît maintenant la **fonction** (implémentation kv contre façade `return kv.…`) et
  non la longueur d'une liste d'arguments.
- `src/modules/unterkunft/__tests__/n316-…test.js:86` — le banc avait sa **propre** autorité de date,
  `d.toISOString()`, c'est-à-dire **UTC**, alors que tout ce qu'il mesure lit l'heure de Berlin. Deux
  jours de l'année cet écart devient une faute : chaque nuit entre 00 h et 02 h, et au passage à
  l'heure d'hiver. Mesuré cette nuit à 01 h 24 : `dans(20)` rendait `2026-09-25` (encore en CEST) quand
  `dans(50)` rendait `2026-10-26` (déjà en CET), et la deadline dérivée du second valait `2026-09-26`.
  Le banc s'accusait lui-même. Il emprunte désormais `isoDay` (`src/lib/dates.js`), la même autorité
  que la fonction qu'il mesure. **Aucune assertion n'a été touchée.**

**Artefacts de course, verts au rejeu seul (5).** Ils ne sont **pas** des défauts et n'ont donc **rien**
reçu : `agenten-fix-app-boot-ablauf-und-refus-uebersetzt.test.js` (importe `App.jsx`, dépasse ses
20 s sous charge), `band-nennt-was-wartet-n404-suite.test.js`, `n340-zwei-fragen-eine-nummer.test.js`
(construit un dépôt git, 20 s), `agenten-konf2-S33-der-name-des-abgangs.test.js`
(`empfaengerEntferntAuf` écrit à 00:45:27, **pendant** la course) et `v10.g8-bildschirm-je-tuer.test.js`
(le registre des portes calcule une ligne, puis relit le fichier une seconde plus tard — `material/repository.js`
avait été réécrit entre les deux). Même chose pour un faux positif d'eslint sur
`agenten-konf2-S51-…test.js` à 01:41:48 : muet au rejeu.

---

## 5. i18n — les clefs posées

Trois passes, parce que la vague d'écran écrivait pendant que je posais.
**Total : 36 clefs allemandes × 5 langues = 180 entrées**, toutes en tête de leur bloc de langue, une
clef par ligne (`i18n.doublons` lit le fichier ligne à ligne), et jamais une clef déjà écrite.

- **30 clefs** — le régime VMA de l'écran Lohn (15), les traces du Verlauf (`Ist-Zeit gemeldet`,
  `VMA-Regel geändert`), les textes de `klaerung.js` et `repository.js` rendus par le correcteur du
  Lohn (7), le Fuhrpark (`Zuletzt eingetragen`, la file d'attente du formulaire), la Statistik
  (`Größter Anteil`), la Verwaltung (le retrait d'un document de la Personalakte, et les deux clefs
  **composées** `Details im Verlauf (antrag_genehmigt|abgelehnt)` que les gardes ne voient pas).
- **5 clefs** apparues pendant la première course : `📎 Dokument herunterladen` et les quatre libellés
  de chantier du Verlauf.
- **1 clef** apparue pendant la deuxième : l'avertissement du Fuhrpark sur la file d'attente.

`i18n.coverage`, `i18n.logik`, `i18n.doublons`, `i18n.material-antraege` : **verts**.
**La digue du n°337 n'a pas bougé d'un cran** — `PLAFOND = { fr: 7, tr: 20, pl: 9, ro: 11 }` est une
égalité **exacte**, et elle tient : les 180 valeurs neuves portent leurs signes.

---

## 6. Ce qui reste ouvert

**Rien de la campagne VT-LNS.** Les points ci-dessous sont nommés parce qu'ils ont été **vus** en
refermant les quinze, pas parce qu'ils en font partie.

1. **La Freigabe du Lohn ne lit toujours pas le bloqueur du Prüfassistent** (`lohnBlocker.ohneSatz` —
   les vacations payées 0,00 €). Le Monatsabschluss le lit, la Freigabe non : c'est le **second**
   garde-fou du même geste, de la famille de LNS-L01 mais un défaut distinct, **non ouvert par la
   campagne**. Le banc le garde à vue et le **nomme** :
   `src/__tests__/vt-lns/lohn/vt-lns-lohn-klaerung-freigabe.test.js`, dernier `it` du bloc BEFUNDE.
   Trancher si un taux manquant doit arrêter l'argent est une règle de conduite : elle appartient à
   le propriétaire.
2. **Le mois à cheval sur deux versions de Zuschlag porte les deux dans la DONNÉE, pas encore sur le
   PAPIER.** `nachweisMonat` rend bien `lohnkosten.zuschlaege.fz.versionen = [{125 %, 7,5 h,
   187,50 €}, {200 %, 7,5 h, 300,00 €}]`, mais le panneau du gabarit n'émet qu'**une** ligne par
   majoration, étiquetée du pourcentage le plus élevé : `nachweisVorlage.js:120-124` écrirait
   « FZ - 200% · 15 h · 487,50 € », et qui divise lit 32,50 €/h — un taux qu'aucune des deux versions
   n'a eu. **Deux règles légitimes s'affrontent** : la consigne LNS-N02 (« un mois à cheval imprime
   les deux ») et la grille du gabarit, épinglée deux fois (`nachweisVorlage.test.js:66-73`,
   `vt-lns-nachweis-zwoelf.test.js:378-381`) et qui ne bouge pas. Le monde VT-LNS ne fait pas
   trancher : son relais tombe pile au 01.10. **Question à le propriétaire** : le gabarit accepte-t-il une
   ligne de plus quand une majoration a été relayée en cours de mois, ou le document se contente-t-il
   du taux de la dernière version en vigueur ?
3. **Le régime VMA a sa porte à l'écran, et elle n'a pas été vue à l'œil.** `vmaRegelSetzen` fait le
   droit (`darfLohnsaetze`), le mois clos, la trace n°158 (`vma_regel_geaendert`, au registre
   `AKTION_LABEL`) et les deux cloches ; l'onglet du Lohn porte le sélecteur, le taux, le seuil et le
   « gültig ab », avec `frage()` et son `okLabel` qui nomment la conséquence. Tout cela est mesuré au
   **banc**. Ce qui n'a pas été fait — la consigne l'interdisait — c'est de l'**ouvrir à l'écran**.
4. **Cinq surfaces restent structurellement hors du banc**, inchangées depuis le §5 du bilan du
   05.09 : l'aspect du PDF, les exports premium **rendus**, le mobile, les deux gestes qui vivent
   entièrement dans `legacy/App.jsx` (`state:ist`, le témoin n°378) et les deux chaînes AZK côte à
   côte.

---

## 7. Verdict

> **VERT, AVEC TROIS ARBITRAGES NOMMÉS.**
>
> Les 15 défauts du test allégé sont refermés ; les 19 `it.fails` ont tous été retirés et leurs
> assertions sont vertes. Les **neuf** critères PASS du §20 sont tenus — l'application satisfait
> désormais la condition que le cahier posait et que le bilan du 05.09 déclarait manquée sur deux
> points. Le dépôt entier est vert : **1 434 fichiers, 18 945 mesures, zéro rouge, zéro
> « expected fail »** ; eslint muet, build vert.
>
> Trois fermetures ne sont **pas** des corrections mais des **décisions de le propriétaire**, câblées ensuite :
> le VMA (décision 31 — ligne d'information, hors total, régime réglable et daté), la ventilation des
> Eigene Kosten dans la Defizit-Analyse (05.09, 22 h), et la Lohnart 2000 unique au DATEV (décision 2,
> qui a fait **corriger l'oracle** et non le fichier).
>
> Deux questions restent ouvertes et sont posées, chiffres à l'appui : le papier d'un mois à cheval sur
> deux versions de Zuschlag, et le second garde-fou de la Freigabe (un taux manquant doit-il arrêter
> l'argent ?). Aucune des deux ne se tranche dans le code.
