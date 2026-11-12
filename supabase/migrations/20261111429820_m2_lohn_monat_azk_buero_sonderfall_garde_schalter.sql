-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 — AUDIT-1111 Lohn (lohn.md:73, :121) : aucune
-- garde SERVEUR de mois clos sur state:azkkorrektur, state:azkeinstellungen,
-- state:buero, state:lohnsonderfall. Le client refuse (azk.js#monatZu,
-- azkEinstellungen.js#geschlossenAbOderNach, buero.js#wennOffen,
-- sonderfall.js#monatZu) ; par la porte REST, un compte qui écrit la clé
-- passe à côté.
-- MÊME INTERRUPTEUR que 20261111429810 : read_from["lohn.monat_geschlossen_serveur"]
-- = "ein" (lohn_monat_geschlossen_serveur_an()), STANDARD AUS = mot pour mot
-- aujourd'hui (la garde rend `new` d'entrée).
-- =============================================================================
-- MOIS CLOS — les sources que le client lit déjà, rien de neuf :
--  · paie (azkkorrektur, azkeinstellungen, lohnsonderfall) :
--    public.lohnmonat_geschlossen(monat, préfixe) (L-D6, 20261107152900) ;
--    azkeinstellungen « gültig ab » : le premier mois clos ≥ ab
--    (lohnmonat_geschlossen_ab, qui n'appelle que lohnmonat_geschlossen) ;
--  · Büro (buero) : le verrou du Büro, state:bueroabschluss[monat] présent et
--    status ≠ "offen" — mot pour mot buero.js#monatGeschlossen/wennOffen
--    (buero_kv_monat_geschlossen). La table buero_monatsabschluss
--    (buero_monat_offen, 20260912170000) n'est pas lue : l'app ne la tient pas.
--
-- LES MAGASINS (client) et le mois qu'une écriture touche :
--  · state:azkkorrektur  : liste { id, maId, bereich, monat, stunden, grund,
--    zurueckgenommen } (azk.js:9) — mois = monat ;
--  · state:azkeinstellungen : liste { id, ziel, ab, werte, zurueckgenommen }
--    ou { id, art:"monatsentscheid", monat, … } (azkEinstellungen.js) —
--    ab : refus si un mois clos ≥ ab ; monatsentscheid : refus si monat clos ;
--  · state:buero : liste { id, maId, datum, von, bis, stunden, geprueft,
--    geloescht } (buero.js:69) — mois = datum[0..7] ;
--  · state:lohnsonderfall : carte { "<nom>|<JJJJ-MM-TT>": { grund, akteur, ts } }
--    (sonderfall.js:34, logic.js:1762) — mois = le jour après le dernier « | ».
--
-- RÈGLE (EIN, session d'un compte : claims présents, rôle ≠ service_role ; et
-- demo:, jugé par demo:state:monatsabschluss / demo:state:bueroabschluss) :
--  · listes : une ligne (par id) d'un mois clos — ancien OU nouveau mois — ne
--    naît pas, ne disparaît pas, ne change pas (Rücknahme comprise : le client
--    la refuse aussi) ;
--  · carte Sonderfall : une clé d'un mois clos ne disparaît pas et ne change
--    pas ; elle ne naît pas, SAUF recopie à l'identique d'une valeur déjà
--    présente le même jour sous un autre nom : c'est la cascade d'un
--    renommage (mitarbeiter_umbenennen, r33_umbenennen_karte « vorn », et son
--    repli client sonderfallNamen.js) — elle ne change aucune paie.
-- Refus : SQLSTATE 42501,
--   paie : « Monat JJJJ-MM ist abgeschlossen — zuerst den Monat wieder öffnen »
--   Büro : « Büro-Monat JJJJ-MM ist geschlossen — zuerst den Büro-Monat wieder öffnen »
--
-- QUI ÉCRIT LÉGITIMEMENT DANS UN MOIS CLOS : le renommage (ci-dessus) ; le
-- serveur sans claims (migrations, cron) et service_role. Tout le reste
-- rouvre d'abord le mois (Abschluss / Büro « Monat öffnen ») — le mois rouvert
-- passe. L'app refuse déjà ces gestes : aucun geste de l'écran ne se perd.
--
-- RECHTE : AUS ne change rien. EIN retire aux écrivains des quatre clés
-- (app_state_schreibmatrix, domaine lohn / buero) l'écriture d'un mois clos
-- hors de l'app. Aucun montant, aucun calcul ne change.
-- SPERRE : create trigger = SHARE ROW EXCLUSIVE bref sur app_state. Aucune donnée.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- FICHE : docs/schalter/lohn-monat-geschlossen-serveur.md
-- BANC  : src/__tests__/zero-mois-clos-1111/mois-clos-serveur-pglite.test.js
-- ROLLBACK : drop trigger if exists trg_17_lohn_monat_listen on public.app_state ;
--   select public.dokumente_probe_wachen_angleichen() ;
--   drop function if exists public.lohn_monat_listen_garde(),
--     public.buero_kv_monat_geschlossen(text, text), public.lohnmonat_geschlossen_ab(text, text).
-- =============================================================================

create or replace function public.lohnmonat_geschlossen_ab(p_ab text, p_vor text default '')
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select min(m.monat) from (
    select k.key monat
      from public.app_state a
           cross join lateral jsonb_object_keys(case when a.value ~ '^\s*\{' then a.value::jsonb else '{}'::jsonb end) k(key)
     where a.key = coalesce(p_vor, '') || 'state:monatsabschluss'
    union
    select ma.monat from public.monatsabschluesse ma
     where coalesce(p_vor, '') = '' and ma.kanal = 'baustelle'
  ) m
  where coalesce(p_ab, '') ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
    and m.monat >= p_ab
    and public.lohnmonat_geschlossen(m.monat, p_vor);
$$;
revoke all on function public.lohnmonat_geschlossen_ab(text, text) from public, anon;
grant execute on function public.lohnmonat_geschlossen_ab(text, text) to authenticated, service_role;
comment on function public.lohnmonat_geschlossen_ab(text, text) is
  'M2 20261111429820 : le premier mois de paie clos >= p_ab (lohnmonat_geschlossen), ou null — azkEinstellungen.js#geschlossenAbOderNach.';

create or replace function public.buero_kv_monat_geschlossen(p_monat text, p_vor text default '')
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(p_monat, '') ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' and exists (
    select 1 from public.app_state a
     where a.key = coalesce(p_vor, '') || 'state:bueroabschluss' and a.value ~ '^\s*\{'
       and coalesce(jsonb_typeof(a.value::jsonb -> p_monat), 'null') <> 'null'
       and (a.value::jsonb -> p_monat) not in ('false'::jsonb, '0'::jsonb, '""'::jsonb)
       and (a.value::jsonb -> p_monat ->> 'status') is distinct from 'offen');
