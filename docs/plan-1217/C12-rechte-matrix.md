# C12 (suite) — rechte-matrix-1215 ① vert : les droits serveur figés suivent le serveur (17.12.2026)

Branche `reprise/c12-rouges-1217`. Demande de la coordination (04:32Z) : corriger la cause, jamais le test.

## Cause

Le test ① vérifie que chaque lecture de droit citée dans `serverRechte.json` est la **dernière** définition de sa
fonction dans `supabase/migrations`. Deux migrations du dépôt ont redéfini ces lectures après le gel du fichier :
- `zwilling_regler_lesen` (gestes fristen et vertretung). Le fichier citait 20261213600300:19. La dernière définition
  est maintenant **20261217200000_fix_profile_sicht.sql:28** (C7, FIX-PROFILS G1) ;
- `zwilling_autonomie_lesen` (geste autonomie). Le fichier citait 20261213090000:441. La dernière définition est
  **20261214120800_regler_schnell.sql:104** (en prod depuis le 14.12, remise au dépôt par C1).

Les droits n'ont pas changé. La garde est la même, au caractère près, dans les nouvelles définitions :
- `'darf_regeln', public.zwilling_regler_leitung(ich) is not null,` (200000:60) ;
- `'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));` (120800:116).

Le fichier figé était donc périmé. Le serveur et la matrice des droits sont justes.

## Correction

Seul `serverRechte.json` (les données figées) change : il cite les nouvelles définitions et leurs gardes
(fichier:ligne). Le banc n'est pas touché. C'est le même geste que 41ebc521c7 (la mise à jour du geste autonomie).
`docs/planspiel-1215/RECHTE-MATRIX.md` a été régénéré par `generieren.mjs` : il est inchangé, octet pour octet.

## Résultats

- `rechte-matrix-1215` : **16/16** en UTC et à Berlin, sur cette branche **et** sur la pose cc2f335642 (avec le même
  `serverRechte.json`, dans un worktree temporaire).
