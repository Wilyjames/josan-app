// =============================================================================
// supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026,
// transmise par la coordination) : la Dublette rbz4cl6 est FUSIONNÉE dans la
// fiche de la même personne. Une fiche reste, l'autre passe aktiv = false
// (jamais supprimée), ce qu'elle porte est rattaché à celle qui reste.
//
// MESURÉ EN PRODUCTION (lecture seule, 27.10) — deux lignes `mitarbeiter`
// pour cette personne (pas trois) :
//  · la CIBLE : la fiche d'app:stammdaten du même nom (son id porte le nom de
//    la personne : il n'entre pas dans le dépôt, le script la retrouve par
//    namens_schluessel). Elle porte la fiche du KV (14 champs), 18 taux, les
//    lignes de plan et les confirmations des tables, msgs, verf, notation,
//    fuhrpark ; sa ligne est aktiv = false (« ausgetreten laut Register »,
//    alors que le KV la tient pour active) ; son compte n'a jamais servi ;
//  · la DUBLETTE rbz4cl6 : ligne de table seule (née dans l'application le
//    19.10, pas de fiche au KV), active ; elle porte le compte UTILISÉ, 4
//    cellules de plan (maId), 2 pièces (maDokumente), 2 cloches (ma:rbz4cl6),
//    une entrée maFunktionen égale à celle de la cible.
//  → garde la CIBLE (le plus de données) ; le compte utilisé passe sur elle
//    (même règle que la décision P1 : le compte qui sert garde la fiche).
//
// LE GESTE, en une transaction :
//  ① KV — chaque clé qui cite "rbz4cl6" ou "ma:rbz4cl6" (hors historique :
//    state:eventlog*, backup:*), réécrite sous la cible, CAS sur sa version
//    comme l'application : la chaîne exacte dans les valeurs ; une clé d'objet
//    de premier niveau "rbz4cl6" (ex. maFunktionen) FUSIONNÉE dans celle de la
//    cible — deux listes : leur union ; deux valeurs égales : une ; deux
//    valeurs différentes : la cible garde la sienne, celle de la Dublette reste
//    dans la sauvegarde et le trockenlauf la NOMME (konflikte). Une clé
//    "rbz4cl6" plus profonde : rien n'est écrit.
//    Les cartes clefées par le NOM (conf, conf2, wa, durchfuehrung, antraege) :
//    même nom des deux côtés, rien à faire (umbenennenPlan rend « nichts »).
//  ② la fiche KV de la cible : funktionen = union des deux lignes ;
//  ③ tables : cible aktiv = true, funktionen = union ; Dublette aktiv = false ;
//    le compte de la Dublette → mitarbeiter_id / mitarbeiter_uuid de la cible ;
//    un compte de la cible qui ne s'est JAMAIS connecté perd son lien
//    (mitarbeiter_uuid = null, rien n'est supprimé). Si une autre table cite la
//    ligne de la Dublette (clé étrangère), rien n'est écrit.
//  · AVANT d'écrire : sauvegarde (s0x_sicherung._backup_dublette_rbz4cl6_20261027 :
//    chaque valeur KV et chaque ligne d'avant), une ligne de journal par geste.
//  · `--erwartet <n>` : le nombre de clés KV que le trockenlauf a comptées.
//
//   node supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs --ref <ref>                    trockenlauf
//   node supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs --ref <ref> --mit-namen        idem, id de la cible en sortie LOCALE
//   node supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs --ref <ref> --ja --erwartet <n> écrire (Deploy-Agent)
//   node supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs --ref <ref> --rollback --ja
//   node supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs --rollback                     imprime le SQL du retour
// Aucun nom n'entre dans le dépôt ; le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const DUBLETTE = "rbz4cl6";
export const SCHEMA = "s0x_sicherung";
export const SICHERUNG = `${SCHEMA}._backup_dublette_rbz4cl6_20261027`;
export const GRUND = "Dublette rbz4cl6 zusammengeführt, Entscheidung Inhaber 27.10.";
export const QUELLE_KEY = "dublette_rbz4cl6_zusammenfuehren";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const D = lit(DUBLETTE);
const DQ = lit(`"${DUBLETTE}"`);
const DMQ = lit(`"ma:${DUBLETTE}"`);

