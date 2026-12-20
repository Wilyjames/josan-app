-- =============================================================================
-- 20261208014700 · NETZ — UNE PROPOSITION PAR PROTOCOLE (M3, 08.12 ; capture de la propriétaire : « pourquoi ça propose
-- la même chose plusieurs fois ? »). VRAIS BUGS : aucune clé ; le seul comportement visible neuf (contexte et regroupement
-- des cartes) est côté client, sous netz:vorschlag_eindeutig_1208 (AUS).
--
-- MESURE PROD (07.12, lecture seule) : 20 propositions ouvertes « glocke:fz_protokoll » pour 5 protocoles (3 Übernahme,
-- 2 Rückgabe), soit 4 par protocole :
--   cause 1 — R17 (fahrzeug_nehmen#2, « wenn: Übernahme ») et R18 (fahrzeug_rueckgabe#1, « wenn: Rückgabe ») partent tous
--             deux de la Glocke fz_protokoll ; la Glocke ne dit pas le type, personne ne lisait le protocole ;
--   cause 2 — un protocole sonne DEUX Glocken du même type (« fz-protokoll:<id> » au Fuhrpark, « fz-protokoll-ma:<id> » au
--             MA) : deux objets, deux Anlass, deux propositions.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucun DELETE ; aucun droit neuf) :
--  ① netz_vorschlag_objekt(anlass) — IMMUTABLE : la clé d'OBJET d'un Anlass. Glocke fz_protokoll primaire ou jumelle
--    (« fz_protokoll:fz-protokoll[-ma]:<id> ») → « fz_protokoll:<id> » ; tout autre Anlass → lui-même.
--  ② netz_fz_protokoll_art(id) — le type réel du protocole (« uebernahme » / « rueckgabe ») lu dans state:fuhrpark
--    (le même tableau `protokolle` que lisent les écrans Fuhrpark) ; null si absent ou illisible. service_role seul.
--  ③ tagesbericht_netz_vorschlaege_schreiben — LA PORTE qui insère, à l'identique, plus un contrôle pour les seules lignes
--    « glocke:fz_protokoll » de fahrzeug_nehmen / fahrzeug_rueckgabe : le protocole doit être du bon type (Übernahme →
--    fahrzeug_nehmen, Rückgabe → fahrzeug_rueckgabe), l'objet doit être la Glocke primaire ou sa jumelle MA (pas un
--    Widerruf, une Zweitwagen-Meldung…), et l'Anlass est ramené à la Glocke primaire « fz_protokoll:fz-protokoll:<id> » :
--    la jumelle retombe sur l'index unique d'hier (tagesbericht_netz_vorschlaege_einmal). Une ligne écartée est comptée
--    « unpassend » (clé rendue seulement si > 0 : la réponse d'hier à l'octet sinon).
--  ④ index unique PARTIEL tagesbericht_netz_vorschlaege_offen_eindeutig : au plus UNE proposition ouverte par
--    (tun, ablauf_id, nr, objet) — le filet sous la porte ; `on conflict do nothing` (sans cible) le respecte.
--  ⑤ CHECK de automatisch_grund ÉLARGI d'une valeur : « doppelt_1208 ».
--  ⑥ DONNÉES : les propositions OUVERTES en double passent à « automatisch » / automatisch_grund « doppelt_1208 »
--    (UPDATE seul). « hinfaellig » n'existe pas dans le CHECK de stand (offen, angenommen, verworfen, automatisch) ;
--    « automatisch » est l'état fermé existant le plus proche : fermé PAR LE SYSTÈME, pas par la Leitung (« verworfen »
--    serait un Nein qu'elle n'a pas dit, et que les mesures des liens comptent), et son grund est obligatoire (CHECK R4),
--    donc la trace. netz_automatik_heute ne compte que grund stufe3 : le compteur « Heute erledigt » ne bouge pas.
--    En double = (a) le protocole est de l'AUTRE type que l'Ablauf ; ou (b) une autre proposition du même
--    (tun, ablauf, nr, protocole) existe déjà, décidée, ou ouverte et prioritaire (Glocke primaire d'abord, puis la plus
--    ancienne). Un protocole introuvable n'est pas jugé sur le type (rien n'est deviné). Idempotent : un second passage
--    ne trouve plus rien. Mesure prod 08.12 : 15 lignes (10 de mauvais type, 5 jumelles MA).
-- PAIE : aucun lien (aucune table de paie lue ni écrite).
-- Inverse : supabase/rollback/20261208014700_netz_vorschlag_eindeutig_inverse.sql.
-- Banc : src/lib/zwilling/__tests__/netz-vorschlag-eindeutig-1208-pglite.test.js
-- =============================================================================

