-- =============================================================================
-- 20261224007700 · SRV2 (24.12.2026, compte 4), demande de LOTS-VILLE — LES ORDRES DU ZWILLING EN MOINS D'APPELS.
-- ÉCRITE SEULEMENT : COORD la pose. Rien n'appelle ces deux portes avant que l'app les branche.
--
-- CONSTAT : l'app exécute les ordres dus un par un, avec deux appels chacun (réserver, puis clore), et crée les nouveaux un par un.
-- ① zwilling_auftrag_weiter_1224(p_fertig, p_naechste, p_sekunden) : clore l'ordre fini ET réserver le suivant, en un appel.
--     p_fertig = { id, marke, ok, ergebnis } ou null ; p_naechste = l'id suivant ou null.
--     Réponse : { fertig, naechste } ; chaque part est la réponse exacte de zwilling_auftrag_einmal_abschliessen / _einmal_reservieren,
--     ou { fehler: true, code, text } ; l'échec d'une part n'annule pas l'autre.
--     POURQUOI PAS TOUT RÉSERVER D'UN COUP : le Stopp se relit au moment de réserver. Trente ordres réservés d'avance partiraient encore après un Stopp.
--     Ici il est relu juste avant CHAQUE ordre, comme aujourd'hui.
-- ② zwilling_auftraege_anlegen_1224(p_liste) : au plus 100 { geste, ablauf, schritt, entwurf, stufe, schluessel, einspruch_stunden? }.
--     Réponse : un tableau dans l'ordre reçu, chaque élément = la réponse de zwilling_auftrag_anlegen, ou { fehler: true, code, text }.
-- DROITS : les deux portes appellent les portes existantes, qui jugent chaque ordre comme aujourd'hui (clé, compte, bureau, niveau, domaine, Stopp).
-- INVERSE : supabase/rollback/20261224007700_auftraege_stapel_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/auftraege-stapel-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_auftrag_weiter_1224(p_fertig jsonb, p_naechste uuid, p_sekunden integer default 120)
 returns jsonb language plpgsql volatile security definer set search_path to ''
as $f$
declare
  v_f jsonb; v_n jsonb;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if p_fertig is not null then
    begin
      v_f := public.zwilling_auftrag_einmal_abschliessen((p_fertig ->> 'id')::uuid, (p_fertig ->> 'marke')::uuid, (p_fertig ->> 'ok')::boolean, nullif(p_fertig -> 'ergebnis', 'null'::jsonb));
    exception when serialization_failure or deadlock_detected then raise; when others then v_f := jsonb_build_object('fehler', true, 'code', sqlstate, 'text', sqlerrm);
    end;
  end if;
  if p_naechste is not null then
    begin
      v_n := public.zwilling_auftrag_einmal_reservieren(p_naechste, p_sekunden);
    exception when serialization_failure or deadlock_detected then raise; when others then v_n := jsonb_build_object('fehler', true, 'code', sqlstate, 'text', sqlerrm);
    end;
  end if;
  return jsonb_build_object('fertig', v_f, 'naechste', v_n);
end;
$f$;
revoke all on function public.zwilling_auftrag_weiter_1224(jsonb, uuid, integer) from public, anon;
grant execute on function public.zwilling_auftrag_weiter_1224(jsonb, uuid, integer) to authenticated, service_role;

create or replace function public.zwilling_auftraege_anlegen_1224(p_liste jsonb)
 returns jsonb language plpgsql volatile security definer set search_path to ''
as $f$
declare
  x record; v jsonb; v_aus jsonb := '{}'::jsonb;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if jsonb_typeof(p_liste) is distinct from 'array' or jsonb_array_length(p_liste) > 100 then raise exception 'Höchstens 100 Aufträge' using errcode = '22023'; end if;
  -- toujours dans l'ordre des clés : deux appareils qui créent les mêmes ordres s'attendent, ils ne se bloquent pas
  for x in select e.v, e.o from jsonb_array_elements(p_liste) with ordinality e(v, o) order by e.v ->> 'schluessel', e.o loop
    begin
      v := public.zwilling_auftrag_anlegen(x.v ->> 'geste', x.v ->> 'ablauf', x.v ->> 'schritt', nullif(x.v -> 'entwurf', 'null'::jsonb), (x.v ->> 'stufe')::int, x.v ->> 'schluessel',
                                          coalesce((x.v ->> 'einspruch_stunden')::int, 24));
    exception when serialization_failure or deadlock_detected then raise; when others then v := jsonb_build_object('fehler', true, 'code', sqlstate, 'text', sqlerrm);
    end;
    v_aus := v_aus || jsonb_build_object(x.o::text, v);
  end loop;
  return coalesce((select jsonb_agg(v_aus -> g.o::text order by g.o) from generate_series(1, jsonb_array_length(p_liste)) g(o)), '[]'::jsonb);
end;
$f$;
revoke all on function public.zwilling_auftraege_anlegen_1224(jsonb) from public, anon;
grant execute on function public.zwilling_auftraege_anlegen_1224(jsonb) to authenticated, service_role;