/** La cible, la Dublette, les comptes, les clés KV touchées. Lecture seule. */
export const LAGE_CTE = `
  dub as (select m.* from public.mitarbeiter m where m.source_key = ${D}),
  sd as (select a.value::jsonb v from public.app_state a where a.key = 'app:stammdaten'),
  fichen as (
    select f from sd, jsonb_array_elements(case when jsonb_typeof(sd.v -> 'mitarbeiter') = 'array' then sd.v -> 'mitarbeiter' else '[]' end) f
     where jsonb_typeof(f) = 'object' and f ->> 'id' is distinct from ${D}),
  ziel_fiche as (
    select f from fichen, dub
     where jsonb_typeof(f -> 'name') = 'string'
       and public.namens_schluessel(f ->> 'name') = public.namens_schluessel(dub.name)),
  ziel as (select m.* from public.mitarbeiter m join ziel_fiche z on m.source_key = z.f ->> 'id'
            where m.deleted_at is null),
  konten as (
    select p.id, p.mitarbeiter_id, p.mitarbeiter_uuid,
           exists (select 1 from auth.users u where u.id = p.id and u.last_sign_in_at is not null) as genutzt,
           case when p.mitarbeiter_uuid = (select id from dub) or p.mitarbeiter_id = ${D} then 'dublette'
                else 'ziel' end as seite
      from public.profiles p
     where p.mitarbeiter_uuid in (select id from dub union all select id from ziel)
        or p.mitarbeiter_id = ${D} or p.mitarbeiter_id in (select source_key from ziel)),
  kv as (
    select a.key, a.version,
           (length(a.value) - length(replace(a.value, ${DQ}, ''))) / length(${DQ}) as treffer,
           (length(a.value) - length(replace(a.value, ${DMQ}, ''))) / length(${DMQ}) as treffer_ma,
           (length(a.value) - length(replace(a.value, ${lit(`"${DUBLETTE}":`)}, ''))) / length(${lit(`"${DUBLETTE}":`)}) as als_schluessel,
           (select count(*) from jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}' end) t
             where jsonb_typeof(t.value) = 'object' and t.value ? ${D}) as oben_schluessel
      from public.app_state a
     where (position(${DQ} in a.value) > 0 or position(${DMQ} in a.value) > 0)
       and a.key not like 'state:eventlog%' and a.key not like 'backup:%'),
  fremd as (
    select cl.relname || '.' || att.attname as spalte
      from pg_constraint co
      join pg_class cl on cl.oid = co.conrelid
      join pg_attribute att on att.attrelid = co.conrelid and att.attnum = co.conkey[1]
     where co.contype = 'f' and co.confrelid = 'public.mitarbeiter'::regclass
       and cl.relname <> 'profiles')`;

/** Les citations de la Dublette dans les autres tables : la liste des clés
 *  étrangères vient du trockenlauf, le compte se fait ici (lecture seule). */
export function fremdZaehlenSql(spalten) {
  const teile = (spalten || []).map((sp) => {
    const [t, c] = String(sp).split(".");
    if (!/^[a-z0-9_]+$/.test(t || "") || !/^[a-z0-9_]+$/.test(c || "")) throw new Error("spalte inattendue : " + sp);
    return `select ${lit(sp)} spalte, count(*)::int n from public.${t} where ${c} = (select id from public.mitarbeiter where source_key = ${D})`;
  });
  if (!teile.length) return "select null::text spalte, 0 n where false";
  return `select * from (${teile.join(" union all ")}) x where n > 0`;
}

