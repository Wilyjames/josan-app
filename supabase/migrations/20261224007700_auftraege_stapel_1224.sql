-- =============================================================================
-- 20261224007700 · SRV2 (24.12.2026, compte 4), demande de LOTS-VILLE — LES ORDRES DU ZWILLING EN MOINS D'APPELS.
-- ÉCRITE SEULEMENT : COORD la pose. Rien n'appelle ces deux portes avant que l'app les branche.
--
-- CONSTAT : l'app exécute les ordres dus un par un, avec deux appels chacun (réserver, puis clore), et crée les nouveaux un par un.
-- ① zwilling_auftrag_weiter_1224(p_fertig, p_naechste, p_sekunden, p_marke) : clore l'ordre fini ET réserver le suivant, en un appel.
--     p_fertig = { id, marke, ok, ergebnis } ou null ; p_naechste = l'id suivant ou null.
--     Réponse : { fertig, naechste } ; chaque part est la réponse exacte de zwilling_auftrag_einmal_abschliessen / _einmal_reservieren,
--     ou { fehler: true, code, text } ; l'échec d'une part n'annule pas l'autre.
--     p_marke (facultatif) : la marque du suivant, choisie par l'app. Si la réponse se perd en route, l'app rappelle avec la même marque : l'ordre lui revient,
--     sans compter comme une deuxième tentative (« wiederholt ») ; le Stopp est relu là aussi.
--     POURQUOI PAS TOUT RÉSERVER D'UN COUP : le Stopp se relit au moment de réserver. Trente ordres réservés d'avance partiraient encore après un Stopp.
--     Ici il est relu juste avant CHAQUE ordre, comme aujourd'hui.
-- ② zwilling_auftraege_anlegen_1224(p_liste) : au plus 100 { geste, ablauf, schritt, entwurf, stufe, schluessel, einspruch_stunden? }.
--     Réponse : un tableau dans l'ordre reçu, chaque élément = la réponse de zwilling_auftrag_anlegen, ou { fehler: true, code, text }.
-- DROITS : les deux portes appellent les portes existantes, qui jugent chaque ordre comme aujourd'hui (clé, compte, bureau, niveau, domaine, Stopp).
-- INVERSE : supabase/rollback/20261224007700_auftraege_stapel_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/auftraege-stapel-pglite.test.js
-- =============================================================================
drop function if exists public.zwilling_auftrag_weiter_1224(jsonb, uuid, integer);   -- une première forme, sans marque choisie
create or replace function public.zwilling_auftrag_weiter_1224(p_fertig jsonb, p_naechste uuid, p_sekunden integer default 120, p_marke uuid default null)
 returns jsonb language plpgsql volatile security definer set search_path to ''
as $f$
declare
  v_f jsonb; v_n jsonb; v_ich uuid; a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  v_ich := public.zwilling_regler_garde();
  if p_fertig is not null then
    begin
      v_f := public.zwilling_auftrag_einmal_abschliessen((p_fertig ->> 'id')::uuid, (p_fertig ->> 'marke')::uuid, (p_fertig ->> 'ok')::boolean, nullif(p_fertig -> 'ergebnis', 'null'::jsonb));
    exception when serialization_failure or deadlock_detected then raise; when others then v_f := jsonb_build_object('fehler', true, 'code', sqlstate, 'text', sqlerrm);
    end;
  end if;
  if p_naechste is not null then
    begin
      if p_marke is not null then
        if p_sekunden is null or p_sekunden < 30 or p_sekunden > 600 then raise exception 'Ungültige Frist' using errcode = '22023'; end if;
        select * into a from public.zwilling_auftraege x where x.id = p_naechste and x.status = 'faellig' and x.reserviert_marke = p_marke and x.reserviert_von = v_ich for update;
      end if;
      if a.id is null then
        v_n := public.zwilling_auftrag_einmal_reservieren(p_naechste, p_sekunden);
        if p_marke is not null and (v_n ->> 'reserviert')::boolean then
          update public.zwilling_auftraege x set reserviert_marke = p_marke where x.id = p_naechste;
          v_n := v_n || jsonb_build_object('marke', p_marke);
        end if;
      elsif public.zwilling_stopp_haelt(a) then   -- la même demande, dont la réponse s'était perdue : elle lui est rendue, le Stopp relu
        v_n := jsonb_build_object('reserviert', false, 'grund', 'stopp');
      else
        update public.zwilling_auftraege x set reserviert_bis = clock_timestamp() + make_interval(secs => p_sekunden) where x.id = p_naechste returning * into a;
        v_n := jsonb_build_object('reserviert', true, 'marke', a.reserviert_marke, 'bis', a.reserviert_bis, 'sekunden', p_sekunden,
          'mal', a.reserviert_mal, 'wiederholt', a.reserviert_mal > 1, 'auftrag', public.vernetzung_auftrag_zeile(a));
      end if;
    exception when serialization_failure or deadlock_detected then raise; when others then v_n := jsonb_build_object('fehler', true, 'code', sqlstate, 'text', sqlerrm);
    end;
  end if;
  return jsonb_build_object('fertig', v_f, 'naechste', v_n);
end;
$f$;
revoke all on function public.zwilling_auftrag_weiter_1224(jsonb, uuid, integer, uuid) from public, anon;
grant execute on function public.zwilling_auftrag_weiter_1224(jsonb, uuid, integer, uuid) to authenticated, service_role;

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
