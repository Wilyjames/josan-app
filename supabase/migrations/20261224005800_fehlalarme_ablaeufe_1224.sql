-- =============================================================================
-- 20261224005800_fehlalarme_ablaeufe_1224 · Z2 (24.12.2026, ordre du Chef de 14:43 : « Corrige toutes les erreurs. »). Les fausses alertes des Abläufe, des Aufgaben et du Zwilling.
-- Se pose APRÈS 20261224005500 (P1) : v2_befund_l2_ticken et zwilling_tag_vorbei_schliessen partent de ses corps. Chaque fonction est le corps vivant, avec une seule phrase de plus :
--  ① Funktion ungedeckt : demandait un titulaire inscrit ; le moteur, lui, prend la personne du profil. Elle sonnait pour une fonction portée.
--     Elle sonnait aussi pour une fonction que rien n'emploie. Son nom est maintenant dans la phrase.
--  ② Unterkunft fehlt : restait ouvert quand la personne avait déjà un autre séjour dans la même période.
--  ③ Frist heute / Frist morgen : restait quand la Frist avait bougé ; disait « morgen » le jour même ; annonçait des faits déjà arrivés.
--  ④ Auftrag : restait « offen » quand l'Aufgabe était prise, finie ou storniert depuis la liste des Aufgaben.
--  ⑤ Warum geht es nicht weiter : le même fait comptait deux fois.
--  ⑥ Kettenwoche, Sicherheitsrisiko : la cloche restait après le règlement ; un risque revenu ne sonnait plus.
-- Aucun droit, aucune table, aucun effacement. INVERSE : supabase/rollback/20261224005800_fehlalarme_ablaeufe_1224_inverse.sql
-- BANC : src/__tests__/fehlalarme-1224/fehlalarme-ablaeufe-pglite.test.js
-- =============================================================================
-- Ein anderer Körper als erwartet : nichts wird geändert. Schon gestellt : noch einmal ist erlaubt.
do $schutz$
declare r record; v text;
begin
  for r in select * from (values ('v2_befund_l2_ticken', '03405d9b76d4103273cf904279febbeb', 'badc931082707baf2ea3238d2a4b05f8'),
    ('zwilling_vorwarnung_melden', '9eaa62d69b0fcf35ff77ba1c3c7bfd25', 'f5aaf31623eacb796b1984ba4253bf0d'),
    ('zwilling_tag_vorbei_schliessen', '8f02234be2834bc01d14a1eaa0e460bf', '50420241ee6e21def33bed2547eb9fea'),
    ('zwilling_mz_auftraege_spiegeln', '2ff667dfcae4b152b30e7e481f35ce10', 'da927fa767b8e3e863ce000a5bbd3c17'),
    ('zwilling_stau_rechnen', '34299b6dd879a8bff57dec47b3544c4c', '0d66f2cb340dd65d9bc9c8ae4a3b7c35'),
    ('verw_sicherheitsrisiko_melden', 'd53c2b072d7bc46633b8bbe62ecb55dd', 'f2850be157adf9034a17f0488fb9b4f7')) x(name, alt, neu) loop
    select md5(replace(p.prosrc, E'\r', '')) into v from pg_catalog.pg_proc p where p.proname = r.name and p.pronamespace = 'public'::regnamespace;
    if v is null or v not in (r.alt, r.neu) then raise exception '% : anderer Körper als erwartet (%), nichts geändert', r.name, coalesce(v, 'fehlt'); end if;
  end loop;
end
$schutz$;

create or replace function public.v2_befund_l2_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  v_heute date;
  v_auf int := 0;
  v_zu int := 0;
  v_n int := 0;
  v_ist jsonb;
  v_uk jsonb;
