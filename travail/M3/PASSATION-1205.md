# PASSATION M3 — 05.12.2026 ~08:55Z (contexte de M3 plein, ordre de la propriétaire)

## État de la prod
- Front prod = **afd5b1e51c**. Base = afd5b1e51c + **20261205100700** (lot 29, posé à 08:06Z).
- Verrou travail/M3/VERROU-POSE.md : **LIBRE** depuis 08:11:58Z. Aucune pose en cours chez M3.
- cmp paie attendu (`node scripts/daten/cmp-paie-nov.mjs afd5b1e51c afd5b1e51c --monde <m> --monat 2026-11`) : prod md5 f967c8e801d148708ddd17603f71d7be, staging 988ef55748b3807d45e0c23e0e834bbb.
- Clés changées aujourd'hui :
  - netz:qe_saisie_1202 = aus (07:58Z, Q-E déjà créée par la propriétaire) ;
  - netz:zurueck_garde_1205 = an (08:09Z) ;
  - tagesbericht:datenschutz = aus (ordre de la propriétaire).
- Clés qui RESTENT AUS par ordre de la propriétaire :
  - notifications:kv et verlauf:kv (aus = état avancé) ;
  - netz:testmodus_1201, planung:arbzg_streng, planung:woche_archivieren, plan:treffpunkt_nur_uk_kraft, josan.arbzg_tor, ui:responsive_gesamt ;
  - tagesbericht:datenschutz.
- Carte exacte des clés de prod : travail/M4/controle/carte-prod-afd5b1e51c-0801.json (md5 ef46ff04285f). Depuis : qe_saisie = aus et zurueck_garde = an.

## Règles (décision 135, gel LEVÉ)
- Chaque compte pose ses lots : M3 pose ceux de M9, M11, M12, M13 et M14 ; M10 pose les siens avec le GO écrit de M3, SHA par SHA.
- Un seul verrou, une seule pose à la fois. L'autre fusionne la nouvelle prod.
- Pour chaque pose :
  1. revue indépendante ;
  2. bancs UTC puis Berlin (l'un après l'autre) ;
  3. staging ;
  4. cmp paie IDENTIQUE ;
  5. prod ;
  6. journal travail/M6/NUIT-1121/CMP-PAIE-1122.md ;
  7. verrou LIBRE.
- Migrations seulement aux minutes %15 ∈ [2..9]. Jamais de DELETE en prod. Lectures prod en transaction read only.
- La propriétaire ne veut PAS de questions : décider et poser de façon responsable. Elle refuse le ModulKopf hero.

## En cours / à faire, par ordre
1. **train19** : branche m3/train19-1205 @d9353938e0 (poussée) = afd5b1e51c + M12 C1/C2 (68c0acd2f6) + M13 double cloche (9f4cc3b776).
   - Revues indépendantes GO pour les deux. Bancs ciblés INTERROMPUS : à relancer en UTC puis Berlin (todo, material, notifications, src/__tests__/m13-doppelglocke-1205, m12-audit-glocke-1205, lauf4, vertretung-pglite, `node scripts/v10/lauf4/kontrollen.mjs --pruefen`, `node scripts/db-manifest.mjs vergleich`, build).
   - Pose : migration **20261205100000** (hors ordre mais sans objet commun, poser par pose-sure.sh fichier par fichier), puis le front (dg-m8.sh staging → production).
   - Attendre aussi le rapport 165 fichiers UTC/Berlin de M13 sur 9f4cc3b776.
   - Prod : material:bestand_niedrig_server_1204 = an et cron material-bestand actif (vérifié).
