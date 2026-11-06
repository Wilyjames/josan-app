-- =============================================================================
-- HYGIÈNE BASE · POINT 6 (8-analyse §3.4 et §6 prio 6) — LES SAUVEGARDES
-- SONT INVENTORIÉES. RIEN N'EST SUPPRIMÉ.
-- =============================================================================
-- CONSTAT (audit en lecture seule du 06.11.2026) : environ 47 Mo de sauvegardes.
--  · schémas sicherung, s0x_sicherung, befaehigung_sicherung : 12 tables, 7,2 Mo,
--    du 26 au 29.10. DÉJÀ sous la rétention décidée le 03.11 (s2-aufbewahrung,
--    20261103180320 : suppression à 6 mois des tables qui portent un _JJJJMMTT) ;
--  · 6 tables public.audit_* (audit_q14c_*, audit_b_*, audit_g3b_*, et
--    audit_g6_nz_sicherung_20261104, posée en prod SANS migration) : AUCUNE règle ;
--  · le bucket sicherung-privat (1 objet, 1,06 Mo) : AUCUNE règle ;
--  · les clés KV state:eventlog_archiv_tag_* (121 clés, ≈ 40 Mo) : AUCUNE règle,
--    et le Verlauf les lit encore (src/lib/verlauf.js:318, :1092).
--
-- RÈGLE DU LOT (coordinateur, 06.11) : jamais de DELETE ni de purge sans
--  décision. On archive ou on marque. Toute suppression éventuelle sera une
--  décision à part.
--
-- WAS :
--  ① schéma archiv (aucun droit pour anon ni authenticated) ;
--  ② archiv.aufbewahrung_register : une ligne par sauvegarde (objet, art,
--     octets, date lue dans le nom, première et dernière vue, échéance
--     PROPOSÉE à 90 jours, entscheidung 'offen' | 'behalten' | 'loeschen_freigegeben').
--     L'inventaire n'écrit JAMAIS entscheidung, notiz ni erstmals_gesehen :
--     une décision posée à la main survit à chaque passage.
--     Un objet disparu reste dans le registre, avec sa dernière vue.
--  ③ public.aufbewahrung_inventar() : security definer, réservée à
--     service_role et postgres. Elle relève les objets, met le registre à jour,
--     rend un jsonb (comptes et octets). Elle ne supprime rien et ne lit aucun
--     contenu de sauvegarde : seulement des noms et des tailles.
--  ④ cron 'aufbewahrung-inventar' : le 3 de chaque mois, 04:17 UTC.
--     L'inventaire seulement, aucune suppression.
--
-- NICHT GEÄNDERT : s2-aufbewahrung, aucune table de sauvegarde, aucune clé KV,
--  aucun objet de stockage, aucune policy existante.
-- REJOUABLE : if not exists, create or replace, cron.schedule remplace une tâche du même nom.
-- ROLLBACK :
--   select cron.unschedule('aufbewahrung-inventar');
--   drop function if exists public.aufbewahrung_inventar();
--   drop table if exists archiv.aufbewahrung_register;   -- le registre seulement
-- Banc : src/__tests__/hygiene-base/h6-aufbewahrung-register-pglite.test.js
-- =============================================================================

create schema if not exists archiv;
revoke all on schema archiv from public;
do $do$ begin
  execute 'revoke all on schema archiv from anon, authenticated';
exception when undefined_object then null; end $do$;

create table if not exists archiv.aufbewahrung_register (
  objekt           text primary key,             -- schema.tabelle | bucket/objet | famille KV
  art              text not null check (art in ('tabelle', 'bucket_objekt', 'kv_familie')),
  regel            text not null,                -- 's2_6_monate' (déjà décidé) | 'keine' (sans règle)
  octets           bigint not null default 0,
  anzahl           bigint not null default 1,    -- objets (1 par table ; clés pour une famille KV)
  datum_im_namen   date,
  erstmals_gesehen timestamptz not null default now(),
  zuletzt_gesehen  timestamptz not null default now(),
  vorhanden        boolean not null default true,
  frist_vorschlag  date,
  entscheidung     text not null default 'offen'
                   check (entscheidung in ('offen', 'behalten', 'loeschen_freigegeben')),
  notiz            text
);
alter table archiv.aufbewahrung_register enable row level security;
revoke all on archiv.aufbewahrung_register from public;
do $do$ begin
  execute 'revoke all on archiv.aufbewahrung_register from anon, authenticated';
exception when undefined_object then null; end $do$;
comment on table archiv.aufbewahrung_register is
  'HYGIÈNE BASE point 6 : inventaire des sauvegardes. Aucune suppression. entscheidung est posée à la main, jamais par l''inventaire.';

create or replace function public.aufbewahrung_inventar()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_jetzt timestamptz := now();
  r record;
  v_datum date;
  v_gesehen text[] := '{}';
  v_n int := 0;
  v_octets bigint := 0;