export function trockenSql() {
  return `with ${LAGE_CTE}
  select jsonb_build_object(
    'dublette_da', (select count(*) from dub),
    'dublette_aktiv', (select bool_and(aktiv) from dub),
    'ziel_fichen', (select count(*) from ziel_fiche),
    'ziel_zeilen', (select count(*) from ziel),
    'ziel_id', (select source_key from ziel limit 1),
    'ziel_aktiv', (select bool_and(aktiv) from ziel),
    'funktionen_dublette', (select to_jsonb(funktionen) from dub),
    'funktionen_ziel', (select to_jsonb(funktionen) from ziel limit 1),
    'konten', (select coalesce(jsonb_agg(jsonb_build_object('konto', left(id::text, 8), 'seite', seite, 'genutzt', genutzt,
                                          'verknuepft', mitarbeiter_uuid is not null) order by seite, id), '[]') from konten),
    'kv', (select coalesce(jsonb_agg(jsonb_build_object('key', key, 'treffer', treffer, 'ma', treffer_ma,
                                      'als_schluessel', als_schluessel, 'oben', oben_schluessel) order by key), '[]') from kv),
    'kv_schluessel', (select count(*) from kv),
    'tief_verschachtelt', (select count(*) from kv where als_schluessel > oben_schluessel),
    'konflikte', (select coalesce(jsonb_agg(kv.key || ' · ' || t.key), '[]')
                    from kv, public.app_state a, jsonb_each(a.value::jsonb) t, ziel
                   where a.key = kv.key and kv.oben_schluessel > 0 and jsonb_typeof(t.value) = 'object'
                     and t.value ? ${D} and t.value ? ziel.source_key
                     and jsonb_typeof(t.value -> ${D}) <> 'array'
                     and (t.value -> ${D}) is distinct from (t.value -> ziel.source_key)),
    'fremde_spalten', (select coalesce(jsonb_agg(spalte order by spalte), '[]') from fremd),
    'schon_gelaufen', (to_regclass(${lit(SICHERUNG)}) is not null)) as lage`;
}

/** Les clés étrangères vers mitarbeiter, hors profiles : comptées dans le bloc
 *  d'écriture (dynamique), pour refuser si la Dublette y est citée. */
const FREMD_PRUEFEN = `
  for v_fk in
    select n.nspname, cl.relname, att.attname
      from pg_constraint co
      join pg_class cl on cl.oid = co.conrelid
      join pg_namespace n on n.oid = cl.relnamespace
      join pg_attribute att on att.attrelid = co.conrelid and att.attnum = co.conkey[1]
     where co.contype = 'f' and co.confrelid = 'public.mitarbeiter'::regclass and cl.relname <> 'profiles'
  loop
    execute format('select count(*) from %I.%I where %I = $1', v_fk.nspname, v_fk.relname, v_fk.attname)
      into v_n using v_dub.id;
    if v_n > 0 then
      raise exception 'Dublette : %.% cite encore la ligne de la Dublette (% fois) — rien n''est écrit', v_fk.relname, v_fk.attname, v_n;
    end if;
  end loop;`;

