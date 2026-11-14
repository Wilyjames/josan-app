-- ============================================================
--  L5 · buero:alter_monat_sperre — DÉTAIL PRIVÉ (personnes, mois). NE JAMAIS COLLER SUR LE BUS NI DANS UN DÉPÔT.
--  Transaction READ ONLY.
-- ============================================================
begin transaction isolation level repeatable read read only;
select b.mitarbeiter_ref, to_char(b.datum, 'YYYY-MM') as monat, count(*) as lignes,
       bool_or(exists (select 1 from public.buero_monatsabschluss a where a.monat = to_char(b.datum, 'YYYY-MM') and a.status = 'geschlossen')) as mois_buero_clos,
       bool_or(exists (select 1 from public.lohn_freigaben f where f.monat = to_char(b.datum, 'YYYY-MM') and f.mitarbeiter_ref = b.mitarbeiter_ref and f.status = 'freigegeben')) as lohn_libere
  from public.buero_zeiten b
 where not b.geloescht
 group by 1, 2
having bool_or(exists (select 1 from public.buero_monatsabschluss a where a.monat = to_char(b.datum, 'YYYY-MM') and a.status = 'geschlossen'))
    or bool_or(exists (select 1 from public.lohn_freigaben f where f.monat = to_char(b.datum, 'YYYY-MM') and f.mitarbeiter_ref = b.mitarbeiter_ref and f.status = 'freigegeben'))
 order by 2, 1;
rollback;
