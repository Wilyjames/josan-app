# TRANSFERT M4 → M6 — DOSSIER COMPLET (14.11.2026, mis à jour à 17:25Z par M4)

Le but : l'autre compte reprend EXACTEMENT là où chaque fenêtre s'est arrêtée. Rien n'est recommencé, rien n'est fait deux fois, rien n'est oublié. Lis ce fichier en entier, puis les fichiers qu'il nomme.

---------------------------------------------------------------------------------------------------
## 1. QUI FAIT QUOI APRÈS LE TRANSFERT

| qui | où | rôle |
|---|---|---|
| **M4** | ancien compte, SEUL | MODÉRATEUR. Tranche les questions, tient `travail/M4/plan/DECISIONS-PROPRIETAIRE.md`, arbitre M3/M5/M6, donne le **FEU ÉCRIT** avant chaque geste en prod. Lit la prod en lecture seule s'il le faut. |
| **M6** | nouveau compte | Coordinateur. Il a CTRL, les 13 fenêtres de M4, les gels, les poses staging/prod, les déploiements, les allumages, les documents engendrés au gel. |
| **M6.CTRL** | nouveau compte | Contrôleur. Passe toutes les 12 min. Couverture du registre, verrou, feux à l'assembleuse. |
| **M3** | son compte | Coordinateur. Fermes 40/41/42 et dossiers d'allumage du 43. En ce moment : passe 3 de couverture (lecture). Il a 8 items du 42 par ordre du propriétaire (P89–P92, P98 à plan-b ; P93, P94, P76 à lnp3) et P107. |
| **M5** | son compte | Coordinateur. Il garde les couloirs repris de M3 jusqu'à la fin de leurs trains, plus la paie (paiea39-r relit toute la paie). |

**Communication** : un compte ne joint pas les sessions d'un autre par send_message. Tout passe par le **bus** (branche `coord/bus-1111`, outil `outils/bus.mjs`). Noms sur le bus : `M4`, `M6`, `M6.<FENÊTRE>`, `M6.CTRL`, `M3`, `M3.<fenêtre>`, `M5`, `M1.<fenêtre>` / `M2.<fenêtre>` (les fenêtres de M5).

**Plafond de sessions** : LEVÉ par le propriétaire à 17:20Z. La règle des 15 sessions par compte venait de REGLES.md, ce n'était pas une limite technique. M6 peut ouvrir plus de fenêtres. Chaque fenêtre a un rôle écrit, sinon elle est archivée.

---------------------------------------------------------------------------------------------------
## 2. L'HISTOIRE EN BREF (le passé)

