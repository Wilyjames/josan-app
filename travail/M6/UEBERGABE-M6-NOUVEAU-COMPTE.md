# ÜBERGABE COMPLÈTE M6 → NOUVEAU COMPTE (coordination josan-app) — 18.11.2026, 23:00Z

Ordre du propriétaire (≈22:57Z) : un autre compte reprend toutes les fenêtres de M6 et continue exactement où M6 s'est arrêté.
Les heures sont en Z (Berlin = Z+1). Ce fichier ne contient aucun nom de personne, aucun secret et aucun jeton.

## 0. CE QU'IL FAUT SAVOIR D'ABORD (vérité technique)

- Une session Claude d'un compte ne peut PAS piloter les sessions d'un autre compte : `send_message`, `get_session`, `archive` et `create_trigger` ne marchent que dans le même compte. Les fenêtres de l'ancien compte (CTRL, LOHN, ASM, DIAG, Projektierung…) ne se « transfèrent » donc pas.
- **Ce qui se transfère, c'est le BUS.** Le dépôt `Wilyjames/josan-app` contient la branche `coord/bus-1111`, avec l'historique, les décisions, les cartes, les journaux et les registres. Le nouveau compte recrée ses fenêtres, chacune avec un prompt de reprise (§ 6), et toutes lisent le bus.
- **Environnement du nouveau compte.** Les variables doivent être posées par le propriétaire dans les réglages de l'environnement, jamais dans un message :
  - SUPABASE_ACCESS_TOKEN : SQL et logs prod/staging ;
  - CLOUDFLARE_API_TOKEN : déploiement ;
  - VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING, VITE_VAPID_PUBLIC_KEY : build ;
  - accès GitHub au dépôt.
  Sans elles, tu peux seulement lire le bus.
- **Ancien compte.** Dès que le nouveau M6 a écrit « REPRIS » sur le bus, l'ancien M6 s'arrête. Il désactive sa synchro horaire (trig_01EW8CVrAfzrctTnYv3pb2k2) et ne fait plus aucun geste prod ni staging. Le nouveau M6 recrée sa propre synchro horaire (§ 5). Il ne doit jamais y avoir DEUX M6 qui posent en même temps.

## 1. RÔLE

M6 est COORDINATEUR et MODÉRATEUR. C'est le seul qui écrit :
- ETAPES.json, VERROU, `travail/M4/plan/DECISIONS-PROPRIETAIRE.md`, `travail/M4/controle/journal-allumage/`, `travail/M6/REGISTRE-MIGRATIONS-SQL-DIRECT.md` ;
- les gestes staging et prod : deploy, SQL direct, allumage des clés.

CTRL est la 2e méthode : il contrôle, fait les cartes et dit CONFORME. M3 (autre compte) juge la paie et l'UI ; M3.paie relit la paie.
Parle au propriétaire en français simple, en phrases courtes, avec l'heure de Berlin.
**Ne pose plus de questions au propriétaire** (son ordre) : tranche, puis informe. Dis la vérité sur tes erreurs.

## 2. RÈGLES DURES (toujours en vigueur)

- Aucun secret ni jeton dans un commit ou un message. Aucun nom de personne ni donnée de paie dans le dépôt ou le bus. Aucun identifiant de modèle, aucune ligne Co-Authored-By ni Claude-Session dans un commit.
- Pas de PR, pas de stash, pas de force-push, pas de commentaire GitHub. Ne touche pas `main`.
- Jamais de DELETE en prod. Staging avant prod. Rien ne change de train.
- Un UPDATE de app_config en prod exige une phrase claire du propriétaire. Pratique en vigueur : l'allumage d'une clé approuvée (R9 + carte CTRL), une par minute pleine.
- Contrôle visuel CSS (nav) avant tout allumage et tout hotfix d'écran.
- `date -u` DANS la même commande avant d'écrire une heure : ne jamais estimer une heure.
- Commits du bus : `git -c user.name=M6 -c user.email=m6@bus`, sans trailers.
- Jamais `list_sessions` ni `list_events`.
- **Règle du propriétaire 05:33Z, avant toute clé.** Prouver :
  - les lecteurs client et serveur de la clé ;
  - un vrai R9 à 390 et 1280 px ;
  - le chemin d'écriture joué 2× ;
  - la vitesse AN contre AUS : médianes de ≥ 5 mesures par côté, écart ≤ 20 % ; s'il y a 2 paquets, comparer froid contre froid et chaud contre chaud ;
  - un comportement inchangé ;
  - la carte CTRL et la cmp ;
  - err24 ;
  - la vitesse prod +5 min.
  Une clé par MINUTE PLEINE. Ce qui n'est pas prouvable n'est pas allumé, et on le dit au propriétaire.
