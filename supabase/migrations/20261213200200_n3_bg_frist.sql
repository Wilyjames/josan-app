-- =============================================================================
-- 20261213200200 · Z1 LOT N3 (13.12.2026) — BG-UNFALLANZEIGE SOUS 3 JOURS : LA CLOCHE À ÉCHÉANCE (audit app-BUSINESS-1213, HAUT 9).
-- =============================================================================
-- CONSTAT : Arbeitsunfall avec Arbeitsunfähigkeit → BG-Unfallanzeige obligatoire sous 3 jours (§ 193 SGB VII). L'app ne
--  montrait que l'état « BG-Unfallanzeige prüfen » dans le Verbandbuch : aucune règle, aucune cloche, aucun cron.
-- CE QUE POSE CETTE MIGRATION (additive ; clé absente = AUS, rien lu, rien écrit) :
--  ① public.n3_bg_frist_ticken(p_jetzt) — le TICK quotidien :
--    · read_from["business:bg_unfallanzeige_frist_1213"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ;
--    · un fait = une déclaration non archivée, arbeitsunfaehig, sans décision BG (bg_anzeige null) ; échéance = jour de
--      l'accident (Berlin) + 3 jours ;
--    · cloche à dispo:verwaltung (bg-frist:<id>:verwaltung) dès la déclaration : « wichtig », « kritisch » après l'échéance ;
--      dès le jour de l'échéance (J+3), cloche « kritisch » à dispo:chefin (bg-frist:<id>:chefin) ;
--    · AUCUN détail médical : ni nom, ni corps, ni Hergang, ni le mot « arbeitsunfähig » — le jour, la Baustelle, l'échéance ;
--    · LA SORTIE : la décision posée (erstattet / nicht_noetig) ou la ligne archivée → la cloche est RETIRÉE, jamais effacée.
--  ② pg_cron « n3-bg-frist » '17 6 * * *' (chaque jour 06:17 UTC).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE ; seul le job l'appelle.
-- INVERSE : supabase/rollback/20261213200200_n3_bg_frist_inverse.sql (jamais joué d'office ; n'efface aucune cloche).
-- Fiche : docs/schalter/business-bg-unfallanzeige-frist-1213.md
-- Banc : src/__tests__/n3-circuits-1213/c-arbeitsunfall-bg-pglite.test.js
-- =============================================================================

do $n3bg$
begin
  if to_regclass('public.arbeitsunfaelle') is null or not exists (select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'arbeitsunfaelle' and column_name = 'bg_anzeige') then
    raise exception '20261213200200 : public.arbeitsunfaelle.bg_anzeige does not exist (20261130160200 doit être posée avant)' using errcode = '42883';
  end if;
end
$n3bg$;

create or replace function public.n3_bg_frist_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  r record; v_an text; v_q text; v_prio text; v_titel text; v_text text; e uuid; v_id uuid;
  v_soll text[] := '{}'; v_sollj jsonb; v_gesetzt int := 0; v_weg int := 0; v_faelle int := 0;
begin
  if not coalesce((select c.value ->> 'business:bg_unfallanzeige_frist_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  perform set_config('josan.intern', 'on', true);
  for r in select a.id, btrim(a.baustelle) baustelle, (a.unfall_am at time zone 'Europe/Berlin')::date tag
             from public.arbeitsunfaelle a
            where a.archiviert_am is null and a.arbeitsunfaehig is true and a.bg_anzeige is null
            order by a.unfall_am loop
    v_faelle := v_faelle + 1;
    foreach v_an in array array['dispo:verwaltung', 'dispo:chefin'] loop
      continue when v_an = 'dispo:chefin' and v_heute < r.tag + 3;   -- la GF à J+3
      v_q := 'bg-frist:' || r.id::text || ':' || split_part(v_an, ':', 2);
      v_soll := v_soll || v_q;
      v_prio := case when v_heute > r.tag + 3 or v_an = 'dispo:chefin' then 'kritisch' else 'wichtig' end;
      v_titel := case when v_heute > r.tag + 3 then 'BG-Unfallanzeige: Frist abgelaufen' else 'BG-Unfallanzeige prüfen (Frist 3 Tage)' end;
      v_text := 'Arbeitsunfall vom ' || to_char(r.tag, 'DD.MM.YYYY') || ' · ' || r.baustelle || ' — '
                || case when v_heute > r.tag + 3 then 'Frist am ' || to_char(r.tag + 3, 'DD.MM.YYYY') || ' abgelaufen'
                        else 'BG-Unfallanzeige bis ' || to_char(r.tag + 3, 'DD.MM.YYYY') || ' entscheiden' end;
      update public.notifications n set prioritaet = v_prio::public.notification_prioritaet, titel = v_titel, text = v_text
       where n.quelle_id = v_q and n.zurueckgezogen_am is null and (n.prioritaet::text, n.titel, n.text) is distinct from (v_prio, v_titel, v_text);
      foreach e in array array(select g from public.glocke_empfaenger(v_an) g) loop
        v_id := null;
        insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, v_an, 'arbeitsunfall_bg_frist', v_prio::public.notification_prioritaet, v_titel, v_text, '{"view": "medizinisch"}'::jsonb, v_q, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
    end loop;
  end loop;
  select coalesce(jsonb_object_agg(x, true), '{}'::jsonb) into v_sollj from unnest(v_soll) x;
  update public.notifications n set zurueckgezogen_am = now()
   where n.typ = 'arbeitsunfall_bg_frist' and n.quelle_id like 'bg-frist:%' and n.zurueckgezogen_am is null and not (v_sollj ? n.quelle_id);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'faelle', v_faelle, 'soll', cardinality(v_soll), 'gesetzt', v_gesetzt, 'zurueckgezogen', v_weg);
end $$;
comment on function public.n3_bg_frist_ticken(timestamptz) is
  'Z1 N3 (13.12.2026) : BG-Unfallanzeige sous 3 jours (§ 193 SGB VII) — cloche à la Verwaltung, à la GF dès J+3, sans détail médical, sous business:bg_unfallanzeige_frist_1213. AUS = rien lu. Retrait sans DELETE. Job pg_cron n3-bg-frist, chaque jour.';
revoke execute on function public.n3_bg_frist_ticken(timestamptz) from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('n3-bg-frist', '17 6 * * *', $job$ select public.n3_bg_frist_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "n3-bg-frist" à planifier au staging/prod.';
  end if;
end $$;
