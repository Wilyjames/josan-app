-- =============================================================================
-- 20261128410000 · TAGESBERICHT — LA FILE D'EFFACEMENT DES PIÈCES JOINTES NE SE BLOQUE PLUS (lot DSGVO2, 28.11.2026,
-- décision du coordinateur).
-- CONSTAT : le processus supabase/functions/tagesbericht-anhang-loeschen (ni déployé ni planifié) lisait la file
--   tagesbericht_anhang_loeschauftraege (20261128150000 ①) par eingereiht_am, pfad. Une ligne dont le retrait échoue
--   sans cesse (ou dont le chemin est hors forme) reste — à raison — mais revient EN TÊTE à chaque passage : 25 échecs
--   permanents (la borne d'un passage) bloquent toute la file, plus rien derrière n'est jamais effacé (Art. 17 en panne).
-- EXIGE 20261128150000 (la file) : la garde ⓪ refuse la pose sans elle. Aucune migration posée n'est réécrite.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée hors les trois colonnes neuves à leur défaut ;
-- AUCUN DELETE ; AUCUN droit de table neuf ou retiré ; aucune clé lue ni touchée — la file ne se remplit que par une
-- suppression déjà décidée, comme avant) :
--  ⓪ garde : la file existe, sinon P0001 (rien n'est posé).
--  ① trois colonnes : versuche (échecs comptés, 0), letzter_versuch (dernier échec), beiseite_am (mise de côté).
--  ② tagesbericht_anhang_loeschauftraege_holen(p_menge int) → (bucket, pfad) : au plus p_menge (1..100, illisible =
--     25) lignes NON mises de côté, les jamais essayées d'abord, puis celles essayées le plus anciennement, puis par
--     eingereiht_am, pfad. Lecture seule.
--  ③ tagesbericht_anhang_loeschauftrag_fehlschlag(p_bucket text, p_pfad text) → { versuche, beiseite } : compte un
--     échec (versuche + 1, letzter_versuch = now()) ; au 10e, beiseite_am = now() : la ligne n'est plus servie, JAMAIS
--     effacée (le fichier n'est effacé qu'après un retrait réussi ; un fichier absent compte comme retiré — kern.js).
--     Ligne inconnue : { versuche: null, beiseite: false }, rien écrit.
--  ④ tagesbericht_anhang_loeschauftraege_stand() → { offen, beiseite } : des nombres, pour le journal du processus.
--  Droits : ②③④ SECURITY DEFINER, search_path '', EXECUTE à service_role SEUL (ni anon, ni authenticated, ni public).
-- Remettre en jeu une ligne mise de côté (acte de la coordination, jamais d'office) :
--   update public.tagesbericht_anhang_loeschauftraege set versuche = 0, letzter_versuch = null, beiseite_am = null
--    where beiseite_am is not null;
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK (jamais joué d'office) : supabase/rollback/20261128410000_tagesbericht_loeschauftraege_versuche_inverse.sql
--   (les trois fonctions tombent ; les colonnes restent, sans effet pour l'ancien processus).
-- Banc : src/modules/tagesbericht/__tests__/dsgvo2-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regclass('public.tagesbericht_anhang_loeschauftraege') is null then
    raise exception '20261128150000_tagesbericht_anhang_dsgvo doit être posée avant 20261128410000 : la file manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_anhang_loeschauftraege add column if not exists versuche int not null default 0;
alter table public.tagesbericht_anhang_loeschauftraege add column if not exists letzter_versuch timestamptz;
alter table public.tagesbericht_anhang_loeschauftraege add column if not exists beiseite_am timestamptz;
comment on column public.tagesbericht_anhang_loeschauftraege.versuche is
  'Gezählte Fehlschläge beim Entfernen (20261128410000). Nach 10 : beiseite_am.';
comment on column public.tagesbericht_anhang_loeschauftraege.letzter_versuch is
  'Zeitpunkt des letzten Fehlschlags (20261128410000) : nie versuchte Zeilen zuerst, dann die am längsten nicht versuchten.';
comment on column public.tagesbericht_anhang_loeschauftraege.beiseite_am is
  'Beiseitegelegt nach 10 Fehlschlägen (20261128410000) : nicht mehr ausgegeben, nie gelöscht ; im Protokoll gezählt.';

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_anhang_loeschauftraege_holen(p_menge int default 25)
returns table (bucket text, pfad text)
language sql
stable
security definer
set search_path = ''
as $$
  select a.bucket, a.pfad
    from public.tagesbericht_anhang_loeschauftraege a
   where a.beiseite_am is null
   order by a.letzter_versuch asc nulls first, a.eingereiht_am asc, a.pfad asc
   limit (case when p_menge is null or p_menge < 1 then 25 else least(p_menge, 100) end)
$$;
comment on function public.tagesbericht_anhang_loeschauftraege_holen(int) is
  'Tagesbericht Anhänge (20261128410000) : die nächsten Löschaufträge (höchstens p_menge, 1..100) — nie versuchte zuerst, dann die am längsten nicht versuchten ; beiseitegelegte nie. Nur service_role.';
revoke all on function public.tagesbericht_anhang_loeschauftraege_holen(int) from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_loeschauftraege_holen(int) to service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_anhang_loeschauftrag_fehlschlag(p_bucket text, p_pfad text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_versuche int;
  v_beiseite timestamptz;
begin
  update public.tagesbericht_anhang_loeschauftraege a
     set versuche = a.versuche + 1,
         letzter_versuch = now(),
         beiseite_am = case when a.beiseite_am is null and a.versuche + 1 >= 10 then now() else a.beiseite_am end
   where a.bucket = p_bucket and a.pfad = p_pfad
  returning a.versuche, a.beiseite_am into v_versuche, v_beiseite;
  if not found then
    return jsonb_build_object('versuche', null, 'beiseite', false);
  end if;
  return jsonb_build_object('versuche', v_versuche, 'beiseite', v_beiseite is not null);
end;
$$;
comment on function public.tagesbericht_anhang_loeschauftrag_fehlschlag(text, text) is
  'Tagesbericht Anhänge (20261128410000) : einen Fehlschlag zählen (versuche, letzter_versuch) ; nach 10 beiseitegelegt (beiseite_am), nie gelöscht. Nur service_role.';
revoke all on function public.tagesbericht_anhang_loeschauftrag_fehlschlag(text, text) from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_loeschauftrag_fehlschlag(text, text) to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_anhang_loeschauftraege_stand()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'offen', count(*) filter (where a.beiseite_am is null),
    'beiseite', count(*) filter (where a.beiseite_am is not null))
    from public.tagesbericht_anhang_loeschauftraege a
$$;
comment on function public.tagesbericht_anhang_loeschauftraege_stand() is
  'Tagesbericht Anhänge (20261128410000) : Zahlen der Warteschlange (offen, beiseite) für das Protokoll. Nur service_role.';
revoke all on function public.tagesbericht_anhang_loeschauftraege_stand() from public, anon, authenticated;
grant execute on function public.tagesbericht_anhang_loeschauftraege_stand() to service_role;
