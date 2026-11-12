> ## ✅ DÉCISION DE LE PROPRIÉTAIRE, 24.10.2026 — L'ORDRE EST FIXÉ
>
> « Non : laisse le correctif non commis. K2 rejoue ou retire les 21 lignes
> d'abord, puis il se commettra sans aucun rouge. »
>
> **Donc, dans cet ordre, et pas l'autre :**
>
> 1. **K2 rejoue ou retire les 21 lignes** listées ci-dessous, par lot et par
>    propriétaire. Les **2 du côté écran d'abord** : sans elles la colonne
>    écran du Gate Sweep n'a aucune mesure.
> 2. **Puis** `correctif-pret-register-spalten.mjs.txt` se commet — et il se
>    commettra **sans un seul rouge**, puisque la clause « rien ne se perd en
>    silence » n'aura plus d'orphelin à nommer.
>
> **Ce qui tient la dette entre-temps** :
> `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js` — commis et **vert**
> (4/4). Il rougit dès qu'une **22ᵉ** ligne morte apparaît, et réparer fait
> **baisser** le compte sans jamais le faire rougir. La dette ne peut donc ni
> grandir en silence, ni pénaliser celui qui la ferme.
>
> **État vérifié au moment de la décision** : le correctif est **absent** du
> coloreur commis (0 occurrence de sa règle dans `register-spalten.mjs` à
> HEAD), joint en clair à côté de ce dossier, et le registre **ne mente pas**
> (0 cellule scellée par un geste mort sur 5 751 scellées).

# Les 21 lignes de preuve périmées — registre nominatif, par lot et par propriétaire

> ## ⚠ CORRECTION À MON PROPRE RAPPORT, À LIRE AVANT TOUT
>
> J'ai rapporté que **huit cellules scellaient du vert avec un attendu qui
> disait l'inverse**, et que les deux lignes du côté écran portaient tout
> `summeLauf4.ecran.pass = 2`. **C'était vrai quand je l'ai mesuré. Ce ne
> l'est plus.** Mesuré sur la tête courante, coloreur **non corrigé** (donc
> ce n'est pas l'effet de mon correctif) :
>
> | mesure | avant | **aujourd'hui** |
> |---|---|---|
> | cellules scellées par un geste mort (sur 15 048 cellules, 5 751 scellées) | 8 + | **0** |
> | les dix cellules `CLOSED MONTH` d'unterkunft | `banc: PASS`, geste mort | **`nicht gespielt`, aucun geste** |
> | `summeSpalten.ecran` | `pass: 2` | **`pass: 0`, tout `nichtGespielt`** |
>
> **C'est mon propre lot qui l'a réparé, en passant et sans que je le voie :**
> en donnant leurs neuf blocs `monat` aux fiches, les gestes `ohne-m2` du 04.12
> sont devenus des `monat-zu` du 03.12, et la régénération de la chaîne a
> réécrit les sceaux. Je ne l'ai découvert qu'en venant écrire cette liste.
>
> **Ce que ça change pour la décision.** Le registre ne **ment** plus : aucune
> cellule ne s'appuie sur un geste mort, et la colonne écran ne prétend plus
> rien (elle est honnêtement vide). Il reste **21 lignes de preuve inertes** —
> du papier périmé, qui ne scelle rien. La gravité est donc d'un cran en
> dessous de ce que j'avais annoncé, et l'urgence du correctif avec.

## Ce qui reste exactement

**21 lignes** dans les fichiers `BEWEIS-*` citent un geste absent des 7 345
gestes du Drehbuch. Chacune scelle **zéro** cellule (vérifié une par une).
Elles sont donc *inertes*, et leur seul tort est d'exister : la clause « rien
ne se perd en silence » les refuserait si le coloreur les nommait.

## Le registre nominatif — un nom se retrouve, un chiffre se périme

### Lot : unterkunft / TRAIN 5 — 10 lignes, mortes par COUVERTURE

