-- ============================================================
--  20261204202010 · M10-C5 (équipe C Offenbach, 04.12.2026) — D-C3-10 : « trace de l'envoi dans les DEUX Verlauf »
--  (réponse de la propriétaire). Un envoi « gesendet » de ln-mail laisse :
--   ① une entrée au Verlauf de l'app (event_log, quelle_key 'verlauf', domaine ln, aktion ln_mail_versendet) :
--      projet, période, LN (ids, numéros), nombre de destinataires, message-id — JAMAIS une adresse ;
--   ② un pas au Verlauf de chaque document LN envoyé (state:dokumente, par public.dokument_setzen, même CAS que l'app).
--  Appelée par l'edge ln-mail SEULEMENT sous la clé ln:mail_verlauf_1204 = « an » ; la fonction la relit elle-même
--  (AUS = rien n'est écrit, comme hier). Idempotente : une seule trace par envoi (event_idempotenz 'verlauf:lnmail-<id>').
--  Un échec de l'écriture des documents n'annule pas l'entrée ① et se dit ({ dokumente: -1 }).
--  Rejouable : create or replace, même signature. Inverse : supabase/rollback/20261204202010_ln_mail_verlauf_1204_inverse.sql
-- ============================================================
create or replace function public.ln_mail_verlauf_eintragen(p_versand_id bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v       record;
  v_lns   jsonb;
  v_id    text;
  v_name  text;
  v_text  text;
  v_docs  jsonb;
  v_ver   bigint;
  v_res   jsonb;
  v_n     int := 0;
  e       jsonb;
  v_am    text := pg_catalog.to_char(pg_catalog.now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  if not public.ln_mail_an()
     or coalesce((select c.value ->> 'ln:mail_verlauf_1204' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return pg_catalog.jsonb_build_object('ok', false, 'grund', 'aus');
  end if;
  select * into v from public.ln_mail_versand x where x.id = p_versand_id;
  if not found or v.status <> 'gesendet' then
    return pg_catalog.jsonb_build_object('ok', false, 'grund', 'nicht_gesendet');
  end if;
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('dok_id', l.dok_id, 'version', l.version, 'nummer', l.nummer) order by l.dok_id), '[]'::jsonb)
    into v_lns from public.ln_mail_versand_ln l where l.versand_id = p_versand_id;
  v_id := 'lnmail-' || p_versand_id::text;
  insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_id) on conflict do nothing;
  if not found then
    return pg_catalog.jsonb_build_object('ok', true, 'bereits', true);
  end if;
  v_text := 'LN per E-Mail versendet · ' || pg_catalog.jsonb_array_length(v_lns)::text || ' LN · '
            || v.empfaenger_anzahl::text || ' Empfänger' || coalesce(' · Message-ID ' || v.internet_message_id, '');
  if v.ausgeloest_von is not null then
    select nullif(pg_catalog.btrim(p.name), '') into v_name from public.profiles p where p.id = v.ausgeloest_von;
  end if;

  -- ① le Verlauf de l'app
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, grund,
                                payload, demo, idempotenz_key, quelle_key)
  values (pg_catalog.now(), 'ln.ln_mail_versendet', 'ln', 'ln_mail_versendet', v.ausgeloest_von, coalesce(v_name, 'LN-Versand'),
          null, v.projekt_key, null, v_text, v.grund,
          pg_catalog.jsonb_build_object('id', v_id, 'details', pg_catalog.jsonb_build_object('versand_id', v.id,
            'projekt', v.projekt_key, 'periode', v.periode_schluessel, 'art', v.art, 'lns', v_lns,
            'empfaenger_anzahl', v.empfaenger_anzahl, 'message_id', v.internet_message_id)),
          false, 'verlauf:' || v_id, 'verlauf');

  -- ② le Verlauf de chaque document LN
  begin
    select a.value::jsonb, a.version into v_docs, v_ver from public.app_state a where a.key = 'state:dokumente';
    for e in
      select x from pg_catalog.jsonb_array_elements(case when pg_catalog.jsonb_typeof(v_docs) = 'array' then v_docs else '[]'::jsonb end) x
       where x ->> 'id' in (select l.dok_id from public.ln_mail_versand_ln l where l.versand_id = p_versand_id)
    loop
      v_res := public.dokument_setzen('state:dokumente',
        (e || pg_catalog.jsonb_build_object('verlauf',
          (case when pg_catalog.jsonb_typeof(e -> 'verlauf') = 'array' then e -> 'verlauf' else '[]'::jsonb end)
          || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('von', e ->> 'zustand', 'nach', e ->> 'zustand',
               'am', v_am, 'wer', 'LN-Versand', 'grund', v_text, 'art', 'ln_mail_versendet', 'versand_id', v.id))))::text,
        v_ver);
      if coalesce((v_res ->> 'ok')::boolean, false) then
        v_n := v_n + 1;
        select a.version into v_ver from public.app_state a where a.key = 'state:dokumente';
      end if;
    end loop;
  exception when others then
    v_n := -1;
  end;
  return pg_catalog.jsonb_build_object('ok', true, 'dokumente', v_n);
end;
$$;
revoke all on function public.ln_mail_verlauf_eintragen(bigint) from public, anon, authenticated;
grant execute on function public.ln_mail_verlauf_eintragen(bigint) to service_role;
