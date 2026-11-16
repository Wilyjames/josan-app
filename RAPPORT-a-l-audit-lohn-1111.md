# RAPPORT a/l-audit-lohn-1111 (lot 1)

Base : origin/coord/train-ecrans-5 (prod). Merge seulement. Données inventées.

## Commits (un par faute)
| Faute | Commit | Fichiers | Banc avant → après |
|---|---|---|---|
| L01 MAJ | lnwStunden : sd entier à zuschlaegeFuer | src/lib/lnw.js | l01-lnw-stunden-stichtage : 2 rouges → 2 verts |
| L02 MAJ (montant) | netMinutes 00:00–24:00 = 0 **derrière AUS** `lohn:netminutes_24h_null` | src/lib/lohn.js (l.1076 en place + fin de module), src/data/backendFlag.js (fin de module : pose le lecteur), docs/schalter/lohn-netminutes-24h-null.md | l02-24h-null : 1 rouge → vert (EIN) ; + AUS = paie d'avant (1380, 120, 450, 0) vert |
| L03 MAJ | bruttoMinuten / pauseMinuten acceptent 24:00 = 1440 | src/lib/lnw.js, src/lib/lnwMaterial.js | l03-lnw-bis-2400 : rouge → vert. LN seul : aucun appelant de paie → pas d'interrupteur |
| Ajout 6 (material.md:182) | banc de garde normSd `??` | banc l01b-normsd-null-voulu | déjà corrigé en prod (5ee6af19e) : vert avant et après |

Gardes de saut `LOHN_AUDIT_ROUGE` retirés ; aucune assertion modifiée (L02 : seul l'interrupteur est posé en beforeEach, + un describe AUS ajouté).

## Après décision A.chef-lib (12.11)
- **L20** de725e7285 : derrière l'interrupteur AUS `lohn:vertragwechsel_rueckwirkend` (src/lib/vertrag.js, fin de module + l.112 en place ;
  backendFlag.js fin de module ; fiche docs/schalter/lohn-vertragwechsel-rueckwirkend.md). Banc l20 (EIN en beforeAll) rouge → vert ;
  lohn-buero-vertrag-verlauf.test.js inchangé (commentaire de tête : il décrit AUS), vert.
- **L25** : FAUTE relayée par A.chef-lib au propriétaire de zeitbefund ; patch gardé (docs/AUDIT-1111/a-l-audit-lohn-L25-zeitbefund.patch), banc l25 non posé.
- wortlaut-477 ⑦ : corrigé ailleurs (a/wortlaut-477-p097-1111).

## Interrupteurs AUS posés
- `lohn:netminutes_24h_null` (app_config.read_from, "an" seul allume) — livré éteint.
- `lohn:vertragwechsel_rueckwirkend` — livré éteint.

## Migrations
Aucune.

## Série large
Complète `--project baenke` : coupée à 1 h (limite). Série ciblée src/lib, src/data, src/modules/{lohn,ln,zeitbefund,einsatzsteuerung} :
13 894 verts, 1 rouge : `src/lib/__tests__/wortlaut-477-notifikationen.test.js` ⑦ — **même rouge sur la prod** (worktree) : ancien, hors de ce lot.

# LOT 2 — branche a/l-audit-lohn-2-1111 (partie de la tête du lot 1, après L20)

| Point | Commit | Fichiers | Banc avant → après |
|---|---|---|---|
| ⑦ dates.js minutenSeitBasisRoh | 9100236391 | src/lib/dates.js (l.683-684 en place, cache l.671 en place, fin de module), backendFlag.js (fin), docs/schalter/lohn-minuten-seit-basis-berlin.md | lot2-07 : UTC 450 min (rouge) → 510 (EIN) ; AUS sous Berlin = paie d'avant |
| ⑦ suite gelebteMinuten | 0751ae2d5d | src/lib/lohn.js (import l.2 et ligne `vt` en place, fin de module) | lot2-07b : UTC EIN NZ 8 → 8,5 / SZ 6 → 6,5 ; AUS Berlin inchangé. Fuseau à l'ouest d'UTC : non couvert (Zuschläge) |
| ⑧ lnOptimierung | 831494a5ef | banc lot2-08 (15) | comportement, aucune faute de code |
| ⑨ lohn.js sans banc | 98ebe55af2 | banc lot2-09 (16) | comportement, aucune faute de code |

Interrupteur AUS posé : `lohn:minuten_seit_basis_berlin` (⑦ et sa suite).
Question métier (⑧, pas une faute de code) : dès le 01.12, une Schicht commencée le 24.12 à 20:00 n'a AUCUN FZ pour ses heures du 25.12
(FZ ganze Schicht = jour de DÉBUT). Avant le 01.12 elle en avait 4 h.
À la fusion avec m2/lohn-entscheide-1111 : conflits texte sur backendFlag.js (fin de module, garder les deux), lohn.js l.1076
(netMinutes : L02 et la décision C sur la même ligne) et fin de lohn.js ; quand la décision C (`uhrzeitStattGelebt`) s'applique, elle passe devant `gelebteBerlin`.