$$;
revoke all on function public.buero_kv_monat_geschlossen(text, text) from public, anon;
grant execute on function public.buero_kv_monat_geschlossen(text, text) to authenticated, service_role;
comment on function public.buero_kv_monat_geschlossen(text, text) is
  'M2 20261111429820 : le mois Büro est-il verrouillé (state:bueroabschluss[monat] présent, status <> offen) — buero.js#monatGeschlossen, mot pour mot.';

create or replace function public.lohn_monat_listen_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_gk     text := public.app_state_grundschluessel(new.key);
  v_alt    jsonb;
  v_neu    jsonb;
  v_zu     text;
  v_seite  jsonb;
  v_monat  text;
  r        record;
begin
  if not public.lohn_monat_geschlossen_serveur_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if v_gk not in ('state:azkkorrektur', 'state:azkeinstellungen', 'state:buero', 'state:lohnsonderfall') then
    return new;
  end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;

  -- ① la carte des Sonderfälle -------------------------------------------------
  if v_gk = 'state:lohnsonderfall' then
    if coalesce(jsonb_typeof(v_neu), '') <> 'object' then v_neu := '{}'::jsonb; end if;
    if coalesce(jsonb_typeof(v_alt), '') <> 'object' then v_alt := '{}'::jsonb; end if;
    for r in
      select coalesce(a.key, n.key) k, a.value alt, n.value neu
        from jsonb_each(v_alt) a full join jsonb_each(v_neu) n on a.key = n.key
       where a.value is distinct from n.value
    loop
      v_monat := substring(r.k from '\|([0-9]{4}-[0-9]{2})-[0-9]{2}$');
      if not public.lohnmonat_geschlossen(v_monat, v_vor) then continue; end if;
      -- la recopie d'un renommage : clé neuve, même jour, valeur identique déjà là
      if r.alt is null and exists (
           select 1 from jsonb_each(v_alt) x
            where x.key <> r.k
              and substring(x.key from '\|([0-9]{4}-[0-9]{2}-[0-9]{2})$') = substring(r.k from '\|([0-9]{4}-[0-9]{2}-[0-9]{2})$')
              and x.value = r.neu) then
        continue;
      end if;
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
        using errcode = '42501';
    end loop;
    return new;
  end if;

  -- ② les listes (par id) ------------------------------------------------------
  if coalesce(jsonb_typeof(v_neu), '') <> 'array' then v_neu := '[]'::jsonb; end if;
  if coalesce(jsonb_typeof(v_alt), '') <> 'array' then v_alt := '[]'::jsonb; end if;
  for r in
    with a as (select coalesce(x ->> 'id', md5(x::text)) id, x e from jsonb_array_elements(v_alt) x where jsonb_typeof(x) = 'object'),
         n as (select coalesce(x ->> 'id', md5(x::text)) id, x e from jsonb_array_elements(v_neu) x where jsonb_typeof(x) = 'object')
    select a.e alt, n.e neu
      from a full join n on a.id = n.id
     where a.e is distinct from n.e
  loop
    foreach v_seite in array array[r.alt, r.neu] loop
      if v_seite is null then continue; end if;
      v_zu := null;
      if v_gk = 'state:buero' then
        v_monat := left(coalesce(v_seite ->> 'datum', ''), 7);
        if public.buero_kv_monat_geschlossen(v_monat, v_vor) then
          raise exception 'Büro-Monat % ist geschlossen — zuerst den Büro-Monat wieder öffnen', v_monat
            using errcode = '42501';
        end if;
      elsif v_gk = 'state:azkkorrektur'
            or (v_gk = 'state:azkeinstellungen' and v_seite ->> 'art' = 'monatsentscheid') then
        v_monat := left(coalesce(v_seite ->> 'monat', ''), 7);
        if public.lohnmonat_geschlossen(v_monat, v_vor) then v_zu := v_monat; end if;
      else   -- azkeinstellungen « gültig ab »
        v_zu := public.lohnmonat_geschlossen_ab(v_seite ->> 'ab', v_vor);
      end if;
      if v_zu is not null then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_zu
          using errcode = '42501';
      end if;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_monat_listen_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohn_monat_listen on public.app_state;
create trigger trg_17_lohn_monat_listen
  before insert or update on public.app_state
  for each row when (new.key in ('state:azkkorrektur', 'demo:state:azkkorrektur',
                                 'state:azkeinstellungen', 'demo:state:azkeinstellungen',
                                 'state:buero', 'demo:state:buero',
                                 'state:lohnsonderfall', 'demo:state:lohnsonderfall'))
  execute function public.lohn_monat_listen_garde();

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
