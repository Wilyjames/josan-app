-- =============================================================================
-- 20261213730300 · ZWILLING — Q6 l.166, correctif (arbitrage Z1 13.12) : zwilling_szenario_annehmen reposée sur son corps
-- LE PLUS RÉCENT, celui de t7 (20261213627100_q5_t7_szenario_genau : refus PT409 « Seit der Simulation geändert » sous la
-- clé zwilling:q5_t7_1213, trace du résultat montré), recopié au caractère près, plus le seul refus des sortes du plan
-- (ausfall_personal, plan_baustelle : elles passent par zwilling_szenario_uebernehmen, 20261213640700).
-- Pourquoi : 640700 reposait annehmen depuis 090000 ; posée après 627100, elle effaçait la garde de t7. Cette migration
-- passe après toutes les autres et rend la garde.
-- Les deux fonctions d'aide de t7 (zwilling_q5_t7_an, zwilling_szenario_veraltet) sont reposées ici à l'identique (même
-- texte, mêmes droits) : la migration tient seule tant que 627100 n'est pas fusionnée, et ne change rien après.
-- Dépend de 20261213090000 (zwilling_szenario, verlauf, garde), 20261213640700 (sortes du plan). ADDITIF : rien n'est
-- effacé ; droit de l'appelant inchangé (zwilling_regler_garde + zwilling_regler_leitung). Aucune paie, aucun nom.
-- Inverse : supabase/rollback/20261213730300_q6_annehmen_t7_inverse.sql (le texte de 640700, rien d'effacé).
-- =============================================================================

create or replace function public.zwilling_q5_t7_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:q5_t7_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_q5_t7_an() from public, anon, authenticated;
grant execute on function public.zwilling_q5_t7_an() to service_role;

create or replace function public.zwilling_szenario_veraltet(p_art text, p_eingaben jsonb, p_seit timestamptz)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p_art = 'frist' then exists (
      select 1 from public.zwilling_frist f
       where f.art = 'schritt' and f.geaendert_am > p_seit
         and split_part(f.element, '#', 1) in (select e ->> 'modell' from jsonb_array_elements(coalesce(p_eingaben -> 'fristen', '[]'::jsonb)) e))
    when p_art = 'vertretung' then exists (select 1 from public.zwilling_vertretung v where v.geaendert_am > p_seit)
    else false end;
$$;
revoke all on function public.zwilling_szenario_veraltet(text, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_szenario_veraltet(text, jsonb, timestamptz) to service_role;

create or replace function public.zwilling_szenario_annehmen(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  s public.zwilling_szenario%rowtype;
  e jsonb;
  x record;
  v_alt text;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found then raise exception 'Unbekanntes Szenario' using errcode = '22023'; end if;
  if s.art in ('ausfall_personal', 'plan_baustelle') then   -- Q6 l.166 : le plan passe par zwilling_szenario_uebernehmen
    raise exception 'Diese Art wird im Plan übernommen' using errcode = '22023';
  end if;
  if s.modus = 'training' then raise exception 'Eine Übung ändert nichts' using errcode = '0A000'; end if;
  if s.angenommen_am is not null or s.verworfen_am is not null then raise exception 'Szenario bereits abgeschlossen' using errcode = '22023'; end if;
  -- t7 · Q5 348 (clé zwilling:q5_t7_1213) : « exactement ce qui a été simulé » — si la base de la simulation a changé depuis
  -- (une Frist d'un des Abläufe touchés, ou une Vertretung), le résultat montré n'est plus vrai : rien n'est appliqué.
  if public.zwilling_q5_t7_an() and public.zwilling_szenario_veraltet(s.art, s.eingaben, s.erstellt_am) then
    raise exception 'Seit der Simulation geändert' using errcode = 'PT409';
  end if;
  if s.art = 'frist' then
    for e in select value from jsonb_array_elements(s.eingaben -> 'fristen') loop
      perform public.zwilling_frist_setzen('schritt', (e ->> 'modell') || '#' || (e ->> 'nr'), 'firma', '', (e ->> 'wert')::numeric, 'werktage',
                                           'Szenario: ' || s.titel);
    end loop;
  else
    for x in select key, value from jsonb_each_text(coalesce(s.eingaben -> 'vertretung', '{}'::jsonb)) loop
      select v.vertretung into v_alt from public.zwilling_vertretung v where v.profil = x.key;
      insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von) values (x.key, x.value, now(), ich)
      on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
      insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
      values ('vertretung', x.key, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', x.value), 'Szenario: ' || s.titel, ich, v_wer);
      v_alt := null;
    end loop;
  end if;
  update public.zwilling_szenario set angenommen_am = now(), angenommen_von = ich where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text, null, jsonb_build_object('titel', s.titel, 'art', s.art, 'eingaben', s.eingaben)
          || case when public.zwilling_q5_t7_an() then jsonb_build_object('ergebnis', s.ergebnis, 'simuliert_am', s.erstellt_am) else '{}'::jsonb end, ich, v_wer);
  return jsonb_build_object('id', p_id, 'angenommen', true);
end;
$$;
revoke all on function public.zwilling_szenario_annehmen(uuid) from public, anon;
grant execute on function public.zwilling_szenario_annehmen(uuid) to authenticated, service_role;