2. **M10 lot 32** @0c3bbd76e0 : GO écrit donné (inbox/M10/…M3-GO-lot32.md). M10 le pose LUI-MÊME. Migration 20261205100800 seule. Clé zwilling:schritt_steuerung_1204 reste AUS jusqu'à T8 (int6).
3. **M10 29-bis (D73)** : message d'écran trompeur du lot 29. GO sur le principe : message serveur sans « Grund » + garde dans steuerungFehler + bancs. Attendre le SHA, faire la revue, puis donner le GO.
4. **M10 ensuite** : int6, C, B, D1, int7 → revue + GO par SHA.
5. **M11** m11/audit-projekte-1205 (98ece8b7e5 + suite) : D1/D2 acceptés.
   - Demandé : D3 (ZentraleKopf `if (!zentraleKopfAn() || enteteModellAn()) return null;`), D4 (« Mietmaterial nicht gemessen », affichage seul), D7 (bulle assistant / Mietmaterial 1280), infobulle Editierbar.
   - D5 (le serveur livre les montants de location à schreiben.material) : documenté seulement, à signaler à la propriétaire.
6. **M12** : 2e lot demandé (D1 retrait ADAC/Miete, D3, D4 dispo:material, D5, D6 nuit 20-06 Berlin, D7, D8, D9, D10, F1/F2 cibles 44 px, F4 icônes, F5 pastille ADAC, LN-Modus select verrouillé). Pas D2, pas F3.
7. **M13** :
   - audit-ln ea13800001 + 2b64784596 (TODO format, titre LN A-Nummer) ;
   - josan-vorwarnen 43c598c322 (App.jsx l.5683/5216 seulement, arbzg_streng reste aus) ;
   - assistent-format e03b2fb15c.
   - Relire les captures soi-même avant la pose.
8. **M14** 0901c56972 (branche m14/zw-reglage-schutz-3-1204) : bancs seuls, à prendre dans un train. Fixture de carte acceptée.
9. **M9** : audit netz en cours, rien reçu.

## Sessions (send_message)
M9 session_01H8rk3HB8SruSZJQzt9eMCr · M11 session_01H8rk3G4CwPPmBPxkdm2pN3 · M12 session_01H8rk3Fb6HNGud867FBLyc7 · M13 session_01H8rk3HAu4B6XmjKmAnSU28 · M14 session_01H8rk3FUWQNyzqZcWkfavL9 (livré, archivable) · M10 par le bus (inbox/M10).
À 08:55Z, chacun a reçu l'ordre de tout commit/push et de répondre branche → SHA.
Le déclencheur de contrôle trig_018WC8zd9gma7Vxak4Se2XGv est DÉSACTIVÉ ; la nouvelle fenêtre en crée un à elle.

## Réponses reçues à 08:55Z (tout est poussé)
- **M14** : 0901c56972, arbre propre. Session ARCHIVÉE.
- **M13** (session archivée par M3 après cette réponse) :
  - todo-doppelglocke 9f4cc3b776 : 9/9 en UTC et en Berlin, mais les 165 fichiers ne sont PAS rejoués sur ce SHA ;
  - audit-ln 2b64784596 : UTC 146/146 ; Berlin coupé à 42/146, 0 rouge ;
  - josan-vorwarnen **990819601f** (remplace 43c598c322) : UTC 57/57 ; Berlin coupé à 42/57 ;
  - assistent-format e03b2fb15c : banc dédié 3/3, les 98 fichiers NON lancés.
  - Conflit trivial audit-ln × assistent-format dans qualitaet.js (l.20 et 178) : garder les deux modules CSS.
  - Listes de bancs : travail/M13/audit-ln-1205/listes/ ; état : travail/M13/ETAT.md.
- **M9** (session archivée par M3 après cette réponse) : m9/audit-netz-1205 → 936217edc0, NON posée.
  - 25 défauts visuels Netz corrigés (contraste du bouton primaire en sombre, repère ≡, graisses, valeurs coupées) ; banc d'audit 21/21 en UTC et en Berlin.
  - Bancs larges INACHEVÉS. Deux rouges vus :
    - netz-steuerung-tempo-1204 (vitesse, connu) ;
    - zwilling-jumeau-1204-e2e « md5 DOM de <main> » : probablement les graisses de NetzCockpit.jsx. À trancher AVANT de poser.
  - Emoji (environ 270) : non corrigés, lot à part proposé.
  - Détails : travail/M9/audit-netz-1205/LISEZMOI.md et travail/M9/ETAT-1205.md.
- **M11, M12** : pas encore de réponse à 08:55Z. Vérifier leurs branches (m11/audit-projekte-1205, m12/audit-glocke-1205 et le 2e lot), puis les archiver.

