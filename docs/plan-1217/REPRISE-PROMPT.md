# PROMPT DE REPRISE — COORDINATION josan-app (plan 1217)

Mis à jour : 17.12.2026, 13:25 (Berlin). La coordination le réécrit toutes les 10 minutes.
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

**Front prod :** `reprise/pose-1217-i` @ f0f94a710b → index-Drs0fgTu.js (h : a96a7dd067 → index-DJICA3ti). Historique : g 7a02de062f → index-BthBHL3s.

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

**Aussi en prod et en staging :** 20261217201600 (Tagesbericht : 13 profils du bureau + lohn).

**Staging seulement :** 20261217201900 (effacement des anciens Abläufe ; clé hotfix:alt_weg_1217 AN sur staging).

**Catalogue `public.jumeau_katalog_1216` :** prod = staging = code = 1 376 lignes. 162 lignes d'anciens Abläufe ont été effacées sur « Oui » de la Chefin. La sauvegarde est dans `docs/plan-1217/katalog-entfernt-1217.json`.

**Clés AN en prod :**
- zwilling:freigabe_vorab_1216 ;
- perf:zwilling_schnell, wochenplan_impakt, dokumente_archiv_hinten_1216 ;
- hotfix:wahre_worte, du_std, glossar_1216 ;
- concept:v2_* (11) ;
- fix:profile_sicht_1216, vertretung_vorschlag, traeger_profil, unterkunft_lesen, eine_abwesenheit, vertretung_recht, profile_alle_1217 ;
- concept:vernetzung_1217 ;
- vernetzung : leser, schutz_regler, kette, ausfuehrer, wirkung_verw, plan, terrain, res, komm, geld, ln, projekte, notation, netz (_1217) ; hotfix:antraege_css_1217 ;
- zwilling:einheitlich_ensemble_1217 ;
- hotfix:chiffres_c_1217 ;
- sicherheit : f2b_nur_service_1217, krank_datum_1217, eine_hand_beweis_1217, sperre_folgt_1217.

`jumeau_nr_filter_setzen(true)` a été fait.

**Encore AUS :**
- perf:vendor_export_1216, clé de build ;
- vernetzung:wirkung_lohn_1217 ;
- les clés des poses à venir : hotfix:alt_weg_1217 (prod), vernetzung:auto_max_1217, hotfix:signal_trous_1217, planspiel:pupitre_1217.

Les clés wirkung s'allument quand le domaine a passé V6.reprise et que la pose est en prod.
- netz : reste à 1, voulu ; voir B lot 42.
- ereignis, luecken, frist et beleg : à allumer quand B a fini V6.reprise ; vérifie avec B.

## 5. Poses (mis à jour 14:15)

### Pose i : EN PROD
`reprise/pose-1217-i` @ f0f94a710b → index-Drs0fgTu.js.

**Contenu :**
- B 47 V9a, 48 V9c, 49 V9b-res ;
- V2 K6.

**Clés AN :**
- admin_tuer_1217, ich_1217, entwurf_objekt_1217 ;
- frist_einheit_1217, autonomie_beleg_1217, ereignis_1217 ;
- luecken_* (10) ;
- wirkung_* (10, sauf lohn).

### Pose j : EN COURS (tests)
`reprise/pose-1217-j` @ 091d4d69da, poussée, worktree wt-f.

**Contenu :**
- C24b ca34c4dcce (garde wache1) ;
- V2 K8 et K8b 24bcc854f2 : effacement des anciens Abläufe et app MA rattachée aux Abläufe actuels ;
- générés régénérés par script.

**Migration 20261217201900_alt_ablaeufe_weg :**
- **Ordre à respecter :** allumer hotfix:alt_weg_1217, PUIS jouer la migration.
- **Staging :** déjà faite (clé AN). 194 lignes sauvegardées dans alt_ablaeufe_weg_sicherung puis effacées ; smoke OK.
- **Prod :** environ 460 lignes (vorschlaege 275, vorgaenge 78, aktionen 108).

**Tests :** 69 fichiers en UTC, puis Berlin, puis le banc Planspiel UTC. Rapports resj-utc, resj-ber et resj-bench-utc dans le scratchpad. Build 139, 0 hôte.

**Mise en prod, dès que tout est vert :**
1. Allumer hotfix:alt_weg_1217 en prod.
2. Appliquer 201900 en prod.
3. Pose staging puis produktion.
4. Smoke 8/8.

### Pose k (prochaine)
- B LOT 51b : auto-max, migrations 202000 (Abläufe) et 202100 (catalogue zwilling_autonomie, Projekte et lignes de la Leitung compris, paie exclue), clé vernetzung:auto_max_1217. L'ordre est : clé, puis migrations. B y ajoute LOT 50 et --deckel.
- V2 K7 : cloche relais Teamleiter, clé hotfix:signal_trous_1217.
- P1 : Planspiel « voir », clé planspiel:pupitre_1217, avec la purge des Modelle v1 de planspiel.gen.js.

## 5bis. ORDRE DE LA CHEFIN (17.12, 13:20) — but du jumeau

« Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. On doit le voir sur le Planspiel. Sur le Planspiel, on doit pouvoir régler tout le système, tout le moteur également. C'est ça le but du jumeau numérique. »

