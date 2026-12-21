-- =============================================================================
-- 20261113432920 · D3 du train 39 (audit M4 13.11, ordre hy1q ; numéro A.mig vyqf)
-- AUDIT C.aud-vorschl T1 + R3 (MAJEUR droits, 07.11.2026, lot koord-garde-t1) —
-- state:koordination : LA PART `todos` (ET `berichte`) SE GARDE AU SERVEUR,
-- DERRIÈRE SA PORTE C15 e18_01 (scharf = false par défaut).
-- =============================================================================
-- V2 (13.11 ~21:20Z, décision M4 ib1d « option A », avis A.mig 4rtx) : la clé
--  read_from["koordination:aufgaben_garde"] et koord_aufgaben_garde_an() de la v1
--  (jamais posées) DISPARAISSENT. À leur place, comme SICHT-02 / e21_02 (train 37) :
--  une porte C15 propre. Nom e18_01 et non « e18_t1 » : la table impose
--  tuer ~ '^e[0-9]{2}(_[0-9]{2})?$' (contrainte inchangée). Le Rechte-Editor lit
--  son état (c15_tuer_zu) : sonder.koordination_ueber n'est « Server prüft » que
--  quand e18_01 est scharf (banc c15-e21, SERVER_GEPRUEFT_WENN_SCHARF.e18_01).
-- HISTOIRE : 20261107135300 (T1) et 20261107135400 (R3, « le porteur n'efface pas
--  la tâche donnée ») ont été retirées du train 25 par cbe1cb245d (rouge à neuf),
--  jamais posées nulle part. Ce fichier = le corps FINAL de 135400 (qui contient
--  135300), derrière la porte. Une seule migration (A.mig vyqf).
-- BEFUND : c15_e18_garde (20261031160200) ne gardait que la part `ziele`, et
--  seulement schalter e18 scharf. Les 15 profils ont schreiben.koordination : un
--  profil Kraftstoff passait par REST une Aufgabe donnée par le Teamleiter à
--  « geprueft », la stornierait, la rouvrait, vidait todos ; la Verwaltung
--  effaçait la tâche que le Teamleiter lui avait donnée. darfAufgabePruefen /
--  darfAufgabeMelden ne vivaient que côté client (koordination/repository.js).
-- WAS :
--  1) app_state_c15_schalter : ligne e18_01, scharf = false, on conflict do
--     nothing (une porte déjà réglée n'est jamais écrasée).
--  2) koord_t1_urteil(p_op, p_key, p_alt, p_neu) : PAS une entrée (security
--     definer, revoke public/anon/authenticated, aucun grant, ni trigger ni
--     policy). Première ligne : if not c15_tuer_zu('e18_01') then return.
--  3) c15_e18_garde = corps de 20261031160200 mot pour mot + UN appel
--     « perform public.koord_t1_urteil(…) » avant le schalter e18. Le
--     déclencheur (trg_17_c15_e18_* et son WHEN de 20261103176000) N'EST PAS touché.
--  AUS (e18_01 non scharf) : comportement EXACT de 160200, aucun droit retiré
--  (banc t1-aus-und-anon-pglite : AUS comparé au monde sans ce fichier).
-- REJOUABLE : insert on conflict do nothing + create or replace + revoke.
-- ROLLBACK : reposer le create or replace function public.c15_e18_garde() de
--  20261031160200_c15_e18_schreibmatrix_luecken.sql (corps posé), puis
--  drop function if exists public.koord_t1_urteil(text, text, text, text);
--  la ligne e18_01 reste (scharf = false : sans effet).
-- Bancs : src/__tests__/audit-droits/t1-koord-pruefung-serverseitig-pglite.test.js,
--  t1r-luecken-pglite.test.js, t1s-porteur-loescht-pglite.test.js,
--  t1-koord-garde-zeugen-pglite.test.js (porte scharf) ; t1-aus-und-anon-pglite.test.js ;
--  src/__tests__/rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung-pglite.test.jsx.
-- Fiche : docs/schalter/koordination-aufgaben-garde.md
-- =============================================================================

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e18_01', false, 'D3 (432920) : T1/R3, la part todos/berichte de state:koordination jugée au serveur (koord_t1_urteil). Standard AUS. Fiche docs/schalter/koordination-aufgaben-garde.md.')
on conflict (tuer) do nothing;

