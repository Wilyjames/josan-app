-- =============================================================================
-- INVERSE de 20261221_draehte_ja_23.sql (C2-SQL-EING P2, 21.12.2026). Le même chemin : tagesbericht_draht_entscheiden
-- (geste « zurücknehmen » de l'écran : 'offen'), sous le même compte Leitung (c2.draehte_gf, sinon le premier actif).
-- Seulement les Drähte de la trace app_config « pose:c2_draehte_ja_1221 » dont la ligne est ENCORE celle posée (« ja », même
-- version) : une décision prise depuis par la GF reste. Stufe rendue : celle d'avant (ligne « offen » d'avant), sinon 0.
-- Aucune ligne effacée (la table ne s'efface jamais) : un Draht sans ligne avant reste avec une ligne « offen ».
-- La trace reçoit « zurueck » (date) ; rejouable : un Draht déjà rendu n'est pas réécrit.
-- =============================================================================
do $draehte_inv$
declare
  v_spur jsonb := (select c.value from public.app_config c where c.key = 'pose:c2_draehte_ja_1221');
  v_claims text := current_setting('request.jwt.claims', true);
  v_gf uuid;
  v_alt public.tagesbericht_draht_entscheidungen;
  v_id text;
  v_e jsonb;
  v_zurueck text[] := '{}';
begin
  if v_spur is null or v_spur ? 'zurueck' then
    raise notice 'draehte_ja_23 inverse : rien à rendre';
    return;
  end if;
  v_gf := nullif(current_setting('c2.draehte_gf', true), '')::uuid;
  if v_gf is null then
    select p.id into v_gf from public.profiles p
     where coalesce(p.aktiv, true) and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
     order by p.id limit 1;
  end if;
  if v_gf is null then raise exception 'draehte_ja_23 inverse : kein aktives Leitungskonto' using errcode = '42501'; end if;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_gf, 'role', 'authenticated')::text, true);
  for v_id, v_e in select * from jsonb_each(v_spur) order by 1 loop
    select * into v_alt from public.tagesbericht_draht_entscheidungen d where d.draht_id = v_id;
    continue when not found or v_alt.entscheidung <> 'ja' or v_alt.version <> (v_e ->> 'version')::int;
    perform public.tagesbericht_draht_entscheiden(v_id, 'offen', coalesce((v_e -> 'vorher' ->> 'stufe')::int, 0), v_alt.version);
    v_zurueck := v_zurueck || v_id;
  end loop;
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  update public.app_config set value = value || jsonb_build_object('zurueck', now()), geaendert_am = now()
   where key = 'pose:c2_draehte_ja_1221';
  raise notice 'draehte_ja_23 inverse : zurück %', v_zurueck;
end;
$draehte_inv$;