begin
  if not public.v2_befund_l2_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_heute := (p_jetzt at time zone 'Europe/Berlin')::date;
  begin select nullif(a.value, '')::jsonb into v_uk from public.app_state a where a.key = 'state:unterkunft'; exception when others then v_uk := null; end;

  -- la liste du tick : chaque constat de la source, maintenant → [{ art, objekt_art, ref, frist, titel, inhaber }]
  select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) into v_ist from (
    -- ① Fahrer fällt aus : la cloche non retirée (une ligne par destinataire → une par id)
    select 'fahrer_fehlt' art, 'fahrzeug' objekt_art, 'fg-' || left(md5(n.quelle_id), 16) ref,
           case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) end frist,
           'Fahrer fällt aus — Mitfahrer und Rückfahrt prüfen' titel, array['fahrgemeinschaft', 'fuhrpark', 'einsatzleiter'] inhaber
      from public.notifications n
     where n.typ = 'fahrgemeinschaft_fahrer_fehlt' and n.zurueckgezogen_am is null and n.quelle_id like 'fahrt-fahrer-fehlt:%'
       and coalesce(case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) end, v_heute) >= v_heute   -- 24.12.2026 : la Fahrt d'hier est passée
     group by n.quelle_id
    union all
    -- ② Unterkunft fehlt : la DERNIÈRE version de la cloche du séjour dit « Aufenthalt entfernt », non retirée
    select 'unterkunft_weg', 'unterkunft', x.aid, null::date, 'Unterkunft fehlt — Nächte und Ersatz prüfen', array['unterkunft', 'einsatzleiter', 'fahrgemeinschaft']
      from (select distinct on (n.quelle_id) n.quelle_id, split_part(n.quelle_id, ':', 3) aid, split_part(n.quelle_id, ':', 2) ma, n.titel, n.text, n.zurueckgezogen_am,
                     regexp_match(n.text, '(\d{2})\.(\d{2})\.(\d{4}) → (?:(\d{2})\.(\d{2})\.(\d{4})|offen) entfällt') z
              from public.notifications n
             where n.quelle_id like 'uk-belegt:%'
             order by n.quelle_id, n.created_at desc) x
     where x.titel = 'Aufenthalt entfernt' and x.zurueckgezogen_am is null and x.aid ~ '^[A-Za-z0-9_.-]{1,80}$'
       -- 24.12. : la personne a un autre séjour dans la même période : rien ne manque
       and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_uk -> 'unterkuenfte') = 'array' then v_uk -> 'unterkuenfte' else '[]'::jsonb end) u(h),
                              jsonb_array_elements(case when jsonb_typeof(u.h -> 'belegungen') = 'array' then u.h -> 'belegungen' else '[]'::jsonb end) b(e)
                        where x.ma <> '' and b.e ->> 'maId' = x.ma and coalesce(b.e ->> 'id', '') <> x.aid and coalesce(b.e ->> 'von', '') <> ''
                          and (coalesce(b.e ->> 'bis', '') = '' or b.e ->> 'bis' >= greatest(to_char(v_heute, 'YYYY-MM-DD'), coalesce(x.z[3] || '-' || x.z[2] || '-' || x.z[1], '')))
                          and (x.z is null or x.z[4] is null or b.e ->> 'von' <= x.z[6] || '-' || x.z[5] || '-' || x.z[4]))
       and coalesce(to_char(v_heute, 'YYYY-MM-DD') <= regexp_replace(substring(x.text from '→ (\d{2}\.\d{2}\.\d{4}) entfällt'), '^(..)\.(..)\.(....)$', '\3-\2-\1'), true)   -- 24.12.2026 : le séjour retiré serait déjà fini
    union all
    -- ③ LV-Menge knapp : une cloche serveur ouverte par position (projet + Los)
    select 'lv_knapp', 'lv_position', split_part(n.quelle_id, ':', 2) || ':' || split_part(n.quelle_id, ':', 3), null::date,
           'LV-Menge knapp — Restmenge und Nachtrag prüfen', array['projektmanager', 'lnb']
      from public.notifications n
     where n.quelle_id like 'lv-verbrauch:%' and n.zurueckgezogen_am is null
       and split_part(n.quelle_id, ':', 2) ~ '^[A-Za-z0-9_.-]{1,60}$' and split_part(n.quelle_id, ':', 3) ~ '^[A-Za-z0-9_.-]{1,60}$'
     group by 3
    union all
    -- ④ Funktion ungedeckt : la règle du serveur, aujourd'hui (Berlin), jour ouvré, fonction en vigueur
    select 'verantwortlich_fehlt', 'funktion', f.id, v_heute, 'Funktion ungedeckt: ' || f.name || ' — Vertretung oder Übergabe klären', array['teamleiter', 'chefin']
      from public.tagesbericht_funktionen f
      cross join lateral (select public.netz_motor_traeger(f.id, v_heute) t) x
     where f.archiviert_am is null
       and x.t ->> 'art' = 'ungedeckt' and coalesce((x.t ->> 'werktag')::boolean, false) and coalesce((x.t ->> 'in_kraft')::boolean, false)
       and not coalesce((x.t ->> 'konflikt')::boolean, false)   -- S3 (correctif 20261218595200) : deux titulaires = couvert, pas « ungedeckt »
       -- 24.12. : une fonction que personne n'a jamais portée et qu'aucun Ablauf n'emploie n'attend personne (le porteur, lui, est celui du moteur : netz_motor_traeger)
       and (exists (select 1 from public.tagesbericht_zuordnungen z where z.funktion_id = f.id and z.archiviert_am is null)
            or exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s(v)
                        where a.archiviert_am is null and jsonb_typeof(s.v) = 'object' and s.v ->> 'funktion_id' = f.id))
  ) q;

  -- ouvrir / rouvrir ce que la source dit
  for r in select distinct on (i.art, i.ref) i.* from jsonb_to_recordset(v_ist) i(art text, objekt_art text, ref text, frist date, titel text, inhaber text[]) order by i.art, i.ref loop
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
    values (lower('ereignis:' || r.art || ':' || r.objekt_art || ':' || r.ref), 'ereignis', r.art, r.art, r.objekt_art, r.ref, r.titel, r.frist,
            'orange', r.inhaber, jsonb_build_object('l2', true))
    on conflict (id) do update
      set letzte_am = p_jetzt, titel = excluded.titel, frist = excluded.frist, offen = true, geschlossen_am = null
    where z.daten ? 'l2';
    v_auf := v_auf + 1;
  end loop;

  -- fermer ce que la source ne dit plus (seulement les faits nés ici)
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.offen and z.daten ? 'l2'
     and z.herkunft in ('fahrer_fehlt', 'unterkunft_weg', 'lv_knapp', 'verantwortlich_fehlt')
     and not exists (select 1 from jsonb_to_recordset(v_ist) i(art text, ref text) where i.art = z.herkunft and lower(i.ref) = lower(z.objekt_ref));
  get diagnostics v_n = row_count;
  v_zu := v_n;

  return jsonb_build_object('aus', false, 'gemeldet', v_auf, 'geschlossen', v_zu);
