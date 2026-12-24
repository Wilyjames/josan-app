-- INVERSE de 20261224005600_falsche_alarme_personen_1224 : les trois corps d'avant, au caractère près ; la tâche et les quatre fonctions neuves s'en vont.
-- Les « Ausfall » fermés par la tâche restent fermés : aucune ligne n'est effacée.
do $job$ begin if to_regprocedure('cron.unschedule(text)') is not null then begin perform cron.unschedule('zwilling-ausfall-abgleich'); exception when others then null; end; end if; end $job$;
create or replace function public.planungsfall_offen_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute  date := (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin'))::int;
  v_an constant text := 'dispo:einsatzleiter';
  v_wt constant text[] := array['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_roh text; v_faelle jsonb; f jsonb; e uuid; v_id uuid;
  v_fall text; v_basis text; v_quelle text; v_seit text; v_schicht text; v_text text;
  v_m text[]; v_ende date; v_day int;
  v_lebend text[] := '{}'; v_offen int := 0; v_geschr int := 0; v_empf int := 0; v_zurueck int := 0; v_n int;
  v_eigen boolean;   -- AUTO-PLAN (14.12) : la clé propre ; fausse = c'est l'autopilote qui tourne
begin
  v_eigen := coalesce((select c.value ->> 'bestaetigung:planungsfall_erinnerung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- AUTO-PLAN (14.12)
  if not v_eigen and not public.autopilot_planung_an() then   -- AUTO-PLAN (14.12) : l'autopilote fait tourner la cloche seule
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return pg_catalog.jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:planungsfaelle';
  if v_roh is null then
    return pg_catalog.jsonb_build_object('lauf', 'leer', 'grund', 'state:planungsfaelle fehlt');
  end if;
  begin
    v_faelle := pg_catalog.regexp_replace(v_roh, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
  exception when others then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  if pg_catalog.jsonb_typeof(v_faelle) is distinct from 'array' then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end if;

  perform pg_catalog.set_config('josan.intern', 'on', true);   -- die Spaltenwache lässt den Server selbst durch
  for f in select x from pg_catalog.jsonb_array_elements(v_faelle) x
            where pg_catalog.jsonb_typeof(x) = 'object' and pg_catalog.jsonb_typeof(x -> 'id') = 'string'
              and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'offen'
  loop
    v_fall := f ->> 'id';
    v_basis := 'planungsfall-offen:' || v_fall || ':';
    v_quelle := v_basis || pg_catalog.to_char(v_heute, 'YYYY-MM-DD');
    v_lebend := v_lebend || v_basis;
    v_offen := v_offen + 1;
    -- « seit » : created_at, Berliner Datum
    v_seit := null;
    if coalesce(f ->> 'created_at', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then
      begin
        v_seit := pg_catalog.to_char(((f ->> 'created_at')::timestamptz at time zone 'Europe/Berlin'), 'DD.MM.YYYY');
      exception when others then v_seit := null;
      end;
    end if;
    -- die Schicht : Wochen-Tag « TT.MM-TT.MM.JJ » (Mo–So) + day (0 = Montag)
    v_schicht := null;
    v_m := pg_catalog.regexp_match(coalesce(f ->> 'tag', ''), '^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$');
    if v_m is not null and coalesce(f ->> 'day', '') ~ '^[0-6]$' then
      begin
        v_ende := pg_catalog.make_date(2000 + v_m[3]::int, v_m[2]::int, v_m[1]::int);
        v_day := (f ->> 'day')::int;
        v_schicht := 'Schicht ' || v_wt[v_day + 1] || ' ' || pg_catalog.to_char(v_ende - 6 + v_day, 'DD.MM.YYYY');
      exception when others then v_schicht := null;
      end;
    end if;
    if v_schicht is null and coalesce(f ->> 'tag', '') <> '' then
      v_schicht := 'Woche ' || pg_catalog.left(f ->> 'tag', 40);
    end if;
    v_text := 'Planungsfall offen seit ' || coalesce(v_seit, '?')
      || coalesce(' (' || v_schicht || ')', '') || ' — bitte klären oder schließen.';

    for e in select public.glocke_empfaenger(v_an) loop
      v_empf := v_empf + 1; v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
      values (e, v_an, 'abwesenheit_konflikt', 'wichtig'::public.notification_prioritaet, 'Planungsfall offen', v_text,
              pg_catalog.jsonb_build_object('view', 'unbest'),
              pg_catalog.jsonb_build_object('planungsfall', v_fall, 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD')),
              v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        created_at = pg_catalog.now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or (n.zurueckgezogen_am is not null and not v_1064)   -- n°1064 : keine Auferstehung im Gleichen
      returning n.id into v_id;
      if v_id is not null then v_geschr := v_geschr + 1; end if;
    end loop;

    -- die neue Tagesglocke zieht die der Vortage desselben Falls zurück
    update public.notifications n set zurueckgezogen_am = pg_catalog.now()
     where n.zurueckgezogen_am is null
       and pg_catalog.left(n.quelle_id, pg_catalog.length(v_basis)) = v_basis
       and n.quelle_id <> v_quelle;
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  end loop;

  -- nicht mehr offen / verschwunden → alle seine Glocken zurück
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null
     and n.quelle_id like 'planungsfall-offen:%'
     and not exists (select 1 from pg_catalog.unnest(v_lebend) b where pg_catalog.left(n.quelle_id, pg_catalog.length(b)) = b);
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  if not v_eigen and v_geschr > 0 then   -- AUTO-PLAN (14.12) : la trace « automatisch », avec sa raison et son profil
    insert into public.autopilot_planung_spur (art, grund, profil, anzahl)
    values ('planungsfall_erinnert', 'Planungsfall offen — automatisch erinnert, bis die Einsatzleitung ihn klärt', 'dispo:einsatzleiter', v_geschr);
  end if;
  perform pg_catalog.set_config('josan.intern', '', true);
  return pg_catalog.jsonb_build_object('lauf', 'gelaufen', 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD'),
    'offen', v_offen, 'empfaenger', v_empf, 'geschrieben', v_geschr, 'zurueckgezogen', v_zurueck);
end $$;
CREATE OR REPLACE FUNCTION public.dokumente_ablauf_pruefen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
  v_ma_gesehen uuid[] := '{}';   -- PERF 30.11.2026 (20261130030000) : les Mitarbeiter déjà réévalués dans CE passage
  -- 20261223653000 : tout ce que planbar lit, PAR PERSONNE (avant : pour tout le personnel ensemble, et tout le monde rejugé d'un coup à chaque heure pleine)
  v_stand   jsonb := public.waechter_ablauf_stand_je_ma_1223();
  v_vorher  jsonb := coalesce((select g.stempel::jsonb from public.waechter_gemerkt_1223 g where g.aufgabe = 'ablauf-je-person'), '{}'::jsonb);
begin
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    -- PERF 30.11.2026 (20261130030000) : UNE fois par Mitarbeiter et par passage, à sa PREMIÈRE pièce datée,
    -- là où le premier appel avait lieu. Les appels suivants ne changeaient rien : planbar ne lit ni le statut
    -- ni ce que ce passage écrit (cloches, journal, erinnerungen), now() est celui de la transaction, et après
    -- le premier appel planbar / gesperrte_funktionen sont déjà à la valeur recalculée. Le déclencheur
    -- trg_60_planbar d'une pièce dont le statut change reste tel quel.
    -- 20261223653000 : rien de ce que planbar lit pour CETTE personne n'a changé depuis son dernier recalcul → il rendrait la même valeur.
    if r.mitarbeiter_id is null or (not (r.mitarbeiter_id = any (v_ma_gesehen)) and (v_stand ->> r.mitarbeiter_id::text) is distinct from (v_vorher ->> r.mitarbeiter_id::text)) then
      perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
      if r.mitarbeiter_id is not null then
        v_ma_gesehen := v_ma_gesehen || r.mitarbeiter_id;
      end if;
    end if;
  end loop;

  -- le stempel d'AVANT le passage : si ce passage (ou un autre poste) a changé quelque chose, le prochain recalcule
  if v_stand is distinct from v_vorher then
    insert into public.waechter_gemerkt_1223 as g (aufgabe, stempel, am) values ('ablauf-je-person', v_stand::text, now())
    on conflict (aufgabe) do update set stempel = excluded.stempel, am = excluded.am;
  end if;
  return jsonb_build_object('alerts', v_alerts);
end $function$;
create or replace function public._au_fehlt_soll(p_antraege jsonb, p_mitarbeiter jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_n3     boolean := coalesce((select c.value ->> 'fix:glocke_prioritaet_zusage_au_1213' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- Z1 N3 (13.12)
  a        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_von_t  text;
  v_bis_t  text;
  v_von    date;
  v_bis    date;
  v_tage   int;
  v_stufe  int;
  v_prio   text;
  v_titel  text;
  v_satz   text;
  v_raum   text;
  v_name   text;
  v_ma     text;
  v_cle    text;
  v_rolle  text;
begin
  if jsonb_typeof(p_antraege) <> 'array' then return; end if;
  for a in select x from jsonb_array_elements(p_antraege) x where jsonb_typeof(x) = 'object' loop
    if a -> 'typ' is distinct from '"krank"'::jsonb or a -> 'status' is distinct from '"genehmigt"'::jsonb then continue; end if;
    -- deletedAt faux (JS : absent, null, false, "", 0)
    if not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then continue; end if;
    -- krankMitAU : fileId non vide après trim, ou auVorhanden === true
    if a -> 'auVorhanden' = 'true'::jsonb then continue; end if;
    if a -> 'fileId' is not null and jsonb_typeof(a -> 'fileId') <> 'null'
       and (jsonb_typeof(a -> 'fileId') <> 'string' or btrim(a ->> 'fileId', E' \t\r\n\f\v') <> '') then continue; end if;
    if jsonb_typeof(a -> 'id') not in ('string', 'number') or coalesce(a ->> 'id', '') = '' then continue; end if;
    -- tag(x) = String(x || "").slice(0, 10) ; bis || von
    v_von_t := case when jsonb_typeof(a -> 'von') = 'string' then left(a ->> 'von', 10) end;
    if coalesce(v_von_t, '') = '' then continue; end if;
    v_bis_t := case when jsonb_typeof(a -> 'bis') = 'string' and a ->> 'bis' <> '' then left(a ->> 'bis', 10) else v_von_t end;
    v_von := null; v_bis := null;
    begin
      if v_von_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_von_t::date, 'YYYY-MM-DD') = v_von_t then v_von := v_von_t::date; end if;
      if v_bis_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_bis_t::date, 'YYYY-MM-DD') = v_bis_t then v_bis := v_bis_t::date; end if;
    exception when others then v_von := null; v_bis := null;
    end;
    if v_von is null or v_bis is null then continue; end if;   -- une autre forme : le navigateur seul en juge
    v_tage := greatest(0, v_heute - v_von);
    v_stufe := case when v_tage >= 14 then 14 when v_tage >= 7 then 7 when v_tage >= 3 then 3 end;
    if v_stufe is null then continue; end if;          -- trop tôt : la liste suffit
    if v_heute - v_bis > 30 then continue; end if;      -- AU_ABSCHLUSS_TAGE : dossier clos, plus de relance
    v_cle := 'au-fehlt:' || (a ->> 'id') || ':' || v_stufe::text;
    v_raum := to_char(v_von, 'DD.MM.YYYY') || ' – ' || to_char(v_bis, 'DD.MM.YYYY');
    v_prio := case v_stufe when 14 then 'kritisch' when 7 then 'wichtig' else case when v_n3 then 'wichtig' else 'info' end end;   -- Z1 N3 (13.12) : fix:glocke_prioritaet_zusage_au_1213 → le 1er rappel (J+3) compte
    v_titel := case v_stufe when 14 then 'AU-Bescheinigung seit zwei Wochen offen'
                            when 7 then 'AU-Bescheinigung seit einer Woche offen'
                            else 'AU-Bescheinigung fehlt noch' end;
    v_satz := case v_stufe when 14 then 'Bitte umgehend nachreichen oder mit der Verwaltung klären.'
                           when 7 then 'Ohne AU bleibt die Krankmeldung unbelegt.'
                           else 'Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach.' end;
    -- le nom tel que le gabarit JS l'écrit (`${f.name}`) ; la clé de rapprochement : trim + minuscules
    v_name := case when a -> 'name' is null then 'undefined' when jsonb_typeof(a -> 'name') = 'null' then 'null' else a ->> 'name' end;
    -- maId : la fiche au même nom (String(name).trim().toLowerCase()), la dernière l'emporte (new Map) ; `if (maId)` :
    -- une chaîne non vide, un nombre non nul, true
    v_ma := null;
    if jsonb_typeof(p_mitarbeiter) = 'array' then
      select case when jsonb_typeof(m -> 'id') = 'string' and m ->> 'id' <> '' then m ->> 'id'
                  when jsonb_typeof(m -> 'id') = 'number' and (m ->> 'id')::numeric <> 0 then m ->> 'id'
                  when m -> 'id' = 'true'::jsonb then 'true' end into v_ma
        from jsonb_array_elements(p_mitarbeiter) with ordinality z(m, n)
       where jsonb_typeof(m) = 'object'
         and ((jsonb_typeof(m -> 'name') = 'string' and m ->> 'name' <> '') or (jsonb_typeof(m -> 'name') = 'number' and (m ->> 'name')::numeric <> 0))
         and lower(btrim(m ->> 'name')) = lower(btrim(case when jsonb_typeof(a -> 'name') in ('string', 'number') then a ->> 'name' else '' end))
       order by n desc limit 1;
    end if;
    if v_ma is not null then
      o_an := 'ma:' || v_ma; o_quelle := left(v_cle, 160); o_prio := v_prio; o_titel := v_titel;
      o_text := v_satz || ' (' || v_raum || ')'; o_ziel := '{"tab": "antr"}'::jsonb;
      return next;
    end if;
    if v_stufe >= 14 then
      foreach v_rolle in array array['verwaltung', 'lohn'] loop
        o_an := 'dispo:' || v_rolle; o_quelle := left(v_cle || ':' || v_rolle, 160); o_prio := 'wichtig';
        o_titel := 'AU-Bescheinigung seit zwei Wochen offen';
        o_text := v_name || ': ' || v_raum || ' — seit über 14 Tagen ohne AU. Bitte klären.';
        o_ziel := '{"view": "abwesenheiten"}'::jsonb;
        return next;
      end loop;
    end if;
  end loop;
end $$;
drop function if exists public.zwilling_ausfall_abgleichen(timestamptz);
drop function if exists public.planungsfall_hinfaellig(jsonb, date);
drop function if exists public.dokument_ablauf_erledigt(uuid);
drop function if exists public.plan_schichten_1224(date, date, text);
