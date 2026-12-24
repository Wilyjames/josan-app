-- RECHT 8 (Chef, 24.12.2026, 18:44, ORDRES-CHEF-1224.md) — Der Teamleiter sieht, WIE VIELE Entscheidungen auf die
-- Geschäftsführung warten, und ihren TITEL. Nie den Inhalt, nie Lohn, nie Gesundheit.
--
-- Eine Lese-Funktion, keine Tabelle, keine Zeile von role_permissions : die Grenze steht HIER, auf dem Server.
--   · wer    : ein Konto mit dem Profil teamleiter, chefin, master oder qm (zwilling_konto_profile) ; sonst 42501.
--   · was    : je Titel die Zahl der offenen Fakten, deren Inhaber die Geschäftsführung ist (zwilling_fakten.inhaber).
--   · nie    : ein geschützter Fakt (zwilling_geschuetzt : Lohn, Monatsabschluss, Krankmeldung, offene Abwesenheit), auch
--              wenn seine Spalte « geschuetzt » aus einem alten Stand falsch stünde ; kein Feld aus « daten », kein Objekt,
--              keine Person, kein Betrag. Der Titel ist auf 160 Zeichen begrenzt.
-- Inverse : supabase/rollback/20261224010600_recht8_teamleiter_gf_titel_1224_inverse.sql
create or replace function public.zwilling_wartet_auf_gf_1224()
returns table (titel text, anzahl integer, frist date)
language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not (public.zwilling_konto_profile(ich) && array['teamleiter', 'chefin', 'master', 'qm']::text[]) then
    raise exception 'zwilling_wartet_auf_gf_1224 : nicht erlaubt' using errcode = '42501';
  end if;
  return query
    select pg_catalog.left(f.titel, 160) as titel, pg_catalog.count(*)::integer as anzahl, pg_catalog.min(f.frist) as frist
      from public.zwilling_fakten f
     where f.offen
       and 'chefin' = any (f.inhaber)
       and not f.geschuetzt
       and not public.zwilling_geschuetzt(f.regel)
     group by pg_catalog.left(f.titel, 160)
     order by 2 desc, 1
     limit 60;
end;
$$;

revoke all on function public.zwilling_wartet_auf_gf_1224() from public, anon;
grant execute on function public.zwilling_wartet_auf_gf_1224() to authenticated, service_role;

comment on function public.zwilling_wartet_auf_gf_1224() is
  'Recht 8 (Chef, 24.12.2026) : Zahl und Titel der offenen Entscheidungen der Geschäftsführung, für Teamleiter, Geschäftsführung, Administrator, QM. Nie Lohn, nie Gesundheit, kein Inhalt.';
