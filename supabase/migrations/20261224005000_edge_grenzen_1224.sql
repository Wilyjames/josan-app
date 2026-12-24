-- =============================================================================
-- 20261224005000 · MA-2 — FONCTIONS EDGE : ESSAIS RÉPÉTÉS ET DOUBLE ENVOI (audit du serveur, S2)
-- =============================================================================
-- ① edge_drossel_zaehlen connaît trois domaines de plus : ln_mail, backfill, lexoffice_pruefen. Ils s'ajoutent à la liste
--    trouvée, quelle qu'elle soit ; le reste du corps ne bouge pas. Sans cette migration, la base refuse ces domaines (22023)
--    et la fonction compte dans sa propre mémoire.
-- ② ln_mail_versand_beginnen : un « Erneut senden » déclenché deux fois ne part qu'une fois. Le reste du corps est celui de
--    20261203001200, mot pour mot.
-- INCHANGÉ : droits (service_role seul), tables, données, règle d'or, reprise d'un envoi en erreur.
-- RETOUR : supabase/rollback/20261224005000_edge_grenzen_1224_inverse.sql
-- BANC : src/__tests__/ma2-edge-1224/edge-grenzen-pglite-1224.test.js
-- =============================================================================
do $mig$
declare
  v_oid regprocedure := to_regprocedure('public.edge_drossel_zaehlen(uuid,text,integer,integer)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_con text;
begin
  if to_regclass('public.edge_drossel') is null or v_def is null then
    raise notice '005000 : edge_drossel absente, rien à ouvrir'; return;
  end if;
  select pg_get_constraintdef(c.oid) into v_con from pg_constraint c
   where c.conrelid = 'public.edge_drossel'::regclass and c.conname = 'edge_drossel_bereich_check';
  if v_con is not null and position('lexoffice_pruefen' in v_con) = 0 then
    if position('ARRAY[' in v_con) = 0 then raise exception '005000 : contrainte edge_drossel_bereich_check inattendue'; end if;
    alter table public.edge_drossel drop constraint edge_drossel_bereich_check;
    execute 'alter table public.edge_drossel add constraint edge_drossel_bereich_check '
      || replace(v_con, 'ARRAY[', $n$ARRAY['ln_mail'::text, 'backfill'::text, 'lexoffice_pruefen'::text, $n$);
  end if;
  if position('lexoffice_pruefen' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, 'p_bereich not in (', ''))) / length('p_bereich not in (') <> 1 then
    raise exception '005000 : liste des domaines introuvable dans edge_drossel_zaehlen';
  end if;
  execute replace(v_def, 'p_bereich not in (', $n$p_bereich not in ('ln_mail', 'backfill', 'lexoffice_pruefen', $n$);
end
$mig$;

create or replace function public.ln_mail_versand_beginnen(
  p_projekt_key text, p_periode_schluessel text, p_von date, p_bis date, p_inhalt text, p_art text, p_grund text,
  p_absender text, p_empfaenger_anzahl int, p_lns jsonb, p_ausgeloest_von uuid default null,
  p_empfaenger_hash text[] default '{}')
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_status text;
  x jsonb;
  v_ok boolean;
begin
  if not public.ln_mail_an() then
    raise exception 'ln_mail_aus' using errcode = '55000';
  end if;
  if p_lns is null or jsonb_typeof(p_lns) <> 'array' or jsonb_array_length(p_lns) = 0 then
    raise exception 'keine_lns' using errcode = '22023';
  end if;
  for x in select * from jsonb_array_elements(p_lns) loop
    select true into v_ok from public.ln_mail_lns(p_von, p_bis) l
     where l.dok_id = x ->> 'dok_id' and l.version = (x ->> 'version')::int and l.freigegeben
       and l.datei_id = x ->> 'datei_id';
    if not coalesce(v_ok, false) then
      raise exception 'nicht_freigegeben' using errcode = '22023';
    end if;
    v_ok := null;
  end loop;
  -- MA-2 1224 (S2) : « Erneut senden » cliqué deux fois. Le même envoi (même contenu, mêmes destinataires, même motif) encore en
  -- cours, ou parti il y a moins de deux minutes : c'est CE renvoi-là, pas un second. Le verrou range deux appels simultanés l'un après l'autre.
  if p_art = 'erneut' then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('ln_mail_erneut:' || split_part(p_inhalt, '|erneut|', 1)));
    select v.id, v.status into v_id, v_status from public.ln_mail_versand v
     where v.art = 'erneut' and v.projekt_key = p_projekt_key and v.periode_schluessel = p_periode_schluessel
       and split_part(v.inhalt_schluessel, '|erneut|', 1) = split_part(p_inhalt, '|erneut|', 1)
       and v.absender = lower(p_absender)
       and v.empfaenger_hash = (select coalesce(array_agg(h), '{}') from unnest(coalesce(p_empfaenger_hash, '{}')) h where h ~ '^[0-9a-f]{64}$')
       and v.grund is not distinct from nullif(btrim(coalesce(p_grund, '')), '')
       and (v.status = 'laeuft' or (v.status = 'gesendet' and v.gesendet_am > now() - interval '2 minutes'))
     order by v.id desc limit 1;
    if found then
      return jsonb_build_object('id', v_id, 'neu', false, 'status', v_status);
    end if;
  end if;
  if p_art <> 'erneut' then
    select v.id, v.status into v_id, v_status from public.ln_mail_versand v where v.inhalt_schluessel = p_inhalt and v.art <> 'erneut';
    if found then
      if v_status = 'fehler' then
        -- la reprise garde l'expéditeur et la marque du premier essai : c'est là qu'on cherche un envoi déjà parti
        update public.ln_mail_versand set status = 'laeuft', versuche = versuche + 1, aktualisiert_am = now()
         where id = v_id;
        return jsonb_build_object('id', v_id, 'neu', true, 'wieder', true,
          'absender', (select v.absender from public.ln_mail_versand v where v.id = v_id),
          'marke', (select v.marke from public.ln_mail_versand v where v.id = v_id),
          'internet_message_id', (select v.internet_message_id from public.ln_mail_versand v where v.id = v_id));
      end if;
      return jsonb_build_object('id', v_id, 'neu', false, 'status', v_status);
    end if;
  end if;
  insert into public.ln_mail_versand (projekt_key, periode_schluessel, periode_von, periode_bis, inhalt_schluessel, art, grund,
                                      absender, empfaenger_anzahl, ausgeloest_von, empfaenger_hash)
  values (p_projekt_key, p_periode_schluessel, p_von, p_bis, p_inhalt, p_art, nullif(btrim(coalesce(p_grund, '')), ''),
          lower(p_absender), greatest(0, coalesce(p_empfaenger_anzahl, 0)), p_ausgeloest_von,
          (select coalesce(array_agg(h), '{}') from unnest(coalesce(p_empfaenger_hash, '{}')) h where h ~ '^[0-9a-f]{64}$'))
  returning id into v_id;
  update public.ln_mail_versand set marke = 'josan-ln-v' || v_id where id = v_id;
  begin
    insert into public.ln_mail_versand_ln (versand_id, dok_id, version, nummer, datei_id, erneut)
    select v_id, l ->> 'dok_id', (l ->> 'version')::int, nullif(l ->> 'nummer', ''), l ->> 'datei_id', p_art = 'erneut'
      from jsonb_array_elements(p_lns) l;
  exception when unique_violation then
    raise exception 'schon_gesendet' using errcode = '23505';
  end;
  return jsonb_build_object('id', v_id, 'neu', true, 'marke', 'josan-ln-v' || v_id);
end;
$$;
revoke all on function public.ln_mail_versand_beginnen(text, text, date, date, text, text, text, text, int, jsonb, uuid, text[]) from public, anon, authenticated;
grant execute on function public.ln_mail_versand_beginnen(text, text, date, date, text, text, text, text, int, jsonb, uuid, text[]) to service_role;
