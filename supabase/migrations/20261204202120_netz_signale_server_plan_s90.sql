-- =============================================================================
-- 20261204202120 · M10 LOT T15-bis (04.12.2026, décision M10 59, découpage D14) — S90 « Unterkunft fehlt » LU AU SERVEUR,
--  EN REPLI SANS LE STAMM (décision M40 D19, décision M10 105).
-- =============================================================================
-- La règle du navigateur : unterkunft/menue.js#unterkunftFehltListe (appelée par legacy/App.jsx l.4494 sur la semaine
--  OUVERTE). Deux verdicts de maHausStatus (unterkunft/logic.js) font un cas, un par personne et par chantier :
--   · « andere_baustelle » : la personne a un lit ce jour-là, mais rattaché à un AUTRE chantier ;
--   · « fehlt » : pas de lit, et la distance domicile ↔ chantier dit qu'il en faut un.
--  « fehlt » mesure la distance depuis l'ADRESSE DU DOMICILE, qui vient du Stamm (App.jsx l.4442, startVonMenue →
--  stammdaten.mitarbeiter[].start). Le Stamm n'est pas lu (D19) : LE SERVEUR NE JUGE QUE « andere_baustelle ». Une
--  personne sans lit reste, au serveur, « on ne sait pas » (comme le navigateur sans adresse : « pruefung »). Écart écrit,
--  prouvé par le banc ; question à M3 dans le rapport.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① netz_plan_einsaetze(jsonb, text[]) (IMMUTABLE, service_role seul) : weekEinsaetze de lib/woche.js sur les semaines
--     compactes (le même calcul que dans netz_plan_fahrzeug_bedarf, 20261204202110, plus le statut du jour) ;
--  ② netz_plan_unterkunft_fehlt(jsonb, text, jsonb) (IMMUTABLE) : les cas « andere_baustelle » d'UNE semaine
--     → [{ tag, maId, baustelle }] (aucun nom rendu) ;
--  ③ netz_plan_s90_fakten(date) (STABLE, SECURITY DEFINER) : chaque semaine du lundi du jour (Berlin), fait
--     `plan:unterkunft_fehlt`, objet `<maId>.<AAAAMMJJ du premier jour du cas>` ; sans maId ou hors ^[A-Za-z0-9_.-]{1,71}$ :
--     pas rendu ;
--  ④ netz_plan_server_fakten(date) : le corps EN VIGUEUR (20261204202110) à l'octet + UNE ligne marquée « lot T15-bis (S90) ».
-- LECTURE SEULE : le plan (comme S57), app_state 'state:unterkunft' (unterkuenfte : baustelle, belegungen : maId, name,
--  von, bis). Ni Stamm, ni paie. 0 écriture, 0 DELETE.
-- INVERSE : supabase/rollback/20261204202120_netz_signale_server_plan_s90_inverse.sql (55000 sous la clé AN).
-- Bancs : src/__tests__/m10-t15bis/t15bis-s90-pglite.test.js
-- =============================================================================
do $t15bis_s90$
begin
  if to_regprocedure('public.netz_plan_s57_fakten(date)') is null or to_regprocedure('public.netz_plan_wochen_lesen(date[])') is null
     or to_regprocedure('public.netz_plan_js_cleanj(jsonb)') is null or to_regprocedure('public.netz_plan_js_gleich(jsonb, jsonb)') is null then
    raise exception '20261204202120 : netz_plan_s57_fakten / netz_plan_wochen_lesen / netz_plan_js_* (20261204202110) does not exist' using errcode = '42883';
  end if;
end
$t15bis_s90$;

