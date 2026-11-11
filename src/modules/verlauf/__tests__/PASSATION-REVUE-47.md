# Passation — revue 47 verlauf (a/rev-verlauf-1111), 11.11.2026 ~01:20Z

## Où je m'arrête
- Poussé et vert : tête 2af3435417 (69 fichiers / 1090 tests, eslint 0, build 133).
- Fait : second audit V1–V4, fusion audit 205c789f98 (tout BON), parcours 050-F6, P020-F11/F12,
  P070-03/11, P100-03/05, n° 26 (écran derrière `verlauf:lohnsatz_maske` AUS + brouillon SQL
  supabase/entwuerfe/NUMERO-A-VENIR_rev_verlauf_lohnsatz_maske.sql + banc PGlite + runbook
  docs/schalter/verlauf-lohnsatz-maske.md).

## Prochaines étapes (dans cet ordre)
1. F-080-1 (parcours 080, MAJEUR) : VerlaufView.jsx:321 `darfKorrigieren = !erlaubt` → montrer
   « richtigstellen » seulement si `darfRichtigstellen(drole) && darfSchreiben("verlauf", …)`
   (même règle que repository.js:151) ; texte de refus repository.js:152 faux pour le QM
   (il LIT tout le Verlauf). Reprendre src/__tests__/parcours-080-1111/p080-verlauf-richtigstellen-text
   sans .rouge ; F-080-2 = P100-05 déjà corrigé, reprendre son banc.
2. Numéros reçus : 20261111304000 (H1), 304100 (H2), 304200 (H4), 304300 (verlauf_seite).
   Découper le brouillon en fichiers supabase/migrations/<n>_….sql (H4 = n° 32, lot H : si rien
   d'H4 n'est à moi, 304200 = la lecture directe H5 / policy — à dire dans le rapport), inscrire
   chacun sous `ausstehend` dans supabase/baseline/manifest-abweichungen.json, retirer le
   brouillon, pointer le banc PGlite et le runbook sur les fichiers ; `node scripts/db-manifest.mjs
   vergleich` → 0 ; src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js vert. Rien posé.
