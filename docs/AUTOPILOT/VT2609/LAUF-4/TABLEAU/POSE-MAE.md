# Kit de pose — migrations du lot `ma-erreichbarkeit` (LAUF 4)

- **Pour** : le coordinateur, qui pose avant le train 22.
- **Écrit le** 06.11.2026, depuis la tête relue `1b37d2c48` (branche `coord/mae-pose`, documentation seulement).
- **Fichiers** :
  - A = `supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql` (248 lignes) ;
  - B = `supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql` (347 lignes).
- **Rien n'est posé** : ni en staging, ni en prod.
- **Les empreintes** `md5(prosrc)` viennent de pglite. La transformation du banc (`ohneSupabaseExtension`) ne touche que les lignes `create extension pg_cron|pg_net`, jamais un corps de fonction : les empreintes valent donc pour la vraie base, si le fichier est joué tel quel.

---

## 1. Ordre exact et raison

| # | quoi | pourquoi |
|---|---|---|
| 0 | **Pré-contrôles** (§2.0), en lecture seule | `ma_fristen_glocken` doit être EXACTEMENT celle de `20261105050100`, sinon A écraserait le travail d'un autre lot. Les dépendances doivent exister. |
| 1 | les 6 de droits-fuites `20261106120000` … `120500`, si elles ne sont pas déjà posées | Ordre des numéros. A n'en dépend pas fonctionnellement (SECURITY DEFINER, lecture directe d'`app_state`), mais le registre des migrations doit rester monotone. |
| 2 | **A** `20261106120600` | Crée `bestaetigung_offen` (4 arg.) et `bestaetigung_erinnern`, et ajoute le 5e bloc « bestaetigung » à `ma_fristen_glocken`. |
| 3 | **B** `20261106150200`, dans la même séance que A | B REMPLACE `bestaetigung_offen` (même signature, + `ma_zelle`) et `bestaetigung_erinnern` (absence, liste `ohne:`), et crée les 6 autres fonctions. |
| 4 | le client, avec le train 22 | Il lit la RPC `bestaetigung_erinnerungen_woche` et écrit les clés `ohne:` (voir §4). |

**Ne jamais poser B avant A.** A, rejouée après B, remet l'ANCIENNE `bestaetigung_offen` et l'ANCIENNE `bestaetigung_erinnern`. D4 perdrait alors l'absence accordée et la liste `ohne:`, sans erreur visible. Si c'est arrivé : rejouer B, qui est idempotente (§3).

**Mode de pose conseillé** : un fichier = une transaction. Exemple :
```
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f A
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f B
```
- Ni A ni B ne contient de `begin` ou de `commit` au premier niveau (les seuls `begin` sont dans des corps plpgsql) : `--single-transaction` est donc compatible.
- Inscrire ensuite chaque version au registre `supabase_migrations.schema_migrations` (`20261106120600`, `20261106150200`), selon ta procédure habituelle.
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
  "pre_ma_fristen_glocken_md5": "select md5(prosrc) from pg_proc where oid = 'public.ma_fristen_glocken(date)'::regprocedure",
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
| `pre_ma_fristen_glocken_md5` | `c96419b54ae2cb4c0259ff45d29a1576` (version `20261105050100`, 4 blocs) | **STOP** : un autre lot l'a redéfinie, et A l'écraserait. Me prévenir : je refais le 5e bloc sur la version en place. |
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
| `ma_fristen_glocken(date)` | `e979a5746a843eb29b0c32bda5ed1cf0` | true | `search_path=public, pg_temp` |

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
| `bestaetigung_erinnern(timestamp with time zone)` | `45da63c5b31478207b77cdb34cda9c3a` | true |
| `bestaetigung_erinnerungen_woche(text)` | `19ed815cc330d67991fa137a0e7572b8` | true |
| `bestaetigung_iso_tag(text)` | `50ed39dcf95d484e3611231adffa1643` | false |
| `bestaetigung_name_norm(text)` | `be18d685224d16ec876ae3e2e8939538` | false |
| `bestaetigung_offen(timestamp with time zone,jsonb,jsonb,jsonb)` | `f351308865237d88883198033946049b` | true |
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

### 2.3 Premier passage réel (ou le lendemain matin)

