-- =============================================================================
-- 20261213627100 · ZWILLING — t7 · Q5 ligne 348 : « annehmen » applique EXACTEMENT ce qui a été simulé (concept 13.9).
-- Clé zwilling:q5_t7_1213 (AUS par défaut ; fiche docs/schalter/zwilling-q5-t7-1213.md). Dépend de 20261213090000.
-- Horodatage après 20261213610000 : rien d'autre n'est réécrit.
--
-- Le défaut (Q5 190434fe6a) : zwilling_szenario_annehmen rejoue les `eingaben` du scénario, mais le résultat MONTRÉ
-- (`ergebnis`, calculé à l'enregistrement) dépend aussi de l'état d'alors : les autres Fristen du même Ablauf
-- (zwilling_ablauf_rejeu) et la Vertretung du jour (base de zwilling_vertretung_last). Si quelqu'un a changé l'une
-- d'elles entre la simulation et l'acceptation, l'app applique autre chose que ce qui a été montré.
--   · AN : l'acceptation est refusée (PT409 « Seit der Simulation geändert ») si une Frist « schritt » d'un Ablauf touché
--     ou une Vertretung a changé après `erstellt_am` — il faut rejouer ; la trace (zwilling_regler_verlauf) porte en plus
--     le résultat simulé et sa date : ce qui a été montré est ce qui est écrit.
--   · AUS : le corps d'hier, au comportement près (les deux ajouts sont sous la clé).
-- Le rejeu sur les 28 derniers jours bouge avec le temps : il n'est PAS comparé (ce serait refuser tout scénario de la
-- veille) ; ce qui est comparé, ce sont les réglages qui forment la base de la simulation.
-- ADDITIF : deux fonctions neuves (zwilling_q5_t7_an, zwilling_szenario_veraltet), une re-posée. Droit de l'appelant :
-- inchangé (zwilling_regler_garde + zwilling_regler_leitung). Inverse : supabase/rollback/…_inverse.sql, rien d'effacé.
-- =============================================================================

create or replace function public.zwilling_q5_t7_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:q5_t7_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_q5_t7_an() from public, anon, authenticated;
grant execute on function public.zwilling_q5_t7_an() to service_role;

-- la base d'une simulation a-t-elle changé depuis `p_seit` ?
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

-- appliquer EXACTEMENT ce qui a été simulé — Leitung ; un scénario d'entraînement ne s'applique jamais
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
