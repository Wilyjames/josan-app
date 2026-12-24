-- KETTEN MIT MEDIZINISCHEM NACHWEIS : NUR ZÄHLEN (24.12.2026, Z0-SOCLE für COORD2). Liest nur, schreibt nichts, gibt keine Namen und keine Kennungen zurück.
-- Zählt nach dem Wort, also eher zu viel (die Datei selbst urteilt nach der Kategorie des Typs). Braucht 20261224000400 nicht. Alles 0 : der Bestand ist sauber, das Aufräumen ist nicht nötig.
begin transaction read only;
with k as (
  select x.k ->> 'id' id, x.k #>> '{kontext,name}' n, coalesce(x.k #>> '{kontext,person}', '') person,
         jsonb_typeof(x.k -> 'abgebrochen') is distinct from 'object' lebt
    from public.app_state a cross join lateral jsonb_array_elements(coalesce(nullif(a.value, ''), '[]')::jsonb) x(k)
   where a.key = 'state:ketten' and jsonb_typeof(x.k) = 'object' and x.k #>> '{kontext,quelle}' = 'nachweisLaeuftAb'
), m as (
  select k.*, k.n is distinct from 'Pflichtnachweis' mit_name, k.id !~ '^[a-z_]+:nachweislaeuftab:pflicht-' alte_kennung from k
   where k.n = 'Pflichtnachweis'
      or coalesce(k.n, '') ~* 'untersuch|arzt|[äÄ]rzt|medizin|psych|tauglich|eignung|attest|krank|gesund|impf|befund|sehtest|h[öÖ]rtest|drogen|alkohol|blut|schwanger|behinder|reha\y|\yG\s?\d{2}\y|\yAU\y'
      or coalesce(k.n, '') !~* 'schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|bef[äÄ]hig|qualifikation|f[üÜ]hrer|zertifikat|ausweis|einweisung|pr[üÜ]fung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\y|aufenthalt|erlaubnis|reisepass|\ypass\y|visum|visa\y|f[üÜ]hrungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\ypsa\y'
)
select (select count(*) from k) as nachweis_ketten,
       count(*) filter (where mit_name) as mit_medizinischem_namen,
       count(*) filter (where mit_name and person <> '') as davon_mit_person,
       count(*) filter (where mit_name and lebt) as davon_nicht_abgebrochen,
       count(*) filter (where alte_kennung) as mit_alter_kennung,
       (select count(*) from public.app_state a where a.key in ('state:koordination', 'state:notifv2')
           and exists (select 1 from m where m.alte_kennung and position(m.id in a.value) > 0)) as zeilen_aufgaben_glocken,
       (select count(*) from public.app_state a where a.key like '%eventlog%'
           and exists (select 1 from m where m.alte_kennung and position(m.id in a.value) > 0)) as zeilen_verlauf,
       (select coalesce(c.value ->> 'smart.vorschau_kette', 'aus') from public.app_config c where c.key = 'read_from') as schluessel_vorschau_kette
  from m;
rollback;