end;
$$;

CREATE OR REPLACE FUNCTION public.zwilling_vorwarnung_melden()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich     uuid;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_neu   int := 0;
  v_zu    int := 0;
begin
  ich := public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;

  -- fermer d'abord : source fermée, disparue de la file ouverte, ou frist passée
  with zu as (
    update public.zwilling_fakten v
       set offen = false, geschlossen_am = now(), letzte_am = now()
     where v.id like 'vorwarnung:%' and v.offen
       and (v.frist is null or v.frist < v_heute
            or not exists (select 1 from public.zwilling_fakten s where s.id = v.daten ->> 'quelle_fakt' and s.offen
                            and s.frist between v_heute and v_heute + 1))   -- 24.12. : la Frist du cas a bougé : le préavis tombe aussitôt
    returning 1)
  select count(*) into v_zu from zu;

  with neu as (
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
    select 'vorwarnung:' || public.zwilling_q6_kurz_hash(s.id), 'ereignis', 'vorausblick', 'frist_droht', s.objekt_art, s.objekt_ref,
           left((case when s.frist = v_heute then 'Frist heute: ' else 'Frist morgen: ' end) || s.titel, 300),
           jsonb_build_object('quelle_fakt', s.id, 'quelle_regel', s.regel, 'vor_der_abweichung', true),
           s.frist, 'orange', s.inhaber, s.geschuetzt, array[ich]
      from public.zwilling_fakten s
     where s.offen and s.frist between v_heute and v_heute + 1
       and s.id not like 'vorwarnung:%' and coalesce(s.regel, '') <> 'frist_droht'
       -- 24.12. : chez ceux-ci la date est le jour du fait, déjà arrivé : il n'y a rien à annoncer d'avance
       and coalesce(s.regel, '') not in ('verantwortlich_fehlt', 'schicht_offen', 'schicht_ende', 'ausfall', 'fahrer_fehlt')
    on conflict (id) do update
      set offen = true, geschlossen_am = null, letzte_am = now(), titel = excluded.titel, frist = excluded.frist,
          inhaber = excluded.inhaber
      where not z.offen or z.titel is distinct from excluded.titel
    returning (xmax = 0) as eingefuegt)
  select count(*) filter (where eingefuegt) into v_neu from neu;

  return jsonb_build_object('neu', v_neu, 'geschlossen', v_zu,
    'offen', (select count(*) from public.zwilling_fakten where id like 'vorwarnung:%' and offen));