-- ① weekEinsaetze : [{ wo, montag, bi, d, pi, datum, baustelle (brut), name, maid, auto, status (brut) }] dans l'ordre (semaine, bloc, jour, personne)
create or replace function public.netz_plan_einsaetze(p_wochen jsonb, p_montage text[])
returns jsonb language sql immutable set search_path = '' as $$
  with w as (
    select x.v ->> 'montag' montag, x.v -> 'woche' woche, x.o wo
      from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) with ordinality x(v, o)
     where jsonb_typeof(x.v -> 'woche') = 'object' and (x.v ->> 'montag') = any (p_montage)
  ), bl as (
    select w.montag, w.wo, (b.o - 1)::int bi, b.v blk,
           case when jsonb_typeof(b.v -> 't') = 'array' then b.v -> 't' else '[]'::jsonb end t
      from w, jsonb_array_elements(case when jsonb_typeof(w.woche -> 'blocks') = 'array' then w.woche -> 'blocks' else '[]'::jsonb end) with ordinality b(v, o)
     where jsonb_typeof(b.v) = 'object'
  ), tg as (   -- weekEinsaetze : le jour compte s'il est planifié (tagGeplant) ou s'il porte un titre
    select bl.montag, bl.wo, bl.bi, d.d, bl.blk,
           coalesce((select t.v from jsonb_array_elements(bl.t) with ordinality t(v, o) where public.netz_plan_js_wahr(t.v) order by t.o limit 1), '"—"'::jsonb) erster,
           bl.t -> d.d titel, a.a
      from bl cross join generate_series(0, 6) d(d)
      cross join lateral (select case when jsonb_typeof(bl.blk -> 'd') = 'array' then bl.blk -> 'd' -> d.d end a) a
  ), tg2 as (
    select tg.*,
           case when public.netz_plan_js_wahr(tg.titel) then tg.titel else tg.erster end baustelle,
           case when public.netz_plan_js_wahr(tg.a) and public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 6)) then public.netz_plan_js_index(tg.a, 6) else '""'::jsonb end status
      from tg
     where public.netz_plan_js_wahr(tg.titel)
        or (public.netz_plan_js_wahr(tg.a)
            and (public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 0)) or public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 1))
                 or public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 2))
                 or (jsonb_typeof(public.netz_plan_js_index(tg.a, 15)) in ('object', 'array')
                     and coalesce(public.netz_plan_js_index(tg.a, 15) -> 'geplant' in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)
                                  or (jsonb_typeof(public.netz_plan_js_index(tg.a, 15) -> 'geplant') = 'number'
                                      and (public.netz_plan_js_index(tg.a, 15) ->> 'geplant')::numeric = 1), false))))
  ), zelle as (   -- la case de la personne pi ce jour-là (unpackWeek), puis effektiveZelle
    select tg2.montag, tg2.wo, tg2.bi, tg2.d, (r.o - 1)::int pi, tg2.baustelle, tg2.status, r.v -> tg2.d x
      from tg2, jsonb_array_elements(case when jsonb_typeof(tg2.blk -> 'p') = 'array' then tg2.blk -> 'p' else '[]'::jsonb end) with ordinality r(v, o)
     where jsonb_typeof(r.v) = 'array' and tg2.d < jsonb_array_length(r.v)
  ), feld as (
    select z.*,
           case when public.netz_plan_js_wahr(z.x) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 1)) then public.netz_plan_js_index(z.x, 1) else '""'::jsonb end gm,
           case when public.netz_plan_js_wahr(z.x) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 2)) then public.netz_plan_js_index(z.x, 2) else '""'::jsonb end ab,
           case when public.netz_plan_js_wahr(z.x) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 3)) then public.netz_plan_js_index(z.x, 3) else '""'::jsonb end auto,
           case when public.netz_plan_js_wahr(z.x) and coalesce(public.netz_plan_js_len(z.x) > 4, false) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 4))
                then public.netz_plan_js_index(z.x, 4) end ma,
           case when public.netz_plan_js_wahr(z.x) and coalesce(public.netz_plan_js_len(z.x) > 4, false) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 5))
                then public.netz_plan_js_index(z.x, 5) end abma
      from zelle z
  ), einsatz as (
    select f.montag, f.wo, f.bi, f.d, f.pi,
           to_char(f.montag::date + f.d, 'YYYY-MM-DD') datum,
           lower(public.netz_plan_js_cleanj(f.baustelle)) bkey,
           public.netz_plan_js_cleanj(f.auto) in ('x', 'X', '1', 'ja', 'JA', 'Ja', '✓') auto, f.status,
           case when public.netz_plan_js_cleanj(f.ab) <> '' then public.netz_plan_js_cleanj(f.ab) else public.netz_plan_js_cleanj(f.gm) end name,
           case when public.netz_plan_js_cleanj(f.ab) <> '' then public.netz_plan_js_cleanj(f.abma) else public.netz_plan_js_cleanj(f.ma) end maid
      from feld f
  )
  select coalesce(jsonb_agg(jsonb_build_object('wo', e.wo, 'montag', e.montag, 'bi', e.bi, 'd', e.d, 'pi', e.pi, 'datum', e.datum, 'baustelle', f.baustelle,
           'name', e.name, 'maid', e.maid, 'auto', e.auto, 'status', e.status) order by e.wo, e.bi, e.d, e.pi), '[]'::jsonb)
    from einsatz e join feld f on f.wo = e.wo and f.bi = e.bi and f.d = e.d and f.pi = e.pi
   where e.name <> '';
