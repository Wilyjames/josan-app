-- =============================================================================
-- 20261111429930 · TÂCHE 429930 — LA LECTURE DE state:smart-bilanz RÉSERVÉE À
-- sonder.josan_bilanz, DERRIÈRE UN INTERRUPTEUR (AUS par défaut).
-- =============================================================================
-- CONSTAT (banc src/__tests__/zero-smart-bilanz-1111/smart-bilanz-lesen-recht-pglite.test.js,
-- toutes les migrations, droits de PRODUCTION, 15 profils + MA + compte désactivé
-- + compte sans profil + anon) : KV-DROITS A10/A11 (20261108100200) n'a fermé que
-- l'ÉCRITURE (app_state_teilrecht « sonder.josan_bilanz », trg_16). La LECTURE suit
-- app_state_lesbar, branche générale (lesematrice) : les 15 profils Dispo lisent
-- l'instantané de la Bilanz — REST app_state, miroir planung_kv_eintraege, signal
-- realtime app_state_signal, RPC kv_tabellen_lesen. Le client, lui, ne le lit que
-- pour les quatre profils du droit (App.jsx bilanzSichtbar, sonder.josan_bilanz).
--
-- INTERRUPTEUR NEUF : app_config.read_from["smart.bilanz_lesen_recht"] = 'ein'.
-- Absent / toute autre valeur (AUS, défaut) : MOT POUR MOT comme aujourd'hui (la
-- greffe n'ajoute qu'une branche gardée par l'interrupteur, avant la branche générale).
-- EIN : state:smart-bilanz (et demo:state:smart-bilanz) ne se lit que si la session
-- tient sonder.josan_bilanz (authorize) ET que le jugement d'aujourd'hui le permet
-- (une restriction ne peut que retirer). En prod : administrator, geschaeftsfuehrung,
-- teamleiter, qualitaetsmanagement. Tous les chemins qui passent par app_state_lesbar
-- suivent : policy app_state_lesen, planung_kv_eintraege_lesen, app_state_signal_lesen,
-- kv_tabellen_lesen / kv_zeilen_lesen, app_state_einfuegen_nur_lesbar.
-- L'écriture : inchangée (trg_16 / teilrecht A11, et les quatre lisent toujours).
--
-- GREFFE (pg_get_functiondef + replace du motif EXACT, 1 occurrence sinon exception,
-- saut si la marque /* 20261111429930 */ est déjà là, notice et sortie si la fonction
-- n'existe pas) : app_state_lesbar — motif : la branche « app_state_ist_personal »
-- (G10 20261111429910 greffe, lui, la ligne « else coalesce(… », motif distinct :
-- les deux greffes se posent dans n'importe quel ordre).
-- Aucun déclencheur, aucune donnée, aucun droit de table ni role_permissions touchés.
-- Idempotente.
-- ROLLBACK : retirer la clé (AUS). En dernier recours : réappliquer app_state_lesbar
-- sans la branche marquée /* 20261111429930 */.
-- Fiche : docs/schalter/smart-bilanz-lesen-recht.md
-- v2 (12.11.2026, M2.smart-f1, ordre M2) : la branche n'appelle plus que les
-- fonctions de jugement QUI EXISTENT (to_regprocedure, à la pose). En v1, elle
-- citait en dur app_state_ma_lesen_urteil (lot S1, 20261103180000) : sur une base
-- sans S1, app_state_lesbar ne se recréait pas (s1-rls-fermer-pglite rouge).
-- Avec les trois fonctions (la prod), le corps est le même que la v1.
-- =============================================================================

create or replace function public.smart_bilanz_lesen_recht_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'smart.bilanz_lesen_recht' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.smart_bilanz_lesen_recht_an() from public, anon;
grant execute on function public.smart_bilanz_lesen_recht_an() to authenticated, service_role;

do $do$
declare
  v_sig   constant text := 'public.app_state_lesbar(text)';
  v_motiv constant text := $m$              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')$m$;
  v_urteil text;
  v_neu   text;
  v_def   text;
begin
  -- Les jugements d'aujourd'hui, dans cet ordre, s'ils existent sur cette base.
  -- Avec les trois (la prod) : le corps de la v1, au caractère près.
  select string_agg(format('public.%s(p_key)', v.f), E',\n                                 ' order by v.o)
    into v_urteil
    from (values (1, 'app_state_ma_lese_urteil'), (2, 'app_state_ma_lesen_urteil'), (3, 'app_state_lese_urteil')) v(o, f)
   where to_regprocedure('public.' || v.f || '(text)') is not null;
  v_neu := $n$              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              when /* 20261111429930 */ public.app_state_grundschluessel(p_key) = 'state:smart-bilanz'
                   and public.smart_bilanz_lesen_recht_an()
                   then public.authorize('sonder.josan_bilanz')
                    and coalesce($n$ || coalesce(v_urteil || ', ', '') || 'true)';
  if to_regprocedure(v_sig) is null then
    raise notice '429930 : % introuvable — greffe sautée', v_sig;
    return;
  end if;
  v_def := pg_get_functiondef(v_sig::regprocedure);
  if position('/* 20261111429930 */' in v_def) > 0 then
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv) <> 1 then
    raise exception '429930 : % — motif introuvable ou multiple', v_sig using errcode = 'P0001';
  end if;
  execute replace(v_def, v_motiv, v_neu);
end
$do$;
