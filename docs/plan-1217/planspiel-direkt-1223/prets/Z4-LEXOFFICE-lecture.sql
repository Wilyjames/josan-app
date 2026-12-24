-- Z4, 24.12.2026 : à jouer AVANT 20261224009000 (lecture seule, que des comptes). Attendu : libere_sans_personne = 0 et automatique = 0.
-- Une ligne « wartet » ou « fehler » sans personne ne partira plus après la pose : une personne la libère alors elle-même.
select 'libere_sans_personne' was, count(*)::int n from public.kraftstoff_lexoffice_belege where status in ('wartet', 'fehler') and freigegeben_von is null
union all select 'libere_par_une_personne', count(*)::int from public.kraftstoff_lexoffice_belege where status in ('wartet', 'fehler') and freigegeben_von is not null
union all select 'attend_une_personne', count(*)::int from public.kraftstoff_lexoffice_belege where status = 'wartet_freigabe'
union all select 'automatique', count(*)::int from public.geld_autopilot_verlauf where art = 'lexoffice_freigabe'
union all select 'annonces', count(*)::int from public.geld_lexoffice_hinweis;