export function anwendenSql({ erwartet, akteur = "Deploy-Agent (Dublette rbz4cl6)" }) {
  if (!Number.isInteger(erwartet) || erwartet < 0) throw new Error("erwartet : nombre entier attendu");
  return `do $dz$
declare
  v_dub  public.mitarbeiter;
  v_ziel public.mitarbeiter;
  v_n    int;
  v_fk   record;
  v_k    record;
  v_t    record;
  v_wert jsonb;
  v_text text;
  v_fkt  text[];
  v_genutzt_dub boolean;
begin
  if to_regclass(${lit(SICHERUNG)}) is not null then
    raise exception 'Dublette : la sauvegarde existe déjà — fusion déjà passée, rien n''est écrit';
  end if;

  -- ① la cible et la Dublette, uniques
  select * into v_dub from public.mitarbeiter where source_key = ${D} and deleted_at is null;
  if v_dub.id is null then raise exception 'Dublette : la ligne ${DUBLETTE} manque — rien n''est écrit'; end if;
  with ${LAGE_CTE} select count(*) into v_n from ziel;
  if v_n <> 1 then
    raise exception 'Dublette : % fiche(s) cible(s) du même nom (une attendue) — rien n''est écrit', v_n;
  end if;
  with ${LAGE_CTE} select m.* into v_ziel from public.mitarbeiter m where m.id = (select id from ziel);
  ${FREMD_PRUEFEN}

  -- les comptes : le compte de la Dublette doit être celui qui sert
  select bool_or(genutzt) into v_genutzt_dub from (with ${LAGE_CTE} select * from konten where seite = 'dublette') x;
  with ${LAGE_CTE} select count(*) into v_n from konten where seite = 'ziel' and genutzt;
  if v_n > 0 and coalesce(v_genutzt_dub, false) then
    raise exception 'Dublette : un compte de chaque côté s''est déjà connecté — à trancher, rien n''est écrit';
  end if;

  -- les clés KV, recomptées
  with ${LAGE_CTE} select count(*) into v_n from kv;
  if v_n <> ${erwartet} then
    raise exception 'Dublette : % clé(s) KV à réécrire, le trockenlauf en comptait ${erwartet} — rien n''est écrit', v_n;
  end if;
  with ${LAGE_CTE} select count(*) into v_n from kv where als_schluessel > oben_schluessel;
  if v_n > 0 then
    raise exception 'Dublette : % clé(s) KV portent "${DUBLETTE}" comme clé d''objet profonde — rien n''est écrit', v_n;
  end if;

  -- ② la sauvegarde
  create schema if not exists ${SCHEMA};
  revoke all on schema ${SCHEMA} from public;
  execute 'create table ${SICHERUNG} (art text not null, schluessel text not null, alt jsonb, alt_text text,
             version_alt bigint, version_neu bigint, gesichert_am timestamptz not null default now())';
  execute 'insert into ${SICHERUNG} (art, schluessel, alt)
             select ''mitarbeiter'', m.id::text, jsonb_build_object(''aktiv'', m.aktiv, ''funktionen'', to_jsonb(m.funktionen),
                                                                   ''migration_status'', m.migration_status)
               from public.mitarbeiter m where m.id in ($1, $2)' using v_dub.id, v_ziel.id;
  execute 'insert into ${SICHERUNG} (art, schluessel, alt)
             select ''profil'', p.id::text, jsonb_build_object(''mitarbeiter_id'', p.mitarbeiter_id, ''mitarbeiter_uuid'', p.mitarbeiter_uuid)
               from public.profiles p
              where p.mitarbeiter_uuid in ($1, $2) or p.mitarbeiter_id in ($3, $4)'
    using v_dub.id, v_ziel.id, v_dub.source_key, v_ziel.source_key;

  -- ③ le KV, clé par clé, CAS sur la version lue
  for v_k in
    with ${LAGE_CTE} select key, version from kv order by key
  loop
    select a.value into v_text from public.app_state a where a.key = v_k.key and a.version is not distinct from v_k.version for update;
    if v_text is null then raise exception 'Dublette : % a bougé pendant la fusion — rien n''est écrit', v_k.key; end if;
    execute 'insert into ${SICHERUNG} (art, schluessel, alt_text, version_alt) values (''kv'', $1, $2, $3)'
      using v_k.key, v_text, v_k.version;
    v_wert := v_text::jsonb;
    -- une clé d'objet de premier niveau "${DUBLETTE}" : fusionnée dans celle de la cible
    if jsonb_typeof(v_wert) = 'object' then
      for v_t in select t.key, t.value from jsonb_each(v_wert) t where jsonb_typeof(t.value) = 'object' and t.value ? ${D} loop
        v_wert := jsonb_set(v_wert, array[v_t.key],
          (v_t.value - ${D}) || jsonb_build_object(v_ziel.source_key,
            case when not (v_t.value ? v_ziel.source_key) then v_t.value -> ${D}
                 when jsonb_typeof(v_t.value -> ${D}) = 'array' and jsonb_typeof(v_t.value -> v_ziel.source_key) = 'array'
                   then (select coalesce(jsonb_agg(x order by o), '[]'::jsonb) from (
                           select distinct on (x) x, o from (
                             select x, o from jsonb_array_elements(v_t.value -> v_ziel.source_key) with ordinality e(x, o)
                             union all
                             select x, 1000000 + o from jsonb_array_elements(v_t.value -> ${D}) with ordinality e(x, o)) u
                           order by x, o) d)
                 else v_t.value -> v_ziel.source_key end));
      end loop;
    end if;
    v_text := replace(replace(v_wert::text, ${DMQ}, ${lit('"ma:')} || v_ziel.source_key || '"'), ${DQ}, '"' || v_ziel.source_key || '"');
    update public.app_state set value = v_text, version = v_k.version + 1, updated_at = now()
     where key = v_k.key and version is not distinct from v_k.version;
    get diagnostics v_n = row_count;
    if v_n <> 1 then raise exception 'Dublette : % a bougé pendant la fusion — rien n''est écrit', v_k.key; end if;
    execute 'update ${SICHERUNG} set version_neu = $2 where art = ''kv'' and schluessel = $1' using v_k.key, v_k.version + 1;
  end loop;

  -- ④ les fonctions : l'union des deux lignes, sur la ligne et sur la fiche KV de la cible
  select array(select x from (select x, min(o) o from unnest(coalesce(v_ziel.funktionen, '{}') || coalesce(v_dub.funktionen, '{}'))
                              with ordinality u(x, o) group by x) s order by o) into v_fkt;
  if v_fkt is distinct from v_ziel.funktionen then
    select a.value::jsonb, a.version into v_wert, v_n from public.app_state a where a.key = 'app:stammdaten' for update;
    execute 'insert into ${SICHERUNG} (art, schluessel, alt_text, version_alt)
               select ''kv'', a.key, a.value, a.version from public.app_state a where a.key = ''app:stammdaten''
                and not exists (select 1 from ${SICHERUNG} s where s.art = ''kv'' and s.schluessel = ''app:stammdaten'')';
    update public.app_state a
       set value = jsonb_set(v_wert, '{mitarbeiter}',
                     (select jsonb_agg(case when f ->> 'id' = v_ziel.source_key
                                            then f || jsonb_build_object('funktionen', to_jsonb(v_fkt)) else f end order by o)
                        from jsonb_array_elements(v_wert -> 'mitarbeiter') with ordinality x(f, o)))::text,
           version = a.version + 1, updated_at = now()
     where a.key = 'app:stammdaten';
    execute 'update ${SICHERUNG} set version_neu = (select version from public.app_state where key = ''app:stammdaten'')
              where art = ''kv'' and schluessel = ''app:stammdaten''';
  end if;

  -- ⑤ les lignes et les comptes
  update public.mitarbeiter set aktiv = true, funktionen = v_fkt,
         migration_status = concat_ws(' ; ', nullif(migration_status, ''), 'Dublette ${DUBLETTE} hierher zusammengeführt (27.10.2026)'),
         updated_at = now()
   where id = v_ziel.id;
  update public.mitarbeiter set aktiv = false,
         migration_status = concat_ws(' ; ', nullif(migration_status, ''), 'zusammengeführt in ' || v_ziel.id || ' (27.10.2026)'),
         updated_at = now()
   where id = v_dub.id;
  -- un compte de la cible jamais connecté perd son lien quand celui de la Dublette sert
  if coalesce(v_genutzt_dub, false) then
    update public.profiles p set mitarbeiter_uuid = null
     where (p.mitarbeiter_uuid = v_ziel.id or p.mitarbeiter_id = v_ziel.source_key)
       and not exists (select 1 from auth.users u where u.id = p.id and u.last_sign_in_at is not null);
  end if;
  update public.profiles p set mitarbeiter_id = v_ziel.source_key, mitarbeiter_uuid = v_ziel.id
   where p.mitarbeiter_uuid = v_dub.id or p.mitarbeiter_id = ${D};

  -- ⑥ le journal
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_id, tabelle, vorher, nachher, grund,
                                payload, demo, quelle_key)
  values (now(), 'mitarbeiter.zusammengefuehrt', 'stammdaten', 'mitarbeiter_zusammengefuehrt', ${lit(akteur)},
          v_ziel.id, 'mitarbeiter', v_dub.id::text, v_ziel.id::text, ${lit(GRUND)},
          jsonb_build_object('skript', 'supabase/nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren.mjs',
                             'kv_schluessel', ${erwartet}),
          false, ${lit(QUELLE_KEY)});
  raise notice 'Dublette : fusionnée (% clé(s) KV)', ${erwartet};
end $dz$;`;
}