## ⑩ TERRAIN ba-07 F8 (GF 234,80 / paie 226,81) — cause trouvée, FAUTE (statistik, pas à moi)
Monde inventé, la Schicht du terrain (09.11.2026, 100 SI, Ist 07:05–19:02, Grundlohn 18, taux 19,50) : la paie rend exactement
Grund 213,53 + ÜZ 13,28 = 226,81, plus VMA 8,00 à part. Le moteur est le même (lohnVoll → zuschlaegeFuer) ; il n'y a pas d'ÜZ « mensuel ».
L'écart de 7,99 € = **VMA 8,00 €** que la Rentabilität compte comme coût (BEFUND LNS-005, statistik/logic.js:785, voulu) **− 0,01 €** :
`baustellenBasis` arrondit la ligne Grundlohn par `ct` (Math.round binaire : 213,525 → 213,52) là où la paie fait `geldLinie` (→ 213,53).
Patch : docs/AUDIT-1111/a-l-audit-lohn-P10-gf-rundung.patch (statistik/logic.js:814 `ct(geldLinie(eur))` + banc p10 GF = paie).
Avec le patch : p10 vert, statistik 960/961 — le rouge restant `agenten-phase2-lohn-s59-zwei-schloesser-und-fuenf-posten.test.js:221`
FIGE l'arrondi `ct` (37,605 → 37,60, la paie dit 37,61). Même cas que L20 : décision nécessaire. Le libellé GF doit aussi dire que
le Lohn de la Rentabilität inclut le VMA (sinon « 21,27 € de Zuschläge » se lit faux).

## Série large lot 2
Ciblée (src/lib, src/data, modules lohn/ln/zeitbefund/einsatzsteuerung) : 13 933 verts, 1 rouge = wortlaut-477 ⑦ (ancien, corrigé sur a/wortlaut-477-p097-1111).

# LOT 3 — branche a/l-audit-lohn-3-1111 (partie de la prod coord/train-ecrans-5)

Décision A.chef-lib : la PAIE fait foi (geldLinie) ; le chiffre GF suit, sans AUS (aucune paie ne bouge). Jeton statistik/logic.js + StatistikBereich.jsx.
| Commit | Fichiers | Banc |
|---|---|---|
| 7288f197d9 | statistik/logic.js:814 `ct(geldLinie(eur))` (+ import l.32 en place) ; banc p10 ; agenten-phase2-lohn-s59-…:221 **réécriture déclarée** en tête (269,50 → 269,52 : 37,605 → 37,61 comme la paie ; aucune autre assertion) | p10 : rouge (234,80) → vert (226,81 + VMA 8,00 à part = 234,81) |
| (2e commit) | statistik/logic.js l.785, 815, 1522 (ajouts en fin de ligne) : `lohnVmaCt` / `lohnVma` ; StatistikBereich.jsx l.1376 (fin de ligne) : « inkl. VMA 8,00 € » dans la cellule Lohn, avec un title explicatif | p10 +2 (23 481 / 800 ct ; sans VMA : 22 681 / 0) |

Série ciblée (statistik, lohn, koordination, audit-1111 lib) : 4 935 verts, 0 rouge. Aucun interrupteur, aucune migration.
⑧ (FZ du 24.12→25.12) : question métier posée à A par A.chef-lib, rien codé.

## Lot 3 · CSV « davon VMA » (décision A.chef-lib)
Lecteurs/bancs du CSV recensés (grep rentabilitaetCsv / Marge%) : rentabilitaet-spalten, r33-csv-seaue, statistik-w6-w7, n88-csv-lesbar,
n247, agenten-axe-r19, lot-a-d2, ms14-22-schirm-statistik, vt-lns-statistik-gesten, ext06. Deux FIGENT l'en-tête exact ou la dernière
colonne vide (ms14-22:50-51, n88:59-60). Pour ne bouger aucune assertion : la colonne « davon VMA » est ajoutée en DERNIÈRE position
et SEULEMENT quand un VMA est versé dans la période ; sinon le fichier est celui d'hier à l'octet. Profil sans Lohn : jamais.
Fonction ajoutée en fin de statistik/logic.js (rentabilitaetCsvMitVma) ; la ligne return de rentabilitaetCsv l'appelle (en place).
PDF et Excel inchangés. Bancs : p10 +2 ; lecteurs du CSV + statistik : 1 030 verts, 0 rouge.
