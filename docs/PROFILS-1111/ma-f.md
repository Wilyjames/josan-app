# PROFIL MITARBEITER · axe F (fonction + CSS) — M2.p-ma-f

Branche `m2/p-ma-f-1111`, depuis la candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Local seulement : build de prod (`vite build`, `VITE_MA_SCHLANK=an`, Supabase factice), monde de banc
`scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les migrations, `TZ=UTC`), double `pgrest.mjs`, Chromium,
compte `p-rolle-mitarbeiter@bank.test`, horloge fixée au mercredi 11.11.2026 09:00 (Berlin). Requêtes étrangères : 0.

Outils (neufs, dans `scripts/profils-1111/`) : `ma-f-banc.mjs` (le banc commun), `ma-f-css.mjs` (22 écrans × 4 tailles).

## État (document partiel, premier jet)
- Écrans ouverts dans les 4 tailles (360×740, 390×844, 820×1180, 1440×900) : Plan, feuille de Schicht, semaine suivante,
  Heute, Abweichung melden, Stunden, Nachtragen, Team, fil Disposition, Anträge & Belege, Antrag stellen, Tank,
  Neue Anfrage, Material, QR, menu du profil, Profil, Suchen, Deine Lage, Tutorial, cloche.
- Débordement horizontal de page : 0 partout. Erreurs de page : 0. Erreurs console : 0.
- Fautes en cours d'instruction (numéros à venir) : champs de saisie sous 16 px au téléphone (Profil, Abweichung,
  recherche Team, Suchen) ; cibles sous 44 px ; textes coupés (Heute, date de la tête dans Team).
