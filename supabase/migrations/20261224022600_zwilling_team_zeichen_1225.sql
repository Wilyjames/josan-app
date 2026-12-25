-- =============================================================================
-- 20261224022600 · JUMEAU-2 (ordre du Chef du 25.12.2026, 17:18 : « intégrer Team dans le Zwilling ») — UN VRAI MESSAGE SE VOIT AU BÂTIMENT DE SON SERVICE, JAMAIS SON TEXTE.
-- La ville demande : quels messages et quelles Anforderungen sont partis, de quel service vers qui, quand, et quand ils ont été lus ou répondus. Elle reçoit CELA et rien d'autre :
--   · aucun texte, aucun titre, aucun nom de groupe, aucun détail d'une Anforderung ;
--   · « faden » (le fil à ouvrir) seulement à qui y participe ; les autres voient le signe, pas le chemin ;
--   · un message retiré n'y est plus. Un service sans compte connu n'est pas deviné : la ligne manque.
-- « Gruppe der Disposition » et « Alle » ont déjà leur porte (dispo_gruppe_lesen, team_alle_lesen) ; les tâches et les Leistungsnachweise aussi.
-- LECTURE SEULE. Les comptes actifs de la Disposition ; un Mitarbeiter ou un Testkonto : 42501.
-- CLÉ : read_from["zwilling:team_1225"] = "an" (absente : null). Contrôle : select public.zwilling_team_zeichen_lesen(); → null sans la clé.
-- INVERSE : supabase/rollback/20261224022600_zwilling_team_zeichen_1225_inverse.sql · BANC : src/__tests__/team-t2k/zwilling-team-1225-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_team_zeit(p_t text)
returns timestamptz language plpgsql immutable set search_path = '' as $$
begin
  if p_t is null or p_t !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:?\d{2})$' then return null; end if;   -- sans fuseau : l'heure ne serait pas sûre
  return p_t::timestamptz;
exception when others then return null;
end $$;
revoke all on function public.zwilling_team_zeit(text) from public, anon, authenticated;