$$;

-- deckt(b, datum) : b.von vrai, datum >= b.von, et (b.bis faux ou datum <= b.bis) ; comparaison de chaînes de JavaScript
--  (un nombre ou un booléen ne se compare pas à une date : faux ; un tableau ou un objet se compare par String(x))
create or replace function public.netz_plan_deckt(p_b jsonb, p_datum text)
returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(p_b) = 'object' and public.netz_plan_js_wahr(p_b -> 'von')
     and jsonb_typeof(p_b -> 'von') in ('string', 'array', 'object') and p_datum >= public.netz_plan_js_text(p_b -> 'von') collate "C"
     and (not public.netz_plan_js_wahr(p_b -> 'bis')
          or (jsonb_typeof(p_b -> 'bis') in ('string', 'array', 'object') and p_datum <= public.netz_plan_js_text(p_b -> 'bis') collate "C"));
$$;

-- ② unterkunftFehltListe(…) d'UNE semaine, SANS l'adresse du domicile : seuls les cas « andere_baustelle »
create or replace function public.netz_plan_unterkunft_fehlt(p_woche jsonb, p_montag text, p_uk jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  with uk as (
    select u.v, u.o from jsonb_array_elements(case when jsonb_typeof(p_uk) = 'array' then p_uk else '[]'::jsonb end) with ordinality u(v, o)
     where jsonb_typeof(u.v) = 'object'
  ), e as (
    select x.v, x.o, x.v ->> 'datum' datum, x.v ->> 'name' nmw, x.v ->> 'maid' maid, public.netz_plan_js_cleanj(x.v -> 'baustelle') bname
      from jsonb_array_elements(public.netz_plan_einsaetze(jsonb_build_array(jsonb_build_object('montag', p_montag, 'woche', p_woche)), array[p_montag]))
           with ordinality x(v, o)
     where not (public.netz_plan_js_cleanj(x.v -> 'status') = 'Storniert' or public.netz_plan_js_cleanj(x.v -> 'status') ~* '^Ausfallschicht')
  ), bett as (   -- maUnterkunftAm : la PREMIÈRE maison dont une Belegung couvre le jour, par l'id d'abord (s'il y en a un), sinon par le nom
    select e.*, w.wer,
           (select u.v from uk u
             where w.wer <> '' and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(u.v -> 'belegungen') = 'array' then u.v -> 'belegungen' else '[]'::jsonb end) b(x)
                                         where jsonb_typeof(b.x) = 'object'
                                           and (public.netz_plan_js_gleich(b.x -> 'maId', to_jsonb(w.wer)) or lower(public.netz_plan_js_cleanj(b.x -> 'name')) = lower(w.wer))
                                           and public.netz_plan_deckt(b.x, e.datum))
             order by u.o limit 1) haus
      from e
      cross join lateral (
        select case when e.maid <> '' and exists (
                 select 1 from uk u, jsonb_array_elements(case when jsonb_typeof(u.v -> 'belegungen') = 'array' then u.v -> 'belegungen' else '[]'::jsonb end) b(x)
                  where jsonb_typeof(b.x) = 'object'
                    and (public.netz_plan_js_gleich(b.x -> 'maId', to_jsonb(e.maid)) or lower(public.netz_plan_js_cleanj(b.x -> 'name')) = lower(e.maid))
                    and public.netz_plan_deckt(b.x, e.datum)) then e.maid else e.nmw end wer
      ) w
  ), fall as (
    select distinct on (lower(b.nmw) || '|' || lower(b.bname)) b.o, b.datum, b.maid, b.bname
      from bett b
     where b.haus is not null
       and lower(public.netz_plan_js_cleanj(b.haus -> 'baustelle')) <> '' and lower(b.bname) <> ''
       and lower(public.netz_plan_js_cleanj(b.haus -> 'baustelle')) <> lower(b.bname)
     order by lower(b.nmw) || '|' || lower(b.bname), b.o
  )
  select coalesce(jsonb_agg(jsonb_build_object('tag', f.datum, 'maId', f.maid, 'baustelle', f.bname) order by f.o), '[]'::jsonb) from fall f;