/** Retour : chaque clé KV revient à sa valeur d'avant SI personne ne l'a
 *  réécrite depuis (sa version est celle que la fusion a posée) ; sinon elle
 *  est nommée et laissée. Les lignes et les comptes reviennent. */
export const ROLLBACK_SQL = `do $dzr$
declare v_s record; v_n int; v_gelassen text[] := '{}';
begin
  if to_regclass(${lit(SICHERUNG)}) is null then
    raise exception 'Dublette-Rückweg : aucune sauvegarde — la fusion n''est pas passée';
  end if;
  for v_s in execute 'select * from ${SICHERUNG} where art = ''kv''' loop
    update public.app_state set value = v_s.alt_text, version = version + 1, updated_at = now()
     where key = v_s.schluessel and version is not distinct from v_s.version_neu;
    get diagnostics v_n = row_count;
    if v_n = 0 then v_gelassen := v_gelassen || v_s.schluessel; end if;
  end loop;
  for v_s in execute 'select * from ${SICHERUNG} where art = ''mitarbeiter''' loop
    update public.mitarbeiter set aktiv = (v_s.alt ->> 'aktiv')::boolean,
           funktionen = array(select jsonb_array_elements_text(coalesce(v_s.alt -> 'funktionen', '[]'))),
           migration_status = v_s.alt ->> 'migration_status', updated_at = now()
     where id = v_s.schluessel::uuid;
  end loop;
  for v_s in execute 'select * from ${SICHERUNG} where art = ''profil''' loop
    update public.profiles set mitarbeiter_id = v_s.alt ->> 'mitarbeiter_id',
           mitarbeiter_uuid = (v_s.alt ->> 'mitarbeiter_uuid')::uuid
     where id = v_s.schluessel::uuid;
  end loop;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'mitarbeiter.zusammenfuehrung_zurueckgenommen', 'stammdaten', 'mitarbeiter_zusammenfuehrung_zurueckgenommen',
          'Deploy-Agent', 'Dublette rbz4cl6 : retour en arrière', jsonb_build_object('kv_gelassen', to_jsonb(v_gelassen)), false,
          ${lit(QUELLE_KEY)});
  execute 'drop table ${SICHERUNG}';
  if cardinality(v_gelassen) > 0 then
    raise notice 'Dublette-Rückweg : clé(s) réécrite(s) depuis, laissée(s) : %', v_gelassen;
  end if;
end $dzr$;`;

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 400)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (argv.includes("--rollback") && !ref) { console.log(ROLLBACK_SQL); return; }
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  if (argv.includes("--rollback")) {
    if (!argv.includes("--ja")) { console.log(ROLLBACK_SQL); console.log("Nichts geschrieben (ohne --ja)."); return; }
    await sql(ref, ROLLBACK_SQL);
    console.log("Zusammenführung zurückgenommen.");
    return;
  }
  const [{ lage }] = await sql(ref, trockenSql());
  if (!argv.includes("--mit-namen")) lage.ziel_id = lage.ziel_id ? "(verborgen, --mit-namen)" : null;
  lage.fremde_verweise = await sql(ref, fremdZaehlenSql(lage.fremde_spalten));
  delete lage.fremde_spalten;
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"}`);
  console.log(JSON.stringify(lage, null, 2));
  if (!argv.includes("--ja")) { console.log(`Nichts geschrieben (ohne --ja). Zum Schreiben : --ja --erwartet ${lage.kv_schluessel}`); return; }
  const j = argv.indexOf("--erwartet");
  const erwartet = j >= 0 ? Number(argv[j + 1]) : NaN;
  if (!Number.isInteger(erwartet)) { console.error("--erwartet <n> obligatoire (la zahl du trockenlauf)."); process.exit(2); }
  if (erwartet !== lage.kv_schluessel) { console.error(`Abbruch : trockenlauf ${lage.kv_schluessel}, erwartet ${erwartet} — nichts geschrieben.`); process.exit(3); }
  await sql(ref, anwendenSql({ erwartet }));
  console.log(`Zusammengeführt. Rückweg : --ref <ref> --rollback --ja`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
