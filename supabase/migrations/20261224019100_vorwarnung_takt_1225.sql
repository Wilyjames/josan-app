-- =============================================================================
-- 20261224019100_vorwarnung_takt_1225 · FONCTIONS-1 (25.12.2026, concept 1 n° 6 : « es fehlt der Takt am Server »)
-- CONSTAT : le préavis avant une échéance (zwilling_vorwarnung_melden, 20261224005800) n'était écrit que si quelqu'un du bureau ouvrait le Leitstand.
--   Un matin sans Lage ouverte : personne n'était prévenu que l'échéance tombait aujourd'hui ou demain.
-- ICI : zwilling_vorwarnung_takt(p_jetzt), le même préavis (même numéro de ligne, mêmes exclusions, même fermeture), écrit par le serveur quatre fois par heure.
--   La porte de l'écran reste à l'octet ; les deux écrivent la même ligne, jamais deux. « melder » reste vide : aucune personne n'est nommée.
-- CLÉS : read_from["vernetzung:alle_tueren_1225"], Leitstand et Q6 ; une seule éteinte : rien n'est lu ni écrit.
-- DROITS : service_role seulement. INVERSE : supabase/rollback/20261224019100_vorwarnung_takt_1225_inverse.sql · BANC : src/__tests__/alle-tueren-1225/vorwarnung-takt-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_vorwarnung_takt(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_neu   int := 0;
  v_zu    int := 0;
begin
  if not coalesce((select c.value ->> 'vernetzung:alle_tueren_1225' = 'an' from public.app_config c where c.key = 'read_from'), false)
     or not public.zwilling_q6_an() or not public.zwilling_leitstand_an() then return jsonb_build_object('aus', true); end if;

  with zu as (
    update public.zwilling_fakten v
       set offen = false, geschlossen_am = p_jetzt, letzte_am = p_jetzt
     where v.id like 'vorwarnung:%' and v.offen
       and (v.frist is null or v.frist < v_heute
            or not exists (select 1 from public.zwilling_fakten s where s.id = v.daten ->> 'quelle_fakt' and s.offen
                            and s.frist between v_heute and v_heute + 1))
    returning 1)
  select count(*) into v_zu from zu;

  with neu as (
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt)
    select 'vorwarnung:' || public.zwilling_q6_kurz_hash(s.id), 'ereignis', 'vorausblick', 'frist_droht', s.objekt_art, s.objekt_ref,
           left((case when s.frist = v_heute then 'Frist heute: ' else 'Frist morgen: ' end) || s.titel, 300),
           jsonb_build_object('quelle_fakt', s.id, 'quelle_regel', s.regel, 'vor_der_abweichung', true),
           s.frist, 'orange', s.inhaber, s.geschuetzt
      from public.zwilling_fakten s
     where s.offen and s.frist between v_heute and v_heute + 1
       and s.id not like 'vorwarnung:%' and coalesce(s.regel, '') <> 'frist_droht'
       and coalesce(s.regel, '') not in ('verantwortlich_fehlt', 'schicht_offen', 'schicht_ende', 'ausfall', 'fahrer_fehlt')
    on conflict (id) do update
      set offen = true, geschlossen_am = null, letzte_am = p_jetzt, titel = excluded.titel, frist = excluded.frist,
          inhaber = excluded.inhaber
      where not z.offen or z.titel is distinct from excluded.titel
    returning (xmax = 0) as eingefuegt)
  select count(*) filter (where eingefuegt) into v_neu from neu;

  return jsonb_build_object('neu', v_neu, 'geschlossen', v_zu);
end;
$$;
revoke all on function public.zwilling_vorwarnung_takt(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_vorwarnung_takt(timestamptz) to service_role;
comment on function public.zwilling_vorwarnung_takt(timestamptz) is 'FONCTIONS-1 25.12.2026 : le préavis avant échéance, écrit par le serveur même si personne n''ouvre le Leitstand.';

do $cron$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-vorwarnung', '9,24,39,54 * * * *', $c$ select public.zwilling_vorwarnung_takt(now()) $c$);
  end if;
end $cron$;
