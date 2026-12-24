-- =============================================================================
-- 20261224006700 · Z0 (24.12.2026, demande de COORD) — LA NACHPRÜFUNG, PLUS FINE (après 20261224006100, même clé zwilling:nachpruefung_1224).
-- ÉCRITE SEULEMENT : COORD la pose.
--   abwesenheit_offen : demande par demande. Une demande décidée, retirée, ou dont aucun jour ne touche plus une Schicht de cette personne ne compte plus. Le nombre
--     de la ligne descend avec elle (jamais il ne monte) ; à zéro, la ligne se ferme. L'écran compte la semaine ouverte, le serveur toutes : il garde plutôt trop.
--     Dans le doute (personne ou date illisible, ligne du plan sans personne) la demande compte encore.
--   rechnung_fehlt : fermé tout de suite si la semaine et le Kasten sont au plan et qu'AUCUN signe d'un LN accepté n'existe : croix LN sur un jour, LN geprueft /
--     whatsapp / excel, Kasten bestätigt, document LNW accepté (rechnungKreis1213.js, lnDokumentAngenommen.js : sans LN accepté, aucune facture ne manque).
--     Un magasin vide ou illisible : on ne ferme rien. Une ligne « ältere Wochen » : seulement par la mesure d'un titulaire, comme en 006100.
-- Rien ne s'ouvre, aucune cloche, aucun droit, aucune table. Lecture avant : scripts/z0-nachpruefung/zaehlen.sql.
-- INVERSE : supabase/rollback/20261224006700_zwilling_nachpruefung_genauer_1224_inverse.sql (les corps de 006100).
-- =============================================================================
do $v$ begin
  if to_regprocedure('public.zwilling_nachpruefung(timestamptz)') is null then raise exception '20261224006700 : zuerst 20261224006100 einspielen'; end if;
end $v$;

create or replace function public.zwilling_abwesenheit_zahl()
returns int language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  begin
    select a.value::jsonb into v from public.app_state a where a.key = 'state:antraege';
  exception when others then return null;
  end;
  if jsonb_typeof(v) is distinct from 'array' or not exists (select 1 from public.schicht_zeilen) then return null; end if;
  return (
    with a as (
      select btrim(coalesce(nullif(e ->> 'maId', ''), e ->> 'mitarbeiterId', '')) as mk, lower(btrim(coalesce(e ->> 'name', ''))) as nm,
             public.zwilling_datum_sicher(left(e ->> 'von', 10)) as von, public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as bis
        from jsonb_array_elements(v) e
       where jsonb_typeof(e) = 'object' and e ->> 'typ' in ('urlaub', 'krank') and coalesce(e ->> 'deletedAt', '') = '' and coalesce(e ->> 'von', '') <> ''
         and btrim(coalesce(e ->> 'status', '')) in ('eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege'))
    select count(*)::int from a
     where a.von is null or a.bis is null or (a.mk = '' and a.nm = '')
        or exists (select 1 from public.schichten s join public.schicht_zeilen z on z.schicht_id = s.id left join public.plan_wochen w on w.id = s.woche_id
                    where s.datum between a.von and a.bis and w.deleted_at is null and lower(btrim(coalesce(s.roh ->> 6, ''))) <> 'storniert'
                      and ((a.mk <> '' and a.mk in (btrim(coalesce(z.gemeldet_kv_id, '')), btrim(coalesce(z.abgerechnet_kv_id, ''))))
                        or (a.nm <> '' and a.nm in (lower(btrim(coalesce(z.gemeldet_name, ''))), lower(btrim(coalesce(z.abgerechnet_name, '')))))
                        or (a.nm = '' and coalesce(z.gemeldet_kv_id, '') = '' and coalesce(z.abgerechnet_kv_id, '') = '' and coalesce(z.gemeldet_name, z.abgerechnet_name, '') <> ''))));
end;
$$;

-- les Kästen du plan sans aucun signe d'un LN accepté ; null = pas jugé
create or replace function public.zwilling_rechnung_grundlos()
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; r text[];
begin
  begin
    select a.value::jsonb into v from public.app_state a where a.key = 'state:dokumente';
  exception when others then return null;
  end;
  if jsonb_typeof(v) is distinct from 'array' or not exists (select 1 from public.ln_kv_nachweise n where n.quelle = 'state:ln') then return null; end if;
  with fall as (
    select substr(z.id, length('kompass:rechnung_fehlt:') + 1) as k from public.zwilling_fakten z where z.offen and z.quelle = 'kompass' and z.regel = 'rechnung_fehlt'
  ), kasten as (
    select w.tag || '|' || b.block_index as k, b.id from public.plan_wochen w join public.plan_bloecke b on b.woche_id = w.id
     where w.deleted_at is null and lower(w.tag || '|' || b.block_index) in (select f.k from fall f)
  ), dok as materialized (
    select btrim(coalesce(d ->> 'baustelle', '')) as k, d -> 'baustellen' as mehr from jsonb_array_elements(v) d
     where jsonb_typeof(d) = 'object' and d ->> 'vorlage' like 'LNW-%' and jsonb_typeof(d -> 'entscheidungen') = 'array'
       and exists (select 1 from jsonb_array_elements(d -> 'entscheidungen') e where e ->> 'art' = 'angenommen')
  )
  select coalesce(array_agg(x.k), '{}'::text[]) into r from (
    select lower(k.k) as k from kasten k group by lower(k.k)
    having bool_and(exists (select 1 from public.schichten s where s.block_id = k.id)
      and not exists (select 1 from public.schichten s where s.block_id = k.id and (jsonb_typeof(s.roh) is distinct from 'array' or btrim(coalesce(s.roh ->> 3, '')) <> ''))
      and not exists (select 1 from public.ln_kv_nachweise n where n.quelle = 'state:ln' and starts_with(n.eintrag_id, k.k || '|')
                         and (n.st in ('geprueft', 'whatsapp', 'excel') or n.daten ->> 'st' in ('geprueft', 'whatsapp', 'excel') or public.netz_plan_js_wahr(n.daten -> 'bestaetigt')))
      and not exists (select 1 from dok where dok.k = k.k or (jsonb_typeof(dok.mehr) = 'array' and dok.mehr ? k.k)))) x;
  return r;
