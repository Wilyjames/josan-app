-- =============================================================================
-- 20261224018400 · Z2-GELD (25.12.2026, compte 4) — LES VALEURS D'ARGENT D'APRÈS L'HISTORIQUE, ET UNE SEULE CONSOMMATION.
-- ÉCRITE SEULEMENT : COORD la pose. Ordre du Chef, 25.12.2026.
-- CONSTAT : la consommation (litres pour 100 km) vivait à trois endroits : Stammdaten, réglages du Fuhrpark, app_config. L'essence demandée,
--   l'estimation d'un trajet et la porte serveur pouvaient compter trois chiffres pour le même trajet. Et la valeur ne venait d'aucune mesure.
-- CE QU'ELLE FAIT :
--   1. Les trois endroits disent toujours la même valeur : qui règle dans les Stammdaten ou au Fuhrpark règle partout. Idem pour la marge visée.
--   2. Une ancienne valeur propre au Fuhrpark (elle passait devant) entre dans les Stammdaten ; la valeur remplacée reste au journal.
--   3. geldwerte_lesen() mesure les Tankbelege et propose : euros payés pour 100 km (milieu des véhicules) ÷ prix du litre, au demi-litre près.
--      Moins de 5 véhicules ou de 30 pleins : aucune proposition. geldwert_setzen et geldwert_zurueck règlent et rendent, avec trace.
--   4. Une fois : la proposition est posée (motif « Anordnung des Chefs, 25.12.2026 »). Aucun chiffre réel n'est écrit ici, la base le calcule.
-- NE TOUCHE PAS : la paie, les Stundensätze, Lexoffice, les demandes déjà enregistrées, la consommation inscrite sur un véhicule (elle passe devant).
-- DROITS : lisent la direction, Kraftstoff et Fuhrpark ; règlent les mêmes, comme aujourd'hui dans leurs écrans. Aucun accès direct à la table.
-- INVERSE : supabase/rollback/20261224018400_geldwerte_historie_1225_inverse.sql (la valeur d'avant revient ; le journal reste). Rejouable.
-- CONTRÔLE (true ; puis les lignes posées) :
--   select (s.value::jsonb ->> 'verbrauch')::numeric = (select (c.value #>> '{}')::numeric from public.app_config c where c.key = 'kraftstoff_verbrauch_auto_l100') from public.app_state s where s.key = 'app:stammdaten';
--   select schluessel, vorher, nachher, faelle, grund from public.geldwert_verlauf order by id;
-- BANC : src/__tests__/ein-euro-1225/geldwerte-pglite.test.js
-- =============================================================================
create table if not exists public.geldwert_verlauf (
  id         bigint generated always as identity primary key,
  schluessel text not null check (schluessel in ('verbrauch_auto', 'verbrauch_bus')),
  vorher     numeric(10, 2),
  nachher    numeric(10, 2) not null,
  faelle     integer,
  grund      text not null default '',
  von        uuid,
  am         timestamptz not null default now(),
  zurueck_am timestamptz
);
comment on table public.geldwert_verlauf is 'Z2-GELD (20261224018400) : chaque changement d''une valeur de calcul, avant, après, raison. Nur über RPC. Nie löschen.';
alter table public.geldwert_verlauf enable row level security;
revoke all on table public.geldwert_verlauf from public, anon, authenticated;

create or replace function public.geldwert_zahl(p text, p_min numeric, p_max numeric)
returns numeric language plpgsql immutable set search_path = '' as $$
declare v numeric;
begin
  v := replace(btrim(p), ',', '.')::numeric;
  return case when v between p_min and p_max then v end;
exception when others then return null;
end;
$$;

-- LE MIROIR : app_config et les réglages du Fuhrpark disent toujours la même chose que les Stammdaten (et la marge visée des finances) -------
create or replace function public.geldwerte_spiegeln()
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  sd jsonb; fin jsonb; v_auto numeric; v_bus numeric; r record;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  select s.value::jsonb into sd from public.app_state s where s.key = 'app:stammdaten';
  select s.value::jsonb into fin from public.app_state s where s.key = 'state:finanzen';
  v_auto := public.geldwert_zahl(sd ->> 'verbrauch', 1, 60); v_bus := public.geldwert_zahl(sd ->> 'verbrauchBus', 1, 60);
  for r in select x.k, x.v from (values ('kraftstoff_verbrauch_auto_l100', v_auto), ('kraftstoff_verbrauch_bus_l100', v_bus), ('marge_ziel', public.geldwert_zahl(fin ->> 'margeZiel', 0, 100))) x(k, v) where x.v is not null loop
    insert into public.app_config as c (key, value) values (r.k, to_jsonb(r.v))
    on conflict (key) do update set value = excluded.value where c.value is distinct from excluded.value;
  end loop;
  perform set_config('request.jwt.claims', '', true);
  update public.app_state s
     set value = jsonb_set(s.value::jsonb, '{einstellungen}', case when jsonb_typeof(s.value::jsonb -> 'einstellungen') = 'object' then s.value::jsonb -> 'einstellungen' else '{}'::jsonb end
                   || jsonb_strip_nulls(jsonb_build_object('verbrauchAuto', v_auto, 'verbrauchBus', v_bus)))::text, version = coalesce(s.version, 0) + 1, updated_at = now()
   where s.key = 'state:fuhrpark' and jsonb_typeof(s.value::jsonb) = 'object'
     and ((v_auto is not null and public.geldwert_zahl(s.value::jsonb #>> '{einstellungen,verbrauchAuto}', 0, 1000) is distinct from v_auto)
       or (v_bus is not null and public.geldwert_zahl(s.value::jsonb #>> '{einstellungen,verbrauchBus}', 0, 1000) is distinct from v_bus));
  perform set_config('request.jwt.claims', v_claims, true);
end;
$$;

-- qui règle dans les Stammdaten ou les finances : le miroir suit. Qui règle dans le Fuhrpark (vide = 8 et 12) : les Stammdaten le prennent.
-- Jamais une erreur pour celui qui enregistre ; une valeur égale n'écrit rien, donc aucune boucle.
create or replace function public.tg_geldwerte_1225()
returns trigger language plpgsql security definer set search_path = '' as $$
declare r record; v numeric; v_alt text := case when tg_op = 'UPDATE' then old.value::text end;
begin
  if new.key = 'state:fuhrpark' then
    for r in select * from (values ('verbrauch_auto', 'verbrauchAuto', 8), ('verbrauch_bus', 'verbrauchBus', 12)) x(k, f, std) loop
      v := public.geldwert_zahl(new.value::jsonb #>> array['einstellungen', r.f], 1, 60);
      if v is distinct from public.geldwert_zahl(v_alt::jsonb #>> array['einstellungen', r.f], 1, 60) then
        perform public.geldwert_schreiben(r.k, coalesce(v, r.std), 'Im Fuhrpark eingestellt', null, (select auth.uid()));
      end if;
    end loop;
  else
    perform public.geldwerte_spiegeln();
  end if;
  return null;
exception when others then
  raise warning 'geldwerte_1225: %', sqlerrm;
  return null;
end;
$$;
drop trigger if exists trg_97_geldwerte_1225 on public.app_state;
create trigger trg_97_geldwerte_1225 after insert or update of value on public.app_state
  for each row when (new.key in ('app:stammdaten', 'state:finanzen', 'state:fuhrpark')) execute function public.tg_geldwerte_1225();

-- la mesure : euros des Tankbelege pour 100 km, par véhicule, puis le milieu ; divisé par le prix du litre ---------------------------
create or replace function public.geldwerte_messen()
returns table (schluessel text, vorschlag numeric, faelle integer, fahrzeuge integer, euro_100km numeric, preis numeric)
language sql stable security definer set search_path = '' as $$
  with sd as (select public.geldwert_zahl(s.value::jsonb ->> 'preis', 0.5, 10) p from public.app_state s where s.key = 'app:stammdaten'),
  k as (select s.value::jsonb j from public.app_state s where s.key = 'state:fuelreq'),
  a as (select x ->> 'id' id, case when x ->> 'fahrzeugTyp' = 'bus' then 'bus' else 'auto' end typ, coalesce(nullif(x ->> 'fahrzeugId', ''), x ->> 'maId') fz,
               public.geldwert_zahl(x ->> 'kmBerechnet', 1, 5000) km
          from k, jsonb_array_elements(case when jsonb_typeof(k.j -> 'anfragen') = 'array' then k.j -> 'anfragen' else '[]'::jsonb end) x where coalesce(x ->> 'deletedAt', '') = ''),
  t as (select x ->> 'id' id, x ->> 'anfrageId' anfrage from k, jsonb_array_elements(case when jsonb_typeof(k.j -> 'transaktionen') = 'array' then k.j -> 'transaktionen' else '[]'::jsonb end) x),
  b as (select x ->> 'transaktionId' tx, sum(public.geldwert_zahl(x ->> 'belegBetrag', 1, 2000)) eur
          from k, jsonb_array_elements(case when jsonb_typeof(k.j -> 'belege') = 'array' then k.j -> 'belege' else '[]'::jsonb end) x group by 1),
  z as (select a.id, a.typ, a.fz, a.km, sum(b.eur) eur from a join t on t.anfrage = a.id join b on b.tx = t.id where a.km is not null and a.fz is not null group by 1, 2, 3, 4),
  f as (select z.typ, z.fz, count(*) n, sum(z.eur) / sum(z.km) * 100 je from z where z.eur > 0 group by 1, 2 having count(*) >= 3 and sum(z.km) >= 300),
  m as (select f.typ, sum(f.n)::int n, count(*)::int fz, percentile_cont(0.5) within group (order by f.je)::numeric je from f group by 1)
  select 'verbrauch_' || w.typ, case when m.fz >= 5 and m.n >= 30 then public.geldwert_zahl((round(m.je / sd.p * 2) / 2)::text, 3, 30) end,
         coalesce(m.n, 0), coalesce(m.fz, 0), round(m.je, 2), sd.p
    from (values ('auto'), ('bus')) w(typ) left join m on m.typ = w.typ left join sd on true;
$$;

create or replace function public.geldwert_jetzt(p_schluessel text)
returns numeric language sql stable security definer set search_path = '' as $$
  select public.geldwert_zahl(s.value::jsonb ->> case p_schluessel when 'verbrauch_auto' then 'verbrauch' when 'verbrauch_bus' then 'verbrauchBus' end, 0.1, 1000)
    from public.app_state s where s.key = 'app:stammdaten';
$$;

-- une écriture : la ligne verrouillée, le champ posé, le journal. La garde par champ (trg_17) laisse passer : le droit est jugé avant --
create or replace function public.geldwert_schreiben(p_schluessel text, p_wert numeric, p_grund text, p_faelle integer, p_von uuid)
returns bigint language plpgsql volatile security definer set search_path = '' as $$
declare
  v_feld text := case p_schluessel when 'verbrauch_auto' then 'verbrauch' when 'verbrauch_bus' then 'verbrauchBus' end;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt numeric; v_id bigint;
begin
  if v_feld is null or p_wert is null then raise exception 'Ungültiger Wert' using errcode = '22023'; end if;
  perform 1 from public.app_state s where s.key = 'app:stammdaten' for update;
  if not found then raise exception 'Stammdaten fehlen' using errcode = 'P0002'; end if;
  v_alt := public.geldwert_jetzt(p_schluessel);
  if v_alt is not distinct from p_wert then return null; end if;
  perform set_config('request.jwt.claims', '', true);
  update public.app_state s set value = jsonb_set(s.value::jsonb, array[v_feld], to_jsonb(p_wert))::text, version = coalesce(s.version, 0) + 1, updated_at = now() where s.key = 'app:stammdaten';
  perform set_config('request.jwt.claims', v_claims, true);
  insert into public.geldwert_verlauf (schluessel, vorher, nachher, faelle, grund, von) values (p_schluessel, v_alt, p_wert, p_faelle, left(coalesce(p_grund, ''), 300), p_von) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.geldwerte_darf(p_ich uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_ich is not null and (public.zwilling_darf_regeln(p_ich) or public.authorize('kraftstoff.bearbeiten') or public.authorize('fuhrpark.write'));
$$;

create or replace function public.geldwerte_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.geldwerte_darf((select auth.uid())) then raise exception 'Nur Leitung, Kraftstoff oder Fuhrpark' using errcode = '42501'; end if;
  return (select jsonb_agg(jsonb_build_object('schluessel', m.schluessel, 'wert', public.geldwert_jetzt(m.schluessel), 'vorschlag', m.vorschlag, 'faelle', m.faelle, 'fahrzeuge', m.fahrzeuge,
             'euro_100km', m.euro_100km, 'preis', m.preis, 'letzte', (select jsonb_build_object('id', v.id, 'vorher', v.vorher, 'nachher', v.nachher, 'am', v.am, 'grund', v.grund)
                from public.geldwert_verlauf v where v.schluessel = m.schluessel and v.zurueck_am is null and v.vorher is not null and v.nachher = public.geldwert_jetzt(m.schluessel) order by v.id desc limit 1)) order by m.schluessel)
            from public.geldwerte_messen() m);
end;
$$;

create or replace function public.geldwert_setzen(p_schluessel text, p_wert numeric, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare ich uuid := (select auth.uid()); v_id bigint;
begin
  if not public.geldwerte_darf(ich) then raise exception 'Nur Leitung, Kraftstoff oder Fuhrpark' using errcode = '42501'; end if;
  if p_schluessel is null or p_schluessel not in ('verbrauch_auto', 'verbrauch_bus') or p_wert is null or p_wert < 1 or p_wert > 60 then raise exception 'Ungültiger Wert' using errcode = '22023'; end if;
  v_id := public.geldwert_schreiben(p_schluessel, round(p_wert, 2), p_grund, (select m.faelle from public.geldwerte_messen() m where m.schluessel = p_schluessel and m.vorschlag = round(p_wert, 2)), ich);
  return jsonb_build_object('id', v_id, 'schluessel', p_schluessel, 'wert', public.geldwert_jetzt(p_schluessel));
end;
$$;

-- « Rückgängig » : seulement si la valeur posée vaut encore ; sinon quelqu'un a réglé depuis, et on ne l'écrase pas --------------------
create or replace function public.geldwert_zurueck(p_id bigint)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare ich uuid := (select auth.uid()); v public.geldwert_verlauf%rowtype;
begin
  if not public.geldwerte_darf(ich) then raise exception 'Nur Leitung, Kraftstoff oder Fuhrpark' using errcode = '42501'; end if;
  select * into v from public.geldwert_verlauf x where x.id = p_id for update;
  if not found or v.zurueck_am is not null or v.vorher is null or public.geldwert_jetzt(v.schluessel) is distinct from v.nachher then raise exception 'Inzwischen geändert' using errcode = '40001'; end if;
  perform public.geldwert_schreiben(v.schluessel, v.vorher, 'Rückgängig', null, ich);
  update public.geldwert_verlauf set zurueck_am = now() where id = p_id or (schluessel = v.schluessel and grund = 'Rückgängig' and zurueck_am is null);
  return jsonb_build_object('schluessel', v.schluessel, 'wert', v.vorher);
end;
$$;

revoke all on function public.geldwert_zahl(text, numeric, numeric), public.tg_geldwerte_1225(), public.geldwerte_spiegeln(), public.geldwerte_messen(), public.geldwert_jetzt(text),
  public.geldwert_schreiben(text, numeric, text, integer, uuid), public.geldwerte_darf(uuid) from public, anon, authenticated;
revoke all on function public.geldwerte_lesen(), public.geldwert_setzen(text, numeric, text), public.geldwert_zurueck(bigint) from public, anon;
grant execute on function public.geldwerte_lesen(), public.geldwert_setzen(text, numeric, text), public.geldwert_zurueck(bigint) to authenticated, service_role;

-- la pose, une seule fois : l'ancienne valeur du Fuhrpark, puis la mesure ; ensuite le miroir ---------------------------------
do $p$
declare e jsonb; r record; v numeric;
begin
  if not exists (select 1 from public.app_state where key = 'app:stammdaten') then return; end if;
  select s.value::jsonb -> 'einstellungen' into e from public.app_state s where s.key = 'state:fuhrpark';
  for r in select * from (values ('verbrauch_auto', 'verbrauchAuto'), ('verbrauch_bus', 'verbrauchBus')) x(k, f) loop
    v := public.geldwert_zahl(e ->> r.f, 1, 60);
    if v is not null then perform public.geldwert_schreiben(r.k, v, 'Bisher im Fuhrpark eingestellt', null, null); end if;
  end loop;
  for r in select m.* from public.geldwerte_messen() m where m.vorschlag is not null
             and not exists (select 1 from public.geldwert_verlauf g where g.schluessel = m.schluessel and g.grund = 'Anordnung des Chefs, 25.12.2026') loop
    perform public.geldwert_schreiben(r.schluessel, r.vorschlag, 'Anordnung des Chefs, 25.12.2026', r.faelle, null);
  end loop;
  perform public.geldwerte_spiegeln();
end
$p$;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('geldwert_verlauf', 'system', 'Rechenwerte (25.12) : Verlauf jeder Änderung mit dem Wert davor. Nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