- Le projet : josan-app, application de gestion pour une entreprise de BTP / services. Front React (Vite) déployé sur Cloudflare Workers (`josan-cockpit.de` en prod, un worker staging), Supabase en base (prod et staging, choisis par le nom d'hôte). Modules : planning (Wochenplan, Kästen, Schichten), paie (Lohn), Leistungsnachweise (LN), Fuhrpark, Kraftstoff, Unterkunft, Dokumente, Verlauf, Statistik, Smart.
- Avant le 14.11 : les trains 1 → 38 sont passés. La prod de référence est la branche `coord/train-ecrans-5` @86cba9abef (train 38 posé le 14.11 vers 04:00Z, migrations et allumages 38 en partie ; voir `controle/ALLUMAGES-38.md`). Les audits du passé : `travail/M4/AUDIT-TRAIN1-37.md`, `AUDIT-ORDRES-M4.md`, `TOUT-NON-FAIT.md`, `OUBLIS-PAR-CONTENU.md`, `DECOUPE-M4-SYNTHESE.md`, et côté M3/M5 `travail/M3/AUDIT-*.md`, `travail/M5/RESULTAT-AUDIT.md`, `FINI-NON-INTEGRE.md`.
- Le 14.11 à 08:55Z, le propriétaire a VALIDÉ le programme **trains 39 → 43** (`plan/PLAN-DE-TRAVAIL.md` + `Plan-de-travail-trains-39-43.pdf`). Les plans par domaine : PLAN-1-PAIE, PLAN-2-DROITS-SERVEUR, PLAN-3-PLAN-MA-LN, PLAN-4-GF-SMART-PROJEKT-METIER, PLAN-5* (rattrapages). Le registre ligne par ligne : `plan/registre/TRAIN-39..43.txt`.
- Organisation : M3, M4 et M5 coordonnent chacun leurs fenêtres. À 10:56Z, assemblage parallèle (ASM-40, ASM-41-42). À 14:18Z, le propriétaire a dit à M4 : « tu tranches selon ta recommandation ». C'est maintenant le rôle de modérateur.
- Incidents marquants (tous dans `controle/ECARTS.md` et `controle/ANTI-RECIDIVE.md`) :
  - 8 items du 42 oubliés dans la reprise M3 → M5 (reprise faite depuis les têtes de branches au lieu du registre) → la règle COUVERTURE DU REGISTRE est née.
  - Noms de personnes dans le dépôt → règle dure, corrections EN AVANT seulement.
  - Build « gel » de nav37 qui contenait le 40.
  - Fixture de preuve changée dans un item de pose (02e54cf5e4).

---------------------------------------------------------------------------------------------------
## 3. INDEX DU BUS (tout ce qu'il faut lire)

**Décisions et règles**
- `travail/M4/plan/DECISIONS-PROPRIETAIRE.md` : il PRIME sur tout. Chaque décision est horodatée.
- `travail/M4/TRANSFERT/PROMPT-M6.md` : le rôle de M6 et les règles dures, mot pour mot.
- `travail/M4/fen/commun.txt` : les règles communes des fenêtres, avec toute l'anti-récidive (E42…E73, siPose, reprise/couverture).
- `travail/M4/controle/REGLE-TRAINS.md`, `plan/ZERO-ERREUR.md`, `controle/ANTI-RECIDIVE.md`, `plan/CONSIGNE-PLAN.md`, `plan/ORGANISATION-PARALLELE.md`.

**Plan**
- `plan/PLAN-DE-TRAVAIL.md`, `plan/PLAN-1..5*.md`.
- `plan/registre/TRAIN-39..43.txt` : chaque ligne = item | description | train | couloir | clé AUS. Des corrections datées sont en fin de fichier.
- `plan/TROUS.md` : ce qui est hors programme, après 43. `plan/REPRISE-M3-PAR-M5.md`.

**Fenêtres**
- `travail/M4/FENETRES.md` : couloirs et items de chaque fenêtre.
- `travail/M4/fen/<COULOIR>.txt` : les briefs (A11Y-TUTO, ASM-40, ASM-41-42, DATENCENTER, DIAG, HORS-LIGNE, PERF, RAPPELS, SOCLE-RESEAU, VERLAUF). A.mig, a2-droits et nav37 n'ont pas de fichier fen/ : leur rôle est dans FENETRES.md et dans leur reprise.
- `travail/M4/TRANSFERT/reprise/<FENÊTRE>.md` : l'état écrit par chaque fenêtre au transfert. CTRL.md est la copie de `controle/REPRISE-CTRL.md`.
- `travail/M4/TRANSFERT/BRANCHES.txt` : toutes les branches m4/*, m5/*, m3/*, coord/* avec sha et date, au moment du transfert.

**Contrôle (CTRL)**
- `controle/SUIVI.md` : journal de CTRL, tout est vérifié par commande.
- `controle/COUVERTURE-40-42.md` : chaque ligne du registre avec porteur, état et activité.
- `controle/PORTEURS-40-43.md` : un fichier = un écrivain.
- `controle/VERROU-ALLUMAGE.md` : un seul geste staging/prod à la fois.
- `controle/ALLUMAGES-38.md`, `controle/ALLUMAGES-43.md`, `controle/GEL39-ROUGES.md`, `controle/QUARTS-39.md`, `controle/JETONS-ETAT.md`, `controle/ECARTS.md`.

**Assemblage**
- `travail/M4/lignes/T39..T42/<item>.txt` : les remplacements de lignes dans les fichiers à jeton (App.jsx, styles.js, roles.js, backup.js). On remplace, on n'insère jamais.
- `travail/M4/JETONS.md` (ordre), `travail/M4/ORDRE-SQL-40-41-42.md` (ordre des migrations), `travail/NUMEROS.md` (registre des numéros de migration : un numéro s'inscrit AVANT le commit).
- `travail/M4/AKTIONEN-DEMANDES.md` : les libellés de `src/modules/verlauf/aktionen.js`. Écrivain unique : VERLAUF.
- `travail/M4/pose/LISTE-39.txt` : les 10 migrations à poser en prod pour le 39.

**Synchro**
- `travail/M4/SYNC-COORD.md` : le journal des synchros de M4, toutes les 10 min. M6 écrit la suite dans `travail/M6/SYNC.md`.
- `inbox/<destinataire>/` : les messages du bus. `acks/` : les accusés.

**Côté M3 / M5**
- `travail/M3/fermes/40-18dd8c5534.md` (ferme 40, filtre navigateur E66 v3, NAVIGATEUR-18dd8c5534.txt = 172 fichiers).
- `travail/M3/allumage-43/` (dossiers à blanc, RESERVATIONS.md, LISTE-G-*).
- `travail/M3/couverture/{plan-a,app37,lnp3}.md` (passe 3).
- `travail/M3/P107-GESTE-KW47.md`.
- `travail/M5/*` ; `travail/M4.perf/` (H10 : correctifs et chiffres du kit).

---------------------------------------------------------------------------------------------------
## 4. PROCÉDURES (comment M4 faisait ; M6 refait pareil)

Variables : `S=<scratchpad>` ; worktrees git séparés, un par usage (bus, gel, pose, contrôle).

- **Bus** : `export BUS_DIR=$S/bus` ; `node outils/bus.mjs lire --moi M6` ; `ecrire --de M6 --a X --type T --lot L --prio P --sujet "…" --corps fichier` ; `ack --moi M6 --id <id> --note …`. **Commit AVANT ecrire**, sinon le rebase de l'outil échoue. Identité : `git -c user.name=M6 -c user.email=m6@bus commit`. Push : `for i in 1..6; git pull -q --rebase origin coord/bus-1111 && git push -q origin HEAD:coord/bus-1111 && break; sleep 3`. Vérifier ensuite sur origin.
- **Lecture SQL prod/staging** (M6 seul dans son compte) : `node scripts/v10/balayage/sql-mondes.mjs production|staging "<select>"`, depuis un worktree de la prod de référence. Lecture seule. Jamais de DELETE.
- **Erreurs prod** : `REPO=<worktree> node <bus>/outils/m4/err24.mjs production 0.6`. Les lignes « info | Hook ran successfully » ne sont pas des erreurs. Un « permission denied for table app_config » isolé, suivi d'un 200 dans la même seconde, est un 401 au démarrage d'une session (vu à 16:38:07Z, passager).
- **Pose de migrations** : `REPO=<worktree du gel> LOGS=<dossier> bash <bus>/outils/m4/poser.sh <staging|production> <liste.txt>`. Il utilise `scripts/v10/balayage/migration-anwenden.mjs <monde> <fichier> --anwenden` et s'arrête au premier code non nul. Staging d'abord. Après la pose : relire `supabase_migrations.schema_migrations` et comparer à NUMEROS (règle de l'oubli du 38).
- **Front** : dans le worktree du gel, `npm run deploy:staging` (build + `scripts/deploy-guard.mjs staging` + wrangler + deploy-zeuge), puis `npm run deploy` (garde produktion). Contrôle : `curl https://josan-cockpit.de`, avec le nom de l'index attendu.
- **Bancs** : `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION TZ=Europe/Berlin npx vitest run <fichiers>`. Les bancs navigateur (filtre E66 v3) sont écartés et rendus à nav37.
- **Gel d'un train** :
  1. candidat figé par CTRL, ferme verte (0 rouge neuf, rouges connus déclarés) ;
  2. branche `m4/trainNN-gel-1114` ;
  3. derniers commits = documents engendrés, une fois : echtzeitKarte.js, v10.loi WORTLAUT, JOUBAR-TABELLE.json au 42 (par le coordinateur), kontrollen (par DIAG, ordre : fiches → jours → LESEPLAN/gate-sweep) ;
  4. liste des migrations à poser ;
  5. staging (pose + deploy:staging) ;
  6. contrôle visuel nav37 sur le BON arbre (rev-parse et hash de l'index écrits) ;
  7. verrou CTRL + FEU M4 → prod ;
  8. erreurs → rendre le verrou ;
  9. allumages un par un, chacun avec son verrou, CSS, staging puis prod.
- **Allumage** = UPDATE app_config (read_from) : il exige une phrase claire du propriétaire. Pour les allumages PRÉVUS du 38 et du 43, elle existe déjà (DECISIONS-PROPRIETAIRE l.68). Attention aux valeurs : pas toujours « an » (parfois « ein », un nombre, ou une clé inversée) ; voir l'en-tête des dossiers du 43.

---------------------------------------------------------------------------------------------------
## 5. ÉTAT DES TRAINS AU TRANSFERT (shas vérifiés à 17:25Z)

### Train 39 — gel FIGÉ `m4/train39-gel-1114` @fe28c08b14
- Staging POSÉ le 14.11, de 15:14:39 à 15:15:19Z : les 10 migrations de `pose/LISTE-39.txt`, toutes rc=0, registre staging complet. 030100 est dans le gel mais reste HORS prod.
- Front staging déployé (index-B38gCppZ.js attendu en prod).
- **PROD PAS FAITE.** Bloquant : la condition 1 de CTRL (0 défaut visuel). nav37 rejoue toutes ses captures sur fe28c08b14 SEUL. Son premier build « gel » était le candidat 40 (52a0ddf0a8) : l'écart de 8 px à 1440 venait de J3 (40). Rejeu clair = 0 défaut (1440 identique à l'octet ; 390 : 39 px de la cloche animée). **Reste le SOMBRE.** Ensuite : verrou CTRL → FEU M4 → poser.sh production LISTE-39 → relire le registre (seule 030100 absente) → `npm run deploy` (index-B38gCppZ.js) → err24 → rendre le verrou → allumages 38 un par un (ALLUMAGES-38.md : n°1, n°5 + `app_state_datei_waisen_berechnen()` tout de suite, n°6, n°7, n°8, notiz) → lecture seule du résidu mn8 (TROUS, compter seulement) → informer le propriétaire.
- Rouges connus du gel 39, non bloquants, à régénérer au gel 40 :
  - kontrollen ① ;
  - v10.loi ③c ;
  - w2-datenschicht ;
  - ecran-leseplan ④ (1397 ≠ 1402, document engendré, aucun lecteur dans l'app ; premier écart 88723899cf) ;
  - leser-anker-uebertragen, profil-tage (DIAG dit s'ils sont engendrés) ;
  - JOUBAR (document du coordinateur, régénéré au 42).
- MaHeute « Diese Woche » au lieu de « Ab morgen » : VOULU (P05 ba-01-ma, f6a1e7f0f3).

### Train 40 — candidat `m4/train40-cand-v2-1114` @ea65521fc4 (accepté par CTRL)
- Contient D5 (1761c31333 + jumelle SQL 432951 + NACH_32 c14785d306) et P18 fermé (n462 ⑧ @f92a1f1d33, e1-maplan (a') : fixture remise au caractère à celle du gel + rueck).
- Ferme sur 18dd8c5534 (8197 fichiers, 17 paquets) : M3 a fait 17 → 5. ASM-40 fait le n°4 (498 fichiers, E66 v3, env -u), puis 3 (fait, 0 neuf), 2 et 1. 8 rouges « à classer » chez ASM-40.
- À greffer / en cours au 40 :
  - VERLAUF k1676 ② (libellés problem_* + nachweis_entfernt + kasten_neu_zugeordnet ; l.789 = remplacement pur identique au 41) ;
  - A.mig ACTE 433300 @cd2bb8cdb9 (avec la greffe 428600) après la ferme 4 ;
  - isolation t17 ;
  - sonder.vollzugriff a2-droits 8c50aedc34 (relu OUI par CTRL) ;
  - setPaket ×4 (M5 a3-sql, voulu ou en trop) ;
  - P12 (M5 paie, ABSENT : fonction pure + banc ; l'appel App.jsx au 41) ;
  - P31 (A11Y-TUTO, sonde 15 fils × 390/820/1440) ;
  - lot4-dispo (flaky, doit être vert à la ferme).
- J3 (fil d'Ariane 17,8 → 24 px à la souris) : VOULU.

### Train 41 — candidat `m4/train41-cand-v2-1114` @de9ab99c9b (en mouvement chez ASM-41-42)
- ba04 posé (ba04-8 VERT ; OK paie de M5). P76 (m3/t41c-ln-a-1114 @b01d6cb89d), P52(1), 40 @d98b227071 fusionné, épingles A11Y, GfReiter 349bcba8d0, GF-11 reparatur_freigeben, gs0-d2 en forme de rôle, befunde 46, ladewache.
- **Verrous du gel 41** :
  1. La fiche FAKTEN rechnungRepository.zuruecksetzen : 4a6fe76925 REFUSÉE (elle mettait des NOMS à la place des rôles). M5.allumage la refait sur la tête du 41 : rôles gardés, seule la ligne + le recalage. C'est la dernière fiche du générateur kontrollen (g-reihe, erinnern ×2, kontrollen, liens).
  2. Puis DIAG : bloc grund uk + banc b5, gs0-d2-une-annotation ④ 305/303, A5 (2 mots retirés dans drehbuch 2026-11-30.v3.json, commentaire daté), régénérations.
  3. Corrections M5 au 41 :
     - woche-ersetzen-tabellen.mjs (sauvegardes de prod hors du dépôt + garde eventlog) ;
     - audit-schirm-rendu (C8 ukKandidatenAus ; C3b ligne VIDE_PAR_DESSEIN) ;
     - ancre durchfuehrung.krank-df-zuruecknehmen posée + K7 (a2-ma) ;
     - P48 / P39 / P38 / P37 / P44 (plan-b repris par allumage) ;
     - J1 MaPlan (a2-ma).
  4. Empfänger (6 rouges) : sandkasten.mjs écarte et NOMME ce qui n'est pas un avis (RAPPELS, relecture DIAG).
  5. VERLAUF n°3 : stundenzettelRegel.js:365, champ « andereFunktionen » écrit par personne (9e8c3547dc, couloir lm2 repris par M5) → M5 tranche (producteur ou garde retirée). VERLAUF n°4 : t40-regel-graph-rein, 3 chemins vers backendFlag (fz02Schalter.js 55de415555 ; schichtFahrtNachtrag.js 674f850c85 ; zfMineurs.js 7e6cdbe0b0) → lire via schalterKarte.schalterAn (lecteur pur), comme P76.
  6. Couverture passe 3 : des branches livrées ne sont PAS au candidat : C-LN-a m5/t41-ln-a-1114-r (P74, P75, P40 ln), m3/t41-ma-a-1114 (P41 = P3 P56, P42 = P3 P55, repris par M5 s-noms37), P33 m5/t41-LE-a-1114-r @f18fc3631e. Tout RENDU repris par M5 doit être dans le plan de pose d'ASM-41-42.
- reparatur/sakra : ln.sakra_aendern au catalogue va au 42 (avec 433490).

### Train 42 — candidat `m4/train42-cand-v2-1114` @f4202bd99b ; SQL `m4/t42-sql-v2-1114` @89d92b94da (20 migrations, P49 v4 aux quatre yeux)
- FEU SQL 42 donné à 16:03Z, avec 5 conditions :
  1. la part client d'E4 entre avec 433680 ;
  2. l'ordre d'ORDRE-SQL ;
  3. l'ETAT recomposé, 0 doublon, t12 vert ;
  4. c-eventlog à 109, chaque déclencheur nommé ;
  5. les rejeux w4/k26/p49/rueckzahlung/E3/E4/A16/A22/t12/manifest.
  Il s'applique APRÈS la recascade 40 → 41 → 42.
- Entrent aussi au SQL 42 :
  - P94 serveur 433490 (@e8a19d20de, contrôlé) ;
  - H10 433760 (inventaire seul, table archiv.kv_familien_befunde, 0 DELETE/DROP/GRANT ; pas de pg_stat_reset) ;
  - GF-05 433790 ;
  - 433740 (client P101 entré par recomposition).
- COLLISION 433310 RÉGLÉE (DECISIONS 17:25Z) : A16 = 433610 ; 433310 reste à b5_urlaubkuerzung_entscheidung (B5). Plus rien à trancher.
- Client 42 :
  - P90 (m3/t42b-plan-b-1114, 91cbddfd2c..b69b707d67 + ligne l.7237 ; m-a = ré-ancrage explicite de tour10 puis ligne 3050) ;
  - P94 client : corrigé @608dcaaa49 (kein_recht) ; la part CATALOGUE passe à a2-droits (inbox 172816Z-w96b). L'ancien @a13287cd65 est périmé ;
  - P91 déjà tenu ; P93 couvert par W6 ;
  - A9 @c7c8fe7fa4 ; VW-15 @339dcf53d7 (quatre yeux en cours) ; VW-16 déjà en prod ;
  - ETAT-CIBLE 42 @3ac217a3ca ; P54 b (M5) ;
  - A18 = P52(2) chez VERLAUF (ef40cd176c, (A) dateien OU destinataire) ;
  - B14 : voir §11 (masque client au 41 sous VW-04 par a2-droits ; serveur = preuve « couvert par 20261106120500 », banc A.mig @68a748a8e6, pas de migration) ;
  - H10 C-1..C-5 (PERF).
- Couverture passe 3 (lnp3) : 19 ABSENTS dans la 1re moitié, surtout des migrations 4333xx/4334xx ; la 2e moitié est en cours.

### Train 43 — allumages
- Dossiers à blanc par M3 (`travail/M3/allumage-43/`). Le registre 43 est corrigé (fin de TRAIN-43.txt : n°28, n°29, P66 = allumage de P40, GF-29 en V, clés inexistantes, ln:unterschrift_server inversée, smart.kein_modell = retrait, PN-13 attend le 40 en prod, doublons).
- Conditions écrites :
  - n°55 après le client 433740 en prod ;
  - P64 : banc des 2 clés nachweis_* @588dd9e08f ;
  - n°18 P109 : ligne supabase.js au 41 @7b3ddd1fdf, allumer après la prod du 41 ;
  - n°19 P110 après mae:client (fiche @123125dc79).
- À dire au propriétaire au moment des gestes : P117 retire un geste ; P118 (Storniert = salaire 0) en dernier.

---------------------------------------------------------------------------------------------------
## 6. POINTS OUVERTS (à la minute du transfert)

1. nav37 : le SOMBRE est à 0 défaut depuis 17:26Z. Restent les 60 captures du gel à 1440 et 2 captures de la cloche à 390 ; puis « VERROU prêt » de CTRL, feu M4, pose prod 39.
2. M5 : la fiche zuruecksetzen sans noms, qui tient le gel 41.
3. VW-15 (M5) : DÉCIDÉ par M4 à 17:25Z. L'interrupteur reste tel quel (AUS = aujourd'hui). Sous EIN, la sauvegarde de la Verwaltung NE purge PLUS les taux : c'est le but de VW-15. La clause du banc agenten-rollen-lohnsaetze-am-netz reçoit une branche EIN qui l'affirme ; à AUS, elle reste telle quelle. On ne refuse pas le geste. La purge du vieux blob côté données → TROUS (décision du propriétaire, lecture de la prod d'abord).
4. (réglé) Collision 433310 : A16 = 433610, voir DECISIONS 17:25Z.
5. Couverture : chaque ABSENT reçoit un porteur dans le même train (passes 3 de M3, A11Y). Chaque « LIVRÉ non posé » va dans le plan de pose de l'ASM.
6. 15.11 après 01:30Z : premier passage du cron sicherung-taeglich (posé le 14.11 vers 04:03Z) + une photo « taeglich » dans public.sicherungen.
7. P1 P51 (= P107) : « P0 » sur les 2 Kästen Main KORIDOR de la KW47. C'est un geste humain dans l'app (Einsatzleitung, GF ou Admin), demandé au propriétaire. M4 vérifie en lecture après (DECISIONS l.271).
8. Les 172 bancs navigateur écartés de la ferme 40 → nav37, sous borne, par module ; CTRL compte.
9. TROUS ajoutés aujourd'hui : PURGE-NOMS (haute), I0-86-GESTES, SWEEP-WRITER-PUR, STYLES-PURES, A11Y-P87-SYNCHRONE, R1-KRANK-DIREKT, KRAFTSTOFF-SANS-SOURCE-OUTIL, A11Y-TABBAR, H9-CORRECTIFS, AB-122-TANKBELEG, CITATIONS-ANCIENNES, MN8-RÉSIDU.
10. Couloirs du 42 sans fenêtre : LIGNES (E3, E4, E5), FEHLER (I1, I2, I4), BANCS (A23, A24). M6 peut ouvrir des fenêtres pour eux (le plafond est levé).

---------------------------------------------------------------------------------------------------
## 7. ORDRE DE REPRISE DES FENÊTRES
CTRL → ASM-41-42 → ASM-40 → A.mig → DIAG → a2-droits → VERLAUF → nav37 → A11Y-TUTO → SOCLE-RESEAU → PERF → RAPPELS → DATENCENTER → HORS-LIGNE.
- Prompt de chaque fenêtre neuve = son brief (fen/<COULOIR>.txt ou FENETRES.md) + fen/commun.txt + sa reprise (TRANSFERT/reprise/<FENÊTRE>.md) + le dossier : ce LISEZMOI, sections 4 à 6.
- La fenêtre neuve répond « ACCUSÉ <FENÊTRE> », avec ses branches@sha comparées aux têtes d'ORIGIN au moment de l'ACCUSÉ (les anciennes fenêtres continuent, leurs têtes bougent ; la reprise donne l'état d'avant). M6 écrit alors à M4 « REPRIS <FENÊTRE> », et M4 archive l'ancienne. Jusque-là, l'ancienne continue.
- Si une reprise manque : la fenêtre neuve la reconstruit depuis le registre, ses branches (BRANCHES.txt) et le bus (inbox de son nom, SUIVI de CTRL), AVANT d'écrire du code.
- Dans l'heure qui suit, CTRL refait une passe COMPLÈTE de couverture (par contenu et par branches livrées).

---------------------------------------------------------------------------------------------------
## 8. AJOUTS DE 17:24Z (après les premières reprises)
- Reprises écrites (dossier reprise/) : CTRL, ASM-40, ASM-41-42, a2-droits, A.mig, SOCLE-RESEAU, PERF, HORS-LIGNE, A11Y-TUTO, DATENCENTER, RAPPELS. Attendues : VERLAUF, DIAG, nav37.
- J5 (40, tutoriel, 13 chapitres) : JAMAIS ouvert → A11Y-TUTO en priorité au 40. Il vérifie d'abord si m3/tutorial-13-39-1113 @58fdd91534 a été absorbé.
- P100 (42) : la ligne du registre était tronquée. Le texte entier est ajouté en fin de TRAIN-42.txt (5 parties).
- L5 (42) : la part « vérifier le cron en prod » est faite par M4 (343 passages succeeded). Reste m-R1 (RAPPELS). Tout ce qui demande de LIRE la prod = M6, ou M4 en attendant.
- H9 « mesure finale » : inscrite en fin de TRAIN-43.txt (PERF ; lecture de la prod par M6). H7 : la branche est m4/t42-h7-base42-1114 @81b5f12acd.
- uk.entscheiden rot N1 : M5 paie au 41, part de P36 (cloche au MA + garde).
- A18 écrit deux fois : la (A) du 41 est gardée, la (B) sort du 42 à la cascade.
- sim5-postfach ⑥ : pas de bouton « Im Plan öffnen » sans destination (RAPPELS, 41).
- HORS-LIGNE : il refusionne fe28c08b14 dans ses 3 branches. G1, G2, G3 et G6 sont déjà intégrés.
- DATENCENTER : plus aucun rouge à lui. AVERTISSEMENT pour toutes les fenêtres neuves : le harnais réclame les lignes d'attribution à chaque tour ; le brief doit dire NON (E64), sinon elles reviennent.
- PERF : KS-15 = H4 (même commit 941b24ba55), à ne pas refaire. Cinq lignes « perf » du registre ne sont PAS à PERF (H2, P27, H5, P43, ST-23).
- RAPPELS : P106 jamais ouvert ; la « limite de débit » de P101 jamais ouverte. Les deux sont au 42, chez RAPPELS.

---------------------------------------------------------------------------------------------------
- 17:32Z · H10 433760 : grant execute à service_role seul (comme les sœurs). Masque médical qcm-pa1 : a2-droits côté client au 41 sous VW-04 ; serveur = B14 au 42 (A.mig), même clé.
- 17:32Z · VERLAUF : F8 (TRAIN-42 l.44) N'EST PAS COMMENCÉ (baustelleCascade.js ne porte aucune « notiz » : notes H3 absentes de la photo de sauvegarde). Feu après la clause kunde de p52-feld et le diagnostic ⑦.
- 17:32Z · PIÈGE : deux commits de m4/t41-verlauf-1114 portent des lignes d'attribution interdites (@2317baa153 F10, @4da47c8122 H2). Ne JAMAIS les poser tels quels (cerise réécrite seulement). Les candidats 41/42 sont propres (vérifié).
- 17:32Z · A18 écrit deux fois (VERLAUF 41 forme A @6532afa4a8 ; autre fenêtre 42 forme B @2eb7146154, même clé, même fiche) : décidé 17:24Z, la (A) du 41 est gardée, la (B) et son import sortent du 42.
- 17:32Z · DIAG : AUCUNE trace de « B9 » dans le dépôt ; ne pas la compléter de mémoire. K2/K3 clos (trains 23/24). Le tableau des 101 recalages vivait dans le scratchpad de l'ancienne DIAG : la fenêtre qui reprend le RECONSTRUIT avec outils recalage-par-motif.mjs sur la tête du moment (voir reprise/DIAG.md §3 et §7). DIAG mesure « au 41 » par égalité d'OBJET git, pas par --contains (les poses sont des cerises).

## 9. COMPLÉMENTS D'INDEX ET D'OUTILS (17:26Z)
**Textes fondateurs (racine du bus)**
- PROTOCOLE.md (comment les comptes coopèrent : coordinateurs, sous-coordinateurs, relève automatique) ; PLAN-1111.md ; AGENTS-1111.md.
- passation/A/ : la passation précédente du compte A. HISTORIQUE.md, REGLES.md (les règles mot pour mot, dont les 3 conditions des bancs navigateur), PROCEDURES.md (bancs navigateur, poses, prod), DECISIONS.md, SUIVI-PROD.md, ETAT-FINAL-1200Z.md, outils/.
- onboarding/ : PROMPT-CHEF.md, PROMPT-FENETRE.md, PROMPT-SOUS-COORDINATEUR.md (modèles de prompts pour créer une fenêtre) ; regles/TOUR-10MIN.md (la tournée de 10 min).
- Modèle des sessions : claude-opus-5-5 pour le sensible (paie, droits, SQL, prod), claude-opus-5 sinon (REGLES.md). En cas de doute, opus-5-5.

**Outils de M4, tous sur le bus dans outils/m4/**
- err24.mjs : les erreurs de la prod/du staging sur N heures, regroupées.
- poser.sh : la pose d'une liste de migrations ; il s'arrête au premier code non nul.
- rest.mjs, anon-profiles.mjs, sondes.py : sondes REST et profils, lecture seule.
- logs-app_config.mjs (NEUF) : les logs API autour de app_config ; il sert à attribuer un « permission denied » (401 passager ou vrai défaut).
- kit-lecture-sql.mjs (NEUF) : il joue un fichier .sql de SELECT une requête à la fois par sql-mondes, en lecture seule (ainsi le kit H10). Usage : REPO=<worktree> node kit-lecture-sql.mjs <monde> <fichiers.sql…>.

**Journaux de pose** : travail/M4/pose/logs/pose-production/ et pose-staging/ (un .log par migration, avec l'état relu après la pose), et avant/après du 38. Pour savoir QUAND une migration est entrée en prod (exemple : t18 sicherung, posée le 14.11 vers 04:03Z), regarde la date du .log.

**Après le transfert**
- M4 garde son tour de 10 min (scheduled task) : bus, décisions, feu prod. M6 crée le sien.
- Les messages pour M4 restent dans inbox/M4. M6 lit inbox/M6, et il lit aussi une fois inbox/M4 depuis 15:00Z pour le contexte (sans acquitter à la place de M4).
- Le témoin kontrollen de M4 (corrections locales, jamais poussées) est remplacé par b036af68fc de DIAG (fichiers de jour identiques, vérifié au gel 39). Rien n'est perdu.

---------------------------------------------------------------------------------------------------
## 10. HISTORIQUES (Verlauf) — ordre du propriétaire, 17:30Z
- travail/M4/TRANSFERT/verlauf/<FENÊTRE>.md : l'historique NETTOYÉ de chaque session (M4 déjà fait : 2 790 messages, de la 1re seconde jusqu'au transfert, avec les résumés de compaction). Les autres fenêtres le déposent maintenant. CTRL le dépose dans controle/VERLAUF-CTRL.md, et M4 le recopie.
- Il contient : chaque message de l'humain, chaque texte de l'assistant, chaque ENVOI à une autre fenêtre (en entier), et une ligne par appel d'outil.
- Ce qui en est retiré : les sorties brutes des outils (données de prod possibles), les rappels système, les e-mails, les jetons et les noms de personnes repérés à la relecture (règles dures). Pour le détail d'une sortie, refais la commande.
- Outil : outils/m4/verlauf-export.py (python3 -I). Les noms à masquer se passent sur la ligne de commande, jamais dans un fichier.
- M6 et chaque fenêtre neuve LISENT l'historique de la fenêtre qu'ils remplacent AVANT de travailler. Commence par la fin : la dernière heure dit où l'on en était.

## 11. CORRECTIONS DE L'AUDIT INDÉPENDANT (17:42Z) — ce bloc PRIME sur les lignes plus haut
Un audit en lecture seule a relu tout le dossier contre DECISIONS et les boîtes. Voici ce qui manquait ou avait vieilli.

### 11.1 Têtes au 17:38Z (toujours relire origin : elles bougent)
- 40 @21fd57d120 CONFORME (ACTE 433300, ma-schreiben 25/25). Ferme 4 : le groupe C était un effet de l'arbre figé ; sur la tête, fehlendeFakten = 0, 0 rouge neuf. 433000/t17 = artefact du monde du banc (_welt.js) : A.mig corrige le monde du banc (90 fichiers, mesure longue ≤ 2 h autorisée), ACTE refusé.
- 41 @b581e09414 (A5 posé ; kunde + retrait a18 @9602fc82b9 avant).
- 42 @4ed0c1aed5 (poussé et CONFORME depuis @9982329b92 : 1038 migrations, ETAT 189, t12 vert, bancs 140/140, 0 rouge ; 2eb7146154 n'est PAS ancêtre).
- Passe 3 de M3, résultat FINAL : 42 = 36 livrés hors candidat + 27 jamais faits ; 41 = 5 + 16 absents. CTRL donne un porteur à chacun (COUVERTURE passe 6, à faire par M6.CTRL dans l'heure de la reprise).

### 11.2 Items qui n'avaient pas de ligne dans le dossier
- P89 (42) : SQL prêt dans travail/M4/lignes/T42/P89.sql.txt ; A.mig lui donne un numéro APRÈS 20261107138000 et 432940 (NUMEROS d'abord). Source : inbox/M4 172716Z-M3_plan-b.
- P92 (clé AUS neuve) et P98 : livrés sur m3/t42b-plan-b (7913b7eb0d, 54c57c417a), PAS posés → ASM-41-42 les pose au 42. P90 : l'ASM pose la seule ligne 7237 ; les 3 tests m-a en it.skip deviennent « it » (règle siPose).
- P76 (41) : les 3 clés de retrait de geste restent AUS ; avant leur allumage, compter et libérer les LN « gesendet » sans Freigabe (inbox 170220Z-M3_lnp3 ②).
- P71 (41, couloir RAPPELS) : ABSENT du candidat → RAPPELS. B13 (42) jamais fait → porteur à nommer par CTRL.
- UK-05 : allumage APRÈS le 43 avec son geste (DECISIONS l.221) → inscrit dans TROUS.
- H9 : contrôle nav37 sous EIN (maKatalog-*.js doit partir APRÈS la barre d'onglets), DECISIONS l.206 → nav37.
- VW-15 : purge du vieux blob → inscrite dans TROUS (elle ne l'était pas).
- L6 (40) : déploiement de la fonction Edge push-dispatch = geste prod en attente (RAPPELS.md l.20-25). Procédure en 11.4.
- DATENCENTER : 5 interrupteurs à allumer en STAGING (quand M6 le décide, avec CTRL) ; l'ASM prend T42/B10.txt et les têtes t42-b5 @c4f12956eb et t42-b4 @c8d54bd282 (DATENCENTER.md l.123-125).
- H10 à la pose prod du 42 : speicher_befund_markieren, eventlog_kv_tage_archivieren, pose-hygiene.mjs (PERF.md). 433760 : grant service_role seul (DECISIONS 17:32Z).
- ⑦ de porte-rendu.mjs (faux vert muet, 99 sites sur 109 invisibles) : correction 1 par PERF au 41 puis cascade ; correction 2 et la fiche audit:mappe_pdf → TROUS.
- I0-86-GESTES devient I0-94-GESTES (les 8 dehors entrent dans le même trou).
- nav37 : C11 et m4/t42-auth-1114 @86092c80b7 doivent être POUSSÉS avant le « REPRIS nav37 ». Règle générale : aucune fenêtre n'est archivée tant que `git status` n'est pas propre et tout poussé.
- TROUS §6.9 : ajouter ABSCHLUSS-LAUFENDER-MONAT-ALLUMAGE (TROUS.md l.65).

### 11.3 Contradictions réglées (DECISIONS 17:42Z)
- Documents engendrés (echtzeitKarte.js, v10.loi WORTLAUT, JOUBAR au 42) et pose-hygiene.mjs : TRANSFÉRÉS de M4 à M6 (il fait les gels et les poses). ASM-40.md « M4 seul » est périmé.
- P107 (geste humain KW47) : M4 vérifie en lecture après.
- Collision 433310 : réglée (A16 = 433610).
- Masque médical : client au 41 sous VW-04 par a2-droits ; a2-droits.md l.27 (« patch client B14 sur la tête du 42 ») est périmé. B14 serveur = (b') : pas de migration, pas de clé serveur ; ligne NUMEROS « B14 serveur : couvert par 20261106120500 » + banc A.mig @68a748a8e6 (relecture SOCLE-RESEAU). personal.gesundheit_lesen entre au catalogue client (standard = serveur 030000 : master, chefin, verwaltung, teamleiter, einsatzleiter), sous la clé personal:medizin_dokument_maske. Repli client GESUNDHEIT_REPLI reste STRICT (master, chefin, verwaltung).

### 11.4 Procédures qui manquaient
- ALLUMAGE (UPDATE app_config) : même outil que la lecture, `node scripts/v10/balayage/sql-mondes.mjs <staging|production> "<sql>"` (il exécute aussi les UPDATE : c'est la discipline, pas l'outil, qui le borne). La forme exacte est celle des allumages n°2, 3, 4 du 14.11 (travail/M4/controle/ALLUMAGES-38.md l.13-15) : on AJOUTE la clé à la valeur (opérateur `||`), retour arrière = `value - '<clé>'`. Avant ET après : relire la ligne (photos dans travail/M4/pose/logs : avant-38-*.txt, apres-38-production.txt). Staging, err24 staging, puis prod, err24 prod. Jamais de DELETE.
- FONCTION EDGE (L6 push-dispatch) : `npx supabase functions deploy push-dispatch --project-ref <ref du monde>` (refs dans scripts/v10/balayage/sql-mondes.mjs), staging d'abord, feu M4, verrou CTRL, err24 après.
- DOCUMENTS ENGENDRÉS : `node scripts/echtzeit-karte.mjs` (echtzeitKarte.js), `node scripts/wortlaut-registre.mjs` et scripts/v10/loi/ (v10.loi WORTLAUT), `node scripts/v10/lauf4/joubar.mjs` (JOUBAR-TABELLE.json, au 42). Une fois au gel, derniers commits ; le banc du gel doit rester vert après.
- Outils qui ne sont PAS sur le bus et que leur fenêtre doit pousser (sinon reconstruire) : ~/ferme d'ASM-41-42 (envbanc.sh, build.sh, etat_merge.py, appliquer.py, lignes.py) → à pousser sous travail/M4/outils-ferme/ AVANT le REPRIS ; couv.py de CTRL → controle/ ; résultats de la ferme 4 d'ASM-40 → poussés ou remesurés ; captures nav37 → remesurées sur le bon arbre (elles ne se transportent pas). lanceur-sur.sh : passation/M2-vers-M1/outils/.

### 11.5 Nouveau compte : avant la première fenêtre
- GitHub : le compte doit avoir l'accès au dépôt Wilyjames/josan-app avec le droit de pousser (branches m4/*, coord/bus-1111). Sinon : réglages claude.ai → Connecteurs → GitHub, et l'app GitHub Claude sur le dépôt.
- create_session de chaque fenêtre : source = le dépôt josan-app, branche = la tête de son couloir (dans sa reprise), modèle = la table du PROMPT-M6 (§ Modèles). M6 vérifie le modèle de chaque fenêtre ; une fenêtre lancée avec le mauvais modèle est ARCHIVÉE et RECRÉÉE avec le bon (ordre du propriétaire du 14.11, après 17:38Z).
- M5 et M3 écrivent désormais « --a M6 » pour ce qui était aux fenêtres de M4 : M4 le leur dit par le bus (M3 l'a déjà fait).

### 11.6 Historiques (Verlauf) au 17:42Z
- Sur le bus (TRANSFERT/verlauf/) : M4, CTRL, A.mig, a2-droits, SOCLE-RESEAU, HORS-LIGNE, PERF, A11Y-TUTO, nav37, RAPPELS, ASM-41-42.
- REFUSÉS par la garde de permission de LEUR session (publier un historique dans un dépôt), et ils ne l'ont pas contournée : ASM-40 (export local fait, 837 messages, relu) et DATENCENTER (export local fait, 466 messages, relu). Leur REPRISE est écrite et porte la substance. Pour qu'ils entrent au dépôt, il faut la permission du propriétaire DANS ces sessions. Sinon, la fenêtre neuve s'appuie sur la reprise.
- VERLAUF : présent (@f864e32fc9). DIAG : écrit sur sa branche m4/t41-transfert-reprise-diag-1114 @8b2b014d06, recopié sur le bus par DIAG (demandé 17:44Z).
- Outil durci 17:44Z (noms dans les slugs) ; DIAG repasse sa vérification sur tous les historiques.

## 12. PASSATION SANS PERTE — protocole obligatoire avant tout archivage (propriétaire, 14.11 après 17:44Z)
« Avant d'archiver, rassure-toi que toutes les fenêtres là-bas ont toutes les infos, sans perdre une information. M6 doit continuer exactement où M4 s'est arrêté. »
Pour CHAQUE fenêtre X, dans cet ordre, sans sauter d'étape :
1. **PRÊT X** (M6 → M4, bus) : M6.X a accusé (têtes d'origin, modèle conforme à la table, « REPRISE LUE », « VERLAUF LU » ou « verlauf refusé, reprise lue »).
2. **GEL X** (M4 → ancienne X) : l'ancienne ne commence plus rien de neuf ; elle finit ou met en pause proprement le geste en cours.
3. **FINAL X** (ancienne X) : elle pousse TOUT (git status propre, aucune branche locale non poussée, outils locaux sous travail/M4/outils-<X>/ ou controle/), puis AJOUTE à travail/M4/TRANSFERT/reprise/X.md une section « FINAL hh:mmZ » : branches@sha d'origin, le geste en cours et son point exact d'arrêt, la prochaine étape, les messages reçus non encore traités, ce qu'elle attend de qui. Elle répond à M4 « FINAL X @<sha du bus> ».
4. **ACCUSÉ FINAL X** (M6.X → M6) : elle relit la section FINAL ; ses têtes = celles du FINAL ; elle redit en une ligne le geste en cours et la prochaine étape.
5. **REPRIS X** (M6 → M4) : il cite le FINAL et l'ACCUSÉ FINAL. À partir de là, M6.X pousse.
6. M4 vérifie en lecture (bus + têtes d'origin), puis SEULEMENT alors archive l'ancienne X.
Ordre : CTRL d'abord (il tient le VERROU 39 : il le passe à M6.CTRL dans son FINAL, ou la prod 39 se fait avant), puis ASM-41-42, ASM-40, et les autres. Une fenêtre à la fois pour les couloirs du chemin critique ; les autres peuvent aller en parallèle.

## 13. M4 À LA MINUTE (ce que M4 avait en vol au transfert, pour que M6 reprenne exactement)
- PROD 39 : attend « VERROU prêt » de CTRL (nav37 : 60 captures 1440 + 2 cloche 390 sur fe28c08b14). Procédure : §4 et le texte du scheduled task M4 (copié ici) : (a) `REPO=<wt-gel39> LOGS=<logs> bash outils/m4/poser.sh production <liste pose39 = travail/M4/pose/logs, 030100 HORS prod>` ; relire le registre prod (seule 030100 absente) ; (b) `npm run deploy` dans le gel 39, curl https://josan-cockpit.de → index-B38gCppZ.js ; (c) err24 production ; (d) rendre le verrou ; (e) allumages 38 un par un (n°1, n°5 + `app_state_datei_waisen_berechnen()` tout de suite, n°6, n°7, n°8, notiz) selon controle/ALLUMAGES-38.md, chacun avec verrou CTRL et contrôle CSS avant, staging puis prod, err24 après ; puis lecture seule du résidu mn8 (compter seulement) ; informer le propriétaire. Qui : M4 si avant « REPRIS CTRL » ; sinon M6 avec le feu écrit de M4.
- 15.11 après 01:30Z : vérifier le premier run de sicherung-taeglich (cron créé par 20261113432690) et la photo « taeglich ».
- P107 / P1 P51 : quand le propriétaire a mis « P0 » sur les 2 Kästen Main KORIDOR de la KW47, M4 vérifie en lecture.
- Routine 10 min de M4 (scheduled task « Synchro coordinateurs ») : M4 la garde pour la modération ; M6 a la sienne (PROMPT-M6 § routine).
- Dernières décisions : DECISIONS-PROPRIETAIRE jusqu'à 17:42Z ; dernière synchro : SYNC-COORD 17:44Z.
- Questions ouvertes au moment du transfert : aucune sans réponse (CTRL 17:43Z : toutes tranchées à 17:42Z).
