# État V2-RECETTE (session_016ocQJarDNJwT9T71E5Qs6N)

Mis à jour : 19.12.2026 ~04:45 UTC (05:45 Berlin) — horloge de la machine

## PRÉSENT (compte 2, session_013TyqLEAjfD92SWE1HfrseY) — 19.12 10:45Z
- Non-régression PROD e975655dc8 / 5ad3b1a410 : AUCUNE RÉGRESSION PROUVÉE. 192 verts UTC = Berlin, 0 rouge, 1 skipped hérité, 215 NON PROUVÉ (wache). Boot-bank refusée par la wache (woche.js). Détail : docs/plan-1217/recette/NONREG-PROD-e975-1219.md.
- d90b6e3b87 et rollen-recht3 851bcfdac6 sont déjà dans l'essai d3e69bbf24. Grille delta (446 × UTC + Berlin) : 380 verts et 66 rouges. Correctif RECETTE : PRÊT reprise/recette-contre-epreuve-1219 @ f9f5254ad0 (37 contre-épreuves compatibles avec le setup de C, gedaechtnis/voreinstellung, preuves-lignes) → 414 verts et 32 rouges, aucun des 32 n'étant de RECETTE. Détail : docs/plan-1217/recette/GRILLE-DELTA-d3e69-1219.md.
- rollen-recht3 sur d3e69bbf24 : rollen-recht-1219, rahmen-audit08 (après correctif), ziel/reinheit et vertretung-pglite sont VERTS ; rollen-inventar-wache est ROUGE à cause de 2 listes de rôles ajoutées par d'autres lots (namenSicht.js:26, prognoseEcht.js:31).

## PRÉSENT — AUDIT-R01-R60 M12 LIVRÉ : PRÊT reprise/recette-r33-domaenen-1219 @ 5deb0799fd (ls-remote vérifié), base essai d3a0217aac
- Banc r33-domaenen-pglite (5) : R33 rejoué pour plan, terrain, ln, geld et res, chacun par sa porte serveur réelle (ln : aucun exécuteur, prouvé au pg_proc). ① AN, ② V2 coupé, ③ 6 cartes indisponibles + sans carte (rien écrit), ④ traces intactes. 5/5 en UTC et en Berlin. Registre régénéré.
- Réserve : clés AUS, les cartes « heute » de plan et de geld répondent {an:false}. Les traces restent en base mais ne sont pas lisibles par la GF via ces cartes.
- Rouges hérités (identiques sur la base) : recette.test R33 (correctif e3b00292fc absent de cet essai) ; registre-recette-1218 (2 lignes Profil dans concept-v2-population-1219.md).

## PRÉSENT — R33 IMPORT + kein 40001 LIVRÉS : reprise/recette-r33-import-1219 @ 4d05902706 (#255 e3b00292fc, #265 inscrit ; migration 20261219640000_v2_kein_40001.sql + inverse, COORD l'applique)

## ATTENTE — rejouer R01–R60 avec echte_daten AN dès que TERRAIN livre hotfix7 (incident prod 06:00Z : concept:v2_* éteintes sauf selbst).

## PRÉSENT — LOT 2 DROITS LIVRÉ : PRÊT reprise/rollen-recht3-1219 @ 851bcfdac6 (ls-remote vérifié), base essai 492ef8c0d9 + #230 fusionné
- PLANSPIEL_LEITUNG restants (quellen ×3, pupitreDaten, quellenLeser, montagen) → sonder.vollzugriff ; sichtbarkeit aggregat → v2_betraege_sehen ; rahmen.js PUR (porte `darf` injectée par reelWelt via reelSchalter.betraegeDarf) ; rahmen-audit08 nomme les importeurs inverse-reel ; PlanspielTor.jsx:46 laissé (épinglé).
- Bancs : rollen-recht-1219 36/36, wache 13/13, ziel/reinheit, rahmen-audit08, vertretung-pglite verts ; rouges restants tous hérités de 492ef8c0d9 (même détail).

