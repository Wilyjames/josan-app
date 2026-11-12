# RAPPORT M2 · Realtime ouvert par un client ANONYME (12.11.2026)

M2.reste-partiel. Ce rapport repose uniquement sur la lecture du code de la prod `ed7fbec01e` (`coord/train-ecrans-5`) et de ses migrations. Je ne me suis connecté à aucun monde.
Point de départ (M2) : les journaux de prod montrent environ 4 000 websockets REALTIME ouverts par HeadlessChrome, sans session (clé publique seule, 0 auth), du 10.11 à 17:00Z au 12.11 à 07:39Z.

## Réponse courte

1. **Pourquoi un client anonyme ouvre un websocket.** Chaque chargement de page ouvre le canal `rechte_rt`, **avant toute connexion**, écran de connexion compris. Un HeadlessChrome qui charge seulement la page de connexion (robot, aperçu de lien, banc) ouvre donc un websocket et le garde tant que l'onglet vit.
2. **Ce qu'il y reçoit : rien de métier, d'après le dépôt.** La publication `supabase_realtime` ne garde que `app_state_signal` et `role_permissions`. `anon` n'a aucun GRANT sur ces deux tables, et leurs policies sont `to authenticated`. Les canaux privés (`chat:*`, `user:*`, `anschlaege`, `sakra_kanal`, `plan:*`, `dispo-praesenz`) n'ont de policy sur `realtime.messages` que `to authenticated`, donc `anon` est refusé.
3. **Ce qu'il peut envoyer : rien dans un canal PRIVÉ.** Il n'existe aucune policy INSERT pour `anon`. Un point reste **NON PROUVABLE depuis le dépôt** : un client peut demander le même nom de canal en PUBLIC (`private: false`). Que de vrais appareils, abonnés en privé, le reçoivent dépend du serveur Realtime et du réglage du projet « canaux privés seulement ». A doit le lire (voir § 5).

## 1. Les canaux que l'app ouvre (noms, type, moment)

| Canal | Type | Fichier:ligne | Privé ? | Ouvert quand |
|---|---|---|---|---|
| `rechte_rt` | postgres_changes `public.role_permissions` | `src/lib/rechte.js:166-168` | non (pas de `config.private`) | **au chargement, sans session** : `src/supabase.js:601-607` appelle `starteRechte(supabase)` (sauf `?dev=`), et `src/main.jsx:12` importe `./supabase.js` au démarrage |
| `app_state_rt` | postgres_changes `public.app_state_signal` | `src/supabase.js:515-531` | non | au premier `window.storage.subscribe`, c'est-à-dire dans `App` (`src/legacy/App.jsx:1827`) ou dans le Datencenter (`src/modules/datencenter/hooks.js:116-117`). `App` n'est monté qu'après la connexion (`src/AuthGate.jsx:1125`) |
| `chat:<id>` | broadcast `*` | `src/modules/chat/hooks.js:32` → `src/data/broadcast.js:34-37` | **oui** (`private: true`, l. 35) | conversation ouverte, après la connexion |
| `user:<id>` | broadcast `*` | `src/modules/notifications/hooks.js:167-169` | oui | avec un `userId` |
| `anschlaege` | broadcast `*` | `src/modules/anschlaege/hooks.js:89`, topic `src/modules/anschlaege/repository.js:26` | oui | écran Anschläge |
| `sakra_kanal` | broadcast `*` | `src/modules/ln/hooks.js:1371`, topic `src/modules/ln/kanalRepository.js:20` | oui | écran LN-Kanal |
| `dispo-praesenz` | presence (sync/join/leave) + broadcast `schreibt`, `gruppe` ; **émet** `track`, `send` | `src/modules/dispoteam/hooks.js:111-130`, nom `src/modules/dispoteam/logic.js:43` | oui (l. 111) | seulement avec `kontoId`, `email`, hors compte de test, hors démo, mode Team (l. 98) |
| `tabellen_rt` | postgres_changes (11 tables de `KARTE`) | `src/data/realtimeTabellen.js:56-67` | non | **jamais en prod** : `starteTabellenRealtime` n'a aucun appelant hors des bancs ; branche retirée (`src/supabase.js:590-595`) |