Le train 5 a posé les appels du garde de mois dans le code ; leurs gestes
`ohne-m2` (« ce contrôle n'est pas couvert ») ont donc perdu leur objet, et le
générateur les a écartés du bloc `ohne`. Leur mort est la **conséquence d'une
réparation**, pas un oubli.

| preuve | geste |
|---|---|
| `BEWEIS-BANC-2026-12-04.jsonl:425` | `2026-12-04\|unterkunft\|ohne-m2\|unterkunftRepository.aendern#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:427` | `…\|unterkunftRepository.belegen#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:521` | `…\|unterkunftRepository.loeschen#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:429` | `2026-12-04\|einsatzleiter\|ohne-m2\|unterkunftRepository.tagSetzen#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:430` | `…\|unterkunftVertragRepository.aendern#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:431` | `…\|unterkunftVertragRepository.anlegen#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:432` | `…\|unterkunftVertragRepository.beenden#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:434` | `…\|unterkunftZuordnungRepository.aendern#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:435` | `…\|unterkunftZuordnungRepository.anlegen#kontrolle` |
| `BEWEIS-BANC-2026-12-04.jsonl:436` | `…\|unterkunftZuordnungRepository.beenden#kontrolle` |

**À rejouer** : les 10 gestes `monat-zu` du **03.12** qui les remplacent (ils
existent, `ergebnis: "refus"`, motif complet). Propriétaire : la campagne K2,
périmètre unterkunft.

### Lot : sonstigeAntraege — 7 lignes · verwaltung — 1 · material — 1

Hors train 6 et hors unterkunft. Leur geste `statistiker|falscher-akteur` (et
un `material|rueckweg`) a quitté le Drehbuch pour une raison que je n'ai **pas**
établie : je ne l'invente pas, et c'est à leur lot de le dire.

| preuve | geste | lot |
|---|---|---|
| `BEWEIS-BANC-2026-11-26.jsonl:252` | `…sonstigeAntraegeRepository.antragBearbeiten#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-26.jsonl:651` | `…sonstigeAntraegeRepository.checkinKorrigieren#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-26.jsonl:655` | `…sonstigeAntraegeRepository.genehmigungZuruecknehmen#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-26.jsonl:803` | `…sonstigeAntraegeRepository.antragWiederherstellen#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-27.jsonl:371` | `…sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-27.jsonl:375` | `…sonstigeAntraegeRepository.tauschZurueckziehen#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-30.jsonl:232` | `…sonstigeAntraegeRepository.tauschUmsetzen#kontrolle` | sonstigeAntraege |
| `BEWEIS-BANC-2026-11-26.jsonl:531` | `…verwaltungRepository.einsatzFreigabeAnfordern#kontrolle` | verwaltung |
| `BEWEIS-BANC-2026-11-30.jsonl:659` | `2026-11-30\|material\|rueckweg\|materialRepository.rueckgabeNeuEntscheiden#kontrolle` | material |

### Lot : datencenter, côté ÉCRAN — 2 lignes

| preuve | geste |
|---|---|
| `BEWEIS-2026-12-16.jsonl:1` | `2026-12-16\|master\|datencenter-nachweis-paket\|dcnp-r2` |
| `BEWEIS-2026-12-16.jsonl:2` | `2026-12-16\|master\|datencenter-fiche\|dcf-r1` |

**Ce sont les deux SEULES lignes de preuve du côté écran.** La session de pose
avait raison d'insister dessus, et la mesure la confirme d'une façon qu'elle
n'attendait pas : la colonne écran du registre affiche aujourd'hui
`pass: 0, fail: 0, nichtGespielt: 7524`. Elle ne repose sur rien **et elle ne
prétend rien** — c'est honnête, pas faux. Mais cela veut dire que **la colonne
écran du Gate Sweep n'a, à ce jour, aucune mesure**. Ces deux-là restent donc
les premières à rejouer, non pour corriger un mensonge, mais pour que cette
colonne existe.

## Ce que je n'ai pas fait, et pourquoi

**Je n'ai pas écrit de liste signée lue par un banc**, parce que la mesure dit
que c'est impossible sans toucher une garde :

* `gate-sweep.test.js` ne lit qu'**une** liste signée,
  `TORE-AUSSER-REGISTER.json` (43 entrées, et elle porte
  `unterschrift_proprietaire`).
* Elle est indexée par **nom de porte** (`t.tor`), et ne sert qu'à la famille
  « porte inconnue ». Un sceau mort n'est pas une porte inconnue : il
  s'identifie par geste + fichier + ligne, et ne rentre pas dans cette forme.
* Le seau qui recevrait la phrase (`andere`) exige **exactement zéro**, **sans
  aucun mécanisme de signature**.

Donc : écrire la liste aurait voulu dire **élargir la clause**. Une garde se
respecte, elle ne se contourne pas. Ce document est un registre pour la
campagne, pas une tolérance.

**Et je n'ai pas commis le correctif du coloreur**
(`correctif-pret-register-spalten.mjs.txt`), mesuré à son coût exact :
`gate-sweep.test.js` passe à **37/38**, un seul rouge, cette clause. Puisque
le registre ne mente plus, ce correctif n'est plus une réparation urgente :
il est **préventif**, et la prévention est **déjà en place** par le banc
`src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js`, qui rougit dès qu'une
**22ᵉ** ligne morte apparaît — et qui est vert.

**L'ordre qui ne coûte rien** : la campagne K2 rejoue (ou retire) les 21
lignes, puis le correctif du coloreur se commet sans un seul rouge. Dans
l'autre ordre, il bloque la pose du train 6 pour une prévention déjà acquise.

## Échéance et propriétaire

| lot | lignes | à faire | propriétaire |
|---|---|---|---|
| unterkunft / train 5 | 10 | rejouer les `monat-zu` du 03.12 | campagne K2 |
| sonstigeAntraege | 7 | établir pourquoi le geste est parti, puis rejouer ou retirer | lot sonstigeAntraege |
| verwaltung | 1 | idem | lot verwaltung |
| material | 1 | idem | lot material |
| datencenter (écran) | 2 | **à rejouer en premier** : la colonne écran n'a aucune mesure | coordination (joueur d'écran) |

**Échéance** : avant la pose du train 6 pour les 2 du côté écran (sans elles la
colonne écran reste vide) ; avec la campagne K2 pour les 19 autres, qui sont
inertes et ne bloquent rien.

**Tant que ce n'est pas fait**, la garde
`sceaux-morts-aucun-de-plus.test.js` tient la borne : aucune 22ᵉ, et réparer
fait baisser le compte sans jamais rougir.
