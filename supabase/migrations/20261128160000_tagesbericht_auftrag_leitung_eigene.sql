-- =============================================================================
-- 20261128160000 · TAGESBERICHT — G1 : la Leitung qui PORTE elle-même une fonction (audit lot G, 28.11.2026).
-- Remplace SEULEMENT public.tagesbericht_auftraege_lesen(date) (create or replace) : corps de 20261125260000
-- MOT POUR MOT, sauf la branche « leitung », où chaque Auftrag reçoit en plus :
--   · `als` = le rôle de la règle ⑥ (tagesbericht_auftrag_sicht : haupt | vertretung) quand CE compte le voit lui-même
--     ce jour-là — sinon null, comme hier ;
--   · dans `empfang` (complet, comme hier), `von_mir` = la quittance est celle de ce compte.
-- LE DÉFAUT (reproduit en PGlite, banc auftrag-leitung-eigene-pglite) : un Administrator (sonder.vollzugriff = leitung)
-- qui porte une fonction écrit son Tagesbericht ; le bloc « Aufträge — an deine Funktionen » de Mein Tagesbericht lit
-- tagesbericht_auftraege_lesen, qui rend à la leitung TOUS les Aufträge (als null) : il y voyait les Aufträge de toutes
-- les fonctions, chacun avec « Übernehmen », qui refusait (42501) pour tout ce qui n'est pas à lui. Le client
-- (AuftraegeBlock) ne garde désormais que les Aufträge où `als` est posé — pour un compte bureau : tous, comme hier.
-- L'onglet « Aufträge » de la leitung (AuftraegeLeitung) ne lit pas `als` : inchangé.
-- Aucune table, aucune donnée, aucun droit touchés ; mêmes droits (revoke / grant) que 20261125260000.
-- GARDE : sans G1 (20261125260000 : tagesbericht_auftrag_sicht) la migration ne pose RIEN (les mondes de banc qui
--   tiennent G1 hors d'eux restent tels quels) ; avec G1, la fonction est remplacée.
-- ROLLBACK : reposer le corps de tagesbericht_auftraege_lesen de 20261125260000.
-- =============================================================================
do $do$
begin
  if to_regprocedure('public.tagesbericht_auftrag_sicht(uuid,date)') is null then
    return;
  end if;
  execute $sql$
create or replace function public.tagesbericht_auftraege_lesen(p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $f$
declare
  v_konto text := public.tagesbericht_auftrag_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  v_datum date := coalesce(p_datum, public.tagesbericht_heute());
begin
  if v_datum < v_heute - 60 or v_datum > v_heute + 7 then
    raise exception 'Datum ungültig (höchstens 60 Tage zurück, 7 Tage voraus)' using errcode = '22023';
  end if;
  if v_konto = 'leitung' then
    return jsonb_build_object(
      'datum', v_datum,
      'quittung_stunden', public.tagesbericht_auftrag_quittung_stunden(),
      'auftraege', coalesce((select jsonb_agg(x.j || jsonb_build_object('als', s.als,
                                     'empfang', case when x.j -> 'empfang' = 'null'::jsonb then 'null'::jsonb
                                                     else (x.j -> 'empfang') || jsonb_build_object('von_mir', (x.j -> 'empfang' ->> 'profil_id') = ich::text) end)
                                     order by a.erstellt_am, a.id)
                               from public.tagesbericht_auftraege a
                               cross join lateral (select public.tagesbericht_auftrag_json(a.id, null, ich) j) x
                               left join public.tagesbericht_auftrag_sicht(ich, v_datum) s on s.auftrag_id = a.id
                              where (a.erstellt_am at time zone 'Europe/Berlin')::date between v_datum - 60 and v_datum), '[]'::jsonb),
      'abteilungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'rolle', x.rolle) order by x.funktion_id)
                                 from public.tagesbericht_funktion_abteilungen x where x.rolle is not null), '[]'::jsonb));
  end if;
  return jsonb_build_object(
    'datum', v_datum,
    'quittung_stunden', public.tagesbericht_auftrag_quittung_stunden(),
    'auftraege', coalesce((select jsonb_agg(public.tagesbericht_auftrag_json(s.auftrag_id, s.als, ich)
                                            order by a.erstellt_am, a.id)
                             from public.tagesbericht_auftrag_sicht(ich, v_datum) s
                             join public.tagesbericht_auftraege a on a.id = s.auftrag_id), '[]'::jsonb));
end;
$f$;
  $sql$;
  execute 'revoke execute on function public.tagesbericht_auftraege_lesen(date) from public, anon';
  execute 'grant execute on function public.tagesbericht_auftraege_lesen(date) to authenticated, service_role';
end
$do$;
