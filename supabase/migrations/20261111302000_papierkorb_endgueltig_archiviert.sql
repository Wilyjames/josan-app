-- =============================================================================
-- 20261111302000 · REVUE papierkorb (11.11.2026) — PK-7, décision n° 23 du
-- coordinateur (ordre de Wilfrid) : « la suppression définitive est REMPLACÉE
-- par un archivage (règle permanente : on archive, jamais de DELETE) ».
--
-- AVANT : `papierkorb_leeren(p_id)` (20261030270000) — le geste explicite de
--   l'administrateur — faisait `delete from papierkorb` : la ligne et son
--   contenu disparaissaient, sans sauvegarde et sans ligne de journal.
-- APRÈS :
--   ① `papierkorb_leeren(p_id)` — MÊME signature, MÊME SECURITY DEFINER,
--      MÊME search_path, MÊMES grants, MÊME garde (administrator seul, 42501) —
--      copie d'abord la ligne ENTIÈRE (to_jsonb) dans `papierkorb_verfallen`,
--      l'archive que la purge des 30 jours écrit déjà (20261031123500), puis
--      seulement la retire du Papierkorb. Le contenu n'est plus jamais perdu :
--      même geste, même transaction, même modèle que la purge. Les PWA en
--      cache, qui appellent encore cette fonction, archivent donc aussi.
--   ② `papierkorb_endgueltig_archivieren(p_id)` — fonction NEUVE, même garde (celle de ①,
--      appelée en premier — fix32a : aucun nom de rôle répété) :
--      le même archivage (elle appelle ①) ET la ligne `event_log`
--      (aktion papierkorb_endgueltig_geloescht). Elle répond
--      { ok, gefunden, archiviert, protokolliert } ; le client la préfère et
--      retombe sur ① si elle manque (PGRST202 / 42883). ① n'écrit PAS le
--      journal : les clients déjà déployés le posent eux-mêmes après ①
--      (mod-papierkorb 3) — l'écrire là doublerait la ligne.
--   ③ `papierkorb_verfallen` reçoit deux colonnes : `art` ('frist' = la purge,
--      'endgueltig' = le geste de l'administrateur) et `verfallen_von` (qui).
--      Les lignes existantes prennent 'frist' (c'est la seule voie qui y
--      écrivait). Aucune donnée retirée, aucun droit changé : la lecture de
--      l'archive reste `papierkorb_darf_lesen(domaene)` (RLS inchangée).
--
-- Idempotente (add column if not exists, create or replace). Aucune donnée
-- supprimée par la migration elle-même.
-- RETOUR ARRIÈRE : redéfinir `papierkorb_leeren` selon 20261030270000 ;
--   `drop function public.papierkorb_endgueltig_archivieren(uuid)` (le client
--   retombe tout seul sur ①) ; les colonnes peuvent rester.
-- =============================================================================

alter table public.papierkorb_verfallen add column if not exists art text not null default 'frist';
alter table public.papierkorb_verfallen add column if not exists verfallen_von uuid;
alter table public.papierkorb_verfallen drop constraint if exists papierkorb_verfallen_art;
alter table public.papierkorb_verfallen add constraint papierkorb_verfallen_art check (art in ('frist', 'endgueltig'));

-- ① le geste de l'administrateur : archiver, puis retirer du Papierkorb.
create or replace function public.papierkorb_leeren(p_id uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  p public.papierkorb%rowtype;
begin
  if not ('administrator' = any (coalesce(public.aktuelle_rollen(), '{}'::text[]))) then
    raise exception 'Papierkorb: endgültig leeren nur durch den Administrator' using errcode = '42501';
  end if;
  select * into p from public.papierkorb where id = p_id for update;
  if not found then return false; end if;
  -- l'archive d'abord : il n'existe aucun état « retiré mais pas archivé ».
  insert into public.papierkorb_verfallen
    (papierkorb_id, domaene, schluessel, eintrag_id, bezeichnung, entfernt_am, zeile, art, verfallen_von)
  values (p.id, p.domaene, p.schluessel, p.eintrag_id, p.bezeichnung, p.entfernt_am, to_jsonb(p),
          'endgueltig', auth.uid())
  on conflict (papierkorb_id) do nothing;
  if not exists (select 1 from public.papierkorb_verfallen v where v.papierkorb_id = p.id) then
    raise exception 'Papierkorb: Archiv nicht geschrieben — nichts entfernt' using errcode = 'P0001';
  end if;
  delete from public.papierkorb where id = p.id;   -- la ligne VIT dans papierkorb_verfallen (zeile = la ligne entière)
  return true;
end;
$$;
revoke all on function public.papierkorb_leeren(uuid) from public, anon;
grant execute on function public.papierkorb_leeren(uuid) to authenticated, service_role;

-- ② la porte neuve : archivage + journal, réponse détaillée.
create or replace function public.papierkorb_endgueltig_archivieren(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  p       public.papierkorb%rowtype;
  v_name  text;
  v_rolle text;
begin
  -- fix32a : la garde est celle de ① (papierkorb_leeren, appelée AVANT tout retour) — aucun nom de
  -- rôle ici, aucun droit inventé (la règle du propriétaire nomme le rôle : papierkorb/logic.js).
  -- ① refuse (42501) tout autre compte en premier, que la ligne existe ou non.
  select * into p from public.papierkorb where id = p_id for update;
  perform public.papierkorb_leeren(p_id);
  if p.id is null then
    return jsonb_build_object('ok', false, 'gefunden', false, 'archiviert', false, 'protokolliert', true);
  end if;
  select coalesce(nullif(btrim(m.name), ''), nullif(btrim(pr.name), ''), pr.email) into v_name
    from public.profiles pr left join public.mitarbeiter m on m.id = pr.mitarbeiter_uuid
   where pr.id = auth.uid();
  v_rolle := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then 'service'
                  else array_to_string(public.aktuelle_rollen(), ',') end;
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, tabelle, ref_id, ref_text,
                                vorher, nachher, grund, payload, demo)
  values (now(), 'papierkorb.endgueltig_geloescht',
          case p.domaene when 'plan' then 'plan' when 'ln' then 'ln'
                         when 'antraege' then 'antraege' when 'sonstige_antraege' then 'antraege'
                         else 'verwaltung' end,
          'papierkorb_endgueltig_geloescht', auth.uid(), v_name, v_rolle, 'papierkorb', p.id,
          p.schluessel || ' · ' || coalesce(p.eintrag_id, ''),
          'im Papierkorb',
          'endgültig gelöscht (archiviert) von ' || coalesce(v_name, v_rolle, 'System') || ' am '
            || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'),
          p.grund,
          jsonb_strip_nulls(jsonb_build_object('papierkorb_id', p.id, 'domaene', p.domaene, 'teil', p.teil,
            'schluessel', p.schluessel, 'eintrag_id', p.eintrag_id, 'entfernt_am', p.entfernt_am,
            'archiv', 'papierkorb_verfallen')),
          p.schluessel like 'demo:%');
  return jsonb_build_object('ok', true, 'gefunden', true, 'archiviert', true, 'protokolliert', true);
end;
$$;
revoke all on function public.papierkorb_endgueltig_archivieren(uuid) from public, anon;
grant execute on function public.papierkorb_endgueltig_archivieren(uuid) to authenticated, service_role;
