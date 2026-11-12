-- 07.11.2026 · coordinateur A — Notschalter des rappels MA serveur (D4) AVANT la pose
-- des migrations mae 20261106120600 et 20261106150200 (train 24).
-- Décision A du 07.11 01:15Z : rappels serveur éteints jusqu'à décision de le propriétaire.
-- Idempotent ; ne touche aucune autre clé de read_from ; aucun DELETE.
do $$
declare n int;
begin
  update public.app_config
     set value = coalesce(value::jsonb, '{}'::jsonb) || '{"bestaetigung:erinnerung_server":"aus"}'::jsonb
   where key = 'read_from';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'read_from introuvable (% lignes) : rien posé', n; end if;
  if (select value::jsonb ->> 'bestaetigung:erinnerung_server' from public.app_config where key = 'read_from') is distinct from 'aus' then
    raise exception 'relecture : le Notschalter ne lit pas « aus »';
  end if;
end $$;