create or replace function public.koord_t1_urteil(p_op text, p_key text, p_alt text, p_neu text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_drole text;
  v_k_alt jsonb;
  v_k_neu jsonb;
  v_ueber boolean;
  v_t     jsonb;
  v_o     jsonb;
  v_pos   text;
begin
  if not public.c15_tuer_zu('e18_01') then return; end if;   -- D3 (39) : porte C15 e18_01 AUS = comportement EXACT de 160200
  -- ============================================================
  --  AUDIT C.aud-vorschl T1 (07.11.2026) — LA PART `todos` (ET `berichte`)
  --  DE state:koordination A SA GARDE SERVEUR, derrière la porte C15 e18_01.
  --  Mêmes juges que le client (koordination/logic.js darfAufgabePruefen,
  --  darfAufgabeMelden, aufgabePoseur ; repository.js:603, :863) :
  --   · statut posé à geprueft / unzureichend / verworfen / storniert : le DONNEUR
  --     (gesetztVon, sinon zugewiesenVon, sinon « teamleiter » pour une
  --     tâche donnée) ou sonder.koordination_ueber ;
  --   · statut posé à erledigt : l'Abteilung porteuse (besitzerRolle, ou
  --     aucune), le donneur ou sonder.koordination_ueber ;
  --   · sortie d'un état final (geprueft / storniert / verworfen) :
  --     sonder.koordination_ueber ; sauf geprueft → erledigt / unzureichend
  --     (Prüfung aufheben) : aussi geprueftVon ou sonder.pruefung_aufheben ;
  --   · donneur / porteur / origine d'une tâche existante changés : le
  --     donneur d'avant ou sonder.koordination_ueber ;
  --   · tâche RETIRÉE : son donneur ou sonder.koordination_ueber ; son
  --     porteur seulement si elle n'a pas de donneur (quelle selbst) ; une
  --     tâche sans donneur ni porteur n'a personne à protéger (R3) ;
  --   · rapport (berichte) d'une AUTRE Abteilung retiré ou réattribué :
  --     sonder.koordination_ueber seul.
  --  Seulement pour une session Dispo (app_state_drole) ; service_role et
  --  sessions MA : jugées ailleurs, comme le reste de cette garde.
  -- ============================================================
  if public.app_state_grundschluessel(p_key) is distinct from 'state:koordination' then
    return;
  end if;
  v_drole := public.app_state_drole();
  if v_drole is not null and exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    begin
      v_k_alt := case when p_op = 'INSERT' then (select a.value from public.app_state a where a.key = p_key)
                      else p_alt end::jsonb;
    exception when others then v_k_alt := null; end;
    begin v_k_neu := case when p_op <> 'DELETE' then p_neu::jsonb end; exception when others then v_k_neu := null; end;
    v_ueber := public.authorize('sonder.koordination_ueber');
    if not v_ueber then
      -- les tâches de la nouvelle valeur
      for v_t in select x from jsonb_array_elements(case when jsonb_typeof(v_k_neu -> 'todos') = 'array' then v_k_neu -> 'todos' else '[]'::jsonb end) x loop
        select y into v_o from jsonb_array_elements(case when jsonb_typeof(v_k_alt -> 'todos') = 'array' then v_k_alt -> 'todos' else '[]'::jsonb end) y
         where y ->> 'id' = v_t ->> 'id' and v_t ? 'id' limit 1;
        v_pos := coalesce(nullif(btrim(coalesce(coalesce(v_o, v_t) ->> 'gesetztVon', '')), ''),
                          nullif(btrim(coalesce(coalesce(v_o, v_t) ->> 'zugewiesenVon', '')), ''),
                          case when coalesce(v_o, v_t) ->> 'quelle' = 'zugewiesen' then 'teamleiter' end);
        if v_o is not null and (
             (v_o -> 'gesetztVon') is distinct from (v_t -> 'gesetztVon')
             or (v_o -> 'zugewiesenVon') is distinct from (v_t -> 'zugewiesenVon')
             or (v_o -> 'besitzerRolle') is distinct from (v_t -> 'besitzerRolle')
             or (v_o -> 'quelle') is distinct from (v_t -> 'quelle'))
           and v_pos is distinct from v_drole then
          raise exception 'T1 : Geber, Träger und Herkunft einer Aufgabe ändert nur, wer sie gegeben hat.' using errcode = '42501';
        end if;
        if v_o is not null and (v_t ->> 'status') is distinct from (v_o ->> 'status')
           and v_o ->> 'status' in ('geprueft', 'storniert', 'verworfen') then
          -- RENVOI R2 : sortir d'un état final. geprueft → erledigt / unzureichend
          -- = « Prüfung aufheben » (darfPruefungAufheben) : geprueftVon,
          -- sonder.pruefung_aufheben ; toute autre sortie = Wiederöffnen
          -- (darfAufgabeWiederoeffnen) : sonder.koordination_ueber seul.
          if not (v_o ->> 'status' = 'geprueft' and v_t ->> 'status' in ('erledigt', 'unzureichend')
                  and ((v_o ->> 'geprueftVon') is not distinct from v_drole
                       or public.authorize('sonder.pruefung_aufheben'))) then
            raise exception 'T1 : Eine abgeschlossene Aufgabe öffnet nur die Geschäftsführung oder der Administrator wieder.' using errcode = '42501';
          end if;
        elsif (v_t ->> 'status') is distinct from (v_o ->> 'status') then
          -- RENVOI R1 : storniert est un abandon, comme la suppression : le donneur.
          if v_t ->> 'status' in ('geprueft', 'unzureichend', 'verworfen', 'storniert') and v_pos is distinct from v_drole then
            raise exception 'T1 : Nur wer die Aufgabe gegeben hat, kann sie prüfen.' using errcode = '42501';
          end if;
          if v_t ->> 'status' = 'erledigt' and v_pos is distinct from v_drole
             and nullif(btrim(coalesce(coalesce(v_o, v_t) ->> 'besitzerRolle', '')), '') is not null
             and coalesce(v_o, v_t) ->> 'besitzerRolle' <> v_drole then
            raise exception 'T1 : Nur die zuständige Abteilung kann diese Aufgabe melden.' using errcode = '42501';
          end if;
        end if;
      end loop;
      -- les tâches retirées
      for v_o in select y from jsonb_array_elements(case when jsonb_typeof(v_k_alt -> 'todos') = 'array' then v_k_alt -> 'todos' else '[]'::jsonb end) y
        where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_k_neu -> 'todos') = 'array' then v_k_neu -> 'todos' else '[]'::jsonb end) x
                           where x ->> 'id' = y ->> 'id') loop
        v_pos := coalesce(nullif(btrim(coalesce(v_o ->> 'gesetztVon', '')), ''),
                          nullif(btrim(coalesce(v_o ->> 'zugewiesenVon', '')), ''),
                          case when v_o ->> 'quelle' = 'zugewiesen' then 'teamleiter' end);
        -- R3 (07.11.2026) : le PORTEUR n'efface que la tâche SANS donneur (quelle selbst) ;
        -- une tâche donnée ne s'efface que par son donneur ou le sur-droit (client :
        -- todoLoeschen → darfAufgabePruefen). Une tâche sans donneur ni porteur reste libre.
        if (v_pos is not null and v_pos is distinct from v_drole)
           or (v_pos is null and nullif(btrim(coalesce(v_o ->> 'besitzerRolle', '')), '') is not null
               and (v_o ->> 'besitzerRolle') is distinct from v_drole) then
          raise exception 'T1 : Eine gegebene Aufgabe löscht nur, wer sie gegeben hat.' using errcode = '42501';
        end if;
      end loop;
      -- les rapports d'une autre Abteilung : ni retirés, ni réattribués
      for v_o in select y from jsonb_array_elements(case when jsonb_typeof(v_k_alt -> 'berichte') = 'array' then v_k_alt -> 'berichte' else '[]'::jsonb end) y
        where (y ->> 'abteilung') is distinct from v_drole loop
        if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_k_neu -> 'berichte') = 'array' then v_k_neu -> 'berichte' else '[]'::jsonb end) x
                        where x ->> 'id' = v_o ->> 'id' and (x -> 'abteilung') is not distinct from (v_o -> 'abteilung')) then
          raise exception 'T1 : Den Bericht einer anderen Abteilung entfernt oder verschiebt nur die Geschäftsführung.' using errcode = '42501';
        end if;
      end loop;
    end if;
  end if;
