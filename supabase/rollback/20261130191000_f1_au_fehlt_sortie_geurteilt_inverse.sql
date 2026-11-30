-- =============================================================================
-- INVERSE de 20261130191000_f1_au_fehlt_sortie_geurteilt.sql — M3 vague 3 F1, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Remet public.au_fehlt_server_ticken dans son corps de 20261130170000 (md5 prosrc 0b1feae9, celui de la prod avant
-- F1), droits identiques, puis retire la fonction neuve public._au_fehlt_ungeurteilt (qui n'a plus d'appelant).
-- Aucune cloche n'est touchée. Rejouable.
-- =============================================================================
create or replace function public.au_fehlt_server_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_an      boolean;
  v_antr    jsonb;
  v_sd      jsonb;
  v_ma      jsonb;
  m         record;
  e         uuid;
  v_n       int;
  v_soll    text[] := '{}';
  v_zahl    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_weg     int := 0;
  v_vor     int;
  v_alt     text := coalesce(current_setting('josan.intern', true), '');
begin
  -- l'interrupteur (AUS = rien, ni lu ni écrit)
  v_an := coalesce((select c.value ->> 'abwesenheit:au_fehlt_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  if not v_an then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  -- les sources, comme le navigateur : vide ou illisible = rien n'est jugé (ni posé, ni retiré)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_antr
      from public.app_state a where a.key = 'state:antraege';
  exception when others then v_antr := null;
  end;
  begin
    select regexp_replace(s.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_sd
      from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  v_ma := case when jsonb_typeof(v_sd) = 'object' and jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' end;
  if jsonb_typeof(v_antr) is distinct from 'array' or jsonb_array_length(v_antr) = 0
     or v_ma is null or jsonb_array_length(v_ma) = 0 then
    return jsonb_build_object('lauf', 'ohne_quelle');
  end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._au_fehlt_soll(v_antr, v_ma, p_jetzt) loop
    v_zahl := v_zahl + 1;
    v_soll := v_soll || m.o_quelle;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      select count(*) into v_vor from public.notifications x where x.empfaenger_id = e and x.quelle_id = m.o_quelle;
      perform public.notification_upsert(e, 'au_fehlt', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text,
                                         m.o_ziel, m.o_quelle, null, false);
      if v_vor = 0 then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- LA SORTIE (raeumeAuf, n°266) : ce qui n'est plus dans le soll se retire, jamais un DELETE
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'au_fehlt'
     and n.quelle_id like 'au-fehlt:%'
     and n.zurueckgezogen_am is null
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', v_alt, true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_zahl, 'gesetzt', v_gesetzt,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_weg);
end $$;
comment on function public.au_fehlt_server_ticken(timestamptz, boolean) is
  'M9 L5-v2 (30.11.2026) : les relances « AU fehlt » (3/7/14 jours, escalade Verwaltung + Lohn) posées par le serveur, mêmes ids et textes que le navigateur (abwesenheit/logic.js auMahnungen), par notification_upsert ; retire celles qui ne sont plus dues. Sous read_from["abwesenheit:au_fehlt_server_1130"] = "an".';
revoke execute on function public.au_fehlt_server_ticken(timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.au_fehlt_server_ticken(timestamptz, boolean) to service_role;
drop function if exists public._au_fehlt_ungeurteilt(jsonb);
