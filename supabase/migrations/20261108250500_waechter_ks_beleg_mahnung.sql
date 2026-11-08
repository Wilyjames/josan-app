-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — LE SERVEUR SAIT MENER LA RELANCE DU TANKBELEG
-- (famille ks-beleg-mahnung) ; 08.11.2026, ordre de B (03:55Z) après le constat
-- du tick (à C.rel-trig, copie B) ; décision du propriétaire déjà prise (W1K.2,
-- waechterUhr.js) : « Cloches automatiques sans navigateur ouvert → a) Oui, tâche
-- serveur ». Plage de B, renumérotable par A.
-- =============================================================================
-- LE TROU (yni5, constat 08.11) : waechter_uhr_ticken() ne mène aucune famille.
--  La relance du Tankbeleg manquant ne naît que si un profil Kraftstoff a
--  l'écran OUVERT (KraftstoffWaechter.jsx) ; personne au poste, aucune relance.
--
-- CE QUE FAIT CETTE MIGRATION :
--  ① public._ks_beleg_mahnungen_soll(p_s jsonb, p_jetzt timestamptz) : la RÈGLE,
--    traduite mot pour mot de kraftstoff/logic.js#tankbelegMahnungen (+ belegFehlt,
--    belegNochNichtFaellig, belegFehltSeit, MAHN_STUFEN) sur le modèle de lecture
--    du Leitstand (repository.js#leitstand : transaktion par anfrageId, Beleg non
--    supprimé par transaktionId — le dernier gagne, comme une Map —, statut de
--    Rückzahlung). Même identifiant (ks-beleg-mahnung:<beleg>:<3|7|14>[:kf]),
--    même titre, même texte (« offen seit JJ.MM.AAAA », date de Berlin), même
--    destinataire (ma:<maId> ; à 14 jours aussi dispo:kraftstoff), même ziel.
--    La priorité « normal » du code devient « info » (comme glocke_senden).
--  ② public.ks_beleg_mahnungen_fuehren() : écrit ces cloches dans notifications
--    (un par profil de glocke_empfaenger, upsert sur (empfaenger_id, quelle_id) :
--    rejouer ne change rien, comme glocke_senden) et RETIRE celles qui ne sont
--    plus dues (zurueckgezogen_am, comme raeumeAuf : jamais de DELETE).
--  ③ waechter_uhr_ticken() : le corps de 20261031122000 à l'identique, plus un
--    quatrième bloc qui appelle ② SEULEMENT si 'ks-beleg-mahnung' figure dans
--    waechter_uhr.uebernommen. Le navigateur se tait exactement à cette
--    condition (serverFuehrt) : jamais deux porteurs, jamais un jumeau.
--
--  ④ le CHECK de 20261108250200 (uebernommen = '{}') est ÉLARGI à cette SEULE
--    famille, dans le même passage (décision de B, 08.11, sur le constat envoyé à
--    C.rel-trig) : waechter_uhr_nur_gefuehrte (uebernommen <@ ['ks-beleg-mahnung']).
--    Les familles uk-* restent interdites : le serveur ne les mène pas encore
--    (« aucune famille sans meneur »). Chaque migration uk-* (250700…) élargira
--    le CHECK à SA famille, avec sa tâche.
-- CE QU'ELLE NE FAIT PAS : elle ne touche ni aktiv ni uebernommen ; la passation
--  (uebernommen = ['ks-beleg-mahnung']) reste au Deploy. Jusque-là, ③ est INERTE.
--  Les familles uk-bedarf / uk-leerstand / uk-freigabe : une migration chacune, après.
-- DROITS : ①② SECURITY DEFINER, search_path '', exécutables par PERSONNE
--  (revoke public, anon, authenticated, service_role) ; seul le tick les appelle.
-- Rejouable : create or replace.
-- ROLLBACK : rejouer waechter_uhr_ticken() de 20261031122000 ;
--   update public.waechter_uhr set uebernommen = '{}' where id = 1;
--   alter table public.waechter_uhr drop constraint if exists waechter_uhr_nur_gefuehrte;
--   alter table public.waechter_uhr add constraint waechter_uhr_nichts_uebernommen check (uebernommen = '{}'::text[]);
--   drop function if exists public.ks_beleg_mahnungen_fuehren();
--   drop function if exists public._ks_beleg_mahnungen_soll(jsonb, timestamptz);
-- Banc : src/__tests__/ma-heute-srv/ks-beleg-mahnung-server-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LA RÈGLE (pure : le magasin et l'heure entrent, la liste « soll » sort)
-- ------------------------------------------------------------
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

-- ------------------------------------------------------------
-- ② MENER : poser ce qui est dû, retirer ce qui ne l'est plus (jamais de DELETE)
-- ------------------------------------------------------------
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
    for e in select * from public.glocke_empfaenger(m.o_an) loop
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
revoke execute on function public.ks_beleg_mahnungen_fuehren() from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ③ LE TICK : le corps de 20261031122000 à l'identique, plus le bloc ④
-- ------------------------------------------------------------
create or replace function public.waechter_uhr_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u       public.waechter_uhr%rowtype;
  zahlen  jsonb := '{}'::jsonb;
  ok      boolean := true;
  n       int;
  j       jsonb;
begin
  update public.waechter_uhr set letzter_tick = now() where id = 1 returning * into u;
  if not found then
    return 'kein_zustand';
  end if;
  if not u.aktiv then
    return 'aus';
  end if;

  -- ① Die Dokumente, die ablaufen. Sie legt die Erinnerungen an, die ②
  --    danach eskaliert — in dieser Reihenfolge, sonst eskaliert ② eine
  --    Erinnerung, die ① im selben Lauf erst erzeugt hätte.
  if pg_catalog.to_regprocedure('public.dokumente_ablauf_pruefen()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehlt');
  else
    begin
      execute 'select public.dokumente_ablauf_pruefen()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('dokumente_ablauf', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ② Die Eskalation der Erinnerungen (Tankbeleg, Dokument-Ablauf,
  --    Bestätigung, Leistungsnachweis). Stufe 1 → Empfänger und Einsatzplaner,
  --    Stufe 2 → die Eskalations-Rolle, dann ist die Erinnerung zu Ende.
  if pg_catalog.to_regprocedure('public.erinnerungen_verarbeiten()') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehlt');
  else
    begin
      execute 'select public.erinnerungen_verarbeiten()' into n;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', n);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('erinnerungen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ③ Die Partitionen des Journals. Keine Glocke — aber ohne sie verliert die
  --    Maschine irgendwann ihre Spur, und eine Glocke ohne Spur ist kein
  --    Fortschritt.
  if pg_catalog.to_regprocedure('public.event_log_partitionen_vorbereiten(integer)') is null then
    zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehlt');
  else
    begin
      execute 'select public.event_log_partitionen_vorbereiten(3)';
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'ok');
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('event_log_partitionen', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ④ 08.11.2026 (B.k5, 250500) : die Tankbeleg-Mahnung — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser, und der Server
  --    schweigt: nie beide (waechterUhr.js#serverFuehrt).
  if 'ks-beleg-mahnung' = any (u.uebernommen) then
    begin
      execute 'select public.ks_beleg_mahnungen_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('ks_beleg_mahnung', 'fehler: ' || sqlerrm);
    end;
  end if;

  update public.waechter_uhr
     set letzter_lauf = now(),
         letzter_lauf_ok = ok,
         letzter_grund = case when ok then null else 'aufgabe_fehlgeschlagen' end,
         letzte_zahlen = zahlen,
         geaendert_am = now()
   where id = 1;
  return case when ok then 'gelaufen' else 'teilweise' end;
end $$;
revoke execute on function public.waechter_uhr_ticken() from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ④ LE CHECK : seule une famille que le serveur MÈNE peut être « uebernommen »
-- ------------------------------------------------------------
alter table public.waechter_uhr drop constraint if exists waechter_uhr_nichts_uebernommen;
alter table public.waechter_uhr drop constraint if exists waechter_uhr_nur_gefuehrte;
alter table public.waechter_uhr add constraint waechter_uhr_nur_gefuehrte
  check (uebernommen <@ array['ks-beleg-mahnung']::text[]);
comment on constraint waechter_uhr_nur_gefuehrte on public.waechter_uhr is
  'B.k5 (08.11.2026, 250500) : seule une famille que waechter_uhr_ticken() mène peut être uebernommen (aujourd''hui : ks-beleg-mahnung). '
  'Chaque migration qui fait mener une famille au serveur élargit ce CHECK à SA famille.';
