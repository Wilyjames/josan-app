-- stubs d'essai : fonctions team_* existantes en prod, ouvertes comme avant 203100
create function public.team_anforderung_titel(text) returns text language sql as $$ select $1 $$;
create function public.team_anforderung_fluss(text) returns text language sql as $$ select $1 $$;
create function public.team_frist_text(timestamptz) returns text language sql as $$ select '' $$;
create function public.team_faelligkeit(timestamptz, timestamptz) returns text language sql as $$ select '' $$;
grant execute on function public.team_anforderung_titel(text), public.team_anforderung_fluss(text), public.team_frist_text(timestamptz), public.team_faelligkeit(timestamptz, timestamptz) to public, anon;
