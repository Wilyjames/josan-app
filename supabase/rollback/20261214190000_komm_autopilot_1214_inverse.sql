-- =============================================================================
-- INVERSE de 20261214190000_komm_autopilot_1214 (AUTO-KOMM, 14.12.2026) — n'efface RIEN.
--  · retire le job pg_cron « komm-autopilot-1214 » ;
--  · neutralise le tic : komm_autopilot_1214_ticken() rend {"an": false} sans rien lire ni écrire ;
--  · la lecture komm_autopilot_1214_heute() rend {"an": false} à tout compte bureau actif ;
--  · la trace public.komm_autopilot_1214_spur est GARDÉE (jamais effacée), les décisions déjà prises restent
--    (une Weitergabe acceptée reste acceptée ; une cloche retirée reste retirée).
--  · les règles (komm_autopilot_1214_regel / _regel_an, A3 à 72 Std.) restent en place, sans effet : seul le tic les lit.
--  · tagesbericht_auto_glocke_1128 reprend son corps de 20261128430000, À L'OCTET (copie ci-dessous).
-- Le plus simple pour revenir à l'app d'hier sans ce fichier : clé autopilot:kommunikation_1214 ≠ "an".
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'komm-autopilot-1214') then
    perform cron.unschedule('komm-autopilot-1214');
  end if;
end $$;

create or replace function public.komm_autopilot_1214_ticken()
returns jsonb language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object('an', false);
$$;
revoke all on function public.komm_autopilot_1214_ticken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_ticken() to service_role;

create or replace function public.komm_autopilot_1214_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet' using errcode = '28000'; end if;
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, true)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object('an', false);
end;
$$;
revoke all on function public.komm_autopilot_1214_heute() from public, anon;
grant execute on function public.komm_autopilot_1214_heute() to authenticated, service_role;

-- tagesbericht_auto_glocke_1128 : corps de 20261128430000 à l'octet
create or replace function public.tagesbericht_auto_glocke_1128(p_profil uuid, p_heute date, p_mit_heute boolean, p_senden boolean)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_quelle constant text := 'tagesbericht:auto-erinnerung';
  v_titel constant text := 'Tagesbericht ausfüllen';
  v_ziel constant jsonb := '{"view": "tagesbericht"}'::jsonb;
  v_tage date[] := '{}'::date[];
  v_text text;
  alt public.notifications;
begin
  if p_profil is null then return 'nichts'; end if;
  select * into alt from public.notifications n where n.empfaenger_id = p_profil and n.quelle_id = v_quelle;
  -- seulement un compte bureau ACTIF qui écrit (jamais la GF, jamais un compte inactif)
  if exists (select 1 from public.profiles p where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, true))
     and public.tagesbericht_schreibt(p_profil) then
    v_tage := public.tagesbericht_auto_offen_1128(p_profil, p_heute, p_mit_heute);
  end if;
  if cardinality(v_tage) = 0 then
    if alt.id is not null and alt.zurueckgezogen_am is null then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set zurueckgezogen_am = now() where n.id = alt.id and n.zurueckgezogen_am is null;
      perform set_config('josan.intern', '', true);
      return 'zurueckgezogen';
    end if;
    return 'nichts';
  end if;
  -- les DATES seulement : jamais un texte du rapport, jamais un statut
  v_text := 'Noch offen: ' || (select string_agg(to_char(d, 'DD.MM.'), ', ' order by d) from unnest(v_tage) d)
         || ' — bitte in „Mein Tagesbericht“ ausfüllen. Ein Status allein gilt nicht als abgegeben.';
  if not coalesce(p_senden, false) then
    -- le déclencheur : ni posée ni rallumée ; une cloche vivante suit les jours encore ouverts, sans pousser
    if alt.id is not null and alt.zurueckgezogen_am is null and alt.text is distinct from v_text
       and not starts_with(coalesce(alt.text, ''), v_text || ' · erneut ') then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set text = v_text where n.id = alt.id;
      perform set_config('josan.intern', '', true);
      return 'nachgezogen';
    end if;
    return 'nichts';
  end if;
  if alt.id is not null and (alt.text = v_text or starts_with(coalesce(alt.text, ''), v_text || ' · erneut ')) and alt.titel = v_titel then
    if alt.zurueckgezogen_am is null and alt.gelesen_am is null then
      return 'unveraendert';   -- vivante, non lue, identique : rien
    end if;
    v_text := v_text || ' · erneut ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM. HH24:MI');
  end if;
  if to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is null then
    return 'fehlt';
  end if;
  perform public.notification_upsert(p_profil, 'tagesbericht_erinnerung', 'wichtig'::public.notification_prioritaet,
                                     v_titel, v_text, v_ziel, v_quelle, null, false);
  return 'gesendet';
end;
$$;
revoke all on function public.tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean) to service_role;
