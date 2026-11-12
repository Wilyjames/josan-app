# pg_net reste ouvert, et le retrait écrit ne peut pas le refermer

Mesuré au STAGING le 02.10.2026, en lecture seule, par `scripts/v10/balayage/sql-mondes.mjs`.
Aucune écriture, aucun déploiement, aucune lecture de production.
Le refus que l'outil `push-uhr-stellen.mjs` oppose est réel, mais sa cause n'est pas celle
que la migration `20260925090100_push_kette_die_uhr.sql` suppose.

## 1. Ce que la migration croit retirer, et ce qu'elle retire vraiment

Elle écrit deux retraits :

```sql
revoke execute on all functions in schema net from public, anon, authenticated;
revoke usage on schema net from anon, authenticated;
```

Les ACL brutes du staging disent pourquoi ils ne mordent pas.

Le schéma `net` porte :

```
{supabase_admin=UC/supabase_admin, =U/supabase_admin, supabase_functions_admin=U/supabase_admin,
 postgres=U/supabase_admin, anon=U/supabase_admin, authenticated=U/supabase_admin,
 service_role=U/supabase_admin}
```

L'entrée `=U` est celle de PUBLIC. Même si le retrait nominatif prenait, `anon` et
`authenticated` garderaient l'usage par PUBLIC, et `has_schema_privilege` rendrait encore
`true`. Le retrait écrit vise donc à côté de la porte.

Les fonctions de `net` portent toutes la même ACL :

```
{=X/supabase_admin, supabase_admin=X/supabase_admin}
```

Personne n'y a d'entrée nominative. Ni `anon`, ni `authenticated`, **ni `postgres`**. Le
premier retrait ne retire donc rigoureusement rien : il nomme deux rôles qui n'ont aucun
droit nominatif à perdre. Le seul retrait qui mordrait est celui de PUBLIC, et il est
étudié au point 3, parce qu'il casse ce qu'il protège.

## 2. Pourquoi personne chez nous ne peut le faire

1. Le schéma `net`, ses fonctions et ses tables appartiennent tous à `supabase_admin`.
2. `current_user` vaut `postgres` ; `rolsuper` vaut `false`.
3. `postgres` est membre de `anon`, `authenticated`, `authenticator`, `service_role`,
   `supabase_privileged_role`, `pg_read_all_data` et sept autres rôles de plateforme.
   Il n'est PAS membre de `supabase_admin`.

Un retrait ne peut être prononcé que par le propriétaire du droit ou par un superutilisateur.
Aucune des deux qualités n'est à notre portée, ni par la porte maison, ni par l'éditeur SQL
du tableau de bord, qui ouvre la même session `postgres`. Le conseil de rejouer les deux
retraits dans l'éditeur SQL ne pouvait pas marcher.

## 3. Le remède naïf arrêterait l'horloge du push

C'est le point à ne pas manquer. `public.push_uhr_ticken` est `SECURITY DEFINER` et
appartient à `postgres`, avec l'ACL `{postgres=X/postgres}`. Elle s'exécute donc en
`postgres`, et elle atteint `net.http_post` par le droit de PUBLIC, puisque les fonctions de
`net` n'accordent rien nominativement à personne.

Donc : `revoke execute on all functions in schema net from public` refermerait la porte pour
`anon` et `authenticated`, et du même geste pour `postgres`. Le tic de chaque minute
cesserait d'appeler la fonction de bord, et la chaîne du push s'arrêterait sans un rouge.
Le retrait qui mord est aussi celui qui casse.

Avant tout retrait de PUBLIC il faudrait donc accorder `execute` nominativement à `postgres`,
ce que `postgres` ne peut pas faire davantage : ni propriétaire, ni porteur de `grant option`.

## 4. Les trois pistes techniques, fermées une à une

1. **L'événement `extensions.grant_pg_net_access`.** Il existe, il appartient à
   `supabase_admin`, il est actif, et il rend `GRANT USAGE ON SCHEMA net TO
   supabase_functions_admin, postgres, anon, authenticated, service_role` à chaque
   `create extension pg_net`. Sa branche qui touche aux fonctions ne s'applique qu'aux
   versions `0.2` à `0.11.0` ; le staging porte `pg_net 0.20.4`, donc elle ne joue pas, et
   les ACL `=X` des fonctions viennent de l'installation de pg_net elle même. Désactiver cet
   event trigger demande d'en être propriétaire : fermé.
