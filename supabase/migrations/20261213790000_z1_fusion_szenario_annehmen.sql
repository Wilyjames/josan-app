-- =============================================================================
-- 20261213790000 · Z1 FUSION (13.12.2026) — zwilling_szenario_annehmen : les DEUX corps du jour réunis.
-- CONSTAT (banc src/__tests__/q5-t7-1213/l348-szenario-genau-pglite.test.js ③ ④, rouge après la fusion) : t7 (20261213627100,
-- clé zwilling:q5_t7_1213) refuse PT409 un scénario dont la base a changé depuis la simulation ; HF3 (20261213640700, clé
-- zwilling:q6_konzept_1213) redéfinit ensuite la même fonction à partir du corps de 090000 — sans la garde de t7, qui ne
-- tenait donc plus dans l'ordre de pose.
-- CORRECTION : le corps le plus récent (640700, mot pour mot) + les deux ajouts de 627100, mot pour mot (la garde PT409 sous
-- zwilling_q5_t7_an() ; le résultat montré et la date de simulation dans le Verlauf, même clé). Clé AUS : le corps de 640700.
-- Dépend de 20261213627100 (zwilling_q5_t7_an, zwilling_szenario_veraltet) et de 20261213640700. Mêmes droits qu'avant.
-- Aucune donnée lue ni écrite, aucune clé allumée, rien d'effacé.
-- INVERSE : supabase/rollback/20261213790000_z1_fusion_szenario_annehmen_inverse.sql (le corps de 640700).
-- =============================================================================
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
