-- =============================================================================
-- 20261204202140 · M10 LOT T15-bis (04.12.2026, décision M10 59, découpage D14) — S80 « Material nicht bereit » LU AU SERVEUR,
--  part « nicht erhalten » (les 3 textes selon l'état).
-- =============================================================================
-- La règle du navigateur : material/nichterhalten.js#materialNichtBereitQuelle (l.398) a DEUX sources :
--  (a) les signalements « nicht erhalten » OUVERTS de state:material (materialNichtErhaltenQuelle → offeneMeldungen →
--      meldungStand → uebergabeFuer) ; chacun porte son état de propriété (`stand`) : « » (Josan), « fremd », « unbekannt »,
--      « eigentum_ungemessen » — les 3 textes de entscheidungen.js (textJeStand) plus le texte de base ;
--  (b) le manque tiré du plan × stock (material/logic.js#materialEngpass) : toute la chaîne du stock (lagerPositionen,
--      lagerVerteilen, artikelStand, engpassZeilen). (b) N'EST PAS PORTÉE ICI : écart écrit, elle reste au navigateur.
-- CE QUE POSE CETTE MIGRATION :
--  ① netz_plan_js_txt(jsonb), netz_plan_norm_name(jsonb), netz_plan_menge(jsonb) (IMMUTABLE) : txt, normName, mengeZahl ;
--  ② netz_plan_material_offen(jsonb, jsonb, jsonb, jsonb, text) (IMMUTABLE) : (meldungen, bewegungen, inventar,
--     geloeschteStammdaten, jour de Berlin) → [{ id, schluessel, stand }] des signalements ouverts ; le catalogue de base
--     (MATERIAL_STAMMDATEN, 23 articles, id et nom seulement) est ajouté comme le fait repository.js#mitStammdaten ;
--  ③ netz_plan_s80_fakten(date) (STABLE, SECURITY DEFINER) : fait `plan:material_nicht_bereit`, objet =
--     `<stand>.<id du signalement>` (stand « josan » pour « ») ; hors ^[A-Za-z0-9_.-]{1,71}$ : pas rendu ;
--  ④ netz_plan_server_fakten(date) : le corps EN VIGUEUR (20261204202130) à l'octet + UNE ligne marquée « lot T15-bis (S80) ».
-- LECTURE SEULE : app_state 'state:material' (nichtErhalten, bewegungen : typ, storniert, fehlgeschlagen, geplantFuer,
--  empfaenger, baustelle, artikelId, name, artikel, ts, menge ; inventar : id, name ; geloeschteStammdaten). Ni prix, ni
--  Stamm, ni paie. 0 écriture.
-- INVERSE : supabase/rollback/20261204202140_netz_signale_server_plan_s80_inverse.sql (55000 sous la clé AN).
-- Bancs : src/__tests__/m10-t15bis/t15bis-s80-pglite.test.js
-- =============================================================================
do $t15bis_s80$
begin
  if to_regprocedure('public.netz_plan_s70_fakten(date)') is null or to_regprocedure('public.netz_plan_js_cleanj(jsonb)') is null then
    raise exception '20261204202140 : netz_plan_s70_fakten / netz_plan_js_cleanj (20261204202130, 202110) does not exist' using errcode = '42883';
  end if;
end
$t15bis_s80$;

-- ① txt(v) = String(v == null ? "" : v).trim()
create or replace function public.netz_plan_js_txt(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select case when p is null or jsonb_typeof(p) = 'null' then '' else public.netz_plan_js_trim(public.netz_plan_js_text(p)) end;
$$;
-- normName(s) = String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ")
create or replace function public.netz_plan_norm_name(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select lower(public.netz_plan_js_cleanj(p));
$$;
-- mengeZahl(menge) : null pour null / undefined / « » ; sinon le premier nombre de String(menge), points de milliers
--  allemands retirés, virgule lue point
create or replace function public.netz_plan_menge(p jsonb)
returns double precision language sql immutable set search_path = '' as $$
  select case when p is null or jsonb_typeof(p) = 'null' or p = '""'::jsonb then null
              else substring(replace(regexp_replace(public.netz_plan_js_text(p), '([0-9])\.(?=[0-9]{3}(?![0-9]))', '\1', 'g'), ',', '.')
                             from '-?[0-9]+(?:\.[0-9]+)?')::double precision end;
$$;

-- ② offeneMeldungen(…) : les signalements ouverts, avec leur état de propriété
create or replace function public.netz_plan_material_offen(p_meldungen jsonb, p_bewegungen jsonb, p_inventar jsonb, p_geloescht jsonb, p_heute text)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v_namen jsonb := '{}'::jsonb;   -- katalogNamen : txt(id) → txt(name), le dernier gagne
  v_out jsonb := '[]'::jsonb;
  a jsonb; m jsonb; b jsonb;
  v_art text; v_zelle text; v_ort text; v_schl text; v_id text; v_eig text; v_stand text;
  v_mi text; v_mn text; v_person text; v_bst text; v_seit text; v_ts text; v_bi text; v_broh text; v_g text;
  v_soll double precision; v_k double precision; v_m double precision; v_zu boolean; v_n int;
begin
  if jsonb_typeof(p_meldungen) is distinct from 'array' or jsonb_typeof(p_bewegungen) is distinct from 'array'
     or jsonb_typeof(p_inventar) is distinct from 'array' then
    return null;   -- le magasin n'a pas été lu (ou le navigateur lève) : aucune file
  end if;
  if exists (select 1 from jsonb_array_elements(p_inventar) x where jsonb_typeof(x) = 'null') then
    return null;   -- mitStammdaten lit `a.id` de chaque article : un article null fait lever le navigateur
  end if;
  -- l'inventaire tel que repository.js#norm le rend : stocké + catalogue de base absent (ni supprimé, ni même id, ni même nom)
  for a in select x.v from (select v, o from jsonb_array_elements(p_inventar) with ordinality i(v, o)
                            union all
                            select jsonb_build_object('id', d.id, 'name', d.name), 100000000 + d.o
                              from (select *, row_number() over () o from (values
    ('std-erdungsgarnitur', 'Erdungsgarnitur'),
    ('std-atws-zollner', 'ATWS Zollner'),
    ('std-atws-zollner-td', 'ATWS Zollner TD'),
    ('std-atws-se', 'ATWS SE'),
    ('std-atws-se-td', 'ATWS SE TD'),
    ('std-fa-normal', 'FA Normal'),
    ('std-fa-magnet', 'FA Magnet'),
    ('std-fa-weiche', 'FA Weiche'),
    ('std-gleismagnet', 'Gleismagnet bis 1000 Hz'),
    ('std-el6-signal', 'EL6 Signal'),
    ('std-sh2-scheibe', 'SH2 Scheibe'),
    ('std-lf-set', 'Set Lf-Signalisierung'),
    ('std-gmsr', 'GMSR'),
    ('std-mehrklangsignalhorn', 'Mehrklangsignalhorn'),
    ('std-box', 'Box'),
    ('std-buero-computer', 'Computer / Laptop'),
    ('std-buero-monitor', 'Monitor'),
    ('std-buero-drucker', 'Drucker'),
    ('std-buero-handy', 'Diensthandy'),
    ('std-buero-schreibtisch', 'Schreibtisch'),
    ('std-buero-stuhl', 'Bürostuhl'),
    ('std-buero-tisch', 'Besprechungstisch'),
    ('std-buero-schrank', 'Aktenschrank')) v(id, name)) d
                             where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_geloescht) = 'array' then p_geloescht else '[]'::jsonb end) g
                               where g = to_jsonb(d.id))
              and not exists (select 1 from jsonb_array_elements(p_inventar) x
                               where (jsonb_typeof(x) = 'object' and x -> 'id' = to_jsonb(d.id))
                                  or public.netz_plan_norm_name(case when jsonb_typeof(x) = 'object' then x -> 'name' end) = public.netz_plan_norm_name(to_jsonb(d.name)))) x(v, o)
            order by x.o
  loop
    if jsonb_typeof(a) = 'object' and a -> 'id' is not null and jsonb_typeof(a -> 'id') <> 'null'
       and public.netz_plan_js_txt(a -> 'name') <> '' then
      v_namen := v_namen || jsonb_build_object(public.netz_plan_js_txt(a -> 'id'), public.netz_plan_js_txt(a -> 'name'));
    end if;
  end loop;
  select count(*) into v_n from jsonb_object_keys(v_namen);

  for m in select x from jsonb_array_elements(p_meldungen) x loop
    continue when jsonb_typeof(m) <> 'object';
    -- meldungLesen : la clé (nichtErhaltenSchluessel), l'id, l'état de propriété
    v_art := coalesce(nullif(public.netz_plan_js_txt(m -> 'artikelId'), ''), public.netz_plan_norm_name(m -> 'artikel'));
    v_schl := public.netz_plan_js_txt(m -> 'schluessel');
    if v_schl = '' and v_art <> '' then
      v_zelle := concat_ws('|', nullif(public.netz_plan_js_txt(m -> 'weekTag'), ''), nullif(public.netz_plan_js_txt(m -> 'block'), ''),
                                nullif(public.netz_plan_js_txt(m -> 'tag'), ''));
      v_ort := concat_ws('|', nullif(public.netz_plan_norm_name(m -> 'baustelle'), ''), nullif(public.netz_plan_js_txt(m -> 'datum'), ''));
      v_schl := case when public.netz_plan_js_txt(m -> 'sid') <> '' then public.netz_plan_js_txt(m -> 'sid') || '#' || v_art
                     when v_zelle <> '' then v_zelle || '#' || v_art
                     when v_ort <> '' then v_ort || '#' || v_art
                     else '' end;
    end if;
    continue when v_schl = '';
    continue when m -> 'zurueckgezogen' = 'true'::jsonb;   -- ZURUECKGEZOGEN
    v_id := coalesce(nullif(public.netz_plan_js_txt(m -> 'id'), ''), v_schl);
    v_eig := case when m -> 'eigentum' is null or jsonb_typeof(m -> 'eigentum') = 'null' then null
                  when lower(public.netz_plan_js_txt(m -> 'eigentum')) in ('josan', 'fremd', 'unbekannt') then lower(public.netz_plan_js_txt(m -> 'eigentum'))
                  else 'unbekannt' end;
    v_stand := case when v_eig is null then 'eigentum_ungemessen' when v_eig = 'josan' then '' else v_eig end;

    -- uebergabenFuer : les remises qui comptent, triées par ts
    v_mi := public.netz_plan_js_txt(m -> 'artikelId');
    v_mn := public.netz_plan_norm_name(m -> 'artikel');
    v_person := public.netz_plan_norm_name(m -> 'person');
    v_bst := public.netz_plan_norm_name(m -> 'baustelle');
    v_seit := public.netz_plan_js_txt(m -> 'gemeldetAm');
    v_soll := public.netz_plan_menge(m -> 'menge');
    v_zu := false; v_k := 0;
    for b in select x.v from jsonb_array_elements(p_bewegungen) with ordinality x(v, o)
              where jsonb_typeof(x.v) = 'object'
              order by public.netz_plan_js_txt(x.v -> 'ts') collate "C", x.o loop
      continue when public.netz_plan_js_txt(b -> 'typ') <> 'ausgabe';
      continue when public.netz_plan_js_wahr(b -> 'storniert') or public.netz_plan_js_wahr(b -> 'fehlgeschlagen');
      v_g := public.netz_plan_js_txt(b -> 'geplantFuer');
      continue when v_g <> '' and not (coalesce(p_heute, '') <> '' and left(v_g, 10) collate "C" <= p_heute collate "C");
      continue when v_person <> '' and public.netz_plan_norm_name(b -> 'empfaenger') <> v_person;
      continue when v_bst <> '' and public.netz_plan_norm_name(b -> 'baustelle') <> v_bst;
      -- gleicherArtikel
      v_bi := public.netz_plan_js_txt(b -> 'artikelId');
      if v_mi <> '' and v_bi <> '' then
        continue when v_mi <> v_bi;
      else
        v_broh := public.netz_plan_js_txt(case when public.netz_plan_js_wahr(b -> 'name') then b -> 'name' else b -> 'artikel' end);
        if v_broh = '' and v_bi <> '' and v_n > 0 then v_broh := coalesce(v_namen ->> v_bi, ''); end if;
        continue when v_mn = '' or v_mn <> public.netz_plan_norm_name(to_jsonb(v_broh));
      end if;
      v_ts := public.netz_plan_js_txt(b -> 'ts');
      continue when v_seit <> '' and v_ts <> '' and v_ts collate "C" <= v_seit collate "C";
      continue when v_seit <> '' and v_ts = '';
      -- uebergabeFuer : sans quantité, la première remise ferme ; sinon le cumul (arrondi au centième à chaque pas)
      if v_soll is null or not (v_soll > 0) then v_zu := true; exit; end if;
      v_m := public.netz_plan_menge(b -> 'menge');
      if v_m is null then v_zu := true; exit; end if;
      v_k := floor((v_k + v_m) * 100 + 0.5) / 100;
      if v_k >= v_soll then v_zu := true; exit; end if;
    end loop;
    continue when v_zu;   -- ERLEDIGT
    v_out := v_out || jsonb_build_array(jsonb_build_object('id', v_id, 'schluessel', v_schl, 'stand', v_stand));
  end loop;
  return v_out;