create or replace function public.zwilling_team_zeichen_lesen(p_seit timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich    uuid := auth.uid();
  v_mail text;
  v_seit timestamptz := greatest(coalesce(p_seit, now() - interval '14 days'), now() - interval '14 days');
  v_l    jsonb := '[]'::jsonb;
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public.zwilling_blockaden_schalter('zwilling:team_1225') then return null; end if;
  select lower(btrim(coalesce(p.email, ''))) into v_mail from public.profiles p where p.id = ich;
  begin
    select a.value::jsonb into v_l from public.app_state a where a.key = 'state:dispomsgs' and btrim(coalesce(a.value, '')) <> '';
  exception when others then raise exception 'state:dispomsgs : nicht lesbar' using errcode = '22023';   -- illisible n'est pas « rien »
  end;
  if v_l is null then v_l := '[]'::jsonb; elsif jsonb_typeof(v_l) <> 'array' then raise exception 'state:dispomsgs : keine Liste' using errcode = '22023'; end if;
  return coalesce((select jsonb_agg(z.o order by z.am, z.o ->> 'id') from (
    -- ① d'une personne du bureau à une autre
    select public.zwilling_team_zeit(m.v ->> 'ts') am, jsonb_build_object(
        'id', m.v ->> 'id', 'art', case when m.v ->> 'art' = 'aufgabe' then 'aufgabe' else 'nachricht' end, 'am', public.zwilling_team_zeit(m.v ->> 'ts'), 'von', vp.drole,
        'an', an.l, 'faden', case when vp.id = ich then case when an.n = 1 then 'dm:' || an.mail end when public._dispo_nachricht_beteiligt(m.v, ich, v_mail, 'an') then 'dm:' || lower(btrim(vp.email)) end) o
      from jsonb_array_elements(v_l) m(v)
      join lateral (select p.id, p.email, p.drole from public.profiles p
                     where p.id::text = m.v ->> 'fromId' or (coalesce(m.v ->> 'fromId', '') = '' and lower(btrim(p.email)) = lower(btrim(m.v ->> 'from'))) limit 1) vp on coalesce(vp.drole, '') <> ''
      join lateral (select jsonb_agg(jsonb_build_object('d', p.drole, 'g', public.zwilling_team_zeit(coalesce(m.v #>> array['gelesenAm', lower(btrim(p.email))], m.v #>> array['gelesenAm', p.id::text])),
                             'gelesen', exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(m.v -> 'readBy') = 'array' then m.v -> 'readBy' else '[]'::jsonb end) r where lower(btrim(r)) in (lower(btrim(p.email)), p.id::text))) order by p.drole, p.id) l,
                           count(*) n, min(lower(btrim(p.email))) mail
                      from public.profiles p where p.id <> vp.id and coalesce(p.drole, '') <> '' and p.role = 'disposition' and public._dispo_nachricht_beteiligt(m.v, p.id, lower(btrim(coalesce(p.email, ''))), 'an')) an on an.n > 0
     where jsonb_typeof(m.v) = 'object' and coalesce(m.v ->> 'id', '') <> '' and coalesce(m.v ->> 'zurueckgezogen', m.v ->> 'geloescht', '') in ('', 'false')
       and public.zwilling_team_zeit(m.v ->> 'ts') >= v_seit
    union all
    -- ② dans un groupe du Team : vers chaque service qui y est
    select n.am, jsonb_build_object('id', n.id, 'art', 'gruppe', 'am', n.am, 'von', p.drole, 'an', an.l, 'faden', case when public.team_gruppe_mitglied(n.gruppe, ich) then 'g:' || n.gruppe::text end)
      from public.team_gruppen_nachrichten n
      join public.profiles p on p.id = n.von and p.role = 'disposition' and coalesce(p.drole, '') <> ''
      join lateral (select jsonb_agg(jsonb_build_object('d', x.drole, 'g', null, 'gelesen', null) order by x.drole) l, count(*) c
                      from (select distinct q.drole from public.team_gruppen_mitglieder mi join public.profiles q on q.id = mi.profil
                             where mi.gruppe = n.gruppe and mi.ausgetreten_am is null and mi.profil <> n.von and q.role = 'disposition' and coalesce(q.drole, '') <> '') x) an on an.c > 0
     where n.zurueckgezogen is null and n.am >= v_seit
    union all
    -- ③ une Anforderung du bureau à un Mitarbeiter, et sa réponse
    select a.erstellt_am, jsonb_build_object('id', a.id || ':' || e.profil::text, 'art', 'anforderung', 'am', a.erstellt_am, 'von', p.drole,
             'an', jsonb_build_array(jsonb_build_object('ma', q.mitarbeiter_id, 'g', e.beantwortet_am, 'gelesen', e.status = 'erledigt')), 'typ', a.typ, 'faden', 'anf:' || a.id)
      from public.team_anforderung a
      join public.team_anforderung_empfaenger e on e.anforderung_id = a.id
      join public.profiles p on p.id = a.von and coalesce(p.drole, '') <> ''
      join public.profiles q on q.id = e.profil and coalesce(q.mitarbeiter_id, '') <> ''
     where a.zurueckgezogen_am is null and a.erstellt_am >= v_seit
  ) z where z.am is not null), '[]'::jsonb);
end $$;
revoke all on function public.zwilling_team_zeichen_lesen(timestamptz) from public, anon;
grant execute on function public.zwilling_team_zeichen_lesen(timestamptz) to authenticated;
comment on function public.zwilling_team_zeichen_lesen(timestamptz) is 'JUMEAU-2 (25.12.2026) : pour la ville, qui a écrit à quel service et quand ce fut lu, jamais le texte. Clé zwilling:team_1225, AUS : null.';
