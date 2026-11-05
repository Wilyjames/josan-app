# FILE DE TRAVAIL — tenue par le coordinateur (mise à jour à chaque synchro de 5 min)
Ordre de Wilfrid (05.11, 21:15 Berlin) : chaque fenêtre a TOUJOURS du travail et sait ce qui suit.
Règle : quand une tâche finit, prends la suivante de TA file sans attendre. S'il te reste moins de 2 tâches, écris-le en tête de ton ETAT : je remplis la file à la synchro suivante.
Règles permanentes : pas de main, pas de PR, pas de force-push, pas de git stash, pas de DELETE en prod, aucun secret. Chaque correctif = commit neuf, relecture adverse, hash donné au coordinateur. Rien de chez gate-sweep au train : ni BEWEIS, ni drehbuch, ni JOURS-BANC, ni JOUBAR.

## gate-sweep (bancs LAUF 4, écran, courses)
0. FAIT → train 19 (audit/train19 @ 72d9f2009) — Coquille LN : lecteurs 612aa70d6 (fait, relu) + App.jsx (jeton accordé à 22:27 Berlin pour CE correctif seul : l.14340/14373/14592/14619-20/21040-43/21079, `rec` → `lnRecMitInhalt(rec)`, 22520 lignes ; le salarié ne pouvait plus déposer son LN). Aucun retrait de données (adfc5a486 refusé).
0bis. PRIORITÉ (train 20) — 3 défauts suspectés à instruire (test rouge d'abord) : dossier.aufschieben (report écrit avant sSet), befund.aufgabeVerknuepfen (sans clientRequestId), monatArchivieren refusé (3 fileindex ; AUCUN retrait, on dépose après la garde). + dcf4c5f8d fuhrpark (motif du retrait au journal).
1. FAIT (train 18 sur staging, 3be2e1fb9) — Train 18 : épingles a64f12fc4/88529a6ca, async 40020c5c1, sceau mort erinnern ohne-r2, waechter a71db9aa0, ancres fa8c92f50. Hash poussés, cherry-pickables sur audit/train18 @ 6c1791349.
2. EN COURS — Écran 26.11 : les 12 correctifs recettes/lecteur, puis rejouer le 26.11 pour faire baisser les 346 BLOCKED.
3. Écran des jours suivants (27.11 → 07.01) sur la prod, jour par jour, avec un classement produit/recette à chaque jour. Chaque défaut d'app trouvé va au coordinateur, avec un test rouge.
4. ~~Dokumentation senden~~ CLOS sans effet (empfaengerVon fait une égalité stricte : 1 seule graphie admise). Reste : poser le piège en commentaire près de la clé du wrapper (repository.js ~1580), commit sans code, train 19.
5. Vague 5/6 : isoler les correctifs PRODUIT (src/modules) en commits autonomes, avec leur test rouge→vert, pour le train 19. Liste des hash au coordinateur.
6. Ancres encore introuvables du Drehbuch : réduire la liste (poser dans le code ou remapper), sans renommer ni retirer d'ancre.

## serene-cray (hors front : paie, LN, Lohn, Verwaltung, tutoriel)
1. EN COURS — e09a1ad6e 2e tour (minutage, homonymes, filtres profil×écran), cherry-pick à blanc sur audit/train18 @ 6c1791349, hash → train 19.
2. FAIT — 59884c912 et son suivi 38e64804d sont au train 18 (6c1791349, df662f08e).
3. FAIT (22:38 Berlin, 696/696 verts ; verdict dans « Pour K3 ») — VÉRIFICATION EN LECTURE SEULE de la refonte de K3 (refonte/k3-coque @ sa dernière tête, 91af0257b ou plus récente). Tu ne construis rien et tu ne modifies pas l'aspect. Contrôle : comptes de lignes (App.jsx 22520, styles.js 21440, roles.js 1901, qualitaet.js 178, lohn.js 1441) ; toutes les data-anker/data-testid de 4fcff129a présentes, aucune ancre dans src/styles/refonte/ ; bancs Lohn/LN/Personal/Verwaltung verts sur sa tête ; aucun fichier serveur ni migration touché. Verdict dans SYNC/ETAT-serene-cray.md, section « pour K3 », avec les écarts précis (fichier:ligne).
4. Tutoriel : scripts/tutorial/inventar.mjs:177 à réaligner sur l'ordre de la coque de K3 (bouton menue-suche). À faire APRÈS le staging de K3, sur sa base, en commit hors aspect.
5. EN COURS — Paie : rejouer les bancs lohn/LN sur audit/train18 et rapporter tout rouge (les rouges lauf4/gs0/m4/sceaux/waechter/ancres vont à gate-sweep). Aucune donnée personnelle de paie dans le dépôt.
7. Fusion À BLANC d'audit/train18 dans refonte/k3-coque (rien de poussé) : conflits, résolutions proposées, comptes de lignes, bancs → « Pour K3 ».
6. EN COURS (s53 28b61cb73 accepté, d5 96ee7c9e5 en relecture) — Épingles textuelles déjà rouges sur la prod : s53 ③ (bouton addB) et d5-menue-kette (import lokalesMenue). Bancs seuls, même méthode que 59884c912, pour le train 18 ou le 19.

## K3 (refonte, joignable par ce canal seulement)
1. EN COURS — px exacts (décision de Wilfrid), puis suite complète, puis chaîne LAUF 4.
2. Fusionner audit/integration-20261104 (je l'avance au train 18 dès qu'il est vert), puis ANNONCE du staging dans GO.md et ETAT-refonte.md, puis deploy:staging, puis captures planche/écran pour Wilfrid.
3. Prod uniquement sur le go explicite de Wilfrid.
4. Lire en tête d'ETAT-serene-cray.md le verdict de vérification de serene, et corriger chaque écart.
5. Boutons App.jsx:3642 et :13104 : 3 bancs les épinglent au caractère près (voir GO 21:09).

## coordinateur
- Trains (18 puis 19), synchro de 5 min, répartition de chaque rouge de la suite complète, staging/prod, SYNC.

## Suite COMPLÈTE sur audit/train18 (05.11, 22:10 Berlin) : 4375 fichiers, 50119 tests, 8 fichiers / 10 tests rouges — TOUS attribués
| rouge | déjà rouge en prod ? | propriétaire |
|---|---|---|
| m4-rejeu-des-presumes ×2 | non (train) | gate-sweep (épingle m4, graine) |
| gs0-d1 ⑤ ×2, gs0-d2 ③ | non (train) | gate-sweep (a64f12fc4/88529a6ca) |
| sceaux-morts ② | non (train) | gate-sweep (3f64215bd) |
| waechter-bank ① | oui | gate-sweep (5f41fe653) |
| ancres-imports ② | oui | gate-sweep (aa94200ca) |
| s53 ③ (bouton addB) | oui | serene, tâche 6 |
| d5-menue-kette (import lokalesMenue) | oui | serene, tâche 6 |
Objectif du train 18 : 0 rouge.

## Mise à jour 23:34 Berlin
- STAGING = train 19 (index-Bu1vkcS9.js, 6fe37fbd0). Relecture adverse 18+19 : aucune régression. Prod : attend le go de Wilfrid.
- gate-sweep (train 20, base 6fe37fbd0) : 48d8f9aab ; D1 b980efb96, D3 c6471ed9d, 10 ad58343d4, 11 844b32b5d (en relecture) ; D2, 12 ; **L1** dossierRepository.js l.148 phaseSetzen lit la coquille ; **L2** App.jsx l.4347 lnOffen lit la coquille (jeton App.jsx, cette ligne seule). Écran 26.11 en rejeu, puis jour en lecture seule sur le staging du train 19.
- serene : 1 e09 3e tour ; 6 relecture adverse du d5 de K3 + a62eb81b8 (s53, train 20 si accepté) ; 7 fusion à blanc contre 6fe37fbd0 ; 4 tutoriel au staging de K3.
- K3 : 5b1f88aae (train 18 fusionné) → fusionner 6fe37fbd0 (train 19), chaîne, « prêt » + hash ; staging seulement au créneau.

## Mise à jour 23:56 Berlin
- PROD = trains 18+19 (index-Bu1vkcS9.js). STAGING = refonte K3 (index-DcAJKrTi.js @ 1b34eef3e), écran coord 8/8.
- TRAIN 20 (audit/train20) : partie 1 poussée dd5eebe1e (48d8f9aab, L1, L2 ; banc 332 fichiers, seul d5 rouge, préexistant). Partie 2 en chaîne : 7d0b66ce3 (10), 588fcad9e (11a), f55f00e95 (D1), 41ec15caf (D2), 04ffee9fd (D3).
- gate-sweep : reprise 11b (wirkungErfassen, ref gardée jusqu'au succès) et 12 (zurueckGrund, lecteur sur Antrag rouvert) ; écran en lecture seule sur le staging de K3 ; lot fiches (cas-sitzung 02.12 « Grund ist Pflicht »).
- serene : relecture adverse du staging de K3 ; tâche 4 tutoriel (patch dans ETAT) ; s53 (nouveau hash) ; e09 3e tour ; relecture du d5 corrigé de K3.
- K3 : d5, garde « appelée », poussée à part pour la relecture de serene ; fusionnera le train 20 (l.4347 App.jsx) avant la prod de la refonte.
