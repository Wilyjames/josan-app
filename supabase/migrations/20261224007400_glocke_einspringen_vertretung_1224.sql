-- =============================================================================
-- 20261224007400 · « … kann einspringen » : AUCH DIE VERTRETUNG HÖRT DIE GLOCKE (Z4, 24.12.2026, Auftrag von COORD). NUR GESCHRIEBEN : COORD setzt sie, nach 20261224005100.
-- LAGE : hat die Person, die gefragt hat, kein aktives Konto im Büro mehr, ging die Glocke an « p.drole = 'einsatzleiter' ». Wer die Einsatzleitung nur vertritt, bekam nichts.
-- HIER : dieselbe Funktion, nur die Empfänger kommen aus public.glocke_empfaenger('dispo:einsatzleiter'), wie bei allen anderen Glocken. Sonst Wort für Wort gleich.
-- Inverse : supabase/rollback/20261224007400_glocke_einspringen_vertretung_1224_inverse.sql · Bank : src/modules/anforderungen/__tests__/glocke-einspringen-1224-pglite.test.js
-- =============================================================================
create or replace function public.team_anforderung_antwort_glocke()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  a public.team_anforderung%rowtype;
  v_alt text := current_setting('josan.intern', true);
  v_name text;
  v_datum text;
  v_text text;
  v_vor text;
  r record;
begin
  select * into a from public.team_anforderung x where x.id = new.anforderung_id;
  if not found or a.typ <> 'verfuegbarkeit_abfragen' or a.zurueckgezogen_am is not null
     or btrim(coalesce(a.details #>> '{bezug,schicht}', '')) = '' then return null; end if;
  begin
    perform set_config('josan.intern', 'on', true);
    v_vor := 'anf-antwort:' || a.id || ':' || new.profil::text || ':';
    update public.notifications n set zurueckgezogen_am = now()
     where n.typ = 'team_anforderung_antwort' and left(n.quelle_id, length(v_vor)) = v_vor and n.zurueckgezogen_am is null;
    select public.team_anzeige_name(p.name, p.email) into v_name from public.profiles p where p.id = new.profil;
    v_datum := a.details #>> '{bezug,datum}';
    v_datum := case when v_datum ~ '^\d{4}-\d{2}-\d{2}' then substr(v_datum, 9, 2) || '.' || substr(v_datum, 6, 2) || '.' || left(v_datum, 4) end;
    v_text := nullif(concat_ws(' · ', v_datum, nullif(btrim(coalesce(a.details #>> '{bezug,baustelle}', '')), '')), '');
    for r in
      select a.von as id where public.team_dispo_konto(a.von)
      union
      select e from public.glocke_empfaenger('dispo:einsatzleiter') e where not coalesce(public.team_dispo_konto(a.von), false) and public.team_dispo_konto(e)   -- die gemeinsame Tür : Träger und Vertretung
    loop
      perform public.notification_upsert(r.id, 'team_anforderung_antwort', 'wichtig'::public.notification_prioritaet,
        coalesce(v_name, 'Mitarbeiter') || case when (new.antwort ->> 'ja')::boolean then ' kann einspringen' else ' kann nicht einspringen' end,
        coalesce(v_text, 'Antwort auf deine Frage'),
        jsonb_build_object('dispoTeam', 'anf:' || a.id, 'anforderung', a.id),
        v_vor || floor(extract(epoch from clock_timestamp()) * 1000)::bigint, new.profil);
    end loop;
  exception when others then
    raise warning 'team_anforderung_antwort_glocke: %', sqlerrm;
  end;
  perform set_config('josan.intern', coalesce(v_alt, ''), true);
  return null;
end;
$$;
revoke all on function public.team_anforderung_antwort_glocke() from public, anon, authenticated;