end;
$function$;

create or replace function public.zwilling_tag_vorbei_schliessen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute text := to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_je jsonb;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  -- 24.12. : un préavis d'hier ne dit plus « morgen » aujourd'hui, et tombe quand son cas est réglé, même si le bureau n'a pas encore ouvert l'app
  update public.zwilling_fakten v set offen = false, geschlossen_am = p_jetzt
   where v.id like 'vorwarnung:%' and v.offen and (v.frist is null or v.frist < v_heute::date
     or not exists (select 1 from public.zwilling_fakten s where s.id = v.daten ->> 'quelle_fakt' and s.offen and s.frist between v_heute::date and v_heute::date + 1));
  update public.zwilling_fakten v set titel = 'Frist heute: ' || substr(v.titel, length('Frist morgen: ') + 1)
   where v.id like 'vorwarnung:%' and v.offen and v.frist = v_heute::date and v.titel like 'Frist morgen: %';
  with zu as (
    update public.zwilling_fakten z
       set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet',
           daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', 'Der Tag ist vorbei')
     where z.offen and not z.geschuetzt and z.quelle in ('kompass', 'ereignis')
       and z.regel in ('pflicht_vor_einsatz', 'material_nicht_bereit', 'fahrzeug_bedarf', 'planaenderung', 'unterkunft_fehlt', 'fahrt_nach_planaenderung')
       and public.zwilling_fakt_letzter_tag(z.regel, z.id, z.daten, z.frist) < v_heute
       and not (z.regel = 'pflicht_vor_einsatz' and public.zwilling_pflicht_noch_im_plan(z.id, (p_jetzt at time zone 'Europe/Berlin')::date))
    returning z.regel)
  select coalesce(jsonb_object_agg(x.regel, x.n), '{}'::jsonb) into v_je from (select zu.regel, count(*)::int n from zu group by zu.regel) x;
  return jsonb_build_object('geschlossen', v_je, 'heute', v_heute);
end;
$$;

