-- =============================================================================
-- INVERSE de 20261130161000_ks_beleg_mahnung_paritaet.sql — audit L6 vague 2. Jamais joué d'office ;
-- à jouer APRÈS l'inverse de 20261130161100 (le navigateur mène de nouveau). Rend les deux fonctions de
-- PROD d'avant (20261108250500 + greffe A17 de 20261113433630), droits re-émis à l'identique.
-- =============================================================================
drop function if exists public._ks_beleg_mahnungen_soll(jsonb, timestamptz);
create or replace function public._ks_beleg_mahnungen_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a        jsonb;
  tx       jsonb;
  b        jsonb;
  v_tag    text;
  v_heute  text := to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_m      text[];
  v_geld   numeric;
  v_ab     timestamptz;
  v_tage   int;
  v_stufe  int;
  v_key    text;
  v_seit   text;
  v_wahr   boolean;
  -- JS : une valeur « vraie » (true, nombre ≠ 0, chaîne non vide, objet, liste)
  liste    jsonb := case when jsonb_typeof(p_s -> 'anfragen') = 'array' then p_s -> 'anfragen' else '[]'::jsonb end;
  txs      jsonb := case when jsonb_typeof(p_s -> 'transaktionen') = 'array' then p_s -> 'transaktionen' else '[]'::jsonb end;
  bls      jsonb := case when jsonb_typeof(p_s -> 'belege') = 'array' then p_s -> 'belege' else '[]'::jsonb end;
  rzs      jsonb := case when jsonb_typeof(p_s -> 'rueckzahlungen') = 'array' then p_s -> 'rueckzahlungen' else '[]'::jsonb end;