do $ve$
begin
  if to_regprocedure('public.tagesbericht_netz_vorschlaege_schreiben(jsonb,timestamptz,jsonb)') is null
     or to_regclass('public.tagesbericht_netz_vorschlaege') is null
     or not exists (select 1 from information_schema.columns where table_schema = 'public'
                     and table_name = 'tagesbericht_netz_vorschlaege' and column_name = 'automatisch_grund') then
    raise exception '20261208014700 : 20261128900300 (propositions) et 20261202000900 (automatisch_grund) doivent être posées avant'
      using errcode = 'P0001';
  end if;
end
$ve$;

-- ① ---------------------------------------------------------------------------
create or replace function public.netz_vorschlag_objekt(p_anlass text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select case when p_anlass ~ '^fz_protokoll:fz-protokoll(-ma)?:[A-Za-z0-9_.-]{1,120}$'
              then 'fz_protokoll:' || substring(p_anlass from '^fz_protokoll:fz-protokoll(?:-ma)?:([A-Za-z0-9_.-]{1,120})$')
              else p_anlass end;
$$;
revoke all on function public.netz_vorschlag_objekt(text) from public, anon, authenticated;
grant execute on function public.netz_vorschlag_objekt(text) to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.netz_fz_protokoll_art(p_id text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_roh text;
  v_fp jsonb;
begin
  if p_id is null or p_id !~ '^[A-Za-z0-9_.-]{1,120}$' then return null; end if;
  select a.value::text into v_roh from public.app_state a where a.key = 'state:fuhrpark';
  begin
    v_fp := nullif(v_roh, '')::jsonb;
  exception when others then
    return null;
  end;
  if jsonb_typeof(v_fp -> 'protokolle') is distinct from 'array' then return null; end if;
  return (select case when e ->> 'art' in ('uebernahme', 'rueckgabe') then e ->> 'art' end
            from jsonb_array_elements(v_fp -> 'protokolle') e
           where jsonb_typeof(e) = 'object' and e ->> 'id' = p_id
           limit 1);
end;
$$;
revoke all on function public.netz_fz_protokoll_art(text) from public, anon, authenticated;
grant execute on function public.netz_fz_protokoll_art(text) to service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlaege_schreiben(p_zeilen jsonb, p_bis timestamptz, p_zaehler jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_z jsonb;
  v_neu int := 0;
  v_da int := 0;
  v_ungueltig int := 0;
  v_unpassend int := 0;
  v_n int;
  v_anlass text;
  v_pid text;
  v_soll text;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  if jsonb_typeof(p_zeilen) is distinct from 'array' or p_bis is null then
    raise exception 'Netz: Zeilen und Stand sind Pflicht' using errcode = '22023';
  end if;
  for v_z in select e.value from jsonb_array_elements(p_zeilen) e loop
    if jsonb_typeof(v_z) <> 'object'
       or coalesce(v_z ->> 'tun', '') not in ('starten', 'melden', 'beenden')
       or coalesce(v_z ->> 'ablauf_id', '') !~ '^[a-z0-9_]{2,40}$'
       or coalesce(v_z ->> 'anlass', '') !~ '^[A-Za-z0-9_:#./-]{1,200}$'
       or coalesce(v_z ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'
       or (jsonb_typeof(v_z -> 'draht_id') = 'string' and (v_z ->> 'draht_id') !~ '^[A-Z][0-9]{2,3}$')
       or (jsonb_typeof(v_z -> 'nr') = 'number' and (v_z ->> 'nr')::numeric not in (1, 2, 3, 4, 5, 6, 7, 8))
       or jsonb_typeof(v_z -> 'stufe') is distinct from 'number' or (v_z ->> 'stufe')::numeric not in (0, 1) then
      v_ungueltig := v_ungueltig + 1;
      continue;
    end if;
    v_anlass := v_z ->> 'anlass';
    -- 20261208014700 : la Glocke fz_protokoll suit le TYPE réel du protocole, et une seule Glocke compte par protocole
    if v_z ->> 'quelle' = 'glocke:fz_protokoll' and v_z ->> 'ablauf_id' in ('fahrzeug_nehmen', 'fahrzeug_rueckgabe') then
      v_soll := case v_z ->> 'ablauf_id' when 'fahrzeug_nehmen' then 'uebernahme' else 'rueckgabe' end;
      v_pid := substring(v_anlass from '^fz_protokoll:fz-protokoll(?:-ma)?:([A-Za-z0-9_.-]{1,120})$');
      if v_pid is null or public.netz_fz_protokoll_art(v_pid) is distinct from v_soll then
        v_unpassend := v_unpassend + 1;
        continue;
      end if;
      v_anlass := 'fz_protokoll:fz-protokoll:' || v_pid;
    end if;
    insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe)
    values (v_z ->> 'tun', v_z ->> 'ablauf_id', case when jsonb_typeof(v_z -> 'nr') = 'number' then (v_z ->> 'nr')::int end,
            v_anlass, v_z ->> 'quelle', case when jsonb_typeof(v_z -> 'draht_id') = 'string' then v_z ->> 'draht_id' end,
            (v_z ->> 'stufe')::int)
    on conflict do nothing;
    get diagnostics v_n = row_count;
    if v_n > 0 then v_neu := v_neu + 1; else v_da := v_da + 1; end if;
  end loop;
  update public.tagesbericht_netz_uhr
     set glocken_bis = greatest(coalesce(glocken_bis, p_bis), p_bis), letzter_lauf = now(), letzter_grund = 'gelaufen',
         letzte_zaehler = jsonb_build_object('neu', v_neu, 'schon_da', v_da, 'ungueltig', v_ungueltig)
                          || case when v_unpassend > 0 then jsonb_build_object('unpassend', v_unpassend) else '{}'::jsonb end
                          || case when jsonb_typeof(p_zaehler) = 'object' then
                               (select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) from jsonb_each(p_zaehler) k
                                 where jsonb_typeof(k.value) in ('number', 'boolean') and k.key ~ '^[a-z_]{1,30}$')
                             else '{}'::jsonb end
   where id = 1;
  return jsonb_build_object('neu', v_neu, 'schon_da', v_da, 'ungueltig', v_ungueltig)
         || case when v_unpassend > 0 then jsonb_build_object('unpassend', v_unpassend) else '{}'::jsonb end;
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb) to service_role;

-- ⑤ ---------------------------------------------------------------------------
alter table public.tagesbericht_netz_vorschlaege drop constraint if exists tagesbericht_netz_vorschlaege_automatisch_grund_check;
alter table public.tagesbericht_netz_vorschlaege add constraint tagesbericht_netz_vorschlaege_automatisch_grund_check
  check (automatisch_grund is null or automatisch_grund in ('stufe3', 'motor_erledigt', 'leitung_erledigt', 'periode_vorbei', 'doppelt_1208'));
comment on column public.tagesbericht_netz_vorschlaege.automatisch_grund is
  'Netz 000900 : vom Netz erledigt (stufe3 = wie das Ja der Leitung ; motor_erledigt = schon vom Motor getan ; leitung_erledigt = schon von der Leitung über eine Motor-Geste getan ; periode_vorbei = Zeitraum vorbei). 20261208014700 : doppelt_1208 = Doppel desselben Fahrzeug-Protokolls (falscher Typ oder Zwillings-Glocke), vom Netz geschlossen.';

-- ⑥ ---------------------------------------------------------------------------
with fz as (
  select v.id, v.tun, v.ablauf_id, coalesce(v.nr, 0) nr, v.stand, v.erstellt_am, v.automatisch_grund,
         substring(v.anlass from '^fz_protokoll:fz-protokoll(?:-ma)?:([A-Za-z0-9_.-]{1,120})$') pid,
         v.anlass like 'fz_protokoll:fz-protokoll-ma:%' jumelle,
         case v.ablauf_id when 'fahrzeug_nehmen' then 'uebernahme' else 'rueckgabe' end soll
    from public.tagesbericht_netz_vorschlaege v
   where v.quelle = 'glocke:fz_protokoll' and v.ablauf_id in ('fahrzeug_nehmen', 'fahrzeug_rueckgabe')
), mit_art as (
  select fz.*, public.netz_fz_protokoll_art(fz.pid) art from fz where fz.pid is not null
), doppelt as (
  select o.id from mit_art o
   where o.stand = 'offen'
     and ((o.art is not null and o.art <> o.soll)
          or exists (select 1 from mit_art x
                      where x.id <> o.id and x.tun = o.tun and x.ablauf_id = o.ablauf_id and x.nr = o.nr and x.pid = o.pid
                        and x.automatisch_grund is distinct from 'doppelt_1208'
                        and (x.art is null or x.art = x.soll)
                        and (x.stand <> 'offen'
                             or (x.jumelle, x.erstellt_am, x.id) < (o.jumelle, o.erstellt_am, o.id))))
)
update public.tagesbericht_netz_vorschlaege v
   set stand = 'automatisch', automatisch_am = now(), automatisch_grund = 'doppelt_1208'
 where v.id in (select d.id from doppelt d) and v.stand = 'offen';

-- ④ ---------------------------------------------------------------------------
create unique index if not exists tagesbericht_netz_vorschlaege_offen_eindeutig
  on public.tagesbericht_netz_vorschlaege (tun, ablauf_id, coalesce(nr, 0), public.netz_vorschlag_objekt(anlass))
  where stand = 'offen';
