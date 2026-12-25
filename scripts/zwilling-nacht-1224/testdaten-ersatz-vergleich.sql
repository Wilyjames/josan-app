-- ZWILLING-SMART-3 : par ordre d'essai, l'attendu, le serveur, l'app. Lecture seule ; aucun nom. « app » : wartet = aucun bureau ouvert au TEST ne l'a pris.
-- L'app dit sa raison par une phrase : ausgefuehrt = eingesetzt, fehler = nicht geschrieben (la phrase est dans app_satz).
select split_part(a.schluessel, ':', 2)::int as nr, split_part(a.schluessel, ':', 3) as soll, case when p.urteil = 'eingesetzt' then 'eingesetzt' else p.grund end as server,
       case when p.urteil is null then 'ohne Urteil' when p.grund = 'zu_spaet' then 'zu spät' when (case when p.urteil = 'eingesetzt' then 'eingesetzt' else p.grund end) = split_part(a.schluessel, ':', 3) then 'wie erwartet' else 'ANDERS' end as server_soll,
       a.status as app, case when a.status in ('einspruch_frist', 'faellig') then 'wartet' when p.urteil is null then null when (p.urteil = 'eingesetzt') = (a.status in ('ausgefuehrt', 'rueckgaengig')) then 'gleich' else 'ANDERS' end as app_server,
       a.ergebnis ->> 'text' as app_satz, p.lese_ms, p.rechen_ms
  from public.zwilling_auftraege a left join public.zwilling_ersatz_probe p on p.auftrag_id = a.id where a.schluessel like 'smart3-probe:%' order by 1;
