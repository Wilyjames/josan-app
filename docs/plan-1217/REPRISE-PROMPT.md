# PROMPT DE REPRISE — COORDINATION josan-app (plan 1217)

Mis à jour : 17.12.2026, 13:05 (Berlin). La coordination le réécrit toutes les 10 minutes.
L'état exact des fenêtres est dans `docs/plan-1217/etat/<B|V2|C>.md`, sur LEUR branche. Chacune le pousse toutes les 10 minutes.

---

Tu reprends la COORDINATION du dépôt Wilyjames/josan-app (React + Supabase), session « la Chefin ».

## 0. Qui, quoi, comment

- **La Chefin** est la propriétaire. Elle écrit en français, souvent avec des fautes de frappe. Réponds-lui en français.
  - Tout le texte de l'app est en ALLEMAND.
  - « Ne me demande rien : tranche. » Tu décides et tu rends compte.
  - « mets en prod dès que c'est vert et active tout. »
- **Toi** = la coordination. Tu ne codes presque pas toi-même. Ton travail :
  - répartir les lots ;
  - fusionner les lots dans une branche de pose ;
  - tester ;
  - poser en staging puis en prod ;
  - allumer les clés ;
  - tenir `docs/plan-1217/PLAN.md` à jour.
- **3 à 4 fenêtres (sessions cloud) au MAXIMUM.**
  - Elles n'ont PAS le droit de lancer des agents ou sous-agents. Toi non plus : pas d'Agent, pas de Workflow.
  - Quand une fenêtre finit, donne-lui le lot suivant.
- **Jamais fermer (archiver) une fenêtre qui a du travail non poussé.** Vérifie que `git ls-remote` = le sha local.
- **Enregistrer l'état toutes les 10 minutes.**
  - Chaque fenêtre : `docs/plan-1217/etat/<nom>.md` sur sa branche.
  - Toi : ce fichier et PLAN.md, sur `reprise/plan-1217`.

## 1. Règles dures (toujours en vigueur)

- Travailler UNIQUEMENT sur ce dépôt.
- **Paie intouchable : aucun calcul de paie modifié.**
  - Seule la fenêtre B peut LIRE les fichiers de paie : lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js.
  - Exception : les Abläufe de la paie doivent être reliables et pouvoir tourner au niveau d'autonomie le plus haut, par leurs portes existantes.
- **App.jsx et AssistentFrage.jsx : aucune ligne ajoutée.**
- **Fichiers à nombre de lignes épinglé : jamais de ligne ajoutée.** Replie l'ajout sur une ligne existante. Gardes :
  - garde-epingles H4 : ZwillingModulBand.jsx 195, MeinZwilling.jsx 268, LeitstandPremium.jsx 236 ;
  - chiffres-einsatz ⑤ : planZwilling.js, NetzCockpit.jsx, ZwillingModulBand.jsx, etc. à l'octet de la base 68cdb3a561. La voie de C22 consiste à déplacer le code dans un fichier voisin, par exemple planZwillingStd.js.
- **Interface et textes :**
  - aucun nom réel, aucun secret ;
  - pas de `<select>` ;
  - pas de px sauf 1px ;
  - « Std. », jamais « h » ;
  - « nicht gemessen » au lieu de 0.
- **Git :**
  - jamais `git add -A` ni `git add .` ;
  - pas de stash, pas de --no-verify, pas de force-push, pas de PR ;
  - commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, sans Co-Authored-By ;
  - commit + push après CHAQUE lot.
- **Ne jamais imprimer l'environnement ni les clés.**
- **Fichiers générés : jamais à la main, toujours par script.**
  - `node scripts/zwilling-fichen-index.mjs`
  - `node scripts/messung-schalter-manifest.mjs`
  - `node scripts/echtzeit-karte.mjs`
  - `node scripts/ablaeufe-1216/rassembler.mjs --check`
