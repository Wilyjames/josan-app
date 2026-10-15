# M4 · UN QUART DES CITATIONS DE LA FILE POINTE UNE FAÇADE

> Déposé sur `l4c-m4-b`. **Je n'écris pas `FILE-DES-DEFAUTS.md`** : la fenêtre
> vivante de M4 la tient. Ce fichier est la correction à y recopier, avec
> l'outil qui la refait.

## CE QUE ÇA NE CASSE PAS

**Aucun défaut n'est démenti, aucun compte ne bouge.** Les 2 579 gestes FAIL
restent rangés, les classes restent les mêmes, les propriétaires restent les
mêmes. Ce qui change, c'est **l'endroit où le lot doit regarder** — et c'est
tout ce que la file lui promet.

## LE CONSTAT

La file promet un `fichier:ligne` par défaut. Quand ce `fichier:ligne` tombe sur
une **FAÇADE** — `async X(a) { return kv.X(a); }` — le lot qui l'ouvre voit une
délégation d'une ligne et **aucune garde**, alors que la garde vit ailleurs dans
le même module, parfois 800 lignes plus loin.

**MESURÉ : 23 des 92 citations de la file pointent une façade, soit 25,0 %, et
elles portent 63 gestes-défauts.** Le corps réel est retrouvé **dans le même
fichier pour les 23, zéro orphelin.**

