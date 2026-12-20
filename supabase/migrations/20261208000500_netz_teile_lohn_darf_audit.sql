-- =============================================================================
-- 20261208000500 · NETZ — GARDE LOHN : TROIS ENTRÉES DE PLUS À LA LISTE FERMÉE (M3-V3, 08.12.2026).
-- BROUILLON M3-V3 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261207070500 (lot 2 : la garde
-- Lohn par identité, netz_teile_abdruck / netz_teile_lohn_darf). Même motif que 20261207070500 : la liste fermée est le corps
-- de netz_teile_lohn_darf ; on la redéfinit, À L'OCTET, PLUS trois lignes (marquées « audit 07.12 (M3) ») :
--   · austritt      « Personalwesen: Kündigung und Austrittsdatum erfassen » (personal_lohn) → verwaltung (profil ou partie) ;
--   · neueinstellung « Personalwesen: Vertrag erstellen » (personal_lohn)                     → verwaltung ;
--   · projekt_controlling « Ist-Stunden und Einsätze je Projekt bestätigen » (einsatzleitung) → einsatzleiter.
-- Décisions de l'audit des 53 circuits (07.12 soir, § B « Garde Lohn ») ; Austritt 1 = le souhait « LB + VW » de la propriétaire.
-- Effet : la porte des Abläufe (tagesbericht_ablauf_schreiben), l'accès de l'étape (20261207210500) et le juge de la
-- Profil-Verteilung ACCEPTENT ces trois profils sur ces trois étapes (identité Ablauf + empreinte, jamais la place). Rien
-- d'autre ne change ; « lohn » reste toujours permis ; aucune étape n'est écrite par cette migration (la proposition v3,
-- 20261208000700, l'applique au geste de la Leitung). Aucune table, aucune donnée, aucune lecture de paie, 0 DELETE.
-- Inverse : supabase/rollback/20261208000500_netz_teile_lohn_darf_audit_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 tant
-- qu'une étape d'un modèle use d'une de ces trois entrées ; rend le corps de 20261207070500 à l'octet).
-- =============================================================================

do $lv$
begin
  if to_regprocedure('public.netz_teile_abdruck(jsonb)') is null
     or to_regprocedure('public.netz_teile_lohn_darf(text,jsonb,text,boolean)') is null then
    raise exception '20261208000500 : 20261207070500 doit être posée avant' using errcode = 'P0001';
  end if;
end
$lv$;


-- ④ (a) GARDE LOHN PAR IDENTITÉ : la liste fermée du lot 1 (9 déplacements, tableau v2 et réponses du 07.12) + 3 entrées de l'audit
--   des 53 circuits (07.12 soir, décisions M3 ; 20261208000500), chaque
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
           ('urlaub_antrag', md5('verwaltung|Entscheidung im Antrag eintragen und den Mitarbeiter informieren'), 'teamleiter', true),
           ('austritt', md5('personal_lohn|Personalwesen: Kündigung und Austrittsdatum erfassen'), 'verwaltung', false),   -- audit 07.12 (M3) : Austritt 1 (LB + VW)
           ('neueinstellung', md5('personal_lohn|Personalwesen: Vertrag erstellen'), 'verwaltung', false),               -- audit 07.12 (M3) : Neueinstellung 1
           ('projekt_controlling', md5('einsatzleitung|Ist-Stunden und Einsätze je Projekt bestätigen'), 'einsatzleiter', false)   -- audit 07.12 (M3) : Projekt-Controlling 2
         ) l(ablauf, abdruck, profil, nur_teil)
         where l.ablauf = p_ablauf and l.abdruck = public.netz_teile_abdruck(p_s) and l.profil = p_profil
           and (coalesce(p_teil, false) or not l.nur_teil));
$$;
revoke all on function public.netz_teile_lohn_darf(text, jsonb, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_teile_lohn_darf(text, jsonb, text, boolean) to service_role;