```json
{
  "lauf_journal": "select typ, am, payload from event_log where typ like 'bestaetigung_erinnerung.%' and am > now() - interval '1 day' order by am desc limit 20",
  "lauf_cloches": "select count(*) cloches, count(distinct quelle_id) cles from notifications where typ = 'bestaetigung_erinnerung' and created_at > now() - interval '1 day'"
}
```
- `bestaetigung_erinnern()` rend `lauf` = `aus`, `nacht`, `quelle_unlesbar` (toujours journalisé) ou `gelaufen`, avec les compteurs `personen`, `erinnert`, `unveraendert`, `zurueckgezogen`, `ohne_ma`, `abwesenheit_ungueltig`, `antraege_unlesbar` et `freigaben_unlesbar`.
- Dans `cron.job_run_details`, le JSON de `ma_fristen_glocken` porte une clé `bestaetigung`.
- Ne l'appelle pas à la main en prod hors Notschalter : un appel à la main envoie de vraies cloches.

---

## 3. Preuve d'idempotence (pglite, codes nus)

- **Script** : `scratchpad/pose/idem.mjs` de la session du lot (recopié en annexe A). Il joue toutes les migrations du dépôt, puis `seed.sql`, avec `state:wa` et `state:conf2` lisibles. Ensuite :

| étape | code |
|---|---|
| `bestaetigung_erinnern` initial → `lauf=gelaufen` | 0 |
| B rejouée ×1, puis ×2 | 0, 0 |
| catalogue identique (signature, md5, SECURITY DEFINER, ACL, config, résultat) après B ×2 | 0 |
| paire A puis B, rejouée ×1, puis ×2 | 0, 0 |
| catalogue identique après la paire ×2 | 0 |
| `bestaetigung_erinnern` après les rejeux → `gelaufen` | 0 |
| A seule par-dessus B (retour arrière de B, §5) puis passage → `gelaufen` | 0, 0 |
| B reposée → catalogue identique à l'origine | 0 |
| **EXIT_IDEM** | **0** |

- **Joué deux fois de suite** (`idem1.log`, `idem2.log`) : `EXIT1=0`, `EXIT2=0`. Le script de l'annexe A, extrait de ce fichier et joué tel quel : `EXIT_IDEM=0`.
- **Toutes les requêtes JSON de §2** ont été jouées en pglite aux mêmes étapes (avant A, après A, après B) : aucune erreur, et les valeurs attendues ci-dessus sont celles obtenues. `cron.job` et le registre sont vides sous pglite, donc ces deux requêtes ne sont vérifiées qu'en syntaxe.
- **Bancs du lot qui couvrent aussi** :
  - le rejeu ;
  - la signature unique ;
  - les droits de la RPC ;
  - l'équivalence SQL ↔ `deckung.js`.
  
  Ils sont dans `lot-d4-abwesenheit-letzte-pglite.test.js` (35/35 à `1b37d2c48`).

---

## 4. Si le client part AVANT la migration (ou l'inverse)

**a) Client du train 22, ni A ni B posées.**
- La RPC `bestaetigung_erinnerungen_woche` n'existe pas : PostgREST répond par une erreur, et `erinnerungenWocheLesen` rend `null`.
- Le vermerk « (Letzte) Erinnerung gesendet am … » ne s'affiche pas. Il n'y a ni plantage ni fausse affirmation (bancs `lot-letzte-erinnerung-anzeige` : « refus ou panne → rien »).
- Côté serveur, D4 n'existe pas : aucune cloche. C'est l'état d'aujourd'hui. **Repli propre, pas de panne.**
- Le client écrit des clés `ohne:<tag>_<nom>` (valeur « b0:t2:p1,… ») dans `state:wa`. Aucun lecteur SQL actuel n'en souffre : le miroir KV est vu au point c, la projection MA au point d.

**b) A posée, B pas encore (ou B tombée).**
- D4 tourne sans le filtre d'absence et sans la liste `ohne:`. Une personne en congé accordé peut recevoir « Schicht bestätigen ». Une cellule devenue livrable après l'envoi, et jamais reçue, peut déclencher une cloche.
- La RPC est encore absente, donc il n'y a pas de vermerk.
- **Conseil** : poser A et B dans la même séance. Si B ne passe pas, mettre le Notschalter à `aus` jusqu'à sa pose.

