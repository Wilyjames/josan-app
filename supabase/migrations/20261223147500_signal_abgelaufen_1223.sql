-- C2-STUFE4 (23.12.2026, ordre COORD2 16:36) — « LÄUFT AB » N'EST PAS « ABGELAUFEN ». À poser après 20261223147400.
-- La Sammelmeldung nommait par la sorte : un TÜV expiré s'y lisait « TÜV wird fällig ». Ici : le nom de l'état, pour les 18 sortes qui en ont deux.
-- La même règle que src/modules/signale1216/signalAblauf.js (un banc compare) : le palier de l'identifiant, la date de l'échéance, ou le titre et le texte.
-- Aucune clé, aucune donnée touchée. Rien d'autre ne change dans la Sammelmeldung de 147400.
-- Inverse : supabase/rollback/20261223147500_signal_abgelaufen_1223_inverse.sql
-- Contrôle (lecture seule) : select typ, count(*) from public.notifications n where zurueckgezogen_am is null and public.signal_vorbei_name_1223(typ, quelle_id, titel, text, current_date) is not null group by 1;

create or replace function public.signal_vorbei_name_1223(p_typ text, p_quelle text, p_titel text, p_text text, p_tag date)
returns text language plpgsql stable set search_path = '' as $$
declare
  v_name text;
  v_bis text;
  w text := coalesce(p_titel, '') || ' ' || coalesce(p_text, '');
begin
  select z.name into v_name from (values
    ('fz_tuev', 'TÜV abgelaufen'),
    ('fahrzeug_tuev', 'TÜV abgelaufen'),
    ('fz_adac', 'ADAC-Schutz abgelaufen'),
    ('adac_laeuft_ab', 'ADAC-Schutz abgelaufen'),
    ('fz_versicherung', 'Kfz-Versicherung abgelaufen'),
    ('fz_fuehrerschein', 'Führerschein abgelaufen'),
    ('fuehrerschein_laeuft_ab', 'Führerschein abgelaufen'),
    ('dokument_ablauf', 'Nachweis abgelaufen'),
    ('eskalation_dokument_ablauf', 'Nachweis abgelaufen'),
    ('unterweisung_faellig', 'Unterweisung abgelaufen'),
    ('unterkunft_vertrag_ablauf', 'Unterkunftsvertrag abgelaufen'),
    ('unterkunft_kuendigungsfrist', 'Kündigungsfrist einer Unterkunft vorbei'),
    ('unterkunft_zahlung_faellig', 'Zahlung für eine Unterkunft überfällig'),
    ('unterkunft_zahlung_ueberfaellig', 'Zahlung für eine Unterkunft überfällig'),
    ('unterkunft_vertrag_frist', 'Unterkunftsvertrag abgelaufen'),
    ('miete_ende', 'Mietmaterial: Rückgabe überfällig'),
    ('mat_miete_ende', 'Mietmaterial: Rückgabe überfällig'),
    ('material_miete_rueckgabe_faellig', 'Mietmaterial: Rückgabe überfällig')) z(typ, name) where z.typ = p_typ;
  if v_name is null then return null; end if;
  if p_typ = 'unterkunft_zahlung_ueberfaellig' or coalesce(p_quelle, '') ~ ':(abgelaufen|ueberfaellig)(:|$)'
     or w ~* '((ist|bereits) abgelaufen|abgelaufen seit|dokument abgelaufen|rückgabe überfällig|\yseit\y.*\yabgelaufen)' then return v_name; end if;
  v_bis := pg_catalog.substring(p_quelle, ':(\d{4}-\d{2}-\d{2})(?::|$)');
  if v_bis is null then
    w := case when p_titel ~ '\y\d{1,2}\.\d{1,2}\.\d{4}\y|\y\d{4}-\d{2}-\d{2}\y' then p_titel else coalesce(p_text, '') end;
    select case when x[1] is not null then x[3] || '-' || pg_catalog.lpad(x[2], 2, '0') || '-' || pg_catalog.lpad(x[1], 2, '0') else x[4] end into v_bis
      from pg_catalog.regexp_matches(w, '\y(\d{1,2})\.(\d{1,2})\.(\d{4})\y|\y(\d{4}-\d{2}-\d{2})\y', 'g') with ordinality r(x, i) order by i desc limit 1;
  end if;
  return case when v_bis < pg_catalog.to_char(p_tag, 'YYYY-MM-DD') then v_name end;
end;
$$;
revoke all on function public.signal_vorbei_name_1223(text, text, text, text, date) from public, anon, authenticated;

create or replace function public.signale_v2_digest_zustellen()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_n int := 0;
  v_ein boolean := coalesce((select c.value ->> 'signale:ein_name_1223' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.signale_v2_an() then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with offen as (
    select n.empfaenger_id, coalesce(public.signal_vorbei_name_1223(n.typ, n.quelle_id, n.titel, n.text, v_tag), public.signal_vorbei_name_1223(x.typ, n.quelle_id, n.titel, n.text, v_tag), x.name, 'Weitere Meldung') t, v_ein and coalesce(x.auskunft, false) wissen, count(*) k
      from public.notifications n
      left join public.signal_namen_1223() x on x.typ = n.daten ->> 'signal_typ'
     where n.daten ->> 'signal_kanal' = 'digest' and n.created_at > now() - interval '1 day'
       and case when v_ein then public.signal_offen_1223(n.typ, n.prioritaet::text, n.ziel, n.gelesen_am, n.bestaetigt_am, n.zurueckgezogen_am, v_tag) else n.gelesen_am is null end
     group by 1, 2, 3
  ), je as (
    select empfaenger_id, sum(k)::int summe, coalesce(sum(k) filter (where not wissen), 0)::int tun, coalesce(sum(k) filter (where wissen), 0)::int nur,
           string_agg(k || ' × ' || t, ', ' order by k desc, t) filter (where not wissen) liste, string_agg(k || ' × ' || t, ', ' order by k desc, t) filter (where wissen) liste_nur
      from offen group by 1
  ), neu as (
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id)
    select je.empfaenger_id, 'konto:' || je.empfaenger_id, 'signal_sammlung', 'info',
           'Deine Sammelmeldung: ' || case when not v_ein then je.summe || ' offen' else concat_ws(', ', case when je.tun > 0 then je.tun || ' zu tun' end, case when je.nur > 0 then je.nur || ' zur Kenntnis' end) end,
           case when not v_ein then je.liste else concat_ws('. ', 'Zu tun: ' || je.liste, 'Nur zur Kenntnis: ' || je.liste_nur) end, '{"view":"notifications"}'::jsonb,
           jsonb_build_object('signal_kanal', 'sofort', 'signal_typ', 'signal_sammlung'),
           'sv2-digest:' || je.empfaenger_id || ':' || (now() at time zone 'Europe/Berlin')::date
      from je
    on conflict do nothing
    returning 1
  )
  select count(*) into v_n from neu;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_digest_zustellen() from public, anon, authenticated;