end;
$$;
revoke all on function public.netz_plan_js_txt(jsonb) from public, anon, authenticated;
grant execute on function public.netz_plan_js_txt(jsonb) to service_role;
revoke all on function public.netz_plan_norm_name(jsonb) from public, anon, authenticated;
grant execute on function public.netz_plan_norm_name(jsonb) to service_role;
revoke all on function public.netz_plan_menge(jsonb) from public, anon, authenticated;
grant execute on function public.netz_plan_menge(jsonb) to service_role;
revoke all on function public.netz_plan_material_offen(jsonb, jsonb, jsonb, jsonb, text) from public, anon, authenticated;
grant execute on function public.netz_plan_material_offen(jsonb, jsonb, jsonb, jsonb, text) to service_role;

-- ③ les faits S80 : les signalements ouverts au jour de Berlin
create or replace function public.netz_plan_s80_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_s jsonb;
  v_l jsonb;
  v_t jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  begin
    v_s := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:material');
  exception when others then
    return '[]'::jsonb;   -- une source illisible ne rend aucun fait
  end;
  if jsonb_typeof(v_s) is distinct from 'object' then return '[]'::jsonb; end if;
  -- repository.js#norm : un tiroir faux (absent, null, « », 0, false) est une liste vide
  v_t := jsonb_build_object(
    'n', case when public.netz_plan_js_wahr(v_s -> 'nichtErhalten') then v_s -> 'nichtErhalten' else '[]'::jsonb end,
    'b', case when public.netz_plan_js_wahr(v_s -> 'bewegungen') then v_s -> 'bewegungen' else '[]'::jsonb end,
    'i', case when public.netz_plan_js_wahr(v_s -> 'inventar') then v_s -> 'inventar' else '[]'::jsonb end,
    'g', case when public.netz_plan_js_wahr(v_s -> 'geloeschteStammdaten') then v_s -> 'geloeschteStammdaten' else '[]'::jsonb end);
  v_l := public.netz_plan_material_offen(v_t -> 'n', v_t -> 'b', v_t -> 'i', v_t -> 'g', to_char(p_heute, 'YYYY-MM-DD'));
  return coalesce((
    select jsonb_agg(jsonb_build_object('typ', 'plan:material_nicht_bereit', 'objekt', o.objekt) order by o.objekt collate "C")
      from (select distinct coalesce(nullif(x ->> 'stand', ''), 'josan') || '.' || (x ->> 'id') objekt
              from jsonb_array_elements(coalesce(v_l, '[]'::jsonb)) x
             where x ->> 'id' <> '') o
     where o.objekt ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_s80_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_s80_fakten(date) to service_role;

-- ④ netz_plan_server_fakten (corps de 20261204202130) à l'octet + UNE ligne marquée (S80) -------------------------------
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
  v_fakten := v_fakten || public.netz_plan_s80_fakten(p_heute);   -- lot T15-bis (S80, 20261204202140) : matériel signalé « nicht erhalten » encore ouvert, par état de propriété
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_server_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_server_fakten(date) to service_role;
