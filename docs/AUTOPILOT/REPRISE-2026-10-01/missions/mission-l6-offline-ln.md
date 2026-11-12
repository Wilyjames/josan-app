# Mission L6 — Le LN digital hors ligne, palier 4 (concept LN digital v1, §8 « La continuité sur le terrain » ; concept entreprise vivante v1, §13)

## Ce qui fait foi
Wortlaut 263, 274, 276. Textes : docs/KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md (v1) §8 ; docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md (v1) §13 (« Le téléphone peut disposer du plan, des contacts et des pièces utiles en lecture hors ligne, avec leur date d'actualisation. Les gestes pris en charge hors ligne restent “en attente” jusqu'au résultat de la synchronisation ; ils conservent l'heure du geste et celle de la réception serveur. Les conflits passent par un réexamen explicite. »). Lis les deux en entier d'abord. Cette mission vient APRÈS L4 et L5 (elle s'appuie sur leurs portes).

## Le contexte de l'app
La PWA et son Service Worker (`src/modules/pwa/`, `public/`), la file de réessai des écritures échouées (doctrine B, `src/lib/storage.js`), le magasin KV avec versions et collisions (n°428), `MaDokument` et la Sakra-Mappe (M1), les portes de l'Ablage (`src/lib/dokument/ablage.js`), le PDF mesuré (`pdf.js`), `file:<id>` pour les binaires.

## Ce que tu livres
1. La conception du stockage local AVANT le code (un document court dans `docs/AUTOPILOT/PHASE-L/`), à faire valider par la fenêtre 1 : quelles pièces se gardent sur l'appareil (le plan du jour, les contacts, les documents de la Schicht et leurs versions courantes), avec leur date de lecture ; jamais les documents d'autres personnes ; effacement à la fin de la journée ou à la déconnexion.
2. La lecture hors ligne de la Mappe et des documents de la Schicht, avec « gelesen am <date> » visible, jamais un « aucun document » sur une lecture absente (`null` ≠ `[]`).
3. Les gestes hors ligne (signer, retour au manager) en file avec l'heure du geste ; à la synchronisation, la porte vérifie la révision du magasin (n°428) : si le document a changé entre-temps, le geste passe en « réexamen » nommé, jamais appliqué en silence.
4. Bancs à deux étages (avec doublures `window` du banc, `atob`/`btoa` si besoin) : lecture sans réseau, geste en file, synchronisation propre, conflit nommé ; aucune donnée d'un autre Mitarbeiter sur l'appareil.

## Règles
Arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; tu ne touches PAS `src/legacy/App.jsx` ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; Gate Sweep zéro rouge ; bancs ciblés. Rapport : branche, sha, fichiers, bancs, api, offen (ce que le propriétaire décide : durée de rétention sur l'appareil, pièces gardées), resume.
