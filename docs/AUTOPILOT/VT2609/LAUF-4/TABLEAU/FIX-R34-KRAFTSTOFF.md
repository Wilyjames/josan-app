# FIX-R34-KRAFTSTOFF — « Kraftstoff zu langsam » (Befund du propriétaire)

Branche `fix/r34-kraftstoff`, depuis `origin/integration/r34` (0440fc7d).

## Cause (mesurée au banc, motif identique au Staging)
`sSet` dépose la saisie dans la file hors ligne AVANT le réseau (doctrine B),
avec la version lue. Le rejeu automatique (`OfflineLeiste`, toutes les 10 s ;
`online` ; démarrage) prenait ce dépôt pour une saisie en attente et le
RENVOYAIT : même valeur, même version. Le second envoi tombait en collision
(PATCH 200 à 0 ligne / RPC de part PT409), puis la fusion relisait et
réécrivait — 3 à 4 écritures pour un geste, la file de la clé tenue pendant
ce temps. Le serveur, lui, gardait : la seconde écriture sur la même version
ne touche aucune ligne (banc ④), aucune perte. Le bouton attendait en plus
la cloche et le Verlauf.

## Correctifs
- `storage.js` : le rejeu rejuge l'entrée À SON TOUR dans la file de la clé ;
  ce que l'écriture vivante a déjà envoyé ou remplacé n'est plus renvoyé.
  `seriellesRepository({ versuche })` : le nombre d'essais par magasin.
- `kraftstoff/repository.js` : `versuche: 2` (relire une fois, rejouer une
  fois, jamais de boucle) ; `einreichen` / `annehmen` / `ablehnen` rendent la
  main à l'écran par `geschrieben` dès l'écriture ; cloche et Verlauf suivent.
- `hooks.js` : la relecture part à `geschrieben`, en fond.
- `KraftstoffAnfrage.jsx`, `LeitstandAnfragen.jsx` : ✓ à l'écriture ; les
  adresses se vérifient ensemble.

## Bancs
- `src/__tests__/w4/r34-kraftstoff-ein-schreiben-je-geste-pglite.test.js`
- `src/__tests__/w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js`
  (120 ms par aller-retour : MA ✓ 749 ms, Leitstand ✓ 509 ms)

## État
- 2026-10-27 : correctifs + bancs verts, poussé sur `fix/r34-kraftstoff`.
- 2026-10-27 (2) : K2 (jour de la Schicht pour Bericht, prévision, statistique,
  mois de paie, carte de Zuordnung), K3 (« automatisch zugeordnet » ; la
  proposition machine = Vorschlag), Beleg-Upload ✓ à l'écriture (735 ms à
  120 ms/aller-retour). Banc `r34-k2-k3-der-tag-der-schicht-und-wer-zuordnete`.
- 2026-10-28 : tankbelegzuordnung basculable (sperre levée ; miroir et registre serveur existaient), banc `r34-tankbelegzuordnung-lesen-pglite` ; aucune migration.
- 2026-10-28 (2) : F1 — avertissement « Kein Führerschein erfasst » / « Fahrzeug … nicht zugeordnet » sur la carte du Leitstand avant la libération, note obligatoire pour libérer quand même (fahrerHinweise.js). Banc `r34-f1-darf-er-ueberhaupt-fahren`.
