-- =============================================================================
--  rollback-140300.sql — remet public.glocke_meldungen de 20261106140200
--  (anrufen-glocke, m6), lignes 414-450, mot pour mot (140200 ne répète pas
--  les droits : `create or replace` les garde).
--  C'EST le pas « glocke_meldungen de 20261106140200 » du retour arrière de
--  droits-fuites (082aefc7d, en-tête de 120500) : à jouer DANS ce retour, après
--  avoir défait 140300 (⑩ de 120500 rejoué). JAMAIS tant que 20261106120500
--  reste posé : ce fichier effacerait le masque médical ⑩.
--  Banc : src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js (ii).
-- =============================================================================
begin;

create or replace function public.glocke_meldungen(p_typen text[] default null)
returns table (
  id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text,
  ziel jsonb, deadline timestamptz, daten jsonb, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_buero boolean;   -- anrufen (B) : seul un profil de bureau (Dispo) lit le Melder
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.app_state_lesbar('state:notifv2') then
    return;
  end if;
  select coalesce(p.role <> 'mitarbeiter', false) into v_buero
    from public.profiles p where p.id = auth.uid() and p.aktiv;
  v_buero := coalesce(v_buero, false);
  return query
    select distinct on (n.quelle_id)
           n.id, n.quelle_id, n.an, n.typ, n.prioritaet::text, n.titel, n.text,
           n.ziel, n.deadline,
           case when v_buero then n.daten
                else nullif(n.daten - 'anrufen' - 'anrufen_ma', '{}'::jsonb) end,
           n.created_at
      from public.notifications n
     where n.quelle_id is not null
       and n.zurueckgezogen_am is null
       and n.typ <> 'push_probe'
       and (p_typen is null or n.typ = any (p_typen))
     order by n.quelle_id, n.created_at desc, n.id;
end;
$$;

commit;
