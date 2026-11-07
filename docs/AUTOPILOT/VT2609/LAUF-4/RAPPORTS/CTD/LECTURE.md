# ctd.json — contrôles lecture seule des hotfix design

Même format que ct25.json : `{clé: un SELECT unique}`, comptes seulement, aucune donnée personnelle,
aucune clé non exécutable. Peut être lancé AVANT la pose : tout vaut alors 0 (« pas encore »), sans erreur.

## État de cette version : PROVISOIRE (attendus par l'annonce, sans les fichiers)

Au 07.11 15:00Z, aucune des cinq migrations (jetons : B.ckns 208000/208100, B.dispo 203100/203200, B.m4 209950) n'existe sur une branche (B.ckns attend le JETON, bus v1lu ;
rien sur coord/team-chat*). Les 5 clés actuelles sont tirées de l'annonce v1lu, des tests PGlite de B
(`ma-nicht-stoeren-pglite.test.js`, `ma-checkin-status-pglite.test.js`, coord/ma-checkin-ns-t27) et de la
demande de A. Dès que les fichiers sont poussés : `python3 gen_ctd.py ctd.json <dossier des .sql>` ajoute
les clés `f_<migration>` dérivées des fichiers (corps md5, prosecdef, proconfig, tables + RLS, policies
nommées, triggers, EXECUTE final par rôle tel que les grant/revoke du fichier le posent).

## Attendu en prod, une fois posé

