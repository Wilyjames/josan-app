83d1bd5f34cabd5c9e3403f8e82c32c52e5958eb

# NOTE-PROJEKTIERUNG-3-0d7d — train HN5, tranche 3 de 8, tête 0d7d3389d3

- Tête jouée : m6/hn5-fix-1121 @0d7d3389d31bfee45aeb03f636e0bab6239d0415 (arbre 83d1bd5f34ca, 1re ligne = arbre imprimé par le script).
  Écart avec 4aa1f13b7c vérifié : 2 fichiers (ChatZuruecknehmenKnopf.jsx 2+/2−, banc S145-S150 2+/1−).
- Geste : worktree propre détaché, node_modules en lien, build aux adresses fausses = 0, `passe-finale.sh 3`, --maxWorkers=2, seule sur la machine.
  Début 08:11Z, fin 08:31Z (21.11.2026), durée 1206 s.
- Palette origin/coord/uebergabe : PRÉSENTE (33333e3848). mq2-generator-regen n'est PAS dans la tranche 3.

## Totaux (identiques à la passe sur 4aa1f13b7c)
- Fichiers : 1125 verts · 1 rouge · 2 sautés (1128).
- Tests : 10328 verts · 1 rouge · 15 sautés (10344).

## Rouge (1), joué SEUL et classé
- `src/__tests__/parcours-015-1111/garde-p015.test.js` › « LE CAS RÉEL … passe la garde » :
  joué SEUL sous `scripts/profils-1111/lanceur-sur.sh` sur cette tête : 23/23 verts.
  Classement : GARDE hors piège (bruit connu p015). Pas un défaut du train.

## Bancs sautés (2 fichiers) — hors liste de référence, donc REJOUÉS sur cette tête
- `src/__tests__/m2-audit-verwaltung/av-09-10-qm-schreibknoepfe.rouge.test.jsx` avec VERW_ROUGE=1 : 2/2 verts.
- `src/__tests__/v2/v2f2-plansperre-geste-pglite.test.js` avec V2F2_KARTEN = dossier de contrôle du bus : 9/9 verts.
- Tests sautés isolés dans des fichiers verts (4) : lohn-1117/schalter-vergleich (1), zeitbefund/d6-ohne-person (2),
  perf-0511/diagnose-register-projektion-lecteurs (1). 2+9+1+2+1 = 15.
- De la liste de référence, la tranche 3 contient gs0-d1-la-demande-sans-motif… et av-17-schulung-monat-zu-schalter : VERTS, non sautés.

## Contrôle en plus (hors tranche)
- Le banc touché par le remède, `src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js`, joué seul : 34/34 verts.

## Verdict tranche 3
VERTE : 0 défaut du train. 1 rouge = garde attendue hors piège ; 2 bancs sautés rejoués verts.
Journaux gardés hors du bus (arbre local).
