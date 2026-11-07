# Kit de pose — migrations du lot `ma-erreichbarkeit` (LAUF 4)

- **Pour** : le coordinateur, qui pose avant le train 22.
- **SOURCE DES FICHIERS (tour 10, k2)** : `coord/ma-erreichbarkeit` @ **`7e85e647b`** (tête `077e2e1c5` = ce commit + la ligne d'état). Les fichiers A, B, C, D de CET arbre (`supabase/migrations/`) en sont la copie exacte (blobs : A `25441b4`, B `1aa592f`, C `0c9d200`, D voir `git rev-parse 7e85e647b:supabase/migrations/20261106150700_lauf4_wa_ohne_umbenennen.sql`). Avant de poser : `git diff 7e85e647b origin/coord/mae-pose -- supabase/migrations/20261106120600* supabase/migrations/20261106150200* supabase/migrations/20261106150500* supabase/migrations/20261106150700*` doit être VIDE.
- **Écrit le** 06.11.2026, depuis la tête relue `1b37d2c48` (branche `coord/mae-pose`, documentation seulement). **Mis à jour au tour 9** (kv_spiegel.wa = « an » : la liste des orphelines passe dans `state:wa_ohne`, migration C).
- **Fichiers** :
  - A = `supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql` (248 lignes) ;
  - B = `supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql` (corrigée sur place au tour 9 : `bestaetigung_erinnern` lit `state:wa_ohne`) ;
  - C = `supabase/migrations/20261106150500_lauf4_wa_ohne_schluessel.sql` (tour 9 : UNE ligne de `app_state_schreibmatrix_ergaenzung`, dans un bloc `do` gardé : sans la table de S1, il ne fait rien et ne lève pas).
  - D = `supabase/migrations/20261106150700_lauf4_wa_ohne_umbenennen.sql` (tour 10, MJ1 de la relecture T9 : le renommage d'un MA emporte `state:wa_ohne` ; `mitarbeiter_umbenennen` de r33 + `wa_ohne_umbenennen_karte`).
  - B a encore changé au tour 10 (mi-1 : l'orpheline décalée se retrouve par son contenu, même règle que le client) : seule l'empreinte de `bestaetigung_offen` bouge (§2.2).
- **Rien n'est posé** : ni en staging, ni en prod.
- **Les empreintes** viennent de pglite : `src` = `md5(prosrc)`, `fd` = `md5(pg_get_functiondef(oid))` (la méthode du coordinateur ; vérifiée sur la prod pour `ma_fristen_glocken` : `8d5494c8…`). La transformation du banc (`ohneSupabaseExtension`) ne touche que les lignes `create extension pg_cron|pg_net`, jamais un corps de fonction : les empreintes valent donc pour la vraie base, si le fichier est joué tel quel.

---

## 1. Ordre exact et raison

| # | quoi | pourquoi |
|---|---|---|
| 0 | **Pré-contrôles** (§2.0), en lecture seule | `ma_fristen_glocken` doit être EXACTEMENT celle de `20261105050100`, sinon A écraserait le travail d'un autre lot. Les dépendances doivent exister. |
| 1 | les 6 de droits-fuites `20261106120000` … `120500`, si elles ne sont pas déjà posées | Ordre des numéros. A n'en dépend pas fonctionnellement (SECURITY DEFINER, lecture directe d'`app_state`), mais le registre des migrations doit rester monotone. |
| 2 | **A** `20261106120600` | Crée `bestaetigung_offen` (4 arg.) et `bestaetigung_erinnern`, et ajoute le 5e bloc « bestaetigung » à `ma_fristen_glocken`. |
| 3 | **B** `20261106150200`, dans la même séance que A | B REMPLACE `bestaetigung_offen` (même signature, + `ma_zelle`) et `bestaetigung_erinnern` (absence, liste `ohne:`), et crée les 6 autres fonctions. |
| 4 | **C** `20261106150500`, AVANT le client (rappel du coordinateur : la pose mae suit droits-fuites 120000–120500, puis 120600, 150200, 150500 ; elle n'entre pas au train 22) | Le droit d'écriture de `state:wa_ohne` (= celui de `state:wa`). Sans C, le client du tour 9 voit l'écriture de la liste refusée : il ne pose alors PAS l'heure d'envoi (voir §4). C est indépendante de A et B. |
| 4 bis | **D** `20261106150700`, avant ou avec le client | Après r33 `20261029110100` (en prod). Indépendante de A, B, C (sans ligne `state:wa_ohne`, la boucle passe). Sans D, un renommage en équipe recopie la clé d'envoi SANS sa liste : l'orpheline devenue livrable passe pour reçue (MJ1). Le client n'en dépend pas pour fonctionner. |
| 5 | le client, avec le train 22 | Il lit la RPC `bestaetigung_erinnerungen_woche`, écrit la liste des orphelines dans `state:wa_ohne` puis les clés d'envoi dans `state:wa` (voir §4). |

**Ne jamais poser B avant A.** A, rejouée après B, remet l'ANCIENNE `bestaetigung_offen` et l'ANCIENNE `bestaetigung_erinnern`. D4 perdrait alors l'absence accordée et la liste `ohne:`, sans erreur visible. Si c'est arrivé : rejouer B, qui est idempotente (§3).

**Mode de pose conseillé** : un fichier = une transaction. Exemple :
```
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f A
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f B
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f C
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f D
```
- Ni A, ni B, ni C, ni D ne contient de `begin` ou de `commit` au premier niveau (les seuls `begin` sont dans des corps plpgsql) : `--single-transaction` est donc compatible.
- Inscrire ensuite chaque version au registre `supabase_migrations.schema_migrations` (`20261106120600`, `20261106150200`, `20261106150500`, `20261106150700` — les QUATRE ; k1), selon ta procédure habituelle.
- Si tu passes par `supabase db push`, l'ordre se fait seul.

**Effet extérieur** : le prochain passage du job pg_cron `ma-fristen-glocken` (23 6 * * * UTC, soit 07:23 à Berlin) enverra de VRAIES cloches « Schicht bestätigen » aux MA, à J+1 et J+3 de l'envoi.
- Pour poser sans effet le temps de vérifier, coupe d'abord le Notschalter, puis rallume-le quand tout est vert :
  ```
  update app_config set value = value || '{"bestaetigung:erinnerung_server":"aus"}' where key = 'read_from'
  update app_config set value = value - 'bestaetigung:erinnerung_server' where key = 'read_from'
  ```
- Ces deux gestes sont des écritures : ils sont à toi.

---

## 2. Requêtes de vérification (lecture seule)

### 2.0 Avant la pose de A

```json
{
  "pre_ma_fristen_glocken_md5": "select md5(prosrc) src, md5(pg_get_functiondef(oid)) fd from pg_proc where oid = 'public.ma_fristen_glocken(date)'::regprocedure",
  "pre_lot_absent": "select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('bestaetigung_offen','bestaetigung_erinnern','bestaetigung_offen_anwesend','bestaetigung_abwesenheiten','bestaetigung_iso_tag','bestaetigung_trim','bestaetigung_name_norm','bestaetigung_erinnerungen_woche')",
  "pre_dependances": "select n, exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = n) from unnest(array['kv_ts','namens_schluessel','log_event','e6_glocke_setzen','app_state_drole','app_state_lese_recht','dok_ablauf_ma_glocken','uw_faellig_glocken','ln_unterschrift_erinnern','ln_unterschrift_fehlt_erinnern']) n",
  "pre_tables": "select n, to_regclass('public.' || n) is not null from unnest(array['app_state','app_config','event_log','notifications','mitarbeiter','plan_wochen','plan_bloecke','schichten','schicht_zeilen','app_state_dispo_profil']) n",
  "pre_cron": "select jobname, schedule, active from cron.job where jobname = 'ma-fristen-glocken'",
  "pre_registre": "select version from supabase_migrations.schema_migrations where version between '20261106120000' and '20261106159999' order by 1",
  "pre_miroir_wa": "select value ->> 'wa' from app_config where key = 'kv_spiegel'",
  "pre_notschalter": "select value ->> 'bestaetigung:erinnerung_server' from app_config where key = 'read_from'"
}
```

| requête | attendu | si ce n'est pas le cas |
|---|---|---|
| `pre_ma_fristen_glocken_md5` | src `c96419b54ae2cb4c0259ff45d29a1576`, fd `8d5494c8d3a5cf03c54848722a6d1f77` (version `20261105050100`, 4 blocs ; fd mesuré en prod le 06.11 : conforme) | **STOP** : un autre lot l'a redéfinie, et A l'écraserait. Me prévenir : je refais le 5e bloc sur la version en place. |
| `pre_lot_absent` | 0 ligne (première pose) | — |
| `pre_dependances`, `pre_tables` | tout à `true` | — |
| `pre_cron` | `23 6 * * *`, `active = true` | — |
| `pre_registre` | `120000` à `120500` présents (étape 1 faite) | — |
| `pre_miroir_wa` | `null` ou ≠ `'an'` | Si `'an'`, voir §4, point c. |

### 2.1 Après A

```json
{
  "a_signatures": "select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.prosecdef sd, array_to_string(p.proconfig, ',') cfg from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('bestaetigung_offen','bestaetigung_erinnern','ma_fristen_glocken') order by 1",
  "a_offen_une_seule_signature": "select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname = 'bestaetigung_offen'",
  "a_offen_colonnes": "select pg_get_function_result('public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)'::regprocedure)",
  "a_droits": "select r, f, has_function_privilege(r, f, 'execute') from unnest(array['anon','authenticated']) r, unnest(array['public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)','public.bestaetigung_erinnern(timestamptz)','public.ma_fristen_glocken(date)']) f",
  "a_bloc_bestaetigung": "select position('bestaetigung_erinnern' in prosrc) > 0 from pg_proc where oid = 'public.ma_fristen_glocken(date)'::regprocedure",
  "a_cron_inchange": "select jobname, schedule, active from cron.job where jobname = 'ma-fristen-glocken'"
}
```

Attendu après A :

| fonction | md5 | sd | cfg |
|---|---|---|---|
| `bestaetigung_erinnern(timestamp with time zone)` | `953e03b79fb30de64f1f036036767ca8` | true | `search_path=public, pg_temp` |
| `bestaetigung_offen(timestamp with time zone,jsonb,jsonb,jsonb)` | `e167dc2c4f8a79c6204f2507294be856` | true | `search_path=public, pg_temp` |
| `ma_fristen_glocken(date)` | `e979a5746a843eb29b0c32bda5ed1cf0` (fd `29dfeac8a30ed7ea7a8606ec80159419`) | true | `search_path=public, pg_temp` |

- `a_offen_une_seule_signature` = 1.
- `a_offen_colonnes` = `TABLE(tag text, wk text, name text, ma_id text, beginn timestamp without time zone, erst_gesendet timestamp with time zone)`.
- `a_droits` : `false` partout (EXECUTE retiré à public, anon et authenticated).
- `a_bloc_bestaetigung` = true. `a_cron_inchange` : comme avant.
- A ne crée ni policy, ni trigger, ni table, ni droit.

### 2.2 Après B

```json
{
  "b_signatures": "select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.prosecdef sd, coalesce(p.proacl::text, '') acl from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname in ('bestaetigung_offen','bestaetigung_erinnern','bestaetigung_offen_anwesend','bestaetigung_abwesenheiten','bestaetigung_iso_tag','bestaetigung_trim','bestaetigung_name_norm','bestaetigung_erinnerungen_woche','ma_fristen_glocken')) order by 1",
  "b_offen_une_seule_signature": "select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname = 'bestaetigung_offen'",
  "b_offen_colonnes": "select pg_get_function_result('public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)'::regprocedure)",
  "b_rpc_droits": "select r, has_function_privilege(r, 'public.bestaetigung_erinnerungen_woche(text)', 'execute') from unnest(array['anon','authenticated','service_role']) r",
  "b_internes_fermees": "select f, has_function_privilege('authenticated', f, 'execute') from unnest(array['public.bestaetigung_offen_anwesend(timestamptz,jsonb,jsonb,jsonb,jsonb,jsonb)','public.bestaetigung_abwesenheiten(jsonb,jsonb)','public.bestaetigung_iso_tag(text)','public.bestaetigung_trim(text)','public.bestaetigung_name_norm(text)','public.bestaetigung_erinnern(timestamptz)']) f",
  "b_fonctions_pures": "select public.bestaetigung_iso_tag('2026-02-30') is null as date_invalide, public.bestaetigung_iso_tag('2026-11-09') = '2026-11-09' as date_valide, public.bestaetigung_trim(E'\\t m7\\u00a0') = 'm7' as trim_unicode",
  "b_apercu_sans_effet": "select count(*) lignes, count(distinct ma_id) personnes from public.bestaetigung_offen(now(), (select value::jsonb from app_state where key = 'state:wa'), (select value::jsonb from app_state where key = 'state:conf2'), coalesce((select value::jsonb from app_state where key = 'state:conf'), '{}'))"
}
```

Attendu après B :

| fonction | md5 | sd |
|---|---|---|
| `bestaetigung_abwesenheiten(jsonb,jsonb)` | `90726196328fbfd1e56a83cc6a01b53b` | true |
| `bestaetigung_erinnern(timestamp with time zone)` | `a527b17598ce4dd346d725804e19e145` (fd `93000d0dd3df1a38c8db525fb8211430`) — tour 9 | true |
| `bestaetigung_erinnerungen_woche(text)` | `19ed815cc330d67991fa137a0e7572b8` | true |
| `bestaetigung_iso_tag(text)` | `50ed39dcf95d484e3611231adffa1643` | false |
| `bestaetigung_name_norm(text)` | `be18d685224d16ec876ae3e2e8939538` | false |
| `bestaetigung_offen(timestamp with time zone,jsonb,jsonb,jsonb)` | `4b2b1ac1cb0d2abb9970ef925db8aaf3` (fd `f8a44cf386e77582605772785791e41d`) — tour 10 : entrées « position@maId », l'orpheline décalée se retrouve par son contenu (même règle que le client), sinon liste périmée (mi-1). Les empreintes du tour 9 (`cb33d85…`/`41b328f…`) désignent l'ANCIEN fichier : ne pas poser. | true |
| `bestaetigung_offen_anwesend(timestamp with time zone,jsonb,jsonb,jsonb,jsonb,jsonb)` | `64ed77d7b8daf9db590619904f83b317` | true |
| `bestaetigung_trim(text)` | `9a0613d6eff8c9eb10aa75263d32a6c0` | false |
| `ma_fristen_glocken(date)` | `e979a5746a843eb29b0c32bda5ed1cf0` (inchangée par B) | true |

- Toutes ces fonctions ont `search_path=public, pg_temp`.
- `b_offen_une_seule_signature` = 1. `b_offen_colonnes` : celles de A, plus `ma_zelle text` à la fin.
- `b_rpc_droits` : anon `false`, authenticated `true`, service_role `true`. La RPC renvoie 42501 à un appelant qui n'est pas Dispo avec `plan.select` (prouvé au banc).
- `b_internes_fermees` : `false` partout.
- `b_fonctions_pures` : `date_invalide`, `date_valide` et `trim_unicode` à `true`.
- `b_apercu_sans_effet` : `bestaetigung_offen` est `stable` et n'écrit rien. Cette requête donne l'ordre de grandeur des cellules « offen » avant le filtre d'absence (le vrai lot de cloches est plus petit). Si `state:wa` porte un `\u0000`, le cast tombe : cela ne prouve rien contre la pose, car `bestaetigung_erinnern` nettoie ce caractère elle-même.
- B ne crée ni policy, ni trigger, ni table. Elle ne pose qu'un seul GRANT (la RPC ci-dessus).

### 2.2 bis Après C

```json
{
  "c_ligne": "select muster, recht from public.app_state_schreibmatrix_ergaenzung where muster in ('state:wa', 'state:wa_ohne') order by 1",
  "c_ma_ferme": "select count(*) from public.app_state_ma_leseliste l where 'state:wa_ohne' like replace(l.muster, '*', '%')",
  "c_aucun_miroir": "select count(*) from public.kv_spiegel_quellen where schluessel = 'state:wa_ohne'"
}
```
- `c_ligne` : deux lignes, avec le MÊME `recht` (`schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|sonder.wa_bestaetigen` en pglite).
- `c_ma_ferme` = 0 : le MA ne la lit pas (ni liste blanche, ni eigen_spec, ni ma_schreibregel).
- `c_aucun_miroir` = 0 : aucune ligne de table ne naît de `state:wa_ohne`.
- Une fois le client parti : `state:wa` ne doit porter AUCUNE clé `ohne:` :
  `select count(*) from jsonb_object_keys((select value::jsonb from app_state where key = 'state:wa')) k where k like 'ohne:%'` = 0 ;
  et `select count(*) from wochenplan_versand where woche_tag like 'ohne:%'` = 0.

### 2.2 ter Après D

```json
{
  "d_fonctions": "select p.oid::regprocedure::text sig, md5(p.prosrc) src, md5(pg_get_functiondef(p.oid)) fd, p.prosecdef sd, coalesce(p.proacl::text, '') acl from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('mitarbeiter_umbenennen', 'wa_ohne_umbenennen_karte', 'r33_umbenennen_karte') order by 1",
  "d_wa_ohne_dans_la_cascade": "select position('state:wa_ohne' in prosrc) > 0 from pg_proc where proname = 'mitarbeiter_umbenennen' and pronamespace = 'public'::regnamespace",
  "d_regle": "select public.wa_ohne_umbenennen_karte('{\"t_jon doe\":\"b0:t2:p1@,b0:t0:p0@ma-7\"}'::jsonb, public.namens_schluessel('Jon Doe'), 'Jonathan Doe', 'ma-9')"
}
```

| fonction | src | fd | sd |
|---|---|---|---|
| `mitarbeiter_umbenennen(text,text,text)` | `5db1e3f33b7a702489960370efda2db8` | `615bb112d76f5ec4491f99a3d20becbc` | true |
| `wa_ohne_umbenennen_karte(jsonb,text,text,text)` | `4151c40e0170611eff4fa7fbc650689f` | `e52098a8571506f8abbdf59f0299afb8` | false |
| `r33_umbenennen_karte(jsonb,text,text,text)` | `5e5e994841b6684aa7f6276c4b97ed41` (INCHANGÉE par D) | `b0082344d05e787f1b636bbf93bbf7ae` | false |

- `d_wa_ohne_dans_la_cascade` = true.
- `d_regle` : `zahl` = 1, `karte` = `{"t_jon doe": "b0:t0:p0@ma-7", "t_jonathan doe": "b0:t2:p1@"}` (l'ordre des clés est celui de jsonb) : l'entrée sans maId suit la cellule renommée ; celle de ma-7 reste.
- Droits : comme r33 (`mitarbeiter_umbenennen` et `wa_ohne_umbenennen_karte` : `authenticated`, `service_role` ; ni `anon` ni `public`).
- **Sauvegarde (MJ4)** : rien à poser — `state:wa_ohne` entre dans `BACKUP_KEYS` côté client (`src/lib/backup.js`).

### 2.3 Premier passage réel (ou le lendemain matin)

```json
{
  "lauf_journal": "select typ, am, payload from event_log where typ like 'bestaetigung_erinnerung.%' and am > now() - interval '1 day' order by am desc limit 20",
  "lauf_cloches": "select count(*) cloches, count(distinct quelle_id) cles from notifications where typ = 'bestaetigung_erinnerung' and created_at > now() - interval '1 day'"
}
```
- `bestaetigung_erinnern()` rend `lauf` = `aus`, `nacht`, `quelle_unlesbar` (toujours journalisé) ou `gelaufen`, avec les compteurs `personen`, `erinnert`, `unveraendert`, `zurueckgezogen`, `ohne_ma`, `abwesenheit_ungueltig`, `antraege_unlesbar`, `freigaben_unlesbar` et `ohne_liste_unlesbar` (tour 9 : `state:wa_ohne` illisible ou pas un objet → la liste est ignorée, et c'est dit).
- Dans `cron.job_run_details`, le JSON de `ma_fristen_glocken` porte une clé `bestaetigung`.
- Ne l'appelle pas à la main en prod hors Notschalter : un appel à la main envoie de vraies cloches.

---

## 3. Preuve d'idempotence (pglite, codes nus)

- **Tour 10** : `scratchpad/pose/idem10.mjs` = `idem9.mjs` + D (D rejouée ×2 ; A, B, C, D rejouées ×2 ; catalogue étendu à `mitarbeiter_umbenennen`, `wa_ohne_umbenennen_karte`, `r33_umbenennen_karte`), avec 120510 de `origin/coord/droits-fuites` copiée le temps du jeu. `C_x2=0 D_x2=0 B_x2=0 ABCD_x2=0`, `lauf=gelaufen ohne_liste_unlesbar=false`, `A_seule lauf=gelaufen`, `B_reposee=0`, `C_retour_puis_repose=0`, **`EXIT_IDEM=0`**, joué deux fois (`E1=0`, `E2=0`, sorties identiques). Bancs : `tour10-t9-majeurs-pglite.test.js` 6/6 (rouge d'avant mesuré : r33 seule laisse la liste sous l'ancien nom ; parité SQL = JS sur 300 cartes), `lot-d4-abwesenheit-letzte-pglite.test.js` 43/43.
- **Script** : `scratchpad/pose/idem9.mjs` de la session du lot (recopié en annexe A). Il joue toutes les migrations du dépôt (A, B, C comprises), puis `seed.sql`, avec `state:wa`, `state:conf2` et `state:wa_ohne` lisibles. Catalogue comparé : signature, `md5(prosrc)`, `md5(pg_get_functiondef)`, SECURITY DEFINER, ACL, config, résultat, et les lignes `state:wa` / `state:wa_ohne` de l'Ergänzung.

| étape | code |
|---|---|
| C rejouée ×2 → catalogue identique | 0 |
| B rejouée ×2 → catalogue identique | 0 |
| A puis B puis C, rejouées ×2 → catalogue identique | 0 |
| `bestaetigung_erinnern` après les rejeux → `gelaufen`, `ohne_liste_unlesbar=false` | 0 |
| A seule par-dessus B (retour arrière de B, §5) puis passage → `gelaufen` | 0 |
| B reposée → catalogue identique | 0 |
| ligne C retirée (retour arrière de C) puis C reposée → catalogue identique | 0 |
| **EXIT_IDEM** | **0** |

- **Joué deux fois de suite** (`idem9-1.log`, `idem9-2.log`) : `EXIT1=0`, `EXIT2=0`.
- **Toutes les requêtes JSON de §2** ont été jouées en pglite aux mêmes étapes (avant A, après A, après B) : aucune erreur, et les valeurs attendues ci-dessus sont celles obtenues. `cron.job` et le registre sont vides sous pglite, donc ces deux requêtes ne sont vérifiées qu'en syntaxe.
- **Bancs du lot qui couvrent aussi** :
  - le rejeu ;
  - la signature unique ;
  - les droits de la RPC ;
  - l'équivalence SQL ↔ `deckung.js`.
  
  Ils sont dans `lot-d4-abwesenheit-letzte-pglite.test.js` (38/38 au tour 9, dont la lecture de `state:wa_ohne`) et `tour9-wa-ohne-kv-spiegel-pglite.test.js` (miroir `wa` = « an », porte de C).

---

## 4. Si le client part AVANT la migration (ou l'inverse)

**a) Client du train 22, ni A ni B posées.**
- La RPC `bestaetigung_erinnerungen_woche` n'existe pas : PostgREST répond par une erreur, et `erinnerungenWocheLesen` rend `null`.
- Le vermerk « (Letzte) Erinnerung gesendet am … » ne s'affiche pas. Il n'y a ni plantage ni fausse affirmation (bancs `lot-letzte-erinnerung-anzeige` : « refus ou panne → rien »).
- Côté serveur, D4 n'existe pas : aucune cloche. C'est l'état d'aujourd'hui. **Repli propre, pas de panne.**
- Le client du tour 9 n'écrit plus RIEN de `ohne:` dans `state:wa` : la liste des orphelines va dans `state:wa_ohne` (point c).

**b) A posée, B pas encore (ou B tombée).**
- D4 tourne sans le filtre d'absence et sans la liste `ohne:`. Une personne en congé accordé peut recevoir « Schicht bestätigen ». Une cellule devenue livrable après l'envoi, et jamais reçue, peut déclencher une cloche.
- La RPC est encore absente, donc il n'y a pas de vermerk.
- **Conseil** : poser A et B dans la même séance. Si B ne passe pas, mettre le Notschalter à `aus` jusqu'à sa pose.

**c) C et le miroir KV `wa` (allumé en prod, mesure du 06.11).**
- Le tour 9 a sorti la liste des orphelines de `state:wa` : elle vit dans `state:wa_ohne`, que le miroir ne copie pas. `state:wa` ne porte plus que des clés d'envoi, donc `wochenplan_versand` ne reçoit plus de semaine « ohne:… », et la relecture par tables reste exacte (banc `tour9-…` ③, `kvs_wa_paritaet` à 0).
- **Client du tour 9 SANS C** : la Dispo voit l'écriture de `state:wa_ohne` refusée (S1 : « clé sans ligne → false »). Le client n'écrit alors PAS les clés d'envoi : l'écran dit « Sendezeit nicht gespeichert — bitte erneut senden » (wa.me) ou « Versand unvollständig » (in-app), et les cellules restent « à envoyer ». Rien de faux ne s'écrit, mais l'envoi ne se solde pas. **C doit donc précéder le client.**
- C sans le client du tour 9 : sans effet (une ligne de réglage que personne n'utilise).

**d) Projection MA.** Le MA ne lit pas `state:wa_ohne` (`c_ma_ferme`). Dans `state:wa`, il n'y a plus de clé `ohne:`.

**e) Ancien client (prod) et A+B+C posées.** Aucune liste n'est écrite (`state:wa_ohne` absente → liste vide, `ohne_liste_unlesbar=false`) : le comportement d'avant. Les migrations peuvent donc partir AVANT le client sans dommage.

---

## 5. Retour arrière si la pose échoue à mi-chemin

- **Dans un fichier** : avec `--single-transaction` (ou `db push`), une erreur annule tout le fichier. Il n'y a rien à défaire ; on corrige et on rejoue (les QUATRE fichiers A, B, C, D sont idempotents, §3).
- **Entre A et B** (A posée, B tombée) : l'état est cohérent et a été joué au banc (§3, « A seule »).
  - Notschalter à `aus`.
  - Puis, au choix : reposer B une fois corrigée, ou retirer A ci-dessous.
- **Retirer B** (revenir à A seule) :
  ```sql
  begin;
  \i supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql
  drop function if exists public.bestaetigung_erinnerungen_woche(text);
  drop function if exists public.bestaetigung_offen_anwesend(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb);
  drop function if exists public.bestaetigung_abwesenheiten(jsonb, jsonb);
  drop function if exists public.bestaetigung_iso_tag(text);
  drop function if exists public.bestaetigung_name_norm(text);
  drop function if exists public.bestaetigung_trim(text);
  commit;
  ```
  Contrôle : les md5 de §2.1 et `a_offen_colonnes` (sans `ma_zelle`).
- **Retirer A** (revenir à l'état d'avant le lot) :
  ```sql
  begin;
  -- remettre ma_fristen_glocken à 4 blocs : lignes 154-174 de
  -- supabase/migrations/20261105050100_audit_e6_ln_unterschrift_fehlt_erinnerung.sql (cette section SEULE)
  drop function if exists public.bestaetigung_erinnern(timestamptz);
  drop function if exists public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb);
  commit;
  ```
  - Rejouer seulement cette section de `050100`, pas le fichier entier.
  - Contrôle : `pre_ma_fristen_glocken_md5` = `c96419b54ae2cb4c0259ff45d29a1576` et `pre_lot_absent` = 0 ligne.
  - Les cloches déjà envoyées restent dans `notifications`. Le retour arrière ne les retire pas : le lot ne supprime jamais, il retire seulement.
- **Retirer C** : `delete from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa_ohne';`. À ne faire qu'avec un client SANS le tour 9 : sinon ses envois ne se soldent plus (§4 c).
- **Retirer D** : rejouer la fonction `mitarbeiter_umbenennen` de `20261029110100` (de `create or replace function public.mitarbeiter_umbenennen` à la fin du fichier : fonction, revoke, grant, comment), puis `drop function if exists public.wa_ohne_umbenennen_karte(jsonb, text, text, text);`. Contrôle : `d_wa_ohne_dans_la_cascade` = false. Effet : un renommage en équipe ne porte plus la liste (le repli client, lui, la porte toujours).
- **Registre** : après un retour arrière, retirer la ou les versions de `supabase_migrations.schema_migrations` (ou `supabase migration repair --status reverted`).

---

## Annexe A — script d'idempotence (pglite, sans réseau)

```js
// node idem9.mjs  → EXIT_IDEM=0
process.env.TZ = "Europe/Berlin";
const R = "/home/user/josan-app"; process.chdir(R);
const { PGlite } = await import(R + "/node_modules/@electric-sql/pglite/dist/index.js");
const { pgcrypto } = await import(R + "/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js");
const fs = await import("node:fs");
const { DECOR, SEED, migrationsListe, spielen } = await import(R + "/src/__tests__/bugs947/l15/_pglite-dekor.js");
const A = "20261106120600_lauf4_bestaetigung_erinnerung.sql";
const B = "20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql";
const C = "20261106150500_lauf4_wa_ohne_schluessel.sql";
const KAT = `select p.oid::regprocedure::text sig, md5(p.prosrc) src, md5(pg_get_functiondef(p.oid)) fd, p.prosecdef sd, coalesce(p.proacl::text,'') acl,
  coalesce(array_to_string(p.proconfig, ','),'') cfg, pg_get_function_result(p.oid) res
  from pg_proc p where p.pronamespace='public'::regnamespace
  and (p.proname like 'bestaetigung\\_%' or p.proname = 'ma_fristen_glocken') order by 1`;
const ERG = `select muster, recht, notiz from public.app_state_schreibmatrix_ergaenzung where muster in ('state:wa','state:wa_ohne') order by 1`;
const db = new PGlite({ extensions: { pgcrypto } });
const kat = async () => JSON.stringify([(await db.query(KAT)).rows, (await db.query(ERG)).rows]);
const lauf = async () => (await db.query(`select public.bestaetigung_erinnern(timestamptz '2026-11-10 09:00+01') j`)).rows[0].j;
await db.exec(DECOR);
for (const f of migrationsListe()) await spielen(db, f);
await db.exec(fs.readFileSync(SEED, "utf8"));
await db.query(`insert into public.app_state (key, value) values ('state:wa','{}'),('state:conf2','{}'),('state:wa_ohne','{}')
  on conflict (key) do update set value = excluded.value`);
const k0 = await kat(); let code = 0; const out = [];
for (const r of (await db.query(KAT)).rows) out.push(`K ${r.sig} src=${r.src} fd=${r.fd}`);
for (const r of (await db.query(ERG)).rows) out.push(`E ${r.muster} = ${r.recht}`);
const pruef = async (n) => { const g = (await kat()) === k0; out.push(`${n}=${g ? 0 : 1}`); if (!g) code = 1; };
await spielen(db, C); await spielen(db, C); await pruef("C_x2");
await spielen(db, B); await spielen(db, B); await pruef("B_x2");
for (let i = 0; i < 2; i++) { await spielen(db, A); await spielen(db, B); await spielen(db, C); } await pruef("ABC_x2");
let j = await lauf(); out.push(`lauf=${j.lauf} ohne_liste_unlesbar=${j.ohne_liste_unlesbar}`); if (j.lauf !== "gelaufen") code = 1;
await spielen(db, A); j = await lauf(); out.push(`A_seule lauf=${j.lauf}`); if (j.lauf !== "gelaufen") code = 1;
await spielen(db, B); await pruef("B_reposee");
await db.query(`delete from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa_ohne'`);
await spielen(db, C); await pruef("C_retour_puis_repose");
console.log(out.join("\n")); console.log(`EXIT_IDEM=${code}`); await db.close(); process.exit(code);
```
