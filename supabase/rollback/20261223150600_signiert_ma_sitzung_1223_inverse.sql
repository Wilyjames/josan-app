-- Inverse de 20261223150600. Refuse tant que le rôle mitarbeiter porte une ligne : la garde des documents signés tomberait.
-- dokumente_ma_sitzung() reste (elle ne donne rien ; plus personne ne l'appelle).
do $greffe$
declare
  c_neu constant text := $a$not exists (select 1 from public.role_permissions rp where rp.rolle::text = any (public.aktuelle_rollen()))$a$;
  c_alt constant text := 'public.dokumente_ma_sitzung()';
  v_def text := pg_get_functiondef('public.dokumente_zeilen_setzen(text,jsonb)'::regprocedure);
begin
  if exists (select 1 from public.role_permissions where rolle = 'mitarbeiter') then
    raise exception 'Zuerst 20261223150700 zurücknehmen: Die Rolle mitarbeiter hat noch Rechte.' using errcode = 'P0001';
  end if;
  if strpos(v_def, c_alt) = 0 then return; end if;
  execute replace(v_def, c_alt, c_neu);
end
$greffe$;
