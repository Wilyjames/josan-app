# sicherheit:sperre_folgt_1217

**Clé** : `read_from["sicherheit:sperre_folgt_1217"]` = "an" (AUS par défaut), serveur seulement.

**Profil** : Kein Bildschirm: Server (Event-Trigger) — neue Tabellen bekommen die Sperre für ungültige Konten von selbst; gültige Konten merken nichts. Rechte unverändert.

**Rückweg** : clé AUS → l'event trigger `c19_konto_gueltig_sperre_folgt` rend la main tout de suite. Aucune policy n'est
posée, rien n'est écrit dans `q7_sperre_nachzug` : la base se comporte comme hier (banc ②). Inverse SQL :
`supabase/rollback/20261217420000_c19_sperre_folgt_inverse.sql`. Il retire le trigger et les trois fonctions. Les policies
déjà posées restent ; elles sont notées dans `q7_sperre_nachzug`, et l'inverse de Q7 les retire. Aucun DELETE.

**Ce que fait la clé** (C19, suite du constat C17 : 6 tables exposées restées sans verrou après Q7) : après chaque
`CREATE TABLE`, `ALTER TABLE` ou `GRANT`, le serveur appelle `konto_gueltig_sperre_nachziehen()`. Une table neuve,
atteignable par authenticated et sous RLS, reçoit donc la policy restrictive `konto_gueltig_sperre` sans geste à la main,
dans n'importe quel ordre d'écriture (banc ③). La porte `e42_40` décide toujours : porte AUS, rien (banc ④).

**Pourquoi un event trigger et pas une convention** : la convention « appeler nachziehen en fin de migration » existait
depuis Q7 et a été oubliée. Le trigger ne dépend pas de l'auteur, et il couvre aussi les tables créées hors migration.
Il ne bloque jamais un DDL : une erreur devient un WARNING (banc ⑤), et la sonde ci-dessous montre le trou.

**Sonde** : `select * from public.konto_gueltig_sperre_luecken();` (service_role). Vide = aucune table exposée sans verrou.

**Après pose** : `select count(*) from pg_event_trigger where evtname = 'c19_konto_gueltig_sperre_folgt';` doit rendre 1.
Si la plateforme refuse l'event trigger, la migration passe avec un WARNING. Il faut alors rejouer `nachziehen` à la main
et le dire.

**Mode d'emploi** : appliquer `20261217420000`, vérifier le trigger, puis allumer la clé.
Banc : `src/__tests__/c19-sperre-1217/sperre-folgt-pglite.test.js`.