## PRÉSENT — LOT DROITS PAR NOM DE RÔLE LIVRÉ : PRÊT reprise/rollen-recht-1219 @ b2872c8f52 (ls-remote vérifié) · migration 20261219610000_rollen_recht_1219.sql (COORD l'applique)
- Mesuré en PGlite (toutes migrations) : BUERO / PLANSPIEL_PROFILE / RUECK_BUERO_PROFILE / PROFILE = zwilling_buero_profile() = porteurs de mitarbeiter.select → « tor bestehend » (banc ①). LEITUNG = sonder.vollzugriff ; BETRAEGE_STANDARD = sonder.gewinn_sehen ; GELD_PROFILE, AUFTRAG_LESER, VOLLER_BLICK : aucun droit de même ensemble → 3 droits NEUFS (migration 20261219610000, catalogue + saat 1:1 ; l'Administrator les reçoit par trg_rechte_katalog_nachziehen, signalé à COORD).
- Code : src/lib/rollenRecht1219.js (clé fix:rollen_recht_1219, AUS = liste.includes à l'octet), 11 appels (kern, quartiere, zentrale, appDaten:44, sicht, geldAuftrag ×4, mz, rahmen). Bestand : 8 neuves de 88ae classées (rueckRecht tor bestehend ; audit12 LEITUNG_OBEN zuordnung ; MANUELL kein_recht). SQL zwilling_buero_offen_lesen l.23-24 : filtre qui exclut la paie, kein_recht, inchangé.
- Banc src/__tests__/rechte/rollen-recht-1219.test.js 27/27 ; faux build 162 assets 0 hôte ; générés à jour. Pré-existants sur 88ae (pas de ma main) : REGISTRE-LIVRAISON.md périmé, LIENS périmé (mon delta = horodatage), chiffres-einsatz-1215 (useC2Quellen.js 144 ≠ 143, 9e4af07e67 compte 2).
- Série 292 × UTC + Berlin : rouges tous hérités de 88ae, sauf la garde datée audit-10-4 (mz/**, déjà rouge) et rollen-inventar-wache ① (6 audit12 → #115). sicht.js garde une recopie de la lecture (feuille). Les branches anciennes du 12–16.12 sont passées à RACCORD (COORD 03:38Z).

## PRÉSENT — A33 LIVRÉ : recette R01–R60 pose n, reprise/recette-pose-n-1219 @ 41ebcaa173 (accepté par COORD ; R33 595600 → compte 2).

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

## PRÉSENT — POSE M LIVRÉE : PRÊT FINAL reprise/pose-1218-m @ cff1236f3d (ls-remote vérifié, 19.12 ~01:50 UTC)
- Depuis cea0b203ea : correctifs TERRAIN, P (gesten, ergebnis), ROUGES (pose-cloud, assembleur pont a1/b4/kontoview), PLANSPIEL-2 (lot6, q9+schrift), PLANSPIEL-3 q9, QUELLEN (lookbehind, rollen + P, banc montage), hotfix iOS prod 89ca6594d4, DOSSIER abdeckung, SELBST selbst-zeit, MZ ios-pdf (+ QUELLEN compat-ios), C vt2609, patch C2 01 (stil.js à l'octet), mon commit recette §18.3 (exception nommée quartiere.js → kern/zeit.js, acceptée). Aucune migration nouvelle depuis cea0b203ea.
- Preuves UTC + Berlin : série 461 fichiers (gardes + v2/** + planspiel1215/**, couverture B pour 118 UTC), sécurité Planspiel 9/9 (COORD), 11 bancs navigateur 11/11, liste C2 verte, build factice 156 assets 0 hôte.
- À noter pose n : stamm-oeffnen-browser instable sous charge parallèle (9/9 seul).
- Prochain : rejeu V2 recette sur cff1236f3d, sauf contrordre.

## PRÉSENT — INTÉGRATION POSE M : reprise/pose-1218-m @ 708cfca6f6 (ls-remote vérifié)
- Fusionnés (sha ls-remote, PRÊT reçu) : audit-planspiel, planspiel-v2, pose-m-essai, p-audit-09-10, vitesse, terrain-l2, v2-terrain-cron, quellen-lots, audit-19, v2-mz-lotc, raccord-perf-lauf, audit-17, audit-16, r33m, audit-19-g, planspiel2-d1 (8b6fe3ba5a puis D1b 94716b551e), quellen-l4-montage 85aa3b5a67, p-lots-09 fdd0b7c3a4, quellen-k4 9b206245ab, v2-zuteilung-gleich 79c4609a65, pose l ff 975579de5c, planspiel3-e9 557a15b45f, b60 a1de317ec3, terrain-l3 61c6f0d64d, c-sprache 84e77ebc4a. E3 : PAS fusionné (décision COORD 22:18, pose suivante).
- Conflits de code résolus : V2Krise.jsx l.13 (imports MZ + P-B sur la même ligne), zeit.test.js V2_HOSTS (union), stufe-v1 V2_LESER (union B60 + DOSSIER), BedingungenLibell + fiche + banc (version montée, arbitrage 21:55). pupitre.gen.json régénéré (KATALOG traduit par C SPRACHE).
- Bancs gardes + conflits UTC et Berlin : corrigés warum-fahrten ③ (complément P-B reconnu) et r33 (510000 ajoutée ; catégorie WÄCHTER pour TERRAIN 500000/520000/525000, À ACCEPTER par COORD). Rouges des branches propriétaires signalés : stufe-v1 et zeit (PLANSPIEL-2), design.klassen (PLANSPIEL .pi-/.p3a- ; DOSSIER .zp-felder), t12 ETAT-CIBLE (TERRAIN, 3 clés), diagnose (PLANSPIEL-3 corrige).
- Build factice : 156 assets, 0 hôte. LIENS et REGISTRE régénérés. Attendu : styles-pin (PRÊT), PLANSPIEL-3, décisions sur les rouges ; puis PRÊT pose m, puis rejeu V2.

## PRÉSENT — LOT EINSTELLUNG (ordre Chefin 18.12 21:20, lecture seule) : reprise/v2-einstellung-1218 @ 5a55c0e3bd (base pose l 7c4663d818) — PRÊT ter envoyé
- Rien changé en prod. `scripts/einstellung-1218/inventaire.mjs` (+ schalter.mjs) → EINSTELLUNG-1218.md + einstellung-1218.json + lots SQL (docs/plan-1217/einstellung-1218/) ; `--check` à jour ; état = sonde réelle de la coordination (ist-prod/ist-staging 20:30Z, docs/plan-1217/einstellung/).
- Lots : 1-hotfix 2 · 2-concept 4 · 4-après-l 4 · 5-planspiel 5 ; liste incertaine vide (valeurs vérifiées dans le code : constantes, Notschalter coalesce 'an', « ein » acceptée).
- 13 « aus » posés = décision ; DANGEREUX 5 ; PAIE 4 ; LOCAL 6. Signaux : 2 bloqués par clé (autopilot:geld_1214 aus ; hotfix:signal_trous_1217 au lot 1), 5 émetteurs absents de cron.job à vérifier.
- Banc einstellung-1218-pglite 9/9 UTC + Berlin.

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
- EINSTELLUNG : relecture par la coordination ; application après la pose l, par classe (staging, smoke, prod).
- Rejeu V2 sur la tête finale de la pose l → RECETTE.md + geprueft.gen.js à son sha, PRÊT.
- LOT 3 PRÊT à la coordination.
- Après la pose k : grille 68 + R34 + R33 sur la tête fusionnée (UTC + Berlin) → VERT/ROUGE ; rejeux écran/staging R16/R18/R20/R33/R35/R59 quand la coordination les envoie.
- Rouge hérité zeit.test (garde « modules/v2/ ») = trou T1 (ROUGES) : non touché.
