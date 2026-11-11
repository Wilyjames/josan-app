# RAPPORT — a/rev-ma-einreichen-1111 (ma-einreichen)

Poste repris le 11.11 par M1.c-ma2 (avant : Revue 25 + Audit 25, compte A). Module : `src/modules/ma-einreichen`. Notes de revue : `docs/REVUE-1111/ma-einreichen.md`.

## Fait (avant la reprise — relevé de coord/uebergabe, groupe-3 / groupe-5)
- Audit `a/mod-ma-einreichen-1111` @4c44ee6693 (3 commits jugés bons) contenu dans la branche.
- rev-ma-einreichen 1 → 8 : Vorschuss (montants illisibles refusés, « 300,- » accepté), P005-05 (Échap ferme la Krankmeldung), H1 (message pour un montant illisible), H2 (« Thema (optional) »), H4 (bouton libéré après un envoi raté), banc design.tap-c2-quelle aligné.
- La tête d3b25073a1 était dans le train 30 en préparation ; 5 commits de plus à fondre.

## Fait à la reprise (M1.c-ma2)
- Fusion de `origin/coord/train-ecrans-5` @ac82d59cc (train 29), sans conflit.
- `a/lot-j-geld-sicht-1111` n'a aucun commit propre dans ma-einreichen (son diff ne montre que cette branche @d3b25073a1 déjà fusionnée chez lui) : rien n'est bloqué.

## Bancs (après fusion du train)
- `npx vitest run src/modules/ma-einreichen src/__tests__/design.tap-c2-quelle.test.js src/__tests__/parcours-005-1111/p005-05-c2-antrag-escape.test.jsx` → 8 fichiers, 55 tests verts, code 0.
- `npx eslint src/modules/ma-einreichen` → code 0.

## Migrations
Aucune.

## POINT D'ARRÊT
Wagon rendu à A (train fusionné, vert). Suite : revue en profondeur (collisions : double envoi, hors ligne ; CSS 390/820/1440) — pas encore commencée.