- **B LOT 51 AUTO-MAX :** migration de données 20261217202000_auto_max.
  - Chaque pas des 10 domaines est mis à son plafond.
  - Les pas de paie gardent leur niveau.
  - L'inverse remet exactement l'état d'avant.
  - D'abord staging, puis prod.
- **Fenêtre P (nouvelle, 4e) :** session_01XpNVG35q54gBfvnmnzjyof, branche reprise/p1-pupitre-1217, depuis pose-1217-i.
  - Le Planspiel devient le pupitre du jumeau, sous la clé planspiel:pupitre_1217.
  - Lots : P1 voir les niveaux, plafonds et automatismes en direct ; P2 régler par Ablauf, par domaine et « alles auf Maximum » sauf Lohn ; P3 régler le moteur.
  - Seule la chefin règle. État dans etat/P.md.


## 5ter. ORDRE DE LA CHEFIN (17.12, 13:45) — anciens Abläufe

« Les anciens Abläufe périmés, qui n'étaient pas fonctionnels » doivent être complètement effacés. Le catalogue serveur est déjà propre (1 376 lignes), mais elle en voit encore dans l'app.

**V2 LOT K8** : branche reprise/c8-k8-alt-weg-1217, migration 20261217201900_alt_ablaeufe_weg (sauvegarde + inverse), clé hotfix:alt_weg_1217.
1. Inventaire de tout ce que l'app affiche comme Ablauf, dans les listes du code et dans les données.
2. Chaque entrée encore reliée à un Ablauf actuel est rattachée à son nom actuel ; ce qui est périmé est effacé.
3. Paie : rien n'est effacé.

**Données prod à traiter :**
- tagesbericht_netz_vorschlaege : 275 lignes, 19 ids hors catalogue ;
- netz_motor_vorgaenge : 72 « offen » ;
- netz_motor_aktionen : 108.

## 6. Fenêtres actives (4 : B, V2, C, P)

| Fenêtre | Session | Branche | Travail |
|---|---|---|---|
| **B** · Abläufe / VERNETZUNG | session_01XpNVG7BeRo2QuZReuKmFeA | reprise/ablaeufe-katalog-1217 | V9a, V9c et V9b-res faits ; LOT 50 V9b komm/ln/projekte ; puis C5 |
| **V2** · catalogue / signaux | session_01XpNVG3HeiMc1dW5hEqgvrH | reprise/c8-k7-trous-1217 (K7, depuis K6 2fbee8c452) | K6 : contrôle signaux ↔ Abläufe |
| **C** · gardes / rattrapage | session_01XpNVG2n4ECKESytF7zjCRs | reprise/c25-hotfix-antraege-css-1217 | C25 EN PROD ; C24a ETAT-CIBLE puis C24 |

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

## ANNEXE — ÉTATS DES FENÊTRES (recopiés le 17.12.2026 14:05, toutes les 10 min, ordre de la Chefin)

Copie intégrale de `docs/plan-1217/etat/<X>.md`. Pour chaque fenêtre, c'est la branche la plus récente qui porte ce fichier.

### Fenêtre B — origin/reprise/ablaeufe-katalog-1217 @ 4340aac734 (état du 17.12 14:03)

# État de la fenêtre B (SESSION B, colonne B, lots B5+) — mis à jour toutes les 10 min