begin
  for a in select x from jsonb_array_elements(liste) x where jsonb_typeof(x) = 'object' loop
    -- la transaktion de la demande : la DERNIÈRE de la liste (Map : le dernier gagne)
    select t into tx from jsonb_array_elements(txs) with ordinality z(t, n)
     where jsonb_typeof(t) = 'object' and (t ->> 'anfrageId') = (a ->> 'id')
     order by n desc limit 1;
    if tx is null then continue; end if;
    -- belegNochNichtFaellig : la Schicht est APRÈS aujourd'hui (Berlin)
    v_tag := btrim(coalesce(a #>> '{schichtInfo,datum}', ''));
    if v_tag ~ '^\d{4}-\d{2}-\d{2}' then
      v_tag := left(v_tag, 10);
    else
      v_m := regexp_match(v_tag, '^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)');
      v_tag := case when v_m is null then ''
                    else (case when length(v_m[3]) = 2 then (2000 + v_m[3]::int)::text else v_m[3] end)
                         || '-' || lpad(v_m[2], 2, '0') || '-' || lpad(v_m[1], 2, '0') end;
    end if;
    if v_tag <> '' and v_tag > v_heute then continue; end if;
    -- un versement de 0,00 € ne demande pas de Beleg ; un montant illisible n'est pas zéro
    v_geld := null;
    begin
      v_geld := case when tx -> 'betrag' is not null and jsonb_typeof(tx -> 'betrag') <> 'null' then (tx ->> 'betrag')::numeric
                     when a -> 'betragFreigegeben' is not null and jsonb_typeof(a -> 'betragFreigegeben') <> 'null' then (a ->> 'betragFreigegeben')::numeric end;
    exception when others then v_geld := null;
    end;
    if v_geld = 0 then continue; end if;
    -- Belegverlust, fehlendes Geld, Rückzahlung ouverte ou soldée : la chasse est close
    v_wahr := false;
    for b in select a -> k from unnest(array['belegVerlust', 'fehlendesGeld']) k loop
      if b is not null and not (b in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then v_wahr := true; end if;
    end loop;
    if v_wahr then continue; end if;
    if exists (select 1 from jsonb_array_elements(rzs) r
                where jsonb_typeof(r) = 'object' and (r ->> 'anfrageId') = (a ->> 'id')
                  and (r ->> 'status') in ('offen', 'erledigt')) then continue; end if;
    -- le Beleg de la transaktion (non supprimé, le dernier gagne) ; présent et pas « fehlt » : rien à relancer
    select x into b from jsonb_array_elements(bls) with ordinality z(x, n)
     where jsonb_typeof(x) = 'object' and (x ->> 'transaktionId') = (tx ->> 'id')
       and (x -> 'geloescht' is null or x -> 'geloescht' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
     order by n desc limit 1;
    if b is not null and coalesce(b ->> 'status', '') <> 'fehlt' then continue; end if;
    -- depuis quand : l'envoi de l'argent, sinon le dépôt du Beleg
    v_ab := null;
    begin
      v_ab := nullif(coalesce(nullif(tx ->> 'gesendetAm', ''), nullif(b ->> 'createdAt', '')), '')::timestamptz;
    exception when others then v_ab := null;
    end;
    if v_ab is null then continue; end if;
    v_tage := greatest(0, floor(extract(epoch from (p_jetzt - v_ab)) / 86400)::int);
    v_stufe := case when v_tage >= 14 then 14 when v_tage >= 7 then 7 when v_tage >= 3 then 3 end;
    if v_stufe is null then continue; end if;
    v_key  := 'ks-beleg-mahnung:' || coalesce(nullif(b ->> 'id', ''), a ->> 'id') || ':' || v_stufe;
    v_seit := to_char(v_ab at time zone 'Europe/Berlin', 'DD.MM.YYYY');
    if coalesce(a ->> 'maId', '') <> '' then
      o_an := 'ma:' || (a ->> 'maId'); o_quelle := v_key;
      o_prio := case v_stufe when 14 then 'kritisch' when 7 then 'wichtig' else 'info' end;
      o_titel := case v_stufe when 14 then 'Tankbeleg seit zwei Wochen offen' when 7 then 'Tankbeleg seit einer Woche offen' else 'Tankbeleg fehlt noch' end;
      o_text := case v_stufe when 14 then 'Bitte umgehend hochladen oder mit dem Kraftstoff-Manager klären.'
                           when 7 then 'Ohne Beleg kann die Tankfüllung nicht abgerechnet werden.'
                           else 'Bitte lade den Beleg deiner letzten Tankfüllung hoch.' end || ' (offen seit ' || v_seit || ')';
      o_ziel := '{"tab": "antr", "bereich": "kraftstoff"}'::jsonb;
      return next;
    end if;
    if v_stufe >= 14 then
      o_an := 'dispo:kraftstoff'; o_quelle := v_key || ':kf'; o_prio := 'wichtig';
      o_titel := 'Tankbeleg seit zwei Wochen offen';
      o_text := coalesce(nullif(a ->> 'name', ''), a ->> 'maId') || ': ohne Beleg seit ' || v_seit || ' — bitte klären.';
      o_ziel := '{"view": "fuel"}'::jsonb;
      return next;
    end if;
  end loop;
end $$;
revoke execute on function public._ks_beleg_mahnungen_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

create or replace function public.ks_beleg_mahnungen_fuehren()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_roh   text;
  v_s     jsonb;
  v_gesetzt int := 0;
  v_weg   int := 0;
  m       record;
  e       uuid;
  v_id    uuid;
  v_emp   uuid[] := '{}';
  v_q     text[] := '{}';
begin
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  select s.value into v_roh from public.app_state s where s.key = 'state:fuelreq';
  begin
    v_s := case when v_roh is null or btrim(v_roh) = '' then '{}'::jsonb else v_roh::jsonb end;
  exception when others then
    return jsonb_build_object('fehler', 'state:fuelreq illisible');
  end;
  if jsonb_typeof(v_s) <> 'object' then v_s := '{}'::jsonb; end if;

  for m in select * from public._ks_beleg_mahnungen_soll(v_s, now()) loop
    -- 433630 A17 (14.11.2026) : sous read_from["waechter:glocken_recht"] = "an", une adresse dispo:* ne va qu'aux comptes qui ont kraftstoff.bearbeiten
    for e in select g.k from public.glocke_empfaenger(m.o_an) g(k)
              where not (m.o_an like 'dispo:%'
                         and coalesce((select c.value ->> 'waechter:glocken_recht' = 'an' from public.app_config c where c.key = 'read_from'), false))
                 or public.hat_recht_fuer(g.k, 'kraftstoff.bearbeiten') loop
      v_emp := v_emp || e; v_q := v_q || m.o_quelle;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'tankbeleg_mahnung', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'tankbeleg_mahnung'
     and n.quelle_id like 'ks-beleg-mahnung:%'
     and n.zurueckgezogen_am is null
     and not exists (select 1 from unnest(v_emp, v_q) s(empfaenger, quelle)
                      where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
  get diagnostics v_weg = row_count;
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg);
end $$;
revoke all on function public.ks_beleg_mahnungen_fuehren() from public, anon, authenticated, service_role;