2. **Désinstaller puis réinstaller pg_net dans un autre schéma.** `drop extension` demande
   d'être propriétaire de l'extension, qui est `supabase_admin` : fermé. Et la piste serait
   fermée une seconde fois même avec le droit, car l'event trigger ci dessus nomme `net` en
   dur et échouerait pendant le `create extension`, faisant échouer l'installation entière.
3. **Une demande au support Supabase.** C'est la seule porte qui reste ouverte, et elle
   n'est pas à une fenêtre : elle est à le propriétaire. Ce qu'il y aurait à demander est précis, et
   c'est le point 7.

## 5. La portée réelle du trou, mesurée et non supposée

Un droit ouvert n'est un trou que si quelqu'un peut l'atteindre. Trois mesures.

1. **PostgREST n'expose pas `net`.** Interrogé de l'extérieur avec la clé anon du staging et
   l'en tête `Accept-Profile: net`, il répond `HTTP 406`, `PGRST106`, « Only the following
   schemas are exposed: public, graphql_public ».
   TÉMOIN POSITIF, parce qu'un refus doit prouver qu'il porte sur ce qu'on croit : la même
   clé, la même table, avec `Accept-Profile: public`, répond `HTTP 404` et `PGRST205`,
   « Could not find the table 'public._http_response' ». La clé passe donc, PostgREST répond,
   et le premier refus portait bien sur le schéma. Second témoin : `push_uhr` en anon répond
   `42501`, « permission denied for table push_uhr », donc la clé agit bien comme `anon`.
2. **Aucune fonction atteignable n'appelle `net`.** Hors du schéma `net`, deux fonctions
   seulement nomment `net.http` : `extensions.grant_pg_net_access`, qui est l'event trigger,
   et `public.push_uhr_ticken`, dont l'ACL est `{postgres=X/postgres}`. Ni `anon`, ni
   `authenticated`, ni même `service_role` ne peuvent l'appeler.
3. **`anon` et `authenticated` n'ont pas le droit de se connecter.** `rolcanlogin` vaut
   `false` pour les deux. Le seul rôle de login de la façade est `authenticator`, qui ne fait
   qu'endosser les deux autres à l'intérieur de PostgREST.

Ce qui est ouvert, et qu'il faut nommer sans l'adoucir : les tables `net._http_response` et
`net.http_request_queue` portent `{supabase_admin=arwdDxtm/supabase_admin, =arwdDxtm/...}`.
PUBLIC y a TOUS les droits, pas seulement la lecture. Qui atteint cette table lit les
réponses HTTP de la base, en têtes et corps compris, et peut écrire dans la file des requêtes
sortantes. C'est plus large que l'usage du schéma, et c'est le vrai trou. Les trois mesures
ci dessus disent qu'aujourd'hui, sur ce projet, personne ne l'atteint depuis l'extérieur.

## 6. Ce que je n'ai pas pu établir

Je voulais confirmer par l'épreuve, et non par la seule lecture des ACL, qu'un
`revoke` prononcé depuis `postgres` ne lève pas d'erreur mais n'a aucun effet : l'essai était
écrit dans une transaction explicitement annulée, `begin` puis `rollback`, donc sans rien
laisser derrière lui. Le garde de ma fenêtre l'a refusé comme écriture d'une ressource
partagée. Je ne l'ai pas contourné.

Ce que cet essai aurait ajouté est une confirmation, pas le verdict : les ACL brutes du
point 1 suffisent à établir que le retrait nominatif ne vise rien, et le point 2 à établir
que le retrait de PUBLIC n'est pas à notre portée. Si l'épreuve est voulue, c'est une
autorisation à donner, pas une mesure à refaire autrement.

## 6 bis. UNE CONSÉQUENCE À TRAITER, QUI N'ÉTAIT PAS DANS LE DOSSIER

Lire les schémas exposés demande l'endpoint `GET /v1/projects/<ref>/postgrest` de l'API de
gestion. Cet endpoint rend aussi, dans le même corps et en clair, le **`jwt_secret` du
monde**. Ma sonde de mise au point a imprimé ce corps entier, donc le `jwt_secret` du
STAGING est passé dans la transcription de ma session. Il n'est entré dans aucun fichier du
dépôt, et les fichiers de travail qui le portaient ont été effacés.