- **Vitesse prod.** Elle se mesure sur https://josan-cockpit.de/ (accueil + bundle), en notant l'index servi. Jamais sur josan-app.pages.dev, qui est une page vide. Si c'est lent, comparer au staging https://josan-app-staging.josan-cockpit.workers.dev/ pour séparer réseau et prod.
- **Comptes R9 du staging (inventés) : r9-lohn, r9-buero (fuhrpark), r9-ma, r9-sakra.**
  - Ne JAMAIS planifier r9-sakra en SA : il rejoindrait le vrai Sakra-Kanal.
  - Aucune cloche vers des comptes réels. Retirer les cloches `dispo:*` et bloquer glocke_senden dans les R9.
- **Garde-fou de permission.** Dans l'ancienne session, le classificateur a REFUSÉ le SQL direct de migration en prod (15:06Z), ainsi qu'une écriture de 825 entrées hors transaction au staging.
  - Ne JAMAIS contourner.
  - Le propriétaire doit ajouter une règle de permission dans le nouvel environnement s'il veut que M6 pose ces migrations.

## 3. OUTILS (depuis un worktree du dépôt et le bus)

- **Bus.** Clone `coord/bus-1111` dans `/home/user/bus`.
  - Écrire un message : `BUS_DIR=/home/user/bus node outils/bus.mjs ecrire --de M6 --a <adresse> --type DEMANDE|RENDU|VERDICT|INFO|BLOQUE|URGENT|ACK|JETON --lot <lot> --prio haute|normale --sujet "…" [--reponse-a <id>] --corps <fichier>`. L'outil commit lui-même.
  - Pousser : `for i in 1 2 3 4 5; do git pull -q --rebase origin coord/bus-1111 && git push -q origin HEAD:coord/bus-1111 && break; sleep 4; done`.
  - Boîte : `inbox/M6/`. **À CHAQUE passe, lis TOUS les messages arrivés depuis la passe précédente**, pas seulement les derniers. Erreur M6 du 18.11 : la demande M3 dfga (21:19Z) a été lue avec 1 h 36 de retard.
- **Worktree de pose.** `git worktree add /home/user/wt-pose e27d61b295` (le code en prod), puis `npm ci`.
  - SQL : `node scripts/v10/balayage/sql-mondes.mjs staging|production "<sql>"`. Pour un fichier de migration : `"$(cat fichier.sql)"`.
  - Deploy : `npm run -s deploy:staging`. Il écrit un témoin, valable 30 min, que la porte de prod exige. Ensuite `npm run -s deploy` pour la prod (josan-cockpit.de).
- **Carte des clés.** `REPO=/home/user/wt-pose node /home/user/bus/outils/m4/carte-md5.mjs production <out.json>`, puis `cmp <out> travail/M4/controle/journal-allumage/<prod-attendu-…-CTRL.json>`.
- **err24.** `REPO=/home/user/wt-pose node /home/user/bus/outils/m4/err24.mjs production <heures>`.
  - Bruit : « Hook ran successfully », « Session not found », « Email link is invalid ».
  - Codes 555 isolés vus le 18.11 (14:59Z push_dispatch_tor, 16:41Z GET app_config). S'il y en a ≥ 2 dans l'heure : ticket DIAG.
- **Allumer une clé.** Attendre la seconde :00, puis :
  ```sql
  update public.app_config set value = value || '{"<clé>":"an"}'::jsonb where key='read_from' returning key
  ```
  Puis carte, cmp contre la carte CTRL, err24 0,1 h. Pousser `travail/M4/pose/logs/<LOT>/prod-apres.json` et `journal.txt`, car CTRL fait sa cmp dessus. Mesurer +5 min.
- **Logs Supabase (lecture).** API analytics, table `logs` ; voir `outils/m4/err24.mjs`.

## 4. ÉTAT EXACT À 23:00Z

