-- =============================================================================
-- 20261218570000 · CORRECTIF B K1 (relecture du compte 2, lot F49, docs/plan-1217/audit/RELECTURE-POSE-N.md ; fenêtre DOSSIER,
-- 18.12.2026) — LA PERSONNE QUI A DÉCIDÉ NE PEUT PAS ÊTRE NOMMÉE SECONDE RESPONSABLE.
-- 20261218550000 (en-tête ②) : « le premier responsable (qui a stocké OU décidé le dossier) … le second est un compte du Büro,
-- AUTRE QUE LE PREMIER ». zwilling_entscheidung_zweiter_setzen ne comparait p_zweiter qu'à erstellt_von : le décideur
-- (entschieden_von) pouvait être nommé second — le dossier n'avait alors aucun second réel, et zwilling_entscheidungen_meine le
-- classait « erster » (nomination invisible, concept 17.1 L6).
-- CE QUE POSE CETTE MIGRATION : CREATE OR REPLACE de public.zwilling_entscheidung_zweiter_setzen = corps de 550000 À L'IDENTIQUE
-- + « ou p_zweiter = entschieden_von » dans le refus 22023. Mêmes droits. Aucune table, aucune clé (même clé
-- v2audit:k1_zweiter_1218), aucune lecture de paie.
-- INVERSE : supabase/rollback/20261218570000_v2_dossier_zweiter_entscheider_inverse.sql (corps de 550000 rendu).
-- =============================================================================

create or replace function public.zwilling_entscheidung_zweiter_setzen(p_id text, p_zweiter uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  z public.zwilling_entscheidung_zweite;
begin
  if not public.v2_dossier_zweiter_an() then raise exception 'Zweite verantwortliche Person ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if e.phase = 'verworfen' then raise exception 'Entscheidung ist verworfen' using errcode = '22023'; end if;
  if ich is distinct from e.erstellt_von and ich is distinct from e.entschieden_von and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur die verantwortliche Person oder die Leitung' using errcode = '42501';
  end if;
  if p_zweiter is null or cardinality(public.zwilling_konto_profile(p_zweiter)) = 0 then
    raise exception 'Zweite Person muss ein Büro-Konto sein' using errcode = '22023';
  end if;
  -- 570000 : « autre que le premier » = ni celui qui a STOCKÉ, ni celui qui a DÉCIDÉ (en-tête ② de 550000)
  if p_zweiter = e.erstellt_von or p_zweiter is not distinct from e.entschieden_von then
    raise exception 'Zweite Person muss eine andere Person sein' using errcode = '22023';
  end if;
  select * into z from public.zwilling_entscheidung_zweite where entscheidung_id = e.id for update;
  if found and z.zweiter = p_zweiter then return public.v2_dossier_zweite_zeile(z) || jsonb_build_object('neu', false); end if;
  if found then
    update public.zwilling_entscheidung_zweite set zweiter = p_zweiter, gesetzt_von = ich, gesetzt_am = now(),
      verlauf = verlauf || jsonb_build_array(jsonb_build_object('vorher', z.zweiter, 'nachher', p_zweiter, 'wer', ich, 'zeit', now()))
     where entscheidung_id = e.id returning * into z;
  else
    insert into public.zwilling_entscheidung_zweite (entscheidung_id, zweiter, gesetzt_von, verlauf)
    values (e.id, p_zweiter, ich, jsonb_build_array(jsonb_build_object('vorher', null, 'nachher', p_zweiter, 'wer', ich, 'zeit', now())))
    returning * into z;
  end if;
  return public.v2_dossier_zweite_zeile(z) || jsonb_build_object('neu', true);
end;
$$;
revoke all on function public.zwilling_entscheidung_zweiter_setzen(text, uuid) from public, anon;
grant execute on function public.zwilling_entscheidung_zweiter_setzen(text, uuid) to authenticated, service_role;
