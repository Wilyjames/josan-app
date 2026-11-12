# Fenêtre 1 — « JOSAN prompt updates » (l'intégrateur)

## Description
La fenêtre d'origine, en boucle (`/loop aussi longtemps que tu n as pas fini ton plan de travail ne t arrete pas...`). Elle inscrit chaque ordre de le propriétaire mot pour mot dans `docs/ANFORDERUNGEN-WORTLAUT.md`, écrit les missions, lance les agents (Opus 5, `model: 'claude-opus-5'`, arbres séparés, jamais de push), fusionne leurs branches et celles des fenêtres voisines dans `v2-socle`, rejoue les bancs et les instruments, pousse, déploie les deux mondes par la chaîne, vérifie l'empreinte servie. Elle seule fusionne, pousse et déploie.

## Branche et tête
`v2-socle`, poussée. En ligne depuis le 01.10 à 04h13 : 98efbcb1, bundle `index-BNljQriY.js`, sur josan-cockpit.de, www et le staging `https://josan-app-staging.josan-cockpit.workers.dev` (voir REPRISE-2026-10-01.md §1).

## Travail fait le 30.09 et la nuit du 01.10
- Wortlaut 260 achevé : zones de signature LNW FWD / FSG / InfraGO et Kontrolle, nom complet du signataire (`roles.js` `unterzeichnerName`, PhaseCSchirme), bancs.
- Wortlaut 263 (LN digital), 264 (Einsatzleiter : vue « material »), 265 (déployer tout ce qui est vert), 266 (Leistungsnachweis-Postfach, tri Tag/Woche/Monat/Jahr, osmose avec le Baustellen-Postfach), 267 (Datencenter source unique), 268 (app smart), 274 (versions 1 font foi), 275 (reprise) inscrits.
- Phases E1 à E4, F1, F2, W7 fusionnées et déployées (e21fc26c, 30.09 18h09, bundle index-Djvoyz1R.js, empreinte vérifiée sur trois hôtes) ; rapport W7 compilé (`PHASE-W/RAPPORT-W7-30-09.md`).
- L2 fusionné (814bf4b1) : le manager corrige le LN cellule par cellule, retour au manager ; rapport `PHASE-L/RAPPORT-L2.md`.
- Concepts écrits : LN digital et Postfach (versions 1 de cette fenêtre, puis réécrites par d'autres fenêtres : ce sont CES réécritures qui font foi, Wortlaut 274), DB Verpflichtungserklärung (R1 à R17, phases G/H/I), Smart Mitdenken (sept dimensions gardées, dix ajoutées) ; versions 2 d'ENTREPRISE-VIVANTE et SMART-CONCRET écrites puis RETIRÉES sur ordre.
- W5 (3371a662) et M1 (48577cb0) fusionnés ; les quatre gestes de M1 posés dans App.jsx (import à la demande de `MaDokument`, file des documents du jour, personne qui signe, la Mappe se retire quand un document est ouvert) ; registre des écrans à 22 (ma-dokument).
- Fenêtre 2 fusionnée (11ab9f42, 49116707, 24166743 : clauses 271 à 273) ; fenêtre 3 fusionnée (concept v3 db03613a, K0 c230a8ab).
- Rouges corrigés : C8 (`QUELL_KEYS` du Datencenter, banc `quell-keys-decken-quellen`), D1 (portes `kandidatHinzufuegen` / `kandidatEntfernen`).
- Chaîne complète sur 953fa6d6 : 13 fichiers rouges, rien déployé ; diagnostic écrit (`BANCS-ROUGES-953fa6d6.md`).
- Dossier de reprise : missions, workflows, outils de fusion et chaîne copiés dans le dépôt ; WIP des agents et des fenêtres commités et poussés ; mémoire copiée.

## Reste à faire (ordre)
Voir REPRISE-2026-10-01.md §5. En tête : corriger les treize rouges, relancer la chaîne, déployer ; fusionner la fenêtre 4 (270) ; réveiller L3, I1, I2 ; lancer L4, puis S1 à S4.

## Premiers fichiers à lire en rouvrant
1. `docs/AUTOPILOT/REPRISE-2026-10-01.md` puis ce fichier.
2. `docs/ANFORDERUNGEN-WORTLAUT.md`, de la clause 260 à 275.
3. `REPRISE-2026-10-01/memoire/MEMORY.md` et `memoire/reprise-30-09-soir.md`.
4. `REPRISE-2026-10-01/BANCS-ROUGES-953fa6d6.md`, `AGENTS.md`.

## Outils (dans `scripts/reprise/`)
`deploy-chain.sh <sha>` (arbre propre dans Temp, build, suite complète, comparaison des JSON, `npm run deploy:beide` ; journal dans le dossier `deploy/` de la session d'origine : adapter `LOG` au besoin) ; `union.mjs <fichier>` (conflit résolu par union, HEAD puis l'autre) ; `i18n-doppel.mjs` (doublons) ; `i18n-nachtragen.mjs <branche>` (repose les clés d'une branche) ; `i18n-fehlt.mjs` ; `styles-kommentar-reparieren.mjs` (ouverture de commentaire perdue, postcss) ; `n337-plafond.mjs` (digue des signes, vers le bas seulement) ; `m1-app-pose.mjs` (exemple de pose tolérante aux CRLF dans App.jsx).