Les fonctions Edge (`supabase/functions`) n'ouvrent aucun canal et n'appellent pas `realtime.send` (grep vide). realtime-js est en version 2.110.2.

**La cause des sockets anonymes est `rechte_rt`** : `src/lib/rechte.js:164-170`.
```js
164	  try {
165	    supabase.auth.onAuthStateChange((evt, s) => { if (s) sitzung(s); else { … } });
166	    KANAL = supabase.channel("rechte_rt")
167	      .on("postgres_changes", { event: "*", schema: "public", table: "role_permissions" }, geaendert)
168	      .subscribe();
169	  } catch (e) { console.warn("[rechte] temps réel", e); }
170	  Promise.resolve(supabase.auth.getSession?.()).then((r) => { if (r?.data?.session) sitzung(r.data.session); }).catch(() => {});   // 27.10.2026 : pas de lecture anon avant login (401 role_permissions)
```
La LECTURE de `role_permissions` attend une session (l. 170). L'ABONNEMENT temps réel, lui, n'attend rien (l. 166-168). Le garde « sans session, rien ne part » (`src/supabase.js:60`, `ohneSitzungFetch`) ne couvre que le `fetch` REST, pas le websocket. Seul le harnais DEV coupe `realtime.connect` (`netzGesperrt()`, même ligne).

## 2. Ce qu'un client ANONYME peut RECEVOIR

### 2a. postgres_changes : la publication `supabase_realtime`
La publication est reconstruite à partir des migrations, dans l'ordre :
- `20261103120300_perf_realtime_publikation.sql:51-72` retire tout sauf 13 tables (`v_gehoert`). L'en-tête (l. 8) note que la prod en avait 61 ;
- `20261105030400_audit_e4_g6_022_realtime_publikation.sql:40-53` retire 11 des 13 (les tables de `KARTE`) ;
- aucune migration postérieure à 20261103120300 n'ajoute de table (grep `add table` vide).

Il reste **`public.app_state_signal` et `public.role_permissions`**.

Pour ces deux tables, le manifeste live (`supabase/baseline/manifest-produktion.json`, lu le 11.11 à 18:59Z) donne :
- `recht | app_state_signal anon | -` ; `policy | app_state_signal.app_state_signal_lesen | SELECT PERMISSIVE authenticated using=(app_state_lesbar(key) OR app_state_hat_eigen(key))` ;
- `recht | role_permissions anon | -` ; `policy | role_permissions.role_permissions_select | SELECT PERMISSIVE authenticated using=true`.

Realtime applique la RLS et les GRANT du rôle du jeton (`anon`). **Un abonné anonyme ne reçoit donc aucun changement.** Il ne sait même pas qu'un changement a eu lieu.
Pour les 61 tables qui ont un jour été publiées, `anon` a aussi `-` dans le manifeste.

Limite : le manifeste ne lit que le schéma `public`. La liste réelle de `pg_publication_tables` en prod n'est pas dans le dépôt. Requête de contrôle en lecture seule, pour A : § 5.

### 2b. broadcast et presence : `realtime.messages`
Les policies de `realtime.messages`, toutes `to authenticated` :
- `ext04_kanal_lesen` (SELECT, broadcast) : `20261030040000_ext04_realtime_kanaele.sql:73-74`, via `realtime_thema_lesbar(topic)` (l. 45-63). Cette fonction rend `false` si `auth.uid() is null` (l. 53) et n'est pas exécutable par `anon` (l. 64) ;
- `dispo_praesenz_lesen` (SELECT, presence) et `dispo_praesenz_senden` (INSERT, presence) : `20261103140000_dispo_praesenz_kanal.sql:61-67`, via `dispo_praesenz_kanal_darf()` = `auth.uid() is not null and not app_state_ma_sitzung()` (l. 50). Le texte de la migration le dit : « anon n'a aucune policy : refusé » (l. 28-29) ;
- `dispo_praesenz_broadcast_lesen` / `_senden` (broadcast `dispo-praesenz`) : `20261106150100_dispoteam_gruppe.sql:325-331`, `to authenticated`.

