-- =============================================================================
-- SERVEUR RAPIDE (10.11.2026) · 110900 — TEAM : LE GROUPE DISPO NE RENVOIE PLUS
-- TOUT SON HISTORIQUE À CHAQUE LECTURE ; LE FIL D'UN GROUPE SANS SA PHOTO.
-- =============================================================================
-- ÉTAT : écrite, NON posée (ni staging ni prod). À la pose : staging d'abord.
--
-- CONSTAT :
--  · dispo_gruppe_lesen(p_seit) rend TOUT à chaque lecture (le client n'envoie
--    jamais p_seit) : tous les messages, et surtout tous les Vermerke — une ligne
--    par (message × membre). Le groupe est relu à chaque envoi, à chaque signal du
--    canal de présence, à chaque retour sur l'onglet et toutes les 60 s, et DEUX
--    fois quand il y a du neuf (lecture, « zugestellt », relecture).
--    MESURÉ (PGlite, 300 messages, 38 membres, 11 400 Vermerke, 400 réactions) :
--    1,56 Mo par lecture, 95 ms.
--  · p_seit tel qu'il existe ne peut PAS servir de lecture incrémentale : il ne
--    filtre que sur n.ts — un message RETIRÉ (zurueckgezogen_am), MODIFIÉ
--    (bearbeitet_am, 20261109112200) ou coché « erledigt » après coup ne reviendrait
--    jamais. D'où une fonction NEUVE.
--  · team_gruppe_lesen(p_gruppe) porte la photo du groupe (data-URL, 20 à 35 ko)
--    à chaque ouverture de fil, alors que la liste (20261110111000) la tient déjà
--    par empreinte.
--
-- CE QUE ÇA POSE (deux fonctions NEUVES, deux index ; AUCUNE fonction existante
--  n'est modifiée — un client en cache continue d'appeler les anciennes) :
--  ① dispo_gruppe_seit_lesen(p_seit) :
--     · p_seit null  → dispo_gruppe_lesen(null) (la lecture complète, par appel),
--       la photo du groupe par empreinte ('bild_v', comme 20261110111000), + 'stand'
--       (l'heure du serveur, à renvoyer la fois suivante) et 'teil' = false ;
--     · p_seit donné → le CADRE de dispo_gruppe_lesen (réactions, membres, groupe,
--       stumm — par appel, donc identique par construction) et seulement :
--         – les messages créés, retirés, modifiés, ou cochés « erledigt » par moi,
--           depuis p_seit (même objet que la lecture complète) ;
--         – les Vermerke posés ou lus depuis p_seit ;
--       + 'stand' et 'teil' = true. Le client fusionne par id (message) et par
--       (message, profil) (Vermerk).
--     · MARGE : le serveur recule p_seit de 2 minutes — une écriture dont la
--       transaction a commencé avant la lecture précédente et fini après n'est
--       pas perdue ; relire deux fois la même ligne est sans effet (fusion par clé).
--     · rien ne se supprime dans ces tables (un message se RETIRE, un Vermerk ne
--       s'efface pas) ; les réactions, qui se retirent, viennent toujours entières.
--  ② team_gruppe_schlank_lesen(p_gruppe) = team_gruppe_lesen(p_gruppe), 'bild_v'
--     (md5, null sans photo) À LA PLACE de 'bild' — même modèle que 20261110111000 ;
--     la photo se lit par team_bilder_lesen, une fois par empreinte.
--  ①② ne dépendent PAS de l'ordre de pose avec 20261110111000 : tant que
--     team_bilder_lesen n'existe pas, elles rendent 'bild' comme l'origine (le client
--     accepte les deux formes) ; aucune n'appelle une fonction de 111000.
--  ③ deux index sur dispo_gruppe_vermerke pour ①.
--
-- DROITS — rien de retiré, rien d'ajouté :
--  · ① : la porte de dispo_gruppe_lesen (session + dispo_gruppe_mitglied), null pour
--    un non-membre comme elle ; les messages retirés sans leur contenu, comme elle ;
--    « erledigt » : le mien seulement, comme elle.
--  · ② APPELLE team_gruppe_lesen : même refus 42501 pour un non-membre.
--  · security definer, search_path = '', grants authenticated + service_role (ni
--    public ni anon) — comme les lectures d'origine.
--
-- INDEX (create index if not exists, non CONCURRENTLY : verrou SHARE le temps de
--  la construction) — public.dispo_gruppe_vermerke : staging 0 ligne (10.11) ; en
--  prod une ligne par (message × membre), quelques milliers au plus aujourd'hui :
--  construction en millisecondes.
--
-- MESURE (PGlite, même jeu ; indicative, PAS un temps de prod) : lecture complète
--  1,56 Mo / 95 ms → part « depuis » 32 ko / 14 ms (réactions + membres + ce qui a
--  changé) ; fil d'un groupe Team de 300 messages : 124 ko → 96 ko.
-- NE FAIT PAS : aucune table, colonne ou donnée touchée ; aucun DROP, DELETE,
--  TRUNCATE ; aucun trigger ; aucune policy.
-- ORDRE : le client (chat/gruppeSeit.js, chat/bilderSchlank.js) est posé AVANT ;
--  sans cette migration (PGRST202 / 42883) il lit comme avant.
-- ROLLBACK : rien côté données ; les fonctions et index peuvent rester.
-- Bancs : src/__tests__/serveur-rapide-1011/team-lesen-seit-pglite.test.js et
--  src/modules/chat/__tests__/gruppeSeit.test.js.
-- Rejouable.
-- =============================================================================

-- ------------------------------------------------------------
-- ③ les Vermerke « depuis » : par date de pose, par date de lecture.
-- ------------------------------------------------------------
create index if not exists dispo_gruppe_vermerke_zugestellt_idx
  on public.dispo_gruppe_vermerke (zugestellt_am);
create index if not exists dispo_gruppe_vermerke_gelesen_idx
  on public.dispo_gruppe_vermerke (gelesen_am) where gelesen_am is not null;

-- ------------------------------------------------------------
-- ① le groupe Dispo, depuis p_seit.
-- ------------------------------------------------------------
create or replace function public.dispo_gruppe_seit_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich     uuid := auth.uid();
  v_jetzt timestamptz := now();
  v_ab    timestamptz;
  r       jsonb;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  -- la lecture d'origine : entière sans p_seit ; sinon son CADRE seul (réactions, membres, groupe, stumm —
  -- aucun message ni Vermerk n'est « après l'infini »). null pour un non-membre, comme elle.
  r := public.dispo_gruppe_lesen(case when p_seit is null then null else 'infinity'::timestamptz end);
  if r is null then return null; end if;
  -- la photo par empreinte (comme 20261110111000) — seulement si la lecture groupée des photos est posée
  if jsonb_typeof(r -> 'gruppe') = 'object'
     and exists (select 1 from pg_catalog.pg_proc p join pg_catalog.pg_namespace ns on ns.oid = p.pronamespace
                 where ns.nspname = 'public' and p.proname = 'team_bilder_lesen') then
    r := jsonb_set(r, '{gruppe}', ((r -> 'gruppe') - 'bild') || jsonb_build_object('bild_v', md5(r -> 'gruppe' ->> 'bild')));
  end if;
  if p_seit is null then
    return r || jsonb_build_object('stand', v_jetzt, 'teil', false);
  end if;
  v_ab := p_seit - interval '2 minutes';
  return r || jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts,
        'inhalt', case when n.zurueckgezogen_am is null then n.inhalt end,
        'zurueckgezogen_am', n.zurueckgezogen_am)
        || case when n.zurueckgezogen_am is null and n.inhalt ->> 'art' = 'erinnerung'
                then jsonb_build_object('erledigt', exists (select 1 from public.dispo_gruppe_erledigt e
                                                             where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
        order by n.ts)
      from public.dispo_gruppe_nachrichten n
     where n.ts > v_ab or n.zurueckgezogen_am > v_ab or n.bearbeitet_am > v_ab
        or n.id in (select e.nachricht_id from public.dispo_gruppe_erledigt e
                     where e.profil = ich and e.erledigt_am > v_ab)), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
     where v.zugestellt_am > v_ab or v.gelesen_am > v_ab), '[]'::jsonb),
    'stand', v_jetzt, 'teil', true);
