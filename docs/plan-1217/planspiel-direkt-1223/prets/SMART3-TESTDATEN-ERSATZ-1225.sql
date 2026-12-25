-- ZWILLING-SMART-3, 25.12.2026 : la donnée d'essai du projet de TEST pour l'Ersatz jugé au serveur (à blanc). Jamais en production.
-- POSE : 19 personnes inventées (« Smartprobe … », ids smart3-…, sans téléphone, sans compte), leurs Nachweise d'un type inventé, 11 absences, deux Baustellen inventées
-- dans la semaine EN COURS (samedi, dimanche, et un lundi déjà passé), 13 ordres du niveau 4. Le verdict attendu est écrit dans la clé de chaque ordre.
-- RIEN D'AUTRE NE BOUGE : la fonction « SMART3 PROBE » n'existe que dans ces deux Baustellen ; aucune personne du TEST n'est lue ni nommée. Rejouable : retirer d'abord.
-- À lancer un jour de semaine (lundi à vendredi). RETIRER : SMART3-TESTDATEN-ERSATZ-WEG-1225.sql. LIRE : SMART3-TESTDATEN-ERSATZ-VERGLEICH-1225.sql, une dizaine de minutes plus tard.
begin;
do $probe$
declare
  v_montag date := date_trunc('week', now() at time zone 'Europe/Berlin')::date;
  v_master uuid; v_tag text; v_lese jsonb; v_woche jsonb; v_n int; v_r jsonb; v_leer jsonb; v_neu jsonb;
  v_fn constant text := 'SMART3 PROBE';
