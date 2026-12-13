-- =============================================================================
-- 20261213200000 · Z1 LOT N3 (13.12.2026) — L'ALARME LV « VERBRAUCH » MENÉE PAR LE SERVEUR (audit app-BUSINESS-1213, HAUT 3).
-- =============================================================================
-- CONSTAT : l'alarme LV n'était calculée que dans le navigateur (LvWaechter), chez un profil qui écrit `projekte` et
--  qui a l'app ouverte. Personne de connecté, pas d'alarme.
-- CE QUE POSE CETTE MIGRATION (additive ; clé absente = AUS, rien lu, rien écrit) :
--  ① public._n3_lv_zahl(p) — num() de JS (Number fini, sinon 0) pour une valeur JSON.
--  ② public._n3_lv_verbrauch_soll(p_projekte, p_nachtraege) — la RÈGLE de src/modules/projekte/lvVerbrauch1213.js,
--    pure : par position, consommation = Σ des quantités de TOUS les LN (Abrufe) du Los (sans facture, RE offen ou
--    payée) ; Soll = Menge LV + max(Menge-NT import, Menge-NT manuelle, Nachträge genehmigt/abgerechnet « lv:<losId> »).
--    Alarme quand Rest/Soll ≤ seuil du projet (tracker.alarm, sinon lvSchwelle, sinon 0,25) ; « kritisch » si Rest ≤ 0.
--    MÊMES ids que le navigateur : lv-verbrauch:<projektId>:<losId>:<rôle>, même titre, même texte, même ziel.
--  ③ public.n3_lv_verbrauch_ticken(p_jetzt) — le TICK quotidien :
--    · read_from["business:lv_alarm_server_1213"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ; state:projekte absent/illisible/vide → rien émis, rien retiré ;
--    · destinataires : dispo:projektmanager et dispo:chefin (ceux de l'alarme LV), par glocke_empfaenger ;
--    · un fait = une sonnerie (on conflict … where retirée), chiffre mis à jour en place ; LA SORTIE : ce qui n'est plus
--      dû est RETIRÉ (zurueckgezogen_am), jamais effacé ; plafond 500 cloches par passage.
--  ④ pg_cron « n3-lv-verbrauch » '23 5 * * *' (chaque jour, 05:23 UTC).
-- LE NAVIGATEUR (LvWaechter.verbrauchLauf) : sous la MÊME clé ET l'horloge en marche, il n'émet ni ne retire plus
--  cette famille. L'alarme « payée » (lv-alarm:*) reste au navigateur (elle sonne toujours plus tard que celle-ci :
--  les LN payés sont une partie des LN saisis).
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun prix lu.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutables par PERSONNE (ni anon, ni authenticated) ; seul le job appelle ③.
-- INVERSE : supabase/rollback/20261213200000_n3_lv_verbrauch_server_inverse.sql (jamais joué d'office).
-- Fiche : docs/schalter/business-lv-alarm-server-1213.md
-- Banc : src/__tests__/n3-circuits-1213/a-lv-verbrauch-server-pglite.test.js
-- =============================================================================

do $n3lv$
begin
  if to_regprocedure('public._uk_js_clean(text)') is null or to_regprocedure('public._mat_js_s(jsonb)') is null
     or to_regprocedure('public._mat_js_zahl(jsonb)') is null or to_regprocedure('public.glocke_empfaenger(text)') is null then
    raise exception '20261213200000 : aides _uk_js_clean / _mat_js_s / _mat_js_zahl / glocke_empfaenger absentes' using errcode = '42883';
  end if;
end
$n3lv$;

-- ① ---------------------------------------------------------------------------
create or replace function public._n3_lv_zahl(p jsonb)
returns float8 language plpgsql immutable set search_path = '' as $$
declare z float8;
begin
  z := public._mat_js_zahl(p);
  if z is null or z = 'NaN'::float8 or z = 'Infinity'::float8 or z = '-Infinity'::float8 then return 0; end if;
  return z;
end $$;
revoke execute on function public._n3_lv_zahl(jsonb) from public, anon, authenticated, service_role;

-- le texte décimal allemand de deZ(x, 1) : arrondi à 1 décimale, virgule
create or replace function public._n3_lv_de1(x float8)
returns text language sql immutable set search_path = '' as $$
  select replace(to_char(round(coalesce(x, 0)::numeric, 1), 'FM999999999990.0'), '.', ',');
$$;
revoke execute on function public._n3_lv_de1(float8) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public._n3_lv_verbrauch_soll(p_projekte jsonb, p_nachtraege jsonb)
returns table (o_basis text, o_prio text, o_titel text, o_text text)
language plpgsql stable security definer set search_path = '' as $$
declare
  p jsonb; l jsonb; a jsonb; pos jsonb; n jsonb; np jsonb; kv record;
  v_schwelle float8; v_verbraucht jsonb; v_nt jsonb; k text; m float8;
  v_soll float8; v_v float8; v_rest float8; v_anteil float8;
  v_teile text[]; v_erschoepft boolean; v_t jsonb;
begin
  if jsonb_typeof(p_projekte) <> 'array' then return; end if;
  for p in select x from jsonb_array_elements(p_projekte) with ordinality z(x, o) order by o loop
    continue when jsonb_typeof(p) <> 'object';
    continue when coalesce(p -> 'geloescht' = 'true'::jsonb, false) or coalesce(p -> 'archiviert' = 'true'::jsonb, false);
    continue when jsonb_typeof(p -> 'lose') <> 'array' or jsonb_array_length(p -> 'lose') = 0;
    v_t := case when jsonb_typeof(p -> 'tracker') = 'object' then p -> 'tracker' else '{}'::jsonb end;
    v_schwelle := case
      when v_t ? 'alarm' and jsonb_typeof(v_t -> 'alarm') in ('number', 'string') and public._uk_js_clean(public._mat_js_s(v_t -> 'alarm')) <> ''
           and public._mat_js_zahl(v_t -> 'alarm') is not null then public._mat_js_zahl(v_t -> 'alarm')
      when p ? 'lvSchwelle' and jsonb_typeof(p -> 'lvSchwelle') in ('number', 'string') and public._uk_js_clean(public._mat_js_s(p -> 'lvSchwelle')) <> ''
           and public._mat_js_zahl(p -> 'lvSchwelle') is not null then public._mat_js_zahl(p -> 'lvSchwelle')
      else 0.25 end;
    for l in select x from jsonb_array_elements(p -> 'lose') with ordinality z(x, o) order by o loop
      continue when jsonb_typeof(l) <> 'object';
      -- Σ des quantités de tous les LN du Los, par position (clé = numéro sans point final)
      v_verbraucht := '{}'::jsonb;
      if jsonb_typeof(l -> 'abrufe') = 'array' then
        for a in select x from jsonb_array_elements(l -> 'abrufe') z(x) loop
          continue when jsonb_typeof(a) <> 'object' or jsonb_typeof(a -> 'mengen') <> 'object';
          for kv in select * from jsonb_each(a -> 'mengen') loop
            k := regexp_replace(public._uk_js_clean(kv.key), '\.+$', '');
            v_verbraucht := jsonb_set(v_verbraucht, array[k], to_jsonb(round((coalesce((v_verbraucht ->> k)::float8, 0) + public._n3_lv_zahl(kv.value))::numeric, 3)));
          end loop;
        end loop;
      end if;
      -- Nachträge accordés du Los (mengeGenehmigtVon : clé absente = menge ; null/"" = 0)
      v_nt := '{}'::jsonb;
      if jsonb_typeof(p_nachtraege) = 'array' then
        for n in select x from jsonb_array_elements(p_nachtraege) z(x) loop
          continue when jsonb_typeof(n) <> 'object' or (n ->> 'ref') is distinct from ('lv:' || public._mat_js_s(l -> 'id'));
          continue when coalesce(n ->> 'status', '') not in ('genehmigt', 'abgerechnet');
          continue when jsonb_typeof(n -> 'positionen') <> 'array';
          for np in select x from jsonb_array_elements(n -> 'positionen') z(x) loop
            continue when jsonb_typeof(np) <> 'object';
            k := regexp_replace(public._uk_js_clean(public._mat_js_s(np -> 'nr')), '\.+$', '');
            m := case when np ? 'mengeGenehmigt' then (case when jsonb_typeof(np -> 'mengeGenehmigt') = 'null' or np ->> 'mengeGenehmigt' = '' then 0 else public._n3_lv_zahl(np -> 'mengeGenehmigt') end)
                      else public._n3_lv_zahl(np -> 'menge') end;
            continue when k = '' or not (m > 0);
            v_nt := jsonb_set(v_nt, array[k], to_jsonb(round((coalesce((v_nt ->> k)::float8, 0) + m)::numeric, 3)));
          end loop;
        end loop;
      end if;
      v_teile := '{}'; v_erschoepft := false;
      if jsonb_typeof(l -> 'positionen') = 'array' then
        for pos in select x from jsonb_array_elements(l -> 'positionen') with ordinality z(x, o) order by o loop
          continue when jsonb_typeof(pos) <> 'object';
          k := regexp_replace(public._uk_js_clean(public._mat_js_s(pos -> 'nr')), '\.+$', '');
          v_soll := round((public._n3_lv_zahl(pos -> 'mengeLV') + greatest(public._n3_lv_zahl(pos -> 'mengeNT'), public._n3_lv_zahl(pos -> 'mengeNTManuell'), coalesce((v_nt ->> k)::float8, 0)))::numeric, 3);
          continue when not (v_soll > 0);
          v_v := coalesce((v_verbraucht ->> k)::float8, 0);
          v_rest := round((v_soll - v_v)::numeric, 3);
          v_anteil := v_rest / v_soll;
          continue when not (v_rest <= 0 or v_anteil <= v_schwelle + 1e-12);
          if v_rest <= 0 then v_erschoepft := true; end if;
          v_teile := v_teile || (k || ' ' || public._uk_js_clean(public._mat_js_s(pos -> 'kurztext')) || ': verbraucht ' || public._n3_lv_de1(v_v)
                     || ' von ' || public._n3_lv_de1(v_soll) || ' · Rest ' || public._n3_lv_de1(v_anteil * 100) || ' %');
        end loop;
      end if;
      continue when cardinality(v_teile) = 0;
      o_basis := 'lv-verbrauch:' || public._mat_js_s(p -> 'id') || ':' || public._mat_js_s(l -> 'id');
      o_prio := case when v_erschoepft then 'kritisch' else 'wichtig' end;
      o_titel := public._uk_js_clean(public._mat_js_s(p -> 'titel')) || ' · Los ' || public._uk_js_clean(public._mat_js_s(l -> 'projektNr')) || ': '
                 || case when v_erschoepft then 'Leistung über dem LV — Nachtrag beantragen' else 'LV fast verbraucht (geleistet, LN, offene RE) — Nachtrag prüfen' end;
      o_text := array_to_string(v_teile, ' · ');
      return next;
    end loop;
  end loop;
end $$;
revoke execute on function public._n3_lv_verbrauch_soll(jsonb, jsonb) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.n3_lv_verbrauch_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_t0 timestamptz := clock_timestamp();
  v_roh text; v_p jsonb; v_n jsonb; r record; v_an text; v_q text; e uuid; v_id uuid;
  v_soll text[] := '{}'; v_sollj jsonb; v_neu int := 0; v_gesetzt int := 0; v_kappe int := 0; v_weg int := 0; v_upd int := 0;
  v_max constant int := 500;
begin
  if not coalesce((select c.value ->> 'business:lv_alarm_server_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:projekte';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_projekte'); end if;
  begin v_p := v_roh::jsonb; exception when others then return jsonb_build_object('lauf', 'nicht_gelesen'); end;
  if jsonb_typeof(v_p) <> 'array' then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;
  if jsonb_array_length(v_p) = 0 then return jsonb_build_object('lauf', 'leer'); end if;   -- n°266 : jamais de balayage sur un magasin vide
  v_n := '[]'::jsonb;
  begin
    select s.value::text::jsonb into v_n from public.app_state s where s.key = 'state:nachtraege';
  exception when others then v_n := '[]'::jsonb;
  end;
  if v_n is null or jsonb_typeof(v_n) <> 'array' then v_n := '[]'::jsonb; end if;

  perform set_config('josan.intern', 'on', true);
  for r in select * from public._n3_lv_verbrauch_soll(v_p, v_n) loop
    foreach v_an in array array['dispo:projektmanager', 'dispo:chefin'] loop
      v_q := left(r.o_basis || ':' || split_part(v_an, ':', 2), 200);
      v_soll := v_soll || v_q;
      update public.notifications n
         set prioritaet = r.o_prio::public.notification_prioritaet, titel = r.o_titel, text = r.o_text
       where n.quelle_id = v_q and n.typ = 'lv_alarm' and n.zurueckgezogen_am is null
         and (n.prioritaet::text, n.titel, n.text) is distinct from (r.o_prio, r.o_titel, r.o_text);
      get diagnostics v_upd = row_count;
      foreach e in array array(select g from public.glocke_empfaenger(v_an) g) loop
        if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
        v_id := null;
        insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, v_an, 'lv_alarm', r.o_prio::public.notification_prioritaet, r.o_titel, r.o_text, '{"view": "projekte"}'::jsonb, v_q, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null
        do update set prioritaet = excluded.prioritaet, titel = excluded.titel, text = excluded.text,
          created_at = now(), gelesen_am = null, bestaetigt_am = null, zurueckgezogen_am = null
        where n.zurueckgezogen_am is not null
        returning n.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
      v_neu := v_neu + 1;
    end loop;
  end loop;
  select coalesce(jsonb_object_agg(x, true), '{}'::jsonb) into v_sollj from unnest(v_soll) x;
  update public.notifications n set zurueckgezogen_am = now()
   where n.typ = 'lv_alarm' and n.quelle_id like 'lv-verbrauch:%' and n.zurueckgezogen_am is null and not (v_sollj ? n.quelle_id);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', cardinality(v_soll), 'aktualisiert', v_upd, 'gesetzt', v_gesetzt, 'gekappt', v_kappe,
    'zurueckgezogen', v_weg, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.n3_lv_verbrauch_ticken(timestamptz) is
  'Z1 N3 (13.12.2026) : alarme LV « Verbrauch » (geleistet + LN + RE offen) menée par le serveur sous business:lv_alarm_server_1213, vers dispo:projektmanager et dispo:chefin. AUS = rien lu, rien écrit. Retrait sans DELETE, plafond 500. Job pg_cron n3-lv-verbrauch, chaque jour.';
revoke execute on function public.n3_lv_verbrauch_ticken(timestamptz) from public, anon, authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('n3-lv-verbrauch', '23 5 * * *', $job$ select public.n3_lv_verbrauch_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "n3-lv-verbrauch" à planifier au staging/prod.';
  end if;
end $$;