CREATE OR REPLACE FUNCTION public.zwilling_mz_auftraege_spiegeln()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_tag date;
  v_kat text[];
  v_p text;
  v_h text;
  ids text[] := '{}';
  r record;
  v_todos jsonb;
  v_still boolean := public.zwilling_echo_still_an();   -- 1216 : clé zwilling:echo_still_1216 (AUS : faux, le corps d'hier)
begin
  if not public.zwilling_q2_mz_an() then return -1; end if;
  v_tag := public.tagesbericht_heute();
  -- 24.12. : l'Aufgabe de l'Auftrag porte le même id ; illisible : null, la règle d'hier
  begin select nullif(a.value, '')::jsonb -> 'todos' into v_todos from public.app_state a where a.key = 'state:koordination'; exception when others then v_todos := null; end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; end if;
  select public.zwilling_zeile_profile(k.profile) into v_kat from public.zwilling_katalog k where k.id = '7459117e5a';
  if v_kat is not null then
    for r in select a.id, a.funktion_id, a.rolle, a.frist, f.name
               from public.tagesbericht_auftraege a
               join public.tagesbericht_funktionen f on f.id = a.funktion_id
              where (a.erstellt_am at time zone 'Europe/Berlin')::date between v_tag - 60 and v_tag
                and not exists (select 1 from public.tagesbericht_auftrag_empfang e
                                 where e.auftrag_id = a.id and e.ereignis = 'uebernommen')
                -- 24.12. : quelqu'un l'a déjà (Übernahme par la liste des Aufgaben), ou elle est finie, storniert ou jetée
                and not exists (select 1 from jsonb_array_elements(v_todos) t(v) where jsonb_typeof(t.v) = 'object' and t.v ->> 'id' = a.id
                                 and (t.v ->> 'status' in ('in_arbeit', 'erledigt', 'geprueft', 'storniert', 'verworfen') or coalesce(t.v ->> 'besitzerId', '') <> ''))
              order by a.erstellt_am, a.id loop
      v_p := public.zwilling_hp_schritt_profil(r.funktion_id, jsonb_build_object('besitzerRolle', r.rolle));
      continue when v_p is null or not (v_p = any (v_kat));
      v_h := left(md5(r.id), 16);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten,
                                               frist, schwere, inhaber, geschuetzt)
      values ('auftrag:' || v_h, 'ereignis', 'tagesbericht_auftrag', 'auftrag_offen', null, null, v_h,
              left('Auftrag an ' || coalesce(nullif(btrim(r.name), ''), 'Funktion') || ': noch nicht übernommen', 300),
              jsonb_build_object('katalog_zeile', '7459117e5a', 'profil', v_p, 'funktion_id', r.funktion_id),
              (r.frist at time zone 'Europe/Berlin')::date, case when r.frist < now() then 'orange' else 'info' end,
              array[v_p], false)
      on conflict (id) do update set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist,
        schwere = excluded.schwere, inhaber = excluded.inhaber, offen = true, geschlossen_am = null, letzte_am = now()
        where not v_still or z.letzte_am < now() - interval '10 minutes'
           or (z.titel, z.daten, z.frist, z.schwere, z.inhaber, z.offen, z.geschlossen_am)
              is distinct from (excluded.titel, excluded.daten, excluded.frist, excluded.schwere, excluded.inhaber, true, null::timestamptz);
      ids := ids || ('auftrag:' || v_h);
    end loop;
  end if;
  update public.zwilling_fakten set offen = false, geschlossen_am = now()
   where quelle = 'ereignis' and herkunft = 'tagesbericht_auftrag' and offen and not (id = any (ids));
  return cardinality(ids);
end;
$function$;

