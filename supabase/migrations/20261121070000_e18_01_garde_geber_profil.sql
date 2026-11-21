-- =============================================================================
-- 20261121070000 · M8 nuit 21.11.2026 (M8.ma, lot m8/nuit-e18-01-garde-geber-1121) — NUMÉRO PROPOSÉ,
-- à valider par M6. FICHIER LIVRÉ, JAMAIS POSÉ hors PGlite (lot SEUL : migration serveur).
-- LA GARDE T1 PREND LE DONNEUR D'UNE AUFGABE DANS LE MÊME ORDRE QUE LE CLIENT.
-- =============================================================================
-- BEFUND (mesure F3 06:59Z : e18 et e18_01 scharf en production et en staging) :
--  koord_t1_urteil (20261113432920) prend `gesetztVon` comme donneur EN PREMIER, quel qu'il soit.
--  Le client (src/modules/koordination/logic.js `aufgabePoseur`) ne le prend que si c'est un PROFIL
--  (DROLE_LABEL), sinon `zugewiesenVon`, sinon `gesetztVon` tel quel, sinon « teamleiter » pour une
--  tâche `zugewiesen`. Les entrées « LN abgelehnt: … » (ln/managementRepository.js
--  `lnAblehnungEskalieren`) ont gesetztVon = le NOM du prüfer et zugewiesenVon = « lnb » : l'écran
--  laisse le LN-Management les prüfen ou les retirer, le serveur refuse 42501.
-- WAS :
--  1) koord_t1_geber(p_t jsonb) : le donneur, ordre du client. « Profil » = une ligne de
--     public.app_state_dispo_profil (les 15 profils de DISPO_ALLOW, la liste que la garde lit déjà).
--     Pas une entrée : revoke public/anon/authenticated, aucun grant.
--  2) koord_t1_urteil = corps de 20261113432920 MOT POUR MOT, sauf ses deux lignes `v_pos :=`.
--  Aucun droit ajouté ni retiré : seul le donneur change, et seulement quand `gesetztVon` n'est pas
--  un profil ET qu'un `zugewiesenVon` existe. Le déclencheur, c15_e18_garde et la porte e18_01 ne
--  sont pas touchés.
-- REJOUABLE : create or replace + revoke.
-- ROLLBACK : reposer le create or replace function public.koord_t1_urteil(…) de 20261113432920
--  (corps posé), puis drop function if exists public.koord_t1_geber(jsonb).
-- Banc : src/__tests__/audit-droits/t1-geber-nur-profil-pglite.test.js (et les bancs t1* voisins).
-- =============================================================================

create or replace function public.koord_t1_geber(p_t jsonb)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(
    (select d.drole from public.app_state_dispo_profil d
      where d.drole = nullif(btrim(coalesce(p_t ->> 'gesetztVon', '')), '')),
    nullif(btrim(coalesce(p_t ->> 'zugewiesenVon', '')), ''),
    nullif(btrim(coalesce(p_t ->> 'gesetztVon', '')), ''),
    case when p_t ->> 'quelle' = 'zugewiesen' then 'teamleiter' end);
$$;
revoke all on function public.koord_t1_geber(jsonb) from public, anon, authenticated;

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
        v_pos := public.koord_t1_geber(coalesce(v_o, v_t));   -- 21.11 (e18_01) : le donneur, dans l'ordre du client (aufgabePoseur)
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
        v_pos := public.koord_t1_geber(v_o);   -- 21.11 (e18_01) : idem pour la tâche retirée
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
