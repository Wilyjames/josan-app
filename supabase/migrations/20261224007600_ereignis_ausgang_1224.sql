-- =============================================================================
-- 20261224007600_ereignis_ausgang_1224 · Z2 (24.12.2026, ordre du Chef de 14:43 : « Corrige toutes les erreurs. », de 16:24 : le travail en profondeur).
-- CONSTAT (production, 24.12., 16:32, comptes seuls) :
--  ① un événement annoncé par l'app (Aufnahme, Neuer Auftrag, Baustellenende, Nachweis läuft ab) ne se fermait NULLE PART : 6 « Aufnahme » ouvertes,
--     dont 3 personnes qui ne sont plus dans les Stammdaten et 2 qui travaillent déjà ;
--  ② 130 cloches des Abläufe (depuis le 02.12.) nomment une action effacée le 17.12. avec les vieux Abläufe : le rangement cherchait l'action, ne la
--     trouvait pas et gardait la cloche ; 7 vieilles cloches « Aufgabe zugewiesen » / « gelöscht » (depuis le 07.10.) ne mènent à aucune Aufgabe ;
--  ③ une panne se taisait quand la liste des véhicules n'était pas lue (20261224005500) ;
--  ④ « Dokument », le mot de l'app pour une pièce dont l'espèce n'est pas connue, était caché comme un nom médical : la phrase perdait son objet.
-- ICI : une fonction neuve, chaque heure. Un fait se ferme (offen = false, avec sa raison), une cloche est retirée (jamais effacée).
--  Une source illisible ou vide : rien n'est jugé. Un événement annoncé il y a moins d'un jour n'est pas jugé « disparu » (la fiche peut encore arriver).
--  Un nouvel événement rouvre le fait, comme hier. Un fait né d'une chaîne (daten.spiegel) reste à la chaîne.
-- CLÉS (déjà là) : zwilling:selbst_aufraeumen_1223 (faits), zwilling:meldungen_ablegen_1223 (cloches). AUS : rien n'est écrit.
-- INVERSE : supabase/rollback/20261224007600_ereignis_ausgang_1224_inverse.sql · BANC : src/__tests__/fehlalarme-1224/ereignis-ausgang-pglite.test.js
-- =============================================================================
do $schutz$
declare v text;
begin
  select md5(replace(p.prosrc, E'\r', '')) into v from pg_catalog.pg_proc p where p.proname = 'v2_ereignisse_r10_ticken' and p.pronamespace = 'public'::regnamespace;
  if v is null or v not in ('3163d000c474b209bef2f2f31dd94342', '3d921b6c978207a704b9e22803be5945') then raise exception 'v2_ereignisse_r10_ticken : anderer Körper als erwartet (%), nichts geändert', coalesce(v, 'fehlt'); end if;
end
$schutz$;