Ce secret signe les jetons du staging. La production n'est pas concernée : son endpoint n'a
pas été appelé.

1. À la main de le propriétaire : faire tourner le `JWT secret` du staging depuis le tableau de bord
   du projet, s'il juge que la transcription d'une session est un endroit où un secret ne
   doit pas rester.
2. Posé dans le code, pour que cela ne se reproduise pas : l'outil n'extrait que `db_schema`
   de cette réponse et laisse mourir le reste avec elle, avec la raison écrite à l'endroit de
   l'appel. Le banc ⑦ de `push-uhr-stellen.test.js` tient la garde : son faux monde porte un
   `jwt_secret` de la bonne forme, et le banc vérifie qu'il ne ressort nulle part.

## 7. La décision, qui est à le propriétaire

Le garde de `push-uhr-stellen.mjs` refuse aujourd'hui sur cette ligne :

```js
if (basis.net_offen) refus.push("pg_net reste ouvert a authenticated (usage du schema net) : …, a refaire par le proprietaire");
```

Il mesure `has_schema_privilege('authenticated', 'net', 'usage')`. Les points 1 à 4
établissent que cette valeur ne peut PAS être changée depuis le projet. C'est donc un refus
qu'aucun travail de la maison ne pourra jamais lever : il ne dit plus « répare ceci », il dit
« abandonne ». Un refus exige son motif, et celui ci n'en a plus de réparable.

Trois issues, et le choix revient à le propriétaire parce qu'il engage le droit et la conception :

1. **Avertir au lieu de refuser, sans rien mesurer de plus.** Le plus court. Le risque est
   que l'avertissement devienne un meuble que personne ne lit.
2. **Refuser sur ce qui est réellement sous notre main.** Le garde cesserait de mesurer un
   droit que la plateforme nous interdit de toucher, et mesurerait deux conditions qui sont
   les nôtres et qui peuvent se dégrader par notre faute : `net` n'est pas dans les schémas
   exposés de PostgREST ; aucune fonction hors `net` appelant `net.http` n'est exécutable par
   `anon` ou `authenticated`. L'ouverture de `net` à PUBLIC resterait dite, en avertissement,
   avec sa raison. C'est la seule des trois issues qui garde au garde son pouvoir de mordre.

   **POSÉ LE 02.10, sur ordre.** `scripts/v10/balayage/push-uhr-stellen.mjs` et son banc
   `src/__tests__/push-uhr-stellen.test.js`, quinze cas verts. Joué en lecture contre le
   staging : code 0, plus aucun refus, l'avertissement dit. Il ne reste que `--anwenden`,
   qui est une écriture, donc à le propriétaire.

   **UNE TROISIÈME CONDITION A ÉTÉ ÉCARTÉE PAR LA MESURE**, et il faut le dire parce que je
   l'avais d'abord proposée : « aucun rôle avec `rolcanlogin` hors `authenticator` n'est
   membre de `anon` ou `authenticated` ». Mesurée, elle est inutilisable :
   `pg_has_role(…, 'anon', 'MEMBER')` rend `true` pour `postgres`, `supabase_admin`,
   `supabase_storage_admin`, `cli_login_postgres` et `authenticator`, tous rôles de
   plateforme légitimes. Un refus bâti dessus aurait été aussi inéluctable que celui qu'il
   remplaçait. Pour la même raison, la seconde condition écarte les fonctions qui rendent
   `event_trigger` : `extensions.grant_pg_net_access` porte `=X`, donc `anon` l'a en
   apparence, mais PostgreSQL refuse d'appeler une telle fonction hors d'un event trigger.
   Elle est écartée par sa **forme** (`prorettype`), jamais par son nom, parce qu'une liste
   d'exclusion par nom est un angle mort qui grandit tout seul.
3. **Demander à Supabase.** La demande serait : retirer `USAGE ON SCHEMA net` et tous les
   droits sur `net._http_response` et `net.http_request_queue` à PUBLIC, `anon` et
   `authenticated`, en accordant d'abord `EXECUTE` sur `net.http_get` et `net.http_post`
   nominativement à `postgres`, faute de quoi l'horloge du push s'arrête. Cette dernière
   phrase est la partie qu'il ne faut pas omettre de la demande.

Rien de tout cela n'a été posé. La production n'a pas été lue ni touchée.
