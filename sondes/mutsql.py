import sys, pathlib, glob
W = pathlib.Path(sys.argv[1]); m = sys.argv[2]
f = pathlib.Path(glob.glob(str(W / "supabase/migrations/20261106150200_*.sql"))[0])
M = {
 "S1": ("from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a where a.gueltig", "from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a"),
 "S2": ("          or (p_freigaben is not null\n              and not", "          or (true\n              and not"),
 "S3": ("     or not public.app_state_lese_recht('plan.select') then", "     then"),
 "S4": ("       and (a.v -> 'deletedAt' is null or a.v -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '\"\"'::jsonb, '0'::jsonb))\n", ""),
 "S5": ("select 1 from abw a where a.aid = '' and a.nk <> ''", "select 1 from abw a where a.nk <> ''"),
 "S6": ("revoke all on function public.bestaetigung_erinnerungen_woche(text) from public, anon;", "grant execute on function public.bestaetigung_erinnerungen_woche(text) to anon;"),
}
a, b = M[m]; s = f.read_text(); assert s.count(a) == 1, (m, s.count(a)); f.write_text(s.replace(a, b)); print("applied", m)