**Mise à jour** : 17.12.2026, 13:03 UTC.
**Branches** : `reprise/ablaeufe-katalog-1217` (lots 36 à 50 ; dernier 092f333f3d = état ; LOT 50 = ef72c8b123) et `reprise/b51-auto-max-1217` (LOT 51, partie de origin/reprise/pose-1217-i @ f0f94a710b, qui contient les lots jusqu'au 49 mais PAS le LOT 50). Dernier lot poussé : `ef72c8b123` (LOT 50, V9b komm). ls-remote = local : OUI.

#### Lots faits (V6.reprise : le plafond = ce que le code permet)
| LOT | sha | domaine | plafonds (1/2/3/4) |
|---|---|---|---|
| 36 | e3b04e168d | verw | 16 à 4 (après LOT 38) |
| 37 | 8a4c6e2958 | plan r1 | — |
| 38 | 5038b955b5 | plan r2 | plan 221/10/23/17 |
| 39 | c035709f90 | terrain | 72/1/3/2 |
| 40 | 86635566cd | res | 68/26/54/14 |
| 41 | 7a02de062f | komm | 75/26/23/15 (entre dans reprise/pose-1217-g) |
| 42 | 561f75fb1f | netz | tous à 1, raisons structurelles |
| 43 | 054dc90cf2 | geld | 9/7/10/14 |
| 44 | 58db2633ad | ln | 11/14/14/8 (paie intouchée) |
| 45 | 70ba1b4c53 | projekte | 8/14/3/4 |
| 46 | d36d872554 | notation | 4/0/1/2 (Art. 22 DSGVO garde les décisions) |
| 47 | 71e8a14e54 | V9a admin-accounts | aktiv 4, Rollen 4, einladen 3, löschen 3, Passwort 1 (clé vernetzung:admin_tuer_1217) |
| 48 | 9a4e6eacde | V9c ich | Kanal senden 4, Hausregel 4, Dossier löschen 3, Kanal zurücknehmen 3, Doku erstellen 3, Aushang 2 (clé vernetzung:ich_1217) |
| 49 | de07d39b0b | V9b res | 3 à 4, 16 à 3, 4 restent à 2 (clé vernetzung:entwurf_objekt_1217) |
| 50 | ef72c8b123 | V9b komm | 5 à 4, 2 à 3 (même clé) |
| 51b | 3d3cfdd538 | AUTO-MAX catalogue 202100, merge du LOT 50, plafonds avec komm (branche b51) | 1483 lignes du catalogue à leur grenze ; Abläufe 32/65/71 |
| 51 | 104db61896 | AUTO-MAX (branche b51) | 168 Abläufe au plafond, 11 de paie intouchés (clé vernetzung:auto_max_1217, migration 20261217202000) |
V6.reprise est TERMINÉE pour les 10 domaines. Vernetzung : 253/253 tests en UTC et en Berlin. Build factice : 139 assets, reel 0.
Le détail de chaque lot est dans docs/stand-1217/B.md ; les comptes et les bancs dans docs/schalter/vernetzung-wirkung-1217.md.

#### Lot en cours : LOT 52 (V9b ln et projekte), sur reprise/ablaeufe-katalog-1217 ; aucun fichier de code modifié
- LOT 51b est TERMINÉ et livré : 17d1cc9495 sur reprise/b51-auto-max-1217 (lot en 3d3cfdd538). Rien n'y reste en suspens.
- Branche courante : reprise/ablaeufe-katalog-1217 @ 092f333f3d (+ ce fichier) ; elle contient le LOT 50 mais pas le LOT 51.
- Étape exacte du LOT 52 : les portes sont lues, l'écriture des entrées dans `src/lib/vernetzung/wirkung/objektTuer.js` commence.
  - ln :
    - lnAkzeptieren ↔ akzeptanzZuruecknehmen : 4 ;
    - lnAkzeptanzZuruecknehmen ↔ akzeptieren : 4 ;
    - dateiLoeschen ↔ dateiWiederherstellen : 4, et l'inverse ;
    - erloesZuordnen ↔ erloesSchicht entfernen : 4 ;
    - lnEntkoppeln et boxNeuZuordnen : 3 ;
    - le `rec` voyage dans le `json` ; le stock passe avant lui dans les portes ;
    - sakraAnschreiben, unterschriftAnfordern, lnArtWaehlen et reSetzen : porte non trouvée hors de la vue, ils restent à 2.
  - projekte :
    - Dossier speichern ×4 : 4 si le dossier est neuf (↔ loeschen), 3 s'il existe (deckelFuer), au nom de la session (ich) ;
    - nachtragNachweisSetzen : 3 ;
    - Schicht aus Plan, Positionen, Wochenplan, Serie et Lager melden : 2 (ZUSTAND : updateWeek d'App.jsx).
  - Ensuite : ln.js et projekte.js enregistrent par-dessus sous OBJEKT_SCHALTER ; banc v9b étendu ; tests ; build ; commit et push ; « B LOT 52 PRÊT ». Puis C5.

#### Ensuite
- (V9a faite, LOT 47.) V9b : brouillon structuré (objet JSON validé par la porte), sous une clé AUS ; les pas « OBJEKT » (res, komm, ln, projekte) montent à 3 ou 4 selon leur rückweg.
- V9c : porte de lecture de l'identité de session (ich), avec V9b ; elle relève les pas IDENTITAET (ln : kanalSenden ; projekte : Aushang, Doku erstellen, Dossier löschen, Hausregeln).
- C5, sur la branche `reprise/c8-c5-machbarkeit-1217`, sous la clé `hotfix:chiffres_c5_1217` (AUS) : `src/lib/zwilling/machbarkeit.js` importe lib/lohn.js et lib/woche.js ; corriger le défaut C5 de docs/plan-1217 (FIX-CHIFFRES) ; aucun calcul de paie modifié.

#### Décisions reçues
- demo.reset reste à 1 ; rg.annehmen passe à 3 quand une porte serveur existera ; dc.wiederherstellen à 3 ; st.arbzg a un plafond 4, niveau réglé inchangé.
- ln et geld : la paie passe par ses portes existantes, sans modifier un calcul.
- Les nouvelles migrations partent de 20261217202000. Ne pas toucher tagesbericht_erinnerung.

#### Choix notés
- Aucune personne n'est inventée pour le Zwilling : les pas IDENTITAET attendent V9c.
- V9a : le monde du Vorführmodus de adminTuer.js est propre au module ; KontoView garde le sien.

#### Migrations
- `20261217202000_auto_max.sql` et `20261217202100_auto_max_katalog.sql` (LOT 51 et 51b), avec leurs inverses. Poser `vernetzung:auto_max_1217`, PUIS appliquer 202000 puis 202100 ; pour revenir : inverse de 202100, puis inverse de 202000.

#### Clés à allumer (toutes AUS aujourd'hui)
- `vernetzung:wirkung_<domaine>_1217` (10 domaines) ;
- `vernetzung:admin_tuer_1217` (V9a, faite ; client seulement, pas d'entrée ETAT-CIBLE) ;
- `vernetzung:ich_1217` (V9c, faite ; client seulement) ;
- `vernetzung:entwurf_objekt_1217` (V9b : res et komm faites) ;
- `vernetzung:auto_max_1217` (LOT 51 ; lue par la migration 202000).

#### Blocages
Aucun. Constat hors lot : `t12-etat-cible-pglite` est déjà rouge. Il manque à ETAT-CIBLE 13 gardes de migrations d'autres lots : fix:*_1216/1217, hotfix:*_1216, sicherheit:*_1217. `/scratchpad.log` est toujours à la racine : signalé, pas supprimé.

#### Règles de travail
- Commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites.
- Build factice seulement, jamais `npm run build` nu. La commande est dans le résumé de la consigne.
- Tests avec `NODE_OPTIONS=--max-old-space-size=4096` et `--maxWorkers=3`.
- Aucun sous-agent.


### Fenêtre V2 — origin/reprise/c8-k7-trous-1217 @ aa2c638c20 (état du 17.12 14:04)

# État V2 (session C8/C9 « V2 ») — 17.12.2026, mise à jour 14:04 Berlin (13:04 UTC)

Écrit pour qu'une session neuve reprenne sans lire la fenêtre. Règles : celles de la reprise (paie intouchable et non lue :
lohn*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js ; App.jsx et
AssistentFrage.jsx sans ligne ajoutée ; texte de l'app en allemand ; pas de <select>, px seulement 1px ; générés par script
seulement ; migrations ÉCRITES seulement ; pas de DELETE en prod sauf décision ; commit avec chemins explicites ; push + ls-remote ;
pas de stash/--no-verify/force-push/PR ; bancs UTC + Berlin, vitest --maxWorkers=2 ; build ≤ 140 avec fausses VITE_SUPABASE_*).

#### Branches poussées (ls-remote = local pour toutes, vérifié 12:26 UTC)
| branche | sha | contenu |
|---|---|---|
| reprise/c9-v2-1217 | d346e47ce4 | lots C8 5/5b/6 + rapport docs/plan-1217/C8.md |
| reprise/c8-pose-d-1217 | 12190faef4 | pose-d : 18 ids longs, 201000 alignement, 201100 |
| reprise/c8-rouges-pose-1217 | ab20e390a7 | 5 bancs rouges (catalogue 534), 201200 plan, 201300 classes |
| reprise/c8-katalog-waisen-1217 | 4379f8086a | **K1** : 201400 orphelins du catalogue (66 lignes) |
| reprise/c8-k2-verteilung-1217 | fb15653fe1 | **K2** : 201500 (tagesbericht_erinnerung → pas d2_…#1 ; ln_freigabe → Chefin) |
| reprise/c8-chiffres-ohne-paie-1217 | 4c5eb7ce01 | **K3** : chiffres-einsatz ne lit plus AbwesenheitenView.jsx |
| reprise/c8-k4-tb-buero-1217 | 3e2ba4e058 | **K4** (31347b9f20 : 13 profils bureau, 201600) + commit Lohn **dans 201600** (3e2ba4e058) |
| reprise/c8-k5-tb-lohn-1217 | 9bccc1724d (a7c8dfa663 + état) | **K5** depuis 31347b9f20 : Lohn par delta **201700** (13 → 14), 201600 à 13 |
| reprise/c8-k6-signale-katalog-1217 | 788825034c | K6 sur K5 — **à ignorer** |
| reprise/c8-k6h-signale-katalog-1217 | 2fbee8c452 (K6 451553c4ff + état) | **K6** sur pose-1217-h 728f6f5f0b : signaux ↔ catalogue, 0 écart ; 2 trous qui demandent du code |
| reprise/c8-k7-trous-1217 | 0846a8f8a3 (code K7 0cc74fc73a + état) | **K7 codé** : d4 relais sous hotfix:signal_trous_1217 ; d1 ArbZG bloqué (paie) |
| reprise/c8-k8-alt-weg-1217 | 24bcc854f2 (K8 9073508d9e + K8b) — K8 dans la pose j ; COORD : NON au delta, 201900 tel quel ; 202000/202100 pris par B | **K8 + K8b PRÊTS** : anciens Modelle v1 effacés (201900) ; MA-App ré-étiquetée (clé hotfix:alt_weg_1217) |

### Lohn — TRANCHÉ par la coordination (11:56 UTC)
- pose-1217-h (728f6f5f0b) contient 3e2ba4e058 : 201600 à 14 profils (les 13 + lohn), posée sur staging (vérifié par la
  coordination). **K5 (a7c8dfa663, 201700) n'est PAS fusionnée** et reste hors pose. Lohn reste sans ligne au catalogue
  serveur (règle paie de katalog-sql maintenue).
- K6 refait sur pose-1217-h : **reprise/c8-k6h-signale-katalog-1217** (cherry-pick, sans K5). L'ancienne branche
  reprise/c8-k6-signale-katalog-1217 (bâtie sur K5) est à ignorer.

#### Migrations (toutes ÉCRITES ; état de pose d'après la coordination)
| migration | quoi | staging | prod |
|---|---|---|---|
| 20261217201000 jumeau_katalog_angleich | upsert catalogue (FIGÉE) | oui | oui (pose 1217-d) |
| 20261217201100 jumeau_nr_filter_c14 | | oui | oui |
| 20261217201200 signale_v2_plan_ablauf | 12 renvois du plan | ? | pose 1217-e en prod |
| 20261217201300 tabellen_klassen_vernetzung | classes 8 tables | ? | pose 1217-e |
| 20261217201400 jumeau_katalog_waisen | K1 : rattache 12 renvois, retire 66 lignes orphelines | oui | non |
| 20261217201500 signale_v2_verteilung | K2 | oui | non |
| 20261217201600 tagesbericht_erinnerung_buero | K4+lohn (3e2ba4e058) : profile 14, catalogue 6 lignes → teamleiter + 12 auch | oui (14, vérifié) | non |
| 20261217201700 tagesbericht_erinnerung_vierzehn | K5 : profile 13 → 14 — HORS POSE (non fusionnée) | non | non |
Toutes dans la liste NACH de src/modules/tagesbericht/__tests__/vertretung-pglite.test.js sur leurs branches.

#### Décisions reçues
- Chefin : seuls les profils du bureau donnent les Tagesberichte (aucun Mitarbeiter) ; Lohn relancé aussi (utilisateur : « il doit »).
- ln_freigabe_ohne_empfaenger → chefin (pas projekte_ablauf_ln_versand_einrichten#4) ; tagesbericht_erinnerung → pas d2_tagesbericht_tagesbericht_schreiben#1.
- Retrait des orphelins du catalogue autorisé (Chefin) ; woche.js laissé tel quel dans chiffres-einsatz.

#### Travail en cours
- **K6 FAIT et reçu** (2fbee8c452, reprise/c8-k6h-signale-katalog-1217, sur pose-1217-h 728f6f5f0b) : entre dans la pose i.
- **K7 EN COURS** (ordre COORD 12:17 UTC : « OUI, câble-les », clé hotfix:signal_trous_1217, migration 20261217201800) sur
  reprise/c8-k7-trous-1217 (worktree scratchpad/k7, depuis 2fbee8c452). Étape exacte : **d4 codé et commité 0cc74fc73a** ; bancs ciblés verts (signalPlan+abdeckung+anbindung+jumeau-fonctions 74/74, 13 fichiers katalogTor/fichenIndex/signale 217/217, UTC+Berlin) ; banc large (signale1216+planspiel1215+lib/zwilling) en cours ; build pas encore fait ; d1 en attente de décision.
  Constats :
  · d1_app_arbzg_ausnahme — émetteur IMPOSSIBLE sans enfreindre la règle paie : toute voie vers la porte ArbZG importe
    src/lib/woche.js (arbzgSchreiben.js:25, data/repositories/planung.js:28, assistent/arbzgZelle.js → arbzgSchreiben) ;
    serveur : la porte (20261112402110 arbzg_tag_pruefen) lève une exception → la transaction, cloche comprise, est annulée ;
    et la porte planung:arbzg_streng est VERROUILLÉE par la propriétaire (20261213110700, arbzg_regelung_setzen refuse « an ») :
    l'Einsatzleitung ne peut pas être bloquée aujourd'hui. → ARRÊT sur d1, signalé à la coordination ; proposition : classer
    d1 « gesperrt » (pas de signal tant que la clé est verrouillée).
  · d4_smart_relais_antwort — la cloche EXISTE déjà (src/lib/assistent/staffelstab.js:158, typ assistent_relais, an
    dispo:<profil compétent>, prioritaet wichtig) ; K6 l'avait classée « luecke » à tort. Plan : signal assistent_relais dans
    signalPlan.js (pas d4_smart_relais_antwort#1, an traeger, sofort), actif seulement sous hotfix:signal_trous_1217 (filtre
    dans kanalFuer / signaleFuerProfil / empfaengerFuerRegel / planspielPlan(karte)) ; fiche docs/schalter/hotfix-signal-trous-1217.md
    + index par script ; abdeckung-1217.json : d4 retiré (cité), banc mis à jour. PAS de ligne serveur : une ligne à profile '{}'
    ferait tomber, sous signale_v2, les questions relayées à dispo:master (règle « master seulement pour ses décisions ») →
    201800 non écrite pour d4.
- Fichiers non commités (branche K7) : les 4 fichiers K7 ci-dessus ; branche K8 : aucun.
- **K7 EN FIN** (13:04 UTC, branche reprise/c8-k7-trous-1217, code 0cc74fc73a poussé) : décision COORD d1 ArbZG = « gesperrt » (sans signal, sans
  201800) — ÉCRIT mais NON COMMITÉ : scripts/signale-1216/abdeckung-1217.json (classe gesperrt + d1), docs/plan-1217/K6-abdeckung.md (régénéré,
  --check OK), src/modules/signale1216/__tests__/abdeckung-1217.test.js (luecke = [], d1 gesperrt), docs/schalter/hotfix-signal-trous-1217.md.
  Étape exacte : banc K7 (68 fichiers : non-pglite de signale1216/planspiel1215/lib-zwilling + pglite qui lisent signalPlan/katalogTor)
  EN COURS en UTC (un processus tué par manque de mémoire → à relancer avec moins de workers si besoin) ; puis Berlin, build, commit, push,
  « V2 LOT K7 PRÊT ». Le banc large complet (82 pglite) a été arrêté : plus d'1 h par fuseau, sans lien avec un changement purement client.
- **K8b PRÊT** (12:55 UTC, décision COORD : ré-étiqueter la MA-App) : zwillingMa/kette.js (rupture « étape sans destinataire ») lit sous la clé
  l'Ablauf ACTUEL qui reprend chaque demande (12 sortes, table dans K8-alt-weg.md, générée MA_ZU → altWeg1217.gen.json ma_zu) ; bussgeld :
  aucun Ablauf au catalogue, la rupture le dit sans ancien id ; quellen.js NON touché (importe woche.js). Bancs 9 fichiers 209/209 UTC+Berlin ;
  build 139, 0 hôte. Décisions COORD reçues : d1 ArbZG « gesperrt » (K7) ; planspiel.gen.js → P ; ids D1.xxx Vernetzung actuels, pas touchés ;
  monatsabschluss_lohn visible côté serveur.
- **K8 PRÊT** (12:51 UTC) : rapport docs/plan-1217/K8-alt-weg.md (tableau où/id/décision/raison) ; générateur scripts/alt-weg-1217/alt-weg.mjs
  (--check) → src/lib/altWeg1217.gen.json + 20261217201900 + inverse (sauvegarde jsonb alt_ablaeufe_weg_sicherung, effacement des 52 ids
  v1 hors catalogue dans les 3 tables, porte BEFORE INSERT ; monatsabschluss_lohn jamais effacé) ; client src/lib/altWeg1217.js + filtre
  des Vorschläge ; fiche docs/schalter/hotfix-alt-weg-1217.md. Bancs : alt-weg pglite + feld-merge-klassen 9/9, 54 fichiers (Vorschläge)
  1185/1185, UTC+Berlin ; build 139 assets, 0 hôte. Ouvert : MA-App (zwillingMa/kette.js) ré-étiquetage à valider ; Planspiel gen ;
  monatsabschluss_lohn visible dans les lectures serveur ; agrégats prod des ids hors catalogue non-v1.
- Fichiers non commités (branche K7) : les 4 fichiers K7 ci-dessus ; branche K8 : aucun.
- K7 reste à faire : banc large (signale1216 + planspiel1215 + lib/zwilling) INTERROMPU par disque plein (worktrees anciens
  retirés depuis : kw ce k2 k4 k5 k6 k6h, tous poussés) → à relancer ; build ≤ 140 ; puis « V2 LOT K7 PRÊT ».
- **K8 EN COURS** (12:41 UTC ; ordre COORD priorité 1 Chefin : « les anciens Abläufe périmés … complètement effacés ») :
  branche reprise/c8-k8-alt-weg-1217 (worktree scratchpad/k8, depuis origin/reprise/pose-1217-i f0f94a710b), clé
  hotfix:alt_weg_1217, migration 20261217201900_alt_ablaeufe_weg (sauvegarde jsonb + inverse). Étape (12:44 UTC) : générateur
  scripts/alt-weg-1217/alt-weg.mjs (--check) → src/lib/altWeg1217.gen.json + 201900 + inverse ÉCRITS ; helper src/lib/altWeg1217.js ;
  filtre des Vorschläge (netzVorschlaege.js lesen) ; RESTE : banc pglite 201900, bancs clé AUS/AN, autres écrans (Regler, Planspiel,
  Assistent, MA-App), rapport tableau docs/plan-1217/K8-alt-weg.md, build.
  Constats : 3 générations d'Abläufe — ① 48/53 « Modelle » v1 (src/lib/zwilling/katalogModelle.gen.json, -1204.gen.json ;
  katalog.js, drahtVorschlaege.js, anker.js, gruppe-zwilling.js, planspiel.gen.js, zwillingLernenKomplett.js EXTRA_ABLAEUFE) :
  les 53 ids sont TOUS hors du catalogue actuel (525 ids, katalog-sql zeilen()) ; ② v2-1207 (profilVerteilungV2.json, déjà
  mis en correspondance par entsprechung1216.gen.json) ; ③ V2-1216 actuel (ablaeufeV2_1216.gen.json, 534). Tables serveur à
  ablauf_id : tagesbericht_netz_vorschlaege, netz_motor_vorgaenge, netz_motor_aktionen (+ 20 autres à classer). Demandé à la
  coordination : agrégats prod par id (3 tables) et colonnes.
- Fichiers non commités (branche K7) : les 4 fichiers K7 ci-dessus ; branche K8 : aucun.

#### Outils / repères
- Générateurs : scripts/ablaeufe-1216/rassembler.mjs (gen.json), scripts/adapt-jumeau-1216/katalog-sql.mjs (400000, --check),
  katalog-waisen-sql.mjs (201400, --check), scripts/signale-1216/migration-schreiben.mjs (300000, --check),
  docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs + d2-md.mjs (corrections : d2-korrekturen.json ; remettre
  perimetre-d2.txt après coup : dérive hors sujet).
- État prod reconstruit : katalog-waisen-sql.mjs prodZustand() (1 442 lignes / 534 Abläufe avant K1).
- Bancs clés : src/lib/zwilling/__tests__/jumeau-katalog-waisen-1217-pglite, src/modules/signale1216/__tests__/{signalPlan-1216,
  signale-v2-verteilung-1217-pglite, tagesbericht-erinnerung-buero-1217-pglite, tagesbericht-erinnerung-vierzehn-1217-pglite}.
- Build : scratchpad bau.sh (fausses VITE_SUPABASE_*), dernier 139 assets, 0 hôte.

#### Blocages
- K7/d1 : émetteur ArbZG impossible (import transitif de woche.js, porte serveur transactionnelle, clé verrouillée) — décision attendue.


### Fenêtre C — origin/reprise/c24-garde-f-1217 @ 8bed4fd44d (état du 17.12 14:04)

# État session C — plan 1217 (reprise sans lire la fenêtre)

Dépôt josan-app. Coordination : session_01XpNVG6GcYKFZtTFzbKcbPz (« @parent »).
Règles : 1 lot = 1 branche `reprise/c<n>-<nom>-1217`. Commit avec `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites seulement. Puis push, vérification `ls-remote` = local, et message « C LOT n PRÊT <branche> <sha> » avec les résultats UTC et Berlin et le build.
Interdits :
- sous-agent, autre session ;
- toucher à la paie, la lire ou l'importer (lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js) ;
- ajouter une ligne à App.jsx, à AssistentFrage.jsx ou à un fichier épinglé (les gardes lisent les fichiers par numéro de ligne : modifier sur place, ou créer un fichier) ;
- stash, --no-verify, force-push, PR.
Toute nouveauté passe sous une clé AUS. Build ≤ 140 assets avec de fausses variables VITE_SUPABASE_* (y compris _PRODUKTION et _STAGING). Vitest avec --maxWorkers ≤ 2.

#### Lots faits (tous poussés, ls-remote = local)
| Lot | Branche | SHA | Note |
|---|---|---|---|
| C16 | reprise/c16-rouges-1217 | 70a16a40c5 | rouges |
| C17 | reprise/c17-manifest-1217 | 4614e658fd | manifest prod de référence, actes ①② |
| C18 | — | — | pas de branche C (non attribué à C) |
| C19 | reprise/c19-sperre-1217 | c37e2d6370 | event trigger sperre_folgt, clé sicherheit:sperre_folgt_1217, acte ③ |
| C20 | reprise/c20-rechte-rouges-1217 | f5476b71b8 | revoke signale_v2_*, tests t2k et planspiel autorisés |
| C21 | reprise/c21-h4-1217 | f58652686a | rpc par défaut de vernetzung/leser |
| C22 | reprise/c22-gardes-1217 | cef7795ff9 | fichiers épinglés restaurés, zwillingStand microtâche |
| C23 | reprise/c23-gardes-1217 | 2ec5962336 | _paieCode, b6bis, design.klassen |
| C25 | reprise/c25-hotfix-antraege-css-1217 | 19ae0bb022 | hotfix CSS Anträge, clé hotfix:antraege_css_1217 — EN PROD, clé allumée (pose h) |
| C24a | reprise/c24-garde-f-1217 | 8456f7bac7 | ETAT-CIBLE +13 gardes, t12 vert |
| C24b | reprise/c24-garde-f-1217 | ca34c4dcce | merge pose-1217-i f0f94a710b ; wache1 vert (lecteur étendu + SPAETER_KLASSIERT) |
Chaque lot a sa note dans docs/plan-1217/C<n>.md (C25 : voir ci-dessous).

#### C25 — TERMINÉ, poussé, « C LOT 25 PRÊT » envoyé
- Base f911167e91, commit 19ae0bb022. Rien de non commité.
- Fichiers :
  - src/modules/ma-einreichen/ma-c2-1217.css (nouveau ; tous les sélecteurs exigent `[data-hotfix1217="an"]`) ;
  - MaC2EinreichenBlatt.jsx (2 lignes modifiées sur place : import, et attribut `data-hotfix1217` posé seulement si la clé est AN) ;
  - __tests__/c25-antraege-css-chromium.test.jsx (6 cas) ;
  - docs/schalter/hotfix-antraege-css-1217.md ;
  - schalterManifest.json et fichenIndex.json, régénérés par script.
- Captures (Playwright, dsf 1), AN et AUS à 390 et 650 : faites et vérifiées.
  - AN 390 : 2×2, tuiles de même hauteur, titres entiers, destinataire Krank coupé par « … », en-tête pleine largeur.
  - AN 650 : idem, titres sur une ligne.
  - AUS : identique à l'avant.
- Tests : c25 6/6 en UTC et Berlin ; bancs voisins 0 FAIL ; build rc=0, 139 assets.
- La clé est à allumer en prod par le coordinateur.

#### C24a et C24b — TERMINÉS, poussés (24a 8456f7bac7, 24b ca34c4dcce), rapports envoyés
- 24a : ETAT-CIBLE +13 gardes (prod "an"). 24b : merge de pose-1217-i @ f0f94a710b ; le lecteur `_katalog` lit la forme de 20261217200600 (migration non modifiée), +13 tables dans SPAETER_KLASSIERT. Détail : docs/plan-1217/C24.md.

#### C24 — suite complète : LANCÉE sur ca34c4dcce (base pose-1217-i)
- Les suites précédentes ont été arrêtées pour les merges h et i. Rouges connus et corrigés : t12 (24a), wache1 (24b). L'avancement des tranches suit ci-dessous.
- Méthode (11 141 fichiers de test) : `scratchpad/c24/run.sh` lance les 4 tranches `--shard=i/4` avec `--maxWorkers=2` et le reporter JSON (`<TZ>-<i>.json`), à la suite, d'abord en UTC puis en Berlin.
- Pour une session neuve (le scratchpad n'est pas conservé) : recréer cette boucle, puis lister les tests en échec du JSON (`testResults[].assertionResults[].status=="failed"`). Rejouer chaque rouge SEUL avant de le corriger : gewohnheit-ruhig et hotfix-wochenplan « manifeste » sont des courses connues.
- Fichiers non commités : aucun.

### Avancement C24 (automatique)
```
aucune tranche terminée (suite à relancer ou tranche UTC 1/4 en cours)
```

#### Prochaines étapes
1. Attendre la fin des 4 tranches UTC puis Berlin, rejouer chaque rouge seul, corriger hors paie et hors App.jsx, envoyer « C LOT 24 PRÊT » avec le tableau des rouges restants, rejouer chaque rouge seul, corriger ceux hors paie et hors App.jsx, commit et push sur reprise/c24-garde-f-1217, rapport au coordinateur.
Blocages : aucun.

_Mis à jour : 2026-12-17T13:04:18Z UTC — 14:04 Berlin_


### Fenêtre P — origin/reprise/p1-pupitre-1217 @ 2fd513e992 (état du 17.12 13:54)

# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b).

#### Mission
Le Planspiel (src/modules/planspiel1215/**) devient le PUPITRE du jumeau, derrière la clé neuve
`planspiel:pupitre_1217`, livrée AUS (AUS = app identique à l'octet).
- P1 VOIR : par Ablauf des 10 domaines (verw, plan, terrain, res, komm, netz, geld, ln, projekte, notation ; lohn à part) :
  niveau réglé / plafond ; ce qui tourne seul (ereignis, kette, luecken, Rückgängig, attente de Ja) ; signaux et destinataires.
  Sources : RPC existants + src/lib/vernetzung/**. « nicht gemessen » si non lu. Coordination avec V2 (lecteur « tourne seul »).
- P2 RÉGLER par Ablauf / domaine / « Alles auf Maximum » (Lohn: manuell), borné au plafond, portes existantes, chefin seule.
- P3 RÉGLER le moteur (Netz-Motor, Daueraufträge, Fristen, Soll/Ziele, Kanäle) par les portes existantes.

#### Étape exacte (14:25 UTC)
LOT P1 (VOIR) écrit, non commité ; bancs en cours (gardes + sicherheit, UTC puis Berlin).
TRANCHÉ :
- panneau « Steuerpult des Zwillings » SOUS la ville, onglet Planspiel, clé planspiel:pupitre_1217 (PlanspielTor.jsx → PultPlatz,
  import() de host/pupitre/Pupitre.jsx = SON morceau : clé AUS rien téléchargé ; build factice 140 assets, 0 hôte réel) ;
- relevé généré scripts/pupitre-1217/bauen.mjs [--check] → lesen/pupitre.gen.json (700 Abläufe, plafonds par pas via
  gesteDeckel, Türen AUS/AN, chaînes, suites V7, trous V8, forme du signal + destinataires) ;
- lecteur pur lesen/pupitre.js (stufeFuer du lecteur unique) ; lectures host/pupitre/pupitreDaten.js par `tor`
  (zwilling_ablauf_stufen_lesen, autopilot_stufen_lesen), AUFTRAG_PORTEN.lesen, steuerungRepository.verlauf.
- P2 prévu : zwilling_ablauf_stufe_setzen (par Ablauf, borné au plafond côté client ; le serveur refuse la paie),
  par domaine / Alles auf Maximum = suite de ces appels, Grund obligatoire, chefin (darf du serveur).

#### Fichiers non commités
src/modules/planspiel1215/host/{PlanspielTor.jsx,schalter.js}, host/pupitre/{Pupitre.jsx,pupitreDaten.js,__tests__/pupitre-1217.test.jsx},
lesen/{pupitre.js,pupitre.gen.json,__tests__/pupitre.test.js}, scripts/pupitre-1217/bauen.mjs

#### Suite
Bancs verts → fiche docs/schalter/planspiel-pupitre-1217.md + index des fiches → commit LOT 1 → captures → « P LOT 1 PRÊT ».


### Coordination — 17.12.2026 14:05

- Prod : pose i. Pose j en tests (voir §5) ; mise en prod dès que c'est vert, sans attendre.
- 14:15 : ordre URGENT de la Chefin, chaque fenêtre enregistre son état et le prompt entier est mis à jour. §4 et §5 réécrits.
- Décisions du jour : voir §5bis et §5ter ; K8 = effacement complet ; d1 ArbZG gesperrt ; catalogue zwilling_autonomie au maximum (sauf paie).
