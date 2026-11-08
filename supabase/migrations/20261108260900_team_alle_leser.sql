-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp (A), point d :
-- le compte de lecteurs du fil « Alle Mitarbeiter » pour les coches (08.11.2026 ;
-- manque n° 4 de KOMM-DESIGN-4 ; plage 260500-260999).
-- =============================================================================
-- QUOI (rejouable) : team_alle_lesen — version 260800 + une clé `leser` sur MES
--  messages seulement = le nombre de lignes team_alle_gelesen de ce message,
--  l'auteur exclu. Jamais sur le message d'un autre ; jamais QUI a lu (la règle
--  de 202200 « wer was gelesen hat, sieht niemand » tient : un nombre, pas un nom).
--  Un lecteur sorti depuis compte encore : il a lu.
-- DÉCIDÉ (pas demandé) : le nombre seul, parce que la coche de la palette dit
--  « lu » / « lu par n », et qu'une liste de noms ouvrirait ce que 202200 ferme.
-- DROITS : inchangés (même porte team_alle_mitglied). Aucune table, aucun DELETE.
-- ROLLBACK : rejouer team_alle_lesen de 20261108260800.
-- Banc : src/__tests__/team-dispo-server-k7/alle-leser-pglite.test.js.
-- =============================================================================

-- team_alle_lesen — version 20261108260800 + LESER (le nombre de lecteurs de MES messages).
create or replace function public.team_alle_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  v_sd jsonb;
begin
  if ich is null or not public.team_alle_mitglied(ich) then return null; end if;
  -- 260800 : la fiche Stammdaten, lue une fois (une valeur illisible = pas de funktion, jamais une erreur).
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' then v_sd := jsonb_build_object('mitarbeiter', '[]'::jsonb); end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', n.id, 'ts', n.ts,
               'wer', public.dispo_anzeige_vorname(p.name, p.email),
               'seite', case when p.role::text = 'disposition' then 'dispo' else 'baustelle' end,
               'mein', n.von = ich,
               'text', case when n.zurueckgezogen_am is null then n.text end,
               'zurueckgezogen', n.zurueckgezogen_am is not null,
               'gelesen', n.von = ich or exists (select 1 from public.team_alle_gelesen g where g.nachricht_id = n.id and g.profil = ich))
             -- 260600 : une Nachricht garde ses clés ; l'Erinnerung et le Dringend en ajoutent.
             || case when n.art = 'erinnerung' then jsonb_build_object(
                  'art', n.art,
                  'frist', case when n.zurueckgezogen_am is null then to_char(n.frist, 'YYYY-MM-DD') end,
                  'erledigt', exists (select 1 from public.team_alle_erledigt e where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
             || case when n.dringend then jsonb_build_object('dringend', true) else '{}'::jsonb end
             -- 260800 (y6dp a) : le rôle de l'auteur — le libellé du drole (Dispo), la 1re funktion de la fiche (Baustelle).
             || case when p.role::text = 'disposition' and public.team_drole_label(p.drole) is not null
                       then jsonb_build_object('rolle', public.team_drole_label(p.drole))
                     when p.role::text = 'mitarbeiter' and f.funktion is not null
                       then jsonb_build_object('funktion', f.funktion)
                     else '{}'::jsonb end
             -- 260900 (y6dp d) : pour MES messages seulement, le NOMBRE de lecteurs (jamais qui).
             || case when n.von = ich then jsonb_build_object('leser',
                  (select count(*)::int from public.team_alle_gelesen g where g.nachricht_id = n.id and g.profil <> n.von))
                else '{}'::jsonb end
             order by n.ts)
        from public.team_alle_nachrichten n join public.profiles p on p.id = n.von
        left join lateral (
          select left(btrim(e -> 'funktionen' ->> 0), 40) as funktion
            from jsonb_array_elements(v_sd -> 'mitarbeiter') e
           where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'funktionen') = 'array'
             and jsonb_typeof(e -> 'funktionen' -> 0) = 'string' and btrim(e -> 'funktionen' ->> 0) <> ''
             and btrim(coalesce(e ->> 'id', '')) = nullif(btrim(coalesce(p.mitarbeiter_id, '')), '')
           limit 1) f on true
       where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'zaehler', jsonb_build_object(
      'dispo',     (select count(*) from public.profiles p where p.role::text = 'disposition' and public.team_alle_mitglied(p.id)),
      'baustelle', (select count(*) from public.profiles p where p.role::text = 'mitarbeiter' and public.team_alle_mitglied(p.id))));
end $$;
revoke all on function public.team_alle_lesen(timestamptz) from public, anon;
grant execute on function public.team_alle_lesen(timestamptz) to authenticated, service_role;