**Un client anonyme qui demande un canal PRIVÉ est refusé** (CHANNEL_ERROR). Les messages envoyés par le serveur partent en privé (`realtime.send(..., true)`, voir l'en-tête de 20261030040000, l. 31-34). Ils ne contiennent rien (`payload {}`) : c'est seulement un signal « relis ».

## 3. Ce qu'un client ANONYME peut ENVOYER

- **Dans un canal privé** : rien. Il n'existe aucune policy INSERT pour `anon` sur `realtime.messages`. La seule policy INSERT est `to authenticated`, et seulement sur `dispo-praesenz`.
- **Dans une table publiée** : il n'a aucun GRANT d'écriture (`anon -`).
- **Dans un canal PUBLIC de même nom : NON PROUVÉ DEPUIS LE DÉPÔT.** Un client peut demander `dispo-praesenz` ou `chat:<id>` avec `private: false`, puis faire `send` ou `track`. Deux réglages serveur décident si de vrais appareils, abonnés en privé, reçoivent ce message :
  1. le serveur Realtime sépare-t-il les sujets publics et privés de même nom ?
  2. le réglage du projet n'autorise-t-il que les canaux privés ?
  Le dépôt ne contient aucun des deux : il n'existe pas de `supabase/config.toml`, et aucune migration ne touche ce réglage.
- **Si un tel message passait, voici ce que l'app en ferait** (défense côté client) :
  - `schreibt` : ignoré si `von` n'est pas une clé de présence du canal (`src/modules/dispoteam/praesenzSpeicher.js:81-86`, appelé à `hooks.js:118`). Un intrus devrait aussi faire `track`, et il apparaîtrait alors dans la pile d'avatars ;
  - `gruppe` : déclenche `gruppeLaden()` sans aucune vérification (`hooks.js:120`). Des messages répétés provoqueraient des relectures, c'est-à-dire de la charge, mais aucune fuite ;
  - `broadcast.js` (`chat:*`, `user:*`, `anschlaege`, `sakra_kanal`) : tout message invalide les requêtes, avec un debounce de 500 ms (l. 37-47). Là aussi : charge possible, mais aucun contenu lu.

## 4. Conclusion pour M2

- Les ~4 000 sockets anonymes viennent très probablement de `rechte_rt`, ouvert sans session à chaque chargement de page (rechte.js:166-168). C'est la seule souscription qui part avant la connexion.
- D'après le code et le manifeste, ils ne reçoivent aucune donnée : publication réduite à 2 tables, aucun GRANT `anon`, policies `authenticated`.
- Coût réel : un websocket et un abonnement postgres_changes par page anonyme ouverte. Le serveur Realtime évalue chaque changement de `role_permissions` pour ces abonnés (rare).
- Le seul point ouvert est la question du canal PUBLIC de même nom (§ 3).

## 5. À faire, sans rien changer en prod sans GO (propositions, aucun code ici)

1. **Pour A (lecture seule, SQL)** :
   ```sql
   begin read only;
   select schemaname, tablename from pg_publication_tables where pubname = 'supabase_realtime' order by 1, 2;   -- attendu : app_state_signal, role_permissions
   select policyname, cmd, roles::text, qual, with_check from pg_policies where schemaname = 'realtime' and tablename = 'messages' order by 1;   -- attendu : 5 policies, toutes {authenticated}
   select grantee, privilege_type from information_schema.role_table_grants
    where table_schema = 'public' and table_name in ('app_state_signal', 'role_permissions') and grantee = 'anon';   -- attendu : 0 ligne
   rollback;
   ```
2. **Pour A (tableau de bord Realtime du projet)** : lire si l'accès public aux canaux est autorisé. S'il l'est, le passer à « canaux privés seulement » ferme la question du § 3. Tous les canaux qui émettent sont déjà privés ; `rechte_rt` et `app_state_rt` (postgres_changes, publics) devraient être vérifiés en staging avant tout changement.
3. **Correction possible (un lot, avec interrupteur AUS et banc)** : n'ouvrir `rechte_rt` qu'avec une session, dans `onAuthStateChange` (`s` présent), et le retirer à la déconnexion. Cela supprime les sockets anonymes. Les droits restent bien relus à la connexion, comme aujourd'hui (l. 170).