CREATE OR REPLACE FUNCTION public.zwilling_stau_rechnen(p_jetzt timestamp with time zone DEFAULT now())
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v jsonb;
begin
  with auftrag as (
    select a.id, a.erstellt_am, a.status, a.einspruch_bis, a.entschieden_am, a.ausgefuehrt_am, (d.id is not null) doppelt
      from public.zwilling_auftraege a left join public.zwilling_auftrag_doppelt() d on d.id = a.id
     where a.status in ('vorschlag', 'wartet_ja', 'faellig', 'fehler') and not public.zwilling_blockaden_lohn(a.ablauf)
  ), da as (
    select b profil, public.zwilling_ersatz_profil(b) ersatz, cardinality(public.zwilling_traeger_konten(b)) n from unnest(public.zwilling_buero_profile()) b
  ), ohne as (   -- les profils que personne ne lit : sans compte actif, et la clé du remplacement ne les donne pas encore à quelqu'un
    select coalesce(array_agg(da.profil), '{}'::text[]) p from da
     where da.n = 0 and (da.ersatz is null or not public.zwilling_blockaden_schalter('zwilling:ersatz_person_1223'))
  ), fakt as (
    select z.id, z.quelle, z.erste_am, z.letzte_am, z.inhaber, z.daten, z.katalog_id
      from public.zwilling_fakten z where z.offen and not z.geschuetzt and coalesce(z.regel, '') !~* 'lohn|vorschuss|gehalt'
  ), allein as (   -- 24.12. : un fait que personne ne lit compte là, et là seulement (hier : aussi dans « ereignis_offen »)
    select f.id from fakt f, ohne o
     where cardinality(f.inhaber) > 0 and f.inhaber <@ o.p and (f.quelle in ('netz', 'ereignis') or f.letzte_am > p_jetzt - interval '24 hours')
       and not exists (select 1 from public.zwilling_katalog k where k.id = f.katalog_id and not (public.zwilling_zeile_profile(k.profile) <@ o.p))
  ), schritt as (
    select v.id, v.eroeffnet_am, v.frist, v.traeger,
           exists (select 1 from public.profiles p where p.id = v.traeger and coalesce(p.aktiv, true) and public.zwilling_konto_benutzt(p.id)) hat
      from public.netz_motor_vorgaenge v where v.stand = 'offen' and not public.zwilling_blockaden_lohn(v.ablauf_id)
  ), u as (
    select 'schritt_ohne_person' id, 'chefin' profil, count(*)::int n, min(s.eroeffnet_am) alt from schritt s where not s.hat
    union all
    select 'schritt_ueberfaellig', 'einsatzleiter', count(*)::int, min(s.frist::timestamptz) from schritt s where s.hat and s.frist < v_heute
    union all
    select 'schritt_wartet_ja', 'chefin', count(*)::int, min(x.erstellt_am) from public.netz_motor_aktionen x
      where x.zustand = 'vorgeschlagen' and not x.simuliert and x.erstellt_am < p_jetzt - interval '2 days' and not public.zwilling_blockaden_lohn(x.ablauf_id)
    union all
    select 'auftrag_doppelt', 'chefin', count(*)::int, min(a.erstellt_am) from auftrag a where a.doppelt
    union all
    select 'auftrag_wartet_ja', 'chefin', count(*)::int, min(a.erstellt_am) from auftrag a
      where a.status = 'wartet_ja' and not a.doppelt and a.erstellt_am < p_jetzt - interval '2 days'
    union all
    select 'auftrag_vorschlag', 'chefin', count(*)::int, min(a.erstellt_am) from auftrag a
      where a.status = 'vorschlag' and not a.doppelt and a.erstellt_am < p_jetzt - interval '7 days'
    union all
    select 'auftrag_fehler', 'master', count(*)::int, min(a.ausgefuehrt_am) from auftrag a where a.status = 'fehler'
    union all
    select 'auftrag_liegt', 'master', count(*)::int, min(coalesce(a.entschieden_am, a.einspruch_bis, a.erstellt_am)) from auftrag a
      where a.status = 'faellig' and coalesce(a.entschieden_am, a.einspruch_bis, a.erstellt_am) < p_jetzt - interval '1 day'
    union all
    select 'fakt_ohne_person', 'chefin', count(*)::int, min(f.erste_am) from fakt f, ohne o
      where cardinality(f.inhaber) > 0 and f.inhaber <@ o.p and (f.quelle in ('netz', 'ereignis') or f.letzte_am > p_jetzt - interval '24 hours')
        and not exists (select 1 from public.zwilling_katalog k where k.id = f.katalog_id and not (public.zwilling_zeile_profile(k.profile) <@ o.p))
    union all
    select 'fakt_alt', 'master', count(*)::int, min(f.letzte_am) from fakt f where f.quelle in ('kompass', 'assistent') and f.letzte_am < p_jetzt - interval '7 days'
    union all
    select 'ereignis_offen', 'chefin', count(*)::int, min(f.erste_am) from fakt f
      where f.quelle = 'ereignis' and coalesce(f.daten ->> 'spiegel', '') <> '1' and f.letzte_am < p_jetzt - interval '14 days'
        and not exists (select 1 from allein x where x.id = f.id)
    union all
    select 'glocke_konto_zu', 'master', count(*)::int, min(g.erstellt) from public.zwilling_stau_glocken_inaktiv() g
    union all
    -- la même alarme chez plusieurs personnes ne compte qu'une fois
    select 'glocke_kritisch', 'chefin', count(distinct coalesce(n.quelle_id, n.id::text))::int, min(n.created_at)
      from public.notifications n join public.profiles p on p.id = n.empfaenger_id
     where coalesce(p.aktiv, true) and p.role = 'disposition' and n.prioritaet = 'kritisch' and n.bestaetigt_am is null and n.zurueckgezogen_am is null
       and n.created_at < p_jetzt - interval '3 days' and coalesce(n.an, '') <> 'dispo:lohn' and n.typ !~* 'lohn|vorschuss|gehalt|pfaendung'
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'anzahl', u.n, 'aelteste', u.alt, 'profil', coalesce(public.zwilling_ersatz_profil(u.profil), u.profil))
                            order by u.n desc, u.id), '[]'::jsonb) into v from u where u.n > 0;
  return v;
end;
$function$;