**c) Miroir KV `wa` allumé** (`app_config.kv_spiegel.wa = 'an'`). C'est **indépendant des migrations, mais lié au client du tour 8**.
- `kvs_wa` découpe chaque clé de `state:wa` au premier `_`. Une clé `ohne:2026-11-09_jon doe` donnerait une ligne `wochenplan_versand` (`woche_tag = 'ohne:2026-11-09'`, `gesendet_am = now()`). C'est une ligne parasite, sans effet sur l'app, mais `kvs_wa_paritaet` resterait cohérent.
- Le miroir est éteint par défaut. **Si `pre_miroir_wa` = `'an'`, prévenez-moi avant le train** : j'ajoute au client un préfixe hors `state:wa`, ou je fais ignorer `ohne:` par `kvs_wa`.

**d) Projection MA (droits-fuites, `wkarte`)**.
- Une MA « Jon Doe » peut voir SA clé `ohne:<tag>_jon doe` : la liste de coordonnées de SES cellules orphelines, sans nom tiers.
- Dans la vue d'équipe, `split_part` donne un tag `ohne:…` qui ne correspond à aucune semaine : rien n'est montré.

**e) Ancien client (prod) et A+B posées.** Aucune clé `ohne:` n'est écrite, et `coalesce(…, '')` rend le comportement d'avant. Les migrations peuvent donc partir AVANT le client sans dommage.

---

## 5. Retour arrière si la pose échoue à mi-chemin

- **Dans un fichier** : avec `--single-transaction` (ou `db push`), une erreur annule tout le fichier. Il n'y a rien à défaire ; on corrige et on rejoue (les deux fichiers sont idempotents, §3).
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
- **Registre** : après un retour arrière, retirer la ou les versions de `supabase_migrations.schema_migrations` (ou `supabase migration repair --status reverted`).

---

## Annexe A — script d'idempotence (pglite, sans réseau)

```js
// node idem.mjs  → EXIT_IDEM=0
process.env.TZ = "Europe/Berlin";
const R = "/home/user/josan-app"; process.chdir(R);
const { PGlite } = await import(R + "/node_modules/@electric-sql/pglite/dist/index.js");
const { pgcrypto } = await import(R + "/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js");
const fs = await import("node:fs");
const { DECOR, SEED, migrationsListe, spielen } = await import(R + "/src/__tests__/bugs947/l15/_pglite-dekor.js");
const A = "20261106120600_lauf4_bestaetigung_erinnerung.sql";
const B = "20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql";
const KAT = `select p.oid::regprocedure::text sig, md5(p.prosrc) src, p.prosecdef sd, coalesce(p.proacl::text,'') acl,
  coalesce(array_to_string(p.proconfig, ','),'') cfg, pg_get_function_result(p.oid) res
  from pg_proc p where p.pronamespace='public'::regnamespace
  and (p.proname like 'bestaetigung\\_%' or p.proname = 'ma_fristen_glocken') order by 1`;
const db = new PGlite({ extensions: { pgcrypto } });
const kat = async () => JSON.stringify((await db.query(KAT)).rows);
const lauf = async () => (await db.query(`select public.bestaetigung_erinnern(timestamptz '2026-11-10 09:00+01') j`)).rows[0].j.lauf;
await db.exec(DECOR);
for (const f of migrationsListe()) await spielen(db, f);
await db.exec(fs.readFileSync(SEED, "utf8"));
await db.query(`insert into public.app_state (key, value) values ('state:wa','{}'),('state:conf2','{}')
  on conflict (key) do update set value = excluded.value`);
const k0 = await kat(); let code = 0;
await spielen(db, B); await spielen(db, B); if (await kat() !== k0) code = 1;
for (let i = 0; i < 2; i++) { await spielen(db, A); await spielen(db, B); } if (await kat() !== k0) code = 1;
if (await lauf() !== "gelaufen") code = 1;
await spielen(db, A); if (await lauf() !== "gelaufen") code = 1;     // A seule (retour de B)
await spielen(db, B); if (await kat() !== k0) code = 1;
console.log(`EXIT_IDEM=${code}`); await db.close(); process.exit(code);
```
