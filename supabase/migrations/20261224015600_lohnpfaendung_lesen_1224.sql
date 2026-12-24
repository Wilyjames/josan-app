-- =============================================================================
--  24.12.2026 — EINE PFÄNDUNG LIEST NUR, WER SIE SEHEN DARF : LOHNBUCHHALTUNG, GESCHÄFTSFÜHRUNG, ADMINISTRATOR (COORD, 22:59).
--
--  GEMESSEN : `state:lohnpfaendung` folgte der Regel aller Lohn-Schlüssel (lohn.select). In Produktion haben heute genau diese drei Rollen das Recht ;
--  bekommt es eine weitere Rolle (z. B. QM), sähe sie auch Gläubiger und Aktenzeichen. Der Schirm zeigt sie nur der Lohnbuchhaltung.
--  ① Das Recht `lohn.pfaendung_lesen` für die drei Rollen ; eine scharfe Zeile der Lese-Matrix verengt damit den Schlüssel
--    (app_state_lohn_enger, derselbe Weg wie state:lohnkonditionen). RLS, kv_zeilen_lesen und die Echtzeit fragen alle app_state_lesbar.
--  ② `lohn_weitere_abzuege_lesen()` : wer den Lohn-Monat sieht, braucht den Abzug für die richtige Auszahlung. Er bekommt Person, Beträge und Monate,
--    ohne Gläubiger, Aktenzeichen und Erfasser. Der Schirm nennt ihn dort « Weiterer Abzug ». Ohne lohn.select : 42501.
--  WAS NICHT WECHSELT : wer schreibt (Schreib-Matrix, 20261224012000), kein Betrag, keine Daten. Wiederholbar.
--  ZURÜCK : supabase/rollback/20261224015600_lohnpfaendung_lesen_1224_inverse.sql. Bank : src/__tests__/z4-1224/lohnpfaendung-lesen-pglite.test.js.
--  Der Autor hat sie NICHT eingespielt.
-- =============================================================================
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'lohn.pfaendung_lesen' from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn']) as r(rolle)
on conflict do nothing;

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:lohnpfaendung', 'lohn.pfaendung_lesen', true, 'Z4 24.12.2026 (20261224015600) : Pfändungen mit Gläubiger und Aktenzeichen ; zusätzlich zu lohn.select.')
on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;

create or replace function public.lohn_weitere_abzuege_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if auth.uid() is null or not coalesce(public.authorize('lohn.select'), false) then
    raise exception 'Kein Einblick in den Lohn' using errcode = '42501';
  end if;
  select nullif(a.value, '')::jsonb into v from public.app_state a where a.key = 'state:lohnpfaendung';
  if v is null or jsonb_typeof(v) <> 'object' then return '{}'::jsonb; end if;
  return jsonb_build_object('lohnart', v -> 'lohnart', 'pfaendungen', coalesce((
    select jsonb_agg(p.x - array['glaeubiger', 'aktenzeichen', 'erfasstVon', 'beendetVon', 'beendetAm', 'geaendertVon', 'geaendertAm'] order by p.n)
      from jsonb_array_elements(case when jsonb_typeof(v -> 'pfaendungen') = 'array' then v -> 'pfaendungen' else '[]'::jsonb end) with ordinality p(x, n)
     where jsonb_typeof(p.x) = 'object'), '[]'::jsonb));
end;
$$;
revoke all on function public.lohn_weitere_abzuege_lesen() from public, anon;
grant execute on function public.lohn_weitere_abzuege_lesen() to authenticated, service_role;
comment on function public.lohn_weitere_abzuege_lesen() is
  'Z4 24.12.2026 : die Pfändungen ohne Gläubiger, Aktenzeichen und Erfasser, für wen lohn.select gilt. Der volle Eintrag braucht lohn.pfaendung_lesen.';