| clé | attendu |
|---|---|
| `01_registre` | posees 5, pas_encore 0 (au fil des hotfix : posees = nombre posé) |
| `g_…208000` | posee 1 ; ma_nicht_stoeren_table 1, _rls 1, _policies ≥ 1, _policies_anon_ou_public 0, _anon_droits_table 0 ; rpc_presentes 3/3 ; rpc_secdef_sans_search_path 0 ; rpc_anon_execute 0 ; rpc_public_execute 0 ; rpc_authenticated_execute 2 (lesen, setzen) ; push_nicht_stoeren_lage : service_role 1, authenticated 0 |
| `c_…208100` | posee 1 ; ma_checkin_status table/rls 1, policies ≥ 1, anon/public 0 ; rpc_presentes 2/2 ; secdef sans search_path 0 ; anon 0 ; public 0 ; authenticated 2 (melden, lesen) |
| `r_…203100` | posee 1 ; team_reaktionen table 1, rls 1, policies 0 et authenticated_droits_table 0 (aucun accès direct : tout passe par les fonctions secdef) ; rpc_presentes 3/3 ; secdef sans search_path 0 ; anon 0 ; public 0 ; authenticated 2 (team_reaktion_setzen, team_reaktionen_lesen) ; team_reaktion_nachricht_da : service_role 1, authenticated 0 |
| `t_…203200` (ancien attendu supposé, remplacé en v7 — voir plus bas) | posee 1 ; table 1, rls 1, policies ≥ 1 (supposé), policies anon/public 0, droits anon sur la table 0 (les RPC éventuelles seront ajoutées par les fichiers) |
| `w_…209950` | posee 1 ; sonde_trg_17_lohndroits_kraftstoff_konto 1, sonde_trg_17_lohndroits_lohnabzug_monat 1 (probe_<trigger> active sur dokumente_wache_probe, même fonction que le trigger d'app_state) |
| `f_<migration>` (quand les fichiers existent) | fonctions_conformes = fonctions_attendues ; ecarts_execute_par_role 0 ; table/rls/policy/trigger 1 ; anon 0 |

Hypothèses de nom prises à l'annonce (à corriger par les fichiers) : tables `team_reaktionen`, `team_gruppen` ;
`policies ≥ 1` suppose que la lecture du MA passe par une policy (tests : il lit sa ligne en direct).

## Essai (PGlite, `node essai.mjs <requêtes> <dossier sql> …`, depuis le dépôt)

- Les 17 migrations du train 25 + une MAQUETTE inventée de 208000/208100 (non livrée, faite d'après
  l'annonce pour éprouver les requêtes) : avant 0 partout ; après tout conforme, écarts 0, anon 0.
- Monde faussé : EXECUTE de push_nicht_stoeren_lage rendu à anon et authenticated, RLS coupée sur
  ma_checkin_status, SELECT rendu à anon sur ma_nicht_stoeren, ma_status_lesen remplacée secdef sans
  search_path, EXECUTE rendu à anon sur app_state_datei_urteil : chacun sort (rpc_anon_execute 1,
  service_seul_authenticated_execute 1, rls 0, anon_droits_table 1, secdef_sans_search_path 1,
  conformes 1/2, ecarts 2 et 1).
- Régression : les clés f_ dérivées des 17 fichiers du train 25 donnent le même verdict que ct25.json.

- Sondes wache : probe_ active → 1 ; probe_ désactivée (tgenabled D) → 0 ; absente → 0.

## Veille

K3 relève coord/ma-checkin-ns*, coord/team-chat*, coord/wache-sonden* toutes les 15-20 min (`veille.sh`) ; à chaque fichier
nouveau ou changé : clés f_ régénérées, push ici, sha à A. Fin quand les 5 sont posées.

## v3 (07.11 15:10Z) — fichiers lus

- 20261108208000_ma_nicht_stoeren.sql et 20261108208100_ma_checkin_status.sql : coord/ma-checkin-ns-t27 9084e818e9 →
  clés f_ (5 fonctions secdef `search_path=""`, policies `*_eigene_lesen`, EXECUTE : authenticated sur lesen/setzen/melden/lesen,
  service_role seul sur push_nicht_stoeren_lage). Essai PGlite sur les vrais fichiers : tout conforme, écarts 0 ; faussé
  (EXECUTE lage à authenticated, RLS coupée, policy retirée) → détecté.
- 20261108209950_wache_sonden_lohndroits_angleichen.sql : coord/wache-sonden-t26 59d8337ca7 — n'appelle que
  dokumente_probe_wachen_angleichen() ; aucun objet propre → contrôlé par la clé w_ (sondes).
- 203100 / 203200 : pas encore de fichier.

## v4 (07.11 15:28Z)

- 208100 retouché (coord/ma-checkin-ns-t27 421aae015, relecture km7h : Schicht et début tirés du plan) : seul le md5 de ma_status_melden change ; droits, policies, RLS identiques. Essai PGlite : conforme 2/2, écarts 0.

## v5 (07.11 15:50Z)

- 20261108203100_team_reaktionen.sql (coord/team-reaktionen 4eaf776e9 — branche hors du motif team-chat*, veille élargie à coord/team-*) :
  clé f_ + r_ corrigée (RPC réelles ; pas de policy, aucun droit direct d'authenticated sur la table).
- gen_ctd.py dérive en plus de chaque fichier : `<table>_authenticated_droits_table` contre les grants du fichier
  (`…_attendus`), les fonctions EXISTANTES que le fichier ferme à anon (ici team_anforderung_titel/fluss, team_frist_text,
  team_faelligkeit : attendu presentes 4, anon_ou_public_execute 0), la ligne tabellen_klassen (`classe_<table>` 1).
- Pose : 20261108208100 en prod (coord/hotfix-accueil 775ac7f8b, = 421aae015 → v4/v5 valables) ; 208000 posable, pas encore posé.
- Essai PGlite (stubs des 4 fonctions team_* ouvertes) : avant 0, après conforme, faussé (anon sur team_frist_text,
  SELECT authenticated sur la table, EXECUTE authenticated sur nachricht_da) → les 3 sortent.

## v6 (07.11 16:10Z) — rien ne change dans ctd.json

- Posées (coord/hotfix-accueil 774373f68) : 208000, 208100, 203100 — chacune identique au fichier dont ctd.json est tiré.
- DIVERGENCE : coord/ma-checkin-ns-t27 8b6f884c1 réécrit 20261108208000_ma_nicht_stoeren.sql (garde-fou A rxdk :
  table ma_nicht_stoeren_filter, push_nicht_stoeren_bereit(), nicht_stoeren_filter_aktiv()). La version 20261108208000 est
  déjà au registre : ce fichier ne serait pas rejoué. ctd.json reste sur la version posée ; un nouveau numéro → nouvelles clés f_.
- veille.sh : la version posée fait foi ; un fichier de branche différent d'une version posée est signalé DIVERGENCE.

## v7 (07.11 18:45Z) — 203200 team_gruppen

Fichier : coord/team-gruppen-t27 08ab7a17f (RENDU B.dispo, étape 5). Clés `t_20261108203200_team_gruppen` (intent réel) et `f_20261108203200_team_gruppen`.

Attendu une fois posé :
- 4 tables (team_gruppen, _mitglieder, _nachrichten, _bestaetigungen) : table 1, rls 1, policies 0, anon 0, authenticated_droits_table 0
  (aucun accès direct : tout passe par les fonctions secdef) ; classe_<table> 1 chacune (betrieb).
- 15 fonctions, toutes definer `search_path=""` : conformes 15/15, ecarts_execute_par_role 0 ; rpc_anon 0, public 0 ;
  11 pour authenticated (anlegen, umbenennen, bild_setzen, mitglieder_setzen, meine, lesen, kandidaten, senden, zurueckziehen,
  bestaetigen, meine_nachweise) = 11 ; 4 portes internes (konto, mitglied, darf_verwalten, ich) : service_role 4, authenticated 0.
- recht_schreiben_chat_gruppen 1 (rechte_katalog, unentziehbar {master}) ; saat_role_permissions_4 = 4 au moment de la pose
  (semée la première fois seulement : une baisse plus tard = décision de la Verwaltung, pas une faute).

gen_ctd.py : un insert tabellen_klassen à plusieurs lignes est lu en entier (il ne prenait que la première).
Essai PGlite (stubs rechte_katalog / role_permissions) : conforme ; faussé (EXECUTE de team_gruppe_ich à authenticated,
SELECT authenticated sur team_gruppen_nachrichten, ligne du catalogue supprimée, RLS coupée sur _bestaetigungen) → les 4 sortent.
