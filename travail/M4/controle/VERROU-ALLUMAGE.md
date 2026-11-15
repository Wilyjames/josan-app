# VERROU — un seul geste prod/staging à la fois (ZERO-ERREUR § 5, règle E42)

**allumage en cours = HOTFIX LECTURE-SÉRIE STAGING** (posé par M6.CTRL 2026-11-15T01:12:31Z ; m4/hotfix-1114-lecture-serie @505f518d5d ; ordre écrit M4 bkzb/poml : staging puis contrôle ; prod = FEU M4 séparé ; n°7 et n°8 ATTENDENT)

Mode : M4 annonce « staging <clé> » → CTRL vérifie les 3 conditions et pose le verrou → staging, err24, prod, err24 à 2 et 15 min → M4 envoie la preuve → CTRL lève le verrou. Aucun second geste tant que le verrou porte une clé.

| UTC | clé | geste | verrou |
|---|---|---|---|
| 10:47:18Z | app_state.ma_schreiben_nur_regel | prod (dernier geste du jour) | levé |
| 10:49:35Z | app_state.fileindex_dispo_eng | staging éteint | levé |
| 2026-11-14T18:13:25Z | abwesenheit:aenderung_nach_genehmigung (n°1 ALLUMAGES-38) | staging 18:15:30Z, prod 18:26:42Z, err24 prod 0 (+25 s et +16 min 18:43:21Z) | LEVÉ M6.CTRL 2026-11-14T18:46:47Z |
| 2026-11-14T18:38:33Z | hotfix Dispo fein partie 1 @dbf7415f25 | front staging puis prod, geste M4 | PRIS PAR M4 (constaté 2026-11-14T18:46:47Z) |
| 2026-11-14T19:02Z | hotfix Dispo fein partie 3 @90179ae500 | staging 19:10:34Z, prod 19:10:55Z (index-gprMkVOo.js), err24 0 | RENDU par M4 19:12Z (1y5s) |
| 2026-11-14T19:15:29Z | fuhrpark:fahrzeug_notiz_eng (ALLUMAGES-38 « après ») | staging 19:17Z, prod 19:25:40Z (relacl conforme, err24 +8 s = 0 ; +17 min 19:42:48Z = 0) | LEVÉ M6.CTRL 2026-11-14T19:32:00Z (geste fini ; +15 à contrôler) |
| 2026-11-14T19:27:37Z | hotfix Dispo partie 4 @fd7fe7b181 | staging 19:28:07Z, prod 19:28:34Z (index-BQm51HOR.js), err24 0 | PRIS et RENDU par M4 (p6ah/j7ta) — pris pendant la fenêtre +15 de notiz_eng (2e fois, voir ECARTS) |
| 2026-11-14T19:32:00Z | fuhrpark:schaden_jedes_fahrzeug (n°7) | STAGING SEUL 19:43:01Z an, err24 staging 0 | LEVÉ M6.CTRL 2026-11-14T19:44:26Z (prod : nouveau verrou après la preuve) |
| 2026-11-14T21:59:41Z | TRAIN 40 staging (gel @5fc8653fd6, LISTE-40) | conditions : (1) captures nav37 60/0 sur 6534be05d0, valables pour 5fc8653fd6 (build des deux arbres par M6.CTRL : après normalisation des empreintes de noms, seul le morceau de données gate-sweep diffère ; sw.js = ordre de liste) ; (2) prérequis : ferme diff 0 neuf, kontrollen DIAG 146/146, E66 nommé, gel ⊇ prod (patch-id) ; (3) rien d'autre en cours | POSÉ M6.CTRL 2026-11-14T21:59:41Z — en attente du FEU M4 |
| 2026-11-14T22:13:15Z | TRAIN 40 staging — contrôle CTRL | poser.sh 14/14 rc=0 (22:08:50Z→22:09:53Z) ; schema_migrations staging : 14/14 versions de LISTE-40 présentes (grep par commande), total 1004 ; deploy:staging index-D1oSZj9M.js, version f5415f89…, témoin 22:10:29Z ; journaux sans secret (seuls des noms de rôle) | GARDÉ pour la prod 40 ; err24 +2 et +15 (22:25Z) dus |
| 2026-11-14T22:43:35Z | TRAIN 40 PRODUCTION (gel @5fc8653fd6, LISTE-40) | FEU M4 22:31Z ; deploy:staging refait 22:34:36Z ; photo avant 987 versions, aucune des 14 ; poser.sh 14/14 rc=0 22:34:51Z→22:35:53Z ; schema_migrations prod 14/14 de LISTE-40 (grep par commande), 1001 ; 030100 absent ; bundle prod index-D1oSZj9M.js = staging ; err24 prod +2 = 0 ; journaux sans secret | LEVÉ M6.CTRL 2026-11-14T22:43:35Z (+15 prod 22:51Z dû) |
| 2026-11-14T23:03:29Z | planung:woche_archivieren → aus (EXTINCTION, remède 1 lenteur) | staging puis prod, geste M6 ; ligne : value || jsonb_build_object('planung:woche_archivieren','aus') ; md5 avant/après + diff jsonb = cette seule clé ; retour : même ligne avec 'an' | POSÉ M6.CTRL 2026-11-14T23:03:29Z |
| 2026-11-14T23:22:44Z | planung:woche_archivieren → aus — contrôle CTRL | staging md5 880d0ac0…→1b7e76c1…, prod 5b81369d…→fe98c236… ; returning « aus » ; diff jsonb = 1 seule clé (an→aus) ; 432/427 clés inchangées en nombre ; err24 prod 0,1 h = 0 | LEVÉ M6.CTRL 2026-11-14T23:22:44Z (17 min de retard au geste : ECARTS) |
| 2026-11-15T01:12:31Z | HOTFIX lecture-série STAGING (@505f518d5d, base gel 40 5fc8653fd6) | contrôle CTRL : base OK, E64 0, chat/repository.js seul fichier de code, 1769 lignes = base, ESLint 0, 0 assertion retirée, 109 bancs : 3 rouges identiques à la base, kontrollen vert ; banc ma-a 44 unitaires → 0 ; geste M6 : deploy:staging depuis la tête | POSÉ M6.CTRL 2026-11-15T01:12:31Z |
| 2026-11-15T01:19:54Z | HOTFIX lecture-série STAGING — contrôle CTRL | deploy:staging index-DQtumKG5.js (505f518d5d), version 90889628…, témoin 01:13:15Z (porte prod ≤ 01:43Z) ; err24 staging 0,1 h = 0 ; bancs-final-branche-505f518d5d : 3 rouges = base ; journaux sans secret | GARDÉ pour la prod (FEU M4) |