CREATE OR REPLACE FUNCTION public.verw_sicherheitsrisiko_melden(p_objekt_art text, p_objekt_ref text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid; v_id text; v_q text; e uuid; v_nid uuid; v_gesetzt int := 0; v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.autopilot_verwaltung_an() then
    raise exception 'Sicherheitsalarm ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_objekt_art not in ('schicht', 'baustelle', 'fahrzeug', 'unterkunft', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  ich := public.zwilling_zustand_garde();   -- la garde de la file : un compte du bureau, clé ein_zustand allumée
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$' then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:sicherheitsrisiko:' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  perform set_config('josan.intern', 'on', true);
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', 'sicherheitsrisiko', 'sicherheitsrisiko', p_objekt_art, p_objekt_ref,
          'Sicherheitsrisiko gemeldet — sofort prüfen', null, 'rot', array['chefin'], false, array[ich])
  on conflict (id) do update
    set letzte_am = now(), offen = true, geschlossen_am = null, schwere = 'rot', inhaber = array['chefin'],
        melder = case when ich = any (z.melder) then z.melder else z.melder || ich end;
  v_q := 'sicherheitsrisiko:' || v_id;
  foreach e in array array(select g from public.glocke_empfaenger('dispo:chefin') g) loop
    continue when (select count(*) from public.notifications n
                    where n.empfaenger_id = e and n.typ = 'sicherheitsrisiko'
                      and (n.created_at at time zone 'Europe/Berlin')::date = v_heute) >= 3;   -- plafond anti-spam
    v_nid := null;
    insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
    values (e, 'dispo:chefin', 'sicherheitsrisiko', 'kritisch'::public.notification_prioritaet,
            'Sicherheitsrisiko gemeldet', 'Sicherheitsrisiko gemeldet — sofort prüfen. Direkt an die Geschäftsführung.',
            '{"view": "gfcockpit"}'::jsonb, v_q, ich)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update   -- 24.12. : le risque revient après son règlement : la cloche sonne de nouveau
      set zurueckgezogen_am = null, gelesen_am = null, bestaetigt_am = null, created_at = now(), push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
          push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null, absender_id = excluded.absender_id
      where n.zurueckgezogen_am is not null
    returning n.id into v_nid;
    if v_nid is not null then v_gesetzt := v_gesetzt + 1; end if;
  end loop;
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'verwaltung.sicherheitsrisiko', 'verwaltung', 'sicherheitsrisiko_gemeldet', ich, 'automatisch',
          'Sicherheitsrisiko gemeldet: Alarm automatisch direkt an die Geschäftsführung.',
          jsonb_build_object('objekt_art', p_objekt_art, 'fakt', v_id, 'glocken', v_gesetzt), false, 'autopilot_verwaltung_1214');
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(array['chefin']), 'glocken', v_gesetzt);
end;
$function$;

create or replace function public.fehlalarm_glocke_weg_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_alt text := coalesce(current_setting('josan.intern', true), '');
begin
  perform set_config('josan.intern', 'on', true);
  if tg_table_name = 'zwilling_kette_woche' then
    update public.notifications n set zurueckgezogen_am = now()
     where n.typ = 'zwilling_kette_woche_fehlt' and n.zurueckgezogen_am is null and n.quelle_id like 'kette-woche:' || new.montag::text || ':%';
  else
    update public.notifications n set zurueckgezogen_am = now()
     where n.typ = 'sicherheitsrisiko' and n.zurueckgezogen_am is null and n.quelle_id = 'sicherheitsrisiko:' || new.id;
  end if;
  perform set_config('josan.intern', v_alt, true);
  return null;
end;
$$;
revoke all on function public.fehlalarm_glocke_weg_1224() from public, anon, authenticated;
drop trigger if exists fehlalarm_kette_woche_1224 on public.zwilling_kette_woche;
create trigger fehlalarm_kette_woche_1224 after insert on public.zwilling_kette_woche for each row execute function public.fehlalarm_glocke_weg_1224();
drop trigger if exists fehlalarm_sicherheit_1224 on public.zwilling_fakten;
create trigger fehlalarm_sicherheit_1224 after update of offen on public.zwilling_fakten for each row
  when (old.offen and not new.offen and new.regel = 'sicherheitsrisiko') execute function public.fehlalarm_glocke_weg_1224();