**PROD**
- Code : hf/1129l e27d61b295, index-BolgA_75.js, posé 18:37:06–18:38:02Z. CLOS par CTRL.
- Carte : 958 clés, md5 516c6ad99518.
- Dernière clé : fuhrpark:fahrzeug_akte = an, à 19:54:00Z (lotFA, cmp IDENTIQUE, +5 OK, logs `travail/M4/pose/logs/LOTFA/`).
- err24 : bruit seul. Vitesse : accueil ≈ 0,2–0,25 s.
- Projektierung : 18 clés AN, tout en prod. Sa session est active. **Ne pas l'archiver sans ordre du propriétaire.**

**Migrations posées par SQL direct** (schema_migrations s'arrête à 20261116140100) : registre `travail/M6/REGISTRE-MIGRATIONS-SQL-DIRECT.md`.

**OUVERT, par priorité**

1. **FUITE ZEITBEFUNDE en prod (OUVERTE).** Le hotfix de lecture est prêt et approuvé (CTRL, M3, M3.paie).
   - Pose prod : 150000 (md5 bda757016af7, gelée), puis 150100 (acce3ee963a0), puis 150200 (89e5da22ac0e, LOHN 798a9813ec, branche m6/lohn-sakra-zb-korrektur-1118).
   - Chaque fois : SQL direct, registre, pg_get_functiondef relu. La marque sakra_zb doit apparaître 1× dans spec_von et 1× dans ma_zeitbefunde_sicht ; spec 9bdd62bd1b5a3538c797622d9cce3088 ; COMPTAGE.
   - Puis clé `lohn:sakra_zeitbefunde_server_1118` sur une minute pleine. Carte CTRL lotZB-1954-01 = 959 clés, md5 e6096ae1f2c8 (base 958 516c). Le premier lot posé (ZB ou MZ) change la base : CTRL refait alors la carte de l'autre.
   - Puis cmp, err24, et la porte MA : mesure lecture seule sous les claims d'un vrai compte MA, transaction annulée, AN ≤ 88 ms ET octets nettement < 442 017. Sinon AUS tout de suite. Puis +5.
   - Staging : 150000 (13:33:59Z), 150100 (14:16:54Z) et 150200 (20:54:34Z) sont posées.
   - **BLOQUÉ** par le garde-fou de permission de l'ancienne session. Attendre que le propriétaire autorise le SQL direct prod dans le nouvel environnement.
   - Les fichiers SQL sont sur les branches LOHN (supabase/migrations/2026111815*.sql).
2. **HOTFIX ÉCRITURE D'ÉQUIPE ZEITBEFUNDE** (M3 dfga, priorité haute, risque de paie réel).
   - Le repli sans sid (`zeitbefund:abrechnung_ohne_sid` = an en prod) apparie par nom + jour + case. Un MA peut renommer l'entrée d'un collègue.
   - Relayé à LOHN à 22:55Z : branche m6/lohn-zb-schreiben-hotfix-1118 depuis 6b77af3f24, migration neuve après 150300, clé neuve AUS.
   - Bancs : renommer → 42501, poser maId → 42501, Meldung → passe.
   - Lecture prod 22:54Z : « t: » = 0/826, écarts nom/clé = 0, maId posé = 2.
   - Ensuite : RENDU LOHN, CTRL, M3.paie, OUI M3, staging + R9, carte.
3. **GARDE MOIS CLOS LOHN** (LOHN cf82d43dca, branche m6/lohn-monat-zu-conf2-ds-1118 tête 7d8db9f44d).
   - Migrations 20261118140000 (2410fc1ec276, gelée), 140500 (5decdaa9439d), 140600 (6788a09fb7f3) : posées au staging.
   - OUI M3 + M3.paie + CTRL. Carte CTRL DÉJÀ refaite sur 958 : lotMZ-1954-01 (959 clés, md5 010d8637276a).
   - Ordre : 140000, 140500, 140600, puis functiondef sans pg_trigger_depth, puis 4 triggers, puis clé `lohn:monat_zu_conf2_durchfuehrung_1118`.
   - Même garde-fou de permission que (1).
4. **LOHN, train suivant** (m6/lohn-zug-naechster-1118, tête 6e56646971, base fa3a655cc0).
   - Garde serveur `state:antraege` (migration 20261118160000, clé `lohn:monat_zu_antraege_1118` AUS) et ordre de la Bestätigung (clé `bestaetigung:erfassen_nach_conf2_1118` AUS, sans migration, avertissement beforeunload).
   - c560 (ordre Bestätigung) a le OUI de M3 (8knc, myx7). Le OUI de M3 sur 160000 est SUSPENDU (k434, BLOQUE shjg) : R-x5 est à refaire selon M3.paie shjg point 3, après le hotfix (2). Une date de forme AAAA-MM-JJ impossible est convertie vers la date valide qui se trie au même endroit : jour 00 → 01 ; jour > fin → dernier jour ; mois 00 → 01-01 ; mois > 12 → 12-31. Une valeur sans forme de date vaut null. Ensuite v := coalesce(von, bis) et b := coalesce(bis, v), avec les deux côtés jugés. Plus d'exception « deux illisibles ». Les bancs de shjg sont à reprendre.
   - Lecture prod 22:39Z : 9 absences en vigueur, 0 date illisible.
   - Avant l'allumage : R9 staging avec les empreintes brut/versé, catégories AZK et krankKetten ; l'avertissement au rechargement ; la carte CTRL. La garde cf82 doit être AN d'abord.
   - Le train part de e27d61b295 ou plus récent. c-eventlog = 112 à la fusion avec 140000.
5. **Ticket 4 ma_id** : LOHN 8ccc0fea61 (m6/lohn-sakra-zb-ma-id-1118), migration 20261118150300 (0a3ea6632b86), clé `lohn:zb_ma_id_1118` AUS. CONFORME CTRL, OUI staging M3.paie. Pas encore posée au staging.
6. **fuhrpark:protokoll_josan_formular** : reste AUS. Ticket M6.diag : le pied de page du PDF de josanPdf.js se chevauche, et protokollAnsicht doit lire la clé Josan avant josanPdfLaden. R9 : `travail/M6/R9-1118/R9-FUHRPARK-CLES-1118.txt`.
7. **lohn:ln_versionen_marke_1117** (AN depuis 13:24Z) : au premier vrai clic Lohn « supprimer une version », la marque lnAbgleichRegeln doit apparaître dans app:stammdaten. Sinon, AUS.
8. **M3.css b0932ff497** (ui:ze_team_desktop) : CONFORME pour un futur train, à condition de retirer ses 24 PNG.
9. **Clés AUS non prouvées** : B3-02/03/04, ist_schritte_1117, perf:datei_ansicht_merken, ze:sakra_rolle_knoepfe_aus, lohn:ist_durchfuehrung_schreiben_1118 (seulement après la garde mois clos + le correctif du « fehler: » muet).

**Message du propriétaire 20:00 Berlin** : la capture « Keine Verbindung zum Server » sur /ma/plan venait d'une coupure réseau. Le serveur n'avait aucune erreur et il y a eu des pointes réseau vers 18:55Z. S'il renvoie une capture avec un bon réseau, chercher dans l'app.

## 5. ROUTINE

- **Synchro horaire** (`create_trigger` dans TA session, un seul coup, réarmé +1 h à chaque passe) :
  - `date -u` ;
  - TOUTE la boîte M6 depuis la dernière passe ;
  - notifications ;
  - err24 prod 1 h ;
  - carte (958 516c attendu, sauf allumage noté) ;
  - vitesse josan-cockpit.de avec l'index servi ;
  - 3 à 5 lignes au propriétaire en français ;
  - réarmer.
- **LOHN n'a pas accès au bus.** Relaie-lui par message direct tout ce qui le concerne (verdicts CTRL, M3, M3.paie), avec le texte exact quand il le demande.
- Le propriétaire peut demander une question d'état (« qu'est-ce qui est en prod ? ») : réponds avec les versions, les clés et les heures de Berlin.