begin
  -- ① les tables : schémas *sicherung et public.audit_*
  for r in
    select n.nspname, c.relname, pg_total_relation_size(c.oid) as octets
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r', 'p')
      and (n.nspname in ('sicherung', 's0x_sicherung', 'befaehigung_sicherung')
           or (n.nspname = 'public' and c.relname like 'audit\_%'))
  loop
    v_datum := null;
    begin
      v_datum := to_date(substring(r.relname from '_(20[0-9]{6})(?:_|$)'), 'YYYYMMDD');
    exception when others then v_datum := null; end;
    insert into archiv.aufbewahrung_register as a
      (objekt, art, regel, octets, anzahl, datum_im_namen, zuletzt_gesehen, vorhanden, frist_vorschlag)
    values (r.nspname || '.' || r.relname, 'tabelle',
            case when r.nspname = 'public' then 'keine'
                 when v_datum is not null then 's2_6_monate' else 'keine' end,
            r.octets, 1, v_datum, v_jetzt, true,
            -- déjà sous s2 (6 mois, décidé le 03.11) : pas de seconde échéance ; sinon 90 jours PROPOSÉS
            case when r.nspname <> 'public' and v_datum is not null then null
                 else coalesce(v_datum, v_jetzt::date) + 90 end)
    on conflict (objekt) do update set
      octets = excluded.octets, regel = excluded.regel, datum_im_namen = excluded.datum_im_namen,
      -- relecture 06.11 (R4) : la PREMIÈRE échéance proposée reste. Elle ne glisse pas de 90 jours à chaque
      -- passage. Une table qui entre sous s2 (date dans le nom) passe à null : s2 décide.
      frist_vorschlag = case when excluded.regel = 's2_6_monate' then null
                             else coalesce(a.frist_vorschlag, excluded.frist_vorschlag) end,
      zuletzt_gesehen = excluded.zuletzt_gesehen, vorhanden = true;
    v_gesehen := v_gesehen || (r.nspname || '.' || r.relname);
    v_n := v_n + 1; v_octets := v_octets + r.octets;
  end loop;

  -- ② le bucket sicherung-privat (s'il existe dans ce monde)
  if to_regclass('storage.objects') is not null then
    for r in execute $q$
      select o.bucket_id || '/' || o.name as objekt,
             coalesce(case when o.metadata ->> 'size' ~ '^[0-9]+$' then (o.metadata ->> 'size')::bigint end, 0) as octets,
             o.created_at
      from storage.objects o where o.bucket_id = 'sicherung-privat'$q$
    loop
      insert into archiv.aufbewahrung_register as a
        (objekt, art, regel, octets, anzahl, datum_im_namen, zuletzt_gesehen, vorhanden, frist_vorschlag)
      values (r.objekt, 'bucket_objekt', 'keine', r.octets, 1, r.created_at::date, v_jetzt, true,
              coalesce(r.created_at::date, v_jetzt::date) + 90)
      on conflict (objekt) do update set
        octets = excluded.octets, zuletzt_gesehen = excluded.zuletzt_gesehen, vorhanden = true;
      v_gesehen := v_gesehen || r.objekt;
      v_n := v_n + 1; v_octets := v_octets + r.octets;
    end loop;
  end if;

  -- ③ la famille KV des archives du journal (une ligne pour la famille)
  select count(*) as anzahl, coalesce(sum(octet_length(a.value)), 0)::bigint as octets, max(a.updated_at) as zuletzt
    into r
    from public.app_state a where a.key like 'state:eventlog\_archiv\_tag\_%';
  if r.anzahl > 0 then
    insert into archiv.aufbewahrung_register as a
      (objekt, art, regel, octets, anzahl, datum_im_namen, zuletzt_gesehen, vorhanden, frist_vorschlag)
    values ('app_state:state:eventlog_archiv_tag_*', 'kv_familie', 'keine', r.octets, r.anzahl,
            r.zuletzt::date, v_jetzt, true, null)
    on conflict (objekt) do update set
      octets = excluded.octets, anzahl = excluded.anzahl, datum_im_namen = excluded.datum_im_namen,
      zuletzt_gesehen = excluded.zuletzt_gesehen, vorhanden = true;
    v_gesehen := v_gesehen || 'app_state:state:eventlog_archiv_tag_*'::text;
    v_n := v_n + 1; v_octets := v_octets + r.octets;
  end if;

  -- ④ ce qui n'a pas été revu est marqué absent, jamais effacé
  update archiv.aufbewahrung_register set vorhanden = false
   where vorhanden and not (objekt = any (v_gesehen));

  return jsonb_build_object(
    'objekte', v_n, 'octets', v_octets,
    'offen', (select count(*) from archiv.aufbewahrung_register where vorhanden and entscheidung = 'offen'),
    'ohne_regel', (select count(*) from archiv.aufbewahrung_register where vorhanden and regel = 'keine'),
    'verschwunden', (select count(*) from archiv.aufbewahrung_register where not vorhanden));
end;
$$;
revoke all on function public.aufbewahrung_inventar() from public;
do $do$ begin
  execute 'revoke all on function public.aufbewahrung_inventar() from anon, authenticated';
  execute 'grant execute on function public.aufbewahrung_inventar() to service_role';
exception when undefined_object then null; end $do$;

-- ④ mensuel, inventaire seulement. Le 3 de chaque mois : le lendemain de s2-aufbewahrung (le 2), pour en voir l'effet.
do $do$ begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('aufbewahrung-inventar', '17 4 3 * *', 'select public.aufbewahrung_inventar()');
  end if;
end $do$;