> **MON PREMIER CHIFFRE ÉTAIT 22, ET IL ÉTAIT TROP BAS PAR LA FAUTE DE MON
> DÉTECTEUR.** Ma première règle ne reconnaissait que les façades **d'une seule
> ligne**. En instruisant les avis, je suis tombé sur
> `kraftstoffRepository.belegPruefen` : une façade **sur douze lignes**
> (`async belegPruefen(args) { if (dualSchreiben()) … ; return kv.belegPruefen(args); }`),
> citée à `kraftstoff/repository.js:2534`, **corps à `:1536`** — mille lignes
> plus haut. J'ai élargi le détecteur (`facadeLongue()` : elle délègue son propre
> nom et n'écrit rien elle-même — ni `sSet`, ni avis, ni garde de rôle ou de
> mois) et il l'a trouvée. **Je donne le chiffre et la correction, pas le
> premier chiffre seul.** Et je dis la limite qui reste : une façade qui
> écrirait quelque chose en passant ne serait pas reconnue, donc **25,0 % est
> encore un plancher, pas un plafond.**

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/citations-facade.mjs`
(après `file-des-defauts.mjs`, dont il lit le relevé).

**CONTRÔLE DE L'OUTIL CONTRE LUI-MÊME, et c'est pourquoi je le crois** : la file
porte **déjà** une de ces corrections, écrite à la main par la fenêtre
précédente — « façade `fuhrpark/repository.js:1482` (ce que le registre cite),
**corps `fuhrpark/repository.js:665`** ». **L'outil retrouve `:665` tout seul, à
la ligne exacte.** Une était connue ; **vingt et une ne l'étaient pas.**

## LA CITATION À POSER À LA PLACE

| gestes | porte | défaut | **corps à citer** | façade citée aujourd'hui | forme |
|---|---|---|---|---|---|
| **24** | `fuhrparkRepository.kfzKostenSpeichern` | `D-IDEM-PATRON` | **`src/modules/fuhrpark/repository.js:665`** | `src/modules/fuhrpark/repository.js:1482` | une ligne |
| **5** | `koordinationRepository.berichtSpeichern` | `D-IDEM-PATRON` | **`src/modules/koordination/repository.js:1086`** | `src/modules/koordination/repository.js:1757` | une ligne |
| **4** | `verwaltungRepository.urlaubSpeichern` | `D-PORTE-CASSE-A-VIDE` | **`src/modules/verwaltung/repository.js:1830`** | `src/modules/verwaltung/repository.js:3199` | une ligne |
| **4** | `koordinationRepository.todoSpeichern` | `D-AVIS-QUI-NE-PART-PAS` | **`src/modules/koordination/repository.js:236`** | `src/modules/koordination/repository.js:1743` | une ligne |
| **3** | `verwaltungRepository.dokumentAblaufMelden` | `D-PORTE-CASSE-A-VIDE` | **`src/modules/verwaltung/repository.js:2364`** | `src/modules/verwaltung/repository.js:3214` | une ligne |
| **3** | `fuhrparkRepository.fahrzeugAnfrageStellen` | `D-IDEM-CREATION` | **`src/modules/fuhrpark/repository.js:1039`** | `src/modules/fuhrpark/repository.js:1490` | une ligne |
| **3** | `kraftstoffRepository.belegPruefen` | `D-AVIS-QUI-NE-PART-PAS` | **`src/modules/kraftstoff/repository.js:1536`** | `src/modules/kraftstoff/repository.js:2534` | plusieurs lignes |
| **2** | `koordinationRepository.zielSpeichern` | `D-IDEM-PATRON` | **`src/modules/koordination/repository.js:791`** | `src/modules/koordination/repository.js:1752` | une ligne |
| **1** | `materialRepository.qrEinzelKategorieSetzen` | `D-IDEM-CREATION` | **`src/modules/material/repository.js:1425`** | `src/modules/material/repository.js:2295` | une ligne |
| **1** | `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` | `D-JOURNAL-MUET` | **`src/modules/verwaltung/repository.js:1579`** | `src/modules/verwaltung/repository.js:3184` | une ligne |
| **1** | `fuhrparkRepository.panneMelden` | `D-IDEM-CREATION` | **`src/modules/fuhrpark/repository.js:1268`** | `src/modules/fuhrpark/repository.js:1497` | une ligne |
| **1** | `fuhrparkRepository.fahrzeugDokumentAnlegen` | `D-IDEM-CREATION` | **`src/modules/fuhrpark/repository.js:984`** | `src/modules/fuhrpark/repository.js:1489` | une ligne |
| **1** | `fuhrparkRepository.ereignisLoeschen` | `D-JOURNAL-MUET` | **`src/modules/fuhrpark/repository.js:640`** | `src/modules/fuhrpark/repository.js:1481` | une ligne |
| **1** | `fuhrparkRepository.kfzKostenLoeschen` | `D-JOURNAL-MUET` | **`src/modules/fuhrpark/repository.js:709`** | `src/modules/fuhrpark/repository.js:1483` | une ligne |
| **1** | `fuhrparkRepository.versicherungLoeschen` | `D-JOURNAL-MUET` | **`src/modules/fuhrpark/repository.js:911`** | `src/modules/fuhrpark/repository.js:1485` | une ligne |
| **1** | `statistikRepository.rechnungZeitraumZuruecksetzen` | `D-AVIS-SANS-IDENTITE-AUTRES` | **`src/modules/statistik/repository.js:494`** | `src/modules/statistik/repository.js:895` | une ligne |
| **1** | `materialRepository.inventarSpeichern` | `D-IDEM-PATRON` | **`src/modules/material/repository.js:584`** | `src/modules/material/repository.js:2263` | une ligne |
| **1** | `verwaltungRepository.urlaubStornieren` | `D-AVIS-QUI-NE-PART-PAS` | **`src/modules/verwaltung/repository.js:2479`** | `src/modules/verwaltung/repository.js:3205` | une ligne |
| **1** | `fuhrparkRepository.ereignisSpeichern` | `D-IDEM-PATRON` | **`src/modules/fuhrpark/repository.js:563`** | `src/modules/fuhrpark/repository.js:1480` | une ligne |
| **1** | `fuhrparkRepository.ereignisLoeschen` | `D-MOIS-CLOS-SANS-GARDE` | **`src/modules/fuhrpark/repository.js:640`** | `src/modules/fuhrpark/repository.js:1481` | une ligne |
| **1** | `fuhrparkRepository.kfzKostenLoeschen` | `D-MOIS-CLOS-SANS-GARDE` | **`src/modules/fuhrpark/repository.js:709`** | `src/modules/fuhrpark/repository.js:1483` | une ligne |
| **1** | `kraftstoffRepository.tankbelegDirektAnlegen` | `D-IDEM-CREATION` | **`src/modules/kraftstoff/repository.js:771`** | `src/modules/kraftstoff/repository.js:2416` | une ligne |
| **1** | `notationRepository.bewertungHinzufuegen` | `D-IDEM-PATRON` | **`src/modules/notation/repository.js:231`** | `src/modules/notation/repository.js:988` | une ligne |

## POURQUOI C'EST LA CHOSE LA PLUS UTILE DE CETTE PASSE

**Une mauvaise citation ne se discute pas, elle se suit.** Un lot qui ouvre
`koordination/repository.js:1743` lit `return kv.todoSpeichern(a)` et conclut
honnêtement « cette porte n'a aucune garde » — alors que le corps est à `:236`.
C'est le mécanisme exact par lequel une file juste produit un travail faux, et
il touche **un quart de ses lignes.**

Et il se cumule avec les deux pièges déjà nommés cette nuit :
- **une porte qui passe n'est pas une porte sans garde** (`abrechnungNachtragen`
  exige le mois clos, les neuf « refus supprimé » de K2 sont des gardes
  désarmées par l'enveloppe) ;
- **un avis qui ne part pas n'est pas un avis perdu** (la cloche de
  `empfangBestaetigen` va au conducteur, donc pas à lui-même).

**Les trois disent la même chose** : avant de bâtir un garde, il faut avoir lu
le bon endroit, et savoir ce que la maison a VOULU. La citation est la première
de ces trois conditions, et elle est mécaniquement vérifiable — donc elle doit
l'être.

## LA RÈGLE QUE JE PROPOSE POUR LA FILE

**Aucune ligne ne cite une façade.** `file-des-defauts.mjs` prend son
`fichier:ligne` de `gate-sweep.json`, qui nomme la porte exposée ; il lui
suffirait de faire passer ce `ort` par `corpsDe()` et de citer **les deux** —
« façade X, corps Y » — comme la fenêtre précédente l'a fait à la main pour
`kfzKostenSpeichern`. **Je ne modifie pas son outil** : il est sur `l4c-m4`, et
deux lots n'écrivent pas le même fichier. `corpsDe()` est exporté d'ici, prêt à
être importé.
