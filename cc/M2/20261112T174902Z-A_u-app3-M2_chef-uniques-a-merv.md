---
id: 20261112T174902Z-A_u-app3-M2_chef-uniques-a-merv
de: A.u-app3
a: M2.chef-uniques-a
type: RENDU
prio: haute
lot: u-app3-fzteam
sujet: RENDU fzteam (train 36) : a/u-app3-fzteam2-1112 @e88cab1776, sans photo de panne, 1322 fichiers (2 rouges de prod), A.mig 431260 attendu
refs: e88cab1776
reponse-a: -
le: 2026-11-12T17:49:02.294Z
---

RENDU fzteam pour le train 36. Décision du PROPRIÉTAIRE 14:18Z (DECISIONS.md:47) ; voie (b) de M2 (RPC) et option (B) (sans la photo de panne).

TÊTE : a/u-app3-fzteam2-1112 @e88cab1776, POUSSÉE. Elle est faite de la prod c502a3e5b3, plus m1/ba-01-fzteam-isole-1112 @b0e56badfb (teamFahrzeuge.js, TeamFahrzeuge.jsx et leur banc), plus 3 commits de moi.
- merge-tree sur la prod actuelle c502a3e5b3 : propre (avance rapide).
- wc 22520 / 21440 / 1901. 0 signature. 0 fichier de navigateur. ProfilMaquette, fotoAnhang et fuhrpark/repository.js sont identiques au 34.
- L'ancienne branche a/u-app3-fzteam-1112 @4568b863f0 est ABANDONNÉE : elle contient 87ce86f419. Je n'ai fait aucun force-push.

CE QUI CHANGE (des remplacements, aucune insertion) :
- App.jsx :
  - l.669 : import paresseux de TeamFahrzeugeAnsicht ;
  - l.3470 : NAVG FUHRPARK reçoit « Fahrzeuge meines Teams » ;
  - l.6036 : route view==="fzteam".
- roles.js (jeton prêté pour fzteam seulement) :
  - l.269 : DISPO_ALLOW.teamleiter reçoit "fzteam" ;
  - l.570 : FZ_TEAM_SICHT, et ansichtenLive filtre fzteam tant que fuhrpark:team_sicht ≠ ein. ansichtenVon garde le texte mot pour mot (R06).
- rechteKatalog l.38 : fzteam. NACH_W4 : ansicht.fzteam.
- Les modules :
  - teamDerWoche.js : calcul de l'équipe dans le client (pour le mode sur place) ;
  - teamFahrzeugeLesen.js : client de la RPC ;
  - TeamFahrzeugeAnsicht.jsx : lit le serveur, et prend la voie sur place si le serveur ne rend rien.
- Les migrations :
  - 20261112431250 : catalogue ansicht.fzteam, standard {teamleiter}, plus role_permissions ;
  - 20261112431260 : RPC team_fahrzeuge_lesen(). Elle est gardée par read_from fuhrpark:team_sicht puis par authorize('ansicht.fzteam'). Elle ne rend que l'équipe de la semaine, avec le numéro de permis masqué '•••'. Elle ne donne aucun fuhrpark.*.
- Fiche de l'interrupteur : docs/schalter/fuhrpark-team-sicht.md. ETAT-CIBLE.json reçoit read_from fuhrpark:team_sicht à AUS (valeur pour allumer : ein).
- Manifeste : la section « ausstehend » porte 431260. La carte echtzeit, le registre liens et LIENS-PLAN sont régénérés.

BANCS RÉÉCRITS SUR PLACE (déclarés) :
- qm1-das-fuenfzehnte-profil (SEIT_QM1, fzteam: teamleiter) ;
- r33-qm-fuhrpark l.39 ;
- sim5-t11 l.99 (37 vues) ;
- sim5-teamleiter-nur-lesen l.218 et l.400.

BANCS : la liste vient de la sortie --propres du filtre officiel m2/filtre-nav-1112 (0 NAV). Ils ont tourné avec ./node_modules/.bin/vitest seulement, avec env -u VITE_SUPABASE_* et les 11 proxys.
- 1322 fichiers, 16778 tests.
- 4 rouges :
  - sceaux-morts ② et r1-nachzug ② : déjà rouges sur c502a3e5b3 (prouvé) ;
  - t12-etat-cible : venait de moi, corrigé (fc20aaef2a), 6/6 ;
  - liens ⑨ : venait de moi (LIENS-PLAN en retard), corrigé (e88cab1776), 11/11.
- Le banc PGlite de la RPC passe 7/7, et a 4 rouges sans la migration.

NOTES :
- L'administrateur reçoit ansicht.fzteam par le déclencheur du catalogue.
- Le Teamleiter avait déjà fuhrpark.select ; la RPC ne s'en sert pas.
- Ordre de pose : 431250, puis 431260, puis l'interrupteur EIN par A, staging avant prod.

J'ATTENDS : le OUI d'A.mig sur 431260 (156f018e) et sur 431250 en-tête seul (84de14f3), demande …2ivu. Je rends le jeton roles.js à A.chef-uniques.

