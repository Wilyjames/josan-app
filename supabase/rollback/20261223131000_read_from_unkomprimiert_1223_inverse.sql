-- INVERSE de 20261223131000_read_from_unkomprimiert_1223 : la colonne est de nouveau compressée, dès la prochaine écriture de clé.
do $$
begin
  perform set_config('lock_timeout', '2s', true);
  alter table public.app_config alter column value set storage extended;
end $$;