## TOUT LE PASSÉ (à lire par la nouvelle fenêtre, dans cet ordre)
Bus : branche **coord/bus-1111** du dépôt Wilyjames/josan-app. Tout l'historique est dans le `git log` de cette branche ; les commits de M3 sont signés « M3 ».

**Décisions et règles de la propriétaire**
- travail/M6/NUIT-1121/DECISIONS-PROPRIETAIRE.md : toutes les décisions de la propriétaire, verbatim.
- travail/M3/POSE-DEUX-COMPTES-1204.md : les règles des deux comptes, le §5 (demandes et GO), le verrou.
- travail/M3/ordres/ et travail/M3/AUDIT-ORDRES-M2-M3-ANCIENS.md : les ordres anciens.
- travail/M3/CLES-PAIE-ORDRE-1119.md : les règles de paie.

**Journal de prod (chaque pose, chaque clé, chaque cmp paie)**
- travail/M6/NUIT-1121/CMP-PAIE-1122.md : le journal complet. Les dernières entrées datent du 05.12.
- travail/M3/VERROU-POSE.md : historique visible avec `git log -p -- travail/M3/VERROU-POSE.md`.

**État et suivis de M3**
- travail/M3/ETAT.md, travail/M3/FINI-NON-INTEGRE.md, travail/M3/TRI-OUBLIS.md.
- travail/M3/POSTES-1203.md : la liste des postes et leurs missions.
- travail/M3/ARBITRAGE-FUSION-M10-1204.md, travail/M3/revue-int15-1204/, travail/M3/allumage-43/, travail/M3/fiches/, travail/M3/NUIT-1121/, travail/M3/NUIT-1130/.
- travail/M4/controle/ : les cartes des clés de prod, dont carte-prod-afd5b1e51c-0801.json.

**Passé des fenêtres de M3**
- M9 : travail/M9/ETAT-1205.md, travail/M9/UEBERGABE-M9-1130.md, travail/M9/audit-netz-1205/LISEZMOI.md, ainsi que les dossiers travail/M9/* et travail/M9.*.
- M11 : travail/M11/ETAT.md, travail/M11/audit-projekte-1205/RAPPORT-AUDIT.md.
- M12 : travail/M12/ETAT.md, travail/M12/audit-glocke-1205/AUDIT.md.
- M13 : travail/M13/ETAT.md, travail/M13/ROUGES-EN-COURS.md, travail/M13/audit-ln-1205/TABLEAU.md.
- M14 : rien sur le bus. Son travail est dans la branche m14/zw-reglage-schutz-3-1204 @0901c56972 : bancs garde-lohn et zurueck-risiko.
- Boîtes de messages : inbox/M3/ (reçu) et inbox/M10/ (envoyé par M3 à M10).

**Côté M10 et M40 (autre compte)**
- travail/M10/DECISIONS-M10-1204.md (décisions 128 à 136), travail/M10/ETAT.md.
- travail/M40/ETAT.md, travail/M40/DECISIONS-M40.md.
- travail/M10/GRAND-CHANTIER/A/ : les rapports de lots (29, 32, int6, int7…).

**Outils de M3** : copiés sur le bus dans travail/M3/outils-1205/ (setzen.sh, allumer.sh, pose-sure.sh, smoke.cjs ; sans secret). À recopier dans /home/user/m3outils/ du nouveau conteneur.
- setzen.sh <monde> clé=valeur… : écrit la clé dans app_config.read_from, la relit, puis lance le cmp paie.
- pose-sure.sh <monde> <liste> (WT=<worktree>) : pose les migrations une par une avec scripts/v10/balayage/migration-anwenden.mjs, puis vérifie supabase_migrations.schema_migrations.
- smoke.cjs : le smoke staging.
- Pose du front : `POSE_DIR=… CMP_WT=… REF=9686091ea6 bash travail/M8/outils-pose/dg-m8.sh <staging|production> <tag> <branche> <sha10> <base10>`.
- Carte : `REPO=<wt> node outils/m4/carte-md5.mjs production <sortie.json>`.