$$;

do $rechte$
declare f text;
begin
  foreach f in array array['public.netz_plan_einsaetze(jsonb, text[])', 'public.netz_plan_deckt(jsonb, text)', 'public.netz_plan_unterkunft_fehlt(jsonb, text, jsonb)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end
$rechte$;

-- ③ les faits S90 : chaque semaine du lundi du jour de Berlin -----------------------------------------------------------
create or replace function public.netz_plan_s90_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_uk jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  begin
    v_uk := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:unterkunft');
  exception when others then
    return '[]'::jsonb;   -- une source illisible ne rend aucun fait
  end;
  v_uk := case when jsonb_typeof(v_uk) = 'object' and jsonb_typeof(v_uk -> 'unterkuenfte') = 'array' then v_uk -> 'unterkuenfte' else '[]'::jsonb end;
  return coalesce((
    select jsonb_agg(jsonb_build_object('typ', 'plan:unterkunft_fehlt', 'objekt', o.objekt) order by o.objekt collate "C")
      from (select distinct f ->> 'maId' || '.' || replace(f ->> 'tag', '-', '') objekt
              from jsonb_array_elements(public.netz_plan_wochen_lesen(array[v_montag])) w,
                   jsonb_array_elements(public.netz_plan_unterkunft_fehlt(w -> 'woche', w ->> 'montag', v_uk)) f
             where f ->> 'maId' <> '') o   -- sans maId : pas d'objet (« .AAAAMMJJ » passerait la forme, il ne nomme personne)
     where o.objekt ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_s90_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_s90_fakten(date) to service_role;

-- ④ netz_plan_server_fakten (corps de 20261204202110) à l'octet + UNE ligne marquée (S90) -------------------------------
create or replace function public.netz_plan_server_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_w record;
  v_woche jsonb;
  v_fakten jsonb := '[]'::jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  for v_w in select w.id, w.kopf from public.plan_wochen w
              where w.monday = v_montag and w.deleted_at is null and w.kopf is not null
              order by w.rang nulls last, w.tag collate "C" loop
    -- la semaine telle que plan_woche_lesen la rend (cpu_2210) : kopf + blocs (ordre block_index), jours par wochentag
    select v_w.kopf || jsonb_build_object('blocks', coalesce(jsonb_agg(jsonb_build_object('d', d.tage) order by b.block_index), '[]'::jsonb))
      into v_woche
      from public.plan_bloecke b
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
      ) d
     where b.woche_id = v_w.id;
    v_fakten := v_fakten || coalesce((select jsonb_agg(jsonb_build_object('typ', 'plan:schicht_problem', 'objekt', x ->> 'sid'))
                                        from jsonb_array_elements(public.netz_plan_schicht_problem(v_woche)) x
                                       where x ->> 'sid' ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
  end loop;
  v_fakten := v_fakten || public.netz_plan_s57_fakten(p_heute);   -- lot T15-bis (S57, 20261204202110) : les besoins de véhicule de la semaine du jour et de la suivante
  v_fakten := v_fakten || public.netz_plan_s90_fakten(p_heute);   -- lot T15-bis (S90, 20261204202120) : un lit sur un autre chantier, semaine du jour
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_server_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_server_fakten(date) to service_role;
