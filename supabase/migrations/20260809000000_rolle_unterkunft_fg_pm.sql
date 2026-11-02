-- ---------------------------------------------------------------------------
--  LES TROIS PROFILS QUE LA BASE NE CONNAISSAIT PAS — 09.08.2026.
--
--  Signalé par Wilfrid à l'écran : « Unbekannte Rolle : Unterkunft,
--  Fahrgemeinschaft », et le bouton « Speichern » de l'éditeur de rôles qui
--  ne faisait rien. La console montrait sept HTTP 400.
--
--  CE QUI S'ÉTAIT PASSÉ. Le 08.08, `unterkunft` et `fahrgemeinschaft` sont
--  devenus des PROFILS à part entière côté app (roles.js, ROLLEN_DEF) ; le
--  `projektmanager` existait depuis le 05.08. Personne n'a prévenu la base.
--  L'enum `public.rolle` (20260717000001_enums.sql) en est resté à ses treize
--  valeurs, et la traduction `drole → rolle`
--  (20260724120000_p9c_profiles_rolle_v1_v2.sql) n'a pas de cas pour eux :
--  elle rend `null`.
--
--  Conséquence, et elle est double : l'écran propose des rôles que le serveur
--  refuse d'écrire, et un compte qui les porterait n'aurait AUCUN rôle serveur
--  — donc aucun droit RLS. Le refus était donc juste ; c'est la base qui était
--  en retard sur le métier.
--
--  Ce fichier n'ajoute QUE les valeurs. La traduction suit dans le fichier
--  d'après : Postgres refuse d'utiliser une valeur d'enum dans la transaction
--  qui vient de la créer.
-- ---------------------------------------------------------------------------

alter type public.rolle add value if not exists 'unterkunft';
alter type public.rolle add value if not exists 'fahrgemeinschaft';
alter type public.rolle add value if not exists 'projektmanager';