end;
$$;

create or replace function public.zwilling_nachpruefung_faelle(p_jetzt timestamptz default now())
returns table (id text, regel text, urteil text) language plpgsql stable security definer set search_path = '' as $$
declare v_wahr text[] := public.zwilling_traeger_wahr(); v_abw int := public.zwilling_abwesenheit_zahl(); v_re text[] := public.zwilling_rechnung_grundlos();
begin
  return query
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'traeger_ohne_recht' and v_wahr is not null and z.id like 'kompass:traeger\_ohne\_recht:tor:%' and z.id <> all (v_wahr)
  union all
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'abwesenheit_offen' and v_abw = 0
  union all
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'rechnung_fehlt' and v_re is not null and substr(z.id, length('kompass:rechnung_fehlt:') + 1) = any (v_re)
  union all
  select z.id, z.regel, 'gemessen'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel in ('rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab') and z.herkunft = z.regel
     and not (z.regel = 'rechnung_fehlt' and v_re is not null and substr(z.id, length('kompass:rechnung_fehlt:') + 1) = any (v_re))   -- déjà jugé plus haut
     and not exists (select 1 from public.zwilling_zeuge w where w.profil_id = any (z.melder) and w.zuletzt >= p_jetzt - interval '45 minutes')
     and case when z.regel = 'nachweis_laeuft_ab' then
           cardinality(z.melder) > 0 and not exists (
             select 1 from unnest(z.melder) m cross join lateral (select public.zwilling_verteil_profile(m) as seine offset 0) a
              where coalesce(cardinality(a.seine), 0) = 0 or not exists (
                select 1 from public.zwilling_regel_zeuge t where t.regel = z.regel and t.zuletzt >= z.letzte_am + interval '45 minutes' and t.zuletzt - t.seit >= interval '10 minutes'
                   and public.zwilling_verteil_profile(t.profil_id) @> a.seine))
         else exists (select 1 from public.zwilling_regel_zeuge t where t.regel = z.regel and t.zuletzt >= z.letzte_am + interval '45 minutes' and t.zuletzt - t.seit >= interval '10 minutes'
                         and public.zwilling_verteil_profile(t.profil_id) && z.inhaber) end;
end;
$$;

create or replace function public.zwilling_nachpruefung(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v jsonb; v_abw int; n_weniger int;
begin
  if not public.zwilling_nachpruefung_an() then return '{"aus": true}'::jsonb; end if;
  with zu as (
    update public.zwilling_fakten z
       set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet', melder = '{}', daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', 'Vom Server nachgeprüft')
     where z.id in (select f.id from public.zwilling_fakten f join public.zwilling_nachpruefung_faelle(p_jetzt) n on n.id = f.id where f.offen order by f.id for no key update of f skip locked)
    returning z.regel)
  select coalesce(jsonb_object_agg(x.regel, x.n), '{}'::jsonb) into v from (select zu.regel, count(*)::int n from zu group by zu.regel) x;
  -- les demandes réglées sortent du nombre ; il ne monte jamais ici
  v_abw := public.zwilling_abwesenheit_zahl();
  update public.zwilling_fakten z set daten = jsonb_set(z.daten, '{anzahl}', to_jsonb(v_abw))
   where z.offen and z.quelle = 'kompass' and z.regel = 'abwesenheit_offen' and v_abw > 0 and jsonb_typeof(z.daten -> 'anzahl') = 'number' and (z.daten ->> 'anzahl')::numeric > v_abw;
  get diagnostics n_weniger = row_count;
  delete from public.zwilling_regel_zeuge where zuletzt < p_jetzt - interval '7 days';
  return jsonb_build_object('geschlossen', v) || case when n_weniger > 0 then jsonb_build_object('abwesenheit_noch', v_abw) else '{}'::jsonb end;
end;
$$;

drop function if exists public.zwilling_abwesenheit_wahr();
revoke all on function public.zwilling_abwesenheit_zahl(), public.zwilling_rechnung_grundlos() from public, anon, authenticated;
