-- =============================================================================
-- 20261223144200 · C2-BLOCKADEN (23.12.2026, ordre COORD2 17:43) — UNE INFORMATION D'UN MOIS N'EST PAS UN TRAVAIL, même « kritisch ».
-- À poser par COORD2, après 20261223143200. Même clé : zwilling:meldungen_ablegen_1223 ; AUS : rien n'est écrit.
-- zwilling_auskunft_ablegen(heure), chaque heure, bureau seulement, jamais la paie, 1 000 par passage :
--   ① plus de 14 jours, « info_abgelegt » : recht_geaendert, baustelle_geloescht, schicht_problem ;
--   ② plus de 14 jours et la semaine de la Schicht est passée, « vorbei » : schicht_aenderung (semaine illisible : elle reste) ;
--   ③ netz_motor : tout de suite quand l'étape nommée n'est plus ouverte, « erledigt » ; l'Übersicht d'un jour, après 14 jours, « info_abgelegt ».
--      Une étape encore ouverte garde sa cloche : là, quelqu'un doit agir ;
--   ④ aufgabe_zugewiesen : la tâche nommée est finie, « erledigt ».
-- Retirée avec la raison, jamais effacée. Jamais : antrag_neu, ma_notfall, dispo_nachricht (C2-INFO-FAELLE).
-- Inverse : supabase/rollback/20261223144200_zwilling_auskunft_alt_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
create or replace function public.zwilling_auskunft_ablegen(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_fertig text[] := '{}';
  v jsonb;
  n int;
begin
  if not public.zwilling_blockaden_schalter('zwilling:meldungen_ablegen_1223') then return 0; end if;
  begin
    select nullif(a.value, '')::jsonb -> 'todos' into v from public.app_state a where a.key = 'state:koordination';
    if jsonb_typeof(v) = 'array' then
      select coalesce(array_agg(e ->> 'id'), '{}'::text[]) into v_fertig from jsonb_array_elements(v) e where e ->> 'status' in ('erledigt', 'geprueft', 'storniert', 'verworfen');
    end if;
  exception when others then v_fertig := '{}';   -- source illisible : rien n'est fermé de ce côté
  end;
  perform set_config('josan.intern', 'on', true);
  with alt as (
    select x.id, x.typ, x.created_at, x.quelle_id, x.created_at < p_jetzt - interval '14 days' lang,
           regexp_match(coalesce(x.ziel ->> 'weekTag', ''), '-(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})$') so
      from public.notifications x join public.profiles p on p.id = x.empfaenger_id
     where x.zurueckgezogen_am is null and x.bestaetigt_am is null and p.role = 'disposition' and coalesce(x.an, '') <> 'dispo:lohn'
       and x.typ in ('recht_geaendert', 'baustelle_geloescht', 'schicht_problem', 'schicht_aenderung', 'netz_motor', 'aufgabe_zugewiesen')
  ), grund as (
    select a.id, a.created_at, case
        when a.typ in ('recht_geaendert', 'baustelle_geloescht', 'schicht_problem') and a.lang then 'info_abgelegt'
        when a.typ = 'schicht_aenderung' and a.lang and a.so is not null and a.so[2]::int between 1 and 12 and a.so[1]::int between 1 and 31
             and to_char(v_heute, 'YYYYMMDD')::int > (case when length(a.so[3]) = 2 then 2000 else 0 end + a.so[3]::int) * 10000 + a.so[2]::int * 100 + a.so[1]::int then 'vorbei'
        when a.typ = 'netz_motor' and a.quelle_id like 'netz:digest:%' and a.lang then 'info_abgelegt'
        when a.typ = 'netz_motor' and exists (select 1 from public.netz_motor_aktionen k where 'netz:motor:' || k.id::text = a.quelle_id
               and exists (select 1 from public.netz_motor_vorgaenge v where v.ablauf_id = k.ablauf_id and v.anlass = k.anlass and v.nr = coalesce(k.nr, 1))
               and not exists (select 1 from public.netz_motor_vorgaenge v where v.ablauf_id = k.ablauf_id and v.anlass = k.anlass and v.nr = coalesce(k.nr, 1) and v.stand = 'offen')) then 'erledigt'
        when a.typ = 'aufgabe_zugewiesen' and regexp_replace(coalesce(a.quelle_id, ''), '^aufgabe-zugewiesen:(.*):[a-z_]+$', '\1') = any (v_fertig) then 'erledigt' end g
      from alt a
  )
  update public.notifications n set zurueckgezogen_am = p_jetzt, daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', w.g)
    from (select * from grund where g is not null order by created_at limit 1000) w where n.id = w.id;
  get diagnostics n = row_count;
  perform set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.zwilling_auskunft_ablegen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_auskunft_ablegen(timestamptz) to service_role;

create or replace function public.zwilling_stau_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v jsonb := public.zwilling_stau_aufraeumen_basis(p_jetzt);
begin
  return v || jsonb_build_object('abgelaufen', public.zwilling_auftrag_frist(p_jetzt), 'erledigt', public.zwilling_meldungen_erledigt(p_jetzt), 'abgelegt', public.zwilling_meldungen_ablegen(p_jetzt),
                                 'auskunft', public.zwilling_auskunft_ablegen(p_jetzt));
end;
$$;
revoke all on function public.zwilling_stau_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_aufraeumen(timestamptz) to service_role;
