-- =============================================================================
-- 20261204202130 · M10 LOT T15-bis (04.12.2026, décision M10 59, découpage D14) — S70 « Fahrt nach Planänderung » LU AU SERVEUR.
-- =============================================================================
-- La règle du navigateur : fahrgemeinschaft/menue.js#fahrtNachPlanaenderungListe (legacy/App.jsx l.4569, semaine OUVERTE),
--  qui appelle fgAktualitaet et fgNichtDabei (fahrgemeinschaft/logic.js). Un cas par covoiturage « Bestätigt » ou
--  « Problem » du jour : son conducteur n'est plus au plan de ce chantier (« fahrer_weg »), ou un passager n'y est plus,
--  ou la capacité est dépassée (« platz_frei ») — et au moins une personne est nommée : qui n'est plus au plan, ou qui y
--  est sans aucune place. Le Stamm n'est pas lu (il n'en a pas besoin).
--
-- CE QUE POSE CETTE MIGRATION :
--  ① netz_plan_fahrt_planaenderung(jsonb, text, jsonb) (IMMUTABLE, service_role seul) : les cas d'UNE semaine
--     → [{ fg, schluessel, datum, stand }] (fg = l'id nettoyé du covoiturage ; schluessel = la clé du cas au navigateur,
--     l'id ou « chantier|jour » ; aucun nom de personne rendu) ;
--  ② netz_plan_s70_fakten(date) (STABLE, SECURITY DEFINER) : chaque semaine du lundi du jour (Berlin), fait
--     `plan:fahrt_nach_planaenderung`, objet = l'id du covoiturage ; sans id ou hors ^[A-Za-z0-9_.-]{1,71}$ : pas rendu ;
--  ③ netz_plan_server_fakten(date) : le corps EN VIGUEUR (20261204202120) à l'octet + UNE ligne marquée « lot T15-bis (S70) ».
-- LECTURE SEULE : le plan (comme S90, netz_plan_einsaetze), app_state 'state:fahrgemeinschaften' (id, status, datum,
--  baustelle, plaetze, fahrer { name, maId }, mitfahrer [{ name, maId }]). Ni Stamm, ni paie, ni Kraftstoff. 0 écriture.
-- INVERSE : supabase/rollback/20261204202130_netz_signale_server_plan_s70_inverse.sql (55000 sous la clé AN).
-- Bancs : src/__tests__/m10-t15bis/t15bis-s70-pglite.test.js
-- =============================================================================
do $t15bis_s70$
begin
  if to_regprocedure('public.netz_plan_s90_fakten(date)') is null or to_regprocedure('public.netz_plan_einsaetze(jsonb, text[])') is null then
    raise exception '20261204202130 : netz_plan_s90_fakten / netz_plan_einsaetze (20261204202120) does not exist' using errcode = '42883';
  end if;
end
$t15bis_s70$;

-- ① fahrtNachPlanaenderungListe(…) d'UNE semaine
create or replace function public.netz_plan_fahrt_planaenderung(p_woche jsonb, p_montag text, p_fgs jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  with e as (   -- jeTag : chaque Einsatz nommé, avec son jour, son maId, son chantier (nettoyé) et s'il est encore sur place
    select x.v ->> 'datum' datum, lower(x.v ->> 'name') nm, x.v ->> 'name' name, x.v ->> 'maid' maid, public.netz_plan_js_cleanj(x.v -> 'baustelle') bname,
           not (public.netz_plan_js_cleanj(x.v -> 'status') = 'Storniert' or public.netz_plan_js_cleanj(x.v -> 'status') ~* '^Ausfallschicht') vorort
      from jsonb_array_elements(public.netz_plan_einsaetze(jsonb_build_array(jsonb_build_object('montag', p_montag, 'woche', p_woche)), array[p_montag])) x(v)
  ), fg as (
    select f.v, f.o, lower(public.netz_plan_js_cleanj(f.v -> 'baustelle')) bst
      from jsonb_array_elements(case when jsonb_typeof(p_fgs) = 'array' then p_fgs else '[]'::jsonb end) with ordinality f(v, o)
     where jsonb_typeof(f.v) = 'object'
  ), leb as (   -- FG_LEBENDE_STATUS et un jour de la semaine
    select fg.* from fg
     where fg.v -> 'status' in ('"Bestätigt"'::jsonb, '"Problem"'::jsonb) and jsonb_typeof(fg.v -> 'datum') = 'string'
       and exists (select 1 from e where e.datum = fg.v ->> 'datum')
  ), pers as (   -- [fahrer, ...mitfahrer] ; k = 0 pour le conducteur
    select leb.o, p.v pv, p.k from leb
    cross join lateral (
      select leb.v -> 'fahrer' v, 0::bigint k where public.netz_plan_js_wahr(leb.v -> 'fahrer')
      union all
      select m.v, m.o from jsonb_array_elements(case when jsonb_typeof(leb.v -> 'mitfahrer') = 'array' then leb.v -> 'mitfahrer' else '[]'::jsonb end) with ordinality m(v, o)
    ) p
  ), ist as (   -- istDa : par le nom, ou par le maId ; ni l'un ni l'autre → rien à juger
    select pers.*,
           case when jsonb_typeof(pers.pv) = 'object' then lower(public.netz_plan_js_cleanj(pers.pv -> 'name')) else '' end pnm,
           case when jsonb_typeof(pers.pv) = 'object' then public.netz_plan_js_cleanj(pers.pv -> 'maId') else '' end pid
      from pers
  ), ist2 as (
    select i.*, l.v fgv,
           (i.pnm = '' and i.pid = '')
           or (i.pnm <> '' and exists (select 1 from e where e.datum = l.v ->> 'datum' and e.vorort and (e.bname = '' or lower(e.bname) = l.bst) and e.nm = i.pnm))
           or (i.pid <> '' and exists (select 1 from e where e.datum = l.v ->> 'datum' and e.vorort and (e.bname = '' or lower(e.bname) = l.bst) and e.maid <> '' and e.maid = i.pid)) da
      from ist i join leb l on l.o = i.o
  ), urteil as (
    select l.o, l.v, l.bst,
           coalesce(bool_or(not i.da) filter (where i.k = 0), false) fahrer_weg,
           coalesce(bool_or(not i.da) filter (where i.k > 0), false)
           -- règle 8 : fg.plaetze != null et (fg.mitfahrer || []).length > (+fg.plaetze || 0) (une longueur indéfinie ne dépasse rien)
           or (l.v -> 'plaetze' is not null and jsonb_typeof(l.v -> 'plaetze') <> 'null'
               and coalesce((case when public.netz_plan_js_wahr(l.v -> 'mitfahrer') then public.netz_plan_js_len(l.v -> 'mitfahrer') else 0 end)
                   > (case when public.netz_plan_js_zahl(l.v -> 'plaetze') <> 'NaN'::float8 and public.netz_plan_js_zahl(l.v -> 'plaetze') <> 0
                           then public.netz_plan_js_zahl(l.v -> 'plaetze') else 0 end), false)) platz,
           -- weg : les personnes nommées qui ne sont plus au plan de ce chantier ce jour-là
           coalesce(bool_or(i.pnm <> '' and not exists (select 1 from e where e.datum = l.v ->> 'datum' and e.vorort and (e.bname = '' or lower(e.bname) = l.bst) and e.nm = i.pnm)), false) weg
      from leb l left join ist2 i on i.o = l.o
     group by l.o, l.v, l.bst
  ), ohne as (   -- fgNichtDabei : au plan de ce chantier, hors de ce covoiturage, et organisé dans aucun autre
    select u.o, exists (
      select 1 from e
       where u.bst <> '' and public.netz_plan_js_wahr(u.v -> 'datum') and e.datum = u.v ->> 'datum' and e.vorort and lower(e.bname) = u.bst
         and not exists (select 1 from ist i where i.o = u.o and i.pnm <> '' and i.pnm = e.nm)
         and not exists (
           select 1 from fg f2
            where jsonb_typeof(f2.v -> 'datum') = 'string' and f2.v ->> 'datum' = u.v ->> 'datum' and f2.bst = u.bst
              and f2.v -> 'status' in ('"Bestätigt"'::jsonb, '"Problem"'::jsonb)
              and exists (
                select 1 from (select f2.v -> 'fahrer' x union all
                               select m.x from jsonb_array_elements(case when jsonb_typeof(f2.v -> 'mitfahrer') = 'array' then f2.v -> 'mitfahrer' else '[]'::jsonb end) m(x)) p
                 where jsonb_typeof(p.x) = 'object'
                   and ((public.netz_plan_js_wahr(p.x -> 'maId') and p.x -> 'maId' = to_jsonb(case when e.maid <> '' then e.maid else e.name end))
                        or lower(public.netz_plan_js_cleanj(p.x -> 'name')) = lower(case when e.maid <> '' then e.maid else e.name end))))) ohne
      from urteil u
  )
  select coalesce(jsonb_agg(jsonb_build_object('fg', public.netz_plan_js_cleanj(u.v -> 'id'), 'datum', u.v ->> 'datum',
           'schluessel', coalesce(nullif(public.netz_plan_js_cleanj(u.v -> 'id'), ''), u.bst || '|' || (u.v ->> 'datum')),
           'stand', case when u.fahrer_weg then 'fahrer_weg' else 'platz_frei' end) order by u.o), '[]'::jsonb)
    from urteil u join ohne o on o.o = u.o
   where (u.fahrer_weg or u.platz) and (u.weg or o.ohne);
$$;
revoke all on function public.netz_plan_fahrt_planaenderung(jsonb, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_plan_fahrt_planaenderung(jsonb, text, jsonb) to service_role;

-- ② les faits S70 : chaque semaine du lundi du jour de Berlin -----------------------------------------------------------
create or replace function public.netz_plan_s70_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_fg jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  begin
    v_fg := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:fahrgemeinschaften');
  exception when others then
    return '[]'::jsonb;   -- une source illisible ne rend aucun fait
  end;
  v_fg := case when jsonb_typeof(v_fg) = 'object' and jsonb_typeof(v_fg -> 'fahrgemeinschaften') = 'array' then v_fg -> 'fahrgemeinschaften' else '[]'::jsonb end;
  return coalesce((
    select jsonb_agg(jsonb_build_object('typ', 'plan:fahrt_nach_planaenderung', 'objekt', o.objekt) order by o.objekt collate "C")
      from (select distinct f ->> 'fg' objekt
              from jsonb_array_elements(public.netz_plan_wochen_lesen(array[v_montag])) w,
                   jsonb_array_elements(public.netz_plan_fahrt_planaenderung(w -> 'woche', w ->> 'montag', v_fg)) f) o
     where o.objekt <> '' and o.objekt ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_s70_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_s70_fakten(date) to service_role;

-- ③ netz_plan_server_fakten (corps de 20261204202120) à l'octet + UNE ligne marquée (S70) -------------------------------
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
  v_fakten := v_fakten || public.netz_plan_s70_fakten(p_heute);   -- lot T15-bis (S70, 20261204202130) : covoiturages devenus faux après un changement de plan, semaine du jour
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_server_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_server_fakten(date) to service_role;