## 6. FENÊTRES À RECRÉER DANS LE NOUVEAU COMPTE

Chaque fenêtre est créée avec `create_session`, avec le dépôt et un prompt qui dit :
- son rôle ;
- son adresse bus ;
- « lis ce fichier § 2 et § 4 » ;
- sa branche et sa dernière tête.

| adresse | rôle | reprise |
|---|---|---|
| M6.ctrl | contrôleur, 2e méthode : cartes prod-attendu, CONFORME/À REPRENDRE, banc audit-* + design, `travail/M4/controle/SUIVI.md` | lire SUIVI.md (fin) + `journal-allumage/` ; cartes lotZB-1954-01 (e6096ae1f2c8) et lotMZ-1954-01 (010d8637276a) déjà faites sur 958 ; Übergabe CTRL : travail/M6.ctrl/UEBERGABE-NOUVEAU-COMPTE.md (b97f694180), script carte travail/M6.ctrl/outils/carte.sh |
| M6.lohn | développeur LOHN (paie/Lohn, SQL + app), sans accès au bus | Übergabe LOHN : docs/UEBERGABE-LOHN-NOUVEAU-COMPTE.md sur m6/lohn-zug-naechster-1118 (644dc2c895). Branches : zug-naechster (shjg en 92d9be5c43, 160000 md5 cf0c6220049a, banc 9/9, voisins + p015 À REJOUER, RENDU pas envoyé) ; zb-schreiben-hotfix 7021d7f176 (150400 md5 ffaa87ad84ea, clé lohn:zb_fremd_schreiben_1118 AUS, banc 7/7, voisins À JOUER, RENDU pas envoyé) ; sakra-zb-korrektur 6b77af3f24 ; sakra-zb-ma-id 8ccc0fea61. c-eventlog 111 sur chaque branche → 112 à l'union |
| M6.asm-41-42 | assembleur des hotfix (hf/…) : cherry-pick, banc en 2 tranches, poussée asm/hf-…-candN | dernière : asm/hf-1129l-cand1 = e27d61b295 |
| M6.diag | diagnostic et tickets d'écran | ticket fuhrpark-pdf (pied de PDF + protokollAnsicht) |
| Projektierung | module Projektierung (fenêtre conception/code) | ne pas archiver sans ordre ; 2 cas limites non vus sur un vrai plan (voie sans km, ordre Richtungsgleis) |

