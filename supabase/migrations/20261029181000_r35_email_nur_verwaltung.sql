-- =============================================================================
-- r35 (28.10.2026, Koordination, Inhaber-Entscheid) — DIE E-MAIL EINER
-- MITARBEITER-KARTE ÄNDERT NUR, WER mitarbeiter.write UND schreiben.verwaltung HAT.
-- =============================================================================
-- Die E-Mail ist die Konto-Identität (Login, Passwort-Rücksetzung). Seit
-- 20261029180900 öffnet schreiben.stammdaten_import dem Teamleiter den Schlüssel
-- app:stammdaten ; die Feldgruppe « email » hing an mitarbeiter.write allein
-- (E2, 20261028020400) — und der Teamleiter hat mitarbeiter.write : er hätte
-- E-Mails ändern können. ENTSCHEID : nein. Die Gruppe verlangt jetzt BEIDE
-- Rechte ; wer nur eines hat, dem wird die E-Mail projiziert (sie bleibt, der
-- Rest des Imports geht durch ; eine reine E-Mail-Änderung wird verweigert).
-- Heute halten beide Rechte : administrator, geschaeftsfuehrung, verwaltung —
-- dieselben drei wie vorher ohne den Teamleiter.
--
-- Mittel : ein Eintrag in feldgruppe.rechte darf eine KONJUNKTION sein,
-- « a&b » (alle müssen gelten) ; jeder bisherige Eintrag ohne « & » urteilt
-- wie zuvor. app_state_feld_halt sonst unverändert (Fassung 20261028020000).
-- Client : excel.js importEmailBehalten (der Import sagt « E-Mail nicht
-- übernommen (nur Verwaltung) »). Bank : r35-q4-qm-nur-lesend-pglite.
--
-- Wiederholbar. ROLLBACK :
--   update public.app_state_feldgruppe set rechte = '{mitarbeiter.write}'
--    where grundschluessel = 'app:stammdaten' and gruppe = 'email';
--   (app_state_feld_halt aus 20261028020000 neu einspielen)
-- =============================================================================

do $$
begin
  if to_regclass('public.app_state_feldgruppe') is null then return; end if;

  execute $f$
create or replace function public.app_state_feld_halt(p_gk text)
returns text[]
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_drole text := public.app_state_drole();
begin
  if v_drole is not null and not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
    v_drole := null;
  end if;
  return array(
    select g.gruppe from public.app_state_feldgruppe g
     where g.grundschluessel = p_gk
       and (exists (select 1 from unnest(g.bereiche) b(b)
                     where (v_drole is not null and v_drole = any (public.app_state_bereich_droles(b.b)))
                        or public.authorize('schreiben.' || b.b))
            or exists (select 1 from unnest(g.rechte) r(r)
                        where not exists (select 1 from unnest(string_to_array(r.r, '&')) t(t)
                                           where not public.authorize(btrim(t.t)))))
     order by g.gruppe);
end $function$;
$f$;

  update public.app_state_feldgruppe
     set rechte = array['mitarbeiter.write&schreiben.verwaltung']::text[],
         notiz = 'E2 + r35 (28.10.2026, Inhaber) : l e-mail lie un compte a la fiche — mitarbeiter.write ET schreiben.verwaltung ; le Teamleiter (import) ne la change pas.'
   where grundschluessel = 'app:stammdaten' and gruppe = 'email';
end $$;
