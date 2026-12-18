# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N)

Mis à jour : 18.12.2026 ~16:40 UTC (17:40 Berlin) — horloge de la machine

## PASSÉ
- LOT 1 livré : reprise/v2-recette-1217 @ c959ef5c1a6f (68 cas verts UTC + Berlin ; R36 ziel corrigé ; R25 gedaechtnis/wirtschaft.js). Fusionné par la coordination dans reprise/pose-1217-k.
- LOT 2 (ordre coordination 18.12 ~15:07) : branche reprise/v2-recette2-1218 depuis origin/reprise/pose-1217-k (1d6f26d11e).
- Écrit : src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js — vrais écrans ansicht (Lage-Kopf + Lage d'aujourd'hui, Wochenplan via PlanZwilling, Dossier 17.2, Vergleich, Krise), clés concept:v2_ecran_*_1217 AN : 390/768/1440/1920 × clair/sombre (largeur, éléments hors fenêtre, montants ≥ 12 px, mot + icône, contraste ≥ 4,5 via canvas), clavier seul + retour au contexte + langue (de seule), §17.2 étapes 1–7 (même id Lage/Wochenplan/Dossier, sans renfort, sites inversés, dimanche, source coupée), espions de toutes les portes d'écriture du navigateur, contre-épreuves (écrans sabotés ; espions). 14/14 UTC, 14/14 Berlin.
- Pièges notés : color-mix rend oklab() en style calculé (lecteur canvas obligatoire, sinon faux contraste 3,13) ; l'app coupe le débordement du document (contrôle élément par élément) ; l'app ouvre IndexedDB josan-dateien au chargement (src/lib/files.js, lecture de la file hors ligne) → noté à part, seules put/add/delete/clear comptent.
- Vergleich/Krise : monde du ch. 09 (autres engagements), leurs pastilles n'ont pas d'id (data-verdikt-id="") : pas le même objet que la tranche 17.2 ; étape 5 prouvée sur Lage/Wochenplan/Dossier (le comparateur de la tranche = tableau einzeln/zusammen du Dossier).

- R34 étendu à la Selbstständigkeit (porte de banc, « setzen » noté comme écriture) : r34-ecrans-chromium 14/14 UTC.
- R33 écrit : src/modules/v2/recette/__tests__/r33-recette-pglite.test.js — base entière (weltAufbauen), read_from simulé : ① exercice V2 + domaines AN (alarme verw part, tic komm tourne) ② V2 coupé au milieu : aucune migration ni fonction ne lit concept:v2_*, parcours d'hier identique ③ clés de domaine absentes / AUS / maîtresse seule / maîtresse AUS / valeurs illisibles / read_from supprimé : 55000 et { an: false }, rien écrit ④ GF relit faits (zwilling_fakten_lesen), cloches (glocke_meldungen), trace automatisch. 4/4 UTC.
- katalog : R33 → r33-recette-pglite, R34 → ansicht + r34-ecrans-chromium ; beweise VORBEHALT R33/R34 mis à jour ; générateur : §17.2 avec les tests écrans. Commit d7009ff599.

- Série lauf2 sur d7009ff599 : 55 fichiers par fuseau (54 V2 + hf1-zeile11) ; UTC 849/850, Berlin 849/850. Seul rouge, HÉRITÉ de pose-1217-k (aucun de mes fichiers) : v2/zeit/__tests__/zeit.test.js « AUS = l'app identique : aucun fichier hors src/modules/v2 n'importe v2 » — src/__tests__/design.klassen-existieren.test.js lit "src/modules/v2/ansicht/stil.js" (commit écrans 1b1bd2249e) et la garde cherche le texte « modules/v2/ » partout. Correctif proposé (pas le mien à poser) : garde limitée aux instructions import/from (comme recette R33), ou exclure les __tests__.
- RECETTE.md régénéré : 68 cas, vert 68 ; rouge hors grille listé en tête. Générés inchangés ; build factice 139 assets, 0 hôte.
- zwillingZustand/__tests__/hf1-zeile11-echtzeit-1213.test.js : UTC 9 passed (9) · Berlin 9 passed (9)
- LOT 2 livré : reprise/v2-recette2-1218 @ aa1b658e71 (entre dans la pose k).

## PRÉSENT — LOT EINSTELLUNG (ordre Chefin 18.12 21:20, PRIORITAIRE, lecture seule) : reprise/v2-einstellung-1218 @ 00c728277e (base pose l 7c4663d818)
- Rien changé en prod. Générateur `scripts/einstellung-1218/inventaire.mjs` (+ schalter.mjs : mêmes clés que le manifeste) → docs/plan-1217/EINSTELLUNG-1218.md + einstellung-1218.json + lots SQL docs/plan-1217/einstellung-1218/ (1-hotfix-fix 65, 2-concept-v2 731, 3-precondition 84 en rollback, 4-apres-pose-l 4, 5-planspiel 8, retour.sql) ; `--check` à jour.
- 1 134 clés read_from : PAIE 121 · PROJEKTE 59 · PLANSPIEL 8 · DANGEREUX 51 · HOTFIX/FIX 74 · CONCEPT/V2 821 ; 34 portes hors read_from (c15, kv_spiegel, zeilen : DANGEREUX 31, PAIE 3) ; 20 paramètres app_config (15 proposés, paie/projets listés seuls) ; Mindestbestand compté ; 105 signaux (25 demandent une clé de plus).
- Sonde `scripts/einstellung-1218/lecture-seule.sql` (transaction READ ONLY, sans secret, paie non lue, comptes comptés) : banc einstellung-1218-pglite 7/7 UTC + Berlin. État réel « non lu » (sauf clés V2 du cliché 15:40) tant que la coordination ne renvoie pas ist-staging.json / ist-prod.json.

