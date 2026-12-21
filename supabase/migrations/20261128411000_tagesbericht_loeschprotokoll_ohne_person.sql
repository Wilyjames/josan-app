-- =============================================================================
-- 20261128411000 · TAGESBERICHT — LE JOURNAL D'EFFACEMENT NE GARDE AUCUN UUID DE PERSONNE (lot DSGVO2, 28.11.2026,
-- décision du coordinateur : on tient la promesse de 20261125110000 ①, « jamais un uuid de personne »).
-- CONSTAT : 20261128300000 ① (posée) écrit dans tagesbericht_loeschprotokoll.zahlen la clé `von` = l'uuid du compte qui
--   retire sa pièce jointe (Art. 17). La table, son commentaire et 110000 promettent des NOMBRES seulement, jamais un
--   uuid de personne. Prod au 28.11 : 0 ligne (mesuré en lecture seule) ; le geste doit pourtant être rejouable.
-- EXIGE 20261128300000 (la forme Art. 17 de tagesbericht_anhang_archivieren) : la garde ⓪ refuse la pose sans elle.
-- Aucune migration posée n'est réécrite.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUN DELETE ; AUCUN droit neuf ou retiré ; aucune clé lue ni touchée) :
--  ⓪ garde : la table tagesbericht_loeschprotokoll existe et tagesbericht_anhang_archivieren porte la forme de 300000
--    (son commentaire la nomme), sinon P0001 (rien n'est posé).
--  ① tagesbericht_anhang_archivieren(uuid) : le corps de PROD (pg_get_functiondef, 28.11, = 300000 ①) À L'IDENTIQUE,
--    sauf deux points :
--     · la trace n'écrit plus `von` : zahlen = { art, anhang_id, groesse, hochgeladen, datei_eingereiht } — quand
--       (am, stichtag), combien d'octets, quel genre ; jamais QUI, jamais le nom, le type, le chemin ni le jour ;
--     · le rejeu (double clic, réponse perdue) se reconnaît à la trace de CETTE pièce (art + anhang_id), puisque le
--       compte n'est plus écrit : la même réponse, rien de plus n'est écrit. Conséquence voulue : un autre compte qui
--       a la clé tagesbericht:anhang et connaît l'id d'une pièce DÉJÀ effacée reçoit la même réponse (rien n'est
--       écrit, rien n'est rendu qu'il ne sache : l'id) au lieu de 42501. Un id inconnu ou la pièce vivante d'un autre :
--       42501 comme avant. Mêmes droits (authenticated, service_role ; jamais anon), SECURITY DEFINER, search_path ''.
--  ② les traces déjà écrites perdent la clé `von` (UPDATE, jamais DELETE) : zahlen = zahlen - 'von', seulement les
--    lignes art = 'anhang_entfernt' qui la portent. Une seconde pose ne touche plus rien.
--  ③ les commentaires de la fonction et de la table disent la règle : aucune donnée personnelle, donc AUCUNE durée de
--    conservation n'est nécessaire (le journal reste « nie löschen »).
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK (jamais joué d'office) : supabase/rollback/20261128411000_tagesbericht_loeschprotokoll_ohne_person_inverse.sql
--   (le corps de 300000 ① et ses commentaires ; un `von` retiré ne revient pas — c'est l'objet).
-- Banc : src/modules/tagesbericht/__tests__/dsgvo2-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regclass('public.tagesbericht_loeschprotokoll') is null then
    raise exception '20261125110000_tagesbericht_aufbewahrung doit être posée avant 20261128411000 : le journal manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_anhang_archivieren(uuid)') is null
     or coalesce(obj_description(to_regprocedure('public.tagesbericht_anhang_archivieren(uuid)'), 'pg_proc'), '')
        not like '%Art. 17%' then
    raise exception '20261128300000_tagesbericht_anhang_loeschen doit être posée avant 20261128411000' using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
-- Retirer SA pièce jointe = l'effacer (Art. 17) : chemin dans la file, ligne effacée, trace SANS PERSONNE au journal.
create or replace function public.tagesbericht_anhang_archivieren(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  a public.tagesbericht_anhaenge;
  v_heute date := public.tagesbericht_heute();
  v_ein int;
begin
  select * into a from public.tagesbericht_anhaenge x where x.id = p_id for update;
  if not found then
    -- rejeu : la trace de CETTE pièce existe → la même réponse, rien écrit (le compte n'est plus écrit : 411000)
    if p_id is not null and exists (select 1 from public.tagesbericht_loeschprotokoll l
                                     where l.zahlen ->> 'art' = 'anhang_entfernt'
                                       and l.zahlen ->> 'anhang_id' = p_id::text) then
      return jsonb_build_object('id', p_id, 'archiviert', true, 'geloescht', true);
    end if;
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  if a.profil_id is distinct from auth.uid() then
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse)
  values ('tagesbericht-anhang', a.pfad, a.groesse)
  on conflict (bucket, pfad) do nothing;
  get diagnostics v_ein = row_count;
  delete from public.tagesbericht_anhaenge where id = a.id;
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (v_heute, v_heute, true, jsonb_build_object(
    'art', 'anhang_entfernt', 'anhang_id', a.id, 'groesse', a.groesse,
    'hochgeladen', a.hochgeladen_am is not null, 'datei_eingereiht', v_ein));
  return jsonb_build_object('id', a.id, 'archiviert', true, 'geloescht', true);
end;
$$;
comment on function public.tagesbericht_anhang_archivieren(uuid) is
  'Tagesbericht Anhänge (Art. 17, 20261128300000 ; ohne Person 20261128411000) : die eigene Datei entfernen = löschen. Pfad in tagesbericht_anhang_loeschauftraege (Entfernen über die Storage-API), Zeile gelöscht, Vermerk ohne Inhalt und ohne Person in tagesbericht_loeschprotokoll (wann, Bytes, Art ; nie wer, nie der Name). Nur die Person selbst. Wiederholung = dieselbe Antwort.';
revoke all on function public.tagesbericht_anhang_archivieren(uuid) from public, anon;
grant execute on function public.tagesbericht_anhang_archivieren(uuid) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
update public.tagesbericht_loeschprotokoll
   set zahlen = zahlen - 'von'
 where zahlen ->> 'art' = 'anhang_entfernt'
   and zahlen ? 'von';

-- ③ ---------------------------------------------------------------------------
comment on table public.tagesbericht_loeschprotokoll is
  'Tagesbericht A+ (DSGVO, Aufbewahrung Q5) : je Aufruf von tagesbericht_aufbewahrung_purgen eine Zeile — nur Zahlen je Tabelle (vorher, fällig, gelöscht, nachher) ; je entferntem Anhang (Art. 17) ein Vermerk ohne Inhalt : wann, Bytes, Art — nie eine Person, nie ein uuid einer Person (20261128411000). Ohne personenbezogene Daten ist keine Aufbewahrungsfrist nötig. Nur service_role. Nie löschen.';
