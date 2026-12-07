-- =============================================================================
-- INVERSE de 20261208000500_netz_teile_lohn_darf_audit.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- À jouer APRÈS l'inverse de 20261208000700 (Profil-Verteilung v3). REFUSE (55000) tant qu'une étape d'un modèle (archivé ou
-- non) use d'une des trois entrées ajoutées (même Ablauf, même empreinte, profil ou partie « verwaltung » / « einsatzleiter ») :
-- la porte d'avant refuserait de réécrire ce modèle. On les reprend d'abord (« Zurücknehmen » de la v3, ou à l'écran).
-- Rend le corps de netz_teile_lohn_darf de 20261207070500 À L'OCTET. Aucune table, aucune donnée. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if exists (select 1 from public.tagesbericht_ablaeufe a,
                    jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s,
                    (values ('austritt', md5('personal_lohn|Personalwesen: Kündigung und Austrittsdatum erfassen'), 'verwaltung'),
                            ('neueinstellung', md5('personal_lohn|Personalwesen: Vertrag erstellen'), 'verwaltung'),
                            ('projekt_controlling', md5('einsatzleitung|Ist-Stunden und Einsätze je Projekt bestätigen'), 'einsatzleiter')) l(ablauf, abdruck, profil)
              where a.id = l.ablauf and public.netz_teile_abdruck(s) = l.abdruck
                and (s ->> 'profil' = l.profil
                     or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s -> 'teile') = 'array' then s -> 'teile' else '[]'::jsonb end) t
                                 where t ->> 'profil' = l.profil))) then
    raise exception 'Inverse 20261208000500 refusé : ein Ablauf nutzt noch einen der drei neuen Einträge der Lohn-Wache' using errcode = '55000';
  end if;
end
$inv$;


-- ④ (a) GARDE LOHN PAR IDENTITÉ : la liste fermée du lot 1 (mêmes 9 déplacements, tableau v2 et réponses du 07.12), chaque
--   entrée tenue par l'Ablauf ET l'empreinte de l'étape du catalogue (pas sa place) ; « nur_teil » : permis seulement comme
--   PARTIE parallèle (lot 2 : Urlaub 1 et 3 = VW + TL). « lohn » toujours permis.
create or replace function public.netz_teile_lohn_darf(p_ablauf text, p_s jsonb, p_profil text, p_teil boolean)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select p_profil = 'lohn'
      or exists (select 1 from (values
           ('monatsabschluss_lohn', md5('ln_ausgang|Schichtverfolgung und LN des Monats abgleichen (Einsatz-T. – Pflege)'), 'lnb', false),
           ('monatsabschluss_lohn', md5('tank_ln|Rückzahlungen und Lohnabzüge aus Tank des Monats melden'), 'kraftstoff', false),
           ('monatsabschluss_lohn', md5('buchhaltung|Kontoführung: Lohnzahlungen anweisen und abgleichen'), 'master', false),
           ('monatsabschluss_lohn', md5('steuer|Steuerberater: Lohnjournal übermitteln'), 'verwaltung', false),
           ('urlaub_antrag', md5('verwaltung|Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen'), 'verwaltung', false),
           ('urlaub_antrag', md5('einsatzleitung|Urlaub mit dem Wochenplan abgleichen und Ersatz einplanen'), 'einsatzleiter', false),
           ('urlaub_antrag', md5('verwaltung|Entscheidung im Antrag eintragen und den Mitarbeiter informieren'), 'verwaltung', false),
           ('vorschuss', md5('buchhaltung|Kontoführung: Vorschuss auszahlen und erfassen'), 'master', false),
           ('neueinstellung', md5('personal_lohn|PSA & Materialbestellung: PSA bestellen'), 'verwaltung', false),
           ('urlaub_antrag', md5('verwaltung|Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen'), 'teamleiter', true),
           ('urlaub_antrag', md5('verwaltung|Entscheidung im Antrag eintragen und den Mitarbeiter informieren'), 'teamleiter', true)
         ) l(ablauf, abdruck, profil, nur_teil)
         where l.ablauf = p_ablauf and l.abdruck = public.netz_teile_abdruck(p_s) and l.profil = p_profil
           and (coalesce(p_teil, false) or not l.nur_teil));
$$;
revoke all on function public.netz_teile_lohn_darf(text, jsonb, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_teile_lohn_darf(text, jsonb, text, boolean) to service_role;
