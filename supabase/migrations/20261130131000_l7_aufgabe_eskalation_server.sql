-- =============================================================================
-- L7 · 30.11.2026 — C43-AUFG : L'ESCALADE D'UNE AUFGABE SANS RÉPONSE PART DU SERVEUR.
-- =============================================================================
-- CONSTAT (audit L7) : le rappel d'échéance des Aufgaben est déjà serveur (notify_auto_taeglich,
--  T44, read_from["notify:auto_taeglich"] = "an" en prod, 288 rappels posés). L'ESCALADE, elle
--  (« Aufgabe eskaliert — keine Rückmeldung », kritisch, au poseur et à la Geschäftsführung, après
--  24 h sans organisation ni statut), n'existe que dans le navigateur (KoordinationWaechter) : sans
--  profil connecté, personne n'est appelé. Prod : 5 escalades posées, toutes par un navigateur.
-- CE QUE FAIT CETTE MIGRATION (rejouable, rien n'est retiré) :
--  ① aufgabe_eskalation_soll(p_jetzt) : la règle de koordination/logic.js#eskalationsFaelligeAufgaben
--     + notifications/ereignisse.js#aufgabeEskalationNotifikationen, lue dans state:koordination.todos :
--     quelle = zugewiesen, statut offen|zugewiesen, aucune organisationStatus, createdAt + 24 h ≤ jetzt ;
--     poseur = aufgabePoseur (gesetztVon s'il nomme un profil, sinon zugewiesenVon, sinon gesetztVon,
--     sinon « teamleiter ») ; destinataires poseur puis chefin ; quelle_id aufgabe-eskal:<id>:<rôle> ;
--     titre, texte, priorité, ziel : ceux du navigateur (même cloche, jamais de jumeau).
--  ② aufgabe_eskalation_fuehren(p_jetzt) : INTERRUPTEUR read_from["koordination:eskalation_server_1130"],
--     AUS par défaut (absent = aus) → {lauf:"aus"}, rien n'est lu ni écrit. "an" → pose chaque cloche du
--     soll (e6_glocke_setzen : un contenu identique ne ressonne pas, l'état « lu » reste) et RETIRE
--     (zurueckgezogen_am, jamais supprimé) les escalades vivantes qui ne sont plus dues — comme
--     raeumeAuf du navigateur.
--  ③ waechter_uhr_ticken() : corps PROD (md5 prosrc e83a471bfc3980e5eac7b595bf4eb8e5 = 20261108250800)
--     + l'étape ⑥ qui appelle ②. Droits ré-émis à l'identique (revoke de tous ; search_path '').
--  Le navigateur (KoordinationWaechter.jsx) lit le même interrupteur : allumé, il ne pose ni ne retire
--  plus d'escalade. Éteint : l'app d'aujourd'hui, octet pour octet.
-- ROLLBACK : supabase/rollback/20261130131000_l7_aufgabe_eskalation_server_inverse.sql
-- Banc : src/__tests__/l7-1130/l7-server-pglite.test.js (L7_ROT=1 : rouge sans les migrations L7).
-- =============================================================================

create or replace function public.aufgabe_eskalation_soll(p_jetzt timestamptz default now())
returns table (quelle_id text, an text, titel text, text text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_todos jsonb; t jsonb; v_id text; v_poseur text; v_g text; v_zv text; v_geboren timestamptz;
  v_roh jsonb; v_frist text; v_wer text; v_r text; v_empf text[];
  c_rollen constant text[] := array['master','chefin','teamleiter','einsatzleiter','statistiker','kraftstoff',
    'fuhrpark','verwaltung','lohn','material','lnb','projektmanager','unterkunft','fahrgemeinschaft','qm'];
begin
  begin
    select pg_catalog.regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_todos
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_todos := null;                                   -- illisible → rien
  end;
  if v_todos is null or pg_catalog.jsonb_typeof(v_todos) <> 'array' then return; end if;
  for t in select e from pg_catalog.jsonb_array_elements(v_todos) e where pg_catalog.jsonb_typeof(e) = 'object' loop
    if coalesce(t ->> 'quelle', '') <> 'zugewiesen' then continue; end if;
    if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen') then continue; end if;   -- rien n'est venu
    -- une organisation (proposée ou acceptée) EST une réponse : la vérité de JS (« if (t.organisationStatus) »)
    if coalesce(t -> 'organisationStatus', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb) then continue; end if;
    v_id := coalesce(t ->> 'id', '');
    if v_id = '' then continue; end if;
    -- createdAt : un ISO ou un nombre (ms) ; illisible → aucun délai mesurable, pas d'escalade
    v_geboren := null; v_roh := t -> 'createdAt';
    begin
      if pg_catalog.jsonb_typeof(v_roh) = 'number' then v_geboren := pg_catalog.to_timestamp((v_roh #>> '{}')::numeric / 1000);
      elsif pg_catalog.jsonb_typeof(v_roh) = 'string' and btrim(v_roh #>> '{}') <> '' then v_geboren := (v_roh #>> '{}')::timestamptz;
      end if;
    exception when others then v_geboren := null;
    end;
    if v_geboren is null or v_geboren > p_jetzt - interval '24 hours' then continue; end if;
    -- aufgabePoseur (koordination/logic.js)
    v_g := btrim(coalesce(t ->> 'gesetztVon', '')); v_zv := btrim(coalesce(t ->> 'zugewiesenVon', ''));
    v_poseur := coalesce(nullif(case when v_g = any (c_rollen) then v_g else '' end, ''), nullif(v_zv, ''), nullif(v_g, ''), 'teamleiter');
    v_empf := array[v_poseur];
    if not ('chefin' = any (v_empf)) then v_empf := pg_catalog.array_append(v_empf, 'chefin'::text); end if;
    v_frist := case when coalesce(t ->> 'deadline', '') <> '' then ' Frist: ' || (case when btrim(left(t ->> 'deadline', 10)) ~ '^\d{4}-\d{2}-\d{2}$' then split_part(btrim(left(t ->> 'deadline', 10)), '-', 3) || '.' || split_part(btrim(left(t ->> 'deadline', 10)), '-', 2) || '.' || split_part(btrim(left(t ->> 'deadline', 10)), '-', 1) else btrim(left(t ->> 'deadline', 10)) end) || '.' else '' end;   -- train51 (M3) : Frist à l'allemande, comme anzeigeTag de ereignisse.js (AUDIT A3, train50)
    v_wer := coalesce(nullif(btrim(coalesce(t ->> 'besitzerRolle', '')), ''), 'die zuständige Abteilung');
    foreach v_r in array v_empf loop
      quelle_id := 'aufgabe-eskal:' || v_id || ':' || v_r;
      an := 'dispo:' || v_r;
      titel := 'Aufgabe eskaliert — keine Rückmeldung';
      text := coalesce(nullif(t ->> 'titel', ''), 'Aufgabe') || ' — ' || v_wer
        || ' hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.' || v_frist;
      return next;
    end loop;
  end loop;
end $$;
revoke all on function public.aufgabe_eskalation_soll(timestamptz) from public, anon, authenticated, service_role;

create or replace function public.aufgabe_eskalation_fuehren(p_jetzt timestamptz default now())
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  s record; r jsonb; v_soll text[] := '{}'; v_geschr int := 0; v_unver int := 0; v_zurueck int := 0;
begin
  if coalesce((select c.value ->> 'koordination:eskalation_server_1130' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  for s in select * from public.aufgabe_eskalation_soll(p_jetzt) loop
    v_soll := v_soll || s.quelle_id;
    r := public.e6_glocke_setzen(s.an, s.quelle_id, 'aufgabe_eskaliert', 'kritisch', s.titel, s.text,
      '{"view": "ueberwachung"}'::jsonb, '{}'::jsonb);
    v_geschr := v_geschr + coalesce((r ->> 'geschrieben')::int, 0);
    v_unver := v_unver + coalesce((r ->> 'unveraendert')::int, 0);
  end loop;
  -- §11.1 : ce qui n'est plus dû se retire (jamais supprimé), comme raeumeAuf du navigateur
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'aufgabe_eskaliert'
     and n.quelle_id like 'aufgabe-eskal:%' and not (n.quelle_id = any (v_soll));
  get diagnostics v_zurueck = row_count;
  perform pg_catalog.set_config('josan.intern', '', true);
  return pg_catalog.jsonb_build_object('lauf', 'gelaufen', 'soll', pg_catalog.cardinality(v_soll),
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.aufgabe_eskalation_fuehren(timestamptz) from public, anon, authenticated, service_role;
comment on function public.aufgabe_eskalation_fuehren(timestamptz) is
  'L7 (30.11.2026, C43) : escalade serveur des Aufgaben sans réponse 24 h (règle de KoordinationWaechter). Appelée par waechter_uhr_ticken (étape 6). Interrupteur read_from["koordination:eskalation_server_1130"], AUS par défaut.';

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

  -- ⑤ 08.11.2026 (B.k5, 250800) : der Unterkunft-Bedarf — NUR wenn der Server die
  --    Familie führt (uebernommen). Sonst führt sie der Browser (UnterkunftWaechter),
  --    und der Server schweigt.
  if 'uk-bedarf' = any (u.uebernommen) then
    begin
      execute 'select public.uk_bedarf_fuehren()' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('uk_bedarf', 'fehler: ' || sqlerrm);
    end;
  end if;

  -- ⑥ 30.11.2026 (L7, C43) : l'escalade des Aufgaben restées sans réponse 24 h (la règle de
  --    KoordinationWaechter, mot pour mot). La fonction lit SON interrupteur
  --    read_from["koordination:eskalation_server_1130"] ; éteint, elle rend {lauf:"aus"} sans rien
  --    écrire, et le navigateur garde la famille comme avant. Allumé, le navigateur se tait
  --    (KoordinationWaechter) : jamais deux émetteurs pour la même cloche.
  if pg_catalog.to_regprocedure('public.aufgabe_eskalation_fuehren(timestamp with time zone)') is not null then
    begin
      execute 'select public.aufgabe_eskalation_fuehren(now())' into j;
      zahlen := zahlen || pg_catalog.jsonb_build_object('aufgabe_eskalation', j);
    exception when others then
      ok := false;
      zahlen := zahlen || pg_catalog.jsonb_build_object('aufgabe_eskalation', 'fehler: ' || sqlerrm);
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