end $$;
revoke all    on function public.dispo_gruppe_seit_lesen(timestamptz) from public, anon;
grant execute on function public.dispo_gruppe_seit_lesen(timestamptz) to authenticated, service_role;
comment on function public.dispo_gruppe_seit_lesen(timestamptz) is
  'SERVEUR RAPIDE (10.11.2026) : le groupe Dispo depuis p_seit — messages créés / retirés / modifiés / cochés et Vermerke posés / lus depuis (marge 2 min), cadre de dispo_gruppe_lesen, photo par empreinte ; p_seit null = lecture complète. Rend ''stand'' (heure serveur à renvoyer). Mêmes portes que dispo_gruppe_lesen.';

-- ------------------------------------------------------------
-- ② le fil d'un groupe Team, sans la photo.
-- ------------------------------------------------------------
create or replace function public.team_gruppe_schlank_lesen(p_gruppe uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb := public.team_gruppe_lesen(p_gruppe);   -- 42501 pour un non-membre, comme l'origine
begin
  if r is null or jsonb_typeof(r) is distinct from 'object' then return r; end if;
  -- sans la lecture groupée des photos (20261110111000 pas encore posée) : la réponse d'origine, photo comprise
  if not exists (select 1 from pg_catalog.pg_proc p join pg_catalog.pg_namespace ns on ns.oid = p.pronamespace
                 where ns.nspname = 'public' and p.proname = 'team_bilder_lesen') then return r; end if;
  return (r - 'bild') || jsonb_build_object('bild_v', md5(r ->> 'bild'));
end $$;
revoke all    on function public.team_gruppe_schlank_lesen(uuid) from public, anon;
grant execute on function public.team_gruppe_schlank_lesen(uuid) to authenticated, service_role;
comment on function public.team_gruppe_schlank_lesen(uuid) is
  'SERVEUR RAPIDE (10.11.2026) : team_gruppe_lesen sans la photo — ''bild_v'' (md5, null sans photo) à la place de ''bild'' ; la photo se lit par team_bilder_lesen. Mêmes portes (appelle l''origine).';