create or replace function public.zwilling_ereignis_ausgang_1224(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_tag text := to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_sd jsonb;
  v_pr jsonb;
  v_vw jsonb;
  v_q jsonb;
  v_todos jsonb;
  z record;
  m jsonb;
  g text;
  v_je jsonb := '{}'::jsonb;
  n_g int := 0;
begin
  if public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223')
     and exists (select 1 from public.zwilling_fakten f where f.offen and f.quelle = 'ereignis' and f.herkunft in ('aufnahme', 'neuer_auftrag', 'baustellenende', 'nachweis_ablauf') and coalesce(f.daten ->> 'spiegel', '') <> '1') then
    v_sd := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'app:stammdaten'));
    v_pr := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:projekte'));
    v_vw := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:verwaltung'));
    v_q := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:qualis'));
    for z in select f.id, f.herkunft, f.objekt_ref, f.frist, f.erste_am, f.letzte_am from public.zwilling_fakten f
              where f.offen and f.quelle = 'ereignis' and f.herkunft in ('aufnahme', 'neuer_auftrag', 'baustellenende', 'nachweis_ablauf') and coalesce(f.daten ->> 'spiegel', '') <> '1' loop
      g := null; m := null;
      if z.herkunft = 'aufnahme' and jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' and jsonb_array_length(v_sd -> 'mitarbeiter') > 0 then
        select x into m from jsonb_array_elements(v_sd -> 'mitarbeiter') x where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and public.zwilling_q6_kurz_hash('person|' || btrim(x ->> 'id')) = z.objekt_ref limit 1;
        if m is null then
          if z.letzte_am < p_jetzt - interval '1 day' then g := 'Die Person steht nicht mehr in den Stammdaten'; end if;
        elsif coalesce(m ->> 'austritt', '') ~ '^\d{4}-\d{2}-\d{2}' and left(m ->> 'austritt', 10) < v_tag then g := 'Die Person ist ausgetreten';
        elsif exists (select 1 from public.plan_schichten_1224((z.erste_am at time zone 'Europe/Berlin')::date - 7, v_heute - 1) s where not s.faellt_aus and btrim(m ->> 'id') = any (s.ids)) then g := 'Die erste Schicht war schon';
        end if;
      elsif z.herkunft = 'neuer_auftrag' and jsonb_typeof(v_pr) = 'array' and jsonb_array_length(v_pr) > 0 then
        select x into m from jsonb_array_elements(v_pr) x where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> ''
           and z.objekt_ref in (public.zwilling_q6_kurz_hash('projekt:' || btrim(x ->> 'id')), public.zwilling_q6_kurz_hash('projekt|' || btrim(x ->> 'id'))) limit 1;
        if m is null or coalesce(m ->> 'deletedAt', '') <> '' then
          if z.letzte_am < p_jetzt - interval '1 day' then g := 'Das Projekt gibt es nicht mehr'; end if;
        elsif coalesce(m #>> '{zeitraum,bis}', '') ~ '^\d{4}-\d{2}-\d{2}' and left(m #>> '{zeitraum,bis}', 10) < v_tag then g := 'Der Zeitraum des Projekts ist vorbei';
        end if;
      elsif z.herkunft = 'baustellenende' and jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' and jsonb_array_length(v_sd -> 'mitarbeiter') > 0 and z.letzte_am < p_jetzt - interval '1 day' then
        if not exists (select 1 from jsonb_each(case when jsonb_typeof(v_sd -> 'baustellenArchiv') = 'object' then v_sd -> 'baustellenArchiv' else '{}'::jsonb end) e(k, v)
                        where jsonb_typeof(e.v) <> 'null' and public.zwilling_q6_kurz_hash('baustelle|' || lower(regexp_replace(btrim(e.k), '\s+', ' ', 'g'))) = z.objekt_ref) then g := 'Die Baustelle ist zurückgeholt'; end if;
      elsif z.herkunft = 'nachweis_ablauf' and z.frist is not null and jsonb_typeof(v_vw -> 'maDokumente') = 'array' and jsonb_typeof(v_q) = 'array' then
        if not exists (select 1 from jsonb_array_elements(v_vw -> 'maDokumente') d where jsonb_typeof(d) = 'object' and coalesce(d ->> 'deletedAt', '') = '' and left(coalesce(d ->> 'ablaufAm', ''), 10) = to_char(z.frist, 'YYYY-MM-DD')
                          and not exists (select 1 from jsonb_array_elements(v_vw -> 'maDokumente') n where jsonb_typeof(n) = 'object' and coalesce(n ->> 'deletedAt', '') = '' and n ->> 'id' <> d ->> 'id'
                                             and n ->> 'mitarbeiterId' = d ->> 'mitarbeiterId' and n ->> 'typId' = d ->> 'typId' and left(coalesce(n ->> 'ablaufAm', ''), 10) > left(d ->> 'ablaufAm', 10)
                                             and n -> 'pruefung' ->> 'status' = 'geprueft'))
           and not exists (select 1 from jsonb_array_elements(v_q) q where jsonb_typeof(q) = 'object' and left(coalesce(q ->> 'ablauf', ''), 10) = to_char(z.frist, 'YYYY-MM-DD')) then g := 'Der Nachweis ist erneuert oder nicht mehr da'; end if;
      end if;
      continue when g is null;
      update public.zwilling_fakten f set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet', daten = coalesce(f.daten, '{}'::jsonb) || jsonb_build_object('abschluss', g) where f.id = z.id and f.offen;
      v_je := v_je || jsonb_build_object(z.herkunft, coalesce((v_je ->> z.herkunft)::int, 0) + 1);
    end loop;
  end if;

  if public.zwilling_blockaden_schalter('zwilling:meldungen_ablegen_1223') then
    v_todos := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:koordination')) -> 'todos';
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = p_jetzt, daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', w.g)
      from (select x.id, case when x.typ like 'aufgabe%' and x.quelle_id !~ '^aufgabe-zugewiesen:' then 'info_abgelegt' else 'erledigt' end g from public.notifications x
             where x.zurueckgezogen_am is null and x.created_at < p_jetzt - interval '1 day'
               and ((x.typ = 'netz_motor' and x.quelle_id like 'netz:motor:%' and not exists (select 1 from public.netz_motor_aktionen k where 'netz:motor:' || k.id::text = x.quelle_id))
                 or (x.typ = 'aufgabe_zugewiesen' and x.quelle_id ~ '^aufgabe-zugewiesen:.+:[a-z_]+$' and jsonb_typeof(v_todos) = 'array' and jsonb_array_length(v_todos) > 0
                     and not exists (select 1 from jsonb_array_elements(v_todos) t where jsonb_typeof(t) = 'object' and t ->> 'id' = regexp_replace(x.quelle_id, '^aufgabe-zugewiesen:(.*):[a-z_]+$', '\1')))
                 -- l'ancienne forme ne nomme pas son Aufgabe ; « gelöscht » n'est qu'une information : après 14 jours, elles sont rangées
                 or (x.created_at < p_jetzt - interval '14 days' and (x.typ = 'aufgabe_geloescht' or (x.typ = 'aufgabe_zugewiesen' and coalesce(x.quelle_id, '') !~ '^aufgabe-zugewiesen:'))))
             order by x.created_at limit 1000) w
     where n.id = w.id;
    get diagnostics n_g = row_count;
    perform set_config('josan.intern', v_intern, true);
  end if;
  return jsonb_build_object('geschlossen', v_je, 'glocken', n_g);
end;
$$;
revoke all on function public.zwilling_ereignis_ausgang_1224(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_ausgang_1224(timestamptz) to service_role;

create or replace function public.v2_ereignisse_r10_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_fp jsonb;
  v_mat jsonb;
  v_zeit jsonb;   -- 24.12.2026 : state:ist, l'heure réelle que le bureau confirme
  v_defekt text[] := '{}';   -- 24.12.2026
  r record;
  v_id text;
  n_auf int := 0;
  n_zu int := 0;
  n_ende int := 0;
  n_weg int := 0;
begin
  if not public.v2_ereignisse_r10_an() then
    return jsonb_build_object('aus', true);
  end if;

  -- ── PANNE / fahrzeug ───────────────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_fp from public.app_state a where a.key = 'state:fuhrpark';
  exception when others then v_fp := null;
  end;
  if jsonb_typeof(v_fp) = 'object' and jsonb_typeof(v_fp -> 'ereignisse') = 'array' then
    for r in
      select e ->> 'fahrzeugId' fz,
             max(case when coalesce(e ->> 'createdAt', e ->> 'datum', '') ~ '^\d{4}-\d{2}-\d{2}' then public.v2_ts_oder_null(coalesce(e ->> 'createdAt', e ->> 'datum')) end) seit
        from jsonb_array_elements(v_fp -> 'ereignisse') e
       where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'panne'
         and coalesce(e ->> 'panneStatus', '') <> 'erledigt' and coalesce(e ->> 'status', '') <> 'erledigt'
         and coalesce(e ->> 'deletedAt', '') = ''
         and coalesce(e ->> 'fahrzeugId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and (jsonb_typeof(v_fp -> 'fahrzeuge') is distinct from 'array' or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
                      where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and coalesce(f ->> 'status', '') <> 'stillgelegt'))   -- 24.12.2026 : supprimé ou stillgelegt, il n'a plus besoin de remplaçant ; la liste des véhicules pas lue : la panne reste dite
       group by 1
    loop
      v_id := lower('ereignis:panne:fahrzeug:' || r.fz);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'panne', 'panne', 'fahrzeug', r.fz, 'Panne am Fahrzeug — Ersatz und Fahrt prüfen', 'orange',
              array['fuhrpark', 'einsatzleiter', 'fahrgemeinschaft'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am) then null else z.geschlossen_am end;
      n_auf := n_auf + 1;
    end loop;
    -- plus aucune panne ouverte pour ce véhicule → le fait se ferme (constaté : « erledigt »)
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
     where z.quelle = 'ereignis' and z.herkunft = 'panne' and z.objekt_art = 'fahrzeug' and z.offen
       and z.daten ? 'r10'
       and not exists (select 1 from jsonb_array_elements(v_fp -> 'ereignisse') e
                        where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'panne' and e ->> 'fahrzeugId' = z.objekt_ref
                          and coalesce(e ->> 'panneStatus', '') <> 'erledigt' and coalesce(e ->> 'status', '') <> 'erledigt'
                          and coalesce(e ->> 'deletedAt', '') = ''
                          and (jsonb_typeof(v_fp -> 'fahrzeuge') is distinct from 'array' or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
                      where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and coalesce(f ->> 'status', '') <> 'stillgelegt')));
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
  end if;

  -- ── MATERIAL DEFEKT / material ─────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_mat from public.app_state a where a.key = 'state:material';
  exception when others then v_mat := null;
  end;
  if jsonb_typeof(v_mat) = 'object' and jsonb_typeof(v_mat -> 'bewegungen') = 'array' then
    -- 24.12.2026 : ce qui est ENCORE défectueux, la même somme que artikelStand (material/logic.js)
    select coalesce(array_agg(q.art), '{}') into v_defekt from (
      select b ->> 'artikelId' art
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and coalesce(b ->> 'artikelId', '') <> '' and coalesce(b ->> 'deletedAt', '') = ''
       group by 1
      having sum(coalesce(public._mat_menge(b -> 'menge'), 0) * case
               when b ->> 'typ' = 'defekt_erledigt' then -1
               when b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt' and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer') then 1
               else 0 end) > 0) q;
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
     where z.quelle = 'ereignis' and z.herkunft = 'material_defekt' and z.objekt_art = 'material' and z.offen and z.daten ? 'r10'
       and not (z.objekt_ref = any (v_defekt));
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
    for r in
      select b ->> 'artikelId' art, max(public.v2_ts_oder_null(b ->> 'ts')) seit
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt'
         and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer')
         and coalesce(b ->> 'deletedAt', '') = ''
         and coalesce(b ->> 'artikelId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and coalesce(b ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T'
         and public.v2_ts_oder_null(b ->> 'ts') > p_jetzt - interval '7 days'
         and b ->> 'artikelId' = any (v_defekt)   -- 24.12.2026 : réparé ou mis au rebut, il n'y a plus de défaut
       group by 1
    loop
      v_id := lower('ereignis:material_defekt:material:' || r.art);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'material_defekt', 'material_defekt', 'material', r.art,
              'Material zurück · defekt — Bestand und Einsätze prüfen', 'orange', array['material', 'einsatzleiter'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am) then null else z.geschlossen_am end;
      n_auf := n_auf + 1;
    end loop;
  end if;

  -- ── FIN DE VACATION / schicht ──────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_zeit from public.app_state a where a.key = 'state:ist';
  exception when others then v_zeit := null;
  end;
  for r in
    with s as (
      select w.tag || ':' || s.block_index || ':' || s.wochentag as sref,
             (s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end) at time zone 'Europe/Berlin' as ende
        from public.plan_wochen w
        join public.schichten s on s.woche_id = w.id
       where w.deleted_at is null and s.von is not null and s.bis is not null
         and s.datum between (p_jetzt at time zone 'Europe/Berlin')::date - 1 and (p_jetzt at time zone 'Europe/Berlin')::date
         and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
    )
    select s.sref, s.ende,
           count(*) filter (where t.vor_ort_am is not null) as vor_ort,
           public._schicht_ohne_ende_1224(s.sref, v_zeit) as ohne_ende   -- 24.12.2026 : sans ceux dont le bureau a déjà confirmé l'heure
      from s
      join public.ma_checkin_status t on left(t.zuweisung_ref, length(s.sref) + 1) = s.sref || ':'
     where s.ende <= p_jetzt and s.ende > p_jetzt - interval '12 hours'
       and s.sref ~ '^[A-Za-z0-9_.:-]{1,120}$'
     group by s.sref, s.ende
  loop
    continue when r.vor_ort = 0;
    if r.ohne_ende > 0 then
      continue when r.ende > p_jetzt - interval '1 hour';
      v_id := lower('ereignis:schicht_offen:schicht:' || r.sref);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'schicht_offen', 'schicht_offen', 'schicht', r.sref,
              'Schicht nicht beendet — „Feierabend“ fehlt', (r.ende at time zone 'Europe/Berlin')::date, 'orange',
              array['einsatzleiter', 'lnb'], jsonb_build_object('r10', true, 'ohne_feierabend', r.ohne_ende))
      on conflict (id) do update set letzte_am = p_jetzt, daten = z.daten || jsonb_build_object('ohne_feierabend', r.ohne_ende);
      n_auf := n_auf + 1;
    else
      update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
       where z.id = lower('ereignis:schicht_offen:schicht:' || r.sref) and z.offen;
      if found then n_zu := n_zu + 1; end if;
      v_id := lower('ereignis:schicht_ende:schicht:' || r.sref);
      insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten, offen, geschlossen_am)
      values (v_id, 'ereignis', 'schicht_ende', 'schicht_ende', 'schicht', r.sref,
              'Schicht beendet — Abweichungen klären', (r.ende at time zone 'Europe/Berlin')::date, 'info',
              array['einsatzleiter', 'lnb'], jsonb_build_object('r10', true, 'feierabend', r.vor_ort), false, p_jetzt)
      on conflict (id) do nothing;
      if found then n_ende := n_ende + 1; end if;
    end if;
  end loop;

  -- S2 (correctif 20261218595100) : seconde passe SANS fenêtre de temps — un « Schicht nicht beendet » ouvert se ferme dès qu'il
  -- ne reste, pour cette Schicht, aucun « vor Ort » sans « Feierabend » (même si le Feierabend vient plus de 12 Std. après la fin).
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.herkunft = 'schicht_offen' and z.objekt_art = 'schicht' and z.offen and z.daten ? 'r10'
     -- 24.12.2026 : plus personne sans fin (Feierabend, ou heure confirmée par le bureau), ou la Schicht a été stornée ou en Ausfall après coup
     and (public._schicht_ohne_ende_1224(z.objekt_ref, v_zeit) = 0
       or exists (select 1 from public.plan_wochen w join public.schichten s on s.woche_id = w.id
                   where w.deleted_at is null and w.tag || ':' || s.block_index || ':' || s.wochentag = z.objekt_ref and s.status::text in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')));
  get diagnostics n_weg = row_count;
  n_zu := n_zu + n_weg;

  return jsonb_build_object('aus', false, 'gemeldet', n_auf, 'geschlossen', n_zu, 'schicht_ende', n_ende);
end;
$$;

create or replace function public.zwilling_medizin_geheim(p text)
returns boolean language sql immutable set search_path = '' as $$
  -- 24.12.2026 : « Dokument » ist das Wort der App für eine Art, die sie nicht kennt, kein Name
  select coalesce(p, '') <> 'Dokument' and (public.zwilling_medizin_wort(p) or coalesce(p, '') !~* 'schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|bef[äÄ]hig|qualifikation|f[üÜ]hrer|zertifikat|ausweis|einweisung|pr[üÜ]fung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\y|aufenthalt|erlaubnis|reisepass|\ypass\y|visum|visa\y|f[üÜ]hrungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\ypsa\y');
$$;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-ereignis-ausgang', '26 * * * *', $c$ select public.zwilling_ereignis_ausgang_1224(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-ereignis-ausgang" à planifier au staging/prod.';
  end if;
end
$job$;