end;
$$;
revoke all on function public.koord_t1_urteil(text, text, text, text) from public, anon, authenticated;

create or replace function public.c15_e18_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key   text := coalesce(new.key, old.key);
  v_gk    text := public.app_state_grundschluessel(coalesce(new.key, old.key));
  v_drole text;
  v_alt   jsonb;
  v_neu   jsonb;
  v_vorher text;
begin
  perform public.koord_t1_urteil(tg_op, coalesce(new.key, old.key), old.value, new.value);   -- D3 (39) : T1, derrière SA porte C15 e18_01
  if not public.c15_tuer_zu('e18') then
    return coalesce(new, old);             -- Schalter AUS : der Trigger schweigt
  end if;
  if not (v_gk like 'plan:week:%' or v_gk in ('state:admin_reset_audit', 'state:koordination')) then
    return coalesce(new, old);
  end if;
  v_drole := public.app_state_drole();
  -- Der Stand VOR der Schreibung. Ein Upsert (insert … on conflict do update)
  -- feuert zuerst BEFORE INSERT: dann steht der alte Wert noch in der Tabelle.
  v_vorher := case when tg_op = 'INSERT' then (select a.value from public.app_state a where a.key = new.key)
                   else old.value end;
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return coalesce(new, old);             -- keine Dispo-Sitzung : hier nicht zu urteilen
  end if;

  if v_gk like 'plan:week:%' then
    if not (public.authorize('plan.write') or public.authorize('schreiben.plan')) then
      raise exception 'C15 E18 : den Wochenplan schreibt nur, wer plan.write oder schreiben.plan hat (%).', v_key
        using errcode = '42501';
    end if;
    return coalesce(new, old);
  end if;

  if v_gk = 'state:admin_reset_audit' then
    if tg_op = 'DELETE' then
      raise exception 'C15 E18 : das Reset-Journal wird nicht geloescht, nur fortgeschrieben.' using errcode = '42501';
    end if;
    begin v_alt := v_vorher::jsonb; exception when others then v_alt := null; end;
    begin v_neu := new.value::jsonb; exception when others then v_neu := null; end;
    if v_alt is null or jsonb_typeof(v_alt) <> 'array' or jsonb_array_length(v_alt) = 0 then
      return new;                          -- nichts zu bewahren
    end if;
    if v_neu is null or jsonb_typeof(v_neu) <> 'array' or jsonb_array_length(v_neu) < jsonb_array_length(v_alt)
       or exists (select 1 from generate_series(0, jsonb_array_length(v_alt) - 1) i
                   where (v_neu -> i) is distinct from (v_alt -> i)) then
      raise exception 'C15 E18 : das Reset-Journal nimmt nur neue Eintraege am Ende an.' using errcode = '42501';
    end if;
    return new;
  end if;

  -- state:koordination : nur der Teil `ziele` braucht schreiben.ziele.
  begin v_alt := v_vorher::jsonb; exception when others then v_alt := null; end;
  begin v_neu := case when tg_op <> 'DELETE' then new.value::jsonb end; exception when others then v_neu := null; end;
  if (v_alt -> 'ziele') is distinct from (v_neu -> 'ziele') and not public.authorize('schreiben.ziele') then
    raise exception 'C15 E18 : die Ziele schreibt nur, wer schreiben.ziele hat.' using errcode = '42501';
  end if;
  return coalesce(new, old);
end;
$$;
revoke all on function public.c15_e18_garde() from public, anon, authenticated;
