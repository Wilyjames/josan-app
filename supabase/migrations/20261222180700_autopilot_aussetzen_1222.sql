-- =============================================================================
-- 20261222180700 · C4-K7 (22.12.2026, compte 4, ordre COORD4) — AU-6.9 : une erreur répétée SUSPEND l'action, au lieu de la conseiller.
-- Clé NEUVE read_from["zwilling:aussetzen_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/zwilling-aussetzen-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- CONSTAT (testeur C, h94) : huit erreurs en 28 jours, l'action reste au niveau 4, l'écran conseille seulement le 3 ; « Rückgängig »
--   ne sait pas rendre « folgt dem Bereich » (zwilling_autonomie_setzen n'accepte pas de niveau vide) ; et rien ne dit ce qui a été
--   mesuré DEPUIS le dernier changement, d'où une nouvelle proposition sans mesure nouvelle.
-- ① Déclencheur sur zwilling_autonomie_messung (clé AN) : les DEUX dernières mesures d'une action, depuis son dernier changement de
--   niveau et dans les 28 jours, sont des erreurs, et elle agit (niveau 3 ou plus) → niveau 2 : elle propose, elle ne fait plus.
--   Le changement est écrit dans zwilling_regler_verlauf (von_profil « zwilling », nachher.ausgesetzt = true, le niveau propre d'avant).
--   Jamais une montée. Lohn et Geld : jamais touchés. Une panne du déclencheur ne touche jamais la mesure.
-- ② zwilling_autonomie_folgt_bereich(id, grund) : retire le niveau propre, l'action suit de nouveau son Bereich. Geschäftsführung seule ;
--   la même règle d'historique que zwilling_autonomie_setzen. Le journal garde l'avant et l'après.
-- ③ zwilling_autonomie_seit_lesen() : ce qui a été mesuré depuis le dernier changement de chaque action. Lecture, garde du Regler.
-- AUS : ① ne fait rien ; ② et ③ existent, rien ne les appelle hors de planspiel:ville_autopilot_1222.
-- ROLLBACK : supabase/rollback/20261222180700_autopilot_aussetzen_1222_inverse.sql.
-- BANC : src/modules/planspiel1215/host/plan1222/ville-autopilot/__tests__/aussetzen-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_aussetzen_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:aussetzen_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_aussetzen_1222_an() from public, anon, authenticated;
grant execute on function public.zwilling_aussetzen_1222_an() to service_role;

create or replace function public.zwilling_aussetzen_1222_tg()
returns trigger language plpgsql volatile security definer set search_path = '' as $$
declare
  v_alt int;
  v_eigen int;
  v_seit timestamptz;
  v_n int;
  v_nur boolean;
begin
  if new.ergebnis is distinct from 'fehler' or not public.zwilling_aussetzen_1222_an() then return null; end if;
  begin
    if not exists (select 1 from public.zwilling_katalog k where k.id = new.katalog_id and k.art = 'aktion'
                    and k.modul is distinct from 'lohn' and k.domaene is distinct from 'lohn'
                    and k.modul is distinct from 'geld' and k.domaene is distinct from 'geld') then return null; end if;
    perform pg_advisory_xact_lock(hashtextextended('zwilling_aussetzen_1222:' || new.katalog_id, 0));
    v_alt := public.zwilling_autonomie_stufe(new.katalog_id);
    if v_alt is null or v_alt < 3 then return null; end if;
    select max(h.am) into v_seit from public.zwilling_regler_verlauf h where h.art = 'autonomie' and h.ziel = new.katalog_id;
    select count(*)::int, bool_and(q.ergebnis = 'fehler') into v_n, v_nur
      from (select m.ergebnis from public.zwilling_autonomie_messung m
             where m.katalog_id = new.katalog_id and m.am >= now() - interval '28 days' and (v_seit is null or m.am > v_seit)
             order by m.am desc, m.id desc limit 2) q;
    if v_n < 2 or v_nur is distinct from true then return null; end if;
    select a.stufe into v_eigen from public.zwilling_autonomie a where a.katalog_id = new.katalog_id;
    insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (new.katalog_id, 2, now(), null)
    on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
    update public.zwilling_stufe5 set aktiv = false where katalog_id = new.katalog_id and aktiv;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', new.katalog_id, jsonb_build_object('stufe', v_alt, 'eigen', v_eigen),
            jsonb_build_object('stufe', 2, 'ausgesetzt', true), 'Zweimal hintereinander nicht gelungen', null, 'zwilling');
  exception when others then
    raise warning 'zwilling_aussetzen_1222: %', sqlstate;   -- la mesure reste, quoi qu'il arrive ici
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_aussetzen_1222_tg() from public, anon, authenticated;

drop trigger if exists zwilling_aussetzen_1222 on public.zwilling_autonomie_messung;
create trigger zwilling_aussetzen_1222 after insert on public.zwilling_autonomie_messung
  for each row execute function public.zwilling_aussetzen_1222_tg();

create or replace function public.zwilling_autonomie_folgt_bereich(p_id text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt int;
  v_neu int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) then raise exception 'Ungültige Aktion' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('zwilling_aussetzen_1222:' || p_id, 0));
  v_alt := public.zwilling_autonomie_stufe(p_id);
  if not exists (select 1 from public.zwilling_autonomie where katalog_id = p_id) then
    return jsonb_build_object('id', p_id, 'stufe', v_alt, 'vorher', v_alt, 'wie_bereich', true);
  end if;
  delete from public.zwilling_autonomie where katalog_id = p_id;   -- le réglage propre ; son histoire reste dans zwilling_regler_verlauf
  update public.zwilling_stufe5 set aktiv = false where katalog_id = p_id and aktiv;
  v_neu := public.zwilling_autonomie_stufe(p_id);
  if v_neu > 2 and v_neu > v_alt and v_neu > (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int and not public.zwilling_autopilot_tx() then
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', v_neu, 'wie_bereich', true),
          left(nullif(btrim(coalesce(p_grund, '')), ''), 300), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', v_neu, 'vorher', v_alt, 'wie_bereich', true);
end;
$$;
revoke all on function public.zwilling_autonomie_folgt_bereich(text, text) from public, anon;
grant execute on function public.zwilling_autonomie_folgt_bereich(text, text) to authenticated, service_role;

create or replace function public.zwilling_autonomie_seit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_regler_garde();
  return jsonb_build_object('an', public.zwilling_aussetzen_1222_an(), 'zeilen', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.ziel, 'am', l.am, 'ausgesetzt', l.ausgesetzt, 'eigen', l.eigen, 'vorher', l.vorher,
                                        'ausgefuehrt', m.a, 'korrigiert', m.k, 'fehler', m.f) order by l.am desc, l.ziel)
      from (select distinct on (h.ziel) h.ziel, h.am, coalesce((h.nachher ->> 'ausgesetzt')::boolean, false) ausgesetzt,
                   (h.vorher ->> 'eigen')::int eigen, (h.vorher ->> 'stufe')::int vorher
              from public.zwilling_regler_verlauf h where h.art = 'autonomie' and h.ziel not like 'bereich:%'
             order by h.ziel, h.am desc, h.id desc) l
      cross join lateral (select count(*) filter (where x.ergebnis = 'ausgefuehrt')::int a, count(*) filter (where x.ergebnis = 'korrigiert')::int k,
                                 count(*) filter (where x.ergebnis = 'fehler')::int f
                            from public.zwilling_autonomie_messung x
                           where x.katalog_id = l.ziel and x.am > l.am and x.am >= now() - interval '28 days') m
     where l.ausgesetzt or l.am >= now() - interval '28 days'), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_seit_lesen() from public, anon;
grant execute on function public.zwilling_autonomie_seit_lesen() to authenticated, service_role;
