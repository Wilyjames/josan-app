-- C2-EINSTELLEN (23.12.2026) : les valeurs EN VIGUEUR de tous les réglages, en LECTURE SEULE, sur une ligne jsonb.
--   Usage : psql -At -f heute-lesen.sql > heute.json ; puis python3 excel-einstellungen.py --heute heute.json
--   Aucun nom de personne : les porteurs d'un profil sont comptés, les listes de personnes aussi. Aucun montant de paie.
begin transaction read only;
select jsonb_build_object(
  'am', to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YY HH24:MI'),
  'verteilung', (select jsonb_object_agg(id, jsonb_build_array(to_jsonb(profile), herkunft)) from public.zwilling_katalog),
  'autonomie', (select jsonb_object_agg(k.id, jsonb_build_array(public.zwilling_autonomie_stufe(k.id), exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id))) from public.zwilling_katalog k),
  'frist', (select jsonb_object_agg(art || '.' || element, jsonb_build_array(wert, einheit)) from public.zwilling_frist where aktiv and portee = 'firma'),
  'soll', (select jsonb_object_agg(ziel, jsonb_build_array(wert, einheit)) from public.zwilling_soll where aktiv),
  'profilziel', (select jsonb_object_agg(profil || '.' || ziel, wert) from public.zwilling_profilziel_soll where aktiv),
  'ablaufziel', (select jsonb_object_agg(substr(objektiv, 21), wert) from public.zwilling_regler_soll where aktiv and objektiv like 'ablauf_fristgerecht:%'),
  'vertretung', (select jsonb_object_agg(profil, coalesce(vertretung, 'keine')) from public.zwilling_vertretung),
  'traeger', (select jsonb_object_agg(profil, n) from (select profil, count(*) n from public.zwilling_profil_traeger where entfernt_am is null group by 1) x),
  'selbst', (select jsonb_object_agg(bereich, stufe) from (select distinct on (bereich) bereich, stufe from public.zwilling_selbststaendigkeit order by bereich, version desc) x),
  'netz', public.netz_motor_werte(),
  'ablauf', (select jsonb_object_agg(k.ablauf_id, jsonb_build_array((public.vernetzung_stufe(p_ablauf => k.ablauf_id, p_domaene => (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = k.ablauf_id)) ->> 'wirksam')::int, (select s.quelle from public.zwilling_ablauf_stufe s where s.ablauf_id = k.ablauf_id))) from public.zwilling_ablauf_kette k),
  'schwelle', (select jsonb_object_agg(katalog_id, jsonb_build_array(minimum, maximum, einheit)) from public.zwilling_stufe5 where aktiv),
  'schutz', (select jsonb_object_agg(id, wert) from public.zwilling_schutz_regler where id in ('V3.zeile.geld', 'V3.netz.schutz', 'V3.katalog.schutz')),
  'signal', (select jsonb_object_agg(signal, jsonb_build_array(to_jsonb(tage), prioritaet)) from public.netz_signal_regler),
  'kanal', (select to_jsonb(k) - 'geaendert_am' - 'version' from public.netz_signal_kanaele k where signal = '*'),
  'je_signal', jsonb_build_array((select count(*) from public.netz_signal_schwellen where stunden > 0), (select count(*) from public.netz_signal_kanaele where signal <> '*')),
  -- 23.12., S2-HANDELN : les 36 réglages que cette lecture oubliait. « Je Signal », « je Projekt », « je Dokument-Typ » : [valeur, combien de fois], jamais un titre. Valeur null = rien de choisi, le standard vaut.
  'signal_schwelle', coalesce((select jsonb_agg(jsonb_build_array(stunden, n) order by n desc, stunden) from (select stunden, count(*) n from public.netz_signal_schwellen where stunden > 0 group by 1) x), '[]'),
  'signal_kanal', coalesce((select jsonb_agg(jsonb_build_array(kanal, n) order by n desc, kanal) from (select kanal, count(*) n from public.netz_signal_kanaele where signal <> '*' and kanal <> 'standard' group by 1) x), '[]'),
  'tagesbericht', (select jsonb_object_agg(schluessel, wert) from public.tagesbericht_einstellungen where schluessel = 'standardzeit'),
  -- La table des Standardwerte vient avec 20261223150400 : pas encore posée, la lecture passe quand même et rend null.
  'standard', case when to_regclass('public.standardwerte') is null then null else (xpath('/row/j/text()', query_to_xml('select coalesce(jsonb_object_agg(schluessel, wert), ''{}'')::text as j from public.standardwerte where aktiv', false, true, '')))[1]::text::jsonb end,
  'projekt', (select jsonb_object_agg(k, l) from (select k, jsonb_agg(jsonb_build_array(w, n) order by n desc, w::text) l from (
      select f.k, case when f.k = 'alarm' then coalesce(nullif(nullif(p.e -> 'tracker' -> 'alarm', 'null'), '""'), nullif(nullif(p.e -> 'lvSchwelle', 'null'), '""')) else nullif(nullif(p.e -> 'tracker' -> f.k, 'null'), '""') end w, count(*) n
      from public.app_state a cross join lateral jsonb_array_elements(case jsonb_typeof(a.value::jsonb) when 'array' then a.value::jsonb else '[]' end) p(e) cross join unnest(array['alarm', 'warn', 'mwst', 'ziel', 'toleranzEur', 'nachfassenTage']) f(k)
      where a.key = 'state:projekte' and nullif(p.e ->> 'deletedAt', '') is null group by 1, 2) x group by k) y),
  'dokumenttyp', (select jsonb_object_agg(k, l) from (select k, jsonb_agg(jsonb_build_array(w, n) order by n desc, w::text) l from (
      select f.k, nullif(nullif(t.e -> f.k, 'null'), '[]') w, count(*) n
      from public.app_state a cross join lateral jsonb_array_elements(case jsonb_typeof(a.value::jsonb -> 'dokumentTypen') when 'array' then a.value::jsonb -> 'dokumentTypen' else '[]' end) t(e) cross join unnest(array['warnungTage', 'voraussetzungFuerFunktionen']) f(k)
      where a.key = 'state:verwaltung' group by 1, 2) x group by k) y),
  'cfg', (select jsonb_object_agg(key, value) from public.app_config where key in ('netz_frist_mindest', 'v2_lesejournal', 'autopilot_terrain_1214:meldung_gf', 'ln_eskalation_rolle', 'ln_eskalation_ablehnungen')),
  'vertrag', (select jsonb_build_object('toleranz', value ->> 'planung:vertrag_kontingent_toleranz_1120', 'sperre', value ->> 'planung:vertrag_kontingent_sperre_1119', 'basis', value ->> 'planung:vertrag_kontingent_basis_1122') from public.app_config where key = 'read_from'),
  'state', (select jsonb_object_agg(key, case key
      when 'state:unterkunft_entscheidung_regeln' then (value::jsonb - 'nieKandidat' - 'bestaetigtVon') || jsonb_build_object('nieKandidat', jsonb_array_length(coalesce(nullif(value::jsonb -> 'nieKandidat', 'null'), '[]')))
      when 'state:notation' then jsonb_build_object('regeln', value::jsonb -> 'regeln')
      when 'state:fuelreq' then jsonb_build_object('verbrauchRegeln', value::jsonb -> 'verbrauchRegeln')
      when 'state:finanzen' then jsonb_build_object('margeZiel', value::jsonb -> 'margeZiel')
      when 'state:fuhrpark' then jsonb_build_object('einstellungen', value::jsonb -> 'einstellungen')
      when 'state:statistik' then jsonb_build_object('einstellungen', jsonb_build_object('kostenmodell', value::jsonb -> 'einstellungen' -> 'kostenmodell'))
      when 'app:stammdaten' then jsonb_strip_nulls(jsonb_build_object('verbrauch', value::jsonb -> 'verbrauch', 'verbrauchBus', value::jsonb -> 'verbrauchBus', 'zielStunden', value::jsonb -> 'zielStunden', 'istToleranz', value::jsonb -> 'istToleranz', 'dokumentRegel', value::jsonb -> 'dokumentRegel', 'vorschauHorizontTage', value::jsonb -> 'vorschauHorizontTage'))
      else value::jsonb end)
    from public.app_state where key in ('state:unterkunft_entscheidung_regeln', 'state:unterkunft_regeln', 'state:fahrgemeinschaft_regeln', 'state:fuelreq', 'state:finanzen', 'state:fuhrpark', 'state:statistik', 'state:statistik_wirtschaftregeln', 'state:projektierung_regelwerk', 'state:dokumentation_regeln', 'state:notation', 'app:stammdaten'))
);
rollback;
