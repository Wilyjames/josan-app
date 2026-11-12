# RAPPORT — M2.p-dispo-l (n°45 enrichi, axe L = lenteur mesurée, profil Einsatzleitung / Dispo)

Branche `m2/p-dispo-l-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Compte joué : `p-rolle-einsatzleiter@bank.test` (rôle `einsatzleiter`), TZ=UTC, build de PROD local, monde de banc PGlite,
0 requête étrangère. Je TROUVE et PROUVE ; je ne corrige pas l'app.

## Fait
- Outils (rejouables tels quels à chaque train) : `scripts/profils-1111/dispo-l-lib.mjs` (banc : build de prod, `welt.mjs`,
  `pgrest.mjs` derrière un vrai serveur HTTP local — le cache HTTP reste réel —, reste du monde coupé au DNS ; option
  `--gonfle` = 86 MA + 104 semaines, taille réelle inconnue), `dispo-l-ecrans.mjs` (démarrage, connexion, 35 entrées du menu
  froid/chaud, rechargement), `dispo-l-wochenplan.mjs` (ouverture, semaines, vues, frappe par caractère, Schicht, planifier,
  publier), `dispo-l-serveur.mjs` (SQL capté, EXPLAIN sans parcours séquentiel, RPC rejouées, N+1), `dispo-l-tableau.mjs`.
- Chiffres « avant » : 3 tailles (1440×900, 820×1180, 390×844 CPU ×4) × 5 passages, écrans + Wochenplan + serveur, au petit
  monde du banc ; et au JEU GONFLÉ (avenant 2/3 : 86 MA, 104 semaines, TAILLE RÉELLE INCONNUE) × 3 passages, mêmes sondes.
  Tableau : `docs/PROFILS-1111/dispo-l.md` ; relevés : `docs/PROFILS-1111/mesures/dispo-l-*.json` (≈ 0,4 Mo).
- Seuils posés (Wortlaut l.8328 « Performance rapide : … ne doit pas sembler lente ») : écran local ≤ 200 ms au bureau,
  ≤ 500 ms au téléphone CPU ×4 ; frappe → image ≤ 100 ms ; tâche longue ≤ 200 ms ; toute requête en double ou vague
  évitable = faute.

## Fautes
| n° | gravité | quoi | destinataire | état |
|---|---|---|---|---|
| PR-dispo-l-01 | mineur | Wochenplan : `plan:praesenz:<tag>` lu 2× en série à chaque battement (ouverture, semaine, toutes les 30 s) — planung.js:1102-1103 + 1117-1118, App.jsx:7063-7064 | A.l-f19 (src/data/repositories/planung.js) | routée, msg 20261111T091227Z-M2_p-dispo-l-A_l-f19-6b5j |
| PR-dispo-l-02 | MAJEUR | lecture groupée en DEUX vagues (lignes vides puis part) pour les clés « eigen » de la Dispo, même à la 2e ouverture — supabase.js:281-288, eigenVorab.js:31 | A.l-supakv | routée, msg 20261111T091245Z-M2_p-dispo-l-A_l-supakv-t4zj |
| PR-dispo-l-03 | MAJEUR | au-delà de 60 semaines, `wochenLesen` relit CHAQUE semaine seule : 62 × rpc/plan_woche_lesen à la connexion (98 requêtes au lieu de 31) — planung.js:1303 | A.l-f19 | routée, msg 20261111T093706Z-M2_p-dispo-l-A_l-f19-ybxy |
| PR-dispo-l-04 | MAJEUR | Cockpit : `useFirmenErgebnisse` refait le Gewinn des 12 semaines (1 118 ms au téléphone, jeu gonflé) à CHAQUE ouverture — useFirmenErgebnisse.js:33, appelé App.jsx:6239 | M1.c-stat | routée, msg 20261111T093708Z-M2_p-dispo-l-M1_c-stat-avjb |

Déjà signalées ailleurs, encore là sur la candidate (pas de nouveau n°) :
- = PR-gf-l-02 (palier fixe ≈ 300 ms des écrans paresseux) : chez la Dispo, 1re ouverture de Koordination, Datencenter,
  Notation, Material-QR, Abwesenheiten, Meine Aufgaben, Unterkunft, Fahrgemeinschaften, Fuhrpark, QM, Protokoll ≈ 304–355 ms
  (bureau) contre 10–50 ms à chaud.
- = PR-verw-l-03 (geteilt-spaet 1 300 Ko chargé à la connexion) : vu aussi pour la Dispo (connexion : +1 381 Ko bruts / 406 gz).
- Démarrage : 7 656 Ko bruts / 2 096 Ko gz de JS+CSS avant le formulaire (geteilt 3 413 Ko, stil 1 765 Ko, App 1 406 Ko) —
  lenteur globale déjà au poste de A.l-perf (M2.p-ma-l) ; pas routée une 2e fois.

Relevé, non routé (cause pas isolée ou sous le seuil) :
- `state:monatsabschluss` lu 2× (GET + eigen_lesen, deux fois) à l'ouverture du Wochenplan ; lecteur
  bestaetigung/repository.js:930 (abwesenheitAbgleichen), appelant double non isolé.
- Wochenplan, « ouvrir une Schicht » : 636 / 684 ms au bureau, tâche longue 204 / 262 ms, ≈ 1 480 composants rendus — au-dessus
  du seuil, composant fautif non isolé (à reprendre au prochain train avec les noms de fibres).
- Frappe dans les champs du Wochenplan : ≈ 100 composants rendus par frappe (pire 428) ; image 9 / 26 ms bureau,
  31 / 104 ms téléphone — sous le seuil en médiane.
- Artefact du banc, PAS une faute : `rpc/dokumente_koepfe_stand_seit` rend 8 Mo à chaque connexion parce que les documents
  inventés de `welt.mjs` portent `positionen` (la tête ne retire que `tabellen`) ; idem pour tous les rôles.
- Serveur : toutes les lectures REST de la Dispo prennent un index (pkey, app_state_key_prefix_idx, plan_wochen_monday_idx) ;
  aucun `select *` ; RPC la plus lente `plan_wochen_lesen` ≈ 200 / 272 ms sur PGlite (25 semaines, valeur relative).

## Les 3 pires lenteurs (avant, médiane / pire)
Jeu gonflé (taille réelle inconnue), téléphone 390 CPU ×4 :
1. Cockpit, 2e ouverture : 2 639 / 2 855 ms, tâche longue 1 465 ms, 4 requêtes (→ PR-dispo-l-04) ; petit monde 462 / 545 ms.
2. Connexion : menu 1 587 / 1 805 ms, calme 4 351 / 4 829 ms, 98 requêtes, 9,98 Mo, tâche longue 919 / 1 028 ms (→ PR-dispo-l-03).
3. Verwaltung & System : 1 711 / 2 034 ms, tâche longue 1 093 ms (probablement = PR-gf-l-04, matrices de droits ; non revérifié).
Petit monde : connexion téléphone 1 565 / 1 680 ms (calme 3 644) ; Disposition 1re ouverture téléphone 943 / 953 ms ;
Wochenplan ouverture froide 795 / 840 ms bureau.

## Bancs (liste + codes nus)
- `npx vitest run src/__tests__/profils-1111/dispo-l-02-part-deux-vagues.rouge.test.js` → 1 (1 rouge voulu, 1 témoin vert)
- `TZ=UTC node scripts/profils-1111/dispo-l-01-praesenz.rouge.mjs --dist <build>` → 1 (rouge voulu)
- `TZ=UTC node scripts/profils-1111/dispo-l-03-wochen-n1.rouge.mjs --dist <build>` → 1 (rouge voulu, 62 lectures une par une)
- `npx vitest run src/__tests__/profils-1111/dispo-l-04-cockpit-recalcul.rouge.test.js` → 1 (1 rouge voulu, 1 témoin vert)

## Train 30 en prod (@b8f4157fed, origin/coord/train-ecrans-5 @fddbebab1e)
Fusionné dans ma branche (merge b0dc7181eb, sans conflit). Delta de l'app depuis la candidate : 20 fichiers, dont aucun des
fichiers fautifs (planung.js, supabase.js, eigenVorab.js, useFirmenErgebnisse.js, App.jsx) ; firmenkosten.js : 1 ligne, sans
effet sur la cause de PR-dispo-l-04. Bancs vitest rejoués sur la tête fusionnée : PR-dispo-l-02 et -04 toujours ROUGES (code 1).
Bancs 01 et 03 (sondes) : fichiers inchangés → état inchangé, non rejoués. Mesures « avant » de la candidate tenues pour
valables (ordre du chef) ; les « après » viendront au train qui touchera ces fichiers.

## POINT D'ARRÊT
« avant fait, en attente du prochain train ». Petit monde (5 passages) et jeu gonflé (3 passages), 3 tailles ; 4 fautes prouvées
et routées (une par message) ; chef prévenu sur le bus.
Au prochain train : `git merge` de la tête (jamais rebase) ; `TZ=UTC node scripts/profils-1111/dispo-l-ecrans.mjs --passages 3
--etiquette apres-train-NN` (+ `--gonfle --etiquette apres-train-NN-gonfle`), idem `dispo-l-wochenplan.mjs` et `dispo-l-serveur.mjs` ;
`node scripts/profils-1111/dispo-l-tableau.mjs` ; rejouer les 4 bancs .rouge (vert = prouvée, rouge = rouverte). Reste à isoler :
« ouvrir une Schicht » (768 ms bureau gonflé) et le double lecteur de Monatsabschluss.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 0, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"requetes_connexion":163,"plan_woche_lesen":62,"plan_wochen_lesen":1}

## Rejeu au TRAIN 31 en prod — sondes navigateur rejouées (TMPDIR court : le 1er passage cassait Chromium) (@e7cd763130) — par le chef M2.chef-profils, 12:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 0, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"requetes_connexion":161,"plan_woche_lesen":62,"plan_wochen_lesen":1}

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 0, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"requetes_connexion":159,"plan_woche_lesen":62,"plan_wochen_lesen":1}

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:39Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":104,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:09Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":102,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:42Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":103,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":102,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:25Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":2},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":105,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 19:01Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":108,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au TRAIN 32c EN PROD + 37 EIN — contre-rejeu des verts neufs — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:13Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":104,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 20:01Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":106,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:12Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":103,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":105,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":103,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:51Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":99,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:12Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":106,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:00Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":104,"plan_woche_lesen":0,"plan_wochen_lesen":5}

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:17Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 2, bancs cassés : 0.
- `dispo-l-02-part-deux-vagues.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-l-04-cockpit-recalcul.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `dispo-l-01-praesenz.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"lectures_plan_praesenz":{"plan:praesenz:09.11-15.11.26":1},"ecritures":0}
- `dispo-l-03-wochen-n1.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"requetes_connexion":104,"plan_woche_lesen":0,"plan_wochen_lesen":5}