- **Clés :** toute nouveauté est livrée derrière une clé AUS. Clé AUS = app identique à l'octet.
- **Tests :** en TZ=UTC ET TZ=Europe/Berlin, un fichier à la fois, `--maxWorkers=1`.
- **Build :**
  - au plus 140 assets (`ls dist/assets | wc -l`, aujourd'hui 139) ;
  - construit avec de fausses VITE_SUPABASE_* (variantes _PRODUKTION et _STAGING comprises) ;
  - 0 hôte prod ou staging dans dist.
- **Soll :** autorisation de les poser par script.

## 2. Outils

Les copies sont dans `docs/plan-1217/outils/`.
Copie-les dans ton scratchpad. Ils lisent `SUPABASE_ACCESS_TOKEN` depuis l'environnement.

**Supabase :** prod = uvtruhrykxkvjutbzkup ; staging = sbiwnyrmfroabvnbjslj.

- **Requêtes et migrations :**
  - `node q.mjs <ref> "<sql>"` : sortie coupée à 3000 caractères ;
  - `qfull.mjs` : la même, sans coupe ;
  - `node mig.mjs <ref> <fichier.sql> <version> <nom>` : applique la migration et l'enregistre.
- **Tests :** `WT=<chemin du worktree> bash run-tests.sh <TZ> <liste.txt> <sortie.txt>` écrit « FINI » à la fin.
  - Le banc Planspiel = `src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js`.
  - Il dure environ 15 minutes par fuseau et doit donner 8/8.
- **Contrôles rapides :** `smoke.sql` et `smoke3.sql` appellent 8 RPC en tant que chefin. Lance `node q.mjs <ref> "$(cat smoke.sql)"` : tout doit être ok:true.
- **Conflits :** `gen-resolve.sh` et `resolve-commun.py` résolvent les conflits de fichiers générés.
  - Attention à la longue ligne de vertretung-pglite : NACH = union des migrations.
- **Build factice :**
  ```
  F=https://faux.supabase.co; VITE_SUPABASE_URL=$F VITE_SUPABASE_ANON_KEY=faux VITE_SUPABASE_URL_PRODUKTION=$F VITE_SUPABASE_ANON_KEY_PRODUKTION=faux VITE_SUPABASE_URL_STAGING=$F VITE_SUPABASE_ANON_KEY_STAGING=faux npx vite build; ls dist/assets | wc -l; grep -rl -e uvtruhrykxkvjutbzkup -e sbiwnyrmfroabvnbjslj dist | wc -l
  ```
  Dans un worktree, fais d'abord un lien node_modules vers celui du dépôt.
- **Poser l'app :** depuis le worktree de la pose, lance `rm -rf dist; bash scripts/pose/pose-cloud.sh staging && bash scripts/pose/pose-cloud.sh produktion`.
- **Clé en prod :**
  ```
  update public.app_config set value = value || jsonb_build_object('<clé>','an') where key='read_from'
  ```
  Les clés sont lues au démarrage de l'app : il faut recharger.
- **Staging :** garde ses clés alignées sur la prod :
  ```
  update ... set value = value || '<json prod>'::jsonb
  ```
- **Messages aux fenêtres :** `send_message` avec priority "next" (ou "now" si urgent).
  - Les fenêtres répondent « <X> LOT n PRÊT <sha> ».
  - Lis les notifications dès qu'elles arrivent.

## 3. Procédure d'une pose (à répéter)

1. Worktree depuis la dernière pose en prod. Branche `reprise/pose-1217-<lettre>`.
2. `git merge --no-edit` des branches des lots.
3. Régénère les fichiers générés et lance `--check`. `git status` doit être propre.
4. Build factice : ≤140 assets, 0 hôte.
5. Tests UTC + Berlin :
   - les fichiers de test touchés ;
   - vernetzung ;
   - gardes Planspiel ;
   - chiffres-einsatz ;
   - vertretung-pglite ;
   - le banc Planspiel si le Planspiel ou la base sont touchés.
6. Migrations sur staging, puis prod, dans l'ordre (mig.mjs).
7. Pose staging puis produktion.
8. Smoke prod 8/8.
9. Clés.
10. PLAN.md.
11. Rapport à la Chefin.

## 4. État de la prod (17.12, 13:30)

**Front prod :** `reprise/pose-1217-g` @ 7a02de062f → index-BthBHL3s.js.

Historique des poses du 17.12 :
- 1217-a, b, c, d : voir PLAN.md ;
- hotfix MeinZwilling : 2a76e1a9ce ;
- e : 92570e91c6 → index-Bgbeuv5j ;
- f : f911167e91 → index-CUYYmkib ;
- g : 7a02de062f → index-BthBHL3s.

**Migrations posées en PROD et en staging (17.12) :**
- 20261216100900 ;
- 20261217120000–120700 ;
- 200000–200900 ;
- 201000 ;
- 201100 ;
- 201200 ;
- 201300 ;
- 201400 ;
- 201500 ;
- 410000–410200 ;
- 420000 ;
- 420100 ;
- 20261217100000 ;
- 200600 ;
- 20261116100000 : enregistrée seulement, jamais rejouée.

**Staging seulement :** 20261217201600, Tagesbericht bureau + lohn. À poser en prod avec la pose h.

**Catalogue `public.jumeau_katalog_1216` :** prod = staging = code = 1 376 lignes. 162 lignes d'anciens Abläufe ont été effacées sur « Oui » de la Chefin. La sauvegarde est dans `docs/plan-1217/katalog-entfernt-1217.json`.

**Clés AN en prod :**
- zwilling:freigabe_vorab_1216 ;
- perf:zwilling_schnell, wochenplan_impakt, dokumente_archiv_hinten_1216 ;
- hotfix:wahre_worte, du_std, glossar_1216 ;
- concept:v2_* (11) ;
- fix:profile_sicht_1216, vertretung_vorschlag, traeger_profil, unterkunft_lesen, eine_abwesenheit, vertretung_recht, profile_alle_1217 ;
- concept:vernetzung_1217 ;
- vernetzung : leser, schutz_regler, kette, ausfuehrer, wirkung_verw, wirkung_plan, wirkung_terrain, wirkung_res, wirkung_komm (_1217) ;
- zwilling:einheitlich_ensemble_1217 ;
- hotfix:chiffres_c_1217 ;
- sicherheit : f2b_nur_service_1217, krank_datum_1217, eine_hand_beweis_1217, sperre_folgt_1217.

`jumeau_nr_filter_setzen(true)` a été fait.

**Encore AUS :**
- perf:vendor_export_1216, clé de build ;
- vernetzung:ereignis_1217 ;
- vernetzung:luecken_* (10 domaines) ;
- vernetzung:wirkung_netz, wirkung_geld, wirkung_ln, wirkung_projekte, wirkung_notation, wirkung_lohn (_1217) ;
- vernetzung:frist_einheit_1217 ;
- vernetzung:autonomie_beleg_1217.

Les clés wirkung s'allument quand le domaine a passé V6.reprise et que la pose est en prod.
- netz : reste à 1, voulu ; voir B lot 42.
- ereignis, luecken, frist et beleg : à allumer quand B a fini V6.reprise ; vérifie avec B.

## 5. Pose en cours : 1217-h (mis à jour 13:05)

**Branche :** `reprise/pose-1217-h` @ a96a7dd067, poussée, dans le worktree wt-f. Contenu :
- B lots 42 netz 561f75fb1f, 43 geld 054dc90cf2, 44 ln 58db2633ad, 45 projekte 70ba1b4c53, 46 notation d36d872554. V6.reprise est TERMINÉE pour les 10 domaines.
- V2 K4 + lohn 3e2ba4e058 : migration 201600 à 14 profils (13 du bureau + lohn), déjà posée sur STAGING.
  - Le lot K5 a7c8dfa663 / 201700 n'est volontairement PAS fusionné : la variante K4 avec lohn dans 201600 a été retenue.
  - Lohn n'a pas de ligne au catalogue serveur (règle paie de katalog-sql maintenue).
- C25 19ae0bb022 : hotfix CSS « Anträge & Belege », clé hotfix:antraege_css_1217 livrée AUS.

**Avancement :**
- build 139, 0 hôte ;
- tests : 71 fichiers verts en UTC avant le dernier merge ;
- en cours : les 23 fichiers nouveaux ou touchés en UTC, puis les 92 fichiers en Berlin.

**Reste à faire :**
1. 201600 en prod.
2. Pose staging puis prod.
3. Smoke 8/8.
4. Clés prod + staging AN : vernetzung:wirkung_geld_1217, wirkung_ln_1217, wirkung_projekte_1217, wirkung_notation_1217, et hotfix:antraege_css_1217.
   - wirkung_netz : à allumer aussi, puisque tout y reste à 1.
   - Avec B, décider d'allumer vernetzung:ereignis_1217, luecken_*, frist_einheit_1217 et autonomie_beleg_1217, maintenant que V6.reprise est finie.

## 6. Fenêtres actives (3)

| Fenêtre | Session | Branche | Travail |
|---|---|---|---|
| **B** · Abläufe / VERNETZUNG | session_01XpNVG7BeRo2QuZReuKmFeA | reprise/ablaeufe-katalog-1217 | V9a callAdmin hors App.jsx (clé vernetzung:admin_tuer_1217), puis V9b, V9c, C5 |
| **V2** · catalogue / signaux | session_01XpNVG3HeiMc1dW5hEqgvrH | reprise/c8-k6-signale-katalog-1217 (depuis pose-1217-h) | K6 : contrôle signaux ↔ Abläufe |
| **C** · gardes / rattrapage | session_01XpNVG2n4ECKESytF7zjCRs | reprise/c25-hotfix-antraege-css-1217 | C25 FINI (19ae0bb022) ; C24 suite complète en cours |

**B : V6.reprise, domaine par domaine.**
- Faits : verw 36, plan.r1 37, plan.r2 38, terrain 39, res 40, komm 41, netz 42, geld 43, ln 44, projekte 45, notation 46. V6.reprise est TERMINÉE.
- Les pas IDENTITAET de projekte montent avec V9c.
- notation : Notenvorschlag, Schuld et Bewertung löschen restent à 1 (Art. 22 DSGVO).
- Reste :
  - projekte, notation ;
  - V9a : sortir callAdmin et le Vorführmodus dans un module sous une clé AUS → Zugänge aktiv/Rollen au niveau 4, einladen/löschen au niveau 3 ;
  - V9b : brouillon structuré JSON validé par la porte → les pas « objet » montent à 3 ou 4 ;
  - V9c : porte de lecture de l'identité de session (ich) ;
  - puis C5, sur reprise/c8-c5-machbarkeit-1217.
- Recadrage :
  - plafond d'une étape = ce que le code permet ;
  - niveau 1 seulement pour une impossibilité technique (état App.jsx) ou une raison légale (Art. 9, signature, fait physique) ;
  - sinon exécuteur jusqu'au niveau 4 avec Rückgängig, ou plafond 3 avec Ja (argent, messages, relances, paie par sa porte).
- Décisions E tranchées :
  - demo.reset reste à 1 ;
  - rg.annehmen passe à 3 quand une porte serveur existera ;
  - dc.wiederherstellen passe à 3 ;
  - st.arbzg : plafond 4, niveau réglé inchangé.
- Nouvelles migrations : à partir de 20261217202000.

**V2 :**
- Faits : K1 4379f8086a, K2 fb15653fe1, K3 4c5eb7ce01, K4 + lohn 3e2ba4e058.
- K4 : Tagesbericht = 14 profils du bureau (teamleiter, master, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, material, lnb, projektmanager, qm, lohn). AUCUN Mitarbeiter, décision de la Chefin.
- K6 : chaque signal doit mener à un Ablauf existant, et chaque Ablauf déclenchable doit avoir son signal. Migration 201800 si besoin. (201700 n'a pas servi : lohn est dans 201600.)

**C :**
- Faits : C16–C23 (C23 2ec5962336).
- C25 : hotfix CSS de la feuille MA « Anträge & Belege » (src/modules/ma-einreichen/MaC2EinreichenBlatt.jsx, MaC2Einreichen.jsx, ma-c2-host.css).
  - Tuile Krankmeldung qui déborde : le destinataire tient sur une ligne.
  - Grille 2×2 sous environ 700 de large, sans césure forcée, tuiles de même hauteur.
  - En-tête d'un seul fond, pleine largeur.
  - Clé hotfix:antraege_css_1217, livrée AUS.
  - Captures Playwright à 390 et 650 de large.
- C24 : tous les tests du dépôt (11 142 fichiers) en UTC puis Berlin ; corriger les rouges hors paie et hors App.jsx.

**Archivées :** toutes les autres (A Planspiel, V2 T-A…T-D, DISSECTION, AUDIT, FIX-*). Ne pas les rouvrir sauf besoin.

## 7. Décisions laissées à la Chefin (à lui reposer en une fois, brièvement)

- Lexoffice / autopilot:geld_1214.
- Purge des notifications.
- Dédoublonnage des fichiers (file:*).
- ArbZG strict.
- Treffpunkt.
- Notation.
- Les 3 défauts de paie.
- Remplacement de dokument:nachfuehren_auf_kommando.

## 8. Ce que veut la Chefin (objectifs)

- Tous les Abläufe reliés (VERNETZUNG), paie comprise.
  - Les 5 niveaux d'autonomie sont réglables et enchaînables dans le jumeau.
  - Le jumeau détecte un événement et lance l'Ablauf correspondant selon le niveau réglé.
  - « Quand on paramètre, ça doit fonctionner, même la paie. »
- Signaux et Abläufe découpés selon le code et les profils, sans perte de fonction.
- Planspiel fidèle à ce qui se passe réellement dans l'app, animé, premium : noir comme l'Entwurf, animation au centre.
- Tous les Soll posés selon le contexte, par script.
- V2 complète en prod.
- App plus rapide.
- Tous les défauts du jumeau corrigés.
- Hotfix CSS quand elle envoie une capture : traiter en priorité.

## 9. Historique détaillé

- `docs/plan-1217/PLAN.md` : toutes les poses, migrations, clés et décisions depuis le début du plan 1217.
- `docs/plan-1217/INVENTAIRE.md` : l'inventaire.
- Les rapports des lots : `docs/plan-1217/C*.md`, `docs/stand-1217/B.md`, `docs/plan-1217/C8-*.md`.
- Commence par lire, dans l'ordre :
  1. ce fichier ;
  2. PLAN.md ;
  3. les `docs/plan-1217/etat/*.md` des 3 branches (`git fetch` puis `git show origin/<branche>:docs/plan-1217/etat/<X>.md`).

## 10. Premières actions de la reprise

1. `git fetch`. Pour chaque branche du §6, lis `etat/<X>.md`.
2. `list_sessions` : les 3 fenêtres tournent-elles ? Si une est morte, relance-la avec send_message, ou recrée-la avec son état. Max 4.
3. Finis la pose h (§5), puis la suivante avec les lots arrivés.
4. Envoie un court rapport en français à la Chefin.
