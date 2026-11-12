-- 07.11.2026 · coordinateur A — Notschalter des rappels MA serveur (D4) RALLUMÉ.
-- Décision le propriétaire 07.11 ~06:50Z : « oui rallumer ». Posé APRÈS les migrations mae
-- 20261106120600 / 20261106150200 (posées sous « aus ») et leur relecture.
-- Idempotent ; ne touche aucune autre clé de read_from ; aucun DELETE.
do $$
declare n int;
begin
  update public.app_config
     set value = coalesce(value::jsonb, '{}'::jsonb) || '{"bestaetigung:erinnerung_server":"an"}'::jsonb
   where key = 'read_from';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'read_from introuvable (% lignes) : rien posé', n; end if;
  if (select value::jsonb ->> 'bestaetigung:erinnerung_server' from public.app_config where key = 'read_from') is distinct from 'an' then
    raise exception 'relecture : le Notschalter ne lit pas « an »';
  end if;
end $$;