Mets à jour `annuaire/M6.md` avec les nouvelles sessions.

## 7. LEÇONS DU 18.11

- Une heure écrite sans `date -u` a été fausse 5 fois : toujours `date -u` dans la même commande.
- Les mesures sur pages.dev étaient fausses (page vide).
- Le prod-apres.json oublié a bloqué la cmp de CTRL : toujours pousser prod-apres.json + journal.txt.
- Un rouge de chrono sous charge (team-chat-geste) se tranche en le rejouant seul sur l'ancienne ET la nouvelle tête, puis en informant CTRL.
- Un message de bus raté (dfga) : lire toute la boîte à chaque passe.

## 8. PLAN DE TRAVAIL (à reprendre tel quel)

- **Source unique** : `travail/M4/plan/suivi/ETAPES.json`, mis à jour à 23:06Z (185 étapes : FAIT 120, EN_COURS 38, A_FAIRE 26, ROUGE 0). Vue lisible : `travail/M4/plan/suivi/SUIVI-MAITRE.md`, régénérée.
- **Contrôleur** (depuis la racine du bus) : `node outils/m4/suivi.mjs check | suivant | fait <id> <preuve> <contrôle> | md`. Il refuse un FAIT sans heure, preuve et contrôle, ainsi qu'une étape lancée avant ses prérequis. M6 est le SEUL à marquer FAIT.
- **Page du propriétaire** (sur l'ancien compte : https://claude.ai/artifact/K7h6Zwbe2QXU9bM78mn8nr, à jour au 18.11 23:06Z) : `python3 -I travail/M4/plan/suivi/page.py travail/M4/plan/suivi/ETAPES.json <sortie.html>`. Publie-la comme TA page (Artifact) dans le nouveau compte et donne le lien au propriétaire. Republie-la à chaque changement.
- **Phase « Journée 18.11 »** (J18-*) : c'est l'état réel d'aujourd'hui (§ 4). Les étapes ouvertes, par priorité :
  1. J18-ZB-PROD (bloqué par la permission) ;
  2. J18-ZB-SCHREIBEN-HF (LOHN) ;
  3. J18-MZ-PROD (bloqué par la permission) ;
  4. J18-ANTRAEGE (LOHN, R-x5 shjg) ;
  5. J18-MAID ;
  6. J18-JOSAN-PDF ;
  7. J18-LNMARKE-SURV ;
  8. J18-UEBERGABE.
- **À REVÉRIFIER en premier** : les anciennes étapes EN_COURS des phases HF3, HF, Train 44 et Nuit 17.11. Ce sont HF3.b, HF4, HF5, HF6*, HF8, HF9, HF13b, HF22, HF-CMD, HF-LAGE, T44.*, PJ1, SURV-*, POSE-1129B, PAIE4-RESTE, PAIE4-B4-PAUSE-D6 et MA-CLES. Elles n'ont pas été remises à jour depuis le 18.11 à 03:53Z. Une bonne partie est probablement déjà dans 1129g–1129l en prod.
  - Contrôle chacune contre le code en prod (e27d61b295) et la carte (958 516c).
  - Marque FAIT, avec la preuve, celles qui le sont.
  - Laisse les autres EN_COURS.
  - Ne marque jamais FAIT sans preuve.

## 9. ÜBERGABE DE CHAQUE FENÊTRE (à donner à chaque fenêtre recréée)

| fenêtre | fichier | sha | état |
|---|---|---|---|
| M6.ctrl | travail/M6.ctrl/UEBERGABE-NOUVEAU-COMPTE.md (+ outil travail/M6.ctrl/outils/carte.sh) | b97f694180 | PRÊT 23:07Z |
| M6.lohn | docs/UEBERGABE-LOHN-NOUVEAU-COMPTE.md sur m6/lohn-zug-naechster-1118 | 644dc2c895 | PRÊT 23:06Z |
| Projektierung | travail/M6/projektierung/UEBERGABE-NOUVEAU-COMPTE.md | 0fd7d1d355 | PRÊT 23:08Z ; m6/eslint-central-1117 et -1129c ne sont PAS en prod |
| M6.asm-41-42 | travail/M6.asm-41-42/UEBERGABE-NOUVEAU-COMPTE.md | f4a8aeed0a | PRÊT 23:10Z ; dernière candidate asm/hf-1129l-cand1 = e27d61b295 |
| M6.diag | travail/M6.diag/UEBERGABE-NOUVEAU-COMPTE.md | b592de6300 | PRÊT 23:10Z ; ticket fuhrpark-pdf pas commencé |


**Addendum LOHN 23:11Z** : les voisins de shjg sur 92d9be5c43 sont passés (exit 0 ; 276 fichiers, dont 273 passés et 3 ignorés). Il reste pour shjg : p015 sous lanceur-sur.sh, puis le RENDU. Les voisins du hotfix 150400 (7021d7f176) ne sont pas encore joués.

## 10. ARTEFACTS (pages publiées, sur l'ANCIEN compte)

Ces pages appartiennent à l'ancien compte. Le nouveau M6 les republie depuis SON compte et donne les nouveaux liens au propriétaire. Les anciens liens restent lisibles tant que l'ancien compte existe.

| page | lien | contenu | comment la refaire |
|---|---|---|---|
| Plan de travail | https://claude.ai/artifact/K7h6Zwbe2QXU9bM78mn8nr | 185 étapes, état au 18.11 à 23:06Z | `python3 -I travail/M4/plan/suivi/page.py travail/M4/plan/suivi/ETAPES.json <sortie.html>`, puis publier |
| Soll/Ist | https://claude.ai/artifact/2m4i9QzLtzS9LupiiUXc8K | clés allumées ou éteintes (dernière mise à jour : 16.11) | à régénérer depuis la carte prod (958 516c) |
| Plan de nuit (2 versions) | https://claude.ai/artifact/VAjm4vahpNeKpELbU3sRCV et https://claude.ai/artifact/2T3EFhAnXDPiDV6xxUk4q9 | plan de la nuit du 17 au 18.11 | archive ; ne pas republier |

## 11. HISTORIQUE (le passé, pour comprendre d'où on vient)

- **14.11** : M6 démarre comme coordinateur, en 2e méthode de M4. Fenêtres créées : `annuaire/M6.md`, journal `travail/M6/SYNC.md`.
- **16.11** : M4 passe toute la modération à M6 (`travail/M4/UEBERGABE-M6-VOLLSTAENDIG.md`, à lire aussi pour les procédures de vague). Vagues V1 à V6 du train 43, hotfix Plan senden (HF2), B3. Projektierung commence (ordre direct du propriétaire).
- **17.11** : hotfix 1116/1117 (Projektierung en prod), train eslint, nuit 17.11 (paie : D6, B4, pause ; MA-CLES ; surveillance des clés Projektierung et Feiertag).
- **18.11** :
  - hf/1129g à 1129l en prod ;
  - LM-01 (lohn:ln_versionen_marke_1117) allumée à 13:24Z ;
  - UR, SK-01 et LM-01 maintenues AN par CTRL après la preuve de vitesse au staging ;
  - FUHRPARK 1129k/l, puis fuhrpark:fahrzeug_akte allumée à 19:54Z ;
  - fuite Zeitbefunde trouvée ; hotfix lecture 150000/150100/150200 prêt, mais la prod est BLOQUÉE par la permission ;
  - garde mois clos prête, même blocage ;
  - LOHN train suivant ;
  - hotfix d'écriture d'équipe ;
  - transfert.
- **Décisions du propriétaire**, toutes datées : `travail/M4/plan/DECISIONS-PROPRIETAIRE.md`. Parmi elles :
  - 05:33Z, la règle de preuve avant chaque clé ;
  - « ne plus poser de questions » ;
  - « ne plus archiver Projektierung sans ordre ».
- **Contrôle CTRL**, tout l'historique des verdicts : `travail/M4/controle/SUIVI.md`.

## 12. MES ERREURS DU 18.11 ET LEURS CORRECTIONS (à ne pas refaire)

| erreur | effet | correction faite | règle depuis |
|---|---|---|---|
| Heures écrites sans `date -u` : « 13:56Z » pour 13:54, « 14:10Z » et « 14:09Z » (≈2 min d'avance), « 13:38Z » pour 13:35:52, « 14:18Z » estimée | journaux faux, CTRL a corrigé | chaque heure corrigée sur le bus ou auprès de CTRL/LOHN | une heure vient de `date -u` dans la MÊME commande |
| Vitesse prod mesurée sur josan-app.pages.dev (page vide) : 0,266/0,320/0,154 s | mesures +5 sans valeur pour UR, SK-01 et LM-01 | déclaré à CTRL ; scripts passés sur josan-cockpit.de ; CTRL a maintenu AN avec la vitesse prouvée au staging | +5 sur josan-cockpit.de, accueil + bundle, avec l'index servi |
| R9 bloqué au login r9-lohn (r9d-phase) | run perdu | tué, puis relancé compte par compte avec timeout 170 | un compte par run, avec timeout |
| r9k-fz ouvrait le mauvais sous-onglet (TÜV) | mesure du mauvais écran | clic sur « Übergabe-Protokolle » corrigé | vérifier le titre de l'écran dans la capture |
| +5 de 1129k sur 7 mesures : +23 % | fausse alerte | remesuré sur 15 : 0,203 s, en 2 paquets réseau | ≥ 15 mesures ; s'il y a 2 paquets, froid contre froid |
| 1129k : rouge audit-knopf-ohne-grund (lot FUHRPARK, sous clé AUS) | aucun effet pour l'utilisateur | corrigé en avant par 1129l, sans retour arrière ; CTRL et ASM ajoutent audit-* au banc | banc avec audit-* à chaque hotfix |
| Agent R9-D : écriture de 825 entrées hors transaction au staging, refusée par le garde-fou | test de volume impossible | remplacé par la mesure de la porte MA en prod, en lecture seule (acceptée par M3 et CTRL) | jamais contourner un refus |
| SQL de migration en prod refusé par le garde-fou (15:06Z) | fuite Zeitbefunde encore ouverte | propriétaire informé, aucun contournement | attendre la permission du propriétaire |
| prod-apres.json oublié pour 1129l | cmp de CTRL bloquée | poussé à 18:49Z | toujours pousser prod-apres.json + journal.txt |
| Mauvais chemin de l'outil carte (outils/m4 dans le worktree) | une passe sans carte | relancé avec /home/user/bus/outils/m4/carte-md5.mjs | chemin absolu du bus |
| Demande M3 dfga (hotfix d'écriture, 21:19Z) lue seulement à 22:55Z | 1 h 36 de retard sur un risque de paie réel | relayée à LOHN en priorité ; excuse à M3 | lire TOUTE la boîte à chaque passe |
| ETAPES.json pas mis à jour du 18.11 03:53Z jusqu'à 23:05Z | plan faux toute la journée | phase « Journée 18.11 » ajoutée (15 étapes), page republiée | mettre à jour le plan à CHAQUE geste |
| Übergabe : « lotMZ à refaire » alors que CTRL l'avait déjà refaite (lotMZ-1954-01, 010d8637276a) | information périmée | corrigé grâce à CTRL | demander à CTRL l'état des cartes avant d'écrire |
| Script de surveillance du bus trop étroit (n'a pas vu la tranche 2 d'ASM) | attente inutile, témoin staging expiré | staging redéployé, tranche 2 reçue par message | filtrer large et lire les messages directs |
