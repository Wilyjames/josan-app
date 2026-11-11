-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-01 (= S-KOMM-01) : SAKRA-KANAL, EINE
-- AN EINEN MITARBEITER GERICHTETE NACHRICHT LIEST NUR ER — HINTER DEM SCHALTER
-- read_from["sakra:empfaenger_nur"] = "an", STANDARD AUS.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js) :
--  20260912160000_ln_und_rechnungen_prozesstabellen.sql:880-885 schrieb in der
--  Policy sakra_kanal_nachrichten_select « e.nachricht_id = id » : `id` ohne
--  Tabellenname wird von e.id (sakra_kanal_empfaenger) eingefangen. Im Katalog
--  steht « e.nachricht_id = e.id » : die Zweig « genannter Empfänger » ist nie
--  wahr, der Zweig « kein Empfänger = ganzer Kanal » immer wahr. Jedes Konto mit
--  Mitarbeiter-Fiche liest JEDE Nachricht des Kanals, auch die an andere.
--  ZWEITE URSACHE (Bank, Test « nur den Namen richten reicht nicht ») : richtet
--  man nur den Namen, fragt « hat die Nachricht genannte Empfänger ? » UNTER der
--  RLS von sakra_kanal_empfaenger, wo ein Mitarbeiter nur SEINE Zeilen sieht :
--  die an einen anderen gerichtete Nachricht wirkt « ohne Empfänger » und bleibt
--  für alle lesbar. Darum fragt ein Richter SECURITY DEFINER, der nur ein
--  boolean zurückgibt (derselbe wie Lot L 20261111111000, Wort für Wort).
--
-- WAS :
--  ① sakra_kanal_hat_empfaenger(uuid) : Körper = Lot L 111000 (create or replace,
--    beide Fassungen gleich, Reihenfolge egal).
--  ② sakra_kanal_empfaenger_nur_an() : read_from["sakra:empfaenger_nur"] = "an"
--    (fehlt = AUS ; nichts wird in app_config geschrieben). Muster : material_miete_zeilen_an().
--  ③ Policy sakra_kanal_nachrichten_select neu :
--     AUS : GENAU das heutige Ergebnis (ln.kanal.select, Autor, oder Konto mit
--           Mitarbeiter-Fiche — die heutige Policy ist im Katalog gleichwertig).
--     EIN : ln.kanal.select, Autor, genannter Empfänger, oder (Nachricht ohne
--           genannten Empfänger und Konto mit Mitarbeiter-Fiche).
--  sakra_kanal_dateien / sakra_kanal_lesungen folgen der Sichtbarkeit der
--  Nachricht : sie schließen sich mit.
--
-- RECHTE : AUS ändert NICHTS. EIN nimmt einem Mitarbeiter die Nachrichten, die an
--  einen ANDEREN gerichtet sind (Datenschutz). Kein Dispo-Recht, kein Autor ändert sich.
--  Kein Bildschirm liest sakra_kanal_* direkt (grep src : kein .from).
-- NICHT GEÄNDERT : jede andere Policy ; ln_anfragen_select (gleicher Fehler im
--  GESCHLOSSENEN Sinn, siehe Bericht S-CHANTIER, Entscheidung des Besitzers) ;
--  ln_anfrage_mahnungen_select (Lot L 111000).
-- VERHÄLTNIS ZU LOT L 111000 : kommt 111000 später, ersetzt es die Policy durch
--  die EIN-Fassung ohne Schalter (gleiches Ergebnis wie EIN), Schalter dann
--  wirkungslos. Liegt 111000 SCHON, lässt diese Migration die Policy stehen
--  (Ordnungswächter unten) : sie öffnet das Leck nie wieder.
-- SPERRE : drop/create policy = kurze ACCESS EXCLUSIVE auf sakra_kanal_nachrichten.
--  Keine Daten geschrieben oder gelöscht.
-- REJOUABLE : create or replace ; drop policy if exists.
-- EINSCHALTEN / ZURÜCK : docs/schalter/sakra-empfaenger-nur.md
-- ROLLBACK ganz : die Policy aus 20260912160000 (Zeilen 876-886) neu anlegen ;
--  danach drop function if exists public.sakra_kanal_empfaenger_nur_an().
-- =============================================================================

-- ORDNUNGSWÄCHTER (11.11.2026, nach Durchsicht der Reihenfolge) : trägt die
--  Policy sakra_kanal_nachrichten_select SCHON die Fassung von Lot L 20261111111000
--  (ruft sakra_kanal_hat_empfaenger, aber nicht diesen Schalter), ist sie ohne
--  Schalter richtig. Dann wird sie hier NICHT angefasst — auch nicht beim Wiederholen :
--  der AUS-Zweig würde das Leck sonst wieder öffnen. Gelesen aus pg_policies.

create or replace function public.sakra_kanal_hat_empfaenger(p_nachricht uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = p_nachricht)
$$;
revoke all on function public.sakra_kanal_hat_empfaenger(uuid) from public, anon;
grant execute on function public.sakra_kanal_hat_empfaenger(uuid) to authenticated, service_role;

create or replace function public.sakra_kanal_empfaenger_nur_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'sakra:empfaenger_nur' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.sakra_kanal_empfaenger_nur_an() from public, anon;
grant execute on function public.sakra_kanal_empfaenger_nur_an() to authenticated, service_role;

do $do$
begin
  if exists (select 1 from pg_policies p
              where p.schemaname = 'public' and p.tablename = 'sakra_kanal_nachrichten'
                and p.policyname = 'sakra_kanal_nachrichten_select'
                and p.qual like '%sakra_kanal_hat_empfaenger%'
                and p.qual not like '%sakra_kanal_empfaenger_nur_an%') then
    raise notice '20261111421000 : Lot L 111000 liegt schon, Policy bleibt (ohne Schalter richtig)';
    return;
  end if;
  drop policy if exists sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten;
  execute $p$
create policy sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten
  for select to authenticated
  using (
    (select public.authorize('ln.kanal.select'))
    or autor_id = (select auth.uid())
    -- AUS : das heutige Ergebnis (jedes Konto mit Mitarbeiter-Fiche liest alles)
    or (not (select public.sakra_kanal_empfaenger_nur_an())
        and (select public.eigene_mitarbeiter_id()) is not null)
    -- EIN : genannter Empfänger, oder Nachricht an den ganzen Kanal
    or ((select public.sakra_kanal_empfaenger_nur_an())
        and (exists (select 1 from public.sakra_kanal_empfaenger e
                      where e.nachricht_id = sakra_kanal_nachrichten.id
                        and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
             or (not public.sakra_kanal_hat_empfaenger(sakra_kanal_nachrichten.id)
                 and (select public.eigene_mitarbeiter_id()) is not null)))
  )
  $p$;
end
$do$;
