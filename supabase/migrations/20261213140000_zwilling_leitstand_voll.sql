-- =============================================================================
-- 20261213140000 · ZWILLING — LEITSTAND COMPLET, SOLL DÉDUIT, AUTONOMIE MESURÉE, FRISTEN QUI AGISSENT
-- (Z1, corrections après l'audit, 13.12.2026 ; clés zwilling:leitstand_voll_1213 et zwilling:fristen_wirken_1213).
-- Fiches : docs/schalter/zwilling-leitstand-voll-1213.md, docs/schalter/zwilling-fristen-wirken-1213.md.
--
-- ADDITIF SEULEMENT : deux tables neuves (RLS armée, aucun accès direct), des fonctions neuves. Aucune table existante n'est
-- modifiée, aucune fonction existante n'est remplacée ; rien n'est jamais effacé. AUCUNE table de paie n'est lue.
--   · zwilling_kette_woche : l'historique hebdomadaire de la chaîne (un maillon par ligne, heures), écrit UNE fois par
--     semaine close par le premier compte du bureau qui ouvre le Leitstand → la source « Historie » du Soll ;
--   · zwilling_leitstand_soll_setzen : la garde du Soll — refus (23514) d'un Soll sur un maillon qui n'a aucune mesure
--     dans les 5 dernières semaines, d'un Soll général sans maillon 1 mesuré ; puis le geste d'hier (zwilling_soll_setzen) ;
--   · zwilling_autonomie_melden : l'historique d'autonomie s'écrit (exécutée / corrigée / erreur), une fois par fait
--     (zwilling_autonomie_beleg, clé unique ligne + référence) → zwilling_autonomie_verlauf peut permettre 3 et 4 ;
--   · zwilling_autonomie_einheitlich : une seule échelle — le niveau du Netz (0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch,
--     3 Auto) repris dans les niveaux 1–4 (0 → 1, 1 → 2, 2 et 3 → 4), sous le plafond de la ligne ;
--   · zwilling_fristen_wirksam : les Fristen réglées, lisibles par tout le bureau quand zwilling:fristen_wirken_1213 est
--     allumée (l'app les applique ; éteinte : 55000, les valeurs codées d'hier).
-- AUS : chaque porte répond 55000 — l'app d'hier.
-- Dépend de 20261213030000 (catalogue, aides de profil), 20261213060000 (Soll), 20261213090000 (Regler, autonomie, Fristen).
-- =============================================================================

create table if not exists public.zwilling_kette_woche (
  montag          date not null check (extract(isodow from montag) = 1),
  glied           int  not null check (glied between 1 and 7),
  stunden         numeric check (stunden is null or stunden >= 0),
  geschrieben_am  timestamptz not null default now(),
  geschrieben_von uuid,
  primary key (montag, glied)
);
comment on table public.zwilling_kette_woche is
  'Z1 (13.12.2026) : la chaîne de l''heure d''une semaine close, maillon par maillon (null = nicht gemessen). Écrite une fois. Nur über RPC. Nie löschen.';
alter table public.zwilling_kette_woche enable row level security;
revoke all on table public.zwilling_kette_woche from public, anon, authenticated;

create table if not exists public.zwilling_autonomie_beleg (
  katalog_id text not null references public.zwilling_katalog (id),
  ref        text not null check (length(ref) between 1 and 200),
  ergebnis   text not null check (ergebnis in ('ausgefuehrt', 'korrigiert', 'fehler')),
  von        uuid,
  am         timestamptz not null default now(),
  primary key (katalog_id, ref)
);
comment on table public.zwilling_autonomie_beleg is
  'Z1 (13.12.2026) : la pièce de chaque mesure d''autonomie (un fait ne compte qu''une fois). Nur über RPC. Nie löschen.';
alter table public.zwilling_autonomie_beleg enable row level security;
revoke all on table public.zwilling_autonomie_beleg from public, anon, authenticated;

-- ① les interrupteurs et la garde ------------------------------------------------------------------------------------
create or replace function public.zwilling_leitstand_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:leitstand_voll_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
create or replace function public.zwilling_fristen_wirken_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:fristen_wirken_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- un compte du bureau, actif ; la clé allumée (p_frist : la clé des Fristen au lieu de celle du Leitstand)
create or replace function public.zwilling_leitstand_garde(p_frist boolean default false)
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if (case when p_frist then not public.zwilling_fristen_wirken_an() else not public.zwilling_leitstand_an() end) then
    raise exception 'Ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;

-- la semaine de Berlin en cours (lundi)
create or replace function public.zwilling_montag_heute()
returns date language sql stable security definer set search_path = '' as $$
  select ((now() at time zone 'Europe/Berlin')::date - (extract(isodow from (now() at time zone 'Europe/Berlin')::date)::int - 1));
$$;

do $rv$
declare f text;
begin
  foreach f in array array['zwilling_leitstand_an()', 'zwilling_fristen_wirken_an()', 'zwilling_leitstand_garde(boolean)', 'zwilling_montag_heute()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv$;

-- ② l'historique hebdomadaire de la chaîne ----------------------------------------------------------------------------
-- écrire une semaine CLOSE (lundi passé, au plus 12 semaines en arrière) ; une ligne déjà écrite ne change jamais
create or replace function public.zwilling_kette_woche_schreiben(p_montag date, p_glieder jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_neu int := 0;
  k text;
  v jsonb;
  v_n int;
begin
  ich := public.zwilling_leitstand_garde();
  if p_montag is null or extract(isodow from p_montag) <> 1 or p_montag >= public.zwilling_montag_heute()
     or p_montag < public.zwilling_montag_heute() - 84 or jsonb_typeof(p_glieder) is distinct from 'object' then
    raise exception 'Ungültige Woche' using errcode = '22023';
  end if;
  for k, v in select * from jsonb_each(p_glieder) loop
    if k !~ '^[1-7]$' or not (jsonb_typeof(v) = 'null' or (jsonb_typeof(v) = 'number' and (v #>> '{}')::numeric >= 0 and (v #>> '{}')::numeric < 100000)) then
      raise exception 'Ungültiger Wert' using errcode = '22023';
    end if;
  end loop;
  for k, v in select * from jsonb_each(p_glieder) loop
    insert into public.zwilling_kette_woche (montag, glied, stunden, geschrieben_von)
    values (p_montag, k::int, case when jsonb_typeof(v) = 'null' then null else (v #>> '{}')::numeric end, ich)
    on conflict (montag, glied) do nothing;
    get diagnostics v_n = row_count;
    v_neu := v_neu + v_n;
  end loop;
  return jsonb_build_object('montag', p_montag, 'neu', v_neu);
end;
$$;
revoke all on function public.zwilling_kette_woche_schreiben(date, jsonb) from public, anon;
grant execute on function public.zwilling_kette_woche_schreiben(date, jsonb) to authenticated, service_role;

-- lire les 12 dernières semaines
create or replace function public.zwilling_kette_woche_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden) order by w.montag, w.glied)
           from public.zwilling_kette_woche w where w.montag >= public.zwilling_montag_heute() - 84), '[]'::jsonb),
    'montag_heute', public.zwilling_montag_heute());
end;
$$;
revoke all on function public.zwilling_kette_woche_lesen() from public, anon;
grant execute on function public.zwilling_kette_woche_lesen() to authenticated, service_role;

-- ③ la garde du Soll ----------------------------------------------------------------------------------------------------
create or replace function public.zwilling_leitstand_soll_setzen(p_ziel text, p_geste text, p_wert numeric default null, p_einheit text default null,
  p_abgeleitet jsonb default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_glied int;
begin
  ich := public.zwilling_leitstand_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_ziel is null or p_ziel !~ '^(gesamt|glied:[2-7]|bedingung:(person_regel|einweisung|fahrzeug|fahrt|unterkunft|material|kraftstoff|system))$' then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if p_geste is distinct from 'zuruecksetzen' then
    if p_ziel like 'glied:%' then
      v_glied := split_part(p_ziel, ':', 2)::int;
      if not exists (select 1 from public.zwilling_kette_woche w where w.glied = v_glied and w.stunden is not null
                      and w.montag >= public.zwilling_montag_heute() - 35) then
        raise exception 'Dieses Glied wird nicht gemessen' using errcode = '23514';
      end if;
    elsif p_ziel = 'gesamt' then
      if not exists (select 1 from public.zwilling_kette_woche w where w.glied = 1 and w.stunden > 0 and w.montag >= public.zwilling_montag_heute() - 35)
         or not exists (select 1 from public.zwilling_kette_woche w where w.glied >= 5 and w.stunden is not null and w.montag >= public.zwilling_montag_heute() - 35) then
        raise exception 'Das Gesamt-Soll braucht eine gemessene Kette' using errcode = '23514';
      end if;
    end if;
  end if;
  return public.zwilling_soll_setzen(p_ziel, p_geste, p_wert, p_einheit, p_abgeleitet);
end;
$$;
revoke all on function public.zwilling_leitstand_soll_setzen(text, text, numeric, text, jsonb) from public, anon;
grant execute on function public.zwilling_leitstand_soll_setzen(text, text, numeric, text, jsonb) to authenticated, service_role;

-- ④ l'autonomie mesurée et l'échelle unique -----------------------------------------------------------------------------
-- un geste du bureau sur une proposition du Zwilling : « ausgefuehrt » (reprise telle quelle), « korrigiert » (reprise
-- modifiée ou refusée), « fehler » (l'action a échoué). Une pièce par (ligne, fait) : un fait ne compte qu'une fois.
create or replace function public.zwilling_autonomie_melden(p_katalog_id text, p_ref text, p_ergebnis text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_n int;
begin
  ich := public.zwilling_leitstand_garde();
  if p_katalog_id is null or not exists (select 1 from public.zwilling_katalog where id = p_katalog_id)
     or p_ref is null or length(btrim(p_ref)) not between 1 and 200 or p_ergebnis not in ('ausgefuehrt', 'korrigiert', 'fehler') then
    raise exception 'Ungültige Meldung' using errcode = '22023';
  end if;
  insert into public.zwilling_autonomie_beleg (katalog_id, ref, ergebnis, von) values (p_katalog_id, btrim(p_ref), p_ergebnis, ich)
  on conflict (katalog_id, ref) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 1 then
    perform public.zwilling_autonomie_messen(p_katalog_id, p_ergebnis);
  end if;
  return jsonb_build_object('id', p_katalog_id, 'neu', v_n = 1, 'verlauf', public.zwilling_autonomie_verlauf(p_katalog_id));
end;
$$;
revoke all on function public.zwilling_autonomie_melden(text, text, text) from public, anon;
grant execute on function public.zwilling_autonomie_melden(text, text, text) to authenticated, service_role;

-- le niveau du Netz (art « ablauf », l'élément = le modèle ancré à la ligne) ; null : la ligne n'a pas de modèle réglé
create or replace function public.zwilling_netz_stufe(p_id text)
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  v int;
begin
  if to_regclass('public.netz_motor_stufen') is null then return null; end if;
  execute 'select max(s.stufe) from public.netz_motor_stufen s join public.zwilling_anker a on a.art = ''modell'' and a.element = s.element
            where a.katalog_id = $1 and s.art = ''ablauf''' into v using p_id;
  return v;
end;
$$;
revoke all on function public.zwilling_netz_stufe(text) from public, anon, authenticated;
grant execute on function public.zwilling_netz_stufe(text) to service_role;

-- 0 Aus → 1 · 1 Vorschlagen → 2 · 2 Auto mit Einspruch → 4 · 3 Auto → 4 (concept ch. 14)
create or replace function public.zwilling_netz_als_stufe(p_netz int)
returns int language sql immutable security definer set search_path = '' as $$
  select case p_netz when 0 then 1 when 1 then 2 when 2 then 4 when 3 then 4 end;
$$;
revoke all on function public.zwilling_netz_als_stufe(int) from public, anon, authenticated;
grant execute on function public.zwilling_netz_als_stufe(int) to service_role;

-- l'échelle unique de chaque ligne : le réglage de la Geschäftsführung s'il existe, sinon le Netz repris, sinon le départ ;
-- toujours sous le plafond de la ligne
create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id,
           'netz', public.zwilling_netz_stufe(k.id),
           'stufe', least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                                   public.zwilling_netz_als_stufe(public.zwilling_netz_stufe(k.id)),
                                   public.zwilling_autonomie_stufe(k.id)),
                          public.zwilling_autonomie_grenze(k.id)),
           'quelle', case when exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) then 'leitung'
                          when public.zwilling_netz_stufe(k.id) is not null then 'netz' else 'start' end) order by k.id)
           from public.zwilling_katalog k), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_einheitlich() from public, anon;
grant execute on function public.zwilling_autonomie_einheitlich() to authenticated, service_role;

-- ⑤ les Fristen qui agissent --------------------------------------------------------------------------------------------
create or replace function public.zwilling_fristen_wirksam()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde(true);
  return jsonb_build_object('fristen', coalesce((select jsonb_agg(jsonb_build_object('art', f.art, 'element', f.element, 'portee', f.portee,
           'portee_ref', f.portee_ref, 'wert', f.wert, 'einheit', f.einheit, 'herkunft', f.herkunft, 'geaendert_am', f.geaendert_am)
           order by f.art, f.element, f.portee, f.portee_ref) from public.zwilling_frist f where f.aktiv), '[]'::jsonb),
    'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_fristen_wirksam() from public, anon;
grant execute on function public.zwilling_fristen_wirksam() to authenticated, service_role;