## PASSÉ (suite) — rejeu pose l préparé sur 657fa6e8c1 (reprise/v2-recette-l-1218 @ 6abab30ad0) ; rouges remontés (sicht-1218 → V2-MZ, warum-c2 → fait dans l, zeit.test sans réponse) ; rejeu sur la tête finale de l reporté après EINSTELLUNG.

## PRÉSENT — REJEU FINAL sur la pose k EN PROD (84201a787f) : VERT · branche reprise/v2-recette-final-1218
- Série recette-lauf (86 fichiers par fuseau : 85 V2 dont les *.test.jsx, + hf1) : UTC 1364/1364, Berlin 1364/1364, lignes identiques ; aucun rouge hors grille (keine-paie 164/164, zeit.test 33/33 désormais verts).
- Grille 68/68 vert ; R34 (r34-ecrans 19/19, r34-maquette 9/9) ; R33 (r33-recette-pglite 4/4). RECETTE.md, geprueft.gen.js (68 cas @84201a787f) et REGISTRE régénérés ; registre --check à jour ; build factice 142 assets, 0 hôte.
- Registre : défauts de registre.mjs = prod origin/reprise/pose-1217-k (84201a787f), intégration origin/reprise/pose-1217-l (50c8988d65) ; régénéré, --check à jour ; registre-1217 6/6 et registre-recette-1218 8/8 UTC + Berlin.
- R7 staging : exécuté par la coordination (commande, variables et comptes de TEST envoyés le 18.12 19:00) ; résultats attendus pour lever R16/R18/R20/R35.

## PRÉSENT — LOT 3c (harnais Chromium, PRIORITAIRE) : branche reprise/v2-recette3c-1218 depuis origin/reprise/pose-1217-k @ 77a4fd9070
- Cause : rolldown 1.1.5 laisse durchfuehrung/kontrolle.js, data/broadcast.js, lohn/stammdatenRueckleser.js dans un morceau à part malgré codeSplitting:false → iife refusé → beforeAll tombe → « 4 skipped » (le fichier est failed, mais la ligne « Tests » ne le dit pas).
- Remède (aucun code d'app touché) : _chromium.js `buendeln` — sonde esm ; s'il reste des morceaux, réassemblage où seuls les import() littéraux visant CES modules deviennent statiques (même remède que _dynStatisch.js, cibles calculées). Assemblage impossible → script qui lève l'erreur dans la page (window.__buendelFehler) + stderr : chaque test échoue, jamais skipped.
- Banc src/__tests__/mod-gemeinsam-1111/buendeln-1218.test.js (3, dont contre-épreuve) : UTC 3/3, Berlin 3/3. terrain-1218-chromium 4/4 et ecrans-echt-1218-chromium 4/4 (UTC), plus skipped.
- recette-lauf.sh lit aussi « Test Files » ; recette-bericht : suite tombée = échec au chargement ; registre --tests tolère le nouveau format.
- `einSkript(bauen)` + `dynStatischFuer(ziele)` exportés par _chromium.js ; 4 harnais locaux déjà rouges sur pose-k pour la même cause (« 3/4/8/6 skipped ») passent désormais : a2-ma-06-07-material-browser 3/3, buerotage-r9 4/4, tag-absage-r9 8/8, diag-1119-fuhrpark-pdf 6/6 (UTC + Berlin).
- Rejeu des 88 bancs qui assemblent une scène (UTC puis Berlin) : seuls rouges = ces 4 (avant correctif, UTC) et terrain-recette-1218 (le mien : LOT 4e a mis le Wochenplan réel derrière les droits) → banc mis à jour (profil + droit ansicht.plan) + contre-épreuve sans droit : 6/6 UTC + Berlin.
- buendeln-1218 3/3 UTC + Berlin ; terrain-1218-chromium 4/4 et ecrans-echt-1218-chromium 4/4 (plus skipped) ; ecrans-172-1217-chromium, mobil-a/p1-alt-safari-chromium verts.
- Générés inchangés ; build factice 142 assets, 0 hôte.

## PASSÉ (suite) — LOT 3 livré : reprise/v2-recette2-1218 @ fb8bfc0a927a (fusionné dans pose-k 77a4fd9070) ; coordination : porten.js corrigé (533fe87f9c, inclus), maEcht.js chez V2-TERRAIN, chiffres_lage_1215 = an en prod.

## FUTUR
- EINSTELLUNG : à réception des sorties de la sonde (staging, prod) → `inventaire.mjs --ist-prod … --ist-staging …`, lots réduits aux clés vraiment absentes, PRÊT bis.
- Rejeu V2 sur la tête finale de la pose l → RECETTE.md + geprueft.gen.js à son sha, PRÊT.
- LOT 3 PRÊT à la coordination.
- Après la pose k : grille 68 + R34 + R33 sur la tête fusionnée (UTC + Berlin) → VERT/ROUGE ; rejeux écran/staging R16/R18/R20/R33/R35/R59 quand la coordination les envoie.
- Rouge hérité zeit.test (garde « modules/v2/ ») = trou T1 (ROUGES) : non touché.