begin
  if coalesce((select value ->> 'zwilling:ersatz_server_1224' from public.app_config where key = 'read_from'), '') <> 'an' then raise exception 'Clé zwilling:ersatz_server_1224 pas allumée : ce fichier est pour le projet de TEST.'; end if;
  if extract(isodow from now() at time zone 'Europe/Berlin') > 5 then raise exception 'À lancer du lundi au vendredi : les Schichten d''essai sont le samedi et le dimanche.'; end if;
  if exists (select 1 from public.zwilling_auftraege where schluessel like 'smart3-probe:%') then raise exception 'Déjà posé. D''abord SMART3-TESTDATEN-ERSATZ-WEG-1225.sql.'; end if;
  select tag into v_tag from public.plan_wochen where monday = v_montag and kopf is not null and deleted_at is null order by tag limit 1;
  if v_tag is null then raise exception 'La semaine en cours n''est pas dans les tables.'; end if;
  select id into v_master from public.profiles where drole = 'master' and coalesce(role, '') <> 'mitarbeiter' and coalesce(aktiv, true) limit 1;
  if v_master is null then raise exception 'Aucun compte master actif.'; end if;

  create temp table smart3_p on commit drop as
    select 'smart3-f' || lpad(i::text, 2, '0') id, 'Smartprobe Fehlt ' || lpad(i::text, 2, '0') name, true fehlt, i from generate_series(1, 13) i
    union all select 'smart3-e' || i, 'Smartprobe Ersatz ' || i, false, i from generate_series(1, 6) i;

  -- ① personnes, Nachweise, absences : les trois états que l'app et le serveur lisent
  update public.app_state set version = version + 1, value = jsonb_set(value::jsonb, '{mitarbeiter}', (value::jsonb -> 'mitarbeiter') ||
    (select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'start', 'Erfundene Straße 1, Musterstadt', 'tel', '', 'sprache', 'de') order by id) from smart3_p))::text where key = 'app:stammdaten';
  if not found then raise exception 'app:stammdaten fehlt.'; end if;
  update public.app_state s set version = version + 1, value = (v || jsonb_build_object(
      'dokumentTypen', coalesce(v -> 'dokumentTypen', '[]'::jsonb) || jsonb_build_array(jsonb_build_object('id', 'smart3-typ', 'name', 'Smartprobe-Schein', 'kategorie', 'schein', 'voraussetzungFuerFunktionen', jsonb_build_array(v_fn), 'warnungTage', '[30, 7]'::jsonb)),
      'maFunktionen', coalesce(v -> 'maFunktionen', '{}'::jsonb) || (select jsonb_object_agg(id, jsonb_build_array(v_fn)) from smart3_p),
      'maDokumente', coalesce(v -> 'maDokumente', '[]'::jsonb) || (select jsonb_agg(jsonb_build_object('id', 'smart3-dok-' || id, 'mitarbeiterId', id, 'typId', 'smart3-typ', 'ausgestelltAm', v_montag - 400,
          'ablaufAm', case when id = 'smart3-e5' then v_montag - 10 else v_montag + 400 end, 'notiz', null, 'deletedAt', null, 'createdAt', now(), 'pruefung', jsonb_build_object('status', case when id = 'smart3-e6' then 'offen' else 'geprueft' end, 'wer', 'Smartprobe', 'am', now(), 'notiz', null)))
        from smart3_p) || coalesce((select jsonb_agg(jsonb_build_object('id', 'smart3-dok-' || p.id || '-' || (y ->> 'id'), 'mitarbeiterId', p.id, 'typId', y ->> 'id', 'ausgestelltAm', v_montag - 400, 'ablaufAm', v_montag + 400, 'notiz', null, 'deletedAt', null,
          'createdAt', now(), 'pruefung', jsonb_build_object('status', 'geprueft', 'wer', 'Smartprobe', 'am', now(), 'notiz', null)))
        from smart3_p p, jsonb_array_elements(coalesce(v -> 'dokumentTypen', '[]'::jsonb)) y where y ->> 'pflicht' = 'true'), '[]'::jsonb)))::text
    from (select value::jsonb v from public.app_state where key = 'state:verwaltung') x where s.key = 'state:verwaltung';
  if not found then raise exception 'state:verwaltung fehlt.'; end if;
  -- La Plansperre du serveur juge sur les TABLES. Là où le miroir y porte les personnes, un Nachweis Pflicht que le miroir n'a pas porté est posé aussi (même clé) :
  -- sans lui, la semaine est refusée « nicht_planbar » (vu au TEST le 25.12.).
  insert into public.ma_dokumente (mitarbeiter_id, typ_id, ausgestellt_am, ablauf_am, pruefung_status, pruefung_wer, pruefung_am, source_key)
  select m.id, t.id, v_montag - 400, v_montag + 400, 'geprueft', 'Smartprobe', now(), 'smart3-dok-' || p.id || '-' || coalesce(t.source_key, t.id::text)
    from smart3_p p join public.mitarbeiter m on m.source_key in (p.id, 'ma:' || p.id) and m.deleted_at is null cross join public.dokument_typen t where t.aktiv and t.pflicht
  on conflict (source_key) do nothing;
  update public.app_state set version = version + 1, value = (value::jsonb ||
    (select jsonb_agg(jsonb_build_object('id', 'smart3-antrag-' || id, 'typ', case when fehlt then 'krank' else 'urlaub' end, 'maId', id, 'name', name, 'status', 'genehmigt', 'erstellt', now(), 'von', v_montag, 'bis', v_montag + 6, 'detail', 'Smartprobe'))
       from smart3_p where (fehlt and i not in (7, 13)) or id = 'smart3-e4'))::text where key = 'state:antraege';
  if not found then raise exception 'state:antraege fehlt.'; end if;

  -- ② deux Baustellen dans la semaine en cours, par la porte de l'app (relue, empreintes comprises)
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_master, 'role', 'authenticated')::text, true);
  v_lese := public.plan_woche_lesen(v_tag); v_woche := v_lese -> 'woche'; v_n := jsonb_array_length(v_woche -> 'blocks');
  v_leer := '["","","",""]'::jsonb;
  create temp table smart3_z on commit drop as select * from (values
    (0, 0, 5, 'smart3-f01'), (0, 1, 5, 'smart3-f03'), (0, 2, 5, 'smart3-f04'), (0, 3, 5, 'smart3-f05'), (0, 4, 5, 'smart3-f06'), (0, 5, 5, 'smart3-f07'), (0, 6, 5, 'smart3-f08'), (0, 7, 5, 'smart3-f10'), (0, 8, 5, 'smart3-f11'), (0, 9, 5, 'smart3-f13'),
    (1, 0, 0, 'smart3-f02'), (1, 0, 6, 'smart3-f02'), (1, 1, 5, 'smart3-e3'), (1, 2, 6, 'smart3-f12')) t (b, pi, tag, ma);
  select jsonb_agg(jsonb_build_object('a', 'Erfundene Straße 1, Musterstadt', 'rn', '', 'm', '[]'::jsonb,
      't', (select jsonb_agg(case when exists (select 1 from smart3_z z where z.b = k.b and z.tag = d) then k.name else '' end order by d) from generate_series(0, 6) d),
      'd', (select jsonb_agg(case when exists (select 1 from smart3_z z where z.b = k.b and z.tag = d) then jsonb_build_array('08:00-16:00', 'Smartprobe', '', '', '', '', '', '', '', '', '', '', '', 'smart3-' || k.b || '-' || d)
                                  else jsonb_build_array('', '', '', '', '', '', '', '', '', '', '', '', '', 'smart3-' || k.b || '-' || d) end order by d) from generate_series(0, 6) d),
      'p', (select jsonb_agg((select jsonb_agg(coalesce((select jsonb_build_array(v_fn, p.name, '', '', p.id, '') from smart3_z z join smart3_p p on p.id = z.ma where z.b = k.b and z.pi = r.pi and z.tag = d), v_leer) order by d) from generate_series(0, 6) d) order by r.pi)
              from (select distinct pi from smart3_z where b = k.b) r)) order by k.b)
    into v_neu from (values (0, 'Smartprobe Nord'), (1, 'Smartprobe Süd')) k (b, name);
  v_r := public.plan_woche_schreiben(v_tag, jsonb_set(v_woche, '{blocks}', (v_woche -> 'blocks') || v_neu), v_lese -> 'gelesen');
  if coalesce((v_r ->> 'ok')::boolean, false) is not true then
    -- la raison, sans nom de personne : le régime, et les types de Nachweis qui ferment une personne d'essai
    raise exception 'Plan nicht geschrieben : % · Regel % · % · Zeilen %', coalesce(v_r ->> 'code', v_r::text), public.dokument_sperrregel(),
      coalesce((select string_agg(distinct t.name || case when t.pflicht then ' (Pflicht)' else '' end, ', ') from public.mitarbeiter m join smart3_p p on m.source_key in (p.id, 'ma:' || p.id) cross join public.dokument_typen t
                 where p.id not in ('smart3-e5', 'smart3-e6') and t.aktiv and not public.dokument_typ_gedeckt(m.id, t.id)), 'kein Nachweis offen'), left(v_r ->> 'zeilen', 300);
  end if;
  perform set_config('request.jwt.claims', '', true);

  -- ③ treize ordres, cinq à la fois : le serveur juge deux minutes avant la fin du délai, l'app exécute après
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, stufe, status, einspruch_bis, entwurf)
  select 'smart3-probe:' || lpad(o.nr::text, 2, '0') || ':' || o.soll, 'pl.app.ersatzKette.ersatzSchichtUebernehmen', 'D1.app.ersatzKette', 'app.ersatzSchichtUebernehmen', 4, 'einspruch_frist',
         date_trunc('minute', now()) + make_interval(mins => 4 + 2 * ((o.nr - 1) / 5)),
         jsonb_strip_nulls(jsonb_build_object('weekTag', v_tag, 'block', v_n + o.b, 'pi', o.pi, 'tag', o.tag, 'abwesenderMaId', o.ab, 'ersatzMaId', o.er))
    from (values
      ( 1, 'eingesetzt',   0,    0, 5,    'smart3-f01', 'smart3-e1'),
      ( 2, 'eingesetzt',   1,    0, 6,    'smart3-f02', 'smart3-e2'),
      ( 3, 'eingesetzt',   0,    1, 5,    'smart3-f03', 'smart3-e2'),
      ( 4, 'nicht_planbar', 0,    2, 5,    'smart3-f04', 'smart3-e4'),    -- l'Ersatz est en Urlaub
      ( 5, 'nicht_planbar', 0,    3, 5,    'smart3-f05', 'smart3-e5'),    -- Nachweis abgelaufen
      ( 6, 'nicht_planbar', 0,    4, 5,    'smart3-f06', 'smart3-e6'),    -- Nachweis noch nicht geprüft
      ( 7, 'ohne_abwesenheit', 0,    5, 5,    'smart3-f07', 'smart3-e1'),    -- aucune absence enregistrée
      ( 8, 'veraltet',     0,    6, 5,    'smart3-f09', 'smart3-e1'),    -- la case porte quelqu'un d'autre
      ( 9, 'person',       0,    7, 5,    'smart3-f10', 'smart3-weg'),   -- personne inconnue
      (10, 'angabe_fehlt', 9000, 0, 5,    'smart3-f01', 'smart3-e1'),    -- la Baustelle n'existe pas
      (11, 'angabe_fehlt', 0,    8, null, 'smart3-f11', 'smart3-e1'),    -- le jour manque
      (12, 'begonnen',     1,    0, 0,    'smart3-f02', 'smart3-e1'),    -- lundi, déjà passé
      (13, 'eingesetzt',   1,    2, 6,    'smart3-f12', 'smart3-e1')) o (nr, soll, b, pi, tag, ab, er);
end
$probe$;
commit;
select count(*) as auftraege, min(einspruch_bis) as erste_frist, max(einspruch_bis) as letzte_frist from public.zwilling_auftraege where schluessel like 'smart3-probe:%';
