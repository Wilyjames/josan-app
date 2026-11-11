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
