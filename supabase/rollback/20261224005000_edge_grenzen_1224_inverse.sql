-- Inverse de 20261224005000_edge_grenzen_1224 : les deux corps d'avant. Les lignes comptées des trois domaines partent avec eux
-- (elles ne servent qu'à compter dix minutes). Rejouable.
do $mig$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.edge_drossel_zaehlen(uuid,text,integer,integer)'));
  v_con text;
begin
  if v_def is null or to_regclass('public.edge_drossel') is null then return; end if;
  if position($n$'ln_mail', 'backfill', 'lexoffice_pruefen', $n$ in v_def) > 0 then execute replace(v_def, $n$'ln_mail', 'backfill', 'lexoffice_pruefen', $n$, ''); end if;
  select pg_get_constraintdef(c.oid) into v_con from pg_constraint c
   where c.conrelid = 'public.edge_drossel'::regclass and c.conname = 'edge_drossel_bereich_check';
  if position('lexoffice_pruefen' in coalesce(v_con, '')) > 0 then
    delete from public.edge_drossel where bereich in ('ln_mail', 'backfill', 'lexoffice_pruefen');
    alter table public.edge_drossel drop constraint edge_drossel_bereich_check;
    execute 'alter table public.edge_drossel add constraint edge_drossel_bereich_check '
      || replace(v_con, $n$'ln_mail'::text, 'backfill'::text, 'lexoffice_pruefen'::text, $n$, '');
  end if;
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
