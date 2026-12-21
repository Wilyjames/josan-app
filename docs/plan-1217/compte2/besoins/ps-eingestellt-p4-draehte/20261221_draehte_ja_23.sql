-- =============================================================================
-- C2-SQL-EING P2 (21.12.2026) · LES 23 DRÄHTE OUVERTS → « ja » (Vorschlagen, Stufe 1), PAR LA RPC DE LA GESCHÄFTSFÜHRUNG.
-- Besoin : docs/plan-1217/compte2/besoins/ps-eingestellt-p4-draehte.md (C2-PS-EING paquet 4).
-- Drähte : S96–S112 (17), F22–F24 (3), R39–R41 (3). Aucun ne touche la paie (schutz « paie » : aucun ; « geld » : S100–S102, S112).
--
-- LE MÊME CHEMIN que l'écran « Verbindungen » (netzVorschlaege.js verbindungenRepository.entscheiden → verbindungArgs « ja ») :
--   chaque décision passe par public.tagesbericht_draht_entscheiden(id, 'ja', 1, version) — mêmes gardes (Leitung seule,
--   tagesbericht:ablauf AN, Stufe ≤ 1), même table (tagesbericht_draht_entscheidungen), même trace dans la ligne (version + 1,
--   geaendert_am, geaendert_von = le compte Leitung). AUCUNE écriture directe dans la table.
--   Le compte : celui nommé par la variable de session c2.draehte_gf (uuid), sinon le premier profil actif qui a
--   sonder.vollzugriff (= « leitung » pour tagesbericht_konto()), par id. Aucun nom dans ce fichier.
-- « OUVERT » = aucune ligne, ou entscheidung = 'offen'. Une ligne « nein » (refus de la GF) ou « ja » n'est PAS touchée.
-- REJOUABLE : un Draht déjà « ja » n'est pas réécrit. Atomique : une garde refusée (clés AUS, aucun compte Leitung) → exception,
--   RIEN n'est écrit.
-- TRACE POUR L'INVERSE : la ligne app_config « pose:c2_draehte_ja_1221 » = { <id>: { vorher: null | {stufe}, version } }
--   (l'état d'avant et la version posée ; aucun nom). Elle n'est jamais effacée (l'inverse y écrit « zurueck »).
-- INVERSE : 20261221_draehte_ja_23_inverse.sql (même dossier) — remet « offen » par la même RPC, seulement là où la ligne est
--   encore celle posée ici (même version, « ja ») ; une décision prise depuis par la GF reste.
-- BANC : src/__tests__/c2-sql-eing-1221/2-draehte-ja-pglite.test.js
-- =============================================================================
do $draehte$
declare
  v_ids constant text[] := array['S96','S97','S98','S99','S100','S101','S102','S103','S104','S105','S106','S107','S108','S109',
                                 'S110','S111','S112','F22','F23','F24','R39','R40','R41'];
  v_gf uuid;
  v_claims text := current_setting('request.jwt.claims', true);
  v_spur jsonb := coalesce((select c.value from public.app_config c where c.key = 'pose:c2_draehte_ja_1221'), '{}'::jsonb) - 'zurueck';
  v_alt public.tagesbericht_draht_entscheidungen;
  v_neu jsonb;
  v_id text;
  v_gesetzt text[] := '{}';
  v_gelassen text[] := '{}';
begin
  if to_regprocedure('public.tagesbericht_draht_entscheiden(text,text,integer,integer)') is null then
    raise exception 'draehte_ja_23 : tagesbericht_draht_entscheiden fehlt (20261128900200)';
  end if;
  v_gf := nullif(current_setting('c2.draehte_gf', true), '')::uuid;
  if v_gf is null then
    select p.id into v_gf from public.profiles p
     where coalesce(p.aktiv, true) and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
     order by p.id limit 1;
  end if;
  if v_gf is null then raise exception 'draehte_ja_23 : kein aktives Leitungskonto (sonder.vollzugriff)' using errcode = '42501'; end if;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_gf, 'role', 'authenticated')::text, true);

  foreach v_id in array v_ids loop
    select * into v_alt from public.tagesbericht_draht_entscheidungen d where d.draht_id = v_id;
    if found and v_alt.entscheidung <> 'offen' then
      v_gelassen := v_gelassen || v_id;
      continue;
    end if;
    v_neu := public.tagesbericht_draht_entscheiden(v_id, 'ja', 1, case when found then v_alt.version end);
    v_spur := v_spur || jsonb_build_object(v_id, jsonb_build_object(
      'vorher', case when v_alt.draht_id is null then null else jsonb_build_object('stufe', v_alt.stufe) end,
      'version', (v_neu ->> 'version')::int));
    v_gesetzt := v_gesetzt || v_id;
    v_alt := null;
  end loop;

  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  insert into public.app_config (key, value) values ('pose:c2_draehte_ja_1221', v_spur)
  on conflict (key) do update set value = excluded.value, geaendert_am = now();
  raise notice 'draehte_ja_23 : gesetzt % ; gelassen (nein/ja) %', v_gesetzt, v_gelassen;
end;
$draehte$;
