select (select count(*) from public.tagesbericht_netz_vorschlaege where erstellt_am > now() - interval '30 days') as vorschlaege,
       (select count(*) from public.netz_motor_vorgaenge where eroeffnet_am > now() - interval '30 days' or stand = 'offen') as vorgaenge,
       (select count(*) from public.netz_motor_aktionen where erstellt_am > now() - interval '30 days' or zustand in ('vorgeschlagen', 'wartet')) as aktionen,
       (select count(*) from public.netz_motor_stufen) as stufen, (select count(*) from public.netz_schutz_klassen) as klassen,
       (select count(*) from public.tagesbericht_ablaeufe where archiviert_am is null) as ablaeufe, (select count(*) from public.tagesbericht_funktionen where archiviert_am is null) as funktionen,
       (select count(*) from public.tagesbericht_zuordnungen) as zuordnungen, (select count(*) from public.netz_wort_memo_1221) as memo_mots,
       (select octet_length(value) from public.app_state where key = 'state:ketten') as ketten_octets, (select octet_length(value) from public.app_state where key = 'state:koordination') as koordination_octets;