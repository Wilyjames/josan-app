8656d8d9d4a3dd2837999d982ebb513ee9e48d63

# NOTE-PROJEKTIERUNG-3 — train HN5, tranche 3 de 8

- Tête jouée : m6/hn5-fix-1121 @4aa1f13b7c92631a9d4861f17db8c1b6c47d5a57 (arbre 8656d8d9d4a3, 1re ligne = arbre imprimé par le script).
  La 1re passe sur a40ebf91e2 a été ARRÊTÉE à la demande de M6 (changement de tête) ; son journal est écarté.
- Geste : worktree propre détaché, node_modules en lien, build aux adresses fausses = 0, `passe-finale.sh 3`, --maxWorkers=2, seule sur la machine.
  Début 06:32Z, fin 06:52Z (21.11.2026), durée 1201 s.
- Palette origin/coord/uebergabe : PRÉSENTE (33333e3848). mq2-generator-regen n'est PAS dans la tranche 3 (ni w2-datenschicht, v10.loi, be-2309, p084-05).

## Totaux
- Fichiers : 1125 verts · 1 rouge · 2 sautés (1128).
- Tests : 10328 verts · 1 rouge · 15 sautés (10344).

## Rouge (1), joué SEUL et classé
- `src/__tests__/parcours-015-1111/garde-p015.test.js` › « LE CAS RÉEL … passe la garde » (ligne 85) :
  la garde voit les variables Supabase (fausses) posées par le script. Joué SEUL sous `scripts/profils-1111/lanceur-sur.sh` : 23/23 verts, code 0.
  Classement : GARDE hors piège (bruit connu p015). Pas un défaut du train.

## Bancs sautés (2 fichiers) — aucun n'est dans la liste de référence, donc les deux sont REJOUÉS
- `src/__tests__/m2-audit-verwaltung/av-09-10-qm-schreibknoepfe.rouge.test.jsx` (2 tests ; ne joue qu'avec VERW_ROUGE=1).
  Rejoué seul avec VERW_ROUGE=1 : 2/2 verts sur la tête, 2/2 verts sur la base N2 2fa30c8c64.
- `src/__tests__/v2/v2f2-plansperre-geste-pglite.test.js` (9 tests ; se saute sans V2F2_KARTEN).
  Rejoué seul avec V2F2_KARTEN = dossier de contrôle du bus : 9/9 verts sur la tête, 9/9 verts sur la base.
- Tests sautés isolés dans des fichiers verts (4) : lohn-1117/schalter-vergleich (1, veut une vraie sauvegarde hors dépôt),
  zeitbefund/d6-ohne-person (2, droit absent du catalogue), perf-0511/diagnose-register-projektion-lecteurs (1). 2+9+1+2+1 = 15.
- De la liste de référence, la tranche 3 contient seulement gs0-d1-la-demande-sans-motif… et av-17-schulung-monat-zu-schalter : tous deux VERTS, non sautés.

## Contrôle demandé par M6 (hors tranche)
- `src/__tests__/w2-datenschicht.test.js` + `src/__tests__/v10.loi.test.js` joués seuls sur 4aa1f13b7c : 2 fichiers verts, 29/29 tests. Les deux défauts HN3 sont bien corrigés.

## Verdict tranche 3
VERTE : 0 défaut du train. 1 rouge = garde attendue hors piège ; 2 bancs sautés rejoués verts.
Journaux gardés hors du bus (arbre local).
