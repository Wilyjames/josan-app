-- =============================================================================
-- 20261219506205_v2_dossier_zweiter_nicht_entscheider (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F49 B K1.
-- Relecture : docs/plan-1217/audit/RELECTURE-POSE-N.md §2 (banc PGlite b-k1-zweiter-entscheider-pglite, branche
--   reprise/c2-relecture-pose-n-1219).
-- Bug : 20261218550000 ② — le premier responsable est « qui a stocké OU décidé » le dossier, mais zwilling_entscheidung_zweiter_setzen
--   ne compare p_zweiter qu'à erstellt_von : la personne qui a DÉCIDÉ (entschieden_von) peut être nommée « second responsable ».
--   Le dossier n'a alors aucun second responsable réel, et zwilling_entscheidungen_meine la classe « erster » (nomination invisible).
-- Correctif : CREATE OR REPLACE du corps de 20261218550000 À L'IDENTIQUE (clé 55000, garde du Büro, contrôle 42501 « verantwortliche
--   Person oder Leitung », Büro-Konto), plus une ligne : p_zweiter = entschieden_von → 22023 « Zweite Person muss eine andere
--   Person sein ». Mêmes revoke/grant. Aucune porte de droits redéfinie, aucune table créée, aucune donnée touchée.
-- Inverse : supabase/rollback/20261219506205_v2_dossier_zweiter_nicht_entscheider_inverse.sql (le corps de 20261218550000).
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
  if p_zweiter = e.erstellt_von then raise exception 'Zweite Person muss eine andere Person sein' using errcode = '22023'; end if;
  -- F49 B K1 (correctif 20261219506205) : celui qui a DÉCIDÉ est aussi le premier responsable — il ne peut pas être le second
  if p_zweiter = e.entschieden_von then raise exception 'Zweite Person muss eine andere Person sein' using errcode = '22023'; end if;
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
