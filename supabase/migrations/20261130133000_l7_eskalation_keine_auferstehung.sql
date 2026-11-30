-- =============================================================================
-- L7 v2 · 30.11.2026 — C43 : L'ESCALADE SERVEUR NE RESSUSCITE JAMAIS UNE CLOCHE RETIRÉE.
-- =============================================================================
-- RÉSERVE DE RELECTURE (M3, m3/lot-l7 @41b8216fd6) : sous read_from["koordination:eskalation_server_1130"] = "an",
--  aufgabe_eskalation_fuehren posait par e6_glocke_setzen, dont l'upsert fait revivre une ligne RETIRÉE
--  (`or n.zurueckgezogen_am is not null`) : une tâche qui avait répondu puis revenait dans le soll rallumait
--  l'escalade d'hier, avec son ancien « lu » effacé.
-- CE QUI CHANGE : aufgabe_eskalation_fuehren (corps de 20261130131000, md5 prosrc 441c0460634bf7c80989bc1a4189f3d1 ;
--  pas encore en prod) saute toute cloche dont la ligne (quelle_id, an) est retirée — compteur
--  `bleibt_zurueckgezogen`. L'id reste celui du navigateur (aufgabe-eskal:<id>:<rôle>, ereignisse.js) : parité
--  intacte, un seul épisode par tâche et par destinataire (le navigateur, sous glocke:keine_auferstehung_1064 AN,
--  ne fait pas revivre non plus la même cloche). Rien d'autre ne bouge ; droits et search_path ré-émis à l'identique.
-- Rejouable. ROLLBACK : supabase/rollback/20261130133000_l7_eskalation_keine_auferstehung_inverse.sql
-- Banc : src/__tests__/l7-1130/l7-v2-eskalation-keine-auferstehung-pglite.test.js (L7_ROT=1 : rouge sans elle).
-- =============================================================================
create or replace function public.aufgabe_eskalation_fuehren(p_jetzt timestamptz default now())
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  s record; r jsonb; v_soll text[] := '{}'; v_geschr int := 0; v_unver int := 0; v_zurueck int := 0; v_bleibt int := 0;
begin
  if coalesce((select c.value ->> 'koordination:eskalation_server_1130' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  for s in select * from public.aufgabe_eskalation_soll(p_jetzt) loop
    v_soll := v_soll || s.quelle_id;
    -- 20261130133000 : JAMAIS DE RÉSURRECTION. Une escalade retirée (la tâche a répondu) reste retirée, même si la
    -- tâche revient dans le soll : e6_glocke_setzen la ferait revivre (« or zurueckgezogen_am is not null »).
    -- Même id que le navigateur (aufgabe-eskal:<id>:<rôle>), donc même épisode : une seule escalade par tâche et
    -- par destinataire, comme glocke_senden sous glocke:keine_auferstehung_1064 (AN en prod).
    if exists (select 1 from public.notifications x
                where x.quelle_id = s.quelle_id and x.an = s.an and x.zurueckgezogen_am is not null) then
      v_bleibt := v_bleibt + 1; continue;
    end if;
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
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'zurueckgezogen', v_zurueck, 'bleibt_zurueckgezogen', v_bleibt);
end $$;
revoke all on function public.aufgabe_eskalation_fuehren(timestamptz) from public, anon, authenticated, service_role;
